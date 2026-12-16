import {clinic, channelLinks} from './contact.mjs'
import {phase, summary, request} from './offer.mjs'
import {services, doctors, optionsFor, message} from './catalog.mjs'

const $ = id => document.getElementById(id)
const root = document.documentElement
const header = $('site-header')
const hero = $('hero')
const heroStage = $('hero-stage')
const dialog = $('booking-dialog')
const scrollBar = $('scroll-bar')
const motion = matchMedia('(prefers-reduced-motion: no-preference)')

const make = (tag, text = '') => {
  const el = document.createElement(tag)
  if (text) el.textContent = text
  return el
}

const doctorIcon = () =>
  '<svg aria-hidden="true" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
  '<circle cx="18" cy="12" r="6"/><path d="M6 30c1.4-7 6-10 12-10s10.6 3 12 10"/></svg>'

const arrowIcon = () =>
  '<svg class="tile-arrow" aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
  '<path d="M19 12H5M11 6l-6 6 6 6"/></svg>'

const toArabicNum = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d])

const padIndex = i => String(i + 1).padStart(2, '0')

// =========================================================================
// 1. Clinic identity & approved channel links (strictly from contact.mjs)
// =========================================================================
for (const el of document.querySelectorAll('[data-clinic]')) {
  el.textContent = clinic[el.dataset.clinic]
}
document.title = `${clinic.name} ${clinic.specialty} | معاينة خاصة`

const statServices = $('stat-services')
if (statServices) statServices.textContent = toArabicNum(services.length)

for (const [label, href] of channelLinks(clinic)) {
  const link = make('a', label)
  link.href = href
  link.className = 'btn-glass btn-lg'
  link.rel = 'noreferrer'
  $('channels').append(link)
}

// =========================================================================
// 2. Navigation, scroll progress & adaptive chameleon header
// =========================================================================
const navLinks = [...document.querySelectorAll('header nav a')]

function setMenu(open) {
  $('links').classList.toggle('open', open)
  $('menu').setAttribute('aria-expanded', String(open))
}

$('menu').onclick = () => setMenu(!$('links').classList.contains('open'))
document.addEventListener('click', e => {
  if (!e.target.closest('#menu') && !e.target.closest('#links')) setMenu(false)
})
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('links').classList.contains('open')) {
    setMenu(false)
    $('menu').focus()
  }
})
document.addEventListener('focusin', e => {
  if (!header.contains(e.target) || e.target.closest('.brand,[data-book]')) setMenu(false)
})
navLinks.forEach(a => a.addEventListener('click', () => setMenu(false)))

function trackScroll() {
  const y = window.scrollY
  header.classList.toggle('compact', y > 36)

  // Scroll progress bar
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
  const pct = Math.min(100, Math.max(0, (y / maxScroll) * 100))
  if (scrollBar) scrollBar.style.transform = `scaleX(${pct / 100})`

  // Concept C chameleon header: detect when header sits over dark sanctuary sections
  const concept = root.dataset.concept
  if (concept === 'C') {
    const headerMid = header.getBoundingClientRect().bottom * 0.6
    const darkZones = [document.querySelector('.services-shell'), document.querySelector('#contact .reception')]
    const overDark = darkZones.some(el => {
      if (!el) return false
      const r = el.getBoundingClientRect()
      return r.top <= headerMid && r.bottom >= headerMid
    })
    header.classList.toggle('over-dark', overDark)
  } else {
    header.classList.remove('over-dark')
  }

  // Active nav spy — trigger when section crosses upper 35% of viewport
  const bottom = window.innerHeight + y >= document.documentElement.scrollHeight - 4
  const triggerLine = Math.max(header.getBoundingClientRect().bottom + 48, window.innerHeight * 0.34)
  const requested = navLinks.find(a => a.hash === location.hash)
  const visible = requested && document.querySelector(requested.hash)?.getBoundingClientRect().top >= 0
  const current = bottom
    ? (visible ? requested : navLinks.at(-1))
    : navLinks.filter(a => {
        const target = document.querySelector(a.hash)
        return target && target.getBoundingClientRect().top <= triggerLine
      }).pop() || navLinks[0]

  for (const a of navLinks) {
    if (a === current) {
      if (!a.hasAttribute('aria-current')) a.setAttribute('aria-current', 'location')
    } else {
      a.removeAttribute('aria-current')
    }
  }
}

window.addEventListener('hashchange', trackScroll)
window.addEventListener('resize', () => {
  trackScroll()
  positionDockIndicator()
})
window.addEventListener('scroll', trackScroll, {passive: true})

// =========================================================================
// 3. Services grid + Concept B interactive spotlight preview
// =========================================================================
let offer = null
let selected = null
let opener = null
let spotlightIndex = 0

const match = $('match')
const service = $('service')
const doctor = $('doctor')
const out = document.querySelector('output')
const grid = $('grid')
const chipsWrap = $('service-chips')

service.add(new Option('أحتاج مساعدة في الاختيار', -1))

function doctorBadgeLabel(i) {
  const count = optionsFor(i).length
  if (count === 1) return 'طبيب واحد'
  if (count === 2) return 'طبيبان'
  return `${toArabicNum(count)} أطباء`
}

function doctorCountLabel(i) {
  const count = optionsFor(i).length
  if (count === 1) return 'طبيب واحد مرتبط بهذه الخدمة'
  if (count === 2) return 'طبيبان مرتبطان بهذه الخدمة'
  return `${toArabicNum(count)} أطباء مرتبطون بهذه الخدمة`
}

function updateSpotlight(i) {
  spotlightIndex = i
  const [name] = services[i]
  const art = $('spotlight-art')
  if (art) {
    art.style.backgroundPosition = `${(i % 3) * 50}% ${Math.floor(i / 3) * 100}%`
  }
  const idxEl = $('spotlight-index')
  if (idxEl) idxEl.textContent = padIndex(i)
  const titleEl = $('spotlight-title')
  if (titleEl) titleEl.textContent = name
  const metaEl = $('spotlight-meta')
  if (metaEl) metaEl.textContent = `${doctorCountLabel(i)} · يمكنك تجهيز طلب موعدك مباشرة.`
  for (const card of grid.children) {
    card.classList.toggle('is-active', Number(card.dataset.index) === i)
  }
}

const spotlightBook = $('spotlight-book')
if (spotlightBook) {
  spotlightBook.onclick = () => openRequest(spotlightBook, spotlightIndex)
}

services.forEach(([name], i) => {
  service.add(new Option(name, i))
  match?.add(new Option(name, i))

  const btn = make('button')
  btn.type = 'button'
  btn.className = `tile tile-${i}`
  btn.dataset.index = String(i)

  const head = make('div')
  head.className = 'tile-top'
  const idx = make('span', padIndex(i))
  idx.className = 'tile-index'
  const countTag = make('span', doctorBadgeLabel(i))
  countTag.className = 'tile-meta'
  head.append(idx, countTag)

  const pictureWrap = make('div')
  pictureWrap.className = 'tile-visual'
  const picture = make('i')
  picture.className = 'miniature'
  picture.setAttribute('aria-hidden', 'true')
  picture.style.backgroundPosition = `${(i % 3) * 50}% ${Math.floor(i / 3) * 100}%`
  pictureWrap.append(picture)

  const body = make('div')
  body.className = 'tile-body'
  body.append(make('strong', name))

  const cta = make('span')
  cta.className = 'tile-cta'
  cta.innerHTML = '<span>طلب موعد</span>' + arrowIcon()
  body.append(cta)

  btn.append(head, pictureWrap, body)
  btn.onclick = () => openRequest(btn, i)
  btn.addEventListener('pointerenter', () => updateSpotlight(i))
  btn.addEventListener('focus', () => updateSpotlight(i))
  grid.append(btn)
})

updateSpotlight(0)

// =========================================================================
// 4. Doctors list + Interactive service filter pills synced with #match
// =========================================================================
function buildServiceChips() {
  if (!chipsWrap) return
  chipsWrap.replaceChildren()
  const items = [[-1, 'جميع الخدمات'], ...services.map(([name], i) => [i, name])]
  for (const [val, label] of items) {
    const chip = make('button', label)
    chip.type = 'button'
    chip.className = 'filter-chip'
    chip.dataset.value = String(val)
    chip.setAttribute('aria-pressed', String(val === -1))
    chip.onclick = () => {
      match.value = String(val)
      syncDoctorFilter()
    }
    chipsWrap.append(chip)
  }
}

buildServiceChips()

doctors.forEach((d, i) => {
  const btn = make('button')
  btn.type = 'button'
  btn.className = 'person'

  const avatar = make('span')
  avatar.className = 'person-avatar'
  avatar.innerHTML = doctorIcon()

  const info = make('div')
  info.className = 'person-info'
  const nameEl = make('strong', d.name)
  const svcLine = make('small', d.services.map(idx => services[idx][0]).join(' · '))
  info.append(nameEl, svcLine)

  const action = make('span')
  action.className = 'person-cta'
  action.innerHTML = '<span>طلب موعد</span>' + arrowIcon()

  btn.append(avatar, info, action)
  btn.onclick = () => openRequest(btn, match ? +match.value : -1, i)
  $('doctors').append(btn)
})

function syncDoctorFilter() {
  const val = +match.value
  const eligible = optionsFor(val)
  Array.from($('doctors').children).forEach((card, i) => {
    card.hidden = !eligible.includes(doctors[i])
  })
  if (chipsWrap) {
    for (const chip of chipsWrap.children) {
      chip.setAttribute('aria-pressed', String(Number(chip.dataset.value) === val))
    }
  }
}

if (match) {
  match.onchange = syncDoctorFilter
  $('anyone').onclick = () => openRequest($('anyone'), +match.value)
  window.addEventListener('pageshow', syncDoctorFilter)
  syncDoctorFilter()
}

// =========================================================================
// 5. Booking dialog (preserves exact WhatsApp preview & copy workflow)
// =========================================================================
function refreshText() {
  out.textContent = ''
  $('message').textContent = selected ? request(selected) : message(+service.value, doctors[+doctor.value])
}

function filterDialogDoctors(preferred) {
  doctor.replaceChildren(new Option('دون تفضيل', -1))
  for (const d of optionsFor(+service.value)) {
    doctor.add(new Option(d.name, doctors.indexOf(d)))
  }
  if (optionsFor(+service.value).includes(doctors[preferred])) {
    doctor.value = preferred
  }
  refreshText()
}

service.onchange = () => filterDialogDoctors(+doctor.value)
doctor.onchange = refreshText

function openRequest(button, i = -1, d = -1, deal = null) {
  if (deal && phase(deal) !== 'متاح الآن') return syncOffer()
  selected = deal
  opener = button
  $('context').textContent = deal ? deal.titleField : ''
  $('context').hidden = !deal
  for (const label of dialog.querySelectorAll('label')) label.hidden = !!deal
  service.value = String(i)
  filterDialogDoctors(d)
  dialog.showModal()
}

document.querySelectorAll('[data-book]').forEach(btn => {
  btn.onclick = () => openRequest(btn)
})
$('close').onclick = () => dialog.close()
dialog.addEventListener('click', e => {
  if (e.target === dialog) dialog.close()
})
dialog.onclose = () => {
  selected = null
  opener?.focus()
}

$('copy').onclick = async () => {
  if (selected && phase(selected) !== 'متاح الآن') return syncOffer()
  try {
    await navigator.clipboard.writeText($('message').textContent)
    out.textContent = 'تم نسخ النص دون إرسال.'
  } catch {
    out.textContent = 'حدّد الرسالة وانسخها يدويًا.'
  }
}

// =========================================================================
// 6. Live Offer CMS Sync (hizam.preview.v2 from editor.html)
// =========================================================================
function syncOffer() {
  let current
  try {
    current = JSON.parse(localStorage.getItem('hizam.preview.v2'))?.current
  } catch {}
  const next = phase(current) === 'متاح الآن' ? current : null
  if (JSON.stringify(offer) === JSON.stringify(next) && $('deal').childElementCount) return
  if (selected) dialog.close()
  offer = next
  const area = $('deal')
  area.replaceChildren()
  area.classList.toggle('is-empty', !offer)
  area.classList.toggle('has-offer', !!offer)

  if (!offer) {
    const empty = make('div')
    empty.className = 'deal-empty'
    const icon = make('span')
    icon.className = 'empty-gem'
    icon.setAttribute('aria-hidden', 'true')
    const copy = make('div')
    copy.append(
      make('p', 'لا توجد عروض متاحة حاليًا.'),
      make('small', 'يمكن تجربة نشر عرض مؤقت من صفحة «إدارة العرض» لمعاينته هنا مباشرة.')
    )
    empty.append(icon, copy)
    area.append(empty)
    return
  }

  const content = make('div')
  content.className = 'deal-content'
  const lines = summary(offer)
  const badge = make('span', 'عرض متاح الآن')
  badge.className = 'deal-badge'
  const title = make('strong', lines[0])
  title.className = 'deal-title'
  const price = make('strong', lines[1])
  price.className = 'deal-price'
  const terms = make('p', lines[2])
  terms.className = 'deal-terms'
  const until = make('p', lines[3])
  until.className = 'deal-until'
  const btn = make('button', 'طلب موعد للعرض')
  btn.type = 'button'
  btn.className = 'btn-primary btn-lg'
  btn.onclick = () => openRequest(btn, -1, -1, offer)
  content.append(badge, title, price, terms, until, btn)
  area.append(content)

  if (/^data:image\/jpeg;base64,/.test(offer.pic)) {
    const media = make('div')
    media.className = 'deal-media'
    const img = make('img')
    img.src = offer.pic
    img.alt = 'صورة العرض التجريبي'
    media.append(img)
    area.append(media)
  }
}

syncOffer()
window.addEventListener('storage', syncOffer)
window.addEventListener('pageshow', syncOffer)
document.addEventListener('visibilitychange', syncOffer)
setInterval(() => {
  if ((offer && phase(offer) !== 'متاح الآن') || !offer) syncOffer()
}, 1000)

// =========================================================================
// 7. A / B / C Concept Switcher with sliding glass indicator & persistence
// =========================================================================
const validConcepts = ['A', 'B', 'C']
const dockButtons = [...document.querySelectorAll('.dock-btn[data-view]')]
const dockIndicator = $('dock-indicator')
const conceptKey = 'hizam.glass.concept'

function positionDockIndicator() {
  const active = dockButtons.find(b => b.getAttribute('aria-pressed') === 'true')
  if (!active || !dockIndicator) return
  dockIndicator.style.width = `${active.offsetWidth}px`
  dockIndicator.style.transform = `translateX(${active.offsetLeft}px)`
}

function applyConcept(next, fromUser = false) {
  const key = validConcepts.includes(next) ? next : 'A'
  root.dataset.concept = key
  for (const btn of dockButtons) {
    btn.setAttribute('aria-pressed', String(btn.dataset.view === key))
  }
  requestAnimationFrame(() => {
    positionDockIndicator()
    trackScroll()
  })

  if (fromUser) {
    try { localStorage.setItem(conceptKey, key) } catch {}
    const url = new URL(location.href)
    url.searchParams.set('view', key)
    history.replaceState(null, '', url)
    if (motion.matches) {
      document.body.classList.add('concept-switching')
      setTimeout(() => document.body.classList.remove('concept-switching'), 340)
    }
  }
}

dockButtons.forEach(btn => {
  btn.onclick = () => applyConcept(btn.dataset.view, true)
})

const initialParam = document.documentElement.dataset.edition === 'pearl' ? 'C' : new URLSearchParams(location.search).get('view')?.toUpperCase()
let savedConcept = null
try { savedConcept = localStorage.getItem(conceptKey) } catch {}
applyConcept(validConcepts.includes(initialParam) ? initialParam : (validConcepts.includes(savedConcept) ? savedConcept : 'A'), false)

// Re-measure dock indicator after web fonts load
if (document.fonts?.ready) {
  document.fonts.ready.then(() => requestAnimationFrame(positionDockIndicator))
}

// =========================================================================
// 8. Interactive specular glass light & gentle 3D pearl parallax
// =========================================================================
let rafId = 0
function attachPointerLight(container) {
  if (!container) return
  container.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || !motion.matches) return
    const rect = container.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    container.style.setProperty('--mx', `${x}px`)
    container.style.setProperty('--my', `${y}px`)
  })
}

attachPointerLight(hero)
document.querySelectorAll('.tile, .reception, .choose-panel, .service-spotlight').forEach(attachPointerLight)

if (hero && heroStage) {
  hero.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || !motion.matches) return
    if (rafId) cancelAnimationFrame(rafId)
    rafId = requestAnimationFrame(() => {
      const r = hero.getBoundingClientRect()
      const nx = (e.clientX - r.left) / r.width - 0.5
      const ny = (e.clientY - r.top) / r.height - 0.5
      heroStage.style.setProperty('--px', `${(nx * -18).toFixed(2)}px`)
      heroStage.style.setProperty('--py', `${(ny * -14).toFixed(2)}px`)
      heroStage.style.setProperty('--rx', `${(ny * -5).toFixed(2)}deg`)
      heroStage.style.setProperty('--ry', `${(nx * 6).toFixed(2)}deg`)
    })
  })
  hero.addEventListener('pointerleave', () => {
    heroStage.style.setProperty('--px', '0px')
    heroStage.style.setProperty('--py', '0px')
    heroStage.style.setProperty('--rx', '0deg')
    heroStage.style.setProperty('--ry', '0deg')
  })
}

// =========================================================================
// 9. Choreographed scroll reveal (respects reduced motion)
// =========================================================================
function initReveals() {
  const targets = document.querySelectorAll('.tile, .person, .deal-stage, .family-frame, .choose-panel, .reception, .service-spotlight')
  if (!('IntersectionObserver' in window) || !motion.matches) return
  targets.forEach(el => el.classList.add('reveal-ready'))
  const io = new IntersectionObserver(entries => {
    let delay = 0
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      const el = entry.target
      el.style.setProperty('--reveal-delay', `${Math.min(delay, 5) * 65}ms`)
      el.classList.add('is-revealed')
      io.unobserve(el)
      delay++
    }
  }, {threshold: 0.08, rootMargin: '0px 0px -30px 0px'})

  targets.forEach(el => io.observe(el))
}

initReveals()
trackScroll()

