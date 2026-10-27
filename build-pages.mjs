import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSync } from 'esbuild';

const root = dirname(fileURLToPath(import.meta.url));
const output = join(root, 'dist');
const files = ['index.html', 'app.js', 'styles.css', 'media.css', 'landing.css', 'favicon.svg', '_headers'];

rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });
for (const file of files) cpSync(join(root, file), join(output, file));
for (const directory of ['branding', 'products', 'stickers', 'privacy']) {
  cpSync(join(root, directory), join(output, directory), { recursive: true });
}
buildSync({
  entryPoints: [join(root, 'app.js')],
  bundle: true,
  format: 'esm',
  platform: 'browser',
  target: ['es2022'],
  outfile: join(output, 'app.js'),
});

const isPagesBuild = process.env.CF_PAGES === '1';
const apiBaseUrl = JSON.stringify(process.env.API_BASE_URL || (isPagesBuild ? '/api/v1' : ''));
const googleClientId = JSON.stringify(process.env.GOOGLE_CLIENT_ID || '757940642252-9f7vfm8ecv35nf9qp2mpcmeni9u2vflt.apps.googleusercontent.com');
const appMode = JSON.stringify(process.env.APP_MODE === 'preview' ? 'preview' : 'production');
const productionPagesBuild = isPagesBuild && process.env.CF_PAGES_BRANCH === 'production';
const authMode = JSON.stringify(productionPagesBuild ? 'email' : process.env.AUTH_MODE === 'google-only' || (isPagesBuild && !process.env.AUTH_MODE) ? 'google-only' : 'email');
const checkoutSetting = process.env.DISABLE_CHECKOUT?.toLowerCase();
const disableCheckout = checkoutSetting === 'true' || (checkoutSetting !== 'false' && !productionPagesBuild);
const communityFeaturesEnabled = process.env.COMMUNITY_FEATURES_ENABLED?.toLowerCase() === 'true';
const sellerVideoUploadsEnabled = process.env.SELLER_VIDEO_UPLOADS_ENABLED?.toLowerCase() === 'true';
const runtimeConfig = `window.MLE_CONFIG = { API_BASE_URL: ${apiBaseUrl}, GOOGLE_CLIENT_ID: ${googleClientId}, APP_MODE: ${appMode}, AUTH_MODE: ${authMode}, DISABLE_CHECKOUT: ${disableCheckout}, COMMUNITY_FEATURES_ENABLED: ${communityFeaturesEnabled}, SELLER_VIDEO_UPLOADS_ENABLED: ${sellerVideoUploadsEnabled} };\n`;
writeFileSync(join(output, 'runtime-config.js'), runtimeConfig);

const contentHash = (content) => createHash('sha256').update(content).digest('hex').slice(0, 12);
const brandLogoPath = '/branding/product-store-animated-logo.svg';
const brandLogoUrl = `${brandLogoPath}?v=${contentHash(readFileSync(join(root, 'branding/product-store-animated-logo.svg')))}`;
const indexHtml = readFileSync(join(root, 'index.html'), 'utf8')
  .replace('href="/styles.css"', `href="/styles.css?v=${contentHash(readFileSync(join(output, 'styles.css')))}"`)
  .replace('href="/media.css"', `href="/media.css?v=${contentHash(readFileSync(join(output, 'media.css')))}"`)
  .replace('href="/landing.css"', `href="/landing.css?v=${contentHash(readFileSync(join(output, 'landing.css')))}"`)
  .replace('src="/runtime-config.js"', `src="/runtime-config.js?v=${contentHash(runtimeConfig)}"`)
  .replaceAll(brandLogoPath, brandLogoUrl)
  .replace('src="/app.js"', `src="/app.js?v=${contentHash(readFileSync(join(output, 'app.js')))}"`);
writeFileSync(join(output, 'index.html'), indexHtml);
