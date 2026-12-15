const time=value=>Date.parse(value+'+03:00')
export function valid(d){
  return !!(d?.titleField?.trim() && d.terms?.trim() && Number.isFinite(+d.price)
    && +d.price>0 && time(d.start)<time(d.end)
    && ['دفعة أولى','السعر الكامل','يبدأ من'].includes(d.kind))
}
export function phase(d,now=Date.now()){
  if(!valid(d))return 'غير منشور'
  if(now<time(d.start))return 'مجدول'
  return now<time(d.end)?'متاح الآن':'منتهٍ'
}
export function summary(d){
  const amount=d.price?d.price+' ر.س':'المبلغ غير محدد'
  return [d.titleField,d.kind+' · '+amount,d.terms,
    d.end?'ينتهي في ⁦'+d.end.replace('T',' ')+'⁩ بتوقيت الرياض':'دون نهاية محددة']
}
export function request(d){
  const [title,price]=summary(d)
  return 'السلام عليكم، أرغب في طلب موعد بخصوص '+title+' ('+price+'). ما الأوقات المتاحة؟'
}
export function change(db,next){
  return {draft:next||db.draft,current:next,previous:db.current||null}
}
