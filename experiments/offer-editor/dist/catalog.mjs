// Private fixtures only. No identities, contact endpoints or real availability.
export const services=[
 ['تقويم الأسنان','M4 13Q18 9 32 13L30 26Q18 30 6 26Z M3 19H33 M10 16H14V22H10Z M22 16H26V22H22Z'],
 ['تنظيف وتبييض الأسنان','M6 17Q15 16 16 5Q17 16 26 17Q17 18 16 30Q15 18 6 17Z M27 4V12M23 8H31M27 24V30M24 27H30'],
 ['زراعة وتعويضات الأسنان','M10 15Q2 1 18 5Q34 1 26 15Z M13 18L16 31H20L23 18M12 21L24 19M13 25L23 23M15 29L22 27'],
 ['طب أسنان الأطفال','M32 19A14 14 0 1 1 4 19A14 14 0 1 1 32 19 M11 16V17M25 16V17M12 23Q18 30 24 23M18 5Q24 11 16 11'],
 ['علاج الجذور والحشوات','M18 6C4 0 4 11 8 18L12 31Q15 35 18 21Q21 35 24 31L28 18C32 10 31 1 18 6Z M14 12L18 16L22 12M18 16V21'],
 ['تجميل الأسنان','M4 13Q18 22 32 13Q30 29 18 29Q6 29 4 13Z M12 17V23M18 18V24M24 17V23M25 3V11M21 7H29']
]
export const doctors=[
 {name:'طبيب تجريبي ١',services:[0,4]},
 {name:'طبيب تجريبي ٢',services:[1,2,5]},
 {name:'طبيب تجريبي ٣',services:[3,4]}
]
export const optionsFor=i=>doctors.filter(d=>i<0||d.services.includes(i))
export function message(i,d){
 return 'السلام عليكم، أرغب في طلب موعد'+(services[i]?' لخدمة '+services[i][0]:'')+
 (d&&optionsFor(i).includes(d)?' مع '+d.name:'')+'. ما الأوقات المتاحة؟'
}
