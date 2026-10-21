import assert from 'node:assert/strict';
import test from 'node:test';

import {
  createChatIdentity,
  decryptChatMessage,
  encryptChatMessage,
  unlockChatIdentity,
} from '../chat-crypto.mjs';

test('browser chat keys are password-wrapped and both conversation members decrypt ciphertext', async () => {
  const recoveryA = 'user-a recovery phrase with enough entropy';
  const recoveryB = 'user-b recovery phrase with enough entropy';
  const identityA = await createChatIdentity(recoveryA);
  const identityB = await createChatIdentity(recoveryB);

  assert.equal(identityA.backup.kdf_iterations, 600000);
  assert.equal(identityA.backup.key_version, 1);
  assert.equal(typeof identityA.backup.private_key_backup, 'string');
  assert.equal(identityA.backup.private_key_backup.includes('"d"'), false);

  const restoredA = await unlockChatIdentity(identityA.publicKeyJwk, identityA.backup, recoveryA);
  await assert.rejects(
    unlockChatIdentity(identityA.publicKeyJwk, identityA.backup, 'incorrect recovery phrase'),
  );

  const envelope = await encryptChatMessage(
    restoredA, identityB.publicKeyJwk, 'conversation-1', 'Hello from the browser.',
  );
  assert.equal(JSON.stringify(envelope).includes('Hello from the browser.'), false);
  assert.equal(
    await decryptChatMessage(identityB.privateKey, identityA.publicKeyJwk, 'conversation-1', envelope),
    'Hello from the browser.',
  );
  assert.equal(
    await decryptChatMessage(restoredA, identityB.publicKeyJwk, 'conversation-1', envelope),
    'Hello from the browser.',
  );
  await assert.rejects(
    decryptChatMessage(identityB.privateKey, identityA.publicKeyJwk, 'other-conversation', envelope),
  );
});
