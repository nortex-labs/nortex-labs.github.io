const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const ROOT=document.currentScript.dataset.root, SITE='https://nortex-labs.github.io/';
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- чем смотрят ---------- */
const as=new URLSearchParams(location.search).get('as');   // ?as=android | iphone | windows для проверки
const ua=navigator.userAgent;
const device=as||(/Android/i.test(ua)?'android':/iPhone|iPad|iPod/i.test(ua)?'iphone':'windows');

/* ---------- скачивание: версия берётся с GitHub сама ---------- */
const APPS={
  cat:{repo:'nortex-cat',file:/^NortexCat\.exe$/,ver:'1.5.2',mb:19,label:'Скачать для Windows 11'},
  assist:{repo:'nortex-assist',file:/Setup.*\.exe$/,ver:'1.6.1',mb:19,label:'Скачать для Windows 10 и 11'},
  ask:{repo:'nortex-ask',file:/\.apk$/,ver:'1.1.1',mb:2,label:'Скачать для Android'},
};
for(const [id,a] of Object.entries(APPS)){
  a.page=`https://github.com/nortex-labs/${a.repo}`; a.url=a.page+'/releases/latest'; if(!$(`.get[data-app=${id}]`)) continue;
  drawGet(id);
  fetch(`https://api.github.com/repos/nortex-labs/${a.repo}/releases/latest`).then(r=>r.ok?r.json():null).then(j=>{
    const f=j&&j.assets.find(x=>a.file.test(x.name)); if(!f) return;
    a.ver=j.tag_name.replace(/^v/,''); a.mb=Math.round(f.size/1e6); a.url=f.browser_download_url; drawGet(id);
  }).catch(()=>{});
}
function drawGet(id){
  const a=APPS[id], el=$(`.get[data-app=${id}]`), was=$$('a,button',el).indexOf(document.activeElement), v=`Версия ${a.ver}, ${a.mb} МБ`;
  const link=t=>`<a class="btn" href="${a.url}">${t}</a><small>${v}<br><a href="${a.page}">Код на GitHub</a></small>`;
  if(id==='ask'){
    if(device==='android') el.innerHTML=link(a.label);
    else if(device==='iphone') el.innerHTML=`<small>Nortex Ask работает только на Android 8 и новее.<br><a href="${a.page}">Код на GitHub</a></small>`;
    else el.innerHTML=`<div class="qr"><img src="${ROOT}img/qr-ask.svg" alt="QR-код для скачивания Nortex Ask"><p>Наведи камеру телефона, чтобы скачать<small>Android 8 и новее. ${v}<br><a href="${a.url}">Скачать APK сюда</a></small></p></div>`;
  }else if(device==='windows') el.innerHTML=link(a.label);
  else{
    el.innerHTML=`<button class="btn" type="button">Отправить ссылку на компьютер</button><small>Программа для Windows, на телефоне не запустится.<br>${v}. <a href="${a.page}">Код на GitHub</a></small>`;
    $('.btn',el).onclick=()=>share(SITE+id+'/');
  }
  if(was>=0) $$('a,button',el)[was]?.focus({preventScroll:true});   // кнопку перерисовали, пока на ней стоял фокус
}
async function share(url){
  if(navigator.share){try{await navigator.share({title:'Nortex',url})}catch{} return}
  try{await navigator.clipboard.writeText(url);toast('Ссылка скопирована. Открой её на компьютере.')}catch{toast(url)}
}
let tt; function toast(t){const e=$('#toast');e.textContent=t;e.hidden=false;clearTimeout(tt);tt=setTimeout(()=>e.hidden=true,3500)}

/* ---------- кот ---------- */
const cv=$('#catCv'),cx=cv.getContext('2d'),spot=$('#catSpot'),bubble=$('#bubble'),img=new Image();
const now=new Date(),md=(now.getMonth()+1)*100+now.getDate(),xmas=md>=1220||md<=107;   // как в самой программе: 20 декабря – 7 января
const REST={home:xmas?'newyear':'idle',cat:'idle',assist:'search',ask:'headphones',help:'idle'};
let pos=-60,goal=0,at='home',mood=null,moodEnd=0,frame=0,lastF=0,lastT=0,busy=performance.now(),dir=1;
const hit=document.createElement('button');hit.className='cat-hit';hit.type='button';hit.setAttribute('aria-label','Позвать кота');spot.append(hit);
hit.onclick=()=>{act('meow',1300);say('Мяу')};
function act(n,ms){mood=n;moodEnd=performance.now()+ms;frame=0;busy=performance.now()}
let bt; function say(t,ms=2600){bubble.textContent=t;bubble.hidden=false;
  bubble.style.left='0';const r=bubble.getBoundingClientRect(),o=Math.max(0,10-r.left)-Math.max(0,r.right-innerWidth+10);bubble.style.left=o+'px';
  clearTimeout(bt);bt=setTimeout(()=>bubble.hidden=true,ms)}
function aim(){
  const w=innerWidth;
  if(at==='home') goal=w>940?w*.12:w-64;
  else if(at==='help') goal=w>940?w*.86:w-64;
  else{const r=$(`.bar a[data-for=${at}]`).getBoundingClientRect();goal=w>620?r.left+r.width/2:w-64}
}
function draw(n,flip){
  const a=CAT.a[n],f=a.f[frame%a.f.length],[x,y,w,h,ox]=f;
  cx.clearRect(0,0,cv.width,cv.height);cx.save();cx.translate(cv.width/2,cv.height);if(flip)cx.scale(-1,1);
  cx.drawImage(img,x,y,w,h,ox-a.w/2,-h,w,h);cx.restore();
}
function tick(t){
  const dt=Math.min(.05,(t-lastT)/1000);lastT=t;
  const far=Math.abs(goal-pos)>3; let n;
  if(calm) pos=goal;
  if(far&&!calm&&!(mood&&t<moodEnd)){dir=Math.sign(goal-pos);pos+=dir*Math.min(Math.abs(goal-pos),(innerWidth>940?230:150)*dt);n='walk'}
  else if(mood&&t<moodEnd) n=mood; else {mood=null;n=t-busy>40000?'sleep':REST[at]}
  if(t-lastF>(n==='walk'?95:n==='sleep'?520:230)){frame++;lastF=t}
  spot.style.transform=`translateX(${pos}px)`;
  draw(n,n==='walk'&&dir<0);
  if(!calm) requestAnimationFrame(tick);
}
img.onload=()=>{aim();requestAnimationFrame(tick)};img.src=ROOT+'img/cat.webp';
addEventListener('resize',()=>{aim();if(calm)tick(performance.now())});
for(const e of ['scroll','pointermove','keydown']) addEventListener(e,()=>busy=performance.now(),{passive:true});

/* ---------- где мы на странице ---------- */
const seen=new IntersectionObserver(es=>{for(const e of es) if(e.isIntersecting){
  at=e.target.dataset.at;aim();
  $$('.bar a').forEach(a=>a.dataset.for===at?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
  if(calm&&img.complete)tick(performance.now());
}},{rootMargin:'-48% 0px -48% 0px'});
$$('[data-at]').forEach(s=>seen.observe(s));
addEventListener('keyup',e=>{const f=document.activeElement;if(e.key==='Tab'&&f!==document.body&&!f.closest('.bar'))f.scrollIntoView({block:'nearest'})});   // Tab: не прятать кнопку под нижней панелью
function clock(){const d=new Date();$('#clock').textContent=d.toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'})+'\n'+d.toLocaleDateString('ru')}
clock();setInterval(clock,10000);

/* ---------- раскладка и опечатки ---------- */
const EN="qwertyuiop[]asdfghjkl;'zxcvbnm,.`",RU="йцукенгшщзхъфывапролджэячсмитьбюё";
const toRu={},toEn={};[...EN].forEach((c,i)=>{toRu[c]=RU[i];toEn[RU[i]]=c});
for(const [a,b] of [['{','Х'],['}','Ъ'],[':','Ж'],['"','Э'],['<','Б'],['>','Ю'],['~','Ё']]) toRu[a]=b;
const swap=(w,m)=>[...w].map(c=>m[c]??(m[c.toLowerCase()]?m[c.toLowerCase()].toUpperCase():c)).join('');
const ENG=new Set('hello hi ok okay yes no the a i you cat cats nortex assist ask windows android google youtube github steam discord telegram tiktok claude chatgpt gemini groq game play good bye thanks please love music video what how are is it test'.split(' '));
const WHOLE=new Set('люблю сплю думаю знаю хочу работаю делаю играю читаю смотрю понимаю'.split(' '));
const TYPO={'приет':'привет','првиет':'привет','превет':'привет','привте':'привет','приветт':'привет','спосибо':'спасибо','спасбо':'спасибо','спасиб':'спасибо','пожалуста':'пожалуйста','пажалуйста':'пожалуйста','извени':'извини','сдесь':'здесь','вообщем':'в общем','вобщем':'в общем','севодня':'сегодня','сегоня':'сегодня','завтро':'завтра','харашо':'хорошо','хорощо':'хорошо','кагда':'когда','досвидания':'до свидания','молко':'молоко','вопрсо':'вопрос','преподователь':'преподаватель','програма':'программа','кампьютер':'компьютер','компютер':'компьютер','нейросет':'нейросеть','скачть':'скачать','роботает':'работает','незнаю':'не знаю','здраствуйте':'здравствуйте'};
function fixWord(w){
  if(/[\d@/\\]/.test(w)) return w;
  if(/[a-z]/i.test(w)&&!/[а-яё]/i.test(w)){
    const all=swap(w,toRu); if(WHOLE.has(all.toLowerCase())) return all;
    const [,core,tail]=w.match(/^(.*?)([,.!?]*)$/);
    if(ENG.has(core.toLowerCase())) return w;
    const r=swap(core,toRu),v=(r.match(/[аеёиоуыэюя]/gi)||[]).length;
    if(!v&&r.length>1||r.length>3&&v/r.length<.2||/^[ьъы]/i.test(r)) return w;
    return r+tail;
  }
  const [,core,tail]=w.match(/^(.*?)([,.!?]*)$/),low=core.toLowerCase();
  const e=swap(low,toEn); if(core&&ENG.has(e)) return e+tail;
  const t=TYPO[low]; return t?(core[0]!==low[0]?t[0].toUpperCase()+t.slice(1):t)+tail:w;
}
if($('#typo')){
const inp=$('#typo'),log=$('#log');let it,typing;
function fix(){
  const was=inp.value,out=was.split(/(\s+)/).map(p=>/\s/.test(p)?p:fixWord(p)).join('');
  if(out===was||!was.trim()) return;
  inp.value=out;inp.classList.remove('fixed');void inp.offsetWidth;inp.classList.add('fixed');
  log.textContent='Было: ';const s=document.createElement('s');s.textContent=was.trim();const b=document.createElement('b');b.textContent=out.trim();log.append(s,'. Стало: ',b,'.');
  act('happy',1500);say('Исправил');
}
inp.addEventListener('input',()=>{clearInterval(typing);if(!(mood==='type'&&performance.now()<moodEnd))act('type',900);else moodEnd=performance.now()+900;clearTimeout(it);it=setTimeout(fix,750)});
$$('[data-type]').forEach(b=>b.onclick=()=>{
  clearInterval(typing);clearTimeout(it);const t=b.dataset.type;
  if(calm){inp.value=t;return fix()}
  inp.value='';let i=0;act('type',t.length*70+700);
  typing=setInterval(()=>{inp.value=t.slice(0,++i);if(i>=t.length){clearInterval(typing);it=setTimeout(fix,600)}},70);
});
}

/* ---------- выделение ---------- */
const ANS={
  eq:{text:'Реши уравнение x² − 4x − 5 = 0',ask:'x = 5 и x = −1. Дискриминант равен 36.',tr:'Solve the equation x² − 4x − 5 = 0'},
  en:{text:'The early bird gets the worm, but the second mouse gets the cheese.',ask:'Это шутка: первым быть не всегда выгодно. Первая мышь попадает в мышеловку, а сыр достаётся второй.',tr:'Ранняя пташка ловит червяка, зато сыр достаётся второй мышке.'},
  er:{text:'Не удалось открыть файл. Код ошибки: 0x80070005',ask:'Это «Отказано в доступе»: не хватает прав на файл. Запусти программу от имени администратора или проверь права в свойствах файла.',tr:'Could not open the file. Error code: 0x80070005'},
};
if($('#stage')){
const stage=$('#stage'),sel=$('#sel'),box=$('#box'),ans=$('#ans');let from=null,cur=null,dragged=false,handled=false;
const place=(x,y,w,h)=>Object.assign(sel.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
function clearSel(){sel.hidden=box.hidden=ans.hidden=true;cur=null}
function pick(id){
  const it=$(`.item[data-id=${id}]`),p=8;cur=id;ans.hidden=true;sel.hidden=box.hidden=false;
  place(it.offsetLeft-p+4,it.offsetTop-p+4,it.offsetWidth+p,it.offsetHeight+p);putBox();
}
function putBox(){
  const t=sel.offsetTop,h=sel.offsetHeight,H=stage.clientHeight,b=box.offsetHeight;
  let y=t+h+14;if(y+b>H-8)y=t-b-14;if(y<8)y=Math.max(8,H-b-8);
  box.style.top=y+'px';box.style.left=Math.max(10,Math.min(sel.offsetLeft,stage.clientWidth-box.offsetWidth-10))+'px';
}
const at2=e=>{const r=stage.getBoundingClientRect();return[Math.max(6,Math.min(r.width-6,e.clientX-r.left)),Math.max(6,Math.min(r.height-6,e.clientY-r.top))]};
stage.addEventListener('pointerdown',e=>{handled=false;if(e.target.closest('.ask-box')||e.pointerType==='touch'||e.button)return;clearSel();from=at2(e);dragged=false;stage.setPointerCapture(e.pointerId);e.preventDefault()});
stage.addEventListener('pointermove',e=>{if(!from)return;const[x,y]=at2(e),w=Math.abs(x-from[0]),h=Math.abs(y-from[1]);if(w+h<14&&!dragged)return;dragged=true;sel.hidden=false;place(Math.min(x,from[0]),Math.min(y,from[1]),w,h)});
stage.addEventListener('pointerup',e=>{
  if(!from)return;handled=true;const[x,y]=at2(e),a={l:Math.min(x,from[0]),t:Math.min(y,from[1]),r:Math.max(x,from[0])+1,b:Math.max(y,from[1])+1};from=null;
  let best=null,area=0;for(const i of $$('.item',stage)){const l=i.offsetLeft,t=i.offsetTop,o=Math.max(0,Math.min(a.r,l+i.offsetWidth)-Math.max(a.l,l))*Math.max(0,Math.min(a.b,t+i.offsetHeight)-Math.max(a.t,t));if(o>area){area=o;best=i.dataset.id}}
  if(best)pick(best);else{clearSel();if(dragged)say('Тут пусто. Обведи задачу')}
});
stage.addEventListener('pointercancel',()=>{from=null;clearSel()});
$$('.item',stage).forEach(i=>i.addEventListener('click',e=>{if(!dragged)pick(i.dataset.id);dragged=false}));
stage.addEventListener('click',e=>{if(e.target===stage&&!dragged&&!handled)clearSel();dragged=handled=false});   // мышь уже разобрана в pointerup
addEventListener('keydown',e=>{if(e.key!=='Escape')return;const back=box.contains(document.activeElement)&&$(`.item[data-id=${cur}]`);clearSel();if(back)back.focus()});
$$('.acts button').forEach(b=>b.onclick=async()=>{
  const a=ANS[cur];if(!a)return;let t=a[b.dataset.act];
  if(b.dataset.act==='copy'){try{await navigator.clipboard.writeText(a.text);t='Текст скопирован. Вставь его куда угодно.'}catch{t=a.text}}
  ans.textContent=t;ans.hidden=false;putBox();
});
}

/* ---------- ролики в телефоне ---------- */
$$('[data-clip]').forEach(b=>b.onclick=()=>{
  $$('[data-clip]').forEach(x=>x.setAttribute('aria-pressed',x===b));
  const c=$('#clip');c.src=`${ROOT}img/ask-${b.dataset.clip}.webp`;c.alt=b.dataset.clip==='demo'?'Вопрос голосом и ответ поверх рабочего стола телефона':'Задача обведена пальцем на экране, под ней ответ';
});
