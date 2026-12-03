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
