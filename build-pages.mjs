import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const output = join(root, 'dist');
const files = ['index.html', 'app.js', 'chat-crypto.mjs', 'styles.css', 'media.css', 'favicon.svg'];

rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });
for (const file of files) cpSync(join(root, file), join(output, file));
for (const directory of ['products', 'stickers', 'privacy']) {
  cpSync(join(root, directory), join(output, directory), { recursive: true });
}

const isPagesBuild = process.env.CF_PAGES === '1';
const apiBaseUrl = JSON.stringify(process.env.API_BASE_URL || (isPagesBuild ? '/api/v1' : ''));
const googleClientId = JSON.stringify(process.env.GOOGLE_CLIENT_ID || '757940642252-9f7vfm8ecv35nf9qp2mpcmeni9u2vflt.apps.googleusercontent.com');
const appMode = JSON.stringify(process.env.APP_MODE === 'preview' ? 'preview' : 'production');
const productionPagesBuild = isPagesBuild && process.env.CF_PAGES_BRANCH === 'production';
const authMode = JSON.stringify(productionPagesBuild ? 'email' : process.env.AUTH_MODE === 'google-only' || (isPagesBuild && !process.env.AUTH_MODE) ? 'google-only' : 'email');
const disableCheckout = process.env.DISABLE_CHECKOUT?.toLowerCase() !== 'false';
writeFileSync(join(output, 'runtime-config.js'), `window.MLE_CONFIG = { API_BASE_URL: ${apiBaseUrl}, GOOGLE_CLIENT_ID: ${googleClientId}, APP_MODE: ${appMode}, AUTH_MODE: ${authMode}, DISABLE_CHECKOUT: ${disableCheckout} };\n`);
