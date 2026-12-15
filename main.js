(function(){
'use strict';
var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var NS='http://www.w3.org/2000/svg';
// ---------- skyline (seeded, deterministic) ----------
function rng(seed){return function(){seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};}
function el(n,a){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);return e;}
function buildSkyline(host,seed){
  var W=1600,H=260,r=rng(seed);
  var mk=function(cls,y0){var s=el('svg',{viewBox:'0 0 '+W+' '+H,preserveAspectRatio:'xMidYMax slice','class':cls,'aria-hidden':'true'});return s;};
  // back layer
  var back=mk('sk-back'); var x=0, top='M0 '+H;
  var g=el('g',{fill:'#2a0d46'});
  while(x<W){var w=40+r()*70,h=70+r()*120;g.appendChild(el('rect',{x:x,y:H-h,width:w+1,height:h}));x+=w;}
  back.appendChild(g);
  // front layer with windows + neon roofline
  var front=mk('sk-front'); var fg=el('g',{fill:'#14051f'}); var wins=el('g',{}); x=0; var pts=[];
  while(x<W){
    var w2=36+r()*90,h2=40+r()*(r()<.15?190:120); var y=H-h2;
    fg.appendChild(el('rect',{x:x,y:y,width:w2+1,height:h2}));
    if(r()<.25){fg.appendChild(el('rect',{x:x+w2/2-2,y:y-26,width:4,height:26}));}
    pts.push([x,y],[x+w2,y]);
    for(var wy=y+10;wy<H-12;wy+=14){for(var wx=x+7;wx<x+w2-9;wx+=12){ if(r()<.22){
      var c=r()<.6?'#ffcf7a':(r()<.5?'#ff4fa8':'#62e6f0');
      var rc=el('rect',{x:wx,y:wy,width:5,height:6,fill:c,'class':'win'});
      rc.style.transitionDelay=(r()*2.4).toFixed(2)+'s'; wins.appendChild(rc);} }}
    x+=w2;
  }
  // palms
  [[0.08,1],[0.31,.8],[0.66,1.1],[0.9,.9]].forEach(function(p){
    var px=p[0]*W, s=p[1], base=H, top=H-150*s;
    var pg=el('g',{fill:'none',stroke:'#14051f','stroke-width':6*s,'stroke-linecap':'round'});
    pg.appendChild(el('path',{d:'M'+px+' '+base+' Q'+(px+18*s)+' '+(base-80*s)+' '+(px+8*s)+' '+top}));
    var fr=el('g',{fill:'#14051f',stroke:'none'});
    [-150,-110,-60,-20,20,70,120,160].forEach(function(a){
      var rad=a*Math.PI/180, L=60*s, ex=px+8*s+Math.cos(rad)*L, ey=top+Math.sin(rad)*L*0.6+20*s;
      var mx=px+8*s+Math.cos(rad)*L*.5, my=top-14*s;
      fr.appendChild(el('path',{d:'M'+(px+8*s)+' '+top+' Q'+mx+' '+my+' '+ex+' '+ey+' Q'+mx+' '+(my+10*s)+' '+(px+8*s)+' '+(top+5*s)+'Z'}));
    });
    front.appendChild(pg); front.appendChild(fr);
  });
  front.insertBefore(fg,front.firstChild); front.appendChild(wins);
  var d='M'+pts.map(function(p){return p[0].toFixed(1)+' '+p[1].toFixed(1);}).join(' L');
  var defs=el('defs',{}); var f=el('filter',{id:'ng'+seed,x:'-5%',y:'-50%',width:'110%',height:'200%'}); f.appendChild(el('feGaussianBlur',{stdDeviation:'4'})); defs.appendChild(f); front.insertBefore(defs,front.firstChild);
  var grad=el('linearGradient',{id:'nl'+seed}); grad.appendChild(el('stop',{offset:'0','stop-color':'#ff4fa8'})); grad.appendChild(el('stop',{offset:'.5','stop-color':'#ff9d4d'})); grad.appendChild(el('stop',{offset:'1','stop-color':'#62e6f0'})); defs.appendChild(grad);
  front.appendChild(el('path',{d:d,fill:'none',stroke:'url(#nl'+seed+')','stroke-width':'5',opacity:'.55',filter:'url(#ng'+seed+')','class':'neon'}));
  front.appendChild(el('path',{d:d,fill:'none',stroke:'url(#nl'+seed+')','stroke-width':'1.6','class':'neon'}));
  host.appendChild(back); host.appendChild(front);
  host._layers=[back,front];
}
var skylines=[].slice.call(document.querySelectorAll('[data-skyline]'));
skylines.forEach(function(h,i){buildSkyline(h,i?271:97);});

// ---------- reveal on scroll ----------
var targets=[].slice.call(document.querySelectorAll('.rv,.tcard.flip,.tape,.ev,.radar,.route,.unlock,.busted,.skyline,.flywheel'));
function show(e){e.classList.add('in'); if(e.querySelectorAll){[].forEach.call(e.querySelectorAll('[data-count]'),count);} if(e.hasAttribute&&e.hasAttribute('data-count'))count(e);}
if(reduce||!('IntersectionObserver' in window)){targets.forEach(function(e){e.classList.add('in');});}
else{
  var io=new IntersectionObserver(function(es){es.forEach(function(en){
    if(en.target.classList.contains('radar')){en.target.classList.toggle('in',en.isIntersecting);return;}
    if(en.isIntersecting){show(en.target);io.unobserve(en.target);}
  });},{rootMargin:'0px 0px -12% 0px',threshold:0.12});
  targets.forEach(function(e){io.observe(e);});
}
// ---------- count up ----------
function count(n){
  if(n._done||reduce)return; n._done=1;
  var to=parseFloat(n.getAttribute('data-count')),dec=+n.getAttribute('data-dec')||0,pre=n.getAttribute('data-pre')||'',suf=n.getAttribute('data-suf')||'',sep=n.hasAttribute('data-sep');
  var t0=null,dur=1600,final=n.textContent;
  function fmt(v){var s=v.toFixed(dec);if(sep)s=Math.round(v).toLocaleString('en-US');return pre+s+suf;}
  function step(t){if(!t0)t0=t;var p=Math.min(1,(t-t0)/dur);var e=1-Math.pow(1-p,3);n.textContent=fmt(to*e);if(p<1)requestAnimationFrame(step);else n.textContent=final;}
  requestAnimationFrame(step);
}
document.querySelectorAll('.stat').forEach(function(s){var v=s.querySelector('[data-count]');if(!v)return; if(!reduce&&'IntersectionObserver' in window){ /* handled via .stat reveal */ }});
// stats reveal triggers count
if(!reduce&&'IntersectionObserver' in window){var io2=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){count(en.target);io2.unobserve(en.target);}});},{threshold:.4});document.querySelectorAll('[data-count]').forEach(function(n){io2.observe(n);});}

// ---------- parallax + progress ----------
var hero=document.getElementById('heroImg'), prog=document.getElementById('progress'), ticking=false;
function onScroll(){
  var y=window.scrollY||window.pageYOffset, h=document.documentElement.scrollHeight-window.innerHeight;
  if(prog)prog.style.transform='scaleX('+(h>0?Math.min(1,y/h):0)+')';
  if(!reduce){
    if(hero&&y<window.innerHeight*1.5)hero.style.transform='translate3d(0,'+(y*0.18).toFixed(1)+'px,0) scale(1.04)';
    skylines.forEach(function(s){var r=s.getBoundingClientRect(); if(r.bottom<0||r.top>window.innerHeight)return; var off=(r.top-window.innerHeight/2);
      if(s._layers){s._layers[0].style.transform='translate3d(0,'+(off*-0.08).toFixed(1)+'px,0)';s._layers[1].style.transform='translate3d(0,'+(off*-0.02).toFixed(1)+'px,0)';}});
  }
  ticking=false;
}
window.addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(onScroll);}},{passive:true});
onScroll();
})();
