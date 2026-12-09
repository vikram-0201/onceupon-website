import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

const root=path.dirname(fileURLToPath(import.meta.url));
const read=(name)=>readFileSync(path.join(root,name),'utf8');

test('marketing homepage describes the current serialized story concept',()=>{
 const html=read('index.html');
 for(const section of ['idea','how','preview','membership','download','creator','faq','qr-android','qr-ios']){
  assert.ok(html.includes('id="'+section+'"'),'missing homepage section '+section);
 }
 for(const phrase of ['continues every day','word','companion','Vikram Thukral']){
  assert.ok(html.toLowerCase().includes(phrase.toLowerCase()),'missing message '+phrase);
 }
 assert.ok(!/child.s (?:face|photo) (?:in|becomes|into) (?:the|part|our)/i.test(html),
  'Old child-face personalization claims must not return');
 assert.ok(html.includes('noindex,follow'),'pre-launch pages should not be indexed yet');
});

test('download QR code links are clearly labeled preview pages, not stores',()=>{
 const home=read('index.html'),script=read('main.js'),landing=read('download/index.html');
 assert.ok(home.includes('Placeholder QR'));
 assert.ok(home.includes('Not a live download'));
 assert.ok(script.includes("for(const store of ['android','ios'])"));
 assert.ok(script.includes("'/preview/download/?store='"));
 assert.ok(landing.includes('new URLSearchParams(location.search)'));
 assert.ok(landing.includes('STORE_URLS'));
 assert.ok(landing.includes('no APK or App Store listing'));
 assert.ok(existsSync(path.join(root,'vendor/qrcode.min.js')));
 assert.ok(existsSync(path.join(root,'vendor/QR-CODE-LICENSE.txt')));
});

test('website is static and has no child photo or private account upload controls',()=>{
 const html=read('index.html'),script=read('main.js');
 assert.ok(!html.includes('type="file"'));
 assert.ok(!html.includes('id="sample-photo"'));
 assert.ok(!script.includes('createObjectURL'));
 assert.ok(!script.includes('uploadBinary'));
 assert.ok(!script.includes('service_role'));
 assert.ok(!script.includes('apikey='));
});

test('homepage images use locally packaged approved brand artwork',()=>{
 const html=read('index.html');
 for(const name of ['onceupon_logo.png','onceupon_welcome_art.webp','onceupon_profile_art.webp','watercolor_starry_night.webp']){
   assert.ok(html.includes(name)||read('styles.css').includes(name),'missing brand art reference '+name);
   assert.ok(existsSync(path.join(root,'assets',name)),'missing packaged brand asset '+name);
 }
});

test('privacy and separation of marketing and admin hosting are documented',()=>{
 const privacy=read('privacy/index.html'),guidance=read('DEPLOYMENT.md');
 assert.ok(privacy.includes('not the full privacy policy'));
 assert.ok(privacy.includes('Photo/face personalization has been removed'));
 assert.ok(guidance.includes('onceupon.co.in'));
 assert.ok(guidance.includes('admin.onceupon.co.in'));
 assert.ok(guidance.includes('separate'));
});


test('typography uses declared web fonts without forcing grayscale smoothing',()=>{
 const html=read('index.html'),css=read('styles.css');
 assert.ok(html.includes('family=Noto+Serif'));
 assert.ok(html.includes('family=Inter'));
 assert.ok(css.includes('--serif:"Noto Serif",Georgia,serif'));
 assert.ok(css.includes('font-synthesis:none'));
 assert.ok(!css.includes('-webkit-font-smoothing:antialiased'));
 assert.ok(!/font-weight:(?:750|770|800|850)/.test(css));
});


test('hero typography avoids heavy high-contrast display face and header blur',()=>{
 const css=read('styles.css');
 assert.ok(css.includes('--serif:"Noto Serif",Georgia,serif'));
 assert.ok(css.includes('background:#fffcf6;border-bottom'));
 assert.ok(!css.includes('backdrop-filter:blur(16px)'));
 assert.ok(css.includes('font-size:clamp(58px,6.5vw,80px)'));
});


test('desktop hero typography prioritizes stroke clarity and readable sizing',()=>{
 const css=read('styles.css');
 assert.ok(css.includes('.hero-content h1{font-weight:600;font-size:clamp(58px,6.5vw,80px)'));
 assert.ok(css.includes('.desktop-nav a{text-decoration:none;color:#425b71;font-size:15px'));
 assert.ok(css.includes('.hero-points{margin-top:42px;display:flex;flex-direction:column;align-items:flex-start;gap:12px;color:#cae3f6;font-size:15px}'));
 assert.ok(css.includes('text-decoration:none;font-size:15px;font-weight:600'));
});


test('Noto Serif loads the real weights used by the desktop headline',()=>{
 const html=read('index.html'),css=read('styles.css');
 assert.ok(html.includes('family=Noto+Serif:ital,wght@0,400;0,600;0,700;1,400;1,600;1,700'));
 assert.ok(css.includes('.hero-content h1{font-weight:600;'));
 assert.ok(css.includes('font-synthesis:none'));
});


test('membership prices come from the shared dynamic catalog rather than hardcoded amounts',()=>{
 const html=read('index.html'),script=read('main.js');
 for(const id of ['pricing-country','pricing-mode','monthly-price','annual-price','pricing-status'])assert.ok(html.includes('id="'+id+'"'),'missing pricing control '+id);
 assert.ok(html.includes('value="once"'));
 assert.ok(html.includes('value="recurring"'));
 assert.ok(script.includes('/functions/v1/onceupon-pricing'));
 assert.ok(script.includes('base_amount_minor')||script.includes('pricingCatalog.prices'));
 assert.ok(script.includes('row?.enabled'));
 assert.ok(script.includes('Actual checkout currency and store price may differ'));
 assert.ok(script.includes('Unable to load current pricing'));
 assert.ok(!/class="price-amount">₹/.test(html),'hardcoded price must not return');
});
