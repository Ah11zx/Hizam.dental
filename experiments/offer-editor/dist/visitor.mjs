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
function track(){
 const current=window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-2?sections.at(-1):sections.filter(a=>document.querySelector(a.hash).getBoundingClientRect().top<120).pop()
 for(const a of sections) a===current?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current')
}
window.addEventListener('scroll',track,{passive:true})
track()
let offer=null,selected=null,opener
const service=$('service'),doctor=$('doctor'),out=document.querySelector('output')
service.add(new Option('أحتاج مساعدة في الاختيار',-1))
services.forEach(([name,path],i)=>{
 service.add(new Option(name,i))
 const btn=make('button','')
 btn.className='tile'
 btn.innerHTML=icon(path)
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
 btn.onclick=()=>openRequest(btn,-1,i)
 $('doctors').append(btn)
})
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
window.addEventListener('storage',sync)
window.addEventListener('pageshow',sync)
document.addEventListener('visibilitychange',sync)
setInterval(()=>{if(offer&&phase(offer)!=='متاح الآن'||!offer)sync()},1000)
