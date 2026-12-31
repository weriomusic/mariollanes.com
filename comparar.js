// Antes y después: una barra por cada .stage. Con ratón, dedo o teclado.
(function(){
 var en=document.documentElement.lang==='en',calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 document.querySelectorAll('.stage').forEach(function(st){
  var c=st.querySelector('.cmp'),f=st.querySelector('.frame'),r=st.querySelector('input'),down=false,raf=0;
  function dim(v){return (.6+.4*Math.min(1,v/40)).toFixed(3)}
  function set(v){v=Math.max(0,Math.min(100,v));r.value=v;r.setAttribute('aria-valuetext',Math.round(v)+(en?'% before':' % antes'));
   c.style.setProperty('--p',v+'%');st.style.setProperty('--oa',dim(v));st.style.setProperty('--od',dim(100-v))}
  function stop(){cancelAnimationFrame(raf);raf=0}
  function at(e){var b=f.getBoundingClientRect();set((e.clientX-b.left)/b.width*100)}
  // En táctil la barra solo se mueve al arrastrar en horizontal o al tocar, para no moverla al bajar por la página.
  var x0=0,tap=false;
  c.addEventListener('pointerdown',function(e){
   if(e.button)return;stop();
   if(e.pointerType==='touch'){x0=e.clientX;tap=true;return}
   e.preventDefault();down=true;c.setPointerCapture(e.pointerId);r.focus({preventScroll:true,focusVisible:false});at(e)});
  c.addEventListener('pointermove',function(e){
   if(tap&&Math.abs(e.clientX-x0)>6){tap=false;down=true;c.setPointerCapture(e.pointerId)}
   if(down)at(e)});
  c.addEventListener('pointerup',function(e){if(tap)at(e);tap=down=false});
  c.addEventListener('pointercancel',function(){tap=down=false});
  r.addEventListener('input',function(){stop();set(+r.value)});
  st.querySelectorAll('.tabs button').forEach(function(b){b.addEventListener('click',function(){
   stop();st.dataset.view=b.dataset.v;
   st.querySelectorAll('.tabs button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});
   st.querySelectorAll('.view').forEach(function(x){x.hidden=!x.classList.contains(b.dataset.v)});set(b.dataset.v==='movil'?50:22)})});
  set(50);
  // La primera vez que se ve, la barra pasa sola del antes al centro: se entiende que se compara.
  if(calm||!('IntersectionObserver' in window))return;
  var io=new IntersectionObserver(function(es){if(!es[0].isIntersecting)return;io.disconnect();
   if(+r.value!==50||down)return;var t0=0;
   raf=requestAnimationFrame(function go(t){t0=t0||t;var k=Math.min(1,(t-t0)/1400),q=1-Math.pow(1-k,4);set(94-44*q);if(k<1)raf=requestAnimationFrame(go)})},{threshold:.6});
  io.observe(c);
 });
})();

// Los esquemas se encienden una vez, al llegar a ellos. El texto se lee siempre, también sin esto.
(function(){
 if(matchMedia('(prefers-reduced-motion:reduce)').matches||!('IntersectionObserver' in window))return;
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;io.unobserve(e.target);
  e.target.classList.replace('wait','go');setTimeout(function(){e.target.classList.add('fin')},2600);})},{rootMargin:'0px 0px -22% 0px',threshold:.15});
 document.querySelectorAll('[data-anim]:not(.sis),.sis>li').forEach(function(x){if(x.getBoundingClientRect().top>innerHeight*.78){x.classList.add('wait');io.observe(x)}});
})();

// Los dibujos de los problemas se mueven solo mientras están en pantalla.
(function(){
 if(matchMedia('(prefers-reduced-motion:reduce)').matches||!('IntersectionObserver' in window))return;
 var io=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('vivo',e.isIntersecting)})},{threshold:.4});
 document.querySelectorAll('.pic').forEach(function(x){io.observe(x)});
})();

// Vídeo sin sonido: arranca al verse, se para al salir y respeta la pausa y el movimiento reducido.
(function(){
 var v=document.querySelector('.vid video');if(!v)return;
 var b=document.querySelector('.play'),en=document.documentElement.lang==='en',calm=matchMedia('(prefers-reduced-motion:reduce)').matches,off=calm;
 function ui(){b.classList.toggle('on',!v.paused);b.setAttribute('aria-label',v.paused?(en?'Play the video':'Reproducir el vídeo'):(en?'Pause the video':'Pausar el vídeo'))}
 function go(){var p=v.play();if(p)p.catch(ui)}
 v.controls=false;b.hidden=false;v.muted=true;ui();
 v.addEventListener('play',ui);v.addEventListener('pause',ui);
 b.addEventListener('click',function(){off=!v.paused;if(off)v.pause();else go()});
 if('IntersectionObserver' in window)new IntersectionObserver(function(es){var e=es[es.length-1];if(!e.isIntersecting)v.pause();else if(!off)go()},{threshold:.35}).observe(v);
})();

// Tarjetas laterales en movil: puntos de posicion y foco de teclado solo cuando hay algo que deslizar.
(function(){
 var en=document.documentElement.lang==='en',mq=matchMedia('(max-width:860px)');
 document.querySelectorAll('.desliza').forEach(function(d){
  var k=[].slice.call(d.children),p=document.createElement('div'),raf=0;p.className='puntos';p.setAttribute('aria-hidden','true');
  k.forEach(function(){p.appendChild(document.createElement('i'))});d.after(p);
  function ui(){raf=0;var m=d.getBoundingClientRect().left+d.clientWidth/2,b=0,min=1e9;
   k.forEach(function(x,i){var r=x.getBoundingClientRect(),z=Math.abs(r.left+r.width/2-m);if(z<min){min=z;b=i}});
   [].forEach.call(p.children,function(x,i){x.classList.toggle('si',i===b)})}
  function modo(){if(mq.matches){d.tabIndex=0;d.setAttribute('aria-label',en?'Swipe sideways to see more':'Desliza a los lados para ver más');ui()}else{d.removeAttribute('tabindex');d.removeAttribute('aria-label')}}
  d.addEventListener('scroll',function(){if(!raf)raf=requestAnimationFrame(ui)},{passive:true});
  mq.addEventListener('change',modo);modo();
 });
})();
