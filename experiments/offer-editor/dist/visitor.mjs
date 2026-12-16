import {clinic,channelLinks} from './contact.mjs'
import {phase,summary,request} from './offer.mjs'
import {services,doctors,optionsFor,message} from './catalog.mjs'
const $=id=>document.getElementById(id)
const dialog=document.querySelector('dialog')
const make=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;return el}
const icon=path=>'<svg aria-hidden="true" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>'
function menu(open){
 $('links').classList.toggle('open',open)
 $('menu').setAttribute('aria-expanded',open)
}
$('menu').onclick=()=>menu(!$('links').classList.contains('open'))
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&$('links').classList.contains('open')){menu(false);$('menu').focus()}
})
const sections=[...document.querySelectorAll('nav a')]
const header=document.querySelector('header')
const hero=document.querySelector('.hero')
if($('match')){
 hero.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||!motion.matches)return
  const box=hero.getBoundingClientRect()
  hero.style.setProperty('--glow-x',e.clientX-box.left+'px')
  hero.style.setProperty('--glow-y',e.clientY-box.top+'px')
 })
}
document.addEventListener('focusin',e=>{
 if(!header.contains(e.target)||e.target.closest('.brand,[data-book]'))menu(false)
})
function track(){
 header.classList.toggle('compact',window.scrollY>42)
 const bottom=window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-2
 const requested=sections.find(a=>a.hash===location.hash)
 const visible=requested&&document.querySelector(requested.hash).getBoundingClientRect().top>=0
 const current=bottom?(visible?requested:sections.at(-1)):sections.filter(a=>document.querySelector(a.hash).getBoundingClientRect().top<header.getBoundingClientRect().bottom+26).pop()
 for(const a of sections){
  if(a===current){
   if(!a.hasAttribute('aria-current'))a.setAttribute('aria-current','location')
  }else a.removeAttribute('aria-current')
 }
}
window.addEventListener('hashchange',track)
window.addEventListener('resize',track)
window.addEventListener('scroll',track,{passive:true})
track()
let offer=null,selected=null,opener
const match=$('match')
const service=$('service'),doctor=$('doctor'),out=document.querySelector('output')
service.add(new Option('أحتاج مساعدة في الاختيار',-1))
services.forEach(([name,path],i)=>{
 service.add(new Option(name,i))
 match?.add(new Option(name,i))
 const btn=make('button','')
 btn.className='tile'
 if(match){
  const picture=make('i','')
  picture.className='miniature'
  picture.setAttribute('aria-hidden','true')
  picture.style.backgroundPosition=(i%3)*50+'% '+Math.floor(i/3)*100+'%'
  btn.append(picture)
 }else btn.innerHTML=icon(path)
 btn.append(make('strong',name),make('span','طلب موعد'))
 btn.onclick=()=>openRequest(btn,i)
 $('grid').append(btn)
})
doctors.forEach((d,i)=>{
 const btn=make('button','')
 btn.className='person'
 btn.innerHTML=icon('M25 11A7 7 0 1 1 11 11A7 7 0 1 1 25 11 M5 31Q6 21 18 21Q30 21 31 31')
 const info=make('div','')
 info.append(make('strong',d.name),make('span','طلب موعد'))
 btn.append(info)
 btn.onclick=()=>openRequest(btn,match?+match.value:-1,i)
 $('doctors').append(btn)
})
if(match){
 match.onchange=()=>{
  const eligible=optionsFor(+match.value)
  Array.from($('doctors').children).forEach((card,i)=>card.hidden=!eligible.includes(doctors[i]))
 }
 $('anyone').onclick=()=>openRequest($('anyone'),+match.value)
 window.addEventListener('pageshow',match.onchange)
 match.onchange()
}
function refreshText(){
 out.textContent=''
 $('message').textContent=selected?request(selected):message(+service.value,doctors[+doctor.value])
}
function filter(preferred){
 doctor.replaceChildren(new Option('دون تفضيل',-1))
 for(const d of optionsFor(+service.value))doctor.add(new Option(d.name,doctors.indexOf(d)))
 if(optionsFor(+service.value).includes(doctors[preferred]))doctor.value=preferred
 refreshText()
}
service.onchange=()=>filter(+doctor.value)
doctor.onchange=refreshText
function openRequest(button,i=-1,d=-1,deal=null){
 if(deal&&phase(deal)!=='متاح الآن')return sync()
 selected=deal
 opener=button
 $('context').textContent=deal?deal.titleField:''
 for(const label of dialog.querySelectorAll('label'))label.hidden=!!deal
 service.value=i
 filter(d)
 dialog.showModal()
}
document.querySelectorAll('[data-book]').forEach(btn=>btn.onclick=()=>openRequest(btn))
$('close').onclick=()=>dialog.close()
dialog.onclose=()=>{selected=null;opener?.focus()}
$('copy').onclick=async()=>{
 if(selected&&phase(selected)!=='متاح الآن')return sync()
 try{await navigator.clipboard.writeText($('message').textContent);out.textContent='تم نسخ النص دون إرسال.'}
 catch{out.textContent='حدّد الرسالة وانسخها يدويًا.'}
}
function sync(){
 let current
 try{current=JSON.parse(localStorage.getItem('hizam.preview.v2'))?.current}catch{}
 const next=phase(current)==='متاح الآن'?current:null
 if(JSON.stringify(offer)===JSON.stringify(next)&&$('deal').childElementCount)return
 if(selected)dialog.close()
 offer=next
 const area=$('deal')
 area.replaceChildren()
 if(!offer){area.append(make('p','لا توجد عروض متاحة حاليًا.'));return}
 if(/^data:image\/jpeg;base64,/.test(offer.pic)){
  const img=make('img','');img.src=offer.pic;img.alt='صورة العرض التجريبي';area.append(img)
 }
 summary(offer).forEach((line,i)=>area.append(make(i<2?'strong':'p',line)))
 const btn=make('button','طلب موعد للعرض')
 btn.className='primary'
 btn.onclick=()=>openRequest(btn,-1,-1,offer)
 area.append(btn)
}
sync()
track()
window.addEventListener('storage',sync)
window.addEventListener('pageshow',sync)
document.addEventListener('visibilitychange',sync)
setInterval(()=>{if(offer&&phase(offer)!=='متاح الآن'||!offer)sync()},1000)

// Animate only on entry. Re-arm after leaving the viewport, away from the edge.
const motion=matchMedia('(prefers-reduced-motion: no-preference)')
function revealCards(){
 if(!('IntersectionObserver' in window)||!Element.prototype.animate)return
 const ready=new Set()
 const running=new Map()
 const observer=new IntersectionObserver(entries=>{
  const batch=new Map()
  for(const {target,intersectionRatio,isIntersecting,boundingClientRect:rect} of entries){
   if(!isIntersecting){ready.add(target);continue}
   if(intersectionRatio<.12||!ready.delete(target)||target.matches(':focus'))continue
   const group=target.parentElement
   const index=batch.get(group)||0
   batch.set(group,index+1)
   const offset=rect.top<innerHeight/2?-18:22
   running.get(target)?.cancel()
   const animation=target.animate([
    {opacity:.35,translate:'0 '+offset+'px'},
    {opacity:1,translate:'0 0'}
   ],{duration:430,delay:Math.min(index,5)*65,easing:'cubic-bezier(.2,.75,.2,1)',fill:'backwards'})
   running.set(target,animation)
   animation.onfinish=()=>running.delete(target)
  }
 },{threshold:[0,.12]})
 function reset(){
  observer.disconnect()
  for(const animation of running.values())animation.cancel()
  running.clear()
  ready.clear()
  if(motion.matches)for(const item of document.querySelectorAll('.tile,.person,#deal')){
   ready.add(item)
   observer.observe(item)
  }
 }
 document.addEventListener('focusin',e=>running.get(e.target)?.cancel())
 motion.addEventListener('change',reset)
 reset()
}
revealCards()

for(const el of document.querySelectorAll('[data-clinic]')){
 el.textContent=clinic[el.dataset.clinic]
}
document.title=clinic.name+' '+clinic.specialty+' | معاينة خاصة'
for(const [label,href] of channelLinks(clinic)){
 const link=make('a',label)
 link.href=href
 link.className='outline'
 link.rel='noreferrer'
 $('channels').append(link)
}
