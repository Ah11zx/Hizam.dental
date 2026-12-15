import {phase,summary,request,valid,change} from './offer.mjs'
const $=id=>document.getElementById(id)
const fields=['titleField','kind','price','terms','start','end']
const key='hizam.preview.v2'
let db={},pic='',visitor=false,last=''
const time=offset=>new Date(Date.now()+10800000+offset).toISOString().slice(0,16)
$('start').value=time(0)
$('end').value=time(604800000)
try{db=JSON.parse(localStorage.getItem(key))||{}}catch{}
if(db.draft){
  for(const k of fields) $(k).value=db.draft[k]
  pic=db.draft.pic
}
function read(){return {...Object.fromEntries(fields.map(k=>[k,$(k).value.trim()])),pic}}
function render(){
  last=phase(db.current)
  $('state').textContent=visitor?last:'مسودة · معاينة فقط'
  $('stop').disabled=!db.current
  $('undo').disabled=!('previous' in db)
  $('edit').setAttribute('aria-pressed',String(!visitor))
  $('visitor').setAttribute('aria-pressed',String(visitor))
  $('publish').hidden=visitor
  $('removePic').hidden=!pic
  const d=visitor?(last==='متاح الآن'?db.current:null):read()
  $('offer').hidden=!d
  $('empty').hidden=!!d
  const im=$('photo')
  im.hidden=!d?.pic
  if(d?.pic) im.src=d.pic
  else im.removeAttribute('src')
  const lines=d?summary(d):['','','','']
  ;['nameOut','amount','info','until'].forEach((id,i)=>$(id).textContent=lines[i])
  $('msg').textContent=d?request(d):''
  if(!d) document.querySelector('details').open=false
}
function persist(id,text){
  try{localStorage.setItem(key,JSON.stringify(db))}
  catch{text+=' · تعذّر التخزين. التغييرات مؤقتة حتى إغلاق الصفحة.'}
  $(id).textContent=text
  render()
}
$('f').onsubmit=e=>e.preventDefault()
function dirty(){
  visitor=false
  $('note').textContent='تعديلات غير محفوظة'
  $('result').textContent=''
  render()
}
$('f').oninput=dirty
$('edit').onclick=()=>{visitor=false;render()}
$('visitor').onclick=()=>{visitor=true;render()}
$('preview').onclick=()=>{$('edit').click();$('card').focus();$('card').scrollIntoView()}
$('save').onclick=()=>{db.draft=read();persist('note','حُفظت المسودة')}
$('publish').onclick=()=>{
  const d=read()
  if(!$('f').reportValidity())return
  if(!valid(d)||phase(d)==='منتهٍ'){
    $('result').textContent='أكمل البيانات واختر نهاية بعد البداية وفي المستقبل.'
    return
  }
  db=change(db,d)
  visitor=true
  $('note').textContent=''
  persist('result','حُفظ العرض في التجربة فقط')
}
$('stop').onclick=()=>{db=change(db,null);visitor=true;persist('result','أُوقف العرض')}
$('undo').onclick=()=>{
  db.current=db.previous
  delete db.previous
  visitor=true
  persist('result','تم التراجع')
}
$('removePic').onclick=()=>{pic='';dirty()}
$('file').onchange=async e=>{let file=e.target.files[0];
if(!file)return;
for(let k of ['save','publish','file','removePic'])$(k).disabled=true;
try{if(!['image/jpeg','image/webp','image/png'].includes(file.type))throw Error();
let im=await createImageBitmap(file),c=document.createElement('canvas'),scale=Math.min(1,900/im.width,900/im.height);
c.width=im.width*scale;
c.height=im.height*scale;
c.getContext('2d').drawImage(im,0,0,c.width,c.height);
pic=c.toDataURL('image/jpeg',.8);
im.close();
dirty()}catch{$('note').textContent='تعذرت قراءة الصورة. اختر صورة أخرى.'}finally{e.target.value='';
for(let k of ['save','publish','file','removePic'])$(k).disabled=false}};


render()
setInterval(()=>{if(last!==phase(db.current))render()},1000)
document.addEventListener('visibilitychange',render)
window.addEventListener('pageshow',render)
