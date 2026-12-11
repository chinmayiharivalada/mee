(function(){
  var rm=matchMedia('(prefers-reduced-motion: reduce)').matches,B=document.body;
  var NAMES={home:'Home',about:'About',skills:'Skills',projects:'Projects',education:'Education',activities:'Activities',contact:'Contact'};
  var hero=document.querySelector('.hero'),pages=[].slice.call(document.querySelectorAll('.page')),
      hdr=document.querySelector('header'),hi=document.querySelector('.hero-in'),links=[].slice.call(document.querySelectorAll('nav a')),
      cur='home',last=0,tick=false;

  // loader
  var loader=document.getElementById('loader'),count=document.getElementById('count');
  function finish(){loader.classList.add('done');B.classList.add('ready');setTimeout(function(){loader.style.display='none'},1000)}
  if(rm){finish()}else{
    var s=null,dur=1500;
    (function tick(t){if(s===null)s=t;var p=Math.min((t-s)/dur,1);
      count.firstChild.nodeValue=Math.round(100*(1-Math.pow(1-p,3)));
      if(p<1)requestAnimationFrame(tick);else setTimeout(finish,250)})(performance.now());
  }

  // reveal (replays every time a page opens)
  var io=null;
  if('IntersectionObserver' in window&&!rm){
    io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var el=e.target;el.classList.add('in');io.unobserve(el);setTimeout(function(){el.style.transitionDelay='0s'},1500)}})},{threshold:.15});
  }
  function prep(root){
    var seen=new Map();
    [].forEach.call(root.querySelectorAll('.reveal'),function(el){
      var p=el.parentNode,n=seen.get(p)||0;seen.set(p,n+1);
      if(!io){el.classList.add('in');return}
      el.classList.remove('in');el.style.transitionDelay=Math.min(n,5)*.07+'s';io.observe(el);
    });
  }

  // back buttons
  pages.forEach(function(p){
    var a=document.createElement('a');a.className='back';a.href='#home';a.textContent='← Back home';
    (p.querySelector('.in')||p).insertBefore(a,(p.querySelector('.in')||p).firstChild);
  });

  // show one view
  function render(id){
    cur=id;var home=id==='home',pg=document.getElementById(id);
    hero.classList.toggle('hide',!home);
    pages.forEach(function(p){p.classList.toggle('active',p.id===id)});
    links.forEach(function(a){a.classList.toggle('on',a.getAttribute('href')==='#'+id)});
    hdr.classList.toggle('onband',!home&&pg.classList.contains('band'));
    hdr.classList.remove('hide');
    scrollTo({top:0,behavior:'instant'});last=0;
    if(home){hi.style.transform='';hi.style.opacity=1}else prep(pg);
    onScroll();
  }

  // crimson wipe between views
  var canAnim=!rm&&Element.prototype.animate,busy=false,ease='cubic-bezier(.77,0,.18,1)',w,lab;
  if(canAnim){w=document.createElement('div');w.id='wipe';w.setAttribute('aria-hidden','true');w.innerHTML='<span></span>';B.appendChild(w);lab=w.firstChild}
  function go(id,push){
    if(busy||!NAMES[id])return;
    if(id===cur){scrollTo({top:0,behavior:'smooth'});return}
    if(push!==false){try{history.pushState(null,'','#'+id)}catch(x){}}
    if(!canAnim){render(id);return}
    busy=true;lab.textContent=NAMES[id];w.style.display='grid';
    lab.animate([{transform:'translateY(70px)',opacity:0},{transform:'none',opacity:1}],{duration:560,delay:140,easing:'cubic-bezier(.2,.8,.2,1)',fill:'both'});
    var a=w.animate([{clipPath:'inset(100% 0 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:520,easing:ease,fill:'forwards'});
    a.onfinish=function(){
      render(id);
      var o=w.animate([{clipPath:'inset(0 0 0 0)'},{clipPath:'inset(0 0 100% 0)'}],{duration:520,delay:220,easing:ease,fill:'forwards'});
      o.onfinish=function(){w.style.display='none';a.cancel();o.cancel();busy=false};
    };
  }
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a)return;
    var id=a.getAttribute('href').slice(1);if(!NAMES[id])return;
    e.preventDefault();go(id);
  });
  addEventListener('popstate',function(){var id=location.hash.slice(1)||'home';go(NAMES[id]?id:'home',false)});

  // theme
  var root=document.documentElement,dark=false;
  document.getElementById('theme').addEventListener('click',function(){dark=!dark;root.setAttribute('data-theme',dark?'dark':'light')});

  // mobile menu
  var mb=document.getElementById('menu');
  function set(o){B.classList.toggle('open',o);mb.setAttribute('aria-expanded',o);mb.setAttribute('aria-label',o?'Close menu':'Open menu');mb.textContent=o?'Close':'Menu'}
  mb.addEventListener('click',function(){set(!B.classList.contains('open'))});
  [].forEach.call(document.querySelectorAll('#mnav a'),function(a){a.addEventListener('click',function(){set(false)})});
  addEventListener('keydown',function(e){if(e.key==='Escape')set(false)});
  addEventListener('resize',function(){if(innerWidth>900)set(false)});

  // scroll bar, hero parallax, smart header (home only)
  var bar=document.createElement('div');bar.id='bar';B.appendChild(bar);
  function onScroll(){
    var y=scrollY,h=document.documentElement.scrollHeight-innerHeight;
    bar.style.transform='scaleX('+(h>0?Math.min(y/h,1):0)+')';
    if(cur==='home'){
      if(!rm&&y<innerHeight*1.2){hi.style.transform='translate3d(0,'+(y*.22)+'px,0)';hi.style.opacity=Math.max(0,1-y/(innerHeight*.85))}
      hdr.classList.toggle('solid',y>innerHeight*.8);
      if(!B.classList.contains('open'))hdr.classList.toggle('hide',y>160&&y>last);
    }else{hdr.classList.add('solid');hdr.classList.remove('hide')}
    last=y;tick=false;
  }
  addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(onScroll)}},{passive:true});

  // open the page named in the URL, if any
  var first=location.hash.slice(1);render(NAMES[first]?first:'home');
})();
