"use strict";
const menu=document.getElementById('hamburger'),nav=document.getElementById('navLinks');
function closeMenu(){nav.classList.remove('is-open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open navigation');}
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';nav.classList.toggle('is-open',open);menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const inside=nav.contains(document.activeElement);closeMenu();if(inside)menu.focus();}});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#navbar'))closeMenu();});
const root=document.documentElement,pref=matchMedia('(prefers-reduced-motion: reduce)');
root.classList.add('motion-ready');
if('IntersectionObserver'in window){
 const current=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting)nav.querySelectorAll('a').forEach(a=>{if(a.hash==='#'+entry.target.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}),{rootMargin:'-20% 0px -60% 0px'});
 document.querySelectorAll('main > section[id]').forEach(s=>current.observe(s));
 const reveal=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){if(!pref.matches)entry.target.classList.add('reveal-active');reveal.unobserve(entry.target);}}),{threshold:.08});
 document.querySelectorAll('.section-title,.project-card,.skill-category,.timeline-item,.cert-card,.focus-panel').forEach(el=>reveal.observe(el));
}
const progress=document.querySelector('.scroll-progress'),hero=document.querySelector('.hero'),heroGrid=document.querySelector('.hero-grid');
let scheduled=false;
function scrollProgress(){
 if(scheduled)return;scheduled=true;
 requestAnimationFrame(()=>{
  const y=Math.max(0,scrollY),height=innerHeight,limit=root.scrollHeight-height;
  progress.style.transform='scaleX('+Math.min(1,limit>0?y/limit:0)+')';
  if(hero&&heroGrid){
   const heroTop=hero.getBoundingClientRect().top+y;
   // On a narrow screen, wait until the entire stacked portrait can be seen.
   const start=Math.max(heroTop,heroTop+heroGrid.offsetTop+heroGrid.offsetHeight-height*.88);
   const span=Math.max(180,Math.min(height*.68,heroGrid.offsetHeight*.82));
   const t=pref.matches?0:Math.max(0,Math.min(1,(y-start)/span));
   const eased=t*t*(3-2*t);
   hero.style.setProperty('--hero-opacity',String(1-eased));
   hero.style.setProperty('--hero-lift',(-32*eased)+'px');
   hero.style.setProperty('--hero-blur',(3.5*eased)+'px');
  }
  scheduled=false;
 });
}
addEventListener('scroll',scrollProgress,{passive:true});addEventListener('resize',scrollProgress);pref.addEventListener('change',scrollProgress);scrollProgress();
const art=document.querySelector('.hero-art');art.addEventListener('pointermove',e=>{if(pref.matches||e.pointerType==='touch')return;const r=art.getBoundingClientRect();art.style.setProperty('--mx',((e.clientX-r.left)/r.width-.5)*12+'px');art.style.setProperty('--my',((e.clientY-r.top)/r.height-.5)*12+'px');});art.addEventListener('pointerleave',()=>{art.style.setProperty('--mx','0px');art.style.setProperty('--my','0px');});
const cards=[...document.querySelectorAll('.project-card')],filters=[...document.querySelectorAll('[data-filter]')];filters.forEach(button=>button.addEventListener('click',()=>{const category=button.dataset.filter;filters.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));let count=0;cards.forEach(card=>{card.hidden=category!=='all'&&!card.dataset.category.split(' ').includes(category);if(!card.hidden)count++;});document.getElementById('projectCount').textContent=count+' project'+(count===1?'':'s');}));
const perspectives={security:['ASSESS → UNDERSTAND → HARDEN','Security through evidence.','Investigating vulnerabilities, analyzing telemetry and designing controls that are grounded in real findings.'],systems:['DESIGN → ISOLATE → OPERATE','Systems with stronger foundations.','Working with Linux, cloud infrastructure, segmentation and automation to build reliable, observable environments.'],software:['MODEL → BUILD → VERIFY','Software built with intention.','Bringing ideas into working applications through thoughtful engineering, secure APIs and testing.']};const focusButtons=[...document.querySelectorAll('[data-focus]')],focusContent=document.querySelector('.focus-content');focusButtons.forEach(button=>button.addEventListener('click',()=>{focusButtons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));const [k,h,p]=perspectives[button.dataset.focus];focusContent.querySelector('.focus-kicker').textContent=k;focusContent.querySelector('h4').textContent=h;focusContent.querySelector('p').textContent=p;}));
const form=document.getElementById('contactForm'),status=document.getElementById('formStatus'),recipient='het.prajapati.mail@gmail.com';let sdkPromise,successTimer;
function loadEmailJS(){if(window.emailjs?.send)return Promise.resolve(window.emailjs);if(sdkPromise)return sdkPromise;sdkPromise=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js';script.async=true;const timer=setTimeout(()=>{script.remove();reject(new Error('Mail library timeout'));},8000);script.onload=()=>{clearTimeout(timer);if(window.emailjs?.send){window.emailjs.init({publicKey:'42lSztGcz8oBeXs4m'});resolve(window.emailjs);}else reject(new Error('Mail library unavailable'));};script.onerror=()=>{clearTimeout(timer);script.remove();reject(new Error('Mail library unavailable'));};document.head.appendChild(script);});sdkPromise.catch(()=>{sdkPromise=null;});return sdkPromise;}
form.addEventListener('focusin',()=>{loadEmailJS().catch(()=>{});});
form.addEventListener('submit',async e=>{e.preventDefault();clearTimeout(successTimer);const btn=form.querySelector('button[type=submit]');const name=document.getElementById('fName').value.trim(),mail=document.getElementById('fEmail').value.trim(),subject=document.getElementById('fSubject').value.trim(),message=document.getElementById('fMsg').value.trim();
 if(!name||!mail||!subject||!message||!form.checkValidity()){status.textContent='Please complete all fields correctly.';status.className='form-status err';return;}
 btn.disabled=true;btn.textContent='Sending…';status.textContent='Attempting email delivery…';status.className='form-status';
 try{const sdk=await loadEmailJS();const result=await sdk.send('service_ybmu3rk','template_us1tvje',{from_name:name,from_email:mail,reply_to:mail,subject,message,to_email:recipient});if(result.status!==200)throw new Error('Unexpected provider response');form.reset();status.textContent='Message sent. Thank you.';status.className='form-status';successTimer=setTimeout(()=>{status.textContent='';},3500);}
 catch{status.className='form-status err';status.textContent='Online delivery could not be confirmed. ';const a=document.createElement('a');a.textContent='Open your email app with this message';a.href='mailto:'+recipient+'?subject='+encodeURIComponent('[Portfolio] '+subject)+'&body='+encodeURIComponent('From: '+name+' <'+mail+'>\n\n'+message);status.append(a, ' or email '+recipient+' directly.');}
 finally{btn.disabled=false;btn.textContent='Send Message';}
});
