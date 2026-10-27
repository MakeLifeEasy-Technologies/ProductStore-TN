const SESSION_COOKIE = 'mle_session';
const SESSION_SECONDS = 60 * 60 * 24 * 30;
const MAX_BODY_BYTES = 32_000;
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_VIDEO_BYTES = 40 * 1024 * 1024;
const MAX_PROFILE_IMAGE_BYTES = 5 * 1024 * 1024;
const PILOT_LIMIT_DEFAULTS = Object.freeze({
  totalUsers: 50,
  shoppers: 40,
  sellers: 10,
  admins: 3,
  productsPerSeller: 20,
  sellerMediaPerSeller: 20,
  communityMediaPerUser: 5,
});
const GOOGLE_CLIENT_ID = '757940642252-9f7vfm8ecv35nf9qp2mpcmeni9u2vflt.apps.googleusercontent.com';
// Cloudflare Workers rejects WebCrypto PBKDF2 requests above 100,000 rounds.
// Keep the dummy hash on the same supported cost so unknown usernames return a
// normal auth response instead of a runtime 500.
const PASSWORD_HASH_ITERATIONS = 100_000;
const DUMMY_PASSWORD_HASH = 'pbkdf2-sha256$100000$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
const PHONE_CIPHERTEXT_PREFIX = 'enc:v1:';
const PERSONAL_DATA_CIPHERTEXT_PREFIX = 'pii:v1:';
const CATEGORIES = new Map([
  ['food', 'Food'],
  ['textiles', 'Textiles'],
  ['home', 'Home'],
  ['fresh', 'Fresh'],
  ['bike', 'Bike'],
  ['beauty', 'Beauty'],
  ['wall-art', 'Wall art'],
  ['fan-art', 'Fan art'],
]);

const json = (body, status = 200, headers = {}) =>
  Response.json(body, { status, headers: { 'cache-control': 'no-store', ...headers } });
const fail = (status, message) => json({ error: { message } }, status);
const uuid = () => crypto.randomUUID();
const toBase64Url = (bytes) =>
  btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '');
const randomToken = (size = 32) => toBase64Url(crypto.getRandomValues(new Uint8Array(size)));
const sha256 = async (value) => toBase64Url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)));
const decodeBase64Url = (value) => Uint8Array.from(atob(value.replaceAll('-', '+').replaceAll('_', '/') + '='.repeat((4 - value.length % 4) % 4)), (char) => char.charCodeAt(0));
const encodeBytes = (value) => toBase64Url(value);
const parseCookies = (request) =>
  Object.fromEntries(
    (request.headers.get('Cookie') || '')
      .split(';')
      .map((part) => part.trim().split(/=(.*)/s, 2))
      .filter(([name, value]) => name && value !== undefined),
  );
const sessionCookie = (value, maxAge = SESSION_SECONDS) =>
  `${SESSION_COOKIE}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
const originIsSame = (request) => request.headers.get('Origin') === new URL(request.url).origin;

function districtName(row) {
  return row?.name_en || 'Chennai';
}

async function readJson(request) {
  const length = Number(request.headers.get('Content-Length') || 0);
  if (length > MAX_BODY_BYTES) throw new HttpError(413, 'Request body is too large.');
  try {
    const value = await request.json();
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      throw new HttpError(400, 'A JSON object is required.');
    }
    return value;
  } catch (error) {
    if (error instanceof HttpError) throw error;
    throw new HttpError(400, 'Request body must be valid JSON.');
  }
}

async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: PASSWORD_HASH_ITERATIONS }, key, 256);
  return `pbkdf2-sha256$${PASSWORD_HASH_ITERATIONS}$${encodeBytes(salt)}$${encodeBytes(bits)}`;
}

async function verifyPassword(password, stored) {
  const [algorithm, iterationsText, saltText, expectedText] = String(stored || '').split('$');
  const iterations = Number(iterationsText);
  if (algorithm !== 'pbkdf2-sha256' || iterations !== PASSWORD_HASH_ITERATIONS || !saltText || !expectedText) return false;
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const actual = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: decodeBase64Url(saltText), iterations }, key, 256));
  const expected = decodeBase64Url(expectedText);
  if (actual.length !== expected.length) return false;
  let difference = 0;
  for (let index = 0; index < actual.length; index++) difference |= actual[index] ^ expected[index];
  return difference === 0;
}

async function sendAccountEmail(env, to, subject, text) {
  if (!env.RESEND_API_KEY || !env.AUTH_EMAIL_FROM) throw new HttpError(503, 'Account email is not configured yet. Please try again later.');
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from: env.AUTH_EMAIL_FROM, to: [to], subject, text }),
  });
  if (!response.ok) throw new HttpError(503, 'Account email could not be sent. Please try again later.');
}

function normalizeIndianPhone(value) {
  const digits = String(value || '').replace(/[\s()-]/g, '');
  const normalized = digits.startsWith('+91') ? digits : digits.startsWith('91') && digits.length === 12 ? `+${digits}` : digits.length === 10 ? `+91${digits}` : digits;
  if (!/^\+91[6-9]\d{9}$/.test(normalized)) throw new HttpError(422, 'Enter a valid 10-digit Indian mobile number.');
  return normalized;
}

function phoneDataKeyReady(env) {
  return typeof env.PHONE_DATA_KEY === 'string' && /^[0-9a-f]{64}$/i.test(env.PHONE_DATA_KEY);
}

async function derivePhoneDataKey(env, purpose, algorithm, usages) {
  if (!phoneDataKeyReady(env)) throw new HttpError(503, 'Phone verification is not available yet. Please try again later.');
  const rootKey = Uint8Array.from(env.PHONE_DATA_KEY.match(/.{2}/g), (byte) => Number.parseInt(byte, 16));
  const keyMaterial = await crypto.subtle.importKey('raw', rootKey, 'HKDF', false, ['deriveKey']);
  return crypto.subtle.deriveKey({
    name: 'HKDF',
    hash: 'SHA-256',
    salt: new TextEncoder().encode('MakeLifeEasy Product Store phone data v1'),
    info: new TextEncoder().encode(`phone-${purpose}-v1`),
  }, keyMaterial, algorithm, false, usages);
}

async function hashPhoneNumber(env, phone) {
  const key = await derivePhoneDataKey(env, 'lookup', { name: 'HMAC', hash: 'SHA-256', length: 256 }, ['sign']);
  return toBase64Url(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(phone)));
}

async function encryptPhoneNumber(env, phone) {
  const key = await derivePhoneDataKey(env, 'encryption', { name: 'AES-GCM', length: 256 }, ['encrypt']);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    new TextEncoder().encode(phone),
  );
  return `${PHONE_CIPHERTEXT_PREFIX}${toBase64Url(iv)}:${toBase64Url(ciphertext)}`;
}

async function decryptPhoneNumber(env, storedPhone) {
  if (typeof storedPhone !== 'string' || !storedPhone.startsWith(PHONE_CIPHERTEXT_PREFIX)) return null;
  const [, , iv, ciphertext] = storedPhone.split(':');
  if (!iv || !ciphertext) throw new HttpError(503, 'Stored phone data could not be read.');
  const key = await derivePhoneDataKey(env, 'encryption', { name: 'AES-GCM', length: 256 }, ['decrypt']);
  try {
    const plaintext = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: decodeBase64Url(iv) },
      key,
      decodeBase64Url(ciphertext),
    );
    return new TextDecoder().decode(plaintext);
  } catch {
    console.error('Phone data decryption failed');
    throw new HttpError(503, 'Stored phone data could not be read.');
  }
}

function personalDataKeyReady(env) {
  return typeof env.PERSONAL_DATA_KEY === 'string' && /^[0-9a-f]{64}$/i.test(env.PERSONAL_DATA_KEY);
}

async function derivePersonalDataKey(env, context, usages, algorithm = { name: 'AES-GCM', length: 256 }) {
  if (!personalDataKeyReady(env)) {
    throw new HttpError(503, 'Protected personal-data storage is not configured yet. Please try again later.');
  }
  const rootKey = Uint8Array.from(env.PERSONAL_DATA_KEY.match(/.{2}/g), (byte) => Number.parseInt(byte, 16));
  const keyMaterial = await crypto.subtle.importKey('raw', rootKey, 'HKDF', false, ['deriveKey']);
  return crypto.subtle.deriveKey({
    name: 'HKDF',
    hash: 'SHA-256',
    salt: new TextEncoder().encode('MakeLifeEasy Product Store personal data v1'),
    info: new TextEncoder().encode(`personal-data-${context}-v1`),
  }, keyMaterial, algorithm, false, usages);
}

async function hashAccountEmail(env, email) {
  const key = await derivePersonalDataKey(
    env,
    'account-email-lookup',
    ['sign'],
    { name: 'HMAC', hash: 'SHA-256', length: 256 },
  );
  const digest = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(email.trim().toLocaleLowerCase('en')));
  return toBase64Url(new Uint8Array(digest));
}

async function findUserByEmail(db, env, email, columns = 'id') {
  const normalized = String(email || '').trim().toLocaleLowerCase('en');
  if (!normalized || normalized.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) return null;
  const emailHash = await hashAccountEmail(env, normalized);
  const user = await db.prepare(
    `SELECT ${columns}, email, email_encrypted FROM users
     WHERE email_hash = ? OR (email_hash IS NULL AND email = ? COLLATE NOCASE) LIMIT 1`,
  ).bind(emailHash, normalized).first();
  if (!user) return null;
  return decryptUserEmail(env, user);
}

async function decryptUserEmail(env, user) {
  if (!user) return null;
  user.email = await decryptPersonalData(env, user.email_encrypted || user.email, 'account-email');
  delete user.email_encrypted;
  return user;
}

async function protectSignupEmail(env, fields) {
  const email = String(fields.email || '').trim().toLocaleLowerCase('en');
  if (!email || /^phone\+[0-9a-f-]+@phone\.invalid$/i.test(email)) return fields;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(422, 'Enter a valid email address.');
  return {
    ...fields,
    email: `private+${uuid()}@private.invalid`,
    email_encrypted: await encryptPersonalData(env, email, 'account-email'),
    email_hash: await hashAccountEmail(env, email),
  };
}

async function encryptPersonalData(env, value, context) {
  const key = await derivePersonalDataKey(env, context, ['encrypt']);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    new TextEncoder().encode(value),
  );
  return `${PERSONAL_DATA_CIPHERTEXT_PREFIX}${toBase64Url(iv)}:${toBase64Url(ciphertext)}`;
}

async function decryptPersonalData(env, value, context) {
  if (typeof value !== 'string' || !value.startsWith(PERSONAL_DATA_CIPHERTEXT_PREFIX)) return value || '';
  const [, , iv, ciphertext] = value.split(':');
  if (!iv || !ciphertext) throw new HttpError(503, 'Stored personal data could not be read.');
  const key = await derivePersonalDataKey(env, context, ['decrypt']);
  try {
    const plaintext = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: decodeBase64Url(iv) },
      key,
      decodeBase64Url(ciphertext),
    );
    return new TextDecoder().decode(plaintext);
  } catch {
    console.error(`Personal data decryption failed for ${context}`);
    throw new HttpError(503, 'Stored personal data could not be read.');
  }
}

function phoneAuthReady(env) {
  return Boolean(
    phoneDataKeyReady(env) &&
    env.TWILIO_API_KEY_SID &&
    env.TWILIO_API_KEY_SECRET &&
    env.TWILIO_VERIFY_SERVICE_SID,
  );
}

async function twilioVerifyRequest(env, path, values) {
  if (!phoneAuthReady(env)) throw new HttpError(503, 'Mobile verification is not available yet. Please try again later.');
  const form = new URLSearchParams(values);
  const auth = btoa(`${env.TWILIO_API_KEY_SID}:${env.TWILIO_API_KEY_SECRET}`);
  let response;
  try {
    response = await fetch(`https://verify.twilio.com/v2/Services/${encodeURIComponent(env.TWILIO_VERIFY_SERVICE_SID)}/${path}`, {
      method: 'POST',
      headers: { authorization: `Basic ${auth}`, 'content-type': 'application/x-www-form-urlencoded' },
      body: form,
    });
  } catch (error) {
    console.error('Twilio Verify network request failed', {
      operation: path,
      error_type: error instanceof Error ? error.name : 'UnknownError',
    });
    throw new HttpError(503, 'We could not send or verify the mobile code. Please try again later.');
  }
  if (!response.ok) {
    let providerCode = null;
    let providerResponseFormat = 'json';
    try {
      const providerError = await response.json();
      providerCode = Number.isInteger(providerError?.code) ? providerError.code : null;
    } catch {
      providerResponseFormat = 'non-json';
    }
    console.error('Twilio Verify rejected a request', {
      operation: path,
      status: response.status,
      provider_code: providerCode,
      provider_response_format: providerResponseFormat,
    });
    throw new HttpError(503, 'We could not send or verify the mobile code. Please try again later.');
  }
  return response.json();
}

function configuredLimit(env, variable, fallback) {
  const limit = Number(env[variable] ?? fallback);
  if (!Number.isSafeInteger(limit) || limit < 1) throw new HttpError(503, 'This pilot operation is temporarily unavailable.');
  return limit;
}

function pilotLimits(env) {
  return {
    total_users: configuredLimit(env, 'SIGNUP_USER_LIMIT', PILOT_LIMIT_DEFAULTS.totalUsers),
    shoppers: configuredLimit(env, 'SIGNUP_SHOPPER_LIMIT', PILOT_LIMIT_DEFAULTS.shoppers),
    sellers: configuredLimit(env, 'SIGNUP_SELLER_LIMIT', PILOT_LIMIT_DEFAULTS.sellers),
    admins: configuredLimit(env, 'ADMIN_ROLE_LIMIT', PILOT_LIMIT_DEFAULTS.admins),
    superadmins: 1,
    products_per_seller: configuredLimit(env, 'SELLER_PRODUCT_LIMIT', PILOT_LIMIT_DEFAULTS.productsPerSeller),
    seller_media_per_seller: configuredLimit(env, 'SELLER_MEDIA_ASSET_LIMIT', PILOT_LIMIT_DEFAULTS.sellerMediaPerSeller),
    community_media_per_user: configuredLimit(env, 'COMMUNITY_MEDIA_ASSET_LIMIT', PILOT_LIMIT_DEFAULTS.communityMediaPerUser),
  };
}

async function assertSignupHasCapacity(db, env, accountType = null) {
  const limits = pilotLimits(env);
  const result = await db.prepare('SELECT COUNT(*) AS account_count FROM users').first();
  if (Number(result?.account_count || 0) >= limits.total_users) {
    throw new HttpError(409, `This pilot has reached its ${limits.total_users}-account limit. Email info@makelifeeasy.co.in to ask about availability.`);
  }
  if (accountType === 'buyer' || accountType === 'seller') {
    const roleLimit = accountType === 'buyer' ? limits.shoppers : limits.sellers;
    const roleCount = await db.prepare('SELECT COUNT(*) AS account_count FROM users WHERE account_type = ?')
      .bind(accountType).first();
    const label = accountType === 'buyer' ? 'shopper' : 'seller';
    if (Number(roleCount?.account_count || 0) >= roleLimit) {
      throw new HttpError(409, `This pilot has reached its ${roleLimit}-${label} account limit. Email info@makelifeeasy.co.in to ask about availability.`);
    }
  }
}

const USERNAME_PATTERN = /^[a-z0-9](?:[a-z0-9._]{1,28}[a-z0-9])$/;
const RESERVED_USERNAMES = new Set(['admin', 'administrator', 'help', 'makelifeeasy', 'official', 'root', 'support', 'team']);

function validateUsername(value) {
  const username = String(value || '').trim().replace(/^@/, '').toLocaleLowerCase('en');
  if (!USERNAME_PATTERN.test(username) || RESERVED_USERNAMES.has(username)) {
    throw new HttpError(422, 'Try a username like arun.kumar or madurai_maker. Use no spaces; dots and underscores are okay.');
  }
  return username;
}

async function usernameIsAvailable(db, username, exceptUserId = null) {
  const statement = exceptUserId
    ? db.prepare('SELECT id FROM users WHERE username = ? COLLATE NOCASE AND id <> ? LIMIT 1').bind(username, exceptUserId)
    : db.prepare('SELECT id FROM users WHERE username = ? COLLATE NOCASE LIMIT 1').bind(username);
  return !(await statement.first());
}

async function requireAvailableUsername(db, value, exceptUserId = null) {
  const username = validateUsername(value);
  if (!(await usernameIsAvailable(db, username, exceptUserId))) {
    throw new HttpError(409, 'That username is already taken. Choose another.');
  }
  return username;
}

async function updateUserUsername(db, userId, username) {
  try {
    await db.prepare('UPDATE users SET username = ? WHERE id = ?').bind(username, userId).run();
  } catch (error) {
    if (/UNIQUE constraint failed: users\.username/i.test(String(error?.message || ''))) {
      throw new HttpError(409, 'That username is already taken. Choose another.');
    }
    throw error;
  }
}

async function suggestUsername(db, displayName) {
  const base = String(displayName || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('en')
    .replace(/[^a-z0-9._]/g, '')
    .replace(/^[._]+|[._]+$/g, '')
    .slice(0, 30)
    .replace(/[._]+$/g, '') || 'maker';
  const root = base.length < 3 ? `${base}maker`.slice(0, 30) : base;
  for (let suffix = 0; suffix < 1000; suffix += 1) {
    const ending = suffix === 0 ? '' : `_${suffix + 1}`;
    const candidate = `${root.slice(0, 30 - ending.length)}${ending}`;
    if (!RESERVED_USERNAMES.has(candidate) && await usernameIsAvailable(db, candidate)) return candidate;
  }
  throw new HttpError(503, 'We could not suggest a username right now. Please choose one manually.');
}

async function insertSignupUser(db, env, fields) {
  fields = await protectSignupEmail(env, fields);
  const limits = pilotLimits(env);
  const columns = Object.keys(fields);
  const values = Object.values(fields);
  const expressions = values.map((value) => value && typeof value === 'object' && 'sql' in value ? value.sql : '?');
  const bindings = values.filter((value) => !(value && typeof value === 'object' && 'sql' in value));
  const roleLimit = fields.account_type === 'buyer'
    ? limits.shoppers
    : fields.account_type === 'seller'
      ? limits.sellers
      : null;
  const columnSql = columns.join(', ');
  const valuesSql = expressions.join(', ');
  const query = `INSERT INTO users (${columnSql})
    SELECT ${valuesSql}
    WHERE (SELECT COUNT(*) FROM users) < ?
    ${roleLimit === null ? '' : 'AND (SELECT COUNT(*) FROM users WHERE account_type = ?) < ?'}`;
  let result;
  try {
    result = await db.prepare(query).bind(
      ...bindings,
      limits.total_users,
      ...(roleLimit === null ? [] : [fields.account_type, roleLimit]),
    ).run();
  } catch (error) {
    if (/UNIQUE constraint failed: users\.username/i.test(String(error?.message || ''))) {
      throw new HttpError(409, 'That username is already taken. Choose another.');
    }
    throw error;
  }
  if (result.meta.changes === 0) {
    const accountType = fields.account_type;
    if (accountType === 'buyer' || accountType === 'seller') {
      const roleLimitForType = accountType === 'buyer' ? limits.shoppers : limits.sellers;
      const roleCount = await db.prepare('SELECT COUNT(*) AS account_count FROM users WHERE account_type = ?')
        .bind(accountType).first();
      if (Number(roleCount?.account_count || 0) >= roleLimitForType) {
        const label = accountType === 'buyer' ? 'shopper' : 'seller';
        throw new HttpError(409, `This pilot has reached its ${roleLimitForType}-${label} account limit. Email info@makelifeeasy.co.in to ask about availability.`);
      }
    }
    throw new HttpError(409, `This pilot has reached its ${limits.total_users}-account limit. Email info@makelifeeasy.co.in to ask about availability.`);
  }
}

async function requestPhoneCode(request, env, signup) {
  if (!originIsSame(request)) throw new HttpError(403, 'Cross-origin requests are not allowed.');
  if (!phoneAuthReady(env)) throw new HttpError(503, 'Mobile verification is not available yet. Please try again later.');
  await rateLimit(env.DB, request, signup ? 'phone-signup-otp-ip' : 'phone-login-otp-ip', 5, 600);
  const body = await readJson(request);
  const phone = normalizeIndianPhone(body.phone);
  const channel = body.channel === undefined ? 'sms' : String(body.channel).toLowerCase();
  if (!['sms', 'whatsapp'].includes(channel)) throw new HttpError(422, 'Choose SMS or WhatsApp for mobile verification.');
  if (channel === 'whatsapp' && env.TWILIO_WHATSAPP_ENABLED !== 'true') {
    throw new HttpError(503, 'WhatsApp verification is not available yet. Please choose SMS or try again later.');
  }
  await rateLimit(env.DB, request, signup ? 'phone-signup-otp-phone' : 'phone-login-otp-phone', 3, 600, phone);
  if (signup) {
    const accountType = body.account_type === 'seller' || body.role === 'seller' ? 'seller' : 'buyer';
    await assertSignupHasCapacity(env.DB, env, accountType);
    const name = String(body.display_name || body.name || '').trim();
    await requireAvailableUsername(env.DB, body.username);
    const storeName = String(body.store_name || body.storeName || '').trim();
    const location = String(body.location || '').trim();
    if (name.length < 2 || name.length > 120) throw new HttpError(422, 'Enter your name.');
    if (accountType === 'seller' && (storeName.length < 2 || storeName.length > 160)) throw new HttpError(422, 'Enter a shop name between 2 and 160 characters.');
    if (location) {
      const district = await env.DB.prepare('SELECT id FROM districts WHERE is_active = 1 AND name_en = ? COLLATE NOCASE').bind(location).first();
      if (!district) throw new HttpError(422, 'Select a valid Tamil Nadu district.');
    }
  } else {
    const phoneHash = await hashPhoneNumber(env, phone);
    const account = await env.DB.prepare(`SELECT id FROM users
      WHERE (phone_number_hash = ? OR phone_number = ?)
        AND phone_verified_at IS NOT NULL AND status = ?`)
      .bind(phoneHash, phone, 'active').first();
    if (!account) return json({ message: 'If an active account matches that number, a sign-in code will be sent.' }, 202);
  }
  await twilioVerifyRequest(env, 'Verifications', { To: phone, Channel: channel });
  return json({ message: signup ? 'If this number can be used, a verification code has been sent.' : 'If an active account matches that number, a sign-in code will be sent.' }, 202);
}

async function checkPhoneCode(request, env, signup) {
  if (!originIsSame(request)) throw new HttpError(403, 'Cross-origin requests are not allowed.');
  await rateLimit(env.DB, request, signup ? 'phone-signup-verify-ip' : 'phone-login-verify-ip', 10, 600);
  const body = await readJson(request);
  const phone = normalizeIndianPhone(body.phone);
  const code = String(body.code || '').trim();
  if (!/^\d{4,10}$/.test(code)) throw new HttpError(401, 'The mobile code is invalid or has expired.');
  await rateLimit(env.DB, request, signup ? 'phone-signup-verify-phone' : 'phone-login-verify-phone', 5, 600, phone);
  const verification = await twilioVerifyRequest(env, 'VerificationCheck', { To: phone, Code: code });
  if (verification.status !== 'approved') throw new HttpError(401, 'The mobile code is invalid or has expired.');
  if (signup) {
    const name = String(body.display_name || body.name || '').trim();
    const username = await requireAvailableUsername(env.DB, body.username);
    const accountType = body.account_type === 'seller' ? 'seller' : body.account_type === 'buyer' ? 'buyer' : null;
    const storeName = String(body.store_name || '').trim();
    const location = String(body.location || '').trim();
    if (name.length < 2 || name.length > 120 || !accountType) throw new HttpError(422, 'The signup details are invalid. Start again.');
    if (accountType === 'seller' && (storeName.length < 2 || storeName.length > 160)) throw new HttpError(422, 'Enter a valid shop name.');
    let district = null;
    if (location) {
      district = await env.DB.prepare('SELECT id FROM districts WHERE is_active = 1 AND name_en = ? COLLATE NOCASE').bind(location).first();
      if (!district) throw new HttpError(422, 'Select a valid Tamil Nadu district.');
    }
    const phoneHash = await hashPhoneNumber(env, phone);
    const existing = await env.DB.prepare('SELECT id FROM users WHERE phone_number_hash = ? OR phone_number = ?')
      .bind(phoneHash, phone).first();
    if (existing) throw new HttpError(409, 'An account already uses this mobile number. Sign in instead.');
    const id = uuid();
    const hiddenEmail = `phone+${uuid()}@phone.invalid`;
    const user = { id, email: hiddenEmail, display_name: name, username, account_type: accountType };
    await insertSignupUser(env.DB, env, {
      id, email: hiddenEmail, username, display_name: name, google_subject: `phone:${uuid()}`,
      account_type: accountType, status: 'active',
      phone_number: await encryptPhoneNumber(env, phone), phone_number_hash: phoneHash,
      phone_verified_at: { sql: "strftime('%Y-%m-%dT%H:%M:%fZ', 'now')" },
    });
    if (accountType === 'seller') {
      try { await createSeller(env.DB, env, user, storeName, location); }
      catch (error) { await env.DB.prepare('DELETE FROM users WHERE id = ?').bind(id).run(); throw error; }
    } else if (district) {
      await env.DB.prepare('UPDATE users SET shopping_district_id = ? WHERE id = ?').bind(district.id, id).run();
    }

    return issueSession(env.DB, request, id, env);
  }
  const phoneHash = await hashPhoneNumber(env, phone);
  const account = await env.DB.prepare(`SELECT id, status, phone_verified_at FROM users
    WHERE phone_number_hash = ? OR phone_number = ?`)
    .bind(phoneHash, phone).first();
  if (!account || account.status !== 'active' || !account.phone_verified_at) throw new HttpError(401, 'The mobile code is invalid or has expired.');
  return issueSession(env.DB, request, account.id, env);
}

async function createAccountToken(db, userId, purpose, lifetimeSeconds) {
  const raw = randomToken();
  const now = Math.floor(Date.now() / 1000);
  await db.prepare(`UPDATE account_tokens SET used_at = ? WHERE user_id = ? AND purpose = ? AND used_at IS NULL`)
    .bind(now, userId, purpose).run();
  await db.prepare(`INSERT INTO account_tokens (id, user_id, purpose, token_hash, expires_at) VALUES (?, ?, ?, ?, ?)`)
    .bind(uuid(), userId, purpose, await sha256(raw), now + lifetimeSeconds).run();
  return raw;
}

async function createPasswordAccount(request, env) {
  if (!originIsSame(request)) throw new HttpError(403, 'Cross-origin requests are not allowed.');
  await rateLimit(env.DB, request, 'password-signup', 5, 60);
  const body = await readJson(request);
  const email = String(body.email || '').trim().toLowerCase();
  const name = String(body.name || '').trim();
  const username = await requireAvailableUsername(env.DB, body.username);
  const password = String(body.password || '');
  const accountType = (body.account_type || body.role) === 'seller' ? 'seller' : 'buyer';
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(422, 'Enter a valid email address.');
  if (name.length < 2 || name.length > 120) throw new HttpError(422, 'Enter your name.');
  if (password.length < 12 || password.length > 128) throw new HttpError(422, 'Use a password between 12 and 128 characters.');
  if (!env.RESEND_API_KEY || !env.AUTH_EMAIL_FROM) throw new HttpError(503, 'Account email is not configured yet. Please try again later.');
  const existing = await findUserByEmail(env.DB, env, email);
  if (existing) throw new HttpError(409, 'An account already exists for this email address. Sign in with your username and password, use an email sign-in code, or reset your password.');
  await assertSignupHasCapacity(env.DB, env, accountType);
  const passwordHash = await hashPassword(password);
  const user = { id: uuid(), email, username, display_name: name, account_type: accountType };
  const subject = `password:${uuid()}`;
  await insertSignupUser(env.DB, env, {
    id: user.id, email, username, display_name: name, google_subject: subject,
    account_type: accountType, status: 'active', password_hash: passwordHash,
    email_verified_at: null,
  });
  if (accountType === 'seller') {
    try { await createSeller(env.DB, env, user, body.store_name, body.location); }
    catch (error) { await env.DB.prepare('DELETE FROM users WHERE id = ?').bind(user.id).run(); throw error; }
  }
  await createEmailOtpChallenge(env, user, 'email_verification', 'Verify your MakeLifeEasy account');
  return json({ message: 'Account created. Enter the six-digit code sent to your email to verify it and sign in.' }, 201);
}

async function loginPassword(request, env) {
  if (!originIsSame(request)) throw new HttpError(403, 'Cross-origin requests are not allowed.');
  await rateLimit(env.DB, request, 'password-login', 10, 60);
  const body = await readJson(request);
  const username = String(body.username || '').trim().replace(/^@/, '').toLowerCase();
  const password = String(body.password || '');
  if (!username || username.length > 30 || !password || password.length > 128) {
    throw new HttpError(401, 'Username or password is incorrect.');
  }
  const user = await env.DB.prepare('SELECT id, password_hash, email_verified_at, status FROM users WHERE username = ? COLLATE NOCASE').bind(username).first();
  const valid = await verifyPassword(password, user?.password_hash || DUMMY_PASSWORD_HASH);
  if (!user) throw new HttpError(404, 'No account was found for that username. Check the username or create an account.');
  if (!valid) throw new HttpError(401, 'That password does not match this username. Try again or reset your password.');
  if (user.status !== 'active') throw new HttpError(403, 'This account is not active.');
  if (!user.email_verified_at) throw new HttpError(403, 'Verify your email address before signing in. Enter the code sent to your email or request another code.');
  return issueSession(env.DB, request, user.id, env);
}

function createEmailCode() {
  const limit = Math.floor(0x1_0000_0000 / 1_000_000) * 1_000_000;
  const bytes = new Uint32Array(1);
  do crypto.getRandomValues(bytes); while (bytes[0] >= limit);
  return String(bytes[0] % 1_000_000).padStart(6, '0');
}

function emailOtpHash(secret, userId, code) {
  return sha256(`makelifeeasy:email-otp:v1:${secret}:${userId}:${code}`);
}

async function createEmailOtpChallenge(env, user, purpose, subject) {
  const code = createEmailCode();
  const now = Math.floor(Date.now() / 1000);
  const id = uuid();
  await env.DB.prepare('UPDATE email_sign_in_codes SET used_at = ? WHERE user_id = ? AND purpose = ? AND used_at IS NULL')
    .bind(now, user.id, purpose).run();
  await env.DB.prepare('INSERT INTO email_sign_in_codes (id, user_id, code_hash, expires_at, purpose) VALUES (?, ?, ?, ?, ?)')
    .bind(id, user.id, await emailOtpHash(env.RESEND_API_KEY, user.id, code), now + 10 * 60, purpose).run();
  try {
    await sendAccountEmail(env, user.email, subject, `Your six-digit code is ${code}. It expires in 10 minutes.\n\nIf you did not request this code, you can ignore this email.`);
  } catch (error) {
    await env.DB.prepare('UPDATE email_sign_in_codes SET used_at = ? WHERE id = ? AND used_at IS NULL').bind(now, id).run();
    throw error;
  }
}

async function requestEmailOtp(request, env) {
  if (!originIsSame(request)) throw new HttpError(403, 'Cross-origin requests are not allowed.');
  await rateLimit(env.DB, request, 'email-otp-request-ip', 5, 600);
  const body = await readJson(request);
  const email = String(body.email || '').trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(422, 'Enter a valid email address.');
  await rateLimit(env.DB, request, 'email-otp-request-email', 3, 600, email);
  if (!env.RESEND_API_KEY || !env.AUTH_EMAIL_FROM) throw new HttpError(503, 'Account email is not configured yet. Please try again later.');

  const user = await findUserByEmail(
    env.DB,
    env,
    email,
    "id, email_verified_at, status",
  );
  const responseMessage = 'If an active, verified account matches that email, a sign-in code will be sent.';
  if (!user || !user.email_verified_at || user.status !== 'active') return json({ message: responseMessage }, 202);

  await createEmailOtpChallenge(env, { ...user, email }, 'sign_in', 'Your MakeLifeEasy sign-in code');
  return json({ message: responseMessage }, 202);
}

async function verifyEmailOtp(request, env) {
  if (!originIsSame(request)) throw new HttpError(403, 'Cross-origin requests are not allowed.');
  await rateLimit(env.DB, request, 'email-otp-verify-ip', 10, 600);
  const body = await readJson(request);
  const email = String(body.email || '').trim().toLowerCase();
  const code = String(body.code || '').trim();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^\d{6}$/.test(code)) {
    throw new HttpError(401, 'The sign-in code is invalid or has expired.');
  }
  await rateLimit(env.DB, request, 'email-otp-verify-email', 5, 600, email);
  const user = await findUserByEmail(env.DB, env, email, 'id, email_verified_at, status');
  if (!user || !user.email_verified_at || user.status !== 'active') throw new HttpError(401, 'The sign-in code is invalid or has expired.');

  const now = Math.floor(Date.now() / 1000);
  const challenge = await env.DB.prepare(`SELECT id, code_hash, expires_at, attempts FROM email_sign_in_codes
    WHERE user_id = ? AND purpose = 'sign_in' AND used_at IS NULL ORDER BY created_at DESC LIMIT 1`).bind(user.id).first();
  if (!challenge || challenge.expires_at <= now || challenge.attempts >= 5) {
    if (challenge) await env.DB.prepare('UPDATE email_sign_in_codes SET used_at = ? WHERE id = ? AND used_at IS NULL').bind(now, challenge.id).run();
    throw new HttpError(401, 'The sign-in code is invalid or has expired.');
  }

  const expected = await emailOtpHash(env.RESEND_API_KEY || '', user.id, code);
  if (expected !== challenge.code_hash) {
    await env.DB.prepare('UPDATE email_sign_in_codes SET attempts = attempts + 1, used_at = CASE WHEN attempts + 1 >= 5 THEN ? ELSE used_at END WHERE id = ? AND used_at IS NULL AND attempts < 5')
      .bind(now, challenge.id).run();
    throw new HttpError(401, 'The sign-in code is invalid or has expired.');
  }

  const claimed = await env.DB.prepare(`UPDATE email_sign_in_codes SET used_at = ?, attempts = attempts + 1
    WHERE id = ? AND used_at IS NULL AND expires_at > ? AND attempts < 5 RETURNING user_id`)
    .bind(now, challenge.id, now).first();
  if (!claimed) throw new HttpError(401, 'The sign-in code is invalid or has expired.');
  return issueSession(env.DB, request, claimed.user_id, env);
}

async function verifySignupEmailOtp(request, env) {
  if (!originIsSame(request)) throw new HttpError(403, 'Cross-origin requests are not allowed.');
  await rateLimit(env.DB, request, 'email-verification-otp-ip', 10, 600);
  const body = await readJson(request);
  const identifier = String(body.identifier || body.username || body.email || '').trim().toLowerCase();
  const code = String(body.code || '').trim();
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier);
  const isUsername = USERNAME_PATTERN.test(identifier.replace(/^@/, ''));
  if (identifier.length > 254 || (!isEmail && !isUsername) || !/^\d{6}$/.test(code)) {
    throw new HttpError(401, 'The verification code is invalid or has expired.');
  }
  await rateLimit(env.DB, request, 'email-verification-otp-identifier', 5, 600, identifier);
  const user = isEmail
    ? await findUserByEmail(env.DB, env, identifier, 'id, email_verified_at, status, password_hash')
    : await env.DB.prepare('SELECT id, email_verified_at, status, password_hash FROM users WHERE username = ? COLLATE NOCASE').bind(identifier.replace(/^@/, '')).first();
  if (!isEmail && user) {
    const account = await env.DB.prepare('SELECT email, email_encrypted FROM users WHERE id = ?').bind(user.id).first();
    if (account) user.email = await decryptPersonalData(env, account.email_encrypted || account.email, 'account-email');
  }
  if (!user || user.email_verified_at || user.status !== 'active' || !user.password_hash) {
    throw new HttpError(401, 'The verification code is invalid or has expired.');
  }
  const now = Math.floor(Date.now() / 1000);
  const challenge = await env.DB.prepare(`SELECT id, code_hash, expires_at, attempts FROM email_sign_in_codes
    WHERE user_id = ? AND purpose = 'email_verification' AND used_at IS NULL ORDER BY created_at DESC LIMIT 1`)
    .bind(user.id).first();
  if (!challenge || challenge.expires_at <= now || challenge.attempts >= 5) {
    if (challenge) await env.DB.prepare('UPDATE email_sign_in_codes SET used_at = ? WHERE id = ? AND used_at IS NULL').bind(now, challenge.id).run();
    throw new HttpError(401, 'The verification code is invalid or has expired.');
  }
  const expected = await emailOtpHash(env.RESEND_API_KEY || '', user.id, code);
  if (expected !== challenge.code_hash) {
    await env.DB.prepare('UPDATE email_sign_in_codes SET attempts = attempts + 1, used_at = CASE WHEN attempts + 1 >= 5 THEN ? ELSE used_at END WHERE id = ? AND used_at IS NULL AND attempts < 5')
      .bind(now, challenge.id).run();
    throw new HttpError(401, 'The verification code is invalid or has expired.');
  }
  const claimed = await env.DB.prepare(`UPDATE email_sign_in_codes SET used_at = ?, attempts = attempts + 1
    WHERE id = ? AND purpose = 'email_verification' AND used_at IS NULL AND expires_at > ? AND attempts < 5 RETURNING user_id`)
    .bind(now, challenge.id, now).first();
  if (!claimed) throw new HttpError(401, 'The verification code is invalid or has expired.');
  await env.DB.prepare('UPDATE users SET email_verified_at = strftime(\'%Y-%m-%dT%H:%M:%fZ\', \'now\') WHERE id = ?')
    .bind(claimed.user_id).run();
  return issueSession(env.DB, request, claimed.user_id, env);
}

async function requestAccountEmail(request, env, purpose) {
  if (!originIsSame(request)) throw new HttpError(403, 'Cross-origin requests are not allowed.');
  await rateLimit(env.DB, request, purpose === 'password_reset' ? 'password-reset' : 'email-verify-resend', 3, 600);
  if (!env.RESEND_API_KEY || !env.AUTH_EMAIL_FROM) throw new HttpError(503, 'Account email is not configured yet. Please try again later.');
  const body = await readJson(request);
  const identifier = String(body.identifier || body.username || body.email || '').trim().toLowerCase();
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier);
  if (purpose === 'password_reset' && !isEmail) throw new HttpError(422, 'Enter the email address on your account.');
  if (purpose === 'email_verification' && !isEmail && !USERNAME_PATTERN.test(identifier.replace(/^@/, ''))) {
    throw new HttpError(422, 'Enter your username or account email.');
  }
  const user = isEmail
    ? await findUserByEmail(env.DB, env, identifier, 'id, email_verified_at, password_hash, status')
    : purpose === 'email_verification'
      ? await env.DB.prepare('SELECT id, email, email_encrypted, email_verified_at, password_hash FROM users WHERE username = ? COLLATE NOCASE').bind(identifier.replace(/^@/, '')).first()
      : null;
  if (purpose === 'email_verification' && !isEmail && user) {
    user.email = await decryptPersonalData(env, user.email_encrypted || user.email, 'account-email');
  }
  let message = purpose === 'password_reset'
    ? 'If an account matches that address, password reset instructions will be sent.'
    : 'If an account needs email verification, a verification code will be sent.';
  if (user && (purpose === 'password_reset'
    ? Boolean(user.email_verified_at && user.status === 'active')
    : !user.email_verified_at)) {
    if (purpose === 'email_verification' && user.password_hash) {
      await createEmailOtpChallenge(env, user, 'email_verification', 'Verify your MakeLifeEasy account');
      return json({ message }, 202);
    }
    const token = await createAccountToken(env.DB, user.id, purpose, purpose === 'password_reset' ? 30 * 60 : 24 * 60 * 60);
    const fragment = purpose === 'password_reset' ? 'reset_token' : 'verify_token';
    const action = purpose === 'password_reset' ? 'Reset your password' : 'Verify your email address';
    const link = `${new URL(request.url).origin}/#${fragment}=${encodeURIComponent(token)}`;
    await sendAccountEmail(env, user.email, `${action} - MakeLifeEasy`, `${action}:\n\n${link}\n\nIf you did not request this, you can ignore this email.`);
  }
  return json({ message }, 202);
}

async function confirmAccountAction(request, env, purpose) {
  if (!originIsSame(request)) throw new HttpError(403, 'Cross-origin requests are not allowed.');
  await rateLimit(env.DB, request, purpose === 'password_reset' ? 'password-reset-confirm' : 'email-verify-confirm', 10, 600);
  const body = await readJson(request);
  const token = String(body.token || '');
  const record = await env.DB.prepare(`SELECT id, user_id FROM account_tokens WHERE token_hash = ? AND purpose = ? AND used_at IS NULL AND expires_at > ?`)
    .bind(await sha256(token), purpose, Math.floor(Date.now() / 1000)).first();
  if (!record) throw new HttpError(400, 'This link is invalid or has expired. Request a new one.');
  if (purpose === 'email_verification') {
    const account = await env.DB.prepare('SELECT password_hash FROM users WHERE id = ?').bind(record.user_id).first();
    await env.DB.batch([
      env.DB.prepare('UPDATE users SET email_verified_at = strftime(\'%Y-%m-%dT%H:%M:%fZ\', \'now\') WHERE id = ?').bind(record.user_id),
      env.DB.prepare('UPDATE account_tokens SET used_at = ? WHERE id = ?').bind(Math.floor(Date.now() / 1000), record.id),
    ]);
    return json({ email_verified: true, message: account?.password_hash ? 'Email verified. You can now sign in.' : 'Email verified. Sign in and choose Forgot password to set your password.' });
  }
  const password = String(body.new_password || '');
  if (password.length < 12 || password.length > 128) throw new HttpError(422, 'Use a password between 12 and 128 characters.');
  const hash = await hashPassword(password);
  const now = Math.floor(Date.now() / 1000);
  await env.DB.batch([
    env.DB.prepare('UPDATE users SET password_hash = ? WHERE id = ?').bind(hash, record.user_id),
    env.DB.prepare('UPDATE account_tokens SET used_at = ? WHERE id = ?').bind(now, record.id),
    env.DB.prepare('UPDATE auth_sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL').bind(now, record.user_id),
  ]);
  return json({ message: 'Password updated. Sign in with your new password.' });
}

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function rateLimit(db, request, bucket, maxRequests, windowSeconds, subject = null) {
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const key = await sha256(subject === null ? `${bucket}:${ip}` : `${bucket}:subject:${subject}`);
  const now = Math.floor(Date.now() / 1000);
  const start = Math.floor(now / windowSeconds) * windowSeconds;
  const result = await db
    .prepare(
      `INSERT INTO auth_rate_limits (bucket_key, bucket_start, request_count)
       VALUES (?, ?, 1)
       ON CONFLICT(bucket_key) DO UPDATE SET
         request_count = CASE WHEN bucket_start = excluded.bucket_start
           THEN request_count + 1 ELSE 1 END,
         bucket_start = excluded.bucket_start
       RETURNING request_count`,
    )
    .bind(key, start)
    .first();
  if (result.request_count > maxRequests) throw new HttpError(429, 'Too many attempts. Try again later.');
}

async function verifyGoogleCredential(credential, clientId) {
  if (typeof credential !== 'string' || credential.length > 10_000) {
    throw new HttpError(422, 'A valid Google credential is required.');
  }
  const response = await fetch(
    `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`,
  );
  if (!response.ok) throw new HttpError(401, 'Google sign-in could not be verified.');
  const claims = await response.json();
  if (
    claims.aud !== clientId ||
    !['accounts.google.com', 'https://accounts.google.com'].includes(claims.iss) ||
    Number(claims.exp) <= Math.floor(Date.now() / 1000) ||
    claims.email_verified !== 'true' ||
    typeof claims.sub !== 'string' ||
    typeof claims.email !== 'string' ||
    typeof claims.name !== 'string'
  ) {
    throw new HttpError(401, 'Google sign-in could not be verified.');
  }
  return claims;
}

async function userOutput(db, env, userId) {
  // Repair administrator accounts whose account type was changed by an older seller flow.
  await db.prepare(`UPDATE users SET account_type = 'admin', innovate_score = 0
    WHERE id = ? AND EXISTS (SELECT 1 FROM user_roles ur WHERE ur.user_id = users.id
      AND ur.role_code IN ('admin', 'superadmin') AND ur.revoked_at IS NULL)`)
    .bind(userId).run();
  const user = await db
    .prepare(
      `SELECT u.id, u.username, u.display_name,
              CASE WHEN u.phone_number IS NOT NULL THEN NULL ELSE COALESCE(u.email_encrypted, u.email) END AS email,
              u.bio, u.account_type, u.status, u.email_verified_at, u.phone_verified_at,
              CASE WHEN u.account_type = 'buyer'
                AND NOT EXISTS (SELECT 1 FROM user_roles ur WHERE ur.user_id = u.id AND ur.role_code IN ('admin', 'superadmin') AND ur.revoked_at IS NULL)
              THEN u.innovate_score ELSE NULL END AS innovate_score,
              (SELECT COUNT(*) FROM community_user_follows f WHERE f.followed_user_id = u.id) AS follower_count,
              u.avatar_media_id IS NOT NULL AS has_avatar,
              u.shopping_district_id, d.name_en AS shopping_district_name, u.profile_setup_completed_at, u.created_at
       FROM users u LEFT JOIN districts d ON d.id = u.shopping_district_id WHERE u.id = ?`,
    )
    .bind(userId)
    .first();
  if (!user) throw new HttpError(401, 'Your session has expired. Sign in again.');
  if (user.email) user.email = await decryptPersonalData(env, user.email, 'account-email');
  const memberships = await db
    .prepare(
      `SELECT s.id AS seller_id, s.display_name AS seller_name, s.slug AS seller_slug,
              s.status AS seller_status, sm.role, d.name_en AS location, s.bio,
              s.delivery_radius_km, s.delivery_over_30, s.contact_enabled,
              3 * (SELECT COUNT(*) FROM products p WHERE p.seller_id = s.id AND p.status = 'active'
                AND p.created_at >= strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-30 days')) +
              (SELECT COUNT(*) FROM product_likes l JOIN products p ON p.id = l.product_id
                WHERE p.seller_id = s.id AND p.status = 'active'
                  AND l.created_at >= strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-30 days')) AS seller_score,
              (SELECT COUNT(*) FROM followed_sellers fs WHERE fs.seller_id = s.id) AS follower_count,
              CASE WHEN s.avatar_media_id IS NOT NULL AND s.status = 'active'
                THEN '/api/v1/store-media/' || s.avatar_media_id ELSE NULL END AS seller_avatar_url
       FROM seller_members sm JOIN sellers s ON s.id = sm.seller_id
       LEFT JOIN districts d ON d.id = s.home_district_id
       WHERE sm.user_id = ? AND sm.status = 'active'
         AND NOT EXISTS (SELECT 1 FROM user_roles ur WHERE ur.user_id = sm.user_id
           AND ur.role_code IN ('admin','superadmin') AND ur.revoked_at IS NULL)
       ORDER BY s.created_at`,
    )
    .bind(userId)
    .all();
  const roles = await db.prepare(`SELECT role_code FROM user_roles WHERE user_id = ? AND revoked_at IS NULL`).bind(userId).all();
  return {
    ...user,
    phone_number: null,
    phone_verified: Boolean(user.phone_verified_at),
    email_verified: Boolean(user.email_verified_at || user.phone_verified_at),
    profile_setup_complete: Boolean(user.profile_setup_completed_at),
    is_admin: roles.results.some((role) => role.role_code === 'admin'),
    is_superadmin: roles.results.some((role) => role.role_code === 'superadmin'),
    seller_memberships: memberships.results,
  };
}

async function isAdministrator(db, user) {
  return user.account_type === 'admin' || user.is_admin === true || user.is_superadmin === true;
}

async function currentSession(request, db, env) {
  const rawToken = parseCookies(request)[SESSION_COOKIE];
  if (!rawToken) return null;
  const session = await db
    .prepare(
      `SELECT id, user_id, csrf_token FROM auth_sessions
       WHERE token_hash = ? AND revoked_at IS NULL AND expires_at > ?`,
    )
    .bind(await sha256(rawToken), Math.floor(Date.now() / 1000))
    .first();
  if (!session) return null;
  const user = await userOutput(db, env, session.user_id);
  if (user.status !== 'active') throw new HttpError(403, 'This account is not active.');
  return { session, user };
}

async function requireMutation(request, env) {
  if (!originIsSame(request)) throw new HttpError(403, 'Cross-origin requests are not allowed.');
  const auth = await currentSession(request, env.DB, env);
  if (!auth) throw new HttpError(401, 'Sign in to continue.');
  if (!auth.user.email_verified) throw new HttpError(403, 'Verify your email address before using account features.');
  if (request.headers.get('X-CSRF-Token') !== auth.session.csrf_token) {
    throw new HttpError(403, 'Your security token expired. Refresh and try again.');
  }
  return auth;
}

async function issueSession(db, request, userId, env, extra = {}) {
  const rawToken = randomToken();
  const csrfToken = randomToken(24);
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  const id = uuid();
  await db
    .prepare(
      `INSERT INTO auth_sessions (id, user_id, token_hash, csrf_token, expires_at)
       VALUES (?, ?, ?, ?, ?)`,
    )
    .bind(id, userId, await sha256(rawToken), csrfToken, expiresAt)
    .run();
  const user = await userOutput(db, env, userId);
  return json(
    { user, csrf_token: csrfToken, ...extra },
    200,
    { 'set-cookie': sessionCookie(rawToken) },
  );
}

async function sellerForUser(db, userId) {
  return db
    .prepare(
      `SELECT s.id, s.display_name, s.slug, s.status, s.bio, s.home_district_id, d.name_en AS location,
              s.contact_enabled
       FROM seller_members sm JOIN sellers s ON s.id = sm.seller_id
       LEFT JOIN districts d ON d.id = s.home_district_id
       WHERE sm.user_id = ? AND sm.status = 'active' AND sm.role = 'owner'
         AND NOT EXISTS (SELECT 1 FROM user_roles ur WHERE ur.user_id = sm.user_id
           AND ur.role_code IN ('admin','superadmin') AND ur.revoked_at IS NULL)
       ORDER BY s.created_at LIMIT 1`,
    )
    .bind(userId)
    .first();
}

function slugify(value) {
  return value
    .toLocaleLowerCase('en')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 90) || 'local-maker';
}

async function createSeller(db, env, user, storeName, location) {
  if (user.account_type === 'admin' || user.is_admin || user.is_superadmin ||
      await db.prepare(`SELECT 1 FROM user_roles WHERE user_id = ? AND role_code IN ('admin','superadmin') AND revoked_at IS NULL LIMIT 1`).bind(user.id).first()) {
    throw new HttpError(403, 'Administrator accounts cannot apply for seller access.');
  }
  const sellerLimit = configuredLimit(env, 'SIGNUP_SELLER_LIMIT', PILOT_LIMIT_DEFAULTS.sellers);
  const name = String(storeName || user.display_name).trim().slice(0, 160);
  if (name.length < 2) throw new HttpError(422, 'Store name must have at least 2 characters.');
  const district = location
    ? await db
        .prepare('SELECT id FROM districts WHERE is_active = 1 AND name_en = ? COLLATE NOCASE')
        .bind(String(location).trim())
        .first()
    : null;
  if (location && !district) throw new HttpError(422, 'Select a valid Tamil Nadu district.');
  const sellerId = uuid();
  const memberId = uuid();
  const slug = `${slugify(name)}-${crypto.randomUUID().slice(0, 8)}`;
  const result = await db.batch([
    db
      .prepare(
        `INSERT INTO sellers (id, slug, display_name, home_district_id, status)
         SELECT ?, ?, ?, ?, 'pending'
         WHERE (SELECT COUNT(*) FROM sellers) < ?`,
      )
      .bind(sellerId, slug, name, district?.id ?? null, sellerLimit),
    db
      .prepare(
        `INSERT INTO seller_members (id, user_id, seller_id, role, status)
         SELECT ?, ?, ?, 'owner', 'active'
         WHERE EXISTS (SELECT 1 FROM sellers WHERE id = ?)`,
      )
      .bind(memberId, user.id, sellerId, sellerId),
    db.prepare(`UPDATE users SET account_type = 'seller', innovate_score = 0 WHERE id = ? AND account_type = 'seller'
      AND EXISTS (SELECT 1 FROM seller_members WHERE seller_id = ? AND user_id = ?)`)
      .bind(user.id, sellerId, user.id),
  ]);
  if (!result[0]?.meta?.changes) {
    throw new HttpError(409, `This pilot has reached its ${sellerLimit}-seller account limit. Email info@makelifeeasy.co.in to ask about availability.`);
  }
}

async function completeAccountProfile(request, env, active) {
  const body = await readJson(request);
  const name = String(body.display_name || '').trim();
  const username = await requireAvailableUsername(env.DB, body.username, active.user.id);
  const bio = String(body.bio || '').trim();
  const location = String(body.location || '').trim();
  if (name.length < 2 || name.length > 120 || bio.length > 500) {
    throw new HttpError(422, 'Profile name or bio is invalid.');
  }
  if (!location) throw new HttpError(422, 'Choose your district to continue.');
  const district = await env.DB
    .prepare('SELECT id FROM districts WHERE is_active = 1 AND name_en = ? COLLATE NOCASE')
    .bind(location)
    .first();
  if (!district) throw new HttpError(422, 'Select a valid Tamil Nadu district.');

  const storeName = String(body.store_name || name).trim();
  await updateUserUsername(env.DB, active.user.id, username);
  await env.DB.prepare('UPDATE users SET display_name = ?, bio = ?, shopping_district_id = ? WHERE id = ?')
    .bind(name, bio, district.id, active.user.id)
    .run();

  if (active.user.account_type === 'seller') {
    const seller = await sellerForUser(env.DB, active.user.id);
    if (seller) {
      await env.DB.prepare('UPDATE sellers SET display_name = ?, home_district_id = ? WHERE id = ?')
        .bind(storeName, district.id, seller.id)
        .run();
    } else {
      await createSeller(env.DB, env, { ...active.user, display_name: name }, storeName, location);
    }
  }

  await env.DB.prepare(`UPDATE users SET profile_setup_completed_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
    WHERE id = ? AND profile_setup_completed_at IS NULL`)
    .bind(active.user.id)
    .run();
  return json({ user: await userOutput(env.DB, env, active.user.id), csrf_token: active.session.csrf_token });
}

async function upgradeShopperToSeller(request, env, active) {
  if (active.user.is_admin || active.user.is_superadmin || active.user.account_type !== 'buyer')
    throw new HttpError(403, 'Only shopper accounts can apply to become sellers.');
  if (await sellerForUser(env.DB, active.user.id)) {
    throw new HttpError(409, 'This account already has a seller profile.');
  }
  const body = await readJson(request);
  const storeName = String(body.store_name || active.user.display_name || '').trim();
  if (storeName.length < 2 || storeName.length > 160) {
    throw new HttpError(422, 'Store name must have between 2 and 160 characters.');
  }
  const district = String(body.location || active.user.shopping_district_name || '').trim();
  if (!district) throw new HttpError(422, 'Choose your district to continue.');
  await createSeller(env.DB, env, active.user, storeName, district);
  return json({ user: await userOutput(env.DB, env, active.user.id), csrf_token: active.session.csrf_token }, 201);
}

async function sellerApplication(db, env, userId) {
  const account = await db.prepare(`SELECT account_type FROM users WHERE id = ?`).bind(userId).first();
  const adminRole = await db.prepare(`SELECT 1 FROM user_roles WHERE user_id = ? AND role_code IN ('admin','superadmin') AND revoked_at IS NULL LIMIT 1`).bind(userId).first();
  if (!account || account.account_type === 'admin' || adminRole) throw new HttpError(403, 'Administrator accounts cannot access seller applications.');
  const seller = await sellerForUser(db, userId);
  if (!seller) throw new HttpError(403, 'Seller profile access is required.');
  const application = await db.prepare(
    `SELECT sa.id, sa.seller_type, sa.contact_phone,
            COALESCE(sa.business_address_encrypted, sa.business_address) AS business_address,
            sa.district_id,
            d.name_en AS district, sa.product_categories, sa.business_description,
            sa.policy_accepted_at, sa.status, sa.created_at, sa.review_note,
            s.delivery_radius_km, s.delivery_over_30
     FROM seller_applications sa JOIN districts d ON d.id = sa.district_id
     JOIN sellers s ON s.id = sa.seller_id
     WHERE sa.seller_id = ?`,
  ).bind(seller.id).first();
  if (!application) return { application: null };
  return {
    application: {
      ...application,
      contact_phone: await decryptPhoneNumber(env, application.contact_phone),
      business_address: await decryptPersonalData(env, application.business_address, 'seller-business-address'),
      product_categories: JSON.parse(application.product_categories),
    },
  };
}

async function publicSellerProfile(db, slug) {
  const seller = await db.prepare(`SELECT s.id, s.slug, s.display_name, s.bio, s.avatar_media_id,
      s.delivery_radius_km, s.delivery_over_30, d.name_en AS district,
      sa.business_description, owner.display_name AS owner_name, owner.username AS owner_username,
      3 * (SELECT COUNT(*) FROM products p WHERE p.seller_id = s.id AND p.status = 'active'
        AND p.created_at >= strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-30 days')) +
      (SELECT COUNT(*) FROM product_likes l JOIN products p ON p.id = l.product_id
        WHERE p.seller_id = s.id AND p.status = 'active'
          AND l.created_at >= strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-30 days')) AS seller_score,
      s.contact_enabled AS contact_enabled,
      (SELECT COUNT(*) FROM followed_sellers fs WHERE fs.seller_id = s.id) AS follower_count
    FROM sellers s
    LEFT JOIN districts d ON d.id = s.home_district_id
    LEFT JOIN seller_applications sa ON sa.seller_id = s.id
    JOIN seller_members sm ON sm.seller_id = s.id AND sm.role = 'owner' AND sm.status = 'active'
    JOIN users owner ON owner.id = sm.user_id AND owner.status = 'active'
    WHERE s.slug = ? AND s.status = 'active'`)
    .bind(slug).first();
  if (!seller) throw new HttpError(404, 'Shop was not found.');
  const products = await db.prepare(`${PRODUCT_SELECT} AND s.id = ? AND v.available_quantity > 0 ORDER BY p.created_at DESC, p.id DESC LIMIT 100`)
    .bind(seller.id).all();
  const posts = await db.prepare(`SELECT p.id, p.author_user_id AS author_id, owner.display_name AS author_name,
      owner.username AS author_username, 'seller' AS author_role, d.name_en AS district,
      p.post_type, p.body, p.created_at,
      p.attachment_media_id, p.attachment_video_id, product.id AS product_id, product.name AS product_name,
      (SELECT COUNT(*) FROM community_post_likes l WHERE l.post_id = p.id) AS like_count,
      (SELECT COUNT(*) FROM community_post_reposts r WHERE r.post_id = p.id) AS repost_count
    FROM community_posts p JOIN users owner ON owner.id = p.author_user_id AND owner.status = 'active'
    LEFT JOIN districts d ON d.id = p.district_id
    JOIN seller_members sm ON sm.user_id = p.author_user_id
      AND sm.seller_id = ? AND sm.role = 'owner' AND sm.status = 'active'
    LEFT JOIN products product ON product.id = p.product_id AND product.status = 'active'
      AND EXISTS (SELECT 1 FROM product_variants pv WHERE pv.product_id = product.id AND pv.is_active = 1 AND pv.available_quantity > 0)
    WHERE p.status = 'published' AND product.id IS NOT NULL
    ORDER BY p.created_at DESC, p.id DESC LIMIT 30`).bind(seller.id).all();
  const gallery = await db.prepare(`SELECT gm.id, gm.media_kind, gm.product_id, gm.caption, gm.alt_text, gm.sort_order,
      gm.created_at, a.id AS media_asset_id, a.content_type,
      CASE WHEN a.content_type LIKE 'video/%' THEN 'video' ELSE 'image' END AS media_type
    FROM seller_gallery_media gm JOIN seller_media_assets a ON a.id = gm.media_asset_id
    WHERE gm.seller_id = ? AND (
      gm.product_id IS NULL OR EXISTS (SELECT 1 FROM products p WHERE p.id = gm.product_id AND p.status = 'active')
    )
    ORDER BY gm.media_kind, gm.product_id, gm.sort_order, gm.created_at, gm.id`).bind(seller.id).all();
  const postItems = await addCommunityPostPhotos(db, posts.results);
  const productGallery = new Map();
  for (const media of gallery.results) {
    media.media_url = `/api/v1/media/${media.media_asset_id}`;
    if (media.media_kind === 'product_photo') {
      const items = productGallery.get(media.product_id) || [];
      items.push(media);
      productGallery.set(media.product_id, items);
    }
  }
  const productsWithGallery = products.results.map((product) => ({
    ...mapProduct(product),
    gallery: productGallery.get(product.id) || [],
  }));
  return json({
    seller: {
      ...seller,
      avatar_url: seller.avatar_media_id ? `/api/v1/store-media/${seller.avatar_media_id}` : null,
      delivery_radius_km: Number(seller.delivery_radius_km || 0),
      delivery_over_30: Boolean(seller.delivery_over_30),
      contact_enabled: Boolean(seller.contact_enabled),
      follower_count: Number(seller.follower_count || 0),
      seller_score: Number(seller.seller_score || 0),
    },
    products: productsWithGallery,
    gallery: gallery.results
      .filter((media) => media.product_id === null)
      .map((media) => ({ ...media, media_url: `/api/v1/media/${media.media_asset_id}` })),
    posts: postItems.map((post) => ({
      ...post,
      attachment_media_url: post.attachment_media_id ? `/api/v1/community-media/${post.attachment_media_id}` : null,
      attachment_video_url: post.attachment_video_id ? `/api/v1/community-media/${post.attachment_video_id}` : null,
    })),
    map_url: seller.district
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${seller.district}, Tamil Nadu`)}`
      : null,
  });
}

async function addCommunityPostPhotos(db, posts) {
  if (!posts.length) return posts;
  const ids = posts.map((post) => post.id);
  const placeholders = ids.map(() => '?').join(', ');
  const result = await db.prepare(`SELECT pm.post_id, a.id AS media_asset_id, pm.sort_order
    FROM community_post_media pm JOIN community_media_assets a ON a.id = pm.media_asset_id
    WHERE pm.post_id IN (${placeholders})
    ORDER BY pm.post_id, pm.sort_order, pm.created_at, pm.id`).bind(...ids).all();
  const photosByPost = new Map();
  for (const photo of result.results) {
    const photos = photosByPost.get(photo.post_id) || [];
    photos.push({ ...photo, media_url: `/api/v1/community-media/${photo.media_asset_id}` });
    photosByPost.set(photo.post_id, photos);
  }
  return posts.map((post) => ({ ...post, photos: photosByPost.get(post.id) || [] }));
}

async function productMedia(db, productId) {
  const product = await db.prepare(`SELECT p.id, p.seller_id, p.name, p.media_url, p.media_type
    FROM products p JOIN sellers s ON s.id = p.seller_id
    WHERE p.id = ? AND p.status = 'active' AND s.status = 'active'
      AND EXISTS (SELECT 1 FROM product_variants v
        WHERE v.product_id = p.id AND v.is_active = 1 AND v.available_quantity > 0)`)
    .bind(productId).first();
  if (!product) throw new HttpError(404, 'Product was not found.');

  const [gallery, postRows] = await Promise.all([
    db.prepare(`SELECT gm.id, gm.caption, gm.alt_text, a.id AS media_asset_id
      FROM seller_gallery_media gm JOIN seller_media_assets a ON a.id = gm.media_asset_id
      WHERE gm.seller_id = ? AND gm.product_id = ? AND gm.media_kind = 'product_photo'
      ORDER BY gm.sort_order, gm.created_at, gm.id`).bind(product.seller_id, productId).all(),
    db.prepare(`SELECT tagged_post.id, tagged_post.body, tagged_post.attachment_media_id,
        tagged_post.attachment_video_id
      FROM community_posts tagged_post
      JOIN seller_members sm ON sm.user_id = tagged_post.author_user_id
        AND sm.seller_id = ? AND sm.role = 'owner' AND sm.status = 'active'
      JOIN users owner ON owner.id = tagged_post.author_user_id AND owner.status = 'active'
      WHERE tagged_post.product_id = ? AND tagged_post.status = 'published'
      ORDER BY tagged_post.created_at, tagged_post.id`).bind(product.seller_id, productId).all(),
  ]);
  const posts = await addCommunityPostPhotos(db, postRows.results);
  const items = [];
  if (product.media_url) {
    items.push({
      id: `product-${product.id}`,
      media_type: product.media_type === 'video' ? 'video' : 'image',
      media_url: product.media_url,
      alt_text: product.name,
      caption: '',
    });
  }
  for (const media of gallery.results) {
    items.push({
      id: media.id,
      media_type: 'image',
      media_url: `/api/v1/media/${media.media_asset_id}`,
      alt_text: media.alt_text || product.name,
      caption: media.caption || '',
    });
  }
  for (const post of posts) {
    const caption = String(post.body || '').trim();
    if (post.attachment_video_id) {
      items.push({
        id: `${post.id}-video`,
        media_type: 'video',
        media_url: `/api/v1/community-media/${post.attachment_video_id}`,
        alt_text: `${product.name} video`,
        caption,
      });
    }
    if (post.attachment_media_id) {
      items.push({
        id: `${post.id}-image`,
        media_type: 'image',
        media_url: `/api/v1/community-media/${post.attachment_media_id}`,
        alt_text: `${product.name} photo`,
        caption,
      });
    }
    for (const [index, photo] of post.photos.entries()) {
      items.push({
        id: `${post.id}-photo-${index + 1}`,
        media_type: 'image',
        media_url: photo.media_url,
        alt_text: `${product.name} photo ${index + 1}`,
        caption,
      });
    }
  }
  return json({ items });
}

async function publicCommunityProfile(db, viewer, userId) {
  const viewerId = viewer?.user?.id || null;
  const user = await db.prepare(`SELECT u.id, u.username, u.display_name, u.account_type,
      u.bio, CASE WHEN u.account_type = 'buyer'
                AND NOT EXISTS (SELECT 1 FROM seller_members sm WHERE sm.user_id = u.id AND sm.role = 'owner' AND sm.status = 'active')
                AND NOT EXISTS (SELECT 1 FROM user_roles ur WHERE ur.user_id = u.id AND ur.role_code IN ('admin', 'superadmin') AND ur.revoked_at IS NULL)
              THEN u.innovate_score ELSE NULL END AS innovate_score,
      d.name_en AS district,
      (SELECT COUNT(*) FROM community_user_follows f WHERE f.followed_user_id = u.id) AS follower_count,
      EXISTS (SELECT 1 FROM community_user_follows f
        WHERE f.follower_user_id = ? AND f.followed_user_id = u.id) AS viewer_follows,
      (SELECT s.slug FROM seller_members sm JOIN sellers s ON s.id = sm.seller_id
        WHERE sm.user_id = u.id AND sm.role = 'owner' AND sm.status = 'active'
        ORDER BY s.created_at LIMIT 1) AS seller_slug,
      (SELECT 3 * (SELECT COUNT(*) FROM products p WHERE p.seller_id = s.id AND p.status = 'active'
          AND p.created_at >= strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-30 days')) +
        (SELECT COUNT(*) FROM product_likes l JOIN products p ON p.id = l.product_id
          WHERE p.seller_id = s.id AND p.status = 'active'
            AND l.created_at >= strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-30 days'))
       FROM seller_members sm JOIN sellers s ON s.id = sm.seller_id
       WHERE sm.user_id = u.id AND sm.role = 'owner' AND sm.status = 'active'
       ORDER BY s.created_at LIMIT 1) AS seller_score,
      EXISTS (SELECT 1 FROM user_roles ur WHERE ur.user_id = u.id AND ur.role_code = 'admin' AND ur.revoked_at IS NULL) AS is_admin,
      EXISTS (SELECT 1 FROM user_roles ur WHERE ur.user_id = u.id AND ur.role_code = 'superadmin' AND ur.revoked_at IS NULL) AS is_superadmin
    FROM users u LEFT JOIN districts d ON d.id = u.shopping_district_id
    WHERE u.id = ? AND u.status = 'active'`)
    .bind(viewerId, userId).first();
  if (!user) throw new HttpError(404, 'Profile was not found.');
  const blocked = viewerId ? await db.prepare(`SELECT 1 FROM user_blocks
    WHERE (blocker_user_id = ? AND blocked_user_id = ?)
       OR (blocker_user_id = ? AND blocked_user_id = ?)`)
    .bind(viewerId, userId, userId, viewerId).first() : null;
  if (blocked) throw new HttpError(404, 'Profile was not found.');
  const postResult = await db.prepare(`SELECT p.id, p.author_user_id AS author_id, p.post_type, p.body, p.created_at,
      p.attachment_media_id, p.attachment_video_id, product.id AS product_id, product.name AS product_name,
      product.media_url AS product_media_url,
      (SELECT COUNT(*) FROM community_post_likes l WHERE l.post_id = p.id) AS like_count,
      (SELECT COUNT(*) FROM community_post_reposts r WHERE r.post_id = p.id) AS repost_count
    FROM community_posts p
    LEFT JOIN products product ON product.id = p.product_id AND product.status = 'active'
      AND EXISTS (SELECT 1 FROM product_variants pv WHERE pv.product_id = product.id AND pv.is_active = 1 AND pv.available_quantity > 0)
    WHERE p.author_user_id = ? AND p.status = 'published'
      AND (NOT EXISTS (SELECT 1 FROM seller_members sm2 WHERE sm2.user_id = p.author_user_id AND sm2.role = 'owner' AND sm2.status = 'active') OR product.id IS NOT NULL)
    ORDER BY p.created_at DESC, p.id DESC LIMIT 50`)
    .bind(userId).all();
  const posts = await addCommunityPostPhotos(db, postResult.results);
  return json({
    user: {
      ...user,
      innovate_score: user.innovate_score === null ? null : Number(user.innovate_score || 0),
      seller_score: Number(user.seller_score || 0),
      follower_count: Number(user.follower_count || 0),
      viewer_follows: Boolean(user.viewer_follows),
      role: user.is_superadmin ? 'superadmin' : user.is_admin ? 'admin' : user.account_type === 'buyer' ? 'shopper' : user.account_type,
    },
    posts: posts.map((post) => ({
      ...post,
      attachment_media_url: post.attachment_media_id ? `/api/v1/community-media/${post.attachment_media_id}` : null,
      attachment_video_url: post.attachment_video_id ? `/api/v1/community-media/${post.attachment_video_id}` : null,
    })),
  });
}

async function migratePhoneData(env) {
  if (!phoneDataKeyReady(env)) throw new HttpError(503, 'Phone data protection is not configured yet.');
  const legacyUsers = await env.DB.prepare(`SELECT id, phone_number FROM users
    WHERE phone_number IS NOT NULL AND (phone_number_hash IS NULL OR phone_number NOT LIKE 'enc:v1:%')
    LIMIT 50`).all();
  const userUpdates = await Promise.all(legacyUsers.results.map(async (user) => {
    const phone = normalizeIndianPhone(user.phone_number);
    return env.DB.prepare(`UPDATE users
      SET phone_number = ?, phone_number_hash = ?, email = ?, email_encrypted = NULL, email_hash = NULL
      WHERE id = ? AND phone_number = ?`)
      .bind(
        await encryptPhoneNumber(env, phone),
        await hashPhoneNumber(env, phone),
        `phone+${uuid()}@phone.invalid`,
        user.id,
        user.phone_number,
      );
  }));
  const legacyApplications = await env.DB.prepare(`SELECT id, contact_phone FROM seller_applications
    WHERE contact_phone NOT LIKE 'enc:v1:%'
    LIMIT 50`).all();
  const applicationUpdates = await Promise.all(legacyApplications.results.map(async (application) => {
    const phone = normalizeIndianPhone(application.contact_phone);
    return env.DB.prepare(`UPDATE seller_applications SET contact_phone = ?
      WHERE id = ? AND contact_phone = ?`)
      .bind(await encryptPhoneNumber(env, phone), application.id, application.contact_phone);
  }));
  const [userResults, applicationResults] = await Promise.all([
    userUpdates.length ? env.DB.batch(userUpdates) : [],
    applicationUpdates.length ? env.DB.batch(applicationUpdates) : [],
  ]);
  return json({
    users_encrypted: userResults.reduce((total, result) => total + Number(result.meta?.changes || 0), 0),
    seller_contacts_encrypted: applicationResults.reduce((total, result) => total + Number(result.meta?.changes || 0), 0),
    has_more: legacyUsers.results.length === 50 || legacyApplications.results.length === 50,
  });
}

async function migratePersonalData(env) {
  if (!personalDataKeyReady(env)) {
    throw new HttpError(503, 'Personal-data encryption is not configured. Set PERSONAL_DATA_KEY before running this migration.');
  }
  const legacyOrders = await env.DB.prepare(`SELECT id, address_name, address_phone, address_line,
      address_district, address_postal_code FROM orders
    WHERE address_name_encrypted IS NULL AND
      (address_name <> '' OR address_phone <> '' OR address_line <> '' OR address_district <> '' OR address_postal_code <> '')
    LIMIT 25`).all();
  const orderUpdates = await Promise.all(legacyOrders.results.map(async (order) => env.DB.prepare(`UPDATE orders
    SET address_name_encrypted = ?, address_phone_encrypted = ?, address_line_encrypted = ?,
        address_district_encrypted = ?, address_postal_code_encrypted = ?,
        address_name = '', address_phone = '', address_line = '', address_district = '', address_postal_code = ''
    WHERE id = ? AND address_name_encrypted IS NULL`)
    .bind(
      await encryptPersonalData(env, order.address_name, 'order-name'),
      await encryptPersonalData(env, order.address_phone, 'order-phone'),
      await encryptPersonalData(env, order.address_line, 'order-address'),
      await encryptPersonalData(env, order.address_district, 'order-district'),
      await encryptPersonalData(env, order.address_postal_code, 'order-postal-code'),
      order.id,
    )));
  const legacyApplications = await env.DB.prepare(`SELECT id, business_address FROM seller_applications
    WHERE business_address_encrypted IS NULL AND business_address <> '' LIMIT 25`).all();
  const applicationUpdates = await Promise.all(legacyApplications.results.map(async (application) => env.DB.prepare(`UPDATE seller_applications
    SET business_address_encrypted = ?, business_address = ''
    WHERE id = ? AND business_address_encrypted IS NULL`)
    .bind(await encryptPersonalData(env, application.business_address, 'seller-business-address'), application.id)));
  const legacyAccounts = await env.DB.prepare(`SELECT id, email FROM users
    WHERE email_encrypted IS NULL AND email_hash IS NULL
      AND email NOT LIKE 'phone+%@phone.invalid'
    LIMIT 25`).all();
  const accountUpdates = await Promise.all(legacyAccounts.results.map(async (account) => {
    const email = String(account.email || '').trim().toLocaleLowerCase('en');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new HttpError(503, 'A legacy account email could not be validated for encryption.');
    }
    return env.DB.prepare(`UPDATE users SET email = ?, email_encrypted = ?, email_hash = ?
      WHERE id = ? AND email_encrypted IS NULL AND email_hash IS NULL AND email = ?`)
      .bind(
        `private+${uuid()}@private.invalid`,
        await encryptPersonalData(env, email, 'account-email'),
        await hashAccountEmail(env, email),
        account.id,
        account.email,
      );
  }));
  const [orderResults, applicationResults, accountResults] = await Promise.all([
    orderUpdates.length ? env.DB.batch(orderUpdates) : [],
    applicationUpdates.length ? env.DB.batch(applicationUpdates) : [],
    accountUpdates.length ? env.DB.batch(accountUpdates) : [],
  ]);
  const ordersEncrypted = orderResults.reduce((total, result) => total + Number(result.meta?.changes || 0), 0);
  const sellerAddressesEncrypted = applicationResults.reduce((total, result) => total + Number(result.meta?.changes || 0), 0);
  const accountEmailsEncrypted = accountResults.reduce((total, result) => total + Number(result.meta?.changes || 0), 0);
  return json({
    orders_encrypted: ordersEncrypted,
    seller_addresses_encrypted: sellerAddressesEncrypted,
    account_emails_encrypted: accountEmailsEncrypted,
    has_more: legacyOrders.results.length === 25 || legacyApplications.results.length === 25 || legacyAccounts.results.length === 25,
  });
}

async function submitSellerApplication(request, env, auth) {
  const db = env.DB;
  if (auth.user.account_type === 'admin' || auth.user.is_admin || auth.user.is_superadmin)
    throw new HttpError(403, 'Administrator accounts cannot apply for seller access.');
  const seller = await sellerForUser(db, auth.user.id);
  if (!seller) throw new HttpError(403, 'Seller profile access is required.');
  const previousApplication = await db.prepare('SELECT status FROM seller_applications WHERE seller_id = ?').bind(seller.id).first();
  const resubmittingRejected = seller.status === 'suspended' && previousApplication?.status === 'rejected';
  if (seller.status !== 'pending' && !resubmittingRejected) {
    throw new HttpError(403, 'Only a pending seller or a seller with a rejected application can submit details.');
  }
  const body = await readJson(request);
  const businessName = String(body.business_name || '').trim();
  const sellerType = String(body.seller_type || '');
  const phone = normalizeIndianPhone(body.contact_phone);
  const address = String(body.business_address || '').trim();
  const description = String(body.business_description || '').trim();
  const categoryCodes = [...new Set(Array.isArray(body.product_categories) ? body.product_categories : [])];
  if (businessName.length < 2 || businessName.length > 160) throw new HttpError(422, 'Enter a valid business name.');
  if (!['individual', 'proprietorship', 'partnership', 'company'].includes(sellerType)) {
    throw new HttpError(422, 'Choose a valid business type.');
  }
  if (address.length < 8 || address.length > 500) throw new HttpError(422, 'Enter a business address between 8 and 500 characters.');
  if (!description || description.length > 2000) throw new HttpError(422, 'Describe your business in 1 to 2,000 characters.');
  if (!categoryCodes.length || categoryCodes.length > CATEGORIES.size || categoryCodes.some((code) => !CATEGORIES.has(code))) {
    throw new HttpError(422, 'Choose at least one valid product category.');
  }
  if (body.policy_accepted !== true) throw new HttpError(422, 'Accept the seller and listing policies to submit.');
  const deliveryRadius = Number(body.delivery_radius_km);
  const deliveryOver30 = body.delivery_over_30 === true;
  if (!Number.isInteger(deliveryRadius) || deliveryRadius < 0 || deliveryRadius > 30 ||
      (deliveryOver30 && deliveryRadius !== 30)) {
    throw new HttpError(422, 'Choose a delivery limit from 0 to 30 km, or select 30+ km.');
  }
  const district = await db.prepare('SELECT id FROM districts WHERE is_active = 1 AND name_en = ? COLLATE NOCASE')
    .bind(String(body.district || '').trim()).first();
  if (!district) throw new HttpError(422, 'Choose a valid Tamil Nadu district.');
  const applicationId = uuid();
  const encryptedPhone = await encryptPhoneNumber(env, phone);
  const encryptedAddress = await encryptPersonalData(env, address, 'seller-business-address');
  await db.batch([
    db.prepare(`UPDATE sellers SET display_name = ?, home_district_id = ?, delivery_radius_km = ?,
      delivery_over_30 = ?, status = 'pending' WHERE id = ? AND status IN ('pending', 'suspended')`)
      .bind(businessName, district.id, deliveryRadius, deliveryOver30 ? 1 : 0, seller.id),
    db.prepare(
      `INSERT INTO seller_applications
       (id, seller_id, seller_type, contact_phone, business_address, business_address_encrypted, district_id, product_categories, business_description, policy_accepted_at, status)
       VALUES (?, ?, ?, ?, '', ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), 'submitted')
       ON CONFLICT(seller_id) DO UPDATE SET id = excluded.id, seller_type = excluded.seller_type,
         contact_phone = excluded.contact_phone, business_address = '', business_address_encrypted = excluded.business_address_encrypted,
         district_id = excluded.district_id, product_categories = excluded.product_categories,
         business_description = excluded.business_description, policy_accepted_at = excluded.policy_accepted_at,
         status = 'submitted', reviewed_by_user_id = NULL, reviewed_at = NULL, review_note = NULL`,
    ).bind(applicationId, seller.id, sellerType, encryptedPhone, encryptedAddress, district.id, JSON.stringify(categoryCodes), description),
  ]);
  return json({ id: applicationId, status: 'submitted' }, 201);
}

async function updateSellerDelivery(request, db, auth) {
  const seller = await sellerForUser(db, auth.user.id);
  if (!seller || seller.status !== 'active') throw new HttpError(403, 'An approved seller account is required.');
  const body = await readJson(request);
  const radius = Number(body.delivery_radius_km);
  const over30 = body.delivery_over_30 === true;
  if (!Number.isInteger(radius) || radius < 0 || radius > 30 || (over30 && radius !== 30)) {
    throw new HttpError(422, 'Choose a delivery limit from 0 to 30 km, or select 30+ km.');
  }
  await db.prepare('UPDATE sellers SET delivery_radius_km = ?, delivery_over_30 = ? WHERE id = ?')
    .bind(radius, over30 ? 1 : 0, seller.id).run();
  return json({ delivery_radius_km: radius, delivery_over_30: over30 });
}

async function updateSellerContact(request, db, auth) {
  const seller = await sellerForUser(db, auth.user.id);
  if (!seller || seller.status !== 'active') throw new HttpError(403, 'An approved seller account is required.');
  const body = await readJson(request);
  if (typeof body.contact_enabled !== 'boolean') throw new HttpError(422, 'Choose whether shoppers may contact your shop.');
  await db.prepare('UPDATE sellers SET contact_enabled = ? WHERE id = ?')
    .bind(body.contact_enabled ? 1 : 0, seller.id).run();
  return json({ contact_enabled: body.contact_enabled });
}

async function searchAdminUsers(db, env, query) {
  const term = query.trim();
  if (term.length < 2 || term.length > 100) throw new HttpError(422, 'Search with 2 to 100 characters.');
  const escaped = term.replace(/[!%_]/g, (character) => `!${character}`);
  const emailHash = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(term)
    ? await hashAccountEmail(env, term)
    : '';
  const result = await db.prepare(
    `SELECT u.id, u.display_name,
            CASE WHEN u.phone_number IS NOT NULL THEN NULL ELSE COALESCE(u.email_encrypted, u.email) END AS email,
            u.account_type,
            EXISTS (SELECT 1 FROM user_roles r WHERE r.user_id = u.id AND r.role_code = 'admin' AND r.revoked_at IS NULL)
              OR u.account_type = 'admin' AS is_admin,
            EXISTS (SELECT 1 FROM user_roles r WHERE r.user_id = u.id AND r.role_code = 'superadmin' AND r.revoked_at IS NULL)
              AS is_superadmin
     FROM users u
     WHERE u.status = 'active' AND u.email_verified_at IS NOT NULL
       AND (u.display_name LIKE ? ESCAPE '!' OR u.email_hash = ?
         OR (u.email_hash IS NULL AND u.email LIKE ? ESCAPE '!'))
     ORDER BY u.display_name LIMIT 20`,
  ).bind(`%${escaped}%`, emailHash, `%${escaped}%`).all();
  return Promise.all(result.results.map(async (user) => ({
    ...user,
    email: user.email ? await decryptPersonalData(env, user.email, 'account-email') : null,
  })));
}

async function listActiveAdministrators(db, env) {
  const result = await db.prepare(`SELECT u.id, u.username, u.display_name,
      CASE WHEN u.phone_number IS NOT NULL THEN NULL ELSE COALESCE(u.email_encrypted, u.email) END AS email,
      u.email_verified_at,
      (u.account_type = 'admin' OR EXISTS (SELECT 1 FROM user_roles r WHERE r.user_id = u.id AND r.role_code = 'admin' AND r.revoked_at IS NULL)) AS is_admin,
      EXISTS (SELECT 1 FROM user_roles r WHERE r.user_id = u.id AND r.role_code = 'superadmin' AND r.revoked_at IS NULL) AS is_superadmin
    FROM users u WHERE u.status = 'active' AND (u.account_type = 'admin' OR EXISTS (
      SELECT 1 FROM user_roles r WHERE r.user_id = u.id AND r.role_code IN ('admin', 'superadmin') AND r.revoked_at IS NULL
    )) ORDER BY is_superadmin DESC, u.display_name COLLATE NOCASE`).all();
  return Promise.all(result.results.map(async (user) => ({
    ...user,
    email: user.email ? await decryptPersonalData(env, user.email, 'account-email') : null,
    email_verified: Boolean(user.email_verified_at),
  })));
}

async function grantAdminRole(db, env, actor, userId) {
  const target = await db.prepare(
    'SELECT id, status, email_verified_at FROM users WHERE id = ?',
  ).bind(userId).first();
  if (!target || target.status !== 'active' || !target.email_verified_at) {
    throw new HttpError(404, 'An active, email-verified account was not found.');
  }
  const currentRoles = await db.prepare(
    'SELECT role_code FROM user_roles WHERE user_id = ? AND revoked_at IS NULL',
  ).bind(userId).all();
  if (currentRoles.results.some((role) => role.role_code === 'superadmin')) {
    throw new HttpError(409, 'This account already has superadmin access.');
  }
  if (currentRoles.results.some((role) => role.role_code === 'admin')) return { id: userId, is_admin: true };
  const adminLimit = configuredLimit(env, 'ADMIN_ROLE_LIMIT', PILOT_LIMIT_DEFAULTS.admins);
  const result = await db.batch([
    db.prepare(
      `INSERT INTO user_roles (id, user_id, role_code, granted_by_user_id)
       SELECT ?, ?, 'admin', ?
       WHERE (
        SELECT COUNT(*) FROM (
          SELECT id FROM users WHERE account_type = 'admin'
          UNION
          SELECT user_id AS id FROM user_roles WHERE role_code = 'admin' AND revoked_at IS NULL
        )
       ) < ?`,
    ).bind(uuid(), userId, actor.id, adminLimit),
    db.prepare(`UPDATE users SET innovate_score = 0 WHERE id = ?
      AND EXISTS (SELECT 1 FROM user_roles WHERE user_id = ? AND role_code = 'admin' AND revoked_at IS NULL)`)
      .bind(userId, userId),
    db.prepare(`UPDATE users SET account_type = 'admin' WHERE id = ?
      AND EXISTS (SELECT 1 FROM user_roles WHERE user_id = ? AND role_code = 'admin' AND revoked_at IS NULL)`)
      .bind(userId, userId),
    db.prepare(
      `INSERT INTO admin_role_audit (id, actor_user_id, target_user_id, action)
       SELECT ?, ?, ?, 'admin_granted'
       WHERE EXISTS (SELECT 1 FROM user_roles WHERE user_id = ? AND role_code = 'admin' AND revoked_at IS NULL)`,
    ).bind(uuid(), actor.id, userId, userId),
  ]);
  if (!result[0]?.meta?.changes) {
    throw new HttpError(409, `This pilot has reached its ${adminLimit}-administrator limit. Email info@makelifeeasy.co.in for help.`);
  }
  return { id: userId, is_admin: true };
}

async function createAdminInvitation(request, env, actor) {
  if (!originIsSame(request)) throw new HttpError(403, 'Cross-origin requests are not allowed.');
  const body = await readJson(request);
  const name = String(body.name || '').trim();
  const email = String(body.email || '').trim().toLowerCase();
  const username = await requireAvailableUsername(env.DB, body.username);
  if (name.length < 2 || name.length > 120) throw new HttpError(422, 'Enter a name between 2 and 120 characters.');
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(422, 'Enter a valid email address.');
  if (!env.RESEND_API_KEY || !env.AUTH_EMAIL_FROM) throw new HttpError(503, 'Account email is not configured yet. Please try again later.');
  if (await findUserByEmail(env.DB, env, email)) throw new HttpError(409, 'An account already exists for this email. Search for that account and grant admin access instead.');
  await assertSignupHasCapacity(env.DB, env, 'admin');
  const adminLimit = configuredLimit(env, 'ADMIN_ROLE_LIMIT', PILOT_LIMIT_DEFAULTS.admins);
  const activeAdmins = await env.DB.prepare(`SELECT COUNT(*) AS count FROM (
    SELECT id FROM users WHERE account_type = 'admin'
    UNION SELECT user_id AS id FROM user_roles WHERE role_code = 'admin' AND revoked_at IS NULL
  )`).first();
  if (Number(activeAdmins?.count || 0) >= adminLimit) {
    throw new HttpError(409, `This pilot has reached its ${adminLimit}-administrator limit. Email info@makelifeeasy.co.in for help.`);
  }

  const id = uuid();
  await insertSignupUser(env.DB, env, {
    id,
    email,
    username,
    display_name: name,
    google_subject: `admin-invitation:${uuid()}`,
    account_type: 'admin',
    status: 'active',
    password_hash: null,
    email_verified_at: null,
  });

  try {
    const roleResult = await env.DB.batch([
      env.DB.prepare(`INSERT INTO user_roles (id, user_id, role_code, granted_by_user_id)
        SELECT ?, ?, 'admin', ? WHERE EXISTS (SELECT 1 FROM users WHERE id = ?)
          AND (SELECT COUNT(*) FROM (
            SELECT id FROM users WHERE account_type = 'admin'
            UNION SELECT user_id AS id FROM user_roles WHERE role_code = 'admin' AND revoked_at IS NULL
          )) <= ?`).bind(uuid(), id, actor.id, id, adminLimit),
      env.DB.prepare(`INSERT INTO admin_role_audit (id, actor_user_id, target_user_id, action)
        SELECT ?, ?, ?, 'admin_granted' WHERE EXISTS (
          SELECT 1 FROM user_roles WHERE user_id = ? AND role_code = 'admin' AND revoked_at IS NULL
        )`).bind(uuid(), actor.id, id, id),
    ]);
    if (!roleResult[0]?.meta?.changes) {
      await env.DB.prepare('DELETE FROM users WHERE id = ?').bind(id).run();
      throw new HttpError(409, `This pilot has reached its ${adminLimit}-administrator limit. Email info@makelifeeasy.co.in for help.`);
    }
    const token = await createAccountToken(env.DB, id, 'email_verification', 24 * 60 * 60);
    const verificationLink = `${new URL(request.url).origin}/#verify_token=${encodeURIComponent(token)}`;
    await sendAccountEmail(env, email, 'Your MakeLifeEasy administrator invitation',
      `Hello ${name},\n\nA superadmin created an administrator account for you. Verify your email within 24 hours:\n\n${verificationLink}\n\nAfter verifying, choose Sign in, then Forgot password to set your private password. Your username is @${username}. Never share your password or sign-in codes.`);
  } catch (error) {
    await env.DB.batch([
      env.DB.prepare('DELETE FROM admin_role_audit WHERE target_user_id = ? AND actor_user_id = ?').bind(id, actor.id),
      env.DB.prepare('DELETE FROM users WHERE id = ?').bind(id),
    ]).catch(() => {});
    throw error;
  }
  return json({ id, username, message: 'Administrator invitation created. The account holder must verify their email, then use Forgot password to set a private password.' }, 201);
}

async function revokeAdminRole(db, actor, userId) {
  if (actor.id === userId) throw new HttpError(409, 'You cannot remove your own admin access here.');
  const target = await db.prepare(
    'SELECT id, account_type FROM users WHERE id = ? AND status = ?',
  ).bind(userId, 'active').first();
  if (!target) throw new HttpError(404, 'The active account was not found.');
  const roles = await db.prepare(
    'SELECT role_code FROM user_roles WHERE user_id = ? AND revoked_at IS NULL',
  ).bind(userId).all();
  if (roles.results.some((role) => role.role_code === 'superadmin')) {
    throw new HttpError(409, 'Superadmin access cannot be removed with the employee admin controls.');
  }
  const hasAdminRole = roles.results.some((role) => role.role_code === 'admin') || target.account_type === 'admin';
  if (!hasAdminRole) throw new HttpError(404, 'This account does not have admin access.');
  const revokedAt = new Date().toISOString();
  await db.batch([
    db.prepare("UPDATE user_roles SET revoked_at = ? WHERE user_id = ? AND role_code = 'admin' AND revoked_at IS NULL")
      .bind(revokedAt, userId),
    db.prepare(
      `UPDATE users SET account_type = 'buyer'
       WHERE id = ? AND account_type = 'admin'`,
    ).bind(userId),
    db.prepare(
      "INSERT INTO admin_role_audit (id, actor_user_id, target_user_id, action) VALUES (?, ?, ?, 'admin_revoked')",
    ).bind(uuid(), actor.id, userId),
  ]);
  return { id: userId, is_admin: false };
}

async function loginGoogle(request, env) {
  if (!originIsSame(request)) throw new HttpError(403, 'Cross-origin requests are not allowed.');
  await rateLimit(env.DB, request, 'google-login', 20, 60);
  const body = await readJson(request);
  const requestedAccountType = body.account_type === 'seller' ? 'seller' : 'buyer';
  const claims = await verifyGoogleCredential(body.credential, env.GOOGLE_CLIENT_ID || GOOGLE_CLIENT_ID);
  const email = claims.email.trim().toLocaleLowerCase('en');
  let user = await env.DB
    .prepare('SELECT id, email, display_name, account_type, status FROM users WHERE google_subject = ?')
    .bind(claims.sub)
    .first();
  if (!user) {
    const existing = await findUserByEmail(env.DB, env, email, 'id, status, google_subject, email_verified_at');
    if (existing) {
      if (existing.status !== 'active') throw new HttpError(403, 'This account is not active.');
      if (!existing.email_verified_at || !String(existing.google_subject).startsWith('password:')) {
        throw new HttpError(409, 'An account already exists for this email address. Sign in with its current method first.');
      }
      await env.DB.prepare('UPDATE users SET google_subject = ? WHERE id = ?').bind(claims.sub, existing.id).run();
      user = { ...existing, id: existing.id, email, display_name: claims.name.trim().slice(0, 120) || email.split('@')[0] };
    }
  }
  let isNewAccount = false;
  if (!user) {
    await assertSignupHasCapacity(env.DB, env, requestedAccountType);
    const displayName = claims.name.trim().slice(0, 120) || email.split('@')[0];
    user = {
      id: uuid(),
      email,
      username: await suggestUsername(env.DB, displayName),
      display_name: displayName,
      account_type: requestedAccountType,
      status: 'active',
    };
    await insertSignupUser(env.DB, env, {
      id: user.id, email, username: user.username, display_name: user.display_name, google_subject: claims.sub,
      account_type: requestedAccountType, status: 'active',
      email_verified_at: { sql: "strftime('%Y-%m-%dT%H:%M:%fZ', 'now')" },
    });
    isNewAccount = true;
  } else if (user.status !== 'active') {
    throw new HttpError(403, 'This account is not active.');
  }
  return issueSession(env.DB, request, user.id, env, { is_new_account: isNewAccount });
}

async function completeGoogleProfile(request, env) {
  const active = await requireMutation(request, env);
  const body = await readJson(request);
  const name = String(body.display_name || '').trim();
  const username = await requireAvailableUsername(env.DB, body.username, active.user.id);
  const accountType = body.account_type === 'seller' ? 'seller' : body.account_type === 'buyer' ? 'buyer' : null;
  const storeName = String(body.store_name || '').trim();
  const location = String(body.location || '').trim();
  if (name.length < 2 || name.length > 120) throw new HttpError(422, 'Enter your name.');
  if (!accountType) throw new HttpError(422, 'Choose a shopper or seller account.');
  if (accountType === 'seller' && (storeName.length < 2 || storeName.length > 160)) {
    throw new HttpError(422, 'Enter a shop name between 2 and 160 characters.');
  }
  let districtId = null;
  if (location) {
    const district = await env.DB.prepare('SELECT id FROM districts WHERE is_active = 1 AND name_en = ? COLLATE NOCASE')
      .bind(location).first();
    if (!district) throw new HttpError(422, 'Select a valid Tamil Nadu district.');
    districtId = district.id;
  }
  await updateUserUsername(env.DB, active.user.id, username);
  await env.DB.prepare('UPDATE users SET display_name = ?, shopping_district_id = ? WHERE id = ?')
    .bind(name, districtId, active.user.id).run();
  if (accountType === 'seller' && !(await sellerForUser(env.DB, active.user.id))) {
    await createSeller(env.DB, env, { ...active.user, display_name: name }, storeName, location);
  }
  const user = await userOutput(env.DB, env, active.user.id);
  return json({ user, csrf_token: active.session.csrf_token });
}

function mapProduct(row) {
  return {
    id: row.id,
    seller: {
      id: row.seller_id,
      display_name: row.seller_name,
      slug: row.seller_slug,
      status: row.seller_status,
      district: row.seller_district || null,
      avatar_url: row.seller_avatar_media_id ? `/api/v1/store-media/${row.seller_avatar_media_id}` : null,
      delivery_radius_km: Number(row.delivery_radius_km || 0),
      delivery_over_30: Boolean(row.delivery_over_30),
      contact_enabled: Boolean(row.seller_contact_enabled),
      follower_count: Number(row.seller_follower_count || 0),
    },
    like_count: Number(row.like_count || 0),
    name: row.name,
    description: row.description,
    status: row.status,
    category: { id: row.category_id, code: row.category_code, name: row.category_name, name_ta: row.category_name_ta },
    variant: {
      id: row.variant_id,
      price_paise: row.price_paise,
      compare_at_price_paise: row.compare_at_price_paise,
      currency: 'INR',
      unit_label: row.unit_label,
      available_quantity: row.available_quantity,
    },
    media_url: row.media_url,
    media_type: row.media_type,
    created_at: row.created_at,
  };
}

const PRODUCT_SELECT = `
  SELECT p.id, p.seller_id, s.display_name AS seller_name, s.slug AS seller_slug,
         s.status AS seller_status, s.avatar_media_id AS seller_avatar_media_id,
         s.delivery_radius_km, s.delivery_over_30,
         s.contact_enabled AS seller_contact_enabled,
         (SELECT COUNT(*) FROM followed_sellers fs WHERE fs.seller_id = s.id) AS seller_follower_count,
         d.name_en AS seller_district,
         p.name, p.description, p.status, p.media_url,
         p.media_type, p.created_at, c.id AS category_id, c.code AS category_code,
         c.name AS category_name, c.name_ta AS category_name_ta, v.id AS variant_id, v.price_paise,
         v.compare_at_price_paise, v.unit_label, v.available_quantity
  FROM products p
  JOIN sellers s ON s.id = p.seller_id
  LEFT JOIN districts d ON d.id = s.home_district_id
  JOIN categories c ON c.id = p.category_id
  JOIN product_variants v ON v.product_id = p.id AND v.is_active = 1
  WHERE p.status = 'active' AND s.status = 'active' AND c.is_active = 1`;

async function listProducts(db, url, includeLikeCount = false) {
  const params = [];
  let where = '';
  const productId = url.searchParams.get('product_id');
  if (productId) {
    if (!/^[0-9a-f-]{36}$/i.test(productId)) throw new HttpError(422, 'Choose a valid product.');
    where += ' AND p.id = ?';
    params.push(productId);
  }
  const extendedDelivery = url.searchParams.get('delivery_over_30') === 'true';
  if (extendedDelivery) where += ' AND s.delivery_over_30 = 1';
  const query = (url.searchParams.get('q') || '').trim().slice(0, 100);
  const category = url.searchParams.get('category_code');
  if (query) {
    where += " AND (p.name LIKE ? ESCAPE '!' OR p.description LIKE ? ESCAPE '!')";
    const term = `%${query.replace(/[!%_]/g, (match) => `!${match}`)}%`;
    params.push(term, term);
  }
  if (category) {
    where += ' AND c.code = ?';
    params.push(category.toLocaleLowerCase('en'));
  }
  where += ' AND v.available_quantity > 0';
  const limit = Math.min(200, Math.max(1, Number(url.searchParams.get('limit')) || 24));
  const productSelect = includeLikeCount
    ? PRODUCT_SELECT.replace('SELECT p.id,', 'SELECT (SELECT COUNT(*) FROM product_likes pl WHERE pl.product_id = p.id) AS like_count, p.id,')
    : PRODUCT_SELECT;
  const statement = db.prepare(`${productSelect}${where} ORDER BY s.delivery_over_30 DESC, p.created_at DESC, p.id DESC LIMIT ?`);
  const rows = await statement.bind(...params, limit).all();
  return json({ items: rows.results.map(mapProduct), next_cursor: null });
}

async function listSavedProducts(db, user) {
  if (user.account_type !== 'buyer' || await isAdministrator(db, user)) {
    throw new HttpError(403, 'Saved picks are available to shopper accounts.');
  }
  const query = PRODUCT_SELECT.replace(
    'FROM products p',
    'FROM products p JOIN saved_products sp ON sp.product_id = p.id AND sp.user_id = ?',
  );
  const result = await db.prepare(`${query} ORDER BY sp.created_at DESC LIMIT 200`).bind(user.id).all();
  return json({ items: result.results.map(mapProduct) });
}

async function createProduct(request, env, auth) {
  const { DB: db } = env;
  if (!auth.user.email_verified) throw new HttpError(403, 'Sign in with a verified Google account to publish products.');
  const seller = await sellerForUser(db, auth.user.id);
  if (!seller || seller.status !== 'active') {
    throw new HttpError(403, 'An approved seller account is required to publish products.');
  }
  const body = await readJson(request);
  const name = String(body.name || '').trim();
  const description = String(body.description || '').trim();
  const categoryCode = String(body.category_code || '').toLocaleLowerCase('en');
  const price = Number(body.price_paise);
  const quantity = Number(body.available_quantity ?? 0);
  const unit = String(body.unit_label || '1 piece').trim();
  const mediaType = body.media_type || 'image';
  const media = body.media_url ? String(body.media_url) : null;
  const compare = body.compare_at_price_paise == null ? null : Number(body.compare_at_price_paise);
  if (name.length < 2 || name.length > 160 || description.length > 5000) {
    throw new HttpError(422, 'Product name or description is invalid.');
  }
  if (!CATEGORIES.has(categoryCode)) throw new HttpError(422, 'The selected product category is unavailable.');
  if (!Number.isInteger(price) || price < 1 || price > 100_000_000) {
    throw new HttpError(422, 'Enter a valid product price.');
  }
  if (compare !== null && (!Number.isInteger(compare) || compare < price || compare > 100_000_000)) {
    throw new HttpError(422, 'Compare-at price must be at least the sale price.');
  }
  if (!Number.isInteger(quantity) || quantity < 0 || quantity > 10_000_000) {
    throw new HttpError(422, 'Enter a valid product quantity.');
  }
  if (!unit || unit.length > 80 || !['image', 'video'].includes(mediaType)) {
    throw new HttpError(422, 'Product unit or media type is invalid.');
  }
  if (mediaType === 'video' && env.SELLER_VIDEO_UPLOADS_ENABLED !== 'true') {
    throw new HttpError(409, 'Product videos are not enabled during this research pilot.');
  }
  if (media) {
    const managedMedia = media.match(/^\/api\/v1\/media\/([0-9a-f-]{36})$/i);
    if (managedMedia) {
      const asset = await db.prepare(
        'SELECT content_type FROM seller_media_assets WHERE id = ? AND seller_id = ?',
      ).bind(managedMedia[1], seller.id).first();
      if (!asset || (asset.content_type.startsWith('video/') ? 'video' : 'image') !== mediaType) {
        throw new HttpError(422, 'Upload a product photo or video that belongs to your shop.');
      }
    } else {
      let parsed;
      try {
        parsed = new URL(media);
      } catch {
        throw new HttpError(422, 'Media URL must be a valid HTTPS URL.');
      }
      if (parsed.protocol !== 'https:') throw new HttpError(422, 'Media URL must use HTTPS.');
    }
  }
  const category = await db
    .prepare('SELECT id FROM categories WHERE code = ? AND is_active = 1')
    .bind(categoryCode)
    .first();
  if (!category) throw new HttpError(422, 'The selected product category is unavailable.');
  const productId = uuid();
  const variantId = uuid();
  const productLimit = configuredLimit(env, 'SELLER_PRODUCT_LIMIT', PILOT_LIMIT_DEFAULTS.productsPerSeller);
  const result = await db.batch([
    db
      .prepare(
        `INSERT INTO products (id, seller_id, category_id, name, description, media_url, media_type, status)
         SELECT ?, ?, ?, ?, ?, ?, ?, 'active'
         WHERE (SELECT COUNT(*) FROM products WHERE seller_id = ?) < ?`,
      )
      .bind(productId, seller.id, category.id, name, description, media, mediaType, seller.id, productLimit),
    db
      .prepare(
        `INSERT INTO product_variants
         (id, product_id, price_paise, compare_at_price_paise, unit_label, available_quantity)
         SELECT ?, ?, ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM products WHERE id = ?)`,
      )
      .bind(variantId, productId, price, compare, unit, quantity, productId),
  ]);
  if (!result[0]?.meta?.changes) {
    throw new HttpError(409, `This shop has reached its ${productLimit}-product pilot limit.`);
  }
  const row = await db
    .prepare(`${PRODUCT_SELECT} AND p.id = ?`)
    .bind(productId)
    .first();
  return json(await mapProduct(row), 201);
}

async function updateSellerProduct(request, db, auth, productId) {
  const seller = await sellerForUser(db, auth.user.id);
  if (!seller || seller.status !== 'active') throw new HttpError(403, 'An approved seller account is required.');
  const current = await db.prepare(`SELECT p.id, p.name, p.description, p.category_id, v.id AS variant_id FROM products p JOIN product_variants v ON v.product_id = p.id AND v.is_active = 1 WHERE p.id = ? AND p.seller_id = ? AND p.status = 'active'`)
    .bind(productId, seller.id).first();
  if (!current) throw new HttpError(404, 'Your active product was not found.');
  const body = await readJson(request);
  const price = Number(body.price_paise);
  const quantity = Number(body.available_quantity);
  const name = body.name == null ? current.name : String(body.name).trim();
  const description = body.description == null ? current.description : String(body.description).trim();
  if (name.length < 2 || name.length > 160 || description.length > 5000) throw new HttpError(422, 'Product name or description is invalid.');
  if (!Number.isInteger(price) || price < 1 || price > 100_000_000) throw new HttpError(422, 'Enter a valid product price.');
  if (!Number.isInteger(quantity) || quantity < 0 || quantity > 10_000_000) throw new HttpError(422, 'Enter a valid product quantity.');
  await db.batch([
    db.prepare('UPDATE product_variants SET price_paise = ?, available_quantity = ? WHERE id = ?').bind(price, quantity, current.variant_id),
    db.prepare('UPDATE products SET name = ?, description = ? WHERE id = ? AND seller_id = ?').bind(name, description, productId, seller.id),
  ]);
  const row = await db.prepare(`${PRODUCT_SELECT} AND p.id = ?`).bind(productId).first();
  return json(await mapProduct(row));
}

async function listSellerProducts(db, auth, url = new URL('https://store.example')) {
  const seller = await sellerForUser(db, auth.user.id);
  if (!seller || seller.status !== 'active') throw new HttpError(403, 'An approved seller account is required.');
  const limitValue = url.searchParams.get('limit');
  const offsetValue = url.searchParams.get('offset');
  const limit = limitValue === null ? 100 : Number(limitValue);
  const offset = offsetValue === null ? 0 : Number(offsetValue);
  if (!Number.isSafeInteger(limit) || limit < 1 || limit > 100 ||
      !Number.isSafeInteger(offset) || offset < 0 || offset > 10000000) {
    throw new HttpError(422, 'Product pagination values are invalid.');
  }
  const summaryResult = await db.prepare(`SELECT COUNT(*) AS total,
      SUM(CASE WHEN v.available_quantity BETWEEN 1 AND 5 THEN 1 ELSE 0 END) AS low_stock,
      SUM(CASE WHEN v.available_quantity = 0 THEN 1 ELSE 0 END) AS out_of_stock
    FROM products p
    JOIN product_variants v ON v.product_id = p.id AND v.is_active = 1
    JOIN categories c ON c.id = p.category_id AND c.is_active = 1
    WHERE p.seller_id = ? AND p.status = 'active'`).bind(seller.id).first();
  const summary = {
    total: Number(summaryResult?.total || 0),
    low_stock: Number(summaryResult?.low_stock || 0),
    out_of_stock: Number(summaryResult?.out_of_stock || 0),
  };
  const rows = await db.prepare(`${PRODUCT_SELECT} AND s.id = ? ORDER BY p.created_at DESC, p.id DESC LIMIT ? OFFSET ?`)
    .bind(seller.id, limit, offset).all();
  const postResult = offset === 0 ? await db.prepare(`SELECT p.id, p.post_type, p.body, p.created_at, p.product_id,
      product.name AS product_name, p.attachment_media_id, p.attachment_video_id,
      (SELECT COUNT(*) FROM community_post_likes l WHERE l.post_id = p.id) AS like_count,
      (SELECT COUNT(*) FROM community_post_reposts r WHERE r.post_id = p.id) AS repost_count
    FROM community_posts p JOIN seller_members sm ON sm.user_id = p.author_user_id
      AND sm.seller_id = ? AND sm.role = 'owner' AND sm.status = 'active'
    LEFT JOIN products product ON product.id = p.product_id
    WHERE p.author_user_id = ? AND p.status = 'published'
    ORDER BY p.created_at DESC, p.id DESC LIMIT 50`).bind(seller.id, auth.user.id).all() : { results: [] };
  const posts = await addCommunityPostPhotos(db, postResult.results);
  return json({
    items: rows.results.map(mapProduct),
    total: summary.total,
    summary,
    next_offset: offset + rows.results.length < summary.total ? offset + rows.results.length : null,
    posts: posts.map((post) => ({
      ...post,
      attachment_media_url: post.attachment_media_id ? `/api/v1/community-media/${post.attachment_media_id}` : null,
      attachment_video_url: post.attachment_video_id ? `/api/v1/community-media/${post.attachment_video_id}` : null,
    })),
  });
}

async function listFollowedProducts(db, auth) {
  const rows = await db.prepare(`${PRODUCT_SELECT} AND EXISTS (
      SELECT 1 FROM followed_sellers fs WHERE fs.seller_id = s.id AND fs.user_id = ?
    ) AND v.available_quantity > 0 ORDER BY p.created_at DESC, p.id DESC LIMIT 100`)
    .bind(auth.user.id).all();
  return json({ items: rows.results.map(mapProduct) });
}

function mediaFileType(bytes, declaredType) {
  const startsWith = (...signature) => signature.every((byte, index) => bytes[index] === byte);
  if (declaredType === 'image/jpeg' && startsWith(0xff, 0xd8, 0xff)) return 'jpg';
  if (declaredType === 'image/png' && startsWith(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return 'png';
  if (declaredType === 'image/webp' && startsWith(0x52, 0x49, 0x46, 0x46) && String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP') return 'webp';
  if (declaredType === 'video/mp4' && String.fromCharCode(...bytes.slice(4, 8)) === 'ftyp') return 'mp4';
  if (declaredType === 'video/webm' && startsWith(0x1a, 0x45, 0xdf, 0xa3)) return 'webm';
  return null;
}

async function putMediaObject(bucket, storageKey, bytes, contentType, cacheControl) {
  try {
    await bucket.put(storageKey, bytes, { httpMetadata: { contentType, cacheControl } });
  } catch (error) {
    console.error('Could not save media to cloud storage', error);
    throw new HttpError(503, 'Cloud media storage is unavailable or at capacity. This upload was not saved. Please try later or email info@makelifeeasy.co.in.');
  }
}

async function uploadSellerMedia(request, env, auth) {
  const seller = await sellerForUser(env.DB, auth.user.id);
  if (!seller || seller.status !== 'active') throw new HttpError(403, 'An approved seller account is required.');
  if (!env.PRODUCT_MEDIA) throw new HttpError(503, 'Product media storage is not configured yet.');
  const productLimit = configuredLimit(env, 'SELLER_PRODUCT_LIMIT', PILOT_LIMIT_DEFAULTS.productsPerSeller);
  const products = await env.DB.prepare('SELECT COUNT(*) AS asset_count FROM products WHERE seller_id = ?')
    .bind(seller.id).first();
  if (Number(products?.asset_count || 0) >= productLimit) {
    throw new HttpError(409, `This shop has reached its ${productLimit}-product pilot limit.`);
  }
  const mediaLimit = configuredLimit(env, 'SELLER_MEDIA_ASSET_LIMIT', PILOT_LIMIT_DEFAULTS.sellerMediaPerSeller);
  const mediaCount = await env.DB.prepare('SELECT COUNT(*) AS asset_count FROM seller_media_assets WHERE seller_id = ?')
    .bind(seller.id).first();
  if (Number(mediaCount?.asset_count || 0) >= mediaLimit) {
    throw new HttpError(409, `This shop has reached its ${mediaLimit}-media-file pilot limit.`);
  }
  const contentLength = Number(request.headers.get('Content-Length') || 0);
  if (contentLength > MAX_VIDEO_BYTES + 1_000_000) throw new HttpError(413, 'Videos must be 40 MB or smaller.');

  let form;
  try {
    form = await request.formData();
  } catch {
    throw new HttpError(400, 'Choose a valid photo or video file.');
  }
  const file = form.get('file');
  if (!file || typeof file.arrayBuffer !== 'function' || file.size < 1) {
    throw new HttpError(422, 'Choose a photo or video file to upload.');
  }
  const mediaType = file.type.startsWith('image/') ? 'image' : file.type.startsWith('video/') ? 'video' : null;
  if (mediaType === 'video' && env.SELLER_VIDEO_UPLOADS_ENABLED !== 'true') {
    throw new HttpError(409, 'Product videos are not enabled during this research pilot.');
  }
  const maxBytes = mediaType === 'image' ? MAX_IMAGE_BYTES : MAX_VIDEO_BYTES;
  if (!mediaType || file.size > maxBytes) {
    throw new HttpError(422, mediaType === 'image' ? 'Photos must be 10 MB or smaller.' : 'Choose a supported video up to 40 MB.');
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  const extension = mediaFileType(bytes, file.type);
  if (!extension) throw new HttpError(422, 'The file contents do not match a supported photo or video format.');

  const mediaId = uuid();
  const storageKey = `${seller.id}/${mediaId}.${extension}`;
  await putMediaObject(env.PRODUCT_MEDIA, storageKey, bytes, file.type, 'public, max-age=31536000, immutable');
  try {
    const result = await env.DB.prepare(
      `INSERT INTO seller_media_assets (id, seller_id, storage_key, content_type, byte_size)
       SELECT ?, ?, ?, ?, ?
       WHERE (SELECT COUNT(*) FROM seller_media_assets WHERE seller_id = ?) < ?
         AND (SELECT COUNT(*) FROM products WHERE seller_id = ?) < ?`,
    ).bind(mediaId, seller.id, storageKey, file.type, file.size, seller.id, mediaLimit, seller.id,
      configuredLimit(env, 'SELLER_PRODUCT_LIMIT', PILOT_LIMIT_DEFAULTS.productsPerSeller)).run();
    if (!result.meta.changes) {
      throw new HttpError(409, `This shop has reached its media or product limit for the research pilot.`);
    }
  } catch (error) {
    try {
      await env.PRODUCT_MEDIA.delete(storageKey);
    } catch (cleanupError) {
      console.error('Could not remove a rejected seller media upload from R2', cleanupError);
    }
    if (error instanceof HttpError) throw error;
    console.error('Could not save seller media metadata to D1', error);
    throw new HttpError(503, 'The product file could not be registered in the marketplace database. The upload was not saved. Please try later or email info@makelifeeasy.co.in.');
  }
  return json({ id: mediaId, media_url: `/api/v1/media/${mediaId}`, media_type: mediaType }, 201);
}

async function sellerGallery(db, auth) {
  const seller = await sellerForUser(db, auth.user.id);
  if (!seller || seller.status !== 'active') throw new HttpError(403, 'An approved seller account is required.');
  const result = await db.prepare(`SELECT gm.id, gm.media_kind, gm.product_id, gm.caption, gm.alt_text, gm.sort_order,
      gm.created_at, a.id AS media_asset_id, a.content_type, a.byte_size, p.name AS product_name
    FROM seller_gallery_media gm JOIN seller_media_assets a ON a.id = gm.media_asset_id
    LEFT JOIN products p ON p.id = gm.product_id
    WHERE gm.seller_id = ?
    ORDER BY gm.media_kind, gm.product_id, gm.sort_order, gm.created_at, gm.id`).bind(seller.id).all();
  return json({ items: result.results.map((item) => ({
    ...item,
    media_url: `/api/v1/media/${item.media_asset_id}`,
    media_type: item.content_type.startsWith('video/') ? 'video' : 'image',
  })) });
}

async function uploadSellerGalleryMedia(request, env, auth) {
  const seller = await sellerForUser(env.DB, auth.user.id);
  if (!seller || seller.status !== 'active') throw new HttpError(403, 'An approved seller account is required.');
  if (!env.PRODUCT_MEDIA) throw new HttpError(503, 'Product media storage is not configured yet.');
  if (Number(request.headers.get('Content-Length') || 0) > MAX_VIDEO_BYTES + 1_000_000) {
    throw new HttpError(413, 'Videos must be 40 MB or smaller.');
  }
  let form;
  try { form = await request.formData(); } catch { throw new HttpError(400, 'Choose a valid photo or video.'); }
  const file = form.get('file');
  const mediaKind = String(form.get('media_kind') || '');
  const productId = String(form.get('product_id') || '');
  const caption = String(form.get('caption') || '').trim();
  const altText = String(form.get('alt_text') || '').trim();
  const replaceId = String(form.get('replace_id') || '');
  if (!file || typeof file.arrayBuffer !== 'function' || file.size < 1) {
    throw new HttpError(422, 'Choose a photo or video file to upload.');
  }
  if (!['shop_photo', 'shop_video', 'product_photo'].includes(mediaKind) ||
      (mediaKind === 'product_photo' ? !/^[0-9a-f-]{36}$/i.test(productId) : Boolean(productId))) {
    throw new HttpError(422, 'Choose a valid shop or product gallery.');
  }
  if (caption.length > 300 || altText.length > 200) {
    throw new HttpError(422, 'Captions must be 300 characters and alternative text 200 characters or fewer.');
  }
  if (mediaKind === 'product_photo' && !await env.DB.prepare(
    "SELECT id FROM products WHERE id = ? AND seller_id = ? AND status = 'active'",
  ).bind(productId, seller.id).first()) {
    throw new HttpError(404, 'Choose an active product from your shop.');
  }
  const previous = replaceId
    ? await env.DB.prepare(`SELECT gm.id, gm.media_asset_id, gm.sort_order, gm.caption, gm.alt_text, a.storage_key
      FROM seller_gallery_media gm JOIN seller_media_assets a ON a.id = gm.media_asset_id
      WHERE gm.id = ? AND gm.seller_id = ? AND gm.media_kind = ? AND gm.product_id IS ?`)
      .bind(replaceId, seller.id, mediaKind, productId || null).first()
    : null;
  if (replaceId && !previous) throw new HttpError(404, 'The gallery item to replace was not found.');
  const isImage = ['image/jpeg', 'image/png', 'image/webp'].includes(file.type);
  const isVideo = ['video/mp4', 'video/webm'].includes(file.type);
  if ((mediaKind === 'shop_photo' || mediaKind === 'product_photo') && !isImage) {
    throw new HttpError(422, 'Choose a JPEG, PNG, or WebP photo.');
  }
  if (mediaKind === 'shop_video' && (!isVideo || env.SELLER_VIDEO_UPLOADS_ENABLED !== 'true')) {
    throw new HttpError(422, 'Choose an enabled MP4 or WebM shop video.');
  }
  if (file.size > (isImage ? MAX_IMAGE_BYTES : MAX_VIDEO_BYTES)) {
    throw new HttpError(413, isImage ? 'Photos must be 10 MB or smaller.' : 'Videos must be 40 MB or smaller.');
  }
  const mediaLimit = configuredLimit(env, 'SELLER_MEDIA_ASSET_LIMIT', PILOT_LIMIT_DEFAULTS.sellerMediaPerSeller);
  await rateLimit(env.DB, request, 'seller-gallery-upload', 20, 3600, auth.user.id);
  const mediaCount = await env.DB.prepare(`SELECT COUNT(*) AS asset_count FROM seller_media_assets
    WHERE seller_id = ? AND id != COALESCE(?, '')`).bind(seller.id, previous?.media_asset_id || null).first();
  if (Number(mediaCount?.asset_count || 0) >= mediaLimit) {
    throw new HttpError(409, `This shop has reached its ${mediaLimit}-media-file pilot limit.`);
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  const extension = mediaFileType(bytes, file.type);
  if (!extension) throw new HttpError(422, 'The file contents do not match a supported image or video format.');
  const hashDigest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  const contentHash = Array.from(hashDigest, (byte) => byte.toString(16).padStart(2, '0')).join('');
  const duplicate = await env.DB.prepare(`SELECT 1 FROM seller_media_assets
    WHERE seller_id = ? AND content_hash = ? AND id != COALESCE(?, '') LIMIT 1`)
    .bind(seller.id, contentHash, previous?.media_asset_id || null).first();
  const mediaId = uuid();
  const galleryId = uuid();
  const storageKey = `${seller.id}/${mediaId}.${extension}`;
  await putMediaObject(env.PRODUCT_MEDIA, storageKey, bytes, file.type, 'public, max-age=31536000, immutable');
  try {
    const result = await env.DB.batch([
      env.DB.prepare(`INSERT INTO seller_media_assets (id, seller_id, storage_key, content_type, byte_size, content_hash)
        SELECT ?, ?, ?, ?, ?, ? WHERE
          (SELECT COUNT(*) FROM seller_media_assets WHERE seller_id = ? AND id != COALESCE(?, '')) < ?`).bind(
        mediaId, seller.id, storageKey, file.type, file.size, contentHash, seller.id, previous?.media_asset_id || null, mediaLimit),
      env.DB.prepare(`INSERT INTO seller_gallery_media
        (id, seller_id, media_asset_id, media_kind, product_id, caption, alt_text, sort_order)
        SELECT ?, ?, ?, ?, ?, ?, ?,
          COALESCE((SELECT sort_order FROM seller_gallery_media WHERE id = ? AND seller_id = ?),
            (SELECT MAX(sort_order) + 1 FROM seller_gallery_media
            WHERE seller_id = ? AND media_kind = ? AND product_id IS ?), 0)
        WHERE EXISTS (SELECT 1 FROM seller_media_assets WHERE id = ? AND seller_id = ?)
          AND (? IS NULL OR EXISTS (SELECT 1 FROM products WHERE id = ? AND seller_id = ? AND status = 'active'))`)
        .bind(galleryId, seller.id, mediaId, mediaKind, productId || null, caption || previous?.caption || '', altText || previous?.alt_text || '',
          previous?.id || null, seller.id, seller.id, mediaKind, productId || null, mediaId, seller.id,
          productId || null, productId || null, seller.id),
      ...(previous ? [env.DB.prepare('DELETE FROM seller_gallery_media WHERE id = ? AND seller_id = ?')
        .bind(previous.id, seller.id)] : []),
    ]);
    if (!result[0]?.meta?.changes || !result[1]?.meta?.changes) {
      throw new HttpError(409, 'The upload could not be added to this gallery. Please refresh and try again.');
    }
  } catch (error) {
    await env.DB.prepare('DELETE FROM seller_media_assets WHERE id = ? AND seller_id = ?')
      .bind(mediaId, seller.id).run();
    try { await env.PRODUCT_MEDIA.delete(storageKey); } catch (cleanupError) {
      console.error('Could not remove a rejected seller gallery upload from R2', cleanupError);
    }
    if (error instanceof HttpError) throw error;
    console.error('Could not save seller gallery metadata to D1', error);
    throw new HttpError(503, 'The gallery upload could not be registered. Please try again later.');
  }
  if (previous) {
    const coverUse = await env.DB.prepare(`SELECT 1 FROM products WHERE
      media_url = ? OR media_url LIKE ? LIMIT 1`)
      .bind(`/api/v1/media/${previous.media_asset_id}`, `%/api/v1/media/${previous.media_asset_id}`).first();
    if (!coverUse) {
      await env.DB.prepare('DELETE FROM seller_media_assets WHERE id = ? AND seller_id = ?')
        .bind(previous.media_asset_id, seller.id).run();
      try { await env.PRODUCT_MEDIA.delete(previous.storage_key); } catch (error) {
        console.error('Could not remove replaced seller gallery media from R2', error);
        throw new HttpError(503, 'The replacement was saved, but the old file could not be cleaned up.');
      }
    }
  }
  return json({
    id: galleryId,
    media_asset_id: mediaId,
    media_kind: mediaKind,
    product_id: productId || null,
    caption: caption || previous?.caption || '',
    alt_text: altText,
    media_url: `/api/v1/media/${mediaId}`,
    media_type: isImage ? 'image' : 'video',
    duplicate_existing: Boolean(duplicate),
  }, 201);
}

async function updateSellerGalleryMedia(request, db, auth, galleryId) {
  const seller = await sellerForUser(db, auth.user.id);
  if (!seller || seller.status !== 'active') throw new HttpError(403, 'An approved seller account is required.');
  const body = await readJson(request);
  if (typeof body.caption !== 'string' || body.caption.trim().length > 300 ||
      typeof body.alt_text !== 'string' || body.alt_text.trim().length > 200) {
    throw new HttpError(422, 'Captions must be 300 characters and alternative text 200 characters or fewer.');
  }
  const result = await db.prepare(`UPDATE seller_gallery_media SET caption = ?, alt_text = ?
    WHERE id = ? AND seller_id = ?`).bind(body.caption.trim(), body.alt_text.trim(), galleryId, seller.id).run();
  if (!result.meta?.changes) throw new HttpError(404, 'That gallery item was not found in your shop.');
  return json({ id: galleryId, caption: body.caption.trim(), alt_text: body.alt_text.trim() });
}

async function reorderSellerGallery(request, db, auth) {
  const seller = await sellerForUser(db, auth.user.id);
  if (!seller || seller.status !== 'active') throw new HttpError(403, 'An approved seller account is required.');
  const body = await readJson(request);
  const { media_kind: mediaKind, product_id: productId = null, item_ids: itemIds } = body;
  if (!['shop_photo', 'shop_video', 'product_photo'].includes(mediaKind) ||
      !Array.isArray(itemIds) || itemIds.length > 100 ||
      itemIds.some((id) => typeof id !== 'string' || !/^[0-9a-f-]{36}$/i.test(id)) ||
      new Set(itemIds).size !== itemIds.length ||
      (mediaKind === 'product_photo' ? !/^[0-9a-f-]{36}$/i.test(String(productId || '')) : productId !== null)) {
    throw new HttpError(422, 'Choose a valid gallery and item order.');
  }
  const existing = await db.prepare(`SELECT id FROM seller_gallery_media
    WHERE seller_id = ? AND media_kind = ? AND product_id IS ?`)
    .bind(seller.id, mediaKind, productId).all();
  const currentIds = existing.results.map((item) => item.id);
  if (currentIds.length !== itemIds.length || currentIds.some((id) => !itemIds.includes(id))) {
    throw new HttpError(409, 'The gallery changed while you were editing it. Refresh and reorder again.');
  }
  if (itemIds.length) {
    await db.batch(itemIds.map((id, index) => db.prepare(
      'UPDATE seller_gallery_media SET sort_order = ? WHERE id = ? AND seller_id = ?',
    ).bind(index, id, seller.id)));
  }
  return json({ saved: true, count: itemIds.length });
}

async function deleteSellerGalleryMedia(env, auth, galleryId) {
  const seller = await sellerForUser(env.DB, auth.user.id);
  if (!seller || seller.status !== 'active') throw new HttpError(403, 'An approved seller account is required.');
  const item = await env.DB.prepare(`SELECT gm.media_asset_id, a.storage_key
    FROM seller_gallery_media gm JOIN seller_media_assets a ON a.id = gm.media_asset_id
    WHERE gm.id = ? AND gm.seller_id = ?`).bind(galleryId, seller.id).first();
  if (!item) throw new HttpError(404, 'That gallery item was not found in your shop.');
  await env.DB.prepare('DELETE FROM seller_gallery_media WHERE id = ? AND seller_id = ?')
    .bind(galleryId, seller.id).run();
  const stillUsed = await env.DB.prepare(`SELECT 1 FROM products
    WHERE media_url = ? OR media_url LIKE ? LIMIT 1`)
    .bind(`/api/v1/media/${item.media_asset_id}`, `%/api/v1/media/${item.media_asset_id}`).first();
  if (!stillUsed) {
    await env.DB.prepare('DELETE FROM seller_media_assets WHERE id = ? AND seller_id = ?')
      .bind(item.media_asset_id, seller.id).run();
    try { await env.PRODUCT_MEDIA?.delete(item.storage_key); } catch (error) {
      console.error('Could not remove deleted seller gallery media from R2', error);
      throw new HttpError(503, 'The gallery item was removed, but its stored file could not be cleaned up.');
    }
  }
  return json({ deleted: true });
}

async function uploadCommunityMedia(request, env, auth) {
  if (!env.PRODUCT_MEDIA) throw new HttpError(503, 'Community media storage is not configured.');
  if (Number(request.headers.get('Content-Length') || 0) > MAX_VIDEO_BYTES + 1_000_000) {
    throw new HttpError(413, 'Community videos must be 40 MB or smaller.');
  }
  let form;
  try { form = await request.formData(); } catch { throw new HttpError(400, 'Choose a valid image or video.'); }
  const file = form.get('file');
  if (!file || typeof file.arrayBuffer !== 'function' || file.size < 1) {
    throw new HttpError(422, 'Choose an image or video to share.');
  }
  const isVideo = ['video/mp4', 'video/webm'].includes(file.type);
  const mediaLimit = configuredLimit(env, 'COMMUNITY_MEDIA_ASSET_LIMIT', PILOT_LIMIT_DEFAULTS.communityMediaPerUser);
  const maxBytes = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
  if (file.size > maxBytes || (!isVideo && !['image/jpeg', 'image/png', 'image/webp'].includes(file.type))) {
    throw new HttpError(422, isVideo
      ? 'Choose an MP4 or WebM video up to 40 MB.'
      : 'Choose a JPEG, PNG, or WebP photo up to 10 MB.');
  }
  await rateLimit(env.DB, request, 'community-media-upload', 10, 3600, auth.user.id);
  const table = isVideo ? 'community_video_assets' : 'community_media_assets';
  const mediaCount = await env.DB.prepare(`SELECT COUNT(*) AS asset_count FROM ${table} WHERE owner_user_id = ?`)
    .bind(auth.user.id).first();
  if (Number(mediaCount?.asset_count || 0) >= mediaLimit) {
    throw new HttpError(409, `You have reached the ${mediaLimit}-file community pilot limit for ${isVideo ? 'videos' : 'photos'}.`);
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  const extension = mediaFileType(bytes, file.type);
  if (!extension) throw new HttpError(422, 'The file contents do not match a supported image or video format.');
  const hashDigest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  const contentHash = Array.from(hashDigest, (byte) => byte.toString(16).padStart(2, '0')).join('');
  const duplicate = await env.DB.prepare(`SELECT 1 FROM ${table}
    WHERE owner_user_id = ? AND content_hash = ? LIMIT 1`).bind(auth.user.id, contentHash).first();
  const mediaId = uuid();
  const storageKey = `community/${auth.user.id}/${mediaId}.${extension}`;
  await putMediaObject(env.PRODUCT_MEDIA, storageKey, bytes, file.type, 'private, no-store');
  try {
    const result = await env.DB.prepare(`INSERT INTO ${table} (id, owner_user_id, storage_key, content_type, byte_size, content_hash)
      SELECT ?, ?, ?, ?, ?, ?
      WHERE (SELECT COUNT(*) FROM ${table} WHERE owner_user_id = ?) < ?`)
      .bind(mediaId, auth.user.id, storageKey, file.type, file.size, contentHash, auth.user.id, mediaLimit).run();
    if (!result.meta.changes) throw new HttpError(409, `You have reached the ${mediaLimit}-file community pilot limit.`);
  } catch (error) {
    try {
      await env.PRODUCT_MEDIA.delete(storageKey);
    } catch (cleanupError) {
      console.error('Could not remove a rejected community media upload from R2', cleanupError);
    }
    if (error instanceof HttpError) throw error;
    console.error('Could not save community media metadata to D1', error);
    throw new HttpError(503, 'The community media could not be registered in the marketplace database. The upload was not saved. Please try later or email info@makelifeeasy.co.in.');
  }
  return json({ id: mediaId, media_type: isVideo ? 'video' : 'image', duplicate_existing: Boolean(duplicate) }, 201);
}

async function serveCommunityMedia(request, env, auth, mediaId) {
  if (!env.PRODUCT_MEDIA) throw new HttpError(503, 'Community photo storage is not configured.');
  const viewerId = auth?.user?.id || null;
  const accessFilter = viewerId ? `AND NOT EXISTS (
      SELECT 1 FROM user_blocks b WHERE b.blocker_user_id = ? AND b.blocked_user_id = p.author_user_id
    ) AND NOT EXISTS (
      SELECT 1 FROM user_blocks b WHERE b.blocker_user_id = p.author_user_id AND b.blocked_user_id = ?
    )` : '';
  const statement = env.DB.prepare(`SELECT a.storage_key, a.content_type, a.byte_size FROM (
      SELECT id, storage_key, content_type, byte_size FROM community_media_assets
      UNION ALL
      SELECT id, storage_key, content_type, byte_size FROM community_video_assets
    ) a JOIN community_posts p ON (p.attachment_media_id = a.id OR p.attachment_video_id = a.id OR
      EXISTS (SELECT 1 FROM community_post_media pm WHERE pm.media_asset_id = a.id AND pm.post_id = p.id))
      AND p.status = 'published'
    WHERE a.id = ? ${accessFilter}`);
  const asset = viewerId ? await statement.bind(mediaId, viewerId, viewerId).first() : await statement.bind(mediaId).first();
  if (!asset) throw new HttpError(404, 'Community media was not found.');
  return serveRangedMedia(request, env, asset, 'public, max-age=60');
}

async function deleteUnusedCommunityMedia(env, auth, mediaId) {
  for (const [table, attachmentColumn] of [
    ['community_media_assets', 'attachment_media_id'],
    ['community_video_assets', 'attachment_video_id'],
  ]) {
    const childReference = table === 'community_media_assets'
      ? 'AND NOT EXISTS (SELECT 1 FROM community_post_media pm WHERE pm.media_asset_id = a.id)'
      : '';
    const asset = await env.DB.prepare(`SELECT storage_key FROM ${table} a
      WHERE a.id = ? AND a.owner_user_id = ?
        AND NOT EXISTS (SELECT 1 FROM community_posts p WHERE p.${attachmentColumn} = a.id)
        ${childReference}`)
      .bind(mediaId, auth.user.id).first();
    if (!asset) continue;
    await env.DB.prepare(`DELETE FROM ${table} WHERE id = ? AND owner_user_id = ?`)
      .bind(mediaId, auth.user.id).run();
    await env.PRODUCT_MEDIA?.delete(asset.storage_key);
    return;
  }
}

async function serveRangedMedia(request, env, asset, cacheControl) {
  const size = Number(asset.byte_size);
  let offset = 0;
  let length = size;
  let partial = false;
  const rangeHeader = request.headers.get('Range');
  if (rangeHeader) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());
    if (!match || (!match[1] && !match[2])) {
      return new Response(null, { status: 416, headers: { 'content-range': `bytes */${size}`, 'accept-ranges': 'bytes' } });
    }
    if (match[1]) {
      offset = Number(match[1]);
      const end = match[2] ? Number(match[2]) : size - 1;
      if (!Number.isSafeInteger(offset) || !Number.isSafeInteger(end) || offset >= size || end < offset) {
        return new Response(null, { status: 416, headers: { 'content-range': `bytes */${size}`, 'accept-ranges': 'bytes' } });
      }
      length = Math.min(end, size - 1) - offset + 1;
    } else {
      const suffixLength = Number(match[2]);
      if (!Number.isSafeInteger(suffixLength) || suffixLength < 1) {
        return new Response(null, { status: 416, headers: { 'content-range': `bytes */${size}`, 'accept-ranges': 'bytes' } });
      }
      length = Math.min(suffixLength, size);
      offset = size - length;
    }
    partial = true;
  }
  const object = await env.PRODUCT_MEDIA.get(asset.storage_key, partial ? { range: { offset, length } } : undefined);
  if (!object) throw new HttpError(404, 'Media file was not found.');
  const headers = new Headers({
    'accept-ranges': 'bytes',
    'cache-control': cacheControl,
    'content-length': String(length),
    'content-type': asset.content_type,
    'content-security-policy': "default-src 'none'; sandbox",
    'x-content-type-options': 'nosniff',
  });
  if (partial) headers.set('content-range', `bytes ${offset}-${offset + length - 1}/${size}`);
  return new Response(object.body, { status: partial ? 206 : 200, headers });
}

async function serveSellerMedia(request, env, mediaId) {
  if (!env.PRODUCT_MEDIA) throw new HttpError(503, 'Product media storage is not configured yet.');
  const asset = await env.DB.prepare(
    'SELECT storage_key, content_type, byte_size FROM seller_media_assets WHERE id = ?',
  ).bind(mediaId).first();
  if (!asset) throw new HttpError(404, 'Product media was not found.');
  return serveRangedMedia(request, env, asset, 'public, max-age=31536000, immutable');
}

async function uploadProfileImage(request, env, auth, purpose) {
  if (!env.PRODUCT_MEDIA) throw new HttpError(503, 'Profile photo storage is not configured yet.');
  await rateLimit(env.DB, request, 'profile-image-upload', 10, 3600);
  const seller = purpose === 'store_avatar' ? await sellerForUser(env.DB, auth.user.id) : null;
  if (purpose === 'store_avatar' && !seller) throw new HttpError(403, 'A seller account is required to upload a shop photo.');
  const contentLength = Number(request.headers.get('Content-Length') || 0);
  if (contentLength > MAX_PROFILE_IMAGE_BYTES + 1_000_000) throw new HttpError(413, 'Profile photos must be 5 MB or smaller.');

  let form;
  try {
    form = await request.formData();
  } catch {
    throw new HttpError(400, 'Choose a valid profile photo.');
  }
  const file = form.get('file');
  if (!file || typeof file.arrayBuffer !== 'function' || file.size < 1) {
    throw new HttpError(422, 'Choose a profile photo to upload.');
  }
  if (file.size > MAX_PROFILE_IMAGE_BYTES || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new HttpError(422, 'Choose a JPEG, PNG, or WebP profile photo up to 5 MB.');
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  const extension = mediaFileType(bytes, file.type);
  if (!extension) throw new HttpError(422, 'The file contents do not match a supported photo format.');

  const mediaId = uuid();
  const storageKey = `profiles/${auth.user.id}/${mediaId}.${extension}`;
  const reference = purpose === 'account_avatar' ? auth.user.id : seller.id;
  const referenceTable = purpose === 'account_avatar' ? 'users' : 'sellers';
  const ownerColumn = purpose === 'account_avatar' ? 'user_id' : 'seller_id';
  const oldReference = await env.DB.prepare(`SELECT avatar_media_id AS id FROM ${referenceTable} WHERE id = ?`)
    .bind(reference).first();
  const oldAsset = oldReference?.id
    ? await env.DB.prepare(`SELECT storage_key FROM profile_media_assets WHERE id = ? AND ${ownerColumn} = ? AND purpose = ?`)
      .bind(oldReference.id, reference, purpose).first()
    : null;

  await putMediaObject(env.PRODUCT_MEDIA, storageKey, bytes, file.type, 'private, no-store');
  try {
    const statements = [
      env.DB.prepare(
        'INSERT INTO profile_media_assets (id, user_id, seller_id, purpose, storage_key, content_type, byte_size) VALUES (?, ?, ?, ?, ?, ?, ?)',
      ).bind(mediaId, auth.user.id, seller?.id ?? null, purpose, storageKey, file.type, file.size),
      env.DB.prepare(`UPDATE ${referenceTable} SET avatar_media_id = ? WHERE id = ?`).bind(mediaId, reference),
    ];
    if (oldReference?.id) {
      statements.push(env.DB.prepare('DELETE FROM profile_media_assets WHERE id = ?').bind(oldReference.id));
    }
    const result = await env.DB.batch(statements);
    if (!result[1]?.meta?.changes) throw new HttpError(403, 'Your profile could not be updated.');
  } catch (error) {
    try {
      await env.DB.prepare('DELETE FROM profile_media_assets WHERE id = ?').bind(mediaId).run();
    } catch (cleanupError) {
      console.error('Could not remove profile image metadata after a failed update', cleanupError);
    }
    try {
      await env.PRODUCT_MEDIA.delete(storageKey);
    } catch (cleanupError) {
      console.error('Could not remove a failed profile image upload from R2', cleanupError);
    }
    if (error instanceof HttpError) throw error;
    console.error('Could not save profile media metadata to D1', error);
    throw new HttpError(503, 'The profile photo could not be registered in the marketplace database. The upload was not saved. Please try later or email info@makelifeeasy.co.in.');
  }
  let cleanupPending = false;
  if (oldAsset) {
    try {
      await env.PRODUCT_MEDIA.delete(oldAsset.storage_key);
    } catch (error) {
      cleanupPending = true;
      console.error('Could not remove a replaced profile image from R2', error);
    }
  }
  const mediaUrl = purpose === 'account_avatar'
    ? '/api/v1/users/me/avatar'
    : `/api/v1/store-media/${mediaId}`;
  return json({ media_url: mediaUrl, cleanup_pending: cleanupPending }, 201);
}

async function serveAccountAvatar(env, userId) {
  if (!env.PRODUCT_MEDIA) throw new HttpError(503, 'Profile photo storage is not configured yet.');
  const asset = await env.DB.prepare(
    `SELECT p.storage_key, p.content_type FROM users u
     JOIN profile_media_assets p ON p.id = u.avatar_media_id AND p.user_id = u.id AND p.purpose = 'account_avatar'
     WHERE u.id = ?`,
  ).bind(userId).first();
  if (!asset) throw new HttpError(404, 'Profile photo was not found.');
  const object = await env.PRODUCT_MEDIA.get(asset.storage_key);
  if (!object) throw new HttpError(404, 'Profile photo was not found.');
  return new Response(object.body, {
    headers: { 'cache-control': 'private, no-store', 'content-type': asset.content_type, 'x-content-type-options': 'nosniff' },
  });
}

async function serveStoreAvatar(env, mediaId) {
  if (!env.PRODUCT_MEDIA) throw new HttpError(503, 'Profile photo storage is not configured yet.');
  const asset = await env.DB.prepare(
    `SELECT p.storage_key, p.content_type FROM profile_media_assets p
     JOIN sellers s ON s.avatar_media_id = p.id AND s.id = p.seller_id
     WHERE p.id = ? AND p.purpose = 'store_avatar' AND s.status = 'active'`,
  ).bind(mediaId).first();
  if (!asset) throw new HttpError(404, 'Shop photo was not found.');
  const object = await env.PRODUCT_MEDIA.get(asset.storage_key);
  if (!object) throw new HttpError(404, 'Shop photo was not found.');
  return new Response(object.body, {
    headers: {
      'cache-control': 'public, max-age=31536000, immutable',
      'content-type': asset.content_type,
      'x-content-type-options': 'nosniff',
    },
  });
}

async function placeOrder(request, env, db, auth) {
  if (await isAdministrator(db, auth.user)) throw new HttpError(403, 'Use a shopper account to place an order.');
  const body = await readJson(request);
  const address = body.address || {};
  const required = ['name', 'phone', 'line', 'district', 'postal_code'];
  for (const field of required) {
    if (typeof address[field] !== 'string' || address[field].trim().length < 2 || address[field].trim().length > 240) {
      throw new HttpError(422, 'Complete all delivery address fields.');
    }
  }
  if (!/^[+\d][\d\s()-]{7,19}$/.test(address.phone.trim())) throw new HttpError(422, 'Enter a valid phone number.');
  if (!/^[1-9][0-9]{5}$/.test(address.postal_code.trim())) throw new HttpError(422, 'Enter a valid 6-digit postal code.');
  if (!Array.isArray(body.items) || body.items.length < 1 || body.items.length > 30) throw new HttpError(422, 'Your bag must contain between 1 and 30 items.');
  if (body.payment_method !== 'cash_on_delivery') throw new HttpError(422, 'Cash on delivery is the only payment method available for Product Store TN 1.0.0.');
  if (body.delivery_confirmed !== true) throw new HttpError(422, 'Confirm that the seller can deliver to your area before placing the order.');
  const quantities = new Map();
  for (const item of body.items) {
    if (typeof item.product_id !== 'string' || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 100) {
      throw new HttpError(422, 'A product or quantity in your bag is invalid.');
    }
    quantities.set(item.product_id, (quantities.get(item.product_id) || 0) + item.quantity);
  }
  if ([...quantities.values()].some((quantity) => quantity > 100)) throw new HttpError(422, 'A product quantity is too large.');
  const prepared = [];
  let sellerId = null;
  let subtotal = 0;
  for (const [productId, quantity] of quantities) {
    const row = await db.prepare(`${PRODUCT_SELECT} AND p.id = ?`).bind(productId).first();
    if (!row) throw new HttpError(409, 'A product in your bag is no longer available. Refresh the catalog.');
    if (Number(row.delivery_radius_km || 0) < 1 && !Number(row.delivery_over_30 || 0)) {
      throw new HttpError(409, 'This seller has not set a self-delivery area yet. Contact the seller before ordering.');
    }
    if (sellerId && sellerId !== row.seller_id) throw new HttpError(422, 'Checkout one local shop at a time.');
    sellerId = row.seller_id;
    if (row.available_quantity < quantity) throw new HttpError(409, `${row.name} does not have enough stock.`);
    const lineTotal = row.price_paise * quantity;
    subtotal += lineTotal;
    if (!Number.isSafeInteger(subtotal) || subtotal > 2_000_000_000) throw new HttpError(422, 'Your order total is too large.');
    prepared.push({ row, quantity, lineTotal });
  }
  const orderId = uuid();
  const orderNumber = `MLE-${Date.now().toString(36).toUpperCase()}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
  const protectedAddress = await Promise.all([
    encryptPersonalData(env, address.name.trim(), 'order-name'),
    encryptPersonalData(env, address.phone.trim(), 'order-phone'),
    encryptPersonalData(env, address.line.trim(), 'order-address'),
    encryptPersonalData(env, address.district.trim(), 'order-district'),
    encryptPersonalData(env, address.postal_code.trim(), 'order-postal-code'),
  ]);
  const sellerMembers = await db.prepare(`SELECT user_id FROM seller_members
    WHERE seller_id = ? AND status = 'active'`).bind(sellerId).all();
  const now = new Date().toISOString();
  const statements = [db.prepare(`INSERT INTO orders (
      id, order_number, buyer_id, seller_id, payment_method, subtotal_paise, total_paise,
      address_name, address_phone, address_line, address_district, address_postal_code, buyer_note,
      address_name_encrypted, address_phone_encrypted, address_line_encrypted,
      address_district_encrypted, address_postal_code_encrypted)
    VALUES (?, ?, ?, ?, ?, ?, ?, '', '', '', '', '', ?, ?, ?, ?, ?, ?, ?)`)
    .bind(orderId, orderNumber, auth.user.id, sellerId, body.payment_method, subtotal, subtotal,
      String(body.note || '').trim().slice(0, 500), ...protectedAddress),
  db.prepare(`INSERT INTO order_status_events (id, order_id, actor_user_id, status, created_at)
    VALUES (?, ?, ?, 'placed', ? )`).bind(uuid(), orderId, auth.user.id, now),
  notificationStatement(db, auth.user.id, 'order_placed', 'Order placed', `Order ${orderNumber} was sent to the shop and is waiting for acceptance. We will notify you when its status changes.`, orderId)];
  for (const item of prepared) {
    statements.push(db.prepare(`INSERT INTO order_items (id, order_id, product_id, variant_id, product_name, unit_label, unit_price_paise, quantity, line_total_paise) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .bind(uuid(), orderId, item.row.id, item.row.variant_id, item.row.name, item.row.unit_label, item.row.price_paise, item.quantity, item.lineTotal));
  }
  for (const member of sellerMembers.results) {
    statements.push(notificationStatement(db, member.user_id, 'order_placed', 'New order received', `Order ${orderNumber} is waiting for your response.`, orderId));
  }
  await db.batch(statements);
  return json({ id: orderId, order_number: orderNumber, status: 'placed', payment_status: 'pending', total_paise: subtotal, currency: 'INR' }, 201);
}

function notificationStatement(db, userId, type, title, body, orderId = null, orderUpdatedAt = null) {
  if (orderUpdatedAt && orderId) {
    return db.prepare(`INSERT INTO user_notifications (id, user_id, notification_type, title, body, related_order_id)
      SELECT ?, ?, ?, ?, ?, ? WHERE EXISTS (
        SELECT 1 FROM orders WHERE id = ? AND updated_at = ?
      )`).bind(uuid(), userId, type, title, body, orderId, orderId, orderUpdatedAt);
  }
  return db.prepare(`INSERT INTO user_notifications (id, user_id, notification_type, title, body, related_order_id)
    VALUES (?, ?, ?, ?, ?, ?)`).bind(uuid(), userId, type, title, body, orderId);
}

function sellerApplicationDecisionNotification(db, userId, sellerId, status, reviewNote = '') {
  const approved = status === 'approved';
  const title = approved ? 'Seller application approved' : 'Seller application needs changes';
  const body = approved
    ? 'Your shop is approved. Seller tools are now available in your profile.'
    : `Your seller application was not approved. ${reviewNote} Open your profile to update and resubmit it.`;
  return db.prepare(`INSERT INTO user_notifications (id, user_id, notification_type, title, body)
    SELECT ?, ?, ?, ?, ? WHERE EXISTS (
      SELECT 1 FROM seller_applications WHERE seller_id = ? AND status = ?
    )`).bind(uuid(), userId, `seller_application_${status}`, title, body, sellerId, status);
}

async function listOrders(db, env, auth, sellerMode = false, url = new URL('https://store.example')) {
  let ownerSellerId;
  if (sellerMode) {
    const seller = await sellerForUser(db, auth.user.id);
    if (!seller || seller.status !== 'active') {
      throw new HttpError(403, 'An approved seller account is required to view seller orders.');
    }
    ownerSellerId = seller.id;
  }
  const limitValue = url.searchParams.get('limit');
  const offsetValue = url.searchParams.get('offset');
  const limit = limitValue === null ? 100 : Number(limitValue);
  const offset = offsetValue === null ? 0 : Number(offsetValue);
  if (!Number.isSafeInteger(limit) || limit < 1 || limit > 100 ||
      !Number.isSafeInteger(offset) || offset < 0 || offset > 10000000) {
    throw new HttpError(422, 'Order pagination values are invalid.');
  }
  const ownerColumn = sellerMode ? 'seller_id' : 'buyer_id';
  const ownerId = sellerMode ? ownerSellerId : auth.user.id;
  const summaryResult = await db.prepare(`SELECT COUNT(*) AS total_orders,
      SUM(CASE WHEN status = 'placed' THEN 1 ELSE 0 END) AS placed_orders,
      SUM(CASE WHEN status IN ('accepted', 'packed', 'shipped') THEN 1 ELSE 0 END) AS in_progress_orders,
      SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) AS delivered_orders,
      SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled_orders
    FROM orders WHERE ${ownerColumn} = ?`).bind(ownerId).first();
  const summary = {
    total_orders: Number(summaryResult?.total_orders || 0),
    placed_orders: Number(summaryResult?.placed_orders || 0),
    in_progress_orders: Number(summaryResult?.in_progress_orders || 0),
    delivered_orders: Number(summaryResult?.delivered_orders || 0),
    cancelled_orders: Number(summaryResult?.cancelled_orders || 0),
  };
  const result = await db.prepare(`SELECT o.id, o.order_number,
      CASE WHEN o.status = 'cancelled' AND (SELECT e.status FROM order_status_events e WHERE e.order_id = o.id ORDER BY e.created_at DESC LIMIT 1) = 'rejected'
        THEN 'rejected' WHEN o.status = 'shipped' THEN 'in_transit' ELSE o.status END AS status,
      o.payment_method, o.payment_status, o.total_paise, o.currency,
      o.address_name, o.address_phone, o.address_line, o.address_district, o.address_postal_code,
      o.address_name_encrypted, o.address_phone_encrypted, o.address_line_encrypted,
      o.address_district_encrypted, o.address_postal_code_encrypted,
      o.created_at, s.display_name AS seller_name, u.display_name AS buyer_name
    FROM orders o JOIN sellers s ON s.id = o.seller_id JOIN users u ON u.id = o.buyer_id
    WHERE o.${ownerColumn} = ? ORDER BY o.created_at DESC, o.id DESC LIMIT ? OFFSET ?`).bind(ownerId, limit, offset).all();
  const orders = [];
  for (const order of result.results) {
    const items = await db.prepare('SELECT product_name, unit_label, unit_price_paise, quantity, line_total_paise FROM order_items WHERE order_id = ?').bind(order.id).all();
    const {
      address_name_encrypted: encryptedName,
      address_phone_encrypted: encryptedPhone,
      address_line_encrypted: encryptedLine,
      address_district_encrypted: encryptedDistrict,
      address_postal_code_encrypted: encryptedPostalCode,
      ...publicOrder
    } = order;
    orders.push({
      ...publicOrder,
      address_name: encryptedName ? await decryptPersonalData(env, encryptedName, 'order-name') : order.address_name,
      address_phone: encryptedPhone ? await decryptPersonalData(env, encryptedPhone, 'order-phone') : order.address_phone,
      address_line: encryptedLine ? await decryptPersonalData(env, encryptedLine, 'order-address') : order.address_line,
      address_district: encryptedDistrict ? await decryptPersonalData(env, encryptedDistrict, 'order-district') : order.address_district,
      address_postal_code: encryptedPostalCode ? await decryptPersonalData(env, encryptedPostalCode, 'order-postal-code') : order.address_postal_code,
      items: items.results,
    });
  }
  const nextOffset = offset + orders.length < summary.total_orders ? offset + orders.length : null;
  return json({ items: orders, total: summary.total_orders, summary, next_offset: nextOffset });
}

async function updateOrderStatus(request, db, auth, orderId) {
  const seller = await sellerForUser(db, auth.user.id);
  if (!seller || seller.status !== 'active') throw new HttpError(403, 'An approved seller account is required.');
  const body = await readJson(request);
  const transitions = { accepted: ['placed'], packed: ['accepted'], in_transit: ['packed'], delivered: ['shipped'] };
  if (!Object.hasOwn(transitions, body.status)) throw new HttpError(422, 'That order status is unavailable.');
  const buyer = await db.prepare('SELECT buyer_id, order_number FROM orders WHERE id = ? AND seller_id = ?')
    .bind(orderId, seller.id).first();
  if (!buyer) throw new HttpError(404, 'Order was not found.');
  const storedStatus = body.status === 'in_transit' ? 'shipped' : body.status;
  const now = new Date().toISOString();
  const notification = body.status === 'accepted'
    ? ['order_accepted', 'Order accepted', `The seller accepted order ${buyer.order_number}.`]
    : body.status === 'in_transit'
      ? ['order_in_transit', 'Order is in transit', `Order ${buyer.order_number} is on its way.`]
      : body.status === 'delivered'
        ? ['order_delivered', 'Order delivered', `Order ${buyer.order_number} was marked delivered.`]
        : ['order_packed', 'Order packed', `Order ${buyer.order_number} has been packed.`];
  const results = await db.batch([
    db.prepare(`UPDATE orders SET status = ?, updated_at = ?
      WHERE id = ? AND seller_id = ? AND status = ?`)
      .bind(storedStatus, now, orderId, seller.id, transitions[body.status][0]),
    db.prepare(`INSERT INTO order_status_events (id, order_id, actor_user_id, status, created_at)
      SELECT ?, ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM orders WHERE id = ? AND seller_id = ? AND status = ? AND updated_at = ?)`)
      .bind(uuid(), orderId, auth.user.id, body.status, now, orderId, seller.id, storedStatus, now),
    db.prepare(`INSERT INTO user_notifications (id, user_id, notification_type, title, body, related_order_id)
      SELECT ?, ?, ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM orders WHERE id = ? AND seller_id = ? AND status = ? AND updated_at = ?)`)
      .bind(uuid(), buyer.buyer_id, notification[0], notification[1], notification[2], orderId, orderId, seller.id, storedStatus, now),
  ]);
  if (!results[0].meta.changes) throw new HttpError(409, 'The order could not be updated. Check its current status.');
  return json({ id: orderId, status: body.status });
}

async function cancelOrder(db, auth, orderId) {
  const order = await db.prepare('SELECT seller_id, order_number FROM orders WHERE id = ? AND buyer_id = ?')
    .bind(orderId, auth.user.id).first();
  if (!order) throw new HttpError(404, 'Order was not found.');
  const members = await db.prepare(`SELECT user_id FROM seller_members WHERE seller_id = ? AND status = 'active'`)
    .bind(order.seller_id).all();
  const now = new Date().toISOString();
  const statements = [
    db.prepare(`UPDATE orders SET status = 'cancelled', updated_at = ?
      WHERE id = ? AND buyer_id = ? AND status = 'placed' AND payment_status = 'pending'`)
      .bind(now, orderId, auth.user.id),
    db.prepare(`INSERT INTO order_status_events (id, order_id, actor_user_id, status, created_at)
      SELECT ?, ?, ?, 'cancelled', ? WHERE EXISTS (SELECT 1 FROM orders WHERE id = ? AND status = 'cancelled' AND updated_at = ?)`)
      .bind(uuid(), orderId, auth.user.id, now, orderId, now),
    ...members.results.map((member) => notificationStatement(db, member.user_id, 'order_cancelled', 'Order cancelled', `Order ${order.order_number} was cancelled by the shopper.`, orderId, now)),
  ];
  const results = await db.batch(statements);
  if (!results[0].meta.changes) throw new HttpError(409, 'This order can no longer be cancelled online. Contact the seller for help.');
  return json({ id: orderId, status: 'cancelled' });
}

async function declineSellerOrder(db, auth, orderId) {
  const seller = await sellerForUser(db, auth.user.id);
  if (!seller || seller.status !== 'active') throw new HttpError(403, 'An approved seller account is required.');
  const order = await db.prepare('SELECT buyer_id, order_number FROM orders WHERE id = ? AND seller_id = ?')
    .bind(orderId, seller.id).first();
  if (!order) throw new HttpError(404, 'Order was not found.');
  const now = new Date().toISOString();
  const results = await db.batch([
    db.prepare(`UPDATE orders SET status = 'cancelled', updated_at = ?
      WHERE id = ? AND seller_id = ? AND status = 'placed' AND payment_status = 'pending'`)
      .bind(now, orderId, seller.id),
    db.prepare(`INSERT INTO order_status_events (id, order_id, actor_user_id, status, created_at)
      SELECT ?, ?, ?, 'rejected', ? WHERE EXISTS (SELECT 1 FROM orders WHERE id = ? AND seller_id = ? AND status = 'cancelled' AND updated_at = ?)`)
      .bind(uuid(), orderId, auth.user.id, now, orderId, seller.id, now),
    db.prepare(`INSERT INTO user_notifications (id, user_id, notification_type, title, body, related_order_id)
      SELECT ?, ?, 'order_rejected', 'Order declined', ?, ?
      WHERE EXISTS (SELECT 1 FROM orders WHERE id = ? AND seller_id = ? AND status = 'cancelled' AND updated_at = ?)`)
      .bind(uuid(), order.buyer_id, `The seller declined order ${order.order_number}.`, orderId, orderId, seller.id, now),
  ]);
  if (!results[0].meta.changes) throw new HttpError(409, 'This order can no longer be declined.');
  return json({ id: orderId, status: 'rejected' });
}

async function listNotifications(db, userId) {
  const result = await db.prepare(`SELECT id, notification_type, title, body, related_order_id, created_at, read_at
    FROM user_notifications WHERE user_id = ?
      AND (campaign_id IS NULL OR EXISTS (
        SELECT 1 FROM admin_notification_campaigns c
        WHERE c.id = user_notifications.campaign_id AND c.disabled_at IS NULL
          AND (c.expires_at IS NULL OR c.expires_at > strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
      ))
    ORDER BY created_at DESC LIMIT 100`).bind(userId).all();
  const unread = await db.prepare(`SELECT COUNT(*) AS unread_count FROM user_notifications WHERE user_id = ?
    AND read_at IS NULL AND (campaign_id IS NULL OR EXISTS (
      SELECT 1 FROM admin_notification_campaigns c
      WHERE c.id = user_notifications.campaign_id AND c.disabled_at IS NULL
        AND (c.expires_at IS NULL OR c.expires_at > strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    ))`)
    .bind(userId).first();
  return json({ items: result.results, unread_count: Number(unread?.unread_count || 0) });
}

async function markNotificationRead(db, userId, notificationId = null) {
  const now = new Date().toISOString();
  if (notificationId) {
    const result = await db.prepare(`UPDATE user_notifications SET read_at = ?
      WHERE id = ? AND user_id = ? AND read_at IS NULL`).bind(now, notificationId, userId).run();
    if (!result.meta.changes) {
      const exists = await db.prepare('SELECT 1 FROM user_notifications WHERE id = ? AND user_id = ?')
        .bind(notificationId, userId).first();
      if (!exists) throw new HttpError(404, 'Notification was not found.');
    }
  } else {
    await db.prepare('UPDATE user_notifications SET read_at = ? WHERE user_id = ? AND read_at IS NULL')
      .bind(now, userId).run();
  }
  return json({ updated: true });
}

async function sendAdminAnnouncement(request, db, auth) {
  if (!(await isAdministrator(db, auth.user))) throw new HttpError(403, 'Administrator access is required.');
  const body = await readJson(request);
  const title = String(body.title || '').trim();
  const message = String(body.body || '').trim();
  const audience = String(body.audience || '');
  if (!['shoppers', 'sellers', 'all'].includes(audience)) throw new HttpError(422, 'Choose a valid announcement audience.');
  if (title.length < 3 || title.length > 120 || message.length < 3 || message.length > 500) {
    throw new HttpError(422, 'Use a title from 3 to 120 characters and a message from 3 to 500 characters.');
  }
  const expiresIn = body.expires_in || '7d';
  if (!['1d', '7d', '30d', 'forever'].includes(expiresIn)) {
    throw new HttpError(422, 'Choose a valid announcement expiry.');
  }
  const audienceSql = audience === 'shoppers'
    ? "account_type = 'buyer'"
    : audience === 'sellers'
      ? "account_type = 'seller'"
      : '1 = 1';
  const count = await db.prepare(`SELECT COUNT(*) AS recipient_count FROM users WHERE status = 'active' AND ${audienceSql}`).first();
  const now = new Date().toISOString();
  const expiresAt = expiresIn === 'forever'
    ? null
    : new Date(Date.now() + Number(expiresIn.slice(0, -1)) * (expiresIn.endsWith('d') ? 86_400_000 : 3_600_000)).toISOString();
  const campaignId = uuid();
  const results = await db.batch([
    db.prepare(`INSERT INTO admin_notification_campaigns
      (id, actor_user_id, audience, title, body, recipient_count, created_at, expires_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
      .bind(campaignId, auth.user.id, audience, title, message, Number(count?.recipient_count || 0), now, expiresAt),
    db.prepare(`INSERT INTO user_notifications (id, user_id, notification_type, title, body, campaign_id)
      SELECT lower(hex(randomblob(16))), id, 'admin_announcement', ?, ?, ?
      FROM users WHERE status = 'active' AND ${audienceSql}`)
      .bind(title, message, campaignId),
    db.prepare(`INSERT INTO admin_notification_audit
      (id, actor_user_id, audience, recipient_count, title, created_at) VALUES (?, ?, ?, ?, ?, ?)`)
      .bind(uuid(), auth.user.id, audience, Number(count?.recipient_count || 0), title, now),
  ]);
  return json({
    sent: true,
    id: campaignId,
    recipient_count: Number(results[1].meta.changes || 0),
    expires_at: expiresAt,
  }, 201);
}

async function listAdminAnnouncements(db, user) {
  if (!(await isAdministrator(db, user))) throw new HttpError(403, 'Administrator access is required.');
  const result = await db.prepare(`SELECT c.id, c.audience, c.title, c.body, c.recipient_count,
      c.created_at, c.expires_at, c.disabled_at,
      COUNT(n.id) AS delivered_count,
      SUM(CASE WHEN n.read_at IS NOT NULL THEN 1 ELSE 0 END) AS read_count,
      CASE WHEN c.disabled_at IS NOT NULL THEN 'disabled'
        WHEN c.expires_at IS NOT NULL AND c.expires_at <= strftime('%Y-%m-%dT%H:%M:%fZ', 'now') THEN 'expired'
        ELSE 'active' END AS status
    FROM admin_notification_campaigns c
    LEFT JOIN user_notifications n ON n.campaign_id = c.id
    GROUP BY c.id
    ORDER BY c.created_at DESC LIMIT 50`).all();
  return json({ items: result.results });
}

async function disableAdminAnnouncement(db, user, campaignId) {
  if (!(await isAdministrator(db, user))) throw new HttpError(403, 'Administrator access is required.');
  const now = new Date().toISOString();
  const result = await db.prepare(`UPDATE admin_notification_campaigns
    SET disabled_at = ?, disabled_by_user_id = ?
    WHERE id = ? AND disabled_at IS NULL`).bind(now, user.id, campaignId).run();
  if (!result.meta.changes) {
    const existing = await db.prepare('SELECT id FROM admin_notification_campaigns WHERE id = ?').bind(campaignId).first();
    if (!existing) throw new HttpError(404, 'Announcement was not found.');
  }
  return json({ disabled: true });
}

async function deliveryApplicationForUser(db, userId) {
  const application = await db.prepare(`SELECT id, application_type, district_code, transport_mode,
      availability, experience, applicant_note, status, review_note, reviewed_at, created_at
    FROM delivery_applications WHERE user_id = ? ORDER BY created_at DESC LIMIT 1`).bind(userId).first();
  return json({ application: application || null });
}

async function submitDeliveryApplication(request, env, auth) {
  if (await isAdministrator(env.DB, auth.user)) throw new HttpError(403, 'Administrator accounts cannot apply for delivery work.');
  await rateLimit(env.DB, request, 'delivery-application', 5, 86400, auth.user.id);
  const body = await readJson(request);
  const applicationType = String(body.application_type || '');
  const districtCode = String(body.district_code || '').trim().toUpperCase();
  const transportMode = String(body.transport_mode || '');
  const availability = String(body.availability || '').trim();
  const experience = String(body.experience || '').trim();
  const applicantNote = String(body.applicant_note || '').trim();
  if (!['rider', 'packaging'].includes(applicationType)) throw new HttpError(422, 'Choose a valid delivery role.');
  if (!['walking', 'bicycle', 'motorcycle', 'other'].includes(transportMode)) throw new HttpError(422, 'Choose a valid transport option.');
  if (availability.length < 3 || availability.length > 160) throw new HttpError(422, 'Describe your availability in 3 to 160 characters.');
  if (experience.length > 1000 || applicantNote.length > 1000) throw new HttpError(422, 'Application details are too long.');
  const district = await env.DB.prepare('SELECT code FROM districts WHERE code = ? AND is_active = 1').bind(districtCode).first();
  if (!district) throw new HttpError(422, 'Choose an active Tamil Nadu district.');
  const contactPhone = await encryptPhoneNumber(env, normalizeIndianPhone(body.contact_phone));
  const applicationId = uuid();
  const results = await env.DB.batch([
    env.DB.prepare(`INSERT INTO delivery_applications
      (id, user_id, application_type, contact_phone_encrypted, district_code, transport_mode, availability, experience, applicant_note)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(user_id) WHERE status = 'submitted' DO NOTHING`)
      .bind(applicationId, auth.user.id, applicationType, contactPhone, districtCode, transportMode, availability, experience, applicantNote),
    env.DB.prepare(`INSERT INTO user_notifications (id, user_id, notification_type, title, body)
      SELECT lower(hex(randomblob(16))), u.id, 'delivery_application_received',
        'Delivery application received', 'Your application is awaiting review. We will notify you when it has been reviewed.'
      FROM users u WHERE (u.account_type = 'admin' OR EXISTS (
        SELECT 1 FROM user_roles ur WHERE ur.user_id = u.id
          AND ur.role_code IN ('admin', 'superadmin') AND ur.revoked_at IS NULL
      )) AND EXISTS (SELECT 1 FROM delivery_applications WHERE id = ?)`)
      .bind(applicationId),
  ]);
  if (!results[0].meta.changes) throw new HttpError(409, 'You already have a delivery application awaiting review.');
  return json({ submitted: true, application_id: applicationId }, 201);
}

async function listAdminDeliveryApplications(db, env, user) {
  if (!(await isAdministrator(db, user))) throw new HttpError(403, 'Administrator access is required.');
  const result = await db.prepare(`SELECT da.id, da.user_id, da.application_type, da.contact_phone_encrypted,
      da.district_code, d.name_en AS district_name, da.transport_mode, da.availability, da.experience,
      da.applicant_note, da.status, da.review_note, da.reviewed_at, da.created_at,
      u.display_name, u.email, u.email_encrypted
    FROM delivery_applications da
    JOIN users u ON u.id = da.user_id
    JOIN districts d ON d.code = da.district_code
    ORDER BY CASE da.status WHEN 'submitted' THEN 0 ELSE 1 END, da.created_at DESC
    LIMIT 100`).all();
  const applications = await Promise.all(result.results.map(async (application) => {
    const applicant = await decryptUserEmail(env, { email: application.email, email_encrypted: application.email_encrypted });
    return {
      ...application,
      applicant_email: applicant.email,
      contact_phone: await decryptPhoneNumber(env, application.contact_phone_encrypted),
      contact_phone_encrypted: undefined,
      email: undefined,
      email_encrypted: undefined,
    };
  }));
  return json({ items: applications });
}

async function reviewDeliveryApplication(request, db, user, applicationId, decision) {
  if (!(await isAdministrator(db, user))) throw new HttpError(403, 'Administrator access is required.');
  const body = await readJson(request);
  const approved = decision === 'approve';
  const reviewNote = String(body.reason || '').trim();
  if (!approved && (reviewNote.length < 8 || reviewNote.length > 450)) {
    throw new HttpError(422, 'Add a clear dismissal reason between 8 and 450 characters.');
  }
  if (approved && reviewNote.length > 500) throw new HttpError(422, 'Review feedback cannot exceed 500 characters.');
  const status = approved ? 'approved' : 'dismissed';
  const title = approved ? 'Delivery application approved' : 'Delivery application update';
  const message = approved
    ? reviewNote || 'Your delivery application has been approved. Our team will contact you with next steps.'
    : `Your delivery application was not approved: ${reviewNote}`;
  const results = await db.batch([
    db.prepare(`UPDATE delivery_applications SET status = ?, review_note = ?, reviewed_by_user_id = ?,
        reviewed_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
      WHERE id = ? AND status = 'submitted'`)
      .bind(status, reviewNote || null, user.id, applicationId),
    db.prepare(`INSERT INTO user_notifications (id, user_id, notification_type, title, body)
      SELECT lower(hex(randomblob(16))), user_id, ?, ?, ?
      FROM delivery_applications WHERE id = ? AND status = ? AND reviewed_by_user_id = ?`)
      .bind(`delivery_application_${status}`, title, message, applicationId, status, user.id),
  ]);
  if (!results[0].meta.changes) {
    const exists = await db.prepare('SELECT id FROM delivery_applications WHERE id = ?').bind(applicationId).first();
    if (!exists) throw new HttpError(404, 'Delivery application was not found.');
    throw new HttpError(409, 'This delivery application has already been reviewed.');
  }
  return json({ id: applicationId, status });
}

async function orderPersonalDataBackfill(env, auth) {
  if (!auth.user.is_superadmin) throw new HttpError(403, 'Superadmin access is required.');
  return migratePersonalData(env);
}

async function cloudResourceUsage(request, env, auth) {
  if (!auth.user.is_superadmin) throw new HttpError(403, 'Superadmin access is required.');
  const accountId = String(env.CLOUDFLARE_ACCOUNT_ID || '');
  const databaseId = String(env.CLOUDFLARE_D1_DATABASE_ID || '');
  if (!env.CLOUDFLARE_API_TOKEN || !/^[0-9a-f]{32}$/i.test(accountId) ||
      !/^[0-9a-f-]{36}$/i.test(databaseId) || !env.PRODUCT_MEDIA) {
    throw new HttpError(503, 'Cloud resource reporting is not configured. Set the read-only Cloudflare API credentials and media binding.');
  }
  await rateLimit(env.DB, request, 'cloud-resource-usage', 5, 60, auth.user.id);
  const endpoint = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/d1/database/${encodeURIComponent(databaseId)}?fields=name%2Cnum_tables%2Cfile_size`;
  let response;
  try {
    response = await fetch(endpoint, { headers: { authorization: `Bearer ${env.CLOUDFLARE_API_TOKEN}` } });
  } catch (error) {
    console.error('Cloudflare D1 usage request failed', error);
    throw new HttpError(502, 'Cloudflare database usage could not be reached.');
  }
  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new HttpError(502, 'Cloudflare returned an invalid database usage response.');
  }
  if (!response.ok || payload.success !== true || !payload.result) {
    console.error('Cloudflare D1 usage request was rejected', { status: response.status, errors: payload.errors });
    throw new HttpError(502, 'Cloudflare database usage is unavailable. Check the read-only token permissions and configured database ID.');
  }
  let objectCount = 0;
  let storedBytes = 0;
  let cursor;
  let pageCount = 0;
  try {
    do {
      const page = await env.PRODUCT_MEDIA.list({ limit: 1000, ...(cursor ? { cursor } : {}) });
      for (const object of page.objects) {
        objectCount += 1;
        storedBytes += Number(object.size || 0);
      }
      pageCount += 1;
      if (pageCount >= 50 && page.truncated) {
        throw new HttpError(503, 'The media bucket is too large to scan safely from the application. Use Cloudflare bucket analytics.');
      }
      if (page.truncated && (!page.cursor || page.cursor === cursor)) {
        throw new HttpError(502, 'Cloudflare media listing did not provide a valid continuation cursor.');
      }
      cursor = page.truncated ? page.cursor : undefined;
    } while (cursor);
  } catch (error) {
    if (error instanceof HttpError) throw error;
    console.error('Cloudflare R2 usage scan failed', error);
    throw new HttpError(502, 'Cloudflare media usage could not be read.');
  }
  return json({
    measured_at: new Date().toISOString(),
    d1: {
      database_name: payload.result.name,
      table_count: Number(payload.result.num_tables || 0),
      file_size_bytes: Number(payload.result.file_size || 0),
    },
    r2: { object_count: objectCount, stored_bytes: storedBytes },
    note: 'D1 size comes from Cloudflare API. R2 size is the sum of listed object sizes. These readings can lag or differ from billing meters.',
  });
}

function validBase64Url(value, min, max) {
  return typeof value === 'string' && value.length >= min && value.length <= max && /^[A-Za-z0-9_-]+$/.test(value);
}

async function getChatKey(db, userId) {
  const key = await db.prepare('SELECT public_key_jwk, private_key_backup, backup_salt, backup_iv, kdf_iterations, key_version FROM user_chat_keys WHERE user_id = ?')
    .bind(userId).first();
  return json({ key: key || null });
}

async function saveChatKey(request, db, auth) {
  const body = await readJson(request);
  if (typeof body.public_key_jwk !== 'string' || body.public_key_jwk.length > 2048) {
    throw new HttpError(422, 'A valid public chat key is required.');
  }
  let publicKey;
  try { publicKey = JSON.parse(body.public_key_jwk); } catch { throw new HttpError(422, 'The public chat key is invalid.'); }
  if (publicKey.kty !== 'EC' || publicKey.crv !== 'P-256' || typeof publicKey.x !== 'string' || typeof publicKey.y !== 'string' || publicKey.d !== undefined) {
    throw new HttpError(422, 'Only a public P-256 chat key can be registered.');
  }
  if (!validBase64Url(body.private_key_backup, 100, 8192) || !validBase64Url(body.backup_salt, 22, 22) || !validBase64Url(body.backup_iv, 16, 16) || body.kdf_iterations !== 600000 || body.key_version !== 1) {
    throw new HttpError(422, 'The encrypted chat-key backup is invalid.');
  }
  const existing = await db.prepare('SELECT public_key_jwk FROM user_chat_keys WHERE user_id = ?').bind(auth.user.id).first();
  if (existing && existing.public_key_jwk !== body.public_key_jwk) {
    throw new HttpError(409, 'A chat key already exists. Key rotation is not enabled yet.');
  }
  const result = await db.prepare(`INSERT INTO user_chat_keys (user_id, public_key_jwk, private_key_backup, backup_salt, backup_iv, kdf_iterations, key_version)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(user_id) DO UPDATE SET private_key_backup = excluded.private_key_backup,
      backup_salt = excluded.backup_salt, backup_iv = excluded.backup_iv,
      updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
    WHERE user_chat_keys.public_key_jwk = excluded.public_key_jwk`)
    .bind(auth.user.id, body.public_key_jwk, body.private_key_backup, body.backup_salt, body.backup_iv, body.kdf_iterations, body.key_version).run();
  if (!result.meta.changes) throw new HttpError(409, 'A chat key already exists. Key rotation is not enabled yet.');
  return json({ saved: true });
}

async function createConversation(request, db, auth) {
  if (!['buyer', 'seller'].includes(auth.user.account_type) || auth.user.is_admin || auth.user.is_superadmin) {
    throw new HttpError(403, 'Messaging is available to shoppers and sellers only.');
  }
  const body = await readJson(request);
  if (typeof body.seller_id !== 'string' || !/^[0-9a-f-]{36}$/i.test(body.seller_id)) {
    throw new HttpError(422, 'A valid seller is required.');
  }
  const seller = await db.prepare(`SELECT s.id, s.display_name, s.contact_enabled, sm.user_id AS owner_id
    FROM sellers s JOIN seller_members sm ON sm.seller_id = s.id AND sm.role = 'owner' AND sm.status = 'active'
    WHERE s.id = ? AND s.status = 'active'`).bind(body.seller_id).first();
  if (!seller) throw new HttpError(404, 'Approved seller was not found.');
  if (seller.owner_id === auth.user.id) throw new HttpError(422, 'You cannot start a chat with your own shop.');
  if (!seller.contact_enabled) throw new HttpError(403, 'This seller has not enabled shopper messages.');
  const id = uuid();
  await db.prepare('INSERT OR IGNORE INTO conversations (id, buyer_id, seller_id) VALUES (?, ?, ?)')
    .bind(id, auth.user.id, seller.id).run();
  const conversation = await db.prepare('SELECT id FROM conversations WHERE buyer_id = ? AND seller_id = ?')
    .bind(auth.user.id, seller.id).first();
  return json({ id: conversation.id, seller_id: seller.id, peer_user_id: seller.owner_id, peer_name: seller.display_name });
}

async function listConversations(db, auth) {
  const result = await db.prepare(`SELECT c.id, c.seller_id, c.buyer_id, c.updated_at,
      CASE WHEN c.buyer_id = ? THEN owner.id ELSE buyer.id END AS peer_user_id,
      CASE WHEN c.buyer_id = ? THEN owner.display_name ELSE buyer.display_name END AS peer_name
    FROM conversations c
    JOIN sellers s ON s.id = c.seller_id AND s.status = 'active'
    JOIN seller_members sm ON sm.seller_id = s.id AND sm.role = 'owner' AND sm.status = 'active'
    JOIN users owner ON owner.id = sm.user_id AND owner.status = 'active'
    JOIN users buyer ON buyer.id = c.buyer_id AND buyer.status = 'active'
    WHERE c.buyer_id = ? OR sm.user_id = ?
    ORDER BY c.updated_at DESC LIMIT 100`)
    .bind(auth.user.id, auth.user.id, auth.user.id, auth.user.id).all();
  return json({ items: result.results });
}

async function chatConversationForUser(db, conversationId, userId) {
  return db.prepare(`SELECT c.id, c.buyer_id, c.seller_id, s.contact_enabled,
      owner.id AS seller_owner_id, buyer.display_name AS buyer_name,
      CASE WHEN c.buyer_id = ? THEN 1 ELSE 0 END AS is_buyer
    FROM conversations c JOIN sellers s ON s.id = c.seller_id
    JOIN seller_members sm ON sm.seller_id = s.id AND sm.role = 'owner' AND sm.status = 'active'
    JOIN users owner ON owner.id = sm.user_id AND owner.status = 'active'
    JOIN users buyer ON buyer.id = c.buyer_id AND buyer.status = 'active'
    WHERE c.id = ? AND ((c.buyer_id = ?) OR EXISTS (
      SELECT 1 FROM seller_members sm WHERE sm.seller_id = c.seller_id AND sm.user_id = ?
        AND sm.status = 'active' AND sm.role = 'owner'
    )) AND s.status = 'active'`)
    .bind(userId, conversationId, userId, userId).first();
}

async function getConversationMessages(db, auth, conversationId) {
  const conversation = await chatConversationForUser(db, conversationId, auth.user.id);
  if (!conversation) throw new HttpError(404, 'Conversation was not found.');
  const result = await db.prepare(`SELECT m.id, m.sender_id, m.message_text, m.created_at,
      CASE WHEN m.message_text IS NULL THEN 1 ELSE 0 END AS legacy_encrypted
    FROM chat_messages m
    WHERE m.conversation_id = ? ORDER BY m.created_at, m.id LIMIT 200`)
    .bind(conversationId).all();
  return json({ items: result.results });
}

async function sendConversationMessage(request, db, auth, conversationId) {
  if (!['buyer', 'seller'].includes(auth.user.account_type) || auth.user.is_admin || auth.user.is_superadmin) {
    throw new HttpError(403, 'Messaging is available to shoppers and sellers only.');
  }
  const conversation = await chatConversationForUser(db, conversationId, auth.user.id);
  if (!conversation) throw new HttpError(404, 'Conversation was not found.');
  if (!conversation.contact_enabled) throw new HttpError(403, 'This seller has disabled shopper messages.');
  const body = await readJson(request);
  if (typeof body.message_text !== 'string' || !body.message_text.trim() || body.message_text.length > 2000) {
    throw new HttpError(422, 'Message must contain 1 to 2000 characters.');
  }
  const id = uuid();
  const recipientId = conversation.is_buyer ? conversation.seller_owner_id : conversation.buyer_id;
  const senderName = String(auth.user.display_name || 'A marketplace member').slice(0, 120);
  await db.batch([
    db.prepare('INSERT INTO chat_messages (id, conversation_id, sender_id, message_text) VALUES (?, ?, ?, ?)')
      .bind(id, conversationId, auth.user.id, body.message_text.trim()),
    db.prepare("UPDATE conversations SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?")
      .bind(conversationId),
    notificationStatement(db, recipientId, 'new_message', 'New message', `${senderName} sent you a message.`),
  ]);
  return json({ id, sender_id: auth.user.id }, 201);
}

async function communityFeed(db, auth, url) {
  const viewerId = auth?.user?.id || '';
  const followedSellersOnly = url.searchParams.get('following') === 'true';
  const shoppableOnly = url.searchParams.get('product_only') === 'true';
  const innovateOnly = url.searchParams.get('innovate_only') === 'true';
  if (followedSellersOnly && !viewerId) throw new HttpError(401, 'Sign in to see updates from sellers you follow.');
  const sort = url.searchParams.get('sort') === 'featured' ? 'featured' : 'latest';
  const district = url.searchParams.get('district');
  let districtName = null;
  if (district && district !== 'all') {
    districtName = district.trim().slice(0, 80);
    const exists = await db.prepare('SELECT 1 FROM districts WHERE name_en = ? COLLATE NOCASE AND is_active = 1').bind(districtName).first();
    if (!exists) throw new HttpError(422, 'Choose a valid district.');
  }
  const limitValue = Number(url.searchParams.get('limit') || 30);
  const limit = Number.isSafeInteger(limitValue) ? Math.max(1, Math.min(limitValue, 50)) : 30;
  const queryLimit = sort === 'featured' ? Math.min(50, limit * 5) : limit;
  const results = await db.prepare(`SELECT p.id, p.post_type, p.body, product.id AS product_id, p.created_at,
      u.id AS author_id, u.username AS author_username, u.display_name AS author_name,
      CASE WHEN u.account_type = 'buyer'
                AND NOT EXISTS (SELECT 1 FROM seller_members sm WHERE sm.user_id = u.id AND sm.role = 'owner' AND sm.status = 'active')
                AND NOT EXISTS (SELECT 1 FROM user_roles ur WHERE ur.user_id = u.id AND ur.role_code IN ('admin', 'superadmin') AND ur.revoked_at IS NULL)
              THEN u.innovate_score ELSE NULL END AS author_innovate_score,
      u.account_type AS author_account_type,
      (SELECT 3 * (SELECT COUNT(*) FROM products p WHERE p.seller_id = s.id AND p.status = 'active'
          AND p.created_at >= strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-30 days')) +
        (SELECT COUNT(*) FROM product_likes l JOIN products p ON p.id = l.product_id
          WHERE p.seller_id = s.id AND p.status = 'active'
            AND l.created_at >= strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-30 days'))
       FROM seller_members sm JOIN sellers s ON s.id = sm.seller_id
       WHERE sm.user_id = u.id AND sm.role = 'owner' AND sm.status = 'active'
       ORDER BY s.created_at LIMIT 1) AS author_seller_score,
      (SELECT COUNT(*) FROM community_user_follows f WHERE f.followed_user_id = u.id) AS author_follower_count,
      CASE WHEN EXISTS (SELECT 1 FROM seller_members sm JOIN sellers s ON s.id = sm.seller_id
        WHERE sm.user_id = u.id AND sm.role = 'owner' AND sm.status = 'active') THEN 'seller'
        WHEN u.account_type = 'buyer'
          AND NOT EXISTS (SELECT 1 FROM user_roles ur WHERE ur.user_id = u.id AND ur.role_code IN ('admin', 'superadmin') AND ur.revoked_at IS NULL)
        THEN 'shopper' ELSE 'member' END AS author_role,
      p.attachment_media_id, p.attachment_video_id,
      reposter.username AS reposted_by_username, reposter.display_name AS reposted_by,
      d.name_en AS district, COALESCE(r.created_at, p.created_at) AS feed_created_at,
      product.name AS product_name, product.media_url AS product_media_url,
      (SELECT COUNT(*) FROM community_post_likes l WHERE l.post_id = p.id) AS like_count,
      (SELECT COUNT(*) FROM community_post_reposts r WHERE r.post_id = p.id) AS repost_count,
      EXISTS (SELECT 1 FROM community_post_likes l WHERE l.post_id = p.id AND l.user_id = ?) AS viewer_liked,
      EXISTS (SELECT 1 FROM community_post_reposts r WHERE r.post_id = p.id AND r.user_id = ?) AS viewer_reposted,
      ((2 * (SELECT COUNT(*) FROM community_post_likes l WHERE l.post_id = p.id
          AND l.created_at >= strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-30 days'))) +
        (3 * (SELECT COUNT(*) FROM community_post_reposts r WHERE r.post_id = p.id
          AND r.created_at >= strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-30 days'))) + 1) /
        (1 + MAX(0, julianday('now') - julianday(p.created_at))) AS featured_score
    FROM community_posts p
    JOIN users u ON u.id = p.author_user_id AND u.status = 'active'
    LEFT JOIN (
      SELECT post_id, user_id, created_at,
        ROW_NUMBER() OVER (PARTITION BY post_id ORDER BY created_at DESC, user_id) AS repost_rank
      FROM community_post_reposts
    ) r ON r.post_id = p.id AND r.repost_rank = 1
    LEFT JOIN users reposter ON reposter.id = r.user_id AND reposter.status = 'active'
    LEFT JOIN districts d ON d.id = p.district_id
    LEFT JOIN products product ON product.id = p.product_id AND product.status = 'active'
      AND EXISTS (SELECT 1 FROM product_variants pv WHERE pv.product_id = product.id AND pv.is_active = 1 AND pv.available_quantity > 0)
    WHERE p.status = 'published'
      AND (? IS NULL OR d.name_en = ? COLLATE NOCASE)
      AND (? = 0 OR EXISTS (
        SELECT 1 FROM followed_sellers fs
        JOIN seller_members sm ON sm.seller_id = fs.seller_id
          AND sm.user_id = p.author_user_id AND sm.role = 'owner' AND sm.status = 'active'
        WHERE fs.user_id = ? AND p.author_user_id <> ?
      ))
      AND (? = 0 OR product.id IS NOT NULL)
      AND (NOT EXISTS (SELECT 1 FROM seller_members sm2 WHERE sm2.user_id = p.author_user_id AND sm2.role = 'owner' AND sm2.status = 'active') OR product.id IS NOT NULL)
      AND (? = 0 OR (
        u.account_type = 'buyer'
        AND NOT EXISTS (
          SELECT 1 FROM seller_members innovate_seller
          WHERE innovate_seller.user_id = p.author_user_id AND innovate_seller.role = 'owner' AND innovate_seller.status = 'active'
        )
        AND NOT EXISTS (
          SELECT 1 FROM user_roles innovate_admin
          WHERE innovate_admin.user_id = p.author_user_id AND innovate_admin.role_code IN ('admin', 'superadmin')
            AND innovate_admin.revoked_at IS NULL
        )
      ))
      AND NOT EXISTS (SELECT 1 FROM user_blocks b WHERE b.blocker_user_id = ? AND b.blocked_user_id = p.author_user_id)
      AND NOT EXISTS (SELECT 1 FROM user_blocks b WHERE b.blocker_user_id = p.author_user_id AND b.blocked_user_id = ?)
      AND (r.user_id IS NULL OR (
        NOT EXISTS (SELECT 1 FROM user_blocks b WHERE b.blocker_user_id = ? AND b.blocked_user_id = r.user_id)
        AND NOT EXISTS (SELECT 1 FROM user_blocks b WHERE b.blocker_user_id = r.user_id AND b.blocked_user_id = ?)
      ))
    ORDER BY CASE WHEN ? = 'featured' THEN featured_score END DESC,
      feed_created_at DESC, p.id DESC LIMIT ?`)
    .bind(viewerId, viewerId, districtName, districtName, followedSellersOnly ? 1 : 0, viewerId, viewerId,
      shoppableOnly ? 1 : 0, innovateOnly ? 1 : 0, viewerId, viewerId, viewerId, viewerId, sort, queryLimit).all();
  let items = results.results;
  if (sort === 'featured') {
    const authorCounts = new Map();
    items = items.filter((post) => {
      const count = authorCounts.get(post.author_id) || 0;
      if (count >= 2) return false;
      authorCounts.set(post.author_id, count + 1);
      return true;
    }).slice(0, limit);
  }
  items = await addCommunityPostPhotos(db, items);
  return json({ items: items.map((post) => ({
    ...post,
    attachment_media_url: post.attachment_media_id ? `/api/v1/community-media/${post.attachment_media_id}` : null,
    attachment_video_url: post.attachment_video_id ? `/api/v1/community-media/${post.attachment_video_id}` : null,
    viewer_liked: Boolean(post.viewer_liked),
    viewer_reposted: Boolean(post.viewer_reposted),
  })) });
}

async function createCommunityPost(request, db, auth) {
  const body = await readJson(request);
  const postType = ['idea', 'product_suggestion', 'update'].includes(body.post_type) ? body.post_type : null;
  const text = typeof body.body === 'string' ? body.body.trim() : '';
  if (!postType || text.length > 1200) {
    throw new HttpError(422, 'Choose a post type and enter up to 1,200 characters.');
  }
  const seller = await sellerForUser(db, auth.user.id);
  if (seller && seller.status !== 'active') {
    throw new HttpError(403, 'Seller posts can be published after your shop is approved.');
  }
  let productId = null;
  let taggedProduct = null;
  if (body.product_id != null && body.product_id !== '') {
    if (typeof body.product_id !== 'string' || !/^[0-9a-f-]{36}$/i.test(body.product_id)) throw new HttpError(422, 'Choose a valid product.');
    taggedProduct = await db.prepare(`SELECT p.id, p.seller_id FROM products p WHERE p.id = ? AND p.status = 'active'
      AND EXISTS (SELECT 1 FROM product_variants v WHERE v.product_id = p.id AND v.is_active = 1 AND v.available_quantity > 0)`)
      .bind(body.product_id).first();
    if (!taggedProduct) throw new HttpError(422, 'That product is not available to feature.');
    productId = taggedProduct.id;
  }
  if (seller && !productId) {
    throw new HttpError(422, 'Choose one of your active products to tag this seller post.');
  }
  if (seller && taggedProduct.seller_id !== seller.id) {
    throw new HttpError(422, 'Seller posts can only tag products from your own shop.');
  }
  let attachmentMediaId = null;
  let attachmentVideoId = null;
  const photoIds = body.photo_ids == null ? [] : body.photo_ids;
  if (!Array.isArray(photoIds) || photoIds.length > 5 ||
      photoIds.some((id) => typeof id !== 'string' || !/^[0-9a-f-]{36}$/i.test(id)) ||
      new Set(photoIds).size !== photoIds.length) {
    throw new HttpError(422, 'Choose up to 5 different photos for this post.');
  }
  if (photoIds.length && (body.attachment_media_id || body.attachment_video_id)) {
    throw new HttpError(422, 'Use the multi-photo attachment list or a single legacy attachment, not both.');
  }
  if (photoIds.length) {
    for (const photoId of photoIds) {
      const asset = await db.prepare(`SELECT id FROM community_media_assets WHERE id = ? AND owner_user_id = ?
        AND NOT EXISTS (SELECT 1 FROM community_posts WHERE attachment_media_id = ?)
        AND NOT EXISTS (SELECT 1 FROM community_post_media WHERE media_asset_id = ?)`)
        .bind(photoId, auth.user.id, photoId, photoId).first();
      if (!asset) throw new HttpError(422, 'One of the selected photos is unavailable or already attached to a post.');
    }
  }
  if (body.attachment_media_id != null && body.attachment_media_id !== '') {
    if (typeof body.attachment_media_id !== 'string' || !/^[0-9a-f-]{36}$/i.test(body.attachment_media_id)) throw new HttpError(422, 'The photo attachment is invalid.');
    const asset = await db.prepare(`SELECT id FROM community_media_assets WHERE id = ? AND owner_user_id = ?
      AND NOT EXISTS (SELECT 1 FROM community_posts WHERE attachment_media_id = ?)
      AND NOT EXISTS (SELECT 1 FROM community_post_media WHERE media_asset_id = ?)`)
      .bind(body.attachment_media_id, auth.user.id, body.attachment_media_id, body.attachment_media_id).first();
    if (!asset) throw new HttpError(422, 'That photo is unavailable or already attached to a post.');
    attachmentMediaId = asset.id;
  }
  if (body.attachment_video_id != null && body.attachment_video_id !== '') {
    if (attachmentMediaId) throw new HttpError(422, 'Attach either a photo or a video, not both.');
    if (typeof body.attachment_video_id !== 'string' || !/^[0-9a-f-]{36}$/i.test(body.attachment_video_id)) throw new HttpError(422, 'The video attachment is invalid.');
    const asset = await db.prepare(`SELECT id FROM community_video_assets WHERE id = ? AND owner_user_id = ?
      AND NOT EXISTS (SELECT 1 FROM community_posts WHERE attachment_video_id = ?)`)
      .bind(body.attachment_video_id, auth.user.id, body.attachment_video_id).first();
    if (!asset) throw new HttpError(422, 'That video is unavailable or already attached to a post.');
    attachmentVideoId = asset.id;
  }
  if (photoIds.length && attachmentVideoId) throw new HttpError(422, 'A post can contain multiple photos or one video, not both.');
  if (!text && !attachmentMediaId && !attachmentVideoId && !photoIds.length) throw new HttpError(422, 'Add a message, photo, or video before sharing.');
  await rateLimit(db, request, 'community-post-create', 5, 3600, auth.user.id);
  const id = uuid();
  const postInsert = db.prepare(`INSERT INTO community_posts
      (id, author_user_id, district_id, post_type, body, product_id, attachment_media_id, attachment_video_id)
      SELECT ?, u.id, u.shopping_district_id, ?, ?, ?, ?, ? FROM users u WHERE u.id = ? AND u.status = 'active'`)
    .bind(id, postType, text, productId, attachmentMediaId, attachmentVideoId, auth.user.id);
  const statements = [postInsert, ...photoIds.map((photoId, index) => db.prepare(
    'INSERT INTO community_post_media (id, post_id, media_asset_id, sort_order) VALUES (?, ?, ?, ?)',
  ).bind(uuid(), id, photoId, index))];
  await db.batch(statements);
  return json({ id, post_type: postType, body: text, product_id: productId,
    attachment_media_id: attachmentMediaId, attachment_video_id: attachmentVideoId, photo_ids: photoIds }, 201);
}

async function updateOwnCommunityPost(request, db, auth, postId) {
  const body = await readJson(request);
  if (typeof body.body !== 'string' || body.body.trim().length > 1200) {
    throw new HttpError(422, 'Post text must be 1,200 characters or fewer.');
  }
  const result = await db.prepare(`UPDATE community_posts SET body = ?, updated_at = ?
    WHERE id = ? AND author_user_id = ? AND status = 'published'`)
    .bind(body.body.trim(), new Date().toISOString(), postId, auth.user.id).run();
  if (!result.meta?.changes) throw new HttpError(404, 'Your published post was not found.');
  return json({ id: postId, body: body.body.trim() });
}

async function deleteOwnCommunityPost(env, auth, postId) {
  const post = await env.DB.prepare(`SELECT id, attachment_media_id, attachment_video_id
    FROM community_posts WHERE id = ? AND author_user_id = ?`)
    .bind(postId, auth.user.id).first();
  if (!post) throw new HttpError(404, 'Your post was not found.');
  const photos = await env.DB.prepare(`SELECT a.id, a.storage_key FROM community_post_media pm
    JOIN community_media_assets a ON a.id = pm.media_asset_id WHERE pm.post_id = ?`)
    .bind(postId).all();
  const legacyPhoto = post.attachment_media_id
    ? await env.DB.prepare('SELECT id, storage_key FROM community_media_assets WHERE id = ? AND owner_user_id = ?')
      .bind(post.attachment_media_id, auth.user.id).first() : null;
  const video = post.attachment_video_id
    ? await env.DB.prepare('SELECT id, storage_key FROM community_video_assets WHERE id = ? AND owner_user_id = ?')
      .bind(post.attachment_video_id, auth.user.id).first() : null;
  await env.DB.prepare('DELETE FROM community_posts WHERE id = ? AND author_user_id = ?')
    .bind(postId, auth.user.id).run();
  const assets = [...photos.results, ...(legacyPhoto ? [legacyPhoto] : []), ...(video ? [{ ...video, video: true }] : [])];
  for (const asset of assets) {
    const table = asset.video ? 'community_video_assets' : 'community_media_assets';
    const used = asset.video
      ? await env.DB.prepare('SELECT 1 FROM community_posts WHERE attachment_video_id = ? LIMIT 1').bind(asset.id).first()
      : await env.DB.prepare(`SELECT 1 FROM community_posts p WHERE p.attachment_media_id = ?
          UNION ALL SELECT 1 FROM community_post_media WHERE media_asset_id = ? LIMIT 1`)
        .bind(asset.id, asset.id).first();
    if (used) continue;
    await env.DB.prepare(`DELETE FROM ${table} WHERE id = ? AND owner_user_id = ?`)
      .bind(asset.id, auth.user.id).run();
    try { await env.PRODUCT_MEDIA?.delete(asset.storage_key); } catch (error) {
      console.error('Could not remove deleted community post media from R2', error);
      throw new HttpError(503, 'The post was deleted, but media cleanup is still pending.');
    }
  }
  return json({ deleted: true });
}

async function setCommunityInteraction(db, auth, postId, table, active) {
  const post = await db.prepare("SELECT id, author_user_id FROM community_posts WHERE id = ? AND status = 'published'").bind(postId).first();
  if (!post) throw new HttpError(404, 'Post was not found.');
  if (post.author_user_id === auth.user.id) throw new HttpError(422, 'You cannot interact with your own post.');
  const blocked = await db.prepare(`SELECT 1 FROM user_blocks
    WHERE (blocker_user_id = ? AND blocked_user_id = ?)
       OR (blocker_user_id = ? AND blocked_user_id = ?)`)
    .bind(auth.user.id, post.author_user_id, post.author_user_id, auth.user.id).first();
  if (blocked) throw new HttpError(404, 'Post was not found.');
  const interaction = table === 'community_post_likes' ? 'like' : 'repost';
  if (active) {
    const result = await db.prepare(`INSERT OR IGNORE INTO ${table} (post_id, user_id) VALUES (?, ?)`)
      .bind(postId, auth.user.id).run();
    return json({ active: true, changed: Boolean(result.meta.changes) });
  }
  const result = await db.prepare(`DELETE FROM ${table} WHERE post_id = ? AND user_id = ?`).bind(postId, auth.user.id).run();
  return json({ active: false, interaction, changed: Boolean(result.meta?.changes) });
}

async function setProductLike(db, auth, productId, active) {
  if (!auth.user.email_verified) throw new HttpError(403, 'Verify your account before liking products.');
  const product = await db.prepare(`SELECT p.id, sm.user_id AS owner_id FROM products p
      JOIN sellers s ON s.id = p.seller_id AND s.status = 'active'
      JOIN seller_members sm ON sm.seller_id = s.id AND sm.role = 'owner' AND sm.status = 'active'
      WHERE p.id = ? AND p.status = 'active'`).bind(productId).first();
  if (!product) throw new HttpError(404, 'Product was not found.');
  if (product.owner_id === auth.user.id) throw new HttpError(422, 'You cannot like your own product.');
  if (active) {
    const result = await db.prepare('INSERT OR IGNORE INTO product_likes (product_id, user_id) VALUES (?, ?)')
      .bind(productId, auth.user.id).run();
    return json({ liked: true, changed: Boolean(result.meta.changes) });
  }
  await db.prepare('DELETE FROM product_likes WHERE product_id = ? AND user_id = ?')
    .bind(productId, auth.user.id).run();
  return json({ liked: false });
}

async function reportCommunityPost(request, db, auth, postId) {
  const body = await readJson(request);
  const reasons = ['spam', 'harassment', 'misleading', 'unsafe', 'other'];
  if (!reasons.includes(body.reason)) throw new HttpError(422, 'Choose a valid report reason.');
  const details = typeof body.details === 'string' ? body.details.trim() : '';
  if (details.length > 500) throw new HttpError(422, 'Report details are too long.');
  const post = await db.prepare('SELECT id, author_user_id, status FROM community_posts WHERE id = ?').bind(postId).first();
  if (!post || post.status !== 'published') throw new HttpError(404, 'Post was not found.');
  if (post.author_user_id === auth.user.id) throw new HttpError(422, 'You cannot report your own post.');
  await rateLimit(db, request, 'community-post-report', 5, 3600, auth.user.id);
  const reportId = uuid();
  const now = new Date().toISOString();
  const results = await db.batch([
    db.prepare(`INSERT OR IGNORE INTO community_post_reports (id, post_id, reporter_user_id, reason, details)
      VALUES (?, ?, ?, ?, ?)`).bind(reportId, postId, auth.user.id, body.reason, details),
    db.prepare(`UPDATE community_posts SET status = 'hidden', updated_at = ?
      WHERE id = ? AND status = 'published' AND (
        SELECT COUNT(*) FROM community_post_reports WHERE post_id = ? AND status = 'open'
      ) > 10`).bind(now, postId, postId),
    db.prepare(`INSERT INTO user_notifications (id, user_id, notification_type, title, body)
      SELECT ?, u.id, CASE WHEN p.status = 'hidden' THEN 'community_post_auto_hidden' ELSE 'community_report_received' END,
        CASE WHEN p.status = 'hidden' THEN 'Community post hidden automatically' ELSE 'Community post reported' END,
        CASE WHEN p.status = 'hidden'
          THEN 'A post received more than 10 reports and was hidden. Review its reports in the admin workspace.'
          ELSE 'A community post has been reported. Review open reports in the admin workspace.' END
      FROM users u JOIN community_posts p ON p.id = ?
      WHERE u.status = 'active' AND (u.account_type = 'admin' OR EXISTS (
        SELECT 1 FROM user_roles ur WHERE ur.user_id = u.id
          AND ur.role_code IN ('admin', 'superadmin') AND ur.revoked_at IS NULL
      ))
        AND EXISTS (SELECT 1 FROM community_post_reports WHERE id = ? AND post_id = ? AND reporter_user_id = ?)`)
      .bind(uuid(), postId, reportId, postId, auth.user.id),
    db.prepare(`INSERT INTO user_notifications (id, user_id, notification_type, title, body)
      SELECT ?, ?, 'community_post_auto_hidden', 'Community post hidden for review',
        'Your post received more than 10 reports and was hidden automatically while it is reviewed.'
      WHERE EXISTS (SELECT 1 FROM community_posts WHERE id = ? AND author_user_id = ? AND status = 'hidden')
        AND (SELECT COUNT(*) FROM community_post_reports WHERE post_id = ? AND status = 'open') > 10`)
      .bind(uuid(), post.author_user_id, postId, post.author_user_id, postId),
  ]);
  if (!results[0].meta.changes) throw new HttpError(409, 'You have already reported this post.');
  return json({ reported: true, auto_hidden: Boolean(results[1].meta.changes) }, 201);
}

async function setUserBlock(db, auth, blockedUserId, active) {
  if (blockedUserId === auth.user.id) throw new HttpError(422, 'You cannot block your own account.');
  const user = await db.prepare("SELECT id FROM users WHERE id = ? AND status = 'active'").bind(blockedUserId).first();
  if (!user) throw new HttpError(404, 'User was not found.');
  if (active) {
    await db.prepare('INSERT OR IGNORE INTO user_blocks (blocker_user_id, blocked_user_id) VALUES (?, ?)')
      .bind(auth.user.id, blockedUserId).run();
  } else {
    await db.prepare('DELETE FROM user_blocks WHERE blocker_user_id = ? AND blocked_user_id = ?')
      .bind(auth.user.id, blockedUserId).run();
  }
  return json({ blocked: active });
}

async function listBlockedUsers(db, auth) {
  const result = await db.prepare(`SELECT u.id, u.display_name, b.created_at
    FROM user_blocks b JOIN users u ON u.id = b.blocked_user_id
    WHERE b.blocker_user_id = ? AND u.status = 'active'
    ORDER BY b.created_at DESC LIMIT 100`).bind(auth.user.id).all();
  return json({ items: result.results });
}

async function communityLeaderboards(db, url, auth) {
  const viewerId = auth?.user?.id || '';
  const district = url.searchParams.get('district');
  let districtName = null;
  if (district && district !== 'all') {
    districtName = district.trim().slice(0, 80);
    const exists = await db.prepare('SELECT 1 FROM districts WHERE name_en = ? COLLATE NOCASE AND is_active = 1').bind(districtName).first();
    if (!exists) throw new HttpError(422, 'Choose a valid district.');
  }
  const sellers = await db.prepare(`SELECT s.id, s.slug, s.display_name, d.name_en AS district,
      owner.id AS owner_user_id, owner.username AS owner_username, owner.display_name AS owner_name,
      (SELECT COUNT(*) FROM followed_sellers fs WHERE fs.seller_id = s.id) AS follower_count,
      EXISTS (SELECT 1 FROM followed_sellers fs WHERE fs.user_id = ? AND fs.seller_id = s.id) AS viewer_follows,
      3 * (SELECT COUNT(*) FROM products p WHERE p.seller_id = s.id AND p.status = 'active'
          AND p.created_at >= strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-30 days')) +
        (SELECT COUNT(*) FROM product_likes l JOIN products p ON p.id = l.product_id
          WHERE p.seller_id = s.id AND p.status = 'active'
            AND l.created_at >= strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-30 days')) AS seller_score,
      s.created_at
    FROM sellers s
    JOIN seller_members sm ON sm.seller_id = s.id AND sm.role = 'owner' AND sm.status = 'active'
    JOIN users owner ON owner.id = sm.user_id AND owner.status = 'active'
    LEFT JOIN districts d ON d.id = s.home_district_id
    WHERE s.status = 'active' AND (? IS NULL OR d.name_en = ? COLLATE NOCASE)
      AND NOT EXISTS (SELECT 1 FROM user_blocks b WHERE b.blocker_user_id = ? AND b.blocked_user_id = owner.id)
      AND NOT EXISTS (SELECT 1 FROM user_blocks b WHERE b.blocker_user_id = owner.id AND b.blocked_user_id = ?)
    ORDER BY seller_score DESC, follower_count DESC,
      (SELECT COUNT(*) FROM products p WHERE p.seller_id = s.id AND p.status = 'active') DESC,
      s.created_at DESC LIMIT 100`)
    .bind(viewerId, districtName, districtName, viewerId, viewerId).all();
  const innovators = await db.prepare(`  SELECT u.id, u.username, u.display_name, d.name_en AS district,
      u.account_type, u.innovate_score,
      (SELECT COUNT(*) FROM community_user_follows f WHERE f.followed_user_id = u.id) AS follower_count,
      COUNT(DISTINCT p.id) AS recent_posts,
      2 * (SELECT COUNT(*) FROM community_post_likes l
        JOIN community_posts own_post ON own_post.id = l.post_id
        WHERE own_post.author_user_id = u.id
          AND l.created_at >= strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-30 days'))
        + 2 * (SELECT COUNT(*) FROM community_post_reposts r
          WHERE r.user_id = u.id
            AND r.created_at >= strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-30 days'))
        + (SELECT COUNT(*) FROM community_post_reposts r
          JOIN community_posts own_post ON own_post.id = r.post_id
          WHERE own_post.author_user_id = u.id
            AND r.created_at >= strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-30 days')) AS monthly_score,
      EXISTS (SELECT 1 FROM community_user_follows f WHERE f.follower_user_id = ? AND f.followed_user_id = u.id) AS viewer_follows,
      u.created_at AS account_created_at
    FROM community_posts p JOIN users u ON u.id = p.author_user_id
    LEFT JOIN districts d ON d.id = p.district_id
    LEFT JOIN community_post_likes l ON l.post_id = p.id AND l.created_at >= strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-30 days')
    LEFT JOIN community_post_reposts r ON r.post_id = p.id AND r.created_at >= strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-30 days')
    WHERE p.status = 'published' AND u.status = 'active'
      AND p.created_at >= strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-30 days')
      AND u.account_type = 'buyer'
      AND NOT EXISTS (SELECT 1 FROM seller_members sm WHERE sm.user_id = u.id AND sm.role = 'owner' AND sm.status = 'active')
      AND NOT EXISTS (SELECT 1 FROM user_roles ur WHERE ur.user_id = u.id AND ur.role_code IN ('admin', 'superadmin') AND ur.revoked_at IS NULL)
      AND (? IS NULL OR d.name_en = ? COLLATE NOCASE)
      AND NOT EXISTS (SELECT 1 FROM user_blocks b WHERE b.blocker_user_id = ? AND b.blocked_user_id = u.id)
      AND NOT EXISTS (SELECT 1 FROM user_blocks b WHERE b.blocker_user_id = u.id AND b.blocked_user_id = ?)
    GROUP BY u.id ORDER BY monthly_score DESC, recent_posts DESC LIMIT 100`)
    .bind(viewerId, districtName, districtName, viewerId, viewerId).all();
  const risingSellers = sellers.results.filter((seller) => seller.seller_score > 0 &&
    seller.created_at >= new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString()).slice(0, 10);
  const risingInnovators = innovators.results.filter((innovator) => innovator.recent_posts > 0 &&
    innovator.account_created_at >= new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString()).slice(0, 10);
  return json({
    sellers: sellers.results.map((seller) => ({
      ...seller,
      viewer_follows: Boolean(seller.viewer_follows),
      seller_score: Number(seller.seller_score),
      monthly_score: Number(seller.seller_score),
    })),
    innovators: innovators.results.map((innovator) => ({
      ...innovator,
      viewer_follows: Boolean(innovator.viewer_follows),
      innovate_score: Number(innovator.innovate_score),
      follower_count: Number(innovator.follower_count),
      monthly_score: Number(innovator.monthly_score),
    })),
    shoppers: innovators.results
      .filter((innovator) => innovator.account_type === 'buyer')
      .map((innovator) => ({
        ...innovator,
        viewer_follows: Boolean(innovator.viewer_follows),
        innovate_score: Number(innovator.innovate_score),
        follower_count: Number(innovator.follower_count),
      })),
    rising_sellers: risingSellers,
    rising_innovators: risingInnovators,
    period_days: 30,
    district: districtName,
  });
}

async function featuredSellers(db, url, auth) {
  const viewerId = auth?.user?.id || '';
  const district = url.searchParams.get('district');
  let districtName = null;
  if (district && district !== 'all') {
    districtName = district.trim().slice(0, 80);
    const exists = await db.prepare('SELECT 1 FROM districts WHERE name_en = ? COLLATE NOCASE AND is_active = 1')
      .bind(districtName).first();
    if (!exists) throw new HttpError(422, 'Choose a valid district.');
  }
  const limitValue = Number(url.searchParams.get('limit') || 6);
  const limit = Number.isSafeInteger(limitValue) ? Math.max(1, Math.min(limitValue, 12)) : 6;
  const orderBy = url.searchParams.get('sort') === 'random'
    ? 'RANDOM()'
    : 'seller_score DESC, follower_count DESC, product_count DESC, s.created_at DESC';
  const result = await db.prepare(`SELECT s.id, s.slug, s.display_name, s.avatar_media_id,
      d.name_en AS district,
      (SELECT COUNT(*) FROM followed_sellers fs WHERE fs.seller_id = s.id) AS follower_count,
      EXISTS (SELECT 1 FROM followed_sellers fs WHERE fs.user_id = ? AND fs.seller_id = s.id) AS viewer_follows,
      (SELECT COUNT(*) FROM products p WHERE p.seller_id = s.id AND p.status = 'active'
        AND EXISTS (SELECT 1 FROM product_variants v WHERE v.product_id = p.id AND v.is_active = 1 AND v.available_quantity > 0)) AS product_count,
      3 * (SELECT COUNT(*) FROM products p WHERE p.seller_id = s.id AND p.status = 'active'
        AND p.created_at >= strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-30 days')) +
      (SELECT COUNT(*) FROM product_likes l JOIN products p ON p.id = l.product_id
        WHERE p.seller_id = s.id AND p.status = 'active'
          AND l.created_at >= strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-30 days')) AS seller_score,
      s.created_at
    FROM sellers s
    JOIN seller_members sm ON sm.seller_id = s.id AND sm.role = 'owner' AND sm.status = 'active'
    JOIN users owner ON owner.id = sm.user_id AND owner.status = 'active'
    LEFT JOIN districts d ON d.id = s.home_district_id
    WHERE s.status = 'active' AND (? IS NULL OR d.name_en = ? COLLATE NOCASE)
      AND EXISTS (SELECT 1 FROM products p WHERE p.seller_id = s.id AND p.status = 'active'
        AND EXISTS (SELECT 1 FROM product_variants v WHERE v.product_id = p.id AND v.is_active = 1 AND v.available_quantity > 0))
      AND NOT EXISTS (SELECT 1 FROM user_blocks b WHERE b.blocker_user_id = ? AND b.blocked_user_id = owner.id)
      AND NOT EXISTS (SELECT 1 FROM user_blocks b WHERE b.blocker_user_id = owner.id AND b.blocked_user_id = ?)
    ORDER BY ${orderBy}
    LIMIT ?`)
    .bind(viewerId, districtName, districtName, viewerId, viewerId, limit).all();
  return json({
    items: result.results.map((seller) => ({
      ...seller,
      avatar_url: seller.avatar_media_id ? `/api/v1/store-media/${seller.avatar_media_id}` : null,
      follower_count: Number(seller.follower_count || 0),
      product_count: Number(seller.product_count || 0),
      seller_score: Number(seller.seller_score || 0),
      viewer_follows: Boolean(seller.viewer_follows),
    })),
    period_days: 30,
    district: districtName,
  });
}

async function discoverSellers(db, url, auth) {
  const viewerId = auth?.user?.id || '';
  const district = url.searchParams.get('district');
  let districtName = null;
  if (district && district !== 'all') {
    districtName = district.trim().slice(0, 80);
    const exists = await db.prepare('SELECT 1 FROM districts WHERE name_en = ? COLLATE NOCASE AND is_active = 1')
      .bind(districtName).first();
    if (!exists) throw new HttpError(422, 'Choose a valid district.');
  }
  const query = (url.searchParams.get('q') || '').trim().slice(0, 80);
  const category = (url.searchParams.get('category') || '').trim().slice(0, 40);
  const limitValue = Number(url.searchParams.get('limit') || 12);
  const limit = Number.isSafeInteger(limitValue) ? Math.max(1, Math.min(limitValue, 24)) : 12;
  const result = await db.prepare(`SELECT s.id, s.slug, s.display_name, s.bio, s.avatar_media_id,
      d.name_en AS district, owner.display_name AS owner_name, owner.username AS owner_username,
      sa.business_description,
      (SELECT COUNT(*) FROM followed_sellers fs WHERE fs.seller_id = s.id) AS follower_count,
      (SELECT COUNT(*) FROM products p WHERE p.seller_id = s.id AND p.status = 'active'
        AND EXISTS (SELECT 1 FROM product_variants v WHERE v.product_id = p.id AND v.is_active = 1 AND v.available_quantity > 0)) AS product_count,
      EXISTS (SELECT 1 FROM followed_sellers fs WHERE fs.user_id = ? AND fs.seller_id = s.id) AS viewer_follows,
      s.created_at
    FROM sellers s
    JOIN seller_members sm ON sm.seller_id = s.id AND sm.role = 'owner' AND sm.status = 'active'
    JOIN users owner ON owner.id = sm.user_id AND owner.status = 'active'
    LEFT JOIN districts d ON d.id = s.home_district_id
    LEFT JOIN seller_applications sa ON sa.seller_id = s.id
    WHERE s.status = 'active' AND (? IS NULL OR d.name_en = ? COLLATE NOCASE)
      AND (? = '' OR EXISTS (SELECT 1 FROM products p WHERE p.seller_id = s.id AND p.status = 'active'
        AND EXISTS (SELECT 1 FROM product_variants v WHERE v.product_id = p.id AND v.is_active = 1 AND v.available_quantity > 0)
        AND EXISTS (SELECT 1 FROM categories c WHERE c.id = p.category_id AND c.code = ?)))
      AND (? = '' OR s.display_name LIKE ? COLLATE NOCASE
        OR owner.display_name LIKE ? COLLATE NOCASE
        OR owner.username LIKE ? COLLATE NOCASE
        OR COALESCE(NULLIF(sa.business_description, ''), s.bio, '') LIKE ? COLLATE NOCASE)
      AND NOT EXISTS (SELECT 1 FROM user_blocks b WHERE b.blocker_user_id = ? AND b.blocked_user_id = owner.id)
      AND NOT EXISTS (SELECT 1 FROM user_blocks b WHERE b.blocker_user_id = owner.id AND b.blocked_user_id = ?)
    ORDER BY product_count DESC, follower_count DESC, s.created_at DESC
    LIMIT ?`)
    .bind(viewerId, districtName, districtName, category, category, query, `%${query}%`, `%${query}%`, `%${query}%`, `%${query}%`, viewerId, viewerId, limit)
    .all();
  return json({
    items: result.results.map((seller) => ({
      ...seller,
      avatar_url: seller.avatar_media_id ? `/api/v1/store-media/${seller.avatar_media_id}` : null,
      description: seller.business_description || seller.bio || '',
      follower_count: Number(seller.follower_count || 0),
      product_count: Number(seller.product_count || 0),
      viewer_follows: Boolean(seller.viewer_follows),
    })),
    district: districtName,
    query,
    category,
  });
}

async function listSellerFollowers(db, slug, url) {
  const seller = await db.prepare(`SELECT s.id FROM sellers s
    JOIN seller_members sm ON sm.seller_id = s.id AND sm.role = 'owner' AND sm.status = 'active'
    WHERE s.slug = ? AND s.status = 'active'`).bind(slug).first();
  if (!seller) throw new HttpError(404, 'Shop was not found.');
  const limitValue = Number(url.searchParams.get('limit') || 20);
  const offsetValue = Number(url.searchParams.get('offset') || 0);
  if (!Number.isSafeInteger(limitValue) || limitValue < 1 || limitValue > 50) {
    throw new HttpError(422, 'Choose a follower page size from 1 to 50.');
  }
  if (!Number.isSafeInteger(offsetValue) || offsetValue < 0 || offsetValue > 1000000) {
    throw new HttpError(422, 'The follower page is invalid.');
  }
  const count = await db.prepare('SELECT COUNT(*) AS total_count FROM followed_sellers WHERE seller_id = ?')
    .bind(seller.id).first();
  const result = await db.prepare(`SELECT u.id, u.username, u.display_name,
      d.name_en AS district, u.account_type,
      (SELECT s.slug FROM seller_members sm JOIN sellers s ON s.id = sm.seller_id
        WHERE sm.user_id = u.id AND sm.role = 'owner' AND sm.status = 'active'
          AND s.status = 'active' ORDER BY s.created_at LIMIT 1) AS seller_slug
    FROM followed_sellers fs JOIN users u ON u.id = fs.user_id AND u.status = 'active'
    LEFT JOIN districts d ON d.id = u.shopping_district_id
    WHERE fs.seller_id = ?
    ORDER BY fs.created_at DESC, u.id LIMIT ? OFFSET ?`).bind(seller.id, limitValue, offsetValue).all();
  const total = Number(count?.total_count || 0);
  return json({
    items: result.results,
    total,
    limit: limitValue,
    offset: offsetValue,
    next_offset: offsetValue + result.results.length < total ? offsetValue + result.results.length : null,
  });
}

async function setCommunityUserFollow(db, auth, followedUserId, active) {
  if (followedUserId === auth.user.id) throw new HttpError(422, 'You cannot follow your own account.');
  const user = await db.prepare(`SELECT id, account_type FROM users WHERE id = ?
    AND account_type = 'buyer' AND status = 'active'`).bind(followedUserId).first();
  if (!user) throw new HttpError(404, 'Shopper was not found.');
  const blocked = await db.prepare(`SELECT 1 FROM user_blocks
    WHERE (blocker_user_id = ? AND blocked_user_id = ?)
       OR (blocker_user_id = ? AND blocked_user_id = ?)`)
    .bind(auth.user.id, followedUserId, followedUserId, auth.user.id).first();
  if (blocked) throw new HttpError(404, 'Shopper was not found.');
  if (active) {
    const result = await db.prepare(`INSERT OR IGNORE INTO community_user_follows
      (follower_user_id, followed_user_id) VALUES (?, ?)`).bind(auth.user.id, followedUserId).run();
    return json({ following: true, changed: Boolean(result.meta.changes) });
  }
  await db.prepare(`DELETE FROM community_user_follows
    WHERE follower_user_id = ? AND followed_user_id = ?`).bind(auth.user.id, followedUserId).run();
  return json({ following: false });
}

async function adminCommunityReports(db) {
  const reports = await db.prepare(`SELECT r.id, r.post_id, r.reason, r.details, r.created_at,
      reporter.display_name AS reporter_name, author.display_name AS author_name, p.body, p.status AS post_status,
      (SELECT COUNT(*) FROM community_post_reports all_reports
        WHERE all_reports.post_id = r.post_id AND all_reports.status IN ('open', 'resolved')) AS report_count
    FROM community_post_reports r
    JOIN community_posts p ON p.id = r.post_id
    JOIN users reporter ON reporter.id = r.reporter_user_id
    JOIN users author ON author.id = p.author_user_id
    WHERE r.status = 'open' ORDER BY r.created_at LIMIT 100`).all();
  return json({ items: reports.results });
}

async function createCategory(request, db) {
  const body = await readJson(request);
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const nameTamil = typeof body.name_ta === 'string' ? body.name_ta.trim() : '';
  if (name.length < 2 || name.length > 60 || nameTamil.length < 1 || nameTamil.length > 80) {
    throw new HttpError(422, 'Enter a category name in English (2–60 characters) and Tamil (1–80 characters).');
  }
  const code = name.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).replace(/-+$/g, '');
  if (!code) throw new HttpError(422, 'Use a category name that can form a simple English search key.');
  const sortOrder = await db.prepare('SELECT COALESCE(MAX(sort_order), -1) + 1 AS sort_order FROM categories').first();
  const id = uuid();
  const result = await db.prepare(`INSERT OR IGNORE INTO categories
    (id, code, name, name_ta, is_active, sort_order) VALUES (?, ?, ?, ?, 1, ?)`)
    .bind(id, code, name, nameTamil, Number(sortOrder?.sort_order || 0)).run();
  if (!result.meta.changes) throw new HttpError(409, 'A category with that name already exists.');
  return json({ id, code, name, name_ta: nameTamil, is_active: true }, 201);
}

async function moderateCommunityPost(request, db, auth, postId) {
  const body = await readJson(request);
  if (!['hide', 'dismiss'].includes(body.decision)) throw new HttpError(422, 'Choose hide or dismiss.');
  const decision = body.decision;
  if (body.report_id != null && (typeof body.report_id !== 'string' || !/^[0-9a-f-]{36}$/i.test(body.report_id))) {
    throw new HttpError(422, 'The report reference is invalid.');
  }
  if (body.report_id) {
    const report = await db.prepare(`SELECT id FROM community_post_reports
      WHERE id = ? AND post_id = ? AND status = 'open'`).bind(body.report_id, postId).first();
    if (!report) throw new HttpError(404, 'Open report was not found for this post.');
  }
  if (decision === 'dismiss' && !body.report_id) {
    throw new HttpError(422, 'A report is required to dismiss.');
  }
  const now = new Date().toISOString();
  const statements = decision === 'hide'
    ? [
      db.prepare("UPDATE community_posts SET status = 'hidden', updated_at = ? WHERE id = ? AND status = 'published'").bind(now, postId),
      db.prepare(`UPDATE community_post_reports SET status = 'resolved', reviewed_by_user_id = ?, reviewed_at = ?
        WHERE post_id = ? AND status = 'open'`).bind(auth.user.id, now, postId),
      db.prepare(`INSERT INTO user_notifications (id, user_id, notification_type, title, body)
        SELECT ?, p.author_user_id, 'community_post_hidden', 'Community post removed',
          'An admin reviewed a report and removed your post from the community feed.'
        FROM community_posts p WHERE p.id = ? AND p.author_user_id != ? AND p.status = 'hidden'
          AND EXISTS (SELECT 1 FROM community_post_reports WHERE post_id = p.id AND status = 'resolved' AND reviewed_by_user_id = ? AND reviewed_at = ?)`)
        .bind(uuid(), postId, auth.user.id, auth.user.id, now),
      db.prepare(`INSERT INTO user_notifications (id, user_id, notification_type, title, body)
        SELECT ?, reporter_user_id, 'community_report_resolved', 'Report reviewed',
          'An admin reviewed your report and removed the post from the community feed.'
        FROM community_post_reports WHERE post_id = ? AND status = 'resolved'
          AND reviewed_by_user_id = ? AND reviewed_at = ?`)
        .bind(uuid(), postId, auth.user.id, now),
    ]
    : [
      db.prepare(`UPDATE community_post_reports SET status = 'dismissed', reviewed_by_user_id = ?, reviewed_at = ?
        WHERE id = ? AND post_id = ? AND status = 'open'`)
        .bind(auth.user.id, now, body.report_id, postId),
      db.prepare(`UPDATE community_posts SET status = 'published', updated_at = ?
        WHERE id = ? AND status = 'hidden'
          AND NOT EXISTS (SELECT 1 FROM community_post_reports WHERE post_id = ? AND status IN ('open', 'resolved'))
          AND EXISTS (SELECT 1 FROM community_post_reports WHERE post_id = ? AND status = 'dismissed')`)
        .bind(now, postId, postId, postId),
      db.prepare(`INSERT INTO user_notifications (id, user_id, notification_type, title, body)
        SELECT ?, reporter_user_id, 'community_report_dismissed', 'Report reviewed',
          'An admin reviewed your report and decided to keep the post visible.'
        FROM community_post_reports WHERE id = ? AND post_id = ? AND status = 'dismissed'
          AND reviewed_by_user_id = ? AND reviewed_at = ?`)
        .bind(uuid(), body.report_id, postId, auth.user.id, now),
      db.prepare(`INSERT INTO user_notifications (id, user_id, notification_type, title, body)
        SELECT ?, p.author_user_id, 'community_post_restored', 'Community post restored',
          'Admins reviewed the reports and your post is visible in the community feed again.'
        FROM community_posts p WHERE p.id = ? AND p.status = 'published' AND p.author_user_id != ?
          AND EXISTS (SELECT 1 FROM community_post_reports WHERE post_id = p.id AND status = 'dismissed'
            AND reviewed_by_user_id = ? AND reviewed_at = ?)`)
        .bind(uuid(), postId, auth.user.id, auth.user.id, now),
    ];
  const results = await db.batch(statements);
  if (decision === 'hide' && !results[0].meta.changes) throw new HttpError(404, 'Post was not found.');
  if (decision === 'dismiss' && !results[0].meta.changes) throw new HttpError(404, 'Open report was not found for this post.');
  return json({
    id: postId,
    status: decision === 'hide' ? 'hidden' : results[1].meta.changes ? 'published' : 'unchanged',
  });
}

async function handleRequest(request, env) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const method = request.method.toUpperCase();
  if (!path.startsWith('/api/v1/')) return fail(404, 'Route not found.');
  if (method === 'GET' && path === '/api/v1/health/live') return json({ status: 'ok' });
  if (method === 'GET' && path === '/api/v1/auth/methods') {
    const phoneAuthEnabled = phoneAuthReady(env);
    return json({
      phone_auth_enabled: phoneAuthEnabled,
      whatsapp_auth_enabled: phoneAuthEnabled && env.TWILIO_WHATSAPP_ENABLED === 'true',
    });
  }
  if (method === 'GET' && path === '/api/v1/auth/username-availability') {
    await rateLimit(env.DB, request, 'username-availability', 30, 60);
    const username = validateUsername(url.searchParams.get('username'));
    const active = await currentSession(request, env.DB, env);
    const available = await usernameIsAvailable(env.DB, username, active?.user.id || null);
    return json({
      username,
      available,
      suggestion: available ? null : await suggestUsername(env.DB, username),
    });
  }
  if (method === 'GET' && path === '/api/v1/health/ready') {
    await env.DB.prepare('SELECT 1').first();
    return json({ status: 'ready', database: 'ok' });
  }
  if (method === 'GET' && path === '/api/v1/districts') {
    const result = await env.DB.prepare(`SELECT d.id, d.code, d.name_en, d.name_ta, d.state_code, d.is_active,
        COUNT(DISTINCT s.id) AS seller_count
      FROM districts d
      LEFT JOIN sellers s ON s.home_district_id = d.id AND s.status = 'active'
        AND EXISTS (SELECT 1 FROM seller_members sm JOIN users owner ON owner.id = sm.user_id
          WHERE sm.seller_id = s.id AND sm.role = 'owner' AND sm.status = 'active' AND owner.status = 'active')
        AND EXISTS (SELECT 1 FROM products p JOIN product_variants v ON v.product_id = p.id
          WHERE p.seller_id = s.id AND p.status = 'active' AND v.is_active = 1 AND v.available_quantity > 0)
      WHERE d.is_active = 1
      GROUP BY d.id, d.code, d.name_en, d.name_ta, d.state_code, d.is_active
      ORDER BY d.name_en`).all();
    return json(result.results);
  }
  if (method === 'GET' && path === '/api/v1/categories') {
    const result = await env.DB.prepare('SELECT id, code, name, name_ta, is_active, sort_order FROM categories WHERE is_active = 1 ORDER BY sort_order').all();
    return json(result.results);
  }
  if (method === 'GET' && path === '/api/v1/products') return listProducts(env.DB, url, env.COMMUNITY_FEATURES_ENABLED === 'true');
  const productMediaRoute = path.match(/^\/api\/v1\/products\/([0-9a-f-]{36})\/media$/i);
  if (method === 'GET' && productMediaRoute) return productMedia(env.DB, productMediaRoute[1]);
  const publicSeller = path.match(/^\/api\/v1\/sellers\/([a-z0-9-]{1,100})$/i);
  if (method === 'GET' && publicSeller) return publicSellerProfile(env.DB, publicSeller[1]);
  const publicMedia = path.match(/^\/api\/v1\/media\/([0-9a-f-]{36})$/i);
  if (method === 'GET' && publicMedia) return serveSellerMedia(request, env, publicMedia[1]);
  const storeAvatar = path.match(/^\/api\/v1\/store-media\/([0-9a-f-]{36})$/i);
  if (method === 'GET' && storeAvatar) return serveStoreAvatar(env, storeAvatar[1]);
  if (method === 'POST' && path === '/api/v1/auth/google') {
    if (!originIsSame(request)) throw new HttpError(403, 'Cross-origin requests are not allowed.');
    if (env.GOOGLE_SIGN_IN_ENABLED !== 'true') {
      throw new HttpError(410, 'Google sign-in is currently unavailable. Use your account password or email sign-in code.');
    }
    return loginGoogle(request, env);
  }
  if (method === 'POST' && path === '/api/v1/auth/google/complete-profile') {
    if (!originIsSame(request)) throw new HttpError(403, 'Cross-origin requests are not allowed.');
    if (env.GOOGLE_SIGN_IN_ENABLED !== 'true') {
      throw new HttpError(410, 'Google sign-in is currently unavailable. Use your account password or email sign-in code.');
    }
    return completeGoogleProfile(request, env);
  }
  if (method === 'POST' && path === '/api/v1/auth/signup') return createPasswordAccount(request, env);
  if (method === 'POST' && path === '/api/v1/auth/login') return loginPassword(request, env);
  if (method === 'POST' && path === '/api/v1/auth/otp/request') return requestEmailOtp(request, env);
  if (method === 'POST' && path === '/api/v1/auth/otp/verify') return verifyEmailOtp(request, env);
  if (method === 'POST' && path === '/api/v1/auth/signup/verify-otp') return verifySignupEmailOtp(request, env);
  if (method === 'POST' && path === '/api/v1/auth/phone/signup/request') return requestPhoneCode(request, env, true);
  if (method === 'POST' && path === '/api/v1/auth/phone/signup/verify') return checkPhoneCode(request, env, true);
  if (method === 'POST' && path === '/api/v1/auth/phone/login/request') return requestPhoneCode(request, env, false);
  if (method === 'POST' && path === '/api/v1/auth/phone/login/verify') return checkPhoneCode(request, env, false);
  if (method === 'POST' && path === '/api/v1/auth/password-reset/request') return requestAccountEmail(request, env, 'password_reset');
  if (method === 'POST' && path === '/api/v1/auth/password-reset/confirm') return confirmAccountAction(request, env, 'password_reset');
  if (method === 'POST' && path === '/api/v1/auth/verify-email') return confirmAccountAction(request, env, 'email_verification');
  if (method === 'POST' && path === '/api/v1/auth/verify-email/resend') return requestAccountEmail(request, env, 'email_verification');

  const auth = await currentSession(request, env.DB, env);
  if (method === 'GET' && path === '/api/v1/discovery/featured-sellers') return featuredSellers(env.DB, url, auth);
  if (method === 'GET' && path === '/api/v1/discovery/sellers') return discoverSellers(env.DB, url, auth);
  const sellerFollowers = path.match(/^\/api\/v1\/sellers\/([a-z0-9-]{1,100})\/followers$/i);
  if (method === 'GET' && sellerFollowers) return listSellerFollowers(env.DB, sellerFollowers[1], url);
  const productLikeRoute = /^\/api\/v1\/products\/[0-9a-f-]{36}\/like$/i.test(path);
  const communityBlockRoute = /^\/api\/v1\/users\/[0-9a-f-]{36}\/block$/i.test(path);
  if ((path.startsWith('/api/v1/community/') || path.startsWith('/api/v1/admin/community/') ||
      path.startsWith('/api/v1/community-media/') || path === '/api/v1/users/me/blocks' ||
      productLikeRoute || communityBlockRoute) &&
      env.COMMUNITY_FEATURES_ENABLED !== 'true') {
    return fail(404, 'Community features are not available yet.');
  }
  const communityMedia = path.match(/^\/api\/v1\/community-media\/([0-9a-f-]{36})$/i);
  if (method === 'GET' && communityMedia) {
    return serveCommunityMedia(request, env, auth, communityMedia[1]);
  }
  if (method === 'POST' && path === '/api/v1/community/media') {
    const active = await requireMutation(request, env);
    if (!active.user.email_verified) throw new HttpError(403, 'Verify your account before sharing media.');
    return uploadCommunityMedia(request, env, active);
  }
  const communityMediaDelete = path.match(/^\/api\/v1\/community\/media\/([0-9a-f-]{36})$/i);
  if (method === 'DELETE' && communityMediaDelete) {
    const active = await requireMutation(request, env);
    await deleteUnusedCommunityMedia(env, active, communityMediaDelete[1]);
    return json({ deleted: true });
  }
  if (method === 'GET' && path === '/api/v1/users/me/avatar') {
    if (!auth) throw new HttpError(401, 'Sign in to continue.');
    return serveAccountAvatar(env, auth.user.id);
  }
  if (method === 'POST' && path === '/api/v1/users/me/avatar') {
    const active = await requireMutation(request, env);
    return uploadProfileImage(request, env, active, 'account_avatar');
  }
  if (method === 'POST' && path === '/api/v1/seller/avatar') {
    const active = await requireMutation(request, env);
    return uploadProfileImage(request, env, active, 'store_avatar');
  }
  if (path === '/api/v1/chat/keys/me' && method === 'GET') {
    if (!auth) throw new HttpError(401, 'Sign in to continue.');
    return getChatKey(env.DB, auth.user.id);
  }
  if (path === '/api/v1/chat/keys/me' && method === 'PUT') {
    const active = await requireMutation(request, env);
    return saveChatKey(request, env.DB, active);
  }
  if (path === '/api/v1/conversations' && method === 'GET') {
    if (!auth) throw new HttpError(401, 'Sign in to continue.');
    return listConversations(env.DB, auth);
  }
  if (path === '/api/v1/conversations' && method === 'POST') {
    const active = await requireMutation(request, env);
    return createConversation(request, env.DB, active);
  }
  const conversationMessages = path.match(/^\/api\/v1\/conversations\/([0-9a-f-]{36})\/messages$/i);
  if (conversationMessages && method === 'GET') {
    if (!auth) throw new HttpError(401, 'Sign in to continue.');
    return getConversationMessages(env.DB, auth, conversationMessages[1]);
  }
  if (conversationMessages && method === 'POST') {
    const active = await requireMutation(request, env);
    return sendConversationMessage(request, env.DB, active, conversationMessages[1]);
  }
  if (method === 'GET' && path === '/api/v1/auth/me') {
    if (!auth) return fail(401, 'Sign in to continue.');
    return json({ user: auth.user, csrf_token: auth.session.csrf_token });
  }
  if (method === 'GET' && path === '/api/v1/notifications') {
    if (!auth) throw new HttpError(401, 'Sign in to continue.');
    return listNotifications(env.DB, auth.user.id);
  }
  if (method === 'PATCH' && path === '/api/v1/notifications/read-all') {
    const active = await requireMutation(request, env);
    return markNotificationRead(env.DB, active.user.id);
  }
  const notificationRead = path.match(/^\/api\/v1\/notifications\/([0-9a-f-]{36}|[0-9a-f]{32})\/read$/i);
  if (method === 'PATCH' && notificationRead) {
    const active = await requireMutation(request, env);
    return markNotificationRead(env.DB, active.user.id, notificationRead[1]);
  }
  if (method === 'POST' && path === '/api/v1/admin/notifications') {
    const active = await requireMutation(request, env);
    return sendAdminAnnouncement(request, env.DB, active);
  }
  if (method === 'GET' && path === '/api/v1/admin/notifications') {
    if (!auth) throw new HttpError(401, 'Sign in to continue.');
    return listAdminAnnouncements(env.DB, auth.user);
  }
  const announcementDisable = path.match(/^\/api\/v1\/admin\/notifications\/([0-9a-f-]{36})\/disable$/i);
  if (method === 'PATCH' && announcementDisable) {
    const active = await requireMutation(request, env);
    return disableAdminAnnouncement(env.DB, active.user, announcementDisable[1]);
  }
  if (method === 'GET' && path === '/api/v1/delivery/application') {
    if (!auth) throw new HttpError(401, 'Sign in to continue.');
    return deliveryApplicationForUser(env.DB, auth.user.id);
  }
  if (method === 'POST' && path === '/api/v1/delivery/application') {
    const active = await requireMutation(request, env);
    return submitDeliveryApplication(request, env, active);
  }
  if (method === 'GET' && path === '/api/v1/admin/delivery-applications') {
    if (!auth) throw new HttpError(401, 'Sign in to continue.');
    return listAdminDeliveryApplications(env.DB, env, auth.user);
  }
  const deliveryApplicationReview = path.match(/^\/api\/v1\/admin\/delivery-applications\/([0-9a-f-]{36})\/(approve|dismiss)$/i);
  if (method === 'POST' && deliveryApplicationReview) {
    const active = await requireMutation(request, env);
    return reviewDeliveryApplication(request, env.DB, active.user, deliveryApplicationReview[1], deliveryApplicationReview[2]);
  }
  if (method === 'POST' && path === '/api/v1/superadmin/security/encrypt-personal-data') {
    const active = await requireMutation(request, env);
    return orderPersonalDataBackfill(env, active);
  }
  if (method === 'GET' && path === '/api/v1/superadmin/cloud-usage') {
    if (!auth) throw new HttpError(401, 'Sign in to continue.');
    return cloudResourceUsage(request, env, auth);
  }
  if (path === '/api/v1/community/feed' && method === 'GET') {
    return communityFeed(env.DB, auth, url);
  }
  if (path === '/api/v1/community/posts' && method === 'POST') {
    const active = await requireMutation(request, env);
    if (!active.user.email_verified) throw new HttpError(403, 'Verify your account before posting.');
    return createCommunityPost(request, env.DB, active);
  }
  if (path === '/api/v1/community/leaderboards' && method === 'GET') {
    return communityLeaderboards(env.DB, url, auth);
  }
  const communityProfile = path.match(/^\/api\/v1\/community\/users\/([0-9a-f-]{36})$/i);
  if (communityProfile && method === 'GET') {
    return publicCommunityProfile(env.DB, auth, communityProfile[1]);
  }
  const communityUserFollow = path.match(/^\/api\/v1\/community\/users\/([0-9a-f-]{36})\/follow$/i);
  if (communityUserFollow && ['POST', 'DELETE'].includes(method)) {
    const active = await requireMutation(request, env);
    return setCommunityUserFollow(env.DB, active, communityUserFollow[1], method === 'POST');
  }
  if (path === '/api/v1/users/me/blocks' && method === 'GET') {
    if (!auth) throw new HttpError(401, 'Sign in to continue.');
    return listBlockedUsers(env.DB, auth);
  }
  const communityInteraction = path.match(/^\/api\/v1\/community\/posts\/([0-9a-f-]{36})\/(like|repost|report)$/i);
  if (communityInteraction && ['POST', 'DELETE'].includes(method)) {
    const active = await requireMutation(request, env);
    const [, postId, action] = communityInteraction;
    if (action === 'report' && method === 'POST') return reportCommunityPost(request, env.DB, active, postId);
    if (action === 'report') throw new HttpError(405, 'Reports cannot be withdrawn from this endpoint.');
    await rateLimit(env.DB, request, `community-${action}`, 90, 3600, active.user.id);
    return setCommunityInteraction(env.DB, active, postId, action === 'like' ? 'community_post_likes' : 'community_post_reposts', method === 'POST');
  }
  const productLike = path.match(/^\/api\/v1\/products\/([0-9a-f-]{36})\/like$/i);
  if (productLike && ['POST', 'DELETE'].includes(method)) {
    const active = await requireMutation(request, env);
    await rateLimit(env.DB, request, 'product-like', 120, 3600, active.user.id);
    return setProductLike(env.DB, active, productLike[1], method === 'POST');
  }
  const userBlock = path.match(/^\/api\/v1\/users\/([0-9a-f-]{36})\/block$/i);
  if (userBlock && ['POST', 'DELETE'].includes(method)) {
    const active = await requireMutation(request, env);
    return setUserBlock(env.DB, active, userBlock[1], method === 'POST');
  }
  if (method === 'GET' && path === '/api/v1/admin/community/reports') {
    if (!auth || !(await isAdministrator(env.DB, auth.user))) throw new HttpError(403, 'Administrator access is required.');
    return adminCommunityReports(env.DB);
  }
  if (method === 'GET' && path === '/api/v1/admin/categories') {
    if (!auth || !(await isAdministrator(env.DB, auth.user))) throw new HttpError(403, 'Administrator access is required.');
    const result = await env.DB.prepare('SELECT id, code, name, name_ta, is_active, sort_order FROM categories ORDER BY sort_order, name').all();
    return json({ items: result.results });
  }
  if (method === 'POST' && path === '/api/v1/admin/categories') {
    const active = await requireMutation(request, env);
    if (!(await isAdministrator(env.DB, active.user))) throw new HttpError(403, 'Administrator access is required.');
    return createCategory(request, env.DB);
  }
  const communityModeration = path.match(/^\/api\/v1\/admin\/community\/posts\/([0-9a-f-]{36})$/i);
  if (method === 'PATCH' && communityModeration) {
    const active = await requireMutation(request, env);
    if (!(await isAdministrator(env.DB, active.user))) throw new HttpError(403, 'Administrator access is required.');
    return moderateCommunityPost(request, env.DB, active, communityModeration[1]);
  }
  if (method === 'GET' && path === '/api/v1/seller/application') {
    if (!auth) throw new HttpError(401, 'Sign in to continue.');
    return json(await sellerApplication(env.DB, env, auth.user.id));
  }
  if (method === 'PUT' && path === '/api/v1/seller/application') {
    const active = await requireMutation(request, env);
    return submitSellerApplication(request, env, active);
  }
  if (method === 'POST' && path === '/api/v1/users/me/onboarding') {
    const active = await requireMutation(request, env);
    return completeAccountProfile(request, env, active);
  }
  if (method === 'POST' && path === '/api/v1/users/me/seller-upgrade') {
    const active = await requireMutation(request, env);
    return upgradeShopperToSeller(request, env, active);
  }
  if (method === 'PATCH' && path === '/api/v1/seller/delivery') {
    const active = await requireMutation(request, env);
    return updateSellerDelivery(request, env.DB, active);
  }
  if (method === 'PATCH' && path === '/api/v1/seller/contact') {
    const active = await requireMutation(request, env);
    return updateSellerContact(request, env.DB, active);
  }
  if (method === 'POST' && path === '/api/v1/admin/privacy/phone-data-migration') {
    const active = await requireMutation(request, env);
    if (!active.user.is_superadmin) throw new HttpError(403, 'Superadmin access is required.');
    return migratePhoneData(env);
  }
  if (method === 'GET' && path === '/api/v1/users/me/preferences') {
    if (!auth) throw new HttpError(401, 'Sign in to continue.');
    const [saved, followed, liked] = await Promise.all([
      auth.user.account_type === 'buyer' && !(await isAdministrator(env.DB, auth.user))
        ? env.DB.prepare('SELECT product_id FROM saved_products WHERE user_id = ? ORDER BY created_at DESC').bind(auth.user.id).all()
        : Promise.resolve({ results: [] }),
      env.DB.prepare('SELECT seller_id FROM followed_sellers WHERE user_id = ? ORDER BY created_at DESC').bind(auth.user.id).all(),
      env.COMMUNITY_FEATURES_ENABLED === 'true'
        ? env.DB.prepare('SELECT product_id FROM product_likes WHERE user_id = ? ORDER BY created_at DESC').bind(auth.user.id).all()
        : Promise.resolve({ results: [] }),
    ]);
    return json({ saved_product_ids: saved.results.map((row) => row.product_id), followed_seller_ids: followed.results.map((row) => row.seller_id), liked_product_ids: liked.results.map((row) => row.product_id) });
  }
  if (method === 'GET' && path === '/api/v1/users/me/saved') {
    if (!auth) throw new HttpError(401, 'Sign in to continue.');
    return listSavedProducts(env.DB, auth.user);
  }
  const preference = path.match(/^\/api\/v1\/users\/me\/(saved|following)\/([0-9a-f-]{36})$/i);
  if (preference && ['PUT', 'DELETE'].includes(method)) {
    const active = await requireMutation(request, env);
    const [kind, id] = [preference[1].toLowerCase(), preference[2]];
    if (kind === 'saved' && (active.user.account_type !== 'buyer' || await isAdministrator(env.DB, active.user))) {
      throw new HttpError(403, 'Saved picks are available to shopper accounts.');
    }
    const table = kind === 'saved' ? 'saved_products' : 'followed_sellers';
    const column = kind === 'saved' ? 'product_id' : 'seller_id';
    const exists = await env.DB.prepare(`SELECT 1 FROM ${kind === 'saved' ? 'products' : 'sellers'} WHERE id = ?`).bind(id).first();
    if (!exists) throw new HttpError(404, kind === 'saved' ? 'Product was not found.' : 'Shop was not found.');
    if (method === 'PUT') await env.DB.prepare(`INSERT OR IGNORE INTO ${table} (user_id, ${column}) VALUES (?, ?)`).bind(active.user.id, id).run();
    else await env.DB.prepare(`DELETE FROM ${table} WHERE user_id = ? AND ${column} = ?`).bind(active.user.id, id).run();
    return json({ id, saved: method === 'PUT' });
  }
  if (method === 'POST' && path === '/api/v1/auth/logout') {
    const active = await requireMutation(request, env);
    await env.DB.prepare('UPDATE auth_sessions SET revoked_at = ? WHERE id = ?')
      .bind(Math.floor(Date.now() / 1000), active.session.id)
      .run();
    return new Response(null, {
      status: 204,
      headers: { 'cache-control': 'no-store', 'set-cookie': sessionCookie('', 0) },
    });
  }
  if (method === 'POST' && path === '/api/v1/seller/products') {
    const active = await requireMutation(request, env);
    return createProduct(request, env, active);
  }
  if (method === 'GET' && path === '/api/v1/seller/products') {
    if (!auth) throw new HttpError(401, 'Sign in to continue.');
    return listSellerProducts(env.DB, auth, new URL(request.url));
  }
  if (method === 'GET' && path === '/api/v1/users/me/following/products') {
    if (!auth) throw new HttpError(401, 'Sign in to continue.');
    return listFollowedProducts(env.DB, auth);
  }
  if (method === 'POST' && path === '/api/v1/seller/media') {
    const active = await requireMutation(request, env);
    return uploadSellerMedia(request, env, active);
  }
  if (method === 'GET' && path === '/api/v1/seller/gallery') {
    if (!auth) throw new HttpError(401, 'Sign in to continue.');
    return sellerGallery(env.DB, auth);
  }
  if (method === 'POST' && path === '/api/v1/seller/gallery') {
    const active = await requireMutation(request, env);
    return uploadSellerGalleryMedia(request, env, active);
  }
  if (method === 'PUT' && path === '/api/v1/seller/gallery/order') {
    const active = await requireMutation(request, env);
    return reorderSellerGallery(request, env.DB, active);
  }
  const sellerGalleryItem = path.match(/^\/api\/v1\/seller\/gallery\/([0-9a-f-]{36})$/i);
  if (method === 'PATCH' && sellerGalleryItem) {
    const active = await requireMutation(request, env);
    return updateSellerGalleryMedia(request, env.DB, active, sellerGalleryItem[1]);
  }
  if (method === 'DELETE' && sellerGalleryItem) {
    const active = await requireMutation(request, env);
    return deleteSellerGalleryMedia(env, active, sellerGalleryItem[1]);
  }
  const sellerProduct = path.match(/^\/api\/v1\/seller\/products\/([0-9a-f-]{36})$/i);
  if (method === 'PATCH' && sellerProduct) {
    const active = await requireMutation(request, env);
    return updateSellerProduct(request, env.DB, active, sellerProduct[1]);
  }
  if (method === 'DELETE' && sellerProduct) {
    const active = await requireMutation(request, env);
    const seller = await sellerForUser(env.DB, active.user.id);
    if (!seller || seller.status !== 'active') throw new HttpError(403, 'An approved seller account is required.');
    const result = await env.DB.batch([
      env.DB.prepare(`UPDATE products SET status = 'archived' WHERE id = ? AND seller_id = ? AND status = 'active'`).bind(sellerProduct[1], seller.id),
      env.DB.prepare(`UPDATE community_posts SET product_id = NULL, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
        WHERE product_id = ? AND EXISTS (SELECT 1 FROM products WHERE id = ? AND seller_id = ? AND status = 'archived')`)
        .bind(sellerProduct[1], sellerProduct[1], seller.id),
    ]);
    if (!result[0]?.meta?.changes) throw new HttpError(404, 'Your active product was not found.');
    return json({ id: sellerProduct[1], status: 'archived' });
  }
  const sellerPostTag = path.match(/^\/api\/v1\/community\/posts\/([0-9a-f-]{36})\/product-tag$/i);
  const ownCommunityPost = path.match(/^\/api\/v1\/community\/posts\/([0-9a-f-]{36})$/i);
  if (method === 'PATCH' && ownCommunityPost) {
    const active = await requireMutation(request, env);
    return updateOwnCommunityPost(request, env.DB, active, ownCommunityPost[1]);
  }
  if (method === 'DELETE' && ownCommunityPost) {
    const active = await requireMutation(request, env);
    return deleteOwnCommunityPost(env, active, ownCommunityPost[1]);
  }
  if (method === 'PATCH' && sellerPostTag) {
    const active = await requireMutation(request, env);
    const seller = await sellerForUser(env.DB, active.user.id);
    if (!seller || seller.status !== 'active') throw new HttpError(403, 'An approved seller account is required.');
    const body = await readJson(request);
    const productId = body.product_id == null || body.product_id === '' ? null : String(body.product_id);
    if (productId) {
      const product = await env.DB.prepare(`SELECT p.id FROM products p WHERE p.id = ? AND p.seller_id = ? AND p.status = 'active'
        AND EXISTS (SELECT 1 FROM product_variants v WHERE v.product_id = p.id AND v.is_active = 1 AND v.available_quantity > 0)`)
        .bind(productId, seller.id).first();
      if (!product) throw new HttpError(422, 'Choose an active product from your own shop.');
    }
    const result = await env.DB.prepare(`UPDATE community_posts SET product_id = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
      WHERE id = ? AND author_user_id = ? AND status = 'published'`).bind(productId, sellerPostTag[1], active.user.id).run();
    if (!result.meta?.changes) throw new HttpError(404, 'Your published post was not found.');
    return json({ id: sellerPostTag[1], product_id: productId });
  }
  if (method === 'POST' && path === '/api/v1/orders') {
    if (env.DISABLE_CHECKOUT?.toLowerCase() !== 'false') {
      throw new HttpError(503, 'Checkout is temporarily unavailable.');
    }
    const active = await requireMutation(request, env);
    return placeOrder(request, env, env.DB, active);
  }
  if (method === 'GET' && path === '/api/v1/orders') {
    if (!auth) throw new HttpError(401, 'Sign in to continue.');
    return listOrders(env.DB, env, auth, false, new URL(request.url));
  }
  const buyerOrderCancel = path.match(/^\/api\/v1\/orders\/([0-9a-f-]{36})\/cancel$/i);
  if (method === 'POST' && buyerOrderCancel) {
    const active = await requireMutation(request, env);
    return cancelOrder(env.DB, active, buyerOrderCancel[1]);
  }
  const sellerOrderCancel = path.match(/^\/api\/v1\/seller\/orders\/([0-9a-f-]{36})\/cancel$/i);
  if (method === 'POST' && sellerOrderCancel) {
    const active = await requireMutation(request, env);
    return declineSellerOrder(env.DB, active, sellerOrderCancel[1]);
  }
  if (method === 'GET' && path === '/api/v1/seller/orders') {
    if (!auth) throw new HttpError(401, 'Sign in to continue.');
    return listOrders(env.DB, env, auth, true, new URL(request.url));
  }
  const orderStatus = path.match(/^\/api\/v1\/seller\/orders\/([0-9a-f-]{36})\/status$/i);
  if (method === 'PATCH' && orderStatus) {
    const active = await requireMutation(request, env);
    return updateOrderStatus(request, env.DB, active, orderStatus[1]);
  }
  if (method === 'PATCH' && path === '/api/v1/users/me') {
    const active = await requireMutation(request, env);
    const body = await readJson(request);
    const name = body.display_name == null ? active.user.display_name : String(body.display_name).trim();
    const username = body.username == null
      ? active.user.username
      : await requireAvailableUsername(env.DB, body.username, active.user.id);
    const bio = body.bio == null ? active.user.bio : String(body.bio).trim();
    if (name.length < 2 || name.length > 120 || bio.length > 2000) {
      throw new HttpError(422, 'Profile name or bio is invalid.');
    }
    let districtId = active.user.shopping_district_id;
    if (body.location !== undefined) {
      if (!body.location) districtId = null;
      else {
        const district = await env.DB
          .prepare('SELECT id FROM districts WHERE is_active = 1 AND name_en = ? COLLATE NOCASE')
          .bind(String(body.location).trim())
          .first();
        if (!district) throw new HttpError(422, 'Select a valid Tamil Nadu district.');
        districtId = district.id;
      }
    }
    await updateUserUsername(env.DB, active.user.id, username);
    await env.DB.prepare('UPDATE users SET display_name = ?, bio = ?, shopping_district_id = ? WHERE id = ?')
      .bind(name, bio, districtId, active.user.id)
      .run();
    const user = await userOutput(env.DB, env, active.user.id);
    return json({ user, csrf_token: active.session.csrf_token });
  }
  if (method === 'PATCH' && path === '/api/v1/seller/me') {
    const active = await requireMutation(request, env);
    const seller = await sellerForUser(env.DB, active.user.id);
    if (!seller) throw new HttpError(403, 'Seller profile access is required.');
    const body = await readJson(request);
    const name = String(body.display_name ?? body.storeName ?? seller.display_name).trim();
    const bio = String(body.bio ?? seller.bio).trim();
    const username = body.username == null
      ? active.user.username
      : await requireAvailableUsername(env.DB, body.username, active.user.id);
    if (name.length < 2 || name.length > 160 || bio.length > 2000) {
      throw new HttpError(422, 'Seller name or bio is invalid.');
    }
    let districtId = seller.home_district_id;
    if (body.location !== undefined) {
      if (!body.location) districtId = null;
      else {
        const district = await env.DB
          .prepare('SELECT id FROM districts WHERE is_active = 1 AND name_en = ? COLLATE NOCASE')
          .bind(String(body.location).trim())
          .first();
        if (!district) throw new HttpError(422, 'Select a valid Tamil Nadu district.');
        districtId = district.id;
      }
    }
    await updateUserUsername(env.DB, active.user.id, username);
    await env.DB.prepare('UPDATE sellers SET display_name = ?, bio = ?, home_district_id = ? WHERE id = ?')
      .bind(name, bio, districtId, seller.id)
      .run();
    return json({ id: seller.id, display_name: name, slug: seller.slug, status: seller.status, bio, home_district_id: districtId, user: await userOutput(env.DB, env, active.user.id) });
  }
  if (method === 'GET' && path === '/api/v1/admin/sellers') {
    if (!auth || !(await isAdministrator(env.DB, auth.user))) throw new HttpError(403, 'Administrator access is required.');
    const result = await env.DB
      .prepare(
        `SELECT s.id, s.display_name, s.slug, s.status, s.bio, d.name_en AS location,
                CASE WHEN u.phone_verified_at IS NOT NULL THEN NULL ELSE COALESCE(u.email_encrypted, u.email) END AS email,
                u.display_name AS owner_name, s.created_at, sa.seller_type, sa.contact_phone,
                COALESCE(sa.business_address_encrypted, sa.business_address) AS business_address,
                sa.product_categories, sa.business_description,
                sa.policy_accepted_at, sa.created_at AS application_created_at
         FROM sellers s JOIN seller_members sm ON sm.seller_id = s.id
         JOIN users u ON u.id = sm.user_id LEFT JOIN districts d ON d.id = s.home_district_id
         JOIN seller_applications sa ON sa.seller_id = s.id AND sa.status = 'submitted'
         WHERE s.status = 'pending' ORDER BY sa.created_at`,
      )
      .all();
    return json(await Promise.all(result.results.map(async (seller) => ({
      ...seller,
      email: seller.email ? await decryptPersonalData(env, seller.email, 'account-email') : null,
      contact_phone: await decryptPhoneNumber(env, seller.contact_phone),
      business_address: await decryptPersonalData(env, seller.business_address, 'seller-business-address'),
      product_categories: JSON.parse(seller.product_categories),
    }))));
  }
  if (method === 'GET' && path === '/api/v1/admin/users') {
    if (!auth?.user.is_superadmin) throw new HttpError(403, 'Superadmin access is required.');
    return json(await searchAdminUsers(env.DB, env, url.searchParams.get('q') || ''));
  }
  if (method === 'GET' && path === '/api/v1/admin/users/active') {
    if (!auth?.user.is_superadmin) throw new HttpError(403, 'Superadmin access is required.');
    return json(await listActiveAdministrators(env.DB, env));
  }
  if (method === 'POST' && path === '/api/v1/admin/users/invitations') {
    const active = await requireMutation(request, env);
    if (!active.user.is_superadmin) throw new HttpError(403, 'Superadmin access is required.');
    return createAdminInvitation(request, env, active.user);
  }
  if (method === 'GET' && path === '/api/v1/admin/pilot-usage') {
    if (!auth?.user.is_superadmin) throw new HttpError(403, 'Superadmin access is required.');
    const usage = await env.DB.prepare(`
      SELECT
        (SELECT COUNT(*) FROM users) AS total_users,
        (SELECT COUNT(*) FROM users WHERE account_type = 'buyer') AS shoppers,
        (SELECT COUNT(*) FROM users WHERE account_type = 'seller') AS seller_accounts,
        (SELECT COUNT(*) FROM sellers) AS stores,
        (SELECT COUNT(*) FROM user_roles WHERE role_code = 'admin' AND revoked_at IS NULL) AS active_admin_roles,
        (SELECT COUNT(*) FROM user_roles WHERE role_code = 'superadmin' AND revoked_at IS NULL) AS active_superadmins,
        (SELECT COUNT(*) FROM products) AS products,
        (SELECT COUNT(*) FROM seller_media_assets) AS seller_media_assets,
        (SELECT COUNT(*) FROM community_media_assets) AS community_media_assets,
        (SELECT COUNT(*) FROM profile_media_assets) AS profile_media_assets,
        (SELECT COALESCE(SUM(byte_size), 0) FROM seller_media_assets)
          + (SELECT COALESCE(SUM(byte_size), 0) FROM community_media_assets)
          + (SELECT COALESCE(SUM(byte_size), 0) FROM profile_media_assets) AS tracked_media_bytes
    `).first();
    return json({
      limits: pilotLimits(env),
      seller_video_uploads_enabled: env.SELLER_VIDEO_UPLOADS_ENABLED === 'true',
      product_images_per_product: 1,
      usage,
    });
  }
  const adminUserRole = path.match(/^\/api\/v1\/admin\/users\/([0-9a-f-]{36})\/admin$/i);
  if (adminUserRole && ['POST', 'DELETE'].includes(method)) {
    const active = await requireMutation(request, env);
    if (!active.user.is_superadmin) throw new HttpError(403, 'Superadmin access is required.');
    const result = method === 'POST'
      ? await grantAdminRole(env.DB, env, active.user, adminUserRole[1])
      : await revokeAdminRole(env.DB, active.user, adminUserRole[1]);
    return json(result);
  }
  const adminDecision = path.match(/^\/api\/v1\/admin\/sellers\/([0-9a-f-]{36})\/(approve|reject)$/i);
  if (method === 'POST' && adminDecision) {
    const active = await requireMutation(request, env);
    if (!(await isAdministrator(env.DB, active.user))) throw new HttpError(403, 'Administrator access is required.');
    const approved = adminDecision[2] === 'approve';
    const status = approved ? 'active' : 'suspended';
    const applicationStatus = approved ? 'approved' : 'rejected';
    const decision = await readJson(request);
    const reviewNote = String(decision.reason || '').trim();
    if (!approved && (reviewNote.length < 8 || reviewNote.length > 500)) {
      throw new HttpError(422, 'Add a clear review reason between 8 and 500 characters before rejecting this application.');
    }
    const application = await env.DB.prepare(
      `SELECT sa.id, sm.user_id, u.account_type,
              EXISTS (SELECT 1 FROM user_roles ur WHERE ur.user_id = u.id
                AND ur.role_code IN ('admin','superadmin') AND ur.revoked_at IS NULL) AS has_admin_role
       FROM seller_applications sa JOIN seller_members sm ON sm.seller_id = sa.seller_id
         AND sm.role = 'owner' AND sm.status = 'active'
       JOIN users u ON u.id = sm.user_id
       WHERE sa.seller_id = ? AND sa.status = 'submitted' LIMIT 1`,
    ).bind(adminDecision[1]).first();
    if (!application) throw new HttpError(404, 'A completed seller application awaiting review was not found.');
    if (approved && (application.account_type === 'admin' || application.has_admin_role)) {
      throw new HttpError(409, 'Administrator accounts cannot also receive seller access.');
    }
    const update = await env.DB.batch([
      env.DB.prepare("UPDATE sellers SET status = ? WHERE id = ? AND status = 'pending'")
        .bind(status, adminDecision[1]),
      env.DB.prepare(
        `UPDATE seller_applications SET status = ?, review_note = ?, reviewed_by_user_id = ?, reviewed_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
         WHERE seller_id = ? AND status = 'submitted'`,
      ).bind(applicationStatus, approved ? null : reviewNote, active.user.id, adminDecision[1]),
      ...(approved ? [env.DB.prepare(`UPDATE users SET account_type = 'seller', innovate_score = 0
        WHERE id = (SELECT user_id FROM seller_members WHERE seller_id = ? AND role = 'owner' AND status = 'active' LIMIT 1)
          AND account_type = 'buyer'
          AND NOT EXISTS (SELECT 1 FROM user_roles WHERE user_id = users.id AND role_code IN ('admin','superadmin') AND revoked_at IS NULL)`)
        .bind(adminDecision[1])] : []),
      sellerApplicationDecisionNotification(env.DB, application.user_id, adminDecision[1], applicationStatus, reviewNote),
    ]);
    if (!update[0].meta.changes || !update[1].meta.changes) throw new HttpError(404, 'Pending seller application was not found.');
    return json({ id: adminDecision[1], status: applicationStatus });
  }
  if (method === 'OPTIONS') return new Response(null, { status: 204 });
  return fail(404, 'Route not found.');
}

export async function onRequest({ request, env }) {
  let response;
  try {
    response = await handleRequest(request, env);
  } catch (error) {
    if (error instanceof HttpError) {
      response = fail(error.status, error.message);
    } else {
      console.error('Product Store API request failed', error);
      response = fail(500, 'The marketplace service could not complete that request.');
    }
  }
  const headers = new Headers(response.headers);
  headers.set('referrer-policy', 'strict-origin-when-cross-origin');
  headers.set('x-content-type-options', 'nosniff');
  headers.set('x-frame-options', 'DENY');
  if (new URL(request.url).protocol === 'https:') {
    headers.set('strict-transport-security', 'max-age=31536000');
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
