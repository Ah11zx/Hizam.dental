const root=document.documentElement
const options={
 A:['ابتسامتك تبدأ','من هنا','اختر الخدمة أو الطبيب الذي تفضّله، وجهّز طلب موعدك ليؤكده فريق الاستقبال.'],
 B:['أيّ خدمة','تبحث عنها؟','تصفّح خدمات الأسنان أو اطلب مساعدة الاستقبال في اختيار الخدمة.'],
 C:['لك ولعائلتك','في محايل عسير','ابدأ باختيار طبيبك أو حدّد الخدمة التي تحتاجها. يمكنك أيضًا ترك الاختيار لفريق الاستقبال.']
}
const buttons=[...document.querySelectorAll('[data-view]')]
const hero=document.querySelector('.hero')
function displayTheme(key,change){
 if(!Object.hasOwn(options,key))key='A'
 const [line,accent,description]=options[key]
 root.dataset.theme=key
 for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset.view===key))
 const emphasis=document.createElement('em')
 emphasis.textContent=accent
 document.querySelector('h1').replaceChildren(line,document.createElement('br'),emphasis)
 document.querySelector('.copy p').textContent=description
 const secondary=document.querySelector('.copy .outline')
 secondary.href=key==='C'?'#team':'#services'
 secondary.firstChild.textContent=key==='C'?'اختر طبيبك ':'تصفّح الخدمات '
 if(change){
  const url=new URL(location.href)
  url.searchParams.set('view',key)
  url.hash=''
  history.replaceState(null,'',url)
  window.scrollTo({top:0,behavior:'instant'})
  if(matchMedia('(prefers-reduced-motion: no-preference)').matches)
   hero.animate([{opacity:.55},{opacity:1}],{duration:300})
 }
}
buttons.forEach(button=>button.onclick=()=>displayTheme(button.dataset.view,true))
displayTheme(new URLSearchParams(location.search).get('view'),false)
hero.addEventListener('pointermove',event=>{
 if(root.dataset.theme!=='B'||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const bounds=hero.getBoundingClientRect()
 hero.style.setProperty('--x',event.clientX-bounds.left+'px')
 hero.style.setProperty('--y',event.clientY-bounds.top+'px')
})
