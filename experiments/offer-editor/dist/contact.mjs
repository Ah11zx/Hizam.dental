// Private preview. Each channel needs its own clinic approval before use.
export const clinic = {
  name:'مجمع الحزام الطبي',
  specialty:'لطب الأسنان',
  city:'محايل عسير',
  phone:null,
  directions:null
}
export function channelLinks({phone,directions}){
  const approved=x=>x?.approved===true && typeof x.source==='string' && x.source.trim() &&
    /^\d{4}-\d{2}-\d{2}$/.test(x.date) && Number.isFinite(Date.parse(x.date)) &&
    new Date(x.date).toISOString().slice(0,10)===x.date && typeof x.value==='string'
  const links=[]
  if(approved(phone)&&/^\+966[15]\d{8}$/.test(phone.value))
    links.push(['اتصل بالمجمع','tel:'+phone.value])
  if(approved(directions)){
    try{
      const u=new URL(directions.value)
      if(u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&
         ((['www.google.com','google.com'].includes(u.hostname)&&u.pathname.startsWith('/maps/'))||
          (u.hostname==='maps.app.goo.gl'&&u.pathname.length>1)))
        links.push(['الاتجاهات على خرائط Google',u.href])
    }catch{}
  }
  return links
}
