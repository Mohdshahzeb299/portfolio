'use strict';
(()=>{
const find=s=>document.querySelector(s),films=Array.isArray(window.PORTFOLIO_FILMS)?window.PORTFOLIO_FILMS:[],dialog=find('#film-dialog'),mount=find('#player-mount');let selected=0;
const published=films.filter(f=>f.source&&!f.demo).length;
find('.collection-note').textContent=`${published} portfolio films · Vertical & horizontal`;
find('#film-count').textContent=`${published} films in my collection`;
function safePoster(value){if(!value)return '';try{const u=new URL(value,location.href);return ['https:','http:','file:'].includes(u.protocol)?u.href:'';}catch{return '';}}
// Resolve YouTube posters once per URL, including silent 120px missing-image placeholders.
const posterCache=new Map();
function loadPoster(img,value){
 const poster=safePoster(value);img.alt='';img.loading='lazy';img.decoding='async';img.draggable=false;
 if(!poster)return;
 const match=poster.match(/^https:\/\/(?:i\.ytimg\.com|img\.youtube\.com)\/vi\/([\w-]{11})\/(?:hqdefault|sddefault|maxresdefault)\.jpg(?:\?.*)?$/);
 if(!match){img.src=poster;return;}
 img.dataset.posterKey=poster;
 if(!posterCache.has(poster))posterCache.set(poster,new Promise(resolve=>{
  const candidates=['maxresdefault','sddefault','hqdefault'].map(size=>`https://i.ytimg.com/vi/${match[1]}/${size}.jpg`);
  const attempt=index=>{const probe=new Image();probe.referrerPolicy='no-referrer';probe.onload=()=>{if(probe.naturalWidth>120&&probe.naturalHeight>90)resolve(candidates[index]);else next();};probe.onerror=next;function next(){if(index+1<candidates.length)attempt(index+1);else resolve(poster);}probe.src=candidates[index];};attempt(0);
 }));
 // Loop copies share the resolved image, preventing inconsistent quality at a seam.
 posterCache.get(poster).then(url=>{img.src=url;document.querySelectorAll('img[data-poster-key]').forEach(copy=>{if(copy.dataset.posterKey===poster)copy.src=url;});});
}
function stop(){const v=mount.querySelector('video');if(v){v.pause();v.removeAttribute('src');v.load();}mount.replaceChildren();}
function open(index){selected=index;stop();const film=index===-1?window.PORTFOLIO_DEMO:films[index];find('#player-title').textContent=film.title;find('#player-description').textContent=film.description||'';
const context=find('#player-context');context.replaceChildren();
for(const [label,value] of [['Focus',film.focus],['My contribution',film.role],['Brief',film.brief],['Outcome',film.outcome]]){if(!value)continue;const term=document.createElement('dt'),detail=document.createElement('dd');term.textContent=label;detail.textContent=value;context.append(term,detail);}
find('#project-enquiry').href='mailto:shahzebmohd092@gmail.com?subject='+encodeURIComponent('Project enquiry: '+film.title);
find('#player-format').textContent=film.format==='landscape'?'16:9 / LANDSCAPE':'9:16 / VERTICAL';dialog.dataset.format=film.format||'portrait';find('#player-status').textContent='';const external=find('#player-external');external.hidden=true;external.removeAttribute('href');const media=window.PortfolioVideo.parseMedia(film.source,location.href);
if(media?.type==='embed'){const iframe=document.createElement('iframe');iframe.src=media.url;iframe.title=film.title;iframe.allow='autoplay; fullscreen; picture-in-picture; encrypted-media';iframe.setAttribute('allowfullscreen','');iframe.referrerPolicy='strict-origin-when-cross-origin';mount.append(iframe);external.href=media.watch;external.textContent=`Watch on ${media.provider} ↗`;external.hidden=false;find('#player-status').textContent=`Plays here via ${media.provider}. If the owner restricts embedding, use the external link.`;
}else if(media?.type==='video'){const v=document.createElement('video');v.controls=true;v.playsInline=true;v.preload='metadata';v.src=media.url;const poster=safePoster(film.poster);if(poster)v.poster=poster;if(film.captions){const track=document.createElement('track');track.kind='captions';track.src=film.captions;track.srclang=film.captionLanguage||'en';track.label=film.captionLabel||'Captions';v.append(track);}v.addEventListener('error',()=>find('#player-status').textContent='The film could not be loaded. Please try again later.');mount.append(v);
}else{const empty=document.createElement('div');empty.className='player-empty';const mark=document.createElement('span');mark.textContent='✳';const h=document.createElement('h3');h.textContent='A story in the making.';const p=document.createElement('p');p.textContent='This project film has not been supplied yet. The animation demo previews the vertical viewing experience.';empty.append(mark,h,p);mount.append(empty);}
if(!dialog.open)dialog.showModal();}
find('#close-player').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',stop);dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});find('#next-watch').addEventListener('click',()=>open((selected+1)%films.length));

function setupRow(row){
const format=row.dataset.format,suffix=format==='landscape'?'-horizontal':'';
const find=s=>row.querySelector(s.startsWith('#')?s+suffix:s),grid=find('#film-grid');
let suppressClick=false;
const cardObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('card-visible');cardObserver.unobserve(entry.target);}}),{threshold:.08});
function render(){cardObserver.disconnect();grid.scrollLeft=0;grid.replaceChildren();films.forEach((film,index)=>{if((film.format||'portrait')!==format)return;
const card=document.createElement('button');card.className='film-card';card.style.setProperty('--reveal-delay',`${index%5*55}ms`);card.dataset.index=index;card.dataset.tone=film.tone||'coral';card.setAttribute('aria-label',`${film.source?'Watch':'View'} ${film.title}${film.source?'':' — coming soon'}`);
const thumb=document.createElement('div');thumb.className='film-thumb';const poster=safePoster(film.poster);if(poster){const img=document.createElement('img');img.referrerPolicy='no-referrer';loadPoster(img,film.poster);thumb.append(img);}else{const art=document.createElement('div');art.className='portrait-art';const shape=document.createElement('span');shape.className='portrait-symbol';shape.textContent=['✳','↗','◒','◎','✦'][index%5];const words=document.createElement('b');words.textContent=['MAKE\nIT\nMATTER.','FRAME\nTHE\nSTORY.','IDEAS\nIN\nMOTION.','A NEW\nPOINT\nOF VIEW.','FORM.\nFEELING.\nFOCUS.'][index%5];art.append(shape,words);thumb.append(art);}
const top=document.createElement('span');top.className='portrait-top';top.textContent=`${String(grid.children.length+1).padStart(2,'0')} / ${film.format==='landscape'?'16:9':'9:16'}`;const play=document.createElement('span');play.className='portrait-play';play.textContent=film.source?'▶':'↗';const badge=document.createElement('span');badge.className='thumb-badge';badge.textContent=film.source?(film.demo?'ANIMATION DEMO':'WATCH FILM'):'COMING SOON';thumb.append(top,play,badge);
const label=document.createElement('small');label.textContent=film.label||film.category;const title=document.createElement('strong');title.textContent=film.title;const duration=document.createElement('span');duration.className='film-duration';duration.textContent=film.duration||'Watch on YouTube';card.append(thumb,label,title,duration);card.addEventListener('click',()=>{if(!suppressClick)open(index);});grid.append(card);card.classList.add("card-visible");
});const available=films.filter(f=>(f.format||'portrait')===format&&f.source).length;find('#row-count').textContent=`${available} ${available===1?'film':'films'} · Swipe, drag, or use arrows`;syncRail(true);}
/* Film rail physics, modelled on iOS scrolling.
   - A finger or mouse drags the rail 1:1. Vertical swipes are left to the page (touch-action: pan-y).
   - On release, the throw's speed projects where momentum would carry it (THROW_TIME), the way iOS
     predicts a scroll's resting point. The rail lands on the film nearest that point: a gentle swipe moves
     one film, a hard flick several. The landing is a critically damped spring tuned to the release:
     it leaves at the finger's exact speed, slows from the first frame and never overshoots.
   - Arrows, keys, trackpad and settling use a critically damped spring (no bounce), like SwiftUI's .smooth.
   - Touching the rail while it moves catches it, like iOS; that touch doesn't open a film.
   - The rail loops: whole copies of the films sit either side, and the position shifts by one loop when
     needed. The copies are identical, so the shift is invisible.
   - Layout is measured once per width change; each frame restyles only the cards near the viewport. */
const runway=find('.film-runway'),pin=find('.film-pin'),meter=find('.rail-meter span'),positionLabel=find('#rail-position'),prevButton=find('#film-prev'),nextButton=find('#film-next');
const root=document.documentElement,reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const motionOK=()=>!root.classList.contains('motion-paused')&&!reducedMotion.matches;
const THROW_TIME=325;       // ms: how far momentum carries a throw (projection = speed × time)
const SETTLE_RESPONSE=500;  // ms: critically damped spring for arrows, keys and settling
const WHEEL_RESPONSE=200;   // ms: spring that follows trackpad and wheel input
const LOOP_BUFFER=2400;     // px of repeated films kept on each side
let frame=0,lastTime=0,inView=false,keyboardFocus=false;
let loopCount=0,cycle=0,copies=0,cards=[],indices=[],cardWidth=220,step=256,viewWidth=0,snapBase=0,maxLeft=0;
let pos=0,vel=0,lastWritten=-1,lastLabel='',lastMeter='';     // pos in px, vel in px/ms
let mode='idle',goal=0,response=SETTLE_RESPONSE;               // idle | held | drag | spring | wheel
let pointer=null,hover=null,gesture=0,wheelTimer=0,externalTimer=0,layoutWidth=root.clientWidth;
grid.classList.add('physics');
window.addEventListener('keydown',()=>keyboardFocus=true);

/* ---------- layout ---------- */
function measure(){const style=getComputedStyle(grid);cards=[...grid.children];indices=cards.map(card=>Number(card.dataset.index));
cardWidth=cards[0]?parseFloat(getComputedStyle(cards[0]).width)||cards[0].offsetWidth:220;step=cardWidth+(parseFloat(style.columnGap)||0);
viewWidth=grid.getBoundingClientRect().width;snapBase=(parseFloat(style.paddingLeft)||0)+cardWidth/2-viewWidth/2;maxLeft=Math.max(0,grid.scrollWidth-grid.clientWidth);
cycle=loopCount>1?loopCount*step:0;}
const snapLeft=i=>snapBase+i*step;                                                       // scroll position that centres card i
const nearest=x=>Math.max(0,Math.min(cards.length-1,Math.round((x-snapBase)/step)));
function buildLoop(count){grid.querySelectorAll('[data-loop="copy"]').forEach(card=>card.remove());if(count<1)return;const originals=[...grid.querySelectorAll('[data-loop="main"]')];
const copy=()=>originals.map(card=>{const clone=card.cloneNode(true);clone.dataset.loop='copy';clone.tabIndex=-1;clone.setAttribute('aria-hidden','true');clone.style.transform='';clone.style.opacity='';clone.addEventListener('click',()=>{if(!suppressClick)open(Number(clone.dataset.index));});return clone;});
for(let i=0;i<count;i++){grid.prepend(...copy());grid.append(...copy());}}
function syncRail(reset=false){runway.classList.remove('rail-pinned');
const offset=cards.length&&step?(pos-snapBase)/step-copies*loopCount:0;                 // position in films, from the first original
if(reset===true){[...grid.children].forEach(card=>card.dataset.loop='main');loopCount=grid.children.length;copies=-1;}
const first=grid.querySelector('[data-loop="main"]'),width=first?parseFloat(getComputedStyle(first).width)||first.offsetWidth:220;
const loop=loopCount>1?loopCount*(width+(parseFloat(getComputedStyle(grid).columnGap)||0)):0,wanted=loop?Math.max(1,Math.ceil(LOOP_BUFFER/loop)):0;
if(wanted!==copies){buildLoop(wanted);copies=wanted;}
measure();clearTimeout(wheelTimer);pointer=null;grid.classList.remove('dragging');
pos=snapLeft(copies*loopCount+(reset===true?0:Math.round(offset)));vel=0;goal=pos;mode='idle';
prevButton.disabled=loopCount<2;nextButton.disabled=loopCount<2;write();decorate(performance.now(),16);wake();}
// Shift by whole loops (identical content, so invisible) to stay in the middle copy.
function shiftLoop(){if(!cycle)return;const shift=Math.floor((pos-(snapBase+copies*cycle-step/2))/cycle)*cycle;if(!shift)return;
pos-=shift;goal-=shift;if(pointer)pointer.origin-=shift;}
function write(){const x=Math.max(0,Math.min(maxLeft,pos));if(Math.abs(x-lastWritten)>.01){grid.scrollLeft=x;lastWritten=x;}}

/* ---------- motion ---------- */
function springStep(dt){const w=2*Math.PI/response,d=pos-goal,c=vel+w*d,e=Math.exp(-w*dt);   // exact critically damped spring
pos=goal+(d+c*dt)*e;vel=(vel-w*c*dt)*e;
if(mode==='spring'&&Math.abs(pos-goal)<.25&&Math.abs(vel)<.004){pos=goal;vel=0;mode='idle';}}
function springTo(target,velocity=vel,ms=SETTLE_RESPONSE){goal=target;vel=velocity;response=ms;mode='spring';wake();}
// Land on `target`, leaving at `velocity`. A critically damped spring with response π·distance/speed starts with
// zero acceleration, so it carries on the throw seamlessly, decelerates throughout and stops without overshoot.
function land(target,velocity){const distance=target-pos;let ms=SETTLE_RESPONSE;
if(Math.abs(velocity)>.05&&Math.sign(velocity)===Math.sign(distance)&&Math.abs(distance)>1)ms=Math.max(280,Math.min(1200,Math.PI*distance/velocity));
springTo(target,velocity,ms);}
function settle(velocity=0){land(snapLeft(nearest(pos+velocity*THROW_TIME)),velocity);}
function go(index){const target=snapLeft(Math.max(0,Math.min(cards.length-1,index)));
if(!motionOK()){pos=target;vel=0;mode='idle';shiftLoop();write();decorate(performance.now(),16);return;}springTo(target);}
const heading=()=>nearest(mode==='spring'?goal:pos);           // the film the rail is on, or headed to

function decorate(time,dt){
const progress=cycle?((((pos-snapBase)%cycle)+cycle)%cycle)/cycle:(maxLeft?pos/maxLeft:0),meterValue=`scaleX(${maxLeft?Math.max(.035,progress).toFixed(4):1})`;
if(meterValue!==lastMeter){meter.style.transform=meterValue;lastMeter=meterValue;}
const half=viewWidth/2,reach=half+cardWidth,motion=motionOK(),ease=1-Math.exp(-dt/110);
for(let i=0;i<cards.length;i++){const offset=snapBase+i*step-pos;if(Math.abs(offset)>reach)continue; // off-screen cards are left alone
const card=cards[i],normalized=offset/half,edge=Math.min(1,Math.abs(normalized));
if(motion){const on=hover?.card===card,n=indices[i];
// The hover lift and tilt ease in and out rather than jumping.
card._lift=(card._lift||0)+((on?1:0)-(card._lift||0))*ease;card._hx=(card._hx||0)+((on?hover.x:0)-(card._hx||0))*ease;card._hy=(card._hy||0)+((on?hover.y:0)-(card._hy||0))*ease;
const lift=card._lift,bob=Math.sin(time*.0008+n*1.15)*8,drift=Math.cos(time*.0006+n*.9)*1.3;
card.style.transform=`perspective(1200px) translate3d(0,${(bob+edge*8*(1-lift)-10*lift).toFixed(2)}px,${(-edge*45*(1-lift)+22*lift).toFixed(2)}px) rotateY(${(-normalized*9+card._hx*7).toFixed(2)}deg) rotateX(${(-card._hy*5).toFixed(2)}deg) rotateZ(${(drift+normalized*1.8).toFixed(2)}deg) scale(${(1-edge*.055).toFixed(4)})`;
}else if(card.style.transform!=='none')card.style.transform='none';
const opacity=(1-Math.max(0,edge-.63)*.55).toFixed(2);if(card._opacity!==opacity){card.style.opacity=opacity;card._opacity=opacity;}}
const label=loopCount?`${String(nearest(pos)%loopCount+1).padStart(2,'0')} / ${String(loopCount).padStart(2,'0')}`:'No films yet';
if(label!==lastLabel){positionLabel.textContent=label;lastLabel=label;}}

function tick(time){frame=0;if(document.hidden)return;const dt=Math.min(50,lastTime?time-lastTime:16.7);lastTime=time;
if(mode==='spring'||mode==='wheel')springStep(dt);
shiftLoop();write();decorate(time,dt);
if(mode!=='idle'&&mode!=='held'||motionOK()&&inView)frame=requestAnimationFrame(tick);}
function wake(){if(!frame&&!document.hidden){lastTime=0;frame=requestAnimationFrame(tick);}}
new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;if(inView)wake();},{rootMargin:'100px'}).observe(pin);

/* ---------- input ---------- */
prevButton.addEventListener('click',()=>go(heading()-1));nextButton.addEventListener('click',()=>go(heading()+1)); // one film per press
grid.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const home=copies*loopCount;
go(e.key==='Home'?home:e.key==='End'?home+loopCount-1:heading()+(e.key==='ArrowRight'?1:-1));});
grid.addEventListener('focusin',e=>{if(!keyboardFocus||!e.target.matches('.film-card'))return;const i=cards.indexOf(e.target);if(i>=0)go(i);});
// Trackpad and shift-wheel: follow the input with a quick spring, then settle on the nearest film.
grid.addEventListener('wheel',e=>{if(e.ctrlKey||loopCount<2||pointer)return;const horizontal=Math.abs(e.deltaX)>Math.abs(e.deltaY);if(!horizontal&&!e.shiftKey)return;e.preventDefault();
const delta=(horizontal?e.deltaX:e.deltaY)*(e.deltaMode===1?20:e.deltaMode===2?viewWidth:1);
if(mode!=='wheel'){goal=pos;mode='wheel';response=WHEEL_RESPONSE;}goal+=delta;
if(!motionOK()){pos=goal;vel=0;}
clearTimeout(wheelTimer);wheelTimer=setTimeout(()=>{if(mode!=='wheel')return;if(motionOK())springTo(snapLeft(nearest(goal)));else go(nearest(goal));},140);wake();},{passive:false});

function trackHover(e){const card=e.target.closest('.film-card');if(card){const box=card.getBoundingClientRect();hover={card,x:(e.clientX-box.left)/box.width-.5,y:(e.clientY-box.top)/box.height-.5};}else hover=null;}
// Release speed: least-squares slope of the last 100 ms of finger positions; zero if the finger had come to rest.
function releaseVelocity(samples,upTime){const last=samples[samples.length-1];if(!last||upTime-last.t>60)return 0;const recent=samples.filter(s=>last.t-s.t<=100);if(recent.length<2)return 0;
let mt=0,mx=0;for(const s of recent){mt+=s.t;mx+=s.x;}mt/=recent.length;mx/=recent.length;let num=0,den=0;for(const s of recent){num+=(s.t-mt)*(s.x-mx);den+=(s.t-mt)**2;}
return den<1?0:Math.max(-8,Math.min(8,-num/den));}
grid.addEventListener('pointerdown',e=>{keyboardFocus=false;if(pointer||e.pointerType==='mouse'&&e.button!==0)return;
const moving=(mode==='spring'||mode==='wheel')&&Math.abs(vel)>.03;suppressClick=moving; // a touch that catches the moving rail only stops it
gesture++;clearTimeout(wheelTimer);if(mode!=='idle'){vel=0;mode='held';}
pointer={id:e.pointerId,type:e.pointerType,startX:e.clientX,startY:e.clientY,origin:pos,dragging:false,samples:[]};});
grid.addEventListener('pointermove',e=>{if(!pointer||e.pointerId!==pointer.id){if(e.pointerType!=='touch'&&!pointer)trackHover(e);return;}
const dx=e.clientX-pointer.startX,dy=e.clientY-pointer.startY;
if(!pointer.dragging){if(Math.abs(dx)<(pointer.type==='mouse'?4:8)||pointer.type!=='mouse'&&Math.abs(dy)>Math.abs(dx))return; // vertical swipes belong to the page
pointer.dragging=true;pointer.startX=e.clientX;pointer.origin=pos;suppressClick=true;hover=null;vel=0;mode='drag';grid.classList.add('dragging');try{grid.setPointerCapture(e.pointerId);}catch{}}
const events=e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e];for(const ev of events)pointer.samples.push({t:ev.timeStamp,x:ev.clientX});
while(pointer.samples.length>2&&e.timeStamp-pointer.samples[0].t>150)pointer.samples.shift();
pos=pointer.origin-(e.clientX-pointer.startX);wake();});
function endPointer(e){if(!pointer||e.pointerId!==pointer.id)return;const p=pointer;pointer=null;grid.classList.remove('dragging');
if(p.dragging)settle(e.type==='pointerup'?releaseVelocity(p.samples,e.timeStamp):0);else if(mode==='held')settle();
// Touch taps reach `click` a moment after pointerup, so keep a drag's click suppressed a little longer.
const token=gesture;setTimeout(()=>{if(token===gesture)suppressClick=false;},p.type==='mouse'?0:350);}
window.addEventListener('pointerup',endPointer);window.addEventListener('pointercancel',endPointer);
grid.addEventListener('pointerleave',()=>hover=null);
// Something else moved the rail (focus, find-in-page, assistive tech): adopt it, then settle on a film.
grid.addEventListener('scroll',()=>{const x=grid.scrollLeft;if(Math.abs(x-lastWritten)<=1||pointer)return;pos=lastWritten=x;
if(mode==='idle'||mode==='held'){vel=0;clearTimeout(externalTimer);externalTimer=setTimeout(()=>{if(mode==='idle')settle();},150);}decorate(performance.now(),16);wake();},{passive:true});
// Phones fire resize when the address bar slides on vertical scroll; only a width change needs a re-measure.
window.addEventListener('resize',()=>{const width=root.clientWidth;if(width===layoutWidth)return;layoutWidth=width;syncRail();});
new MutationObserver(syncRail).observe(root,{attributes:true,attributeFilter:['class']});reducedMotion.addEventListener('change',syncRail);document.addEventListener('visibilitychange',wake);
grid.addEventListener('pointerover',e=>{if(e.target.closest('.film-card')){document.querySelector('.cursor').classList.add('active');document.querySelector('.cursor span').textContent='Watch';}});grid.addEventListener('pointerleave',()=>{document.querySelector('.cursor').classList.remove('active');document.querySelector('.cursor span').textContent='Explore';});render();

}
const selectedGrid=document.querySelector('.selected-grid');
if(selectedGrid){selectedGrid.replaceChildren();films.forEach((film,index)=>{if(!film.selected||selectedGrid.children.length>=4)return;const media=window.PortfolioVideo.parseMedia(film.source,location.href);if(!media)return;const link=document.createElement('a');link.className='selected-film';link.href=media.watch||media.url;link.target='_blank';link.rel='noopener';link.dataset.film=index;link.setAttribute('aria-label','Watch selected film: '+film.title);const thumb=document.createElement('div');thumb.className='selected-thumb';const img=document.createElement('img');loadPoster(img,film.poster);const play=document.createElement('span');play.textContent='▶';play.setAttribute('aria-hidden','true');thumb.append(img,play);const format=document.createElement('small');format.textContent=film.format==='landscape'?'16:9 · Horizontal':'9:16 · Vertical';const title=document.createElement('h4');title.textContent=film.title;const focus=document.createElement('p');focus.textContent=film.focus||film.category;const action=document.createElement('span');action.className='selected-action';action.textContent='Watch film ↗';link.append(thumb,format,title,focus,action);selectedGrid.append(link);});document.querySelector('.selected-work').hidden=!selectedGrid.children.length;const browse=document.querySelector('.browse-collection');if(browse)browse.textContent=`Explore all ${published} films ↓`;}
document.querySelectorAll('.selected-film').forEach(link=>link.addEventListener('click',e=>{e.preventDefault();open(Number(link.dataset.film));}));
document.querySelectorAll('.film-row').forEach(setupRow);
})();


