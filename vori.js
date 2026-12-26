(function(){
var d=document,h=d.documentElement,$=function(s,c){return(c||d).querySelector(s)},$$=function(s,c){return[].slice.call((c||d).querySelectorAll(s))};
var calma=matchMedia('(prefers-reduced-motion: reduce)');

/* Guía de tonos: cruza por delante de la sonrisa y se para en el tuyo.
   s = pieza que está bajo los dientes, de fuera (-1.7) a Nata (4). Solo transform y opacity. */
var guia=$('.guia'),escena=$('.escena'),tira=$('.tira'),panel=$('.panel'),pes=$$('.pes'),nom=$$('.pes b'),pieg=$('.escena>p'),rad=$$('.pes input');
var FIN=4,meta=0,p=0,elegida=FIN,cur=FIN,paso=0,baja=0,sube=0,arco=0,vivo=false,raf=0,antes=0;
function alta(){return innerWidth<=960&&innerHeight>=560} /* composición vertical: móvil de pie y tableta */
function lim(x){return x<0?0:x>1?1:x}
function mide(){
  var a=pes[0].offsetWidth,m=alta(),c=getComputedStyle(guia);paso=pes[1].offsetLeft-pes[0].offsetLeft;
  baja=a*c.getPropertyValue('--baja');sube=a*c.getPropertyValue('--sube');arco=a*(m?1.75:1.35);lee();
}
function lee(){var r=guia.getBoundingClientRect(),t=guia.offsetHeight-escena.offsetHeight;meta=t>0?lim(-r.top/t):1}
function pinta(){
  var t=lim((p-.06)/.76),e=1-Math.pow(1-t,1.6),s=-1.7+(FIN+1.7)*e,ptr=s+(cur-FIN)*lim((t-.7)/.3);
  panel.style.transform='translate3d('+(-101*lim(p/.24))+'%,0,0)';
  tira.style.transform='translate3d('+((FIN-s)*paso).toFixed(2)+'px,'+(-Math.pow(Math.sin(Math.PI*e),.7)*arco).toFixed(2)+'px,0)';
  pieg.style.opacity=!alta()?lim((t-.86)/.14).toFixed(3):'';
  for(var i=0;i<6;i++){
    var l=Math.max(0,1-Math.abs(i-ptr));l=l*l*(3-2*l);
    pes[i].style.transform='translate3d(0,'+(baja+(sube-baja)*l).toFixed(2)+'px,0)';
    nom[i].style.opacity=lim((l-.55)/.35).toFixed(3);
  }
}
function cuadro(ahora){
  var dt=Math.min(50,ahora-antes||16);antes=ahora;
  var k=1-Math.exp(-dt/70),q=1-Math.exp(-dt/85);
  p+=(meta-p)*k;cur+=(elegida-cur)*q;
  if(Math.abs(meta-p)<.0004)p=meta;if(Math.abs(elegida-cur)<.002)cur=elegida;
  pinta();
  if(p!==meta||cur!==elegida)raf=requestAnimationFrame(cuadro);else{raf=0;antes=0}
}
function pide(){if(vivo&&!raf){antes=0;raf=requestAnimationFrame(cuadro)}}
function cabe(){return !calma.matches&&innerHeight>=300} /* solo quieta si no cabe */
function modo(){
  vivo=cabe();h.classList.toggle('viva',vivo);
  if(vivo){mide();p=meta;pinta()}
  else{if(raf)cancelAnimationFrame(raf);raf=0;[panel,tira].concat(pes).forEach(function(x){x.style.transform=''});nom.concat(pieg).forEach(function(x){x.style.opacity=''})}
}
modo();calma.addEventListener('change',modo);
addEventListener('resize',function(){if(vivo!==cabe())modo();else if(vivo){mide();pide()}});
if(d.fonts)d.fonts.ready.then(function(){if(vivo)mide()});

/* elegir tono: clic, flechas o arrastrando por encima */
var tono='',lt=$('.tono'),wa=$('[data-wa]');
function apunta(t){tono=t;lt.hidden=!t;$('b',lt).textContent=t;mensaje()}
rad.forEach(function(r,i){
  r.addEventListener('change',function(){elegida=i;apunta(r.value);pide()});
  r.addEventListener('click',function(){if(!tono)apunta(r.value)});
  r.addEventListener('focus',function(){if(vivo&&meta<.82&&r.matches(':focus-visible'))scrollTo({top:guia.offsetTop+(guia.offsetHeight-escena.offsetHeight)*.9})});
});
var arr=null;
function cerca(x){var m=0,b=1e9;pes.forEach(function(q,i){var r=q.getBoundingClientRect(),z=Math.abs(r.left+r.width/2-x);if(z<b){b=z;m=i}});return m}
tira.addEventListener('pointerdown',function(e){arr={x:e.clientX,m:false}});
addEventListener('pointermove',function(e){
  if(!arr)return;if(!arr.m&&Math.abs(e.clientX-arr.x)<8)return;arr.m=true;
  var i=cerca(e.clientX);if(i!==elegida){rad[i].checked=true;elegida=i;apunta(rad[i].value);pide()}
});
['pointerup','pointercancel'].forEach(function(n){addEventListener(n,function(){arr=null})});

/* cabecera: se va al bajar, vuelve al subir. Un salto a un ancla no la saca. */
var cab=$('#cabecera'),y0=scrollY,salto=0,barra=$('.barra');
function cabecera(){
  var y=scrollY,t=innerHeight*.9;
  if(y<=32){cab.classList.remove('fija','anda','ve')}
  else if(y>t&&!cab.classList.contains('fija')){cab.classList.add('fija');cab.offsetWidth;cab.classList.add('anda')}
  if(cab.classList.contains('fija')){if(y>y0+4||Date.now()<salto)cab.classList.remove('ve');else if(y<y0-4)cab.classList.add('ve')}
  y0=y;
}
addEventListener('scroll',function(){cabecera();if(vivo){lee();pide()}},{passive:true});cabecera();
addEventListener('scrollend',function(){salto=0});
d.addEventListener('click',function(e){var a=e.target.closest('a[href^="#"]');if(!a)return;salto=Date.now()+1600;if(a.dataset.motivo)motivo(a.dataset.motivo)});

/* menú */
var menu=$('#menu'),bm=$('.menu');
function cierra(){menu.close()}
bm.addEventListener('click',function(){menu.showModal();bm.setAttribute('aria-expanded','true');h.style.overflow='hidden'});
menu.addEventListener('close',function(){bm.setAttribute('aria-expanded','false');h.style.overflow=''});
$('[data-cierra]').addEventListener('click',cierra);
$$('a',menu).forEach(function(a){a.addEventListener('click',function(){h.style.overflow='';cierra()})});
matchMedia('(min-width:961px)').addEventListener('change',function(m){if(m.matches&&menu.open)cierra()});

/* barra del móvil: fuera mientras se ve el formulario */
if('IntersectionObserver'in window)new IntersectionObserver(function(e){barra.classList.toggle('baja',e[0].isIntersecting)},{rootMargin:'0px 0px -30% 0px'}).observe($('#cita'));

/* formulario: comprueba y ahí termina. No envía ni guarda. */
var f=$('.cita form'),ok=$('.hecho'),n=$('#nombre'),tel=$('#tel');
function motivo(v){$$('[name=motivo]').forEach(function(r){r.checked=r.value===v});mensaje()}
function mensaje(){
  var m=$('[name=motivo]:checked'),v=m?m.value:'',t='Hola, quiero pedir cita en Vori';
  t+=v==='No lo sé todavía'?'. No sé todavía qué necesito':v?' para '+v.toLowerCase():'';
  if(tono)t+='. He apuntado el tono '+tono;
  wa.href='https://wa.me/?text='+encodeURIComponent(t+'.');
}
$$('[name=motivo]').forEach(function(r){r.addEventListener('change',mensaje)});
$('button',lt).addEventListener('click',function(){apunta('');$('[name=motivo]:checked').focus()});
function mira(c){
  var v=c.value.trim(),e='';
  if(c===n)e=v?'':'Falta el nombre, para saber por quién preguntar.';
  else{
    var x=v.replace(/[\s().-]/g,'').replace(/^00/,'+').replace(/^\+34/,'');
    if(!v)e='Falta el teléfono, para poder llamarte.';
    else if(!/^\+?\d+$/.test(x))e='Escribe el teléfono solo con cifras.';
    else if(x[0]==='+'?x.length<9||x.length>16:x.length!==9)e='Aquí hay '+x.replace('+','').length+(x.length===1?' cifra':' cifras')+'. Un teléfono de España tiene nueve.';
  }
  $('#e-'+c.id).textContent=e;if(e)c.setAttribute('aria-invalid','true');else c.removeAttribute('aria-invalid');return!e;
}
[n,tel].forEach(function(c){c.addEventListener('input',function(){if(c.hasAttribute('aria-invalid'))mira(c)});c.addEventListener('blur',function(){if(c.value.trim())mira(c)})});
$('[type=submit]',f).disabled=false;
f.addEventListener('submit',function(e){
  e.preventDefault();var a=mira(n),b=mira(tel);
  if(!a)return n.focus();if(!b)return tel.focus();
  f.reset();f.hidden=true;ok.hidden=false;ok.focus({preventScroll:true});
  var r=ok.getBoundingClientRect();if(r.top<90||r.bottom>innerHeight)ok.scrollIntoView({block:'center'});
});
$('button',ok).addEventListener('click',function(){ok.hidden=true;f.hidden=false;apunta('');n.focus()});
mensaje();
})();
