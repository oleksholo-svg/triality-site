// Эффекты поверх сайта: дым, реагирующий на мышь, буквы заголовков, шторка при переходе по меню.
// Отдельно от script.js: если тут что-то сломается, остальной сайт работает как раньше.
// Включены у всех, даже при «уменьшить движение» в системе: так решил владелец сайта.
(function(){
const html=document.documentElement;
const mouse=matchMedia('(hover:hover) and (pointer:fine)').matches;

const downloadCount=document.getElementById('dlCount');
if(downloadCount){
  fetch('/perekup-download-count.txt',{cache:'no-store'})
    .then(response=>response.ok?response.text():null)
    .then(value=>{
      const count=value?.trim();
      if(!/^\d+$/.test(count||''))return;
      const n=Number(count);
      if(!Number.isSafeInteger(n))return;
      const last=n%10,lastTwo=n%100;
      const word=last===1&&lastTwo!==11?'скачивание':last>=2&&last<=4&&(lastTwo<12||lastTwo>14)?'скачивания':'скачиваний';
      downloadCount.querySelector('b').textContent=n.toLocaleString('ru-RU');
      downloadCount.querySelector('.w').textContent=word;
      downloadCount.hidden=false;
      requestAnimationFrame(()=>requestAnimationFrame(()=>downloadCount.classList.add('on')));
    }).catch(()=>{});
}
const scene=document.createElement('div');
scene.className='fx-scene';scene.setAttribute('aria-hidden','true');
document.body.append(scene);
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
if(mouse&&!reducedMotion.matches){
  const shards=document.createElement('div');
  shards.className='fx-shards';shards.setAttribute('aria-hidden','true');
  document.body.append(shards);
  for(const arrow of document.querySelectorAll('.fx-next')){
    arrow.addEventListener('pointerenter',e=>{
      if(e.pointerType!=='mouse'||reducedMotion.matches)return;
      shards.replaceChildren();
      for(let i=0;i<24;i++){
        const shard=document.createElement('i');
        const x=(i*37%101)/100;
        const size=7+(i*13%26);
        shard.className='fx-shard';
        shard.style.cssText=`left:${x*100}%;top:${60+i*19%29}%;width:${size}px`;
        shards.append(shard);
        const drift=(x-.5)*Math.min(innerWidth,760)*.48;
        const rise=(.3+(i*11%41)/100)*innerHeight;
        const animation=shard.animate([
          {opacity:0,transform:'translate(0,0) rotate(0deg) scale(.45)'},
          {opacity:.46,offset:.18},
          {opacity:.3,offset:.55},
          {opacity:0,transform:`translate(${drift}px,${-rise}px) rotate(${i%2?175:-145}deg) scale(1.12)`}
        ],{duration:1050+i*29,delay:i%6*55,easing:'ease-out'});
        animation.finished.then(()=>shard.remove(),()=>shard.remove());
      }
    });
  }
}
scene.addEventListener('animationend',e=>{
  if(e.animationName==='fxSceneCross')scene.classList.remove('fx-scene-cross');
});
document.addEventListener('click',e=>{
  if(!e.target.closest('.fx-next')||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  if(reducedMotion.matches)return;
  scene.classList.remove('fx-scene-cross');scene.offsetWidth;scene.classList.add('fx-scene-cross');
});

// ===== Шапка и положение на странице =====
const header=document.querySelector('header');
const progress=document.createElement('div');
progress.className='fx-progress';progress.setAttribute('aria-hidden','true');
header.append(progress);
const homeLinks=[...header.querySelectorAll('.nav nav a,.mnav a')].filter(link=>link.hash&&link.pathname===location.pathname);
const joinSection=document.querySelector('main > section#join');
if(joinSection)homeLinks.push(...header.querySelectorAll('a[href="/join"]'));
const menuSections=[...new Set(homeLinks.map(link=>link.hash||'#join'))]
  .map(hash=>document.querySelector(hash)).filter(Boolean);
let pageFrame=0,currentSection;
function updateHeader(){
  pageFrame=0;
  const y=window.scrollY;
  const scrollRange=html.scrollHeight-html.clientHeight;
  progress.style.transform=`scaleX(${scrollRange>0?Math.min(1,Math.max(0,y/scrollRange)):0})`;
  const threshold=header.offsetHeight+120;
  const active=menuSections.findLast(section=>section.getBoundingClientRect().top<=threshold);
  if(active!==currentSection){
    currentSection=active;
    for(const link of homeLinks){
      if((link.hash||'#join')===`#${active?.id}`)link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
  }
  const compact=header.classList.contains('fx-compact');
  if(!compact&&y>96)header.classList.add('fx-compact');
  if(compact&&y<48)header.classList.remove('fx-compact');
}
function scheduleHeader(){
  if(!pageFrame)pageFrame=requestAnimationFrame(updateHeader);
}
addEventListener('scroll',scheduleHeader,{passive:true});
addEventListener('resize',scheduleHeader);
addEventListener('pageshow',scheduleHeader);
if('ResizeObserver' in window)new ResizeObserver(scheduleHeader).observe(document.body);
scheduleHeader();

// ===== Линии под заголовками разделов =====
const lines=document.querySelectorAll('.shead,.join h2,.final h2');
if('IntersectionObserver' in window){
  const lineObserver=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(!isIntersecting)continue;
      target.classList.add('fx-line-visible');
      lineObserver.unobserve(target);
    }
  },{threshold:.2});
  lines.forEach(line=>lineObserver.observe(line));
}else lines.forEach(line=>line.classList.add('fx-line-visible'));

// ===== Буквы заголовков секций =====
const heads=document.querySelectorAll('.shead h2,.join h2');
heads.forEach(h=>{
  const txt=h.textContent;
  h.setAttribute('aria-label',txt);
  h.innerHTML=[...txt].map((c,i)=>`<span class="fx-ch" aria-hidden="true" style="--i:${i}">${c}</span>`).join('');
  h.classList.add('fx-split');
});
if('IntersectionObserver' in window){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('fx-in');io.unobserve(e.target)}}),{threshold:.4});
  heads.forEach(h=>io.observe(h));
}else heads.forEach(h=>h.classList.add('fx-in'));

// ===== Шторка при переходе по пунктам меню =====
const cur=document.createElement('div');
cur.className='fx-curtain';cur.setAttribute('aria-hidden','true');cur.innerHTML='<b>TRIALITY</b>';
document.body.appendChild(cur);
let busy=false;
const curtainKey='trialityCurtainTarget';
function resetCurtain(){
  cur.style.transition='none';cur.classList.remove('in','out','ready');cur.offsetWidth;cur.style.transition='';busy=false;
}
async function moveCurtain(state){
  cur.classList.add(state);
  const animation=cur.getAnimations?.().find(item=>item.transitionProperty==='clip-path');
  await animation?.finished.catch(()=>{});
}
async function revealPage(){
  await moveCurtain('out');
  resetCurtain();
}
function scrollToSection(section){
  section.scrollIntoView({behavior:'instant',block:'start'});
  section.classList.add('fx-scroll-target');
  if(!section.hasAttribute('tabindex'))section.setAttribute('tabindex','-1');
  section.focus({preventScroll:true});
}
try{
  const incoming=sessionStorage.getItem(curtainKey)===location.href;
  sessionStorage.removeItem(curtainKey);
  if(incoming){
    busy=true;
    cur.style.transition='none';cur.classList.add('in','ready');cur.offsetWidth;cur.style.transition='';
    html.classList.remove('fx-arriving');
    requestAnimationFrame(()=>{
      const section=document.getElementById(location.hash.slice(1));
      if(section)scrollToSection(section);
      revealPage();
    });
  }
}catch(e){}
addEventListener('pageshow',e=>{if(e.persisted)resetCurtain()});
document.addEventListener('click',async e=>{
  const a=e.target.closest('a[href^="#"]:not(.fx-next), .nav nav a, .mnav a, a[data-fx-link]');
  if(!a||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||a.target||a.hasAttribute('download'))return;
  const url=new URL(a.href);
  if(url.origin!==location.origin)return;
  const samePage=url.pathname===location.pathname&&url.search===location.search;
  const id=url.hash.slice(1),t=samePage&&id&&document.getElementById(id);
  if(samePage&&!t){
    if(a.getAttribute('aria-current')==='page')e.preventDefault();
    return;
  }
  e.preventDefault(); // обработчик мобильного меню в script.js всё равно срабатывает и закрывает меню
  if(busy)return;
  busy=true;
  await moveCurtain('in');
  if(!samePage){
    try{sessionStorage.setItem(curtainKey,url.href)}catch(e){}
    location.assign(url.href);
    return;
  }
  scrollToSection(t);
  if(location.hash!==url.hash)history.pushState(null,'',url.hash);
  revealPage();
});

// ===== Дым на фоне всего сайта =====
// Текстура дыма рисуется один раз и используется для обоих слоёв.
// Узор всегда один и тот же (seed 27 подобран вручную), появляется сразу после интро.
function smoke(){
  const S=256,c=document.createElement('canvas');c.width=c.height=S;
  const g=c.getContext('2d'),img=g.createImageData(S,S),d=img.data;
  // бесшовный value-noise: решётка с периодом p, чтобы текстура стыковалась при повторе
  let sd=27;const rnd=()=>{sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const R=new Float32Array(64*64).map(rnd);
  const sm=t=>t*t*(3-2*t);
  const noise=(x,y,p)=>{const xi=Math.floor(x),yi=Math.floor(y),fx=sm(x-xi),fy=sm(y-yi),
    v=(i,j)=>R[((yi+j)%p)*64+(xi+i)%p];
    return v(0,0)+(v(1,0)-v(0,0))*fx+(v(0,1)-v(0,0))*fy+(v(0,0)-v(1,0)-v(0,1)+v(1,1))*fx*fy};
  const fbm=(x,y)=>{let s=0,a=.5,p=2;for(let o=0;o<6;o++){s+=a*noise(x*p,y*p,p);a*=.5;p*=2}return s};
  const W=new Float32Array(S*S);let lo=1e9,hi=-1e9;
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){
    const u=x/S,v=y/S,w=fbm(u+.3*fbm(u,v),v+.3*fbm(v+.5,u+.5)); // искривление даёт «струйки»
    W[y*S+x]=w;if(w<lo)lo=w;if(w>hi)hi=w;
  }
  for(let j=0;j<S*S;j++){
    const k=Math.max(0,(W[j]-lo)/(hi-lo)-.45)/.55,i=j*4;
    d[i]=150+k*90;d[i+1]=60+k*80;d[i+2]=230;d[i+3]=Math.pow(k,1.4)*255;
  }
  g.putImageData(img,0,0);
  const url=c.toDataURL();
  const box=document.createElement('div');box.className='fx-smoke';box.setAttribute('aria-hidden','true');
  box.innerHTML='<i></i><i></i>';
  box.querySelectorAll('i').forEach(i=>i.style.backgroundImage=`url(${url})`);
  document.body.prepend(box);
  if(!reducedMotion.matches)displaceSmoke(box,c);
}

function displaceSmoke(box,texture){
  const canvas=document.createElement('canvas');
  const gl=canvas.getContext('webgl',{antialias:false,depth:false,premultipliedAlpha:false});
  if(!gl)return;
  const program=gl.createProgram();
  const vertex=`
    attribute vec2 position;
    varying vec2 uv;
    void main(){uv=position*.5+.5;gl_Position=vec4(position,0.,1.);}
  `;
  const fragment=`
    precision mediump float;
    varying vec2 uv;
    uniform sampler2D smokeTexture;
    uniform vec2 viewport;
    uniform float time;
    uniform vec2 scrollPhase;
    uniform vec2 plumes[2];
    uniform vec4 trail[5];
    void main(){
      vec2 p=vec2(uv.x,1.-uv.y)*viewport;
      vec2 offset=vec2(0.);
      float clearing=0.;
      for(int i=0;i<5;i++){
        if(trail[i].w<.01)continue;
        vec2 d=p-trail[i].xy;
        vec2 forward=vec2(cos(trail[i].z),sin(trail[i].z));
        vec2 normal=vec2(-forward.y,forward.x);
        float along=dot(d,forward);
        float across=dot(d,normal);
        float distanceToWake=length(vec2(along*.58,across));
        float strength=trail[i].w;
        float influence=(1.-smoothstep(12.,138.,distanceToWake))*strength;
        float side=clamp(across/19.,-1.,1.);
        float curl=sin(along*.043+time*3.)*side;
        offset+=influence*(d/max(length(d),18.)*24.+normal*side*63.+forward*curl*32.);
        float width=10.+55.*strength;
        clearing=max(clearing,(1.-smoothstep(width*.18,width,distanceToWake))*strength);
      }
      // Пространственная фаза заставляет соседние струи двигаться независимо.
      vec2 localA=vec2(sin(p.y*.009+p.x*.004+time*.52),cos(p.x*.007-p.y*.003-time*.43))*91.;
      vec2 localB=vec2(cos(p.y*.005-p.x*.002+time*.29),sin(p.x*.005+p.y*.004+time*.36))*119.;
      vec2 nearPoint=p-offset+localA+vec2(0.,scrollPhase.x);
      vec2 farPoint=p-offset*.59+localB+vec2(0.,scrollPhase.y);
      vec4 nearSmoke=texture2D(smokeTexture,nearPoint/640.);
      vec4 farSmoke=texture2D(smokeTexture,farPoint/1160.+.33);
      float fill=texture2D(smokeTexture,(farPoint-.65*localA)/1160.+vec2(.71,.12)).a;
      float nearAlpha=nearSmoke.a*.48;
      float farAlpha=farSmoke.a*.34;
      float fineSmoke=.30+fill*.16;
      vec3 color=(nearSmoke.rgb*nearAlpha+farSmoke.rgb*farAlpha+vec3(.49,.19,.68)*fineSmoke)
        /(nearAlpha+farAlpha+fineSmoke);
      float density=1.-(1.-nearAlpha)*(1.-farAlpha)*(1.-fineSmoke);
      float passing=0.;
      for(int i=0;i<2;i++){
        float age=plumes[i].y;
        if(age>=1.)continue;
        vec2 center=vec2(plumes[i].x,viewport.y*(1.13-1.22*age));
        vec2 d=(p-center)/vec2(min(410.,viewport.x*.58),viewport.y*.24);
        float envelope=1.-smoothstep(.08,1.,length(d));
        float fade=smoothstep(0.,.16,age)*(1.-smoothstep(.63,1.,age));
        passing+=envelope*fade*texture2D(smokeTexture,(p-center+localB*.38)/490.+.5).a*.24;
      }
      gl_FragColor=vec4(color,(density+passing)*(1.-clearing*.84));
    }
  `;
  for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))return;
    gl.attachShader(program,shader);gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;
  gl.useProgram(program);
  const vertices=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,vertices);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const position=gl.getAttribLocation(program,'position');
  gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,texture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  const viewport=gl.getUniformLocation(program,'viewport');
  const time=gl.getUniformLocation(program,'time');
  const scrollPhase=gl.getUniformLocation(program,'scrollPhase');
  const plumes=gl.getUniformLocation(program,'plumes[0]');
  const trail=gl.getUniformLocation(program,'trail[0]');
  const packed=new Float32Array(20);
  const plumeData=new Float32Array([0,1,0,1]);
  const rises=[];
  const wakes=[];
  const wakeDuration=1150,riseDuration=1350;
  let pointer,frame=0,lastDraw=-Infinity,lastScroll=-1;
  const started=performance.now();
  function track(event){
    if(event.pointerType!=='mouse'||reducedMotion.matches)return;
    const {clientX:x,clientY:y}=event;
    if(!pointer){pointer={x,y};return}
    const dx=x-pointer.x,dy=y-pointer.y;
    if(Math.hypot(dx,dy)<22)return;
    pointer={x,y};
    wakes.unshift({x,y,angle:Math.atan2(dy,dx),at:performance.now()});
    if(wakes.length>5)wakes.pop();
  }
  function resize(){
    const scale=Math.min(.6,960/innerWidth,540/innerHeight);
    canvas.width=Math.max(1,Math.round(innerWidth*scale));
    canvas.height=Math.max(1,Math.round(innerHeight*scale));
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.uniform2f(viewport,innerWidth,innerHeight);
  }
  function liftSmoke(event){
    const arrow=event.target.closest('.fx-next');
    if(event.pointerType!=='mouse'||!arrow||arrow.contains(event.relatedTarget))return;
    const now=performance.now();
    if(rises.length&&now-rises.at(-1).at>=riseDuration)rises.pop();
    if(rises.length===2)return;
    const rect=arrow.getBoundingClientRect();
    rises.unshift({x:rect.left+rect.width*.5,at:now});
  }
  function render(now){
    frame=requestAnimationFrame(render);
    const y=Math.max(0,window.scrollY);
    const moving=(wakes.length&&now-wakes[0].at<wakeDuration)||(rises.length&&now-rises[0].at<riseDuration)||y!==lastScroll;
    if(now-lastDraw<(moving?15:32))return;
    lastDraw=now;
    lastScroll=y;
    packed.fill(0);
    wakes.forEach(({x,y,angle,at},index)=>{
      const strength=Math.max(0,Math.min(1,1-(now-at)/wakeDuration));
      packed.set([x,y,angle,strength],index*4);
    });
    plumeData[1]=plumeData[3]=1;
    rises.forEach(({x,at},index)=>{
      plumeData[index*2]=x;
      plumeData[index*2+1]=Math.max(0,Math.min(1,(now-at)/riseDuration));
    });
    gl.uniform1f(time,((now-started)/1000)%(200*Math.PI));
    gl.uniform2f(scrollPhase,(y*.46)%640,(y*.23)%1160);
    gl.uniform2fv(plumes,plumeData);
    gl.uniform4fv(trail,packed);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  }
  function sync(){
    cancelAnimationFrame(frame);
    if(!document.hidden&&!reducedMotion.matches)frame=requestAnimationFrame(render);
    box.classList.toggle('fx-smoke-rendered',!reducedMotion.matches);
  }
  canvas.addEventListener('webglcontextlost',()=>{
    cancelAnimationFrame(frame);box.classList.remove('fx-smoke-rendered');canvas.remove();
    removeEventListener('resize',resize);removeEventListener('pointermove',track);
    document.removeEventListener('pointerover',liftSmoke);
    document.removeEventListener('visibilitychange',sync);reducedMotion.removeEventListener('change',sync);
  },{once:true});
  box.append(canvas);resize();sync();
  addEventListener('resize',resize);
  addEventListener('pointermove',track,{passive:true});
  document.addEventListener('pointerover',liftSmoke,{passive:true});
  addEventListener('pointerout',e=>{if(!e.relatedTarget)pointer=undefined});
  document.addEventListener('visibilitychange',sync);
  reducedMotion.addEventListener('change',sync);
}
// intro.js ставит html.iv, пока идёт интро-видео, и шлёт событие introdone в конце
if(html.classList.contains('iv'))document.addEventListener('introdone',smoke,{once:true});else smoke();

})();
