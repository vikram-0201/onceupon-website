import {storeLandingUrl} from './pricing.mjs';

const byId=(id)=>document.getElementById(id);

const toggle=byId('menu-toggle');
const mobileMenu=byId('mobile-nav');
if(toggle && mobileMenu){
  toggle.addEventListener('click',()=>{
    const open=mobileMenu.hidden;
    mobileMenu.hidden=!open;
    toggle.setAttribute('aria-expanded',String(open));
    toggle.setAttribute('aria-label',open?'Close navigation':'Open navigation');
  });
  mobileMenu.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{
    mobileMenu.hidden=true;
    toggle.setAttribute('aria-expanded','false');
  }));
}

const exampleChapters=[
  {
    title:'The Lantern in the Woods',
    text:'Under the velvet-blue sky, a little lantern glowed beside the path. “Every great adventure begins with a question,” whispered the evening breeze.',
    word:'Wonder',lesson:'Stay curious',
  },
  {
    title:'The Path of Silver Stars',
    text:'The lantern followed a trail of shimmering stars. When the path grew dark, a brave new friend offered to share their light.',
    word:'Brave',lesson:'Help one another',
  },
  {
    title:'A Light to Share',
    text:'Together, the friends found their way home. The lantern learned that a little kindness can make even the darkest night glow.',
    word:'Kindness',lesson:'Sharing makes us stronger',
  },
];
let currentChapter=0;
const next=byId('next-page');
function showExample(){
  const story=exampleChapters[currentChapter];
  byId('sample-page-counter').textContent=String(currentChapter+1).padStart(2,'0')+' / 03';
  byId('sample-story-title').textContent=story.title;
  byId('sample-story-copy').textContent=story.text;
  byId('sample-story-word').textContent=story.word;
  byId('sample-story-lesson').textContent=story.lesson;
  next.textContent=currentChapter===exampleChapters.length-1?'Read again ↻':'Turn the page →';
}
if(next){
  next.addEventListener('click',()=>{
    currentChapter=(currentChapter+1)%exampleChapters.length;
    showExample();
  });
  showExample();
}

// These QR codes deliberately point to our own platform information pages,
// not to an unpublished app or an unverified APK / App Store listing.
const preview=location.pathname.startsWith('/preview/');
for(const store of ['android','ios']){
  const destination=preview
    ? location.origin+'/preview/download/?store='+store
    : storeLandingUrl(store);
  const target=byId('qr-'+store);
  if(!target)continue;
  if(typeof window.QRCode==='function'){
    new window.QRCode(target,{
      text:destination,width:148,height:148,
      colorDark:'#102f57',colorLight:'#ffffff',
      correctLevel:window.QRCode.CorrectLevel.M,
    });
  }else{
    const fallback=document.createElement('a');
    fallback.href=destination;
    fallback.textContent='Open '+(store==='android'?'Android':'iPhone')+' page';
    target.append(fallback);
  }
}
const year=byId('copyright-year');
if(year)year.textContent=String(new Date().getFullYear());

const countrySelect=byId('pricing-country'),modeSelect=byId('pricing-mode');
let pricingCatalog=null,pricingSequence=0;
function renderPricing(){
 if(!pricingCatalog)return;
 const mode=modeSelect.value,rows=pricingCatalog.prices.filter(r=>r.mode===mode);
 const monthly=rows.find(r=>r.plan==='monthly'),annual=rows.find(r=>r.plan==='annual');
 const format=r=>new Intl.NumberFormat(undefined,{style:'currency',currency:r.currency,minimumFractionDigits:0,maximumFractionDigits:2}).format(r.amount);
 for(const [id,row] of [['monthly-price',monthly],['annual-price',annual]])byId(id).textContent=row?.enabled?format(row):'Unavailable';
 const saving=monthly?.enabled&&annual?.enabled&&monthly.currency===annual.currency?12*monthly.amount-annual.amount:0;
 byId('annual-savings').textContent=saving>0?'Save '+format({...annual,amount:saving})+' versus 12 monthly payments':'Annual membership';
 byId('pricing-status').textContent='Prices for '+pricingCatalog.country+'. '+(rows.some(r=>r.estimated)?'Local-currency estimates rounded up. Actual checkout currency and store price may differ. ':'')+(pricingCatalog.stale?'Exchange rates may be temporarily outdated. ':'')+'Taxes may apply. No payment is taken on this website.';
}
async function loadPricing(){
 const sequence=++pricingSequence;
 byId('pricing-status').textContent='Loading current prices…';
 byId('monthly-price').textContent='Loading…';byId('annual-price').textContent='Loading…';
 pricingCatalog=null;
 try{
  let country=countrySelect.value;
  if(!country){try{country=new Intl.Locale(navigator.language).region||'';}catch{}}
  const url=new URL('https://sfkcdemtqlkbydqhjamx.supabase.co/functions/v1/onceupon-pricing');
  if(countrySelect.value)url.searchParams.set('country',country);
  let response=await fetch(url,{signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw Error('Price unavailable');
  let catalog=await response.json();
  if(!countrySelect.value&&catalog.country_source==='default'&&country&&country!=='IN'){
   url.searchParams.set('country',country);response=await fetch(url,{signal:AbortSignal.timeout(15000)});
   if(!response.ok)throw Error('Price unavailable');catalog=await response.json();
  }
  if(sequence!==pricingSequence)return;
  const names=new Intl.DisplayNames([navigator.language],{type:'region'});
  for(const row of catalog.countries){if(!Array.from(countrySelect.options).some(o=>o.value===row.country)){const o=document.createElement('option');o.value=row.country;o.textContent=names.of(row.country)||row.country;countrySelect.append(o);}}
  pricingCatalog=catalog;renderPricing();
 }catch{if(sequence!==pricingSequence)return;byId('monthly-price').textContent='Unavailable';byId('annual-price').textContent='Unavailable';byId('pricing-status').textContent='Unable to load current pricing. Select a country to retry.';}
}
if(countrySelect&&modeSelect){countrySelect.addEventListener('change',loadPricing);modeSelect.addEventListener('change',renderPricing);loadPricing();}
