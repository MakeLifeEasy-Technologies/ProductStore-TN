const ITERATIONS = 600_000;
const BACKUP_AAD = new TextEncoder().encode('makelifeeasy-chat-key-backup:v1');

const toBase64Url = (buffer) =>
  btoa(String.fromCharCode(...new Uint8Array(buffer)))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '');

const fromBase64Url = (value) => {
  if (typeof value !== 'string' || !/^[A-Za-z0-9_-]+$/.test(value)) {
    throw new TypeError('Invalid encoded cryptographic data.');
  }
  const base64 = value.replaceAll('-', '+').replaceAll('_', '/');
  const bytes = atob(base64 + '='.repeat((4 - (base64.length % 4)) % 4));
  return Uint8Array.from(bytes, (char) => char.charCodeAt(0));
};

function assertRecoveryPassphrase(passphrase) {
  if (typeof passphrase !== 'string' || passphrase.length < 16 || passphrase.length > 256) {
    throw new TypeError('Use a recovery passphrase between 16 and 256 characters.');
  }
}

async function deriveWrappingKey(passphrase, salt, iterations = ITERATIONS) {
  assertRecoveryPassphrase(passphrase);
  if (iterations !== ITERATIONS) throw new TypeError('Unsupported recovery-key settings.');
  const material = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(passphrase), 'PBKDF2', false, ['deriveKey'],
  );
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

export async function createChatIdentity(recoveryPassphrase) {
  assertRecoveryPassphrase(recoveryPassphrase);
  const pair = await crypto.subtle.generateKey(
    { name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits'],
  );
  const privateJwk = await crypto.subtle.exportKey('jwk', pair.privateKey);
  const publicJwk = await crypto.subtle.exportKey('jwk', pair.publicKey);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const wrappingKey = await deriveWrappingKey(recoveryPassphrase, salt);
  const wrapped = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData: BACKUP_AAD },
    wrappingKey,
    new TextEncoder().encode(JSON.stringify(privateJwk)),
  );
  const privateKey = await crypto.subtle.importKey(
    'jwk', privateJwk, { name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveBits'],
  );
  return {
    privateKey,
    publicKeyJwk: JSON.stringify(publicJwk),
    backup: {
      private_key_backup: toBase64Url(wrapped),
      backup_salt: toBase64Url(salt),
      backup_iv: toBase64Url(iv),
      kdf_iterations: ITERATIONS,
      key_version: 1,
    },
  };
}

export async function unlockChatIdentity(publicKeyJwk, backup, recoveryPassphrase) {
  assertRecoveryPassphrase(recoveryPassphrase);
  if (!backup || backup.kdf_iterations !== ITERATIONS || backup.key_version !== 1) {
    throw new TypeError('Unsupported encrypted chat-key backup.');
  }
  const wrappingKey = await deriveWrappingKey(
    recoveryPassphrase, fromBase64Url(backup.backup_salt), backup.kdf_iterations,
  );
  const plaintext = await crypto.subtle.decrypt(
    {
      name: 'AES-GCM',
      iv: fromBase64Url(backup.backup_iv),
      additionalData: BACKUP_AAD,
    },
    wrappingKey,
    fromBase64Url(backup.private_key_backup),
  );
  const privateJwk = JSON.parse(new TextDecoder().decode(plaintext));
  if (privateJwk.kty !== 'EC' || privateJwk.crv !== 'P-256' || typeof privateJwk.d !== 'string') {
    throw new TypeError('Invalid private chat key.');
  }
  const privateKey = await crypto.subtle.importKey(
    'jwk', privateJwk, { name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveBits'],
  );
  const publicKey = JSON.parse(publicKeyJwk);
  if (publicKey.kty !== 'EC' || publicKey.crv !== 'P-256' || publicKey.d !== undefined) {
    throw new TypeError('Invalid public chat key.');
  }
  return privateKey;
}

async function conversationKey(privateKey, peerPublicKeyJwk, conversationId, salt) {
  const peerJwk = JSON.parse(peerPublicKeyJwk);
  if (peerJwk.kty !== 'EC' || peerJwk.crv !== 'P-256' || peerJwk.d !== undefined) {
    throw new TypeError('Invalid peer public key.');
  }
  const peerKey = await crypto.subtle.importKey(
    'jwk', peerJwk, { name: 'ECDH', namedCurve: 'P-256' }, false, [],
  );
  const sharedBits = await crypto.subtle.deriveBits(
    { name: 'ECDH', public: peerKey }, privateKey, 256,
  );
  const hkdfKey = await crypto.subtle.importKey('raw', sharedBits, 'HKDF', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    {
      name: 'HKDF', hash: 'SHA-256', salt,
      info: new TextEncoder().encode(`makelifeeasy-chat-message:v1:${conversationId}`),
    },
    hkdfKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

export async function encryptChatMessage(privateKey, peerPublicKeyJwk, conversationId, message) {
  if (typeof message !== 'string' || !message.trim() || message.length > 2000) {
    throw new TypeError('Messages must contain 1 to 2000 characters.');
  }
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await conversationKey(privateKey, peerPublicKeyJwk, conversationId, salt);
  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData: new TextEncoder().encode(`mle-chat:v1:${conversationId}`) },
    key,
    new TextEncoder().encode(message),
  );
  return { ciphertext: toBase64Url(ciphertext), salt: toBase64Url(salt), nonce: toBase64Url(iv) };
}

export async function decryptChatMessage(privateKey, peerPublicKeyJwk, conversationId, envelope) {
  const key = await conversationKey(
    privateKey, peerPublicKeyJwk, conversationId, fromBase64Url(envelope.salt),
  );
  const plaintext = await crypto.subtle.decrypt(
    {
      name: 'AES-GCM', iv: fromBase64Url(envelope.nonce),
      additionalData: new TextEncoder().encode(`mle-chat:v1:${conversationId}`),
    },
    key,
    fromBase64Url(envelope.ciphertext),
  );
  return new TextDecoder().decode(plaintext);
}
