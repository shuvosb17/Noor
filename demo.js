/* নূর · ডেমো প্রিভিউ ২ — আগের ডিজাইন + নতুন UX
   মূল index.html / app.js / styles.css ছোঁয়া হয় না। */
const $ = (s, r = document) => r.querySelector(s)
const $$ = (s, r = document) => [...r.querySelectorAll(s)]
const BN = '০১২৩৪৫৬৭৮৯'
const bn = n => String(n).replace(/\d/g, d => BN[d])
const fmtNum = n => bn(Number(n || 0).toLocaleString('en-US'))
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const AR_RE = /[\u0600-\u06FF]/

/* ---------------- data ---------------- */
const CATS = {
  dhikr: { label: 'জিকির', color: '#6b4fa0' },
  dua: { label: 'দোয়া', color: '#2f7d63' },
  quran: { label: 'কুরআন', color: '#b07a22' },
  salah: { label: 'নামাজ', color: '#3f6bb0' },
  charity: { label: 'দান', color: '#b04f70' },
  fast: { label: 'রোজা', color: '#6f7d28' },
  ilm: { label: 'ইলম', color: '#a4573f' },
  other: { label: 'অন্যান্য', color: '#6f7588' }
}
const CAT_ORDER = Object.keys(CATS)
const SLOTS = ['তাহাজ্জুদ', 'ফজরের আগে', 'ফজরের পরে', 'যোহরের আগে', 'যোহরের পরে', 'আসরের আগে', 'আসরের পরে', 'মাগরিবের আগে', 'মাগরিবের পরে', 'এশার আগে', 'এশার পরে', 'যেকোনো সময়']
const PRAYERS = [
  { name: 'ফজর', t: 315 }, { name: 'যোহর', t: 725 }, { name: 'আসর', t: 935 },
  { name: 'মাগরিব', t: 1040 }, { name: 'এশা', t: 1120 }
]
const GOALS = [7, 10, 33, 50, 100, 300, 500, 1000]
const PRESETS = [33, 100, 300, 1000]

const SEED = [
  {
    id: 1, name: 'ইস্তিগফার', ar: 'أَسْتَغْفِرُ اللَّهَ', pron: 'আস্তাগফিরুল্লাহ',
    meaning: 'আমি আল্লাহর কাছে ক্ষমা চাই।',
    why: 'গুনাহ মাফ ও অন্তরের শান্তির জন্য',
    benefit: 'যে ব্যক্তি বেশি ইস্তিগফার করে, আল্লাহ তার দুশ্চিন্তা দূর করেন এবং রিজিকে প্রশস্ততা দেন।',
    source: 'সুনান আবু দাউদ ১৫১৮', category: 'dhikr', time: 0, goal: 100, done: 34, log: [34], favorite: true
  },
  {
    id: 2, name: 'দরুদ', ar: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ', pron: 'আল্লাহুম্মা সাল্লি আলা মুহাম্মাদ',
    meaning: 'হে আল্লাহ, মুহাম্মদ (ﷺ)-এর ওপর রহমত বর্ষণ করুন।',
    why: 'নবী ﷺ-এর সঙ্গে সম্পর্ক গভীর করতে',
    benefit: 'একবার দরুদ পাঠে আল্লাহ দশবার রহমত পাঠান এবং দশটি গুনাহ মাফ করেন।',
    source: 'সহিহ মুসলিম ৪০৮', category: 'dua', time: 2, goal: 1000, done: 220, log: [220], favorite: false
  },
  {
    id: 3, name: 'তাসবিহ', ar: 'سُبْحَانَ اللَّهِ', pron: 'সুবহানাল্লাহ',
    meaning: 'আল্লাহ সব ত্রুটি থেকে পবিত্র।',
    why: 'প্রশংসা ও মনকে স্থির রাখতে',
    benefit: 'জান্নাতে একটি গাছ রোপণ করা হয়; কিয়ামতের দিন মিজানে ভারী হবে।',
    source: 'সহিহ বুখারি ৬৪০৭', category: 'dhikr', time: 11, goal: 33, done: 33, log: [33], favorite: true
  },
  {
    id: 4, name: 'সাইয়্যিদুল ইস্তিগফার', ar: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ', pron: 'আল্লাহুম্মা আনতা রাব্বি লা ইলাহা ইল্লা আনতা',
    meaning: 'হে আল্লাহ, আপনি আমার প্রতিপালক; আপনি ছাড়া কোনো ইলাহ নেই।',
    why: 'দিনের শুরুতে ক্ষমা ও সুরক্ষার আশায়',
    benefit: 'সন্ধ্যায় পড়ে মারা গেলে জান্নাতে প্রবেশ করবে।',
    source: 'সহিহ বুখারি ৬৩০৬', category: 'dua', time: 1, goal: 1, done: 0, log: [], favorite: false
  },
  {
    id: 5, name: 'তাহাজ্জুদের ২ রাকাত', ar: '', pron: 'রাতের শেষ তৃতীয়াংশে দুই রাকাত নফল নামাজ',
    meaning: 'রাতের শেষ তৃতীয়াংশে দুই রাকাত নফল নামাজ।',
    why: 'আল্লাহর নৈকট্য ও দোয়া কবুলের আশায়',
    benefit: 'তাহাজ্জুদের সময় আল্লাহ বান্দার ডাকে সাড়া দেন এবং দোয়া কবুল করেন।',
    source: 'সহিহ মুসলিম ৭৫৮', category: 'salah', time: 0, goal: 1, done: 0, log: [], favorite: false
  }
]

/* ---------------- storage ---------------- */
const LS = 'noor_demo_v2'
let db
try { db = JSON.parse(localStorage.getItem(LS)) } catch (e) { db = null }
if (!db || !Array.isArray(db.items)) db = { items: JSON.parse(JSON.stringify(SEED)), prayers: [true, true, false, false, false] }
db.items.forEach(x => { if (!Array.isArray(x.log)) x.log = x.done ? [x.done] : [] })
if (!Array.isArray(db.prayers)) db.prayers = [false, false, false, false, false]
function saveDb() { try { localStorage.setItem(LS, JSON.stringify(db)) } catch (e) { /* ignore */ } }

const state = {
  view: 'home', cat: 'all', query: '', slot: -1,
  detailId: null, counterId: 1, editId: null, preview: null
}
function blankForm() {
  return { category: 'dhikr', time: 11, goal: 100, reminder: true, name: '', amal: '', ar: '', pron: '', meaning: '', why: '', benefit: '', source: '' }
}
let form = blankForm()

/* ---------------- time ---------------- */
const clockFmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dhaka', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' })
function dhakaNow() {
  const p = Object.fromEntries(clockFmt.formatToParts(Date.now()).map(({ type, value }) => [type, value]))
  return new Date(Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second))
}
function secondsNow() {
  const t = dhakaNow()
  return t.getUTCHours() * 3600 + t.getUTCMinutes() * 60 + t.getUTCSeconds()
}
const fmtT = m => { const h = Math.floor(m / 60) % 12 || 12; return bn(h) + ':' + bn(String(m % 60).padStart(2, '0')) }
function nextPrayer() {
  const s = secondsNow()
  let i = PRAYERS.findIndex(p => p.t * 60 > s)
  if (i < 0) i = 0
  return { i, left: prayerLeft(i) }
}
function prayerLeft(i) {
  let left = PRAYERS[i].t * 60 - secondsNow()
  if (left <= 0) left += 86400
  return left
}
function prayerNow() {
  const s = secondsNow()
  let idx = 0
  PRAYERS.forEach((p, i) => { if (s >= p.t * 60) idx = i })
  return idx
}
const clockText = s => [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(x => bn(String(x).padStart(2, '0'))).join(':')
function dateBn(d) {
  try { return d.toLocaleDateString('bn-BD', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }) }
  catch (e) { return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }) }
}

/* ---------------- shared bits ---------------- */
function dunesSvg() {
  return `<svg class="dunes" viewBox="0 0 320 92" preserveAspectRatio="none" aria-hidden="true">
   <defs><g id="palm"><path d="M0 1Q-2-12 1-22" fill="none" stroke="#b29d42" stroke-width="2"/><path fill="#adbd29" d="M1-22Q-8-32-13-22Q-6-26-2-21Q-13-23-14-13Q-8-20-2-20Q-10-16-6-9Q-5-16 1-20Q6-15 4-9Q10-15 3-20Q11-19 15-13Q14-22 4-22Q10-26 14-22Q10-31 2-23Q6-31 1-32Q-2-28 1-22"/></g></defs>
   <use href="#palm" transform="translate(19 35) scale(.8)"/><use href="#palm" transform="translate(80 35) scale(.48)"/><use href="#palm" transform="translate(211 43) scale(.52)"/>
   <path fill="#eb9000" d="M0 37Q47 24 67 29T119 37C154 39 147 26 194 36S266 42 320 27V92H0Z"/>
   <path fill="#faab2b" d="M0 46Q44 31 83 39C131 51 141 32 201 46S274 51 320 40V92H0Z"/>
   <path fill="#f49a0c" d="M0 69C54 38 113 55 159 44S243 53 320 39V92H0Z"/>
   <path fill="#e88900" opacity=".65" d="M36 92Q120 97 179 73T260 65L320 53V92Z"/>
  </svg>`
}
function nav(active) {
  const items = [
    ['home', 'আজ', 'M3 10 12 3l9 7v11h-6v-7H9v7H3Z'],
    ['library', 'আমল', 'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15'],
    ['tasbih', 'তাসবিহ', 'M12 3a8 8 0 1 0 .01 0M12 19v3m-2 0h4M9 11h6m-3-3v6'],
    ['progress', 'অগ্রগতি', 'M4 20v-7h3v7zm7 0V4h3v16zm7 0V9h3v11z']
  ]
  return `<nav class="tabbar" aria-label="প্রধান মেনু">${dunesSvg()}
    ${items.map(([v, label, icon]) => `<button class="${active === v ? 'active' : ''}" onclick="${v === 'tasbih' ? 'openTasbih()' : `go('${v}')`}" aria-label="${label}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${icon}"/></svg>${label}
    </button>`).join('')}
  </nav>`
}
function currentItem() {
  return db.items.find(x => x.id === state.counterId) || db.items[0]
}
function artFor(x, i) {
  return ['night-prayer.svg', 'book.svg', 'beads.svg'][i % 3]
}

/* ---------------- home ---------------- */
function mast() {
  const t = dhakaNow()
  const idx = state.preview ?? nextPrayer().i
  return `<div class="mast">
    <div class="mastrow">
      <small>ঢাকা, বাংলাদেশ · নমুনা সময় · ${dateBn(t)}</small>
      <select aria-label="নমুনা ওয়াক্ত" onchange="setPreview(this.value)">
        ${PRAYERS.map((p, i) => `<option value="${i}" ${i === idx ? 'selected' : ''}>${p.name} · ${fmtT(p.t)}</option>`).join('')}
      </select>
    </div>
    <div class="brand">নূর</div>
  </div>`
}
function hero() {
  const idx = state.preview ?? nextPrayer().i
  const p = PRAYERS[idx]
  const left = prayerLeft(idx)
  return `<section class="hero">
    <div class="heroin">
      <div class="date">${dateBn(dhakaNow())}</div>
      <div class="clock" id="heroClock">${clockText(left)}</div>
      <div class="next">পরবর্তী ওয়াক্ত · <b>${p.name}</b> ${fmtT(p.t)}</div>
    </div>
    <img src="sanctuary.svg" alt="">
  </section>`
}
function quick() {
  const items = [
    ['📗', 'লাইব্রেরি', "go('library')"],
    ['＋', 'নতুন', 'newAmal()'],
    ['📿', 'তাসবিহ', 'openTasbih()'],
    ['<svg viewBox="0 0 24 24" fill="currentColor" style="color:#8f71c2"><path opacity=".35" d="M12 3a9 9 0 1 0 9 9h-9Z"/><path d="M12 3v9h9A9 9 0 0 0 12 3Z"/></svg>', 'অগ্রগতি', "go('progress')"],
    ['🕌', 'নামাজ', "document.querySelector('.prayers').scrollIntoView({block:'center'})"]
  ]
  return `<div class="quick">${items.map(([icon, label, act]) => `<button onclick="${act}"><span class="q">${icon}</span>${label}</button>`).join('')}</div>`
}
function tile(x, art, big) {
  const cat = CATS[x.category] || CATS.other
  return `<button class="tile ${big ? 'big' : ''}" style="--c:${cat.color}" onclick="openDetail(${x.id})">
    <b>${esc(x.name)}</b>
    <span class="slot"><i></i>${cat.label} · ${SLOTS[x.time]}</span>
    <span class="nums">${fmtNum(x.done)} / ${fmtNum(x.goal)}</span>
    <progress class="progressbar" value="${Math.min(x.done, x.goal)}" max="${x.goal}"></progress>
    <span class="start" onclick="event.stopPropagation();startTasbih(${x.id})">শুরু ›</span>
    <img src="${art}" alt="">
  </button>`
}
function prayersCard() {
  const np = nextPrayer()
  return `<article class="prayers" aria-label="আজকের নামাজ">
    ${PRAYERS.map((p, i) => `<button class="${db.prayers[i] ? 'done' : ''} ${i === np.i ? 'now' : ''}" onclick="togglePrayer(${i})" aria-pressed="${!!db.prayers[i]}">
      <i>✓</i><b>${p.name}</b><small>${fmtT(p.t)}</small>
    </button>`).join('')}
  </article>`
}
function home() {
  const items = db.items
  return `${mast()}
  <main>
    ${hero()}
    ${quick()}
    <div class="shead"><h2>আজকের আমল</h2><button class="link" onclick="go('library')">সব দেখুন ›</button></div>
    <div class="grid">
      ${items[0] ? tile(items[0], 'sanctuary.svg', true) : ''}
      ${items[1] ? tile(items[1], 'book.svg', false) : ''}
      ${items[2] ? tile(items[2], 'beads.svg', false) : ''}
    </div>
    ${prayersCard()}
  </main>
  ${nav('home')}`
}

/* ---------------- library ---------------- */
function chipList() {
  return [['all', 'সব'], ['fav', 'প্রিয়'], ...CAT_ORDER.map(k => [k, CATS[k].label])].map(([k, l]) => {
    const c = k === 'all' || k === 'fav' ? '#5f4691' : CATS[k].color
    return `<button class="chip ${state.cat === k ? 'on' : ''}" style="--c:${c}" onclick="setCat('${k}')">${l}</button>`
  }).join('')
}
function filteredItems() {
  const q = state.query.trim().toLowerCase()
  return db.items.filter(x => {
    if (state.cat === 'fav') { if (!x.favorite) return false }
    else if (state.cat !== 'all' && x.category !== state.cat) return false
    if (state.slot >= 0 && x.time !== state.slot) return false
    if (!q) return true
    return [x.name, x.pron, x.why, x.benefit, x.meaning].join(' ').toLowerCase().includes(q)
  })
}
function entry(x, i) {
  const cat = CATS[x.category] || CATS.other
  const done = Math.min(100, Math.round(x.done / x.goal * 100))
  return `<article class="entry" style="--c:${cat.color}">
    <button class="entrymain" onclick="openDetail(${x.id})">
      <span class="ehead">
        <img src="${artFor(x, i)}" alt="">
        <span><b>${esc(x.name)}</b><small><i></i>${cat.label} · ${SLOTS[x.time]}</small></span>
      </span>
      <span class="tags">${(x.why || 'নিয়ত লেখা হয়নি').split(',')[0].trim() ? `<span class="tag">${esc((x.why || 'নিয়ত লেখা হয়নি').split(',')[0].trim())}</span>` : ''}<span class="tag">${fmtNum(x.goal)} লক্ষ্য</span></span>
      <span class="erow"><small>${fmtNum(x.done)} / ${fmtNum(x.goal)}</small><b>${x.done >= x.goal ? 'সম্পন্ন ✓' : x.done ? 'চালিয়ে যান →' : 'শুরু →'}</b></span>
      <progress class="progressbar" value="${done}" max="100"></progress>
    </button>
    <button class="star ${x.favorite ? 'on' : ''}" onclick="toggleFav(${x.id})" aria-label="প্রিয়" aria-pressed="${!!x.favorite}">${x.favorite ? '★' : '☆'}</button>
  </article>`
}
function libListHtml() {
  const items = filteredItems()
  if (!items.length) {
    return `<div class="empty"><span class="em">🍃</span><b>কোনো আমল পাওয়া যায়নি</b><small>নতুন আমল যোগ করুন বা ফিল্টার বদলান</small><button class="btn" style="flex:none" onclick="newAmal()">＋ নতুন আমল</button></div>`
  }
  return items.map(entry).join('')
}
function library() {
  const done = db.items.filter(x => x.done >= x.goal).length
  return `<div class="pagehead"><h1 class="pagetitle">আমার আমল</h1><button class="newbtn" onclick="newAmal()">＋ নতুন আমল</button></div>
  <main>
    <article class="overview">
      <small>দৈনিক লক্ষ্য</small>
      <strong>${bn(done)} / ${bn(db.items.length)} সম্পন্ন</strong>
      <progress class="progressbar" value="${done}" max="${db.items.length}"></progress>
      <img src="book.svg" alt="">
    </article>
    <div class="tools">
      <input id="q" type="search" placeholder="নাম বা নিয়ত খুঁজুন" value="${esc(state.query)}" oninput="setQuery(this.value)" aria-label="আমল খুঁজুন">
      <select id="slot" onchange="setSlot(this.value)" aria-label="সময়">
        <option value="-1">সব সময়</option>
        ${SLOTS.map((s, i) => `<option value="${i}" ${state.slot === i ? 'selected' : ''}>${s}</option>`).join('')}
      </select>
    </div>
    <div class="catchips" id="libChips">${chipList()}</div>
    <div id="libList">${libListHtml()}</div>
  </main>
  ${nav('library')}`
}
function setQuery(v) { state.query = v; $('#libList').innerHTML = libListHtml() }
function setCat(k) { state.cat = k; $('#libChips').innerHTML = chipList(); $('#libList').innerHTML = libListHtml() }
function setSlot(v) { state.slot = +v; $('#libList').innerHTML = libListHtml() }
function toggleFav(id) {
  const x = db.items.find(i => i.id === id)
  if (!x) return
  x.favorite = !x.favorite
  saveDb()
  toast(x.favorite ? 'প্রিয় তালিকায় যোগ হয়েছে ★' : 'প্রিয় তালিকা থেকে সরানো হয়েছে')
  render(false)
}

/* ---------------- tasbih ---------------- */
const BEADS = [[2, 84], [14, 52], [26, 28], [38, 12], [62, 12], [74, 28], [86, 52], [98, 84]]
function beads() { return BEADS.map(([x, y]) => `<span style="--x:${x}%;--y:${y}px"></span>`).join('') }
function tasbihView() {
  const x = currentItem()
  if (!x) return library()
  return `<div class="pagehead"><h1 class="pagetitle">তাসবিহ</h1><button class="iconbtn" onclick="go('home')" aria-label="বন্ধ">✕</button></div>
  <main class="tasbihbody">
    <article class="verse">
      <div class="vhead"><b>${esc(x.name)}</b><button class="change" onclick="go('library')">পরিবর্তন ›</button></div>
      ${x.ar ? `<div class="ar" lang="ar" dir="rtl">${esc(x.ar)}</div>` : ''}
      ${x.pron ? `<div class="pron">${esc(x.pron)}</div>` : ''}
      ${x.meaning ? `<div class="meaning">${esc(x.meaning)}</div>` : ''}
    </article>
    <div class="goalmid"><span>${SLOTS[x.time]} · লক্ষ্য ${fmtNum(x.goal)}</span></div>
    <div class="countzone" id="countzone">
      <div class="countnum" id="countNum">${fmtNum(x.done)}</div>
      <div class="string">${beads()}</div>
      <div class="hint">ট্যাপ করুন অথবা ডানে সোয়াইপ করুন →</div>
    </div>
    <div class="pctline"><span id="pctText">${Math.min(100, Math.round(x.done / x.goal * 100))}% সম্পন্ন</span><span id="pctNums">${fmtNum(x.done)} / ${fmtNum(x.goal)}</span></div>
    <form class="manual" onsubmit="manualAdd(event)">
      <input id="manualCount" type="number" min="1" max="999999" placeholder="সংখ্যা" aria-label="সংখ্যা">
      <button class="mini dark">যোগ</button>
      <button type="button" class="mini" onclick="addCount(-1)">শেষটি বাতিল</button>
    </form>
    <div class="panel actions2">
      <button onclick="editAmal(${x.id})">সম্পাদনা</button>
      <button onclick="copyAll()">সব কপি</button>
    </div>
    ${x.why ? `<article class="panel blockpanel tasbihnote"><div class="blabel">নিয়ত</div><p>${esc(x.why)}</p></article>` : ''}
  </main>
  ${nav('tasbih')}`
}
function bindCountzone() {
  const z = $('#countzone')
  if (!z) return
  let x0 = null, swiped = false
  z.addEventListener('pointerdown', e => { x0 = e.clientX; swiped = false; try { z.setPointerCapture(e.pointerId) } catch (err) {} })
  z.addEventListener('pointerup', e => {
    if (x0 != null && e.clientX - x0 > 40) { swiped = true; addCount(1) }
    x0 = null
  })
  z.addEventListener('click', () => {
    if (swiped) { swiped = false; return }
    addCount(1)
  })
}
function refreshCounter() {
  const x = currentItem()
  if (!x || !$('#countNum')) return
  $('#countNum').textContent = fmtNum(x.done)
  $('#pctText').textContent = Math.min(100, Math.round(x.done / x.goal * 100)) + '% সম্পন্ন'
  $('#pctNums').textContent = `${fmtNum(x.done)} / ${fmtNum(x.goal)}`
}
function addCount(n) {
  const x = currentItem()
  if (!x) return
  if (!Array.isArray(x.log)) x.log = []
  if (n > 0) { x.log.push(n); x.done += n }
  else { const v = x.log.pop(); if (v == null) return; x.done = Math.max(0, x.done - v) }
  saveDb()
  refreshCounter()
  if (n <= 0 || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const all = [...document.querySelectorAll('.string span')]
  const motion = { duration: 300, easing: 'cubic-bezier(.2,.75,.3,1)' }
  all.forEach((bead, i) => {
    const from = all[i - 1]
    const dx = from ? from.offsetLeft - bead.offsetLeft : -bead.offsetWidth
    const dy = from ? from.offsetTop - bead.offsetTop : 10
    bead.animate([{ translate: `${dx}px ${dy}px` }, { translate: `${dx * .5}px ${dy * .5}px`, offset: .5 }, { translate: '0 0' }], motion)
  })
}
function manualAdd(e) {
  e.preventDefault()
  const el = $('#manualCount')
  const v = +el.value
  el.value = ''
  if (v > 0) addCount(v)
}
function copyAll() {
  const x = currentItem()
  if (!x) return
  const text = [x.name, x.ar, x.pron, x.meaning, x.why, x.benefit, x.source].filter(Boolean).join('\n')
  copyText(text)
}
function copyText(text) {
  if (!text) return toast('কপি করার কিছু নেই')
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).then(() => toast('কপি হয়েছে ✓')).catch(() => prompt('কপি করুন', text))
  } else prompt('কপি করুন', text)
}

/* ---------------- detail ---------------- */
function detailView() {
  const x = db.items.find(i => i.id === state.detailId) || db.items[0]
  if (!x) return library()
  const cat = CATS[x.category] || CATS.other
  const pct = Math.min(100, Math.round(x.done / x.goal * 100))
  return `<div class="pagehead">
      <button class="iconbtn" onclick="go('library')" aria-label="ফিরে যান"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button>
      <h1 class="pagetitle" style="font-size:19px">আমলের বিস্তারিত</h1>
      <button class="iconbtn" onclick="toggleFav(${x.id})" aria-label="প্রিয়" aria-pressed="${!!x.favorite}">${x.favorite ? '★' : '☆'}</button>
    </div>
    <main>
      <article class="verse detailverse">
        <div class="vtags"><span class="tag cat" style="--c:${cat.color}">${cat.label}</span><span class="tag">${SLOTS[x.time]}</span></div>
        <div class="vhead"><b>${esc(x.name)}</b><button class="change" onclick="editAmal(${x.id})">সম্পাদনা</button></div>
        ${x.ar ? `<div class="ar" lang="ar" dir="rtl">${esc(x.ar)}</div>` : ''}
        ${x.pron ? `<div class="pron">${esc(x.pron)}</div>` : ''}
        ${x.meaning ? `<div class="meaning">${esc(x.meaning)}</div>` : ''}
      </article>

      <article class="panel progresspanel">
        <div class="pnums"><b>${fmtNum(x.done)} / ${fmtNum(x.goal)}</b><small>${x.done >= x.goal ? 'আজকের লক্ষ্য পূর্ণ' : 'আজ বাকি ' + fmtNum(x.goal - x.done) + ' বার'}</small></div>
        <span class="pbar"><i style="width:${pct}%"></i></span>
      </article>

      <div class="ctarow">
        <button class="btn" onclick="startTasbih(${x.id})">তাসবিহ শুরু করুন</button>
      </div>

      <article class="panel blockpanel">
        <div class="blabel">নিয়ত · কেন এই আমল</div>
        <p>${x.why ? esc(x.why) : '<span style="color:var(--muted)">এখনো লেখা হয়নি — সম্পাদনা করে যোগ করুন।</span>'}</p>
      </article>

      <article class="panel blockpanel warm">
        <div class="blabel">ফলাফল · এই আমল করলে কী হবে</div>
        <p>${x.benefit ? esc(x.benefit) : '<span style="color:var(--muted)">এখনো লেখা হয়নি — সম্পাদনা করে যোগ করুন।</span>'}</p>
        ${x.source ? `<span class="cite">📖 ${esc(x.source)}</span>` : ''}
      </article>

      <article class="panel rows">
        <div class="rowitem"><small>ধরন</small><b>${cat.label}</b></div>
        <div class="rowitem"><small>সময়</small><b>${SLOTS[x.time]}</b></div>
        <div class="rowitem"><small>দৈনিক লক্ষ্য</small><b>${fmtNum(x.goal)} বার</b></div>
        <div class="rowitem"><small>দলিল</small><b>${x.source ? esc(x.source) : '—'}</b></div>
      </article>
    </main>
    ${nav('library')}`
}

/* ---------------- compose ---------------- */
function composeView() {
  const f = form
  const catChips = CAT_ORDER.map(k => `<button type="button" class="chip ${f.category === k ? 'on' : ''}" style="--c:${CATS[k].color}" onclick="pickCat('${k}',this)"><span class="dot"></span>${CATS[k].label}</button>`).join('')
  const timeChips = SLOTS.map((s, i) => `<button type="button" class="chip time ${f.time === i ? 'on' : ''}" onclick="pickTime(${i},this)">${s}</button>`).join('')
  return `<div class="composebody">
    <div class="pagehead"><h1 class="pagetitle">${state.editId != null ? 'আমল সম্পাদনা' : 'নতুন আমল'}</h1><button class="iconbtn" onclick="go('home')" aria-label="বন্ধ">✕</button></div>
    <main>
      <article class="verse previewverse">
        <div class="vhead"><b id="pvName">${f.name ? esc(f.name) : 'আমলের নাম'}</b><span class="tag cat" id="pvCat" style="--c:${CATS[f.category].color}">${CATS[f.category].label}</span></div>
        <div class="ar" id="pvAr" dir="rtl">${esc(f.ar)}</div>
        <div class="pron" id="pvPron">${esc(f.pron || f.amal || 'আমল পেস্ট করলে এখানে দেখা যাবে')}</div>
        <div class="vtags"><span class="tag" id="pvTime">${SLOTS[f.time]}</span><span class="tag" id="pvGoal">লক্ষ্য ${fmtNum(f.goal)}</span></div>
      </article>

      <form id="amalForm" onsubmit="saveAmal(event)">
        <article class="panel fieldcard">
          <h2>আমল পেস্ট করুন</h2>
          <p class="phint">কপি করা আমল এখানে রাখুন — আরবি থাকলে নিজে থেকেই আলাদা হয়ে যাবে।</p>
          <div class="paste">
            <textarea id="fAmal" rows="3" placeholder="بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ&#10;অথবা উচ্চারণ / বাংলা লিখুন…" oninput="onAmalInput()">${esc(f.amal)}</textarea>
            <div class="pastefoot"><span>আরবি · উচ্চারণ · বাংলা</span><button type="button" class="pastebtn" onclick="pasteIt()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="4" width="10" height="4" rx="1.5"/><path d="M7 6H5.5A1.5 1.5 0 0 0 4 7.5v12A1.5 1.5 0 0 0 5.5 21h13a1.5 1.5 0 0 0 1.5-1.5v-12A1.5 1.5 0 0 0 18.5 6H17"/></svg>পেস্ট</button></div>
          </div>
          <div class="detect" id="detect"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m4.5 12.5 4.5 4.5 10-10"/></svg>আরবি শনাক্ত হয়েছে · আলাদা করা হয়েছে</div>
          <label class="flabel" for="fName">আমলের নাম</label>
          <input class="field" type="text" id="fName" placeholder="যেমন: ইস্তিগফার" value="${esc(f.name)}" oninput="sync()">
          <div class="grid2">
            <div><label class="flabel" for="fAr">আরবি</label><textarea class="field" id="fAr" lang="ar" dir="rtl" rows="2" oninput="sync()">${esc(f.ar)}</textarea></div>
            <div><label class="flabel" for="fPron">উচ্চারণ</label><textarea class="field" id="fPron" rows="2" placeholder="Astaghfirullah…" oninput="sync()">${esc(f.pron)}</textarea></div>
          </div>
          <details class="more"><summary>অর্থ <span>ঐচ্ছিক</span></summary><textarea class="field" id="fMeaning" rows="2" style="margin-top:6px" placeholder="আমলের অর্থ…">${esc(f.meaning)}</textarea></details>
        </article>

        <article class="panel fieldcard">
          <h2>আমলের ধরন</h2>
          <p class="phint">একটি বিভাগ বেছে নিন — লাইব্রেরি ও অগ্রগতিতে কাজে লাগবে।</p>
          <div class="chipwrap" id="catChips">${catChips}</div>
        </article>

        <article class="panel fieldcard">
          <h2>কেন এই আমল?</h2>
          <p class="phint">আপনার নিয়ত লিখুন — প্রতিবার পড়ার সময় এই কারণটাই আপনাকে ধরে রাখবে।</p>
          <textarea class="field" id="fWhy" rows="3" placeholder="যেমন: গুনাহ মাফ ও অন্তরের শান্তির জন্য…">${esc(f.why)}</textarea>
          <div class="suggests">${['গুনাহ মাফের জন্য', 'জান্নাতের আশায়', 'সুরক্ষার জন্য', 'রিজিক বৃদ্ধির জন্য', 'শিফার জন্য', 'শোকর আদায়ে'].map(s => `<button type="button" class="sugg" onclick="addWhy('${s}')">+ ${s}</button>`).join('')}</div>
        </article>

        <article class="panel fieldcard">
          <h2>এই আমল করলে কী হবে?</h2>
          <p class="phint">ফলাফল ও দলিল লিখে রাখুন — আমলের গুরুত্ব স্পষ্ট থাকে।</p>
          <textarea class="field" id="fBenefit" rows="3" placeholder="যেমন: বেশি ইস্তিগফার করলে আল্লাহ দুশ্চিন্তা দূর করেন…">${esc(f.benefit)}</textarea>
          <label class="flabel" for="fSource">দলিল / সূত্র <span class="opt">ঐচ্ছিক</span></label>
          <input class="field" type="text" id="fSource" placeholder="সহিহ মুসলিম ২৭০২" value="${esc(f.source)}">
        </article>

        <article class="panel fieldcard">
          <h2>কখন ও কতবার?</h2>
          <p class="phint">সময় বেছে নিন, দৈনিক লক্ষ্য ঠিক করুন।</p>
          <div class="chipwrap" id="timeChips">${timeChips}</div>
          <div class="goalbox">
            <button type="button" class="stepbtn" onclick="bumpGoal(-1)" aria-label="লক্ষ্য কমান">−</button>
            <div class="goalval"><b id="goalVal">${fmtNum(f.goal)}</b><small>দৈনিক লক্ষ্য</small></div>
            <button type="button" class="stepbtn" onclick="bumpGoal(1)" aria-label="লক্ষ্য বাড়ান">＋</button>
          </div>
          <div class="presets" id="goalPresets">${PRESETS.map(g => `<button type="button" class="chip ${f.goal === g ? 'on' : ''}" onclick="setGoal(${g},this)">${fmtNum(g)}</button>`).join('')}</div>
          <div class="switchrow">
            <div><b>সময়মতো মনে করিয়ে দাও</b><small>নির্বাচিত সময়ে একটি রিমাইন্ডার</small></div>
            <button type="button" class="switch ${f.reminder ? 'on' : ''}" onclick="toggleReminder(this)" aria-pressed="${f.reminder}" aria-label="রিমাইন্ডার"></button>
          </div>
        </article>

        <div class="savebar">
          <button type="button" class="btn ghost" onclick="go('home')">বাতিল</button>
          <button class="btn">${state.editId != null ? 'পরিবর্তন সংরক্ষণ' : 'আমল সংরক্ষণ করুন'}</button>
        </div>
      </form>
    </main>
  </div>`
}
function sync() {
  const name = $('#fName')?.value.trim(), ar = $('#fAr')?.value.trim()
  const pron = $('#fPron')?.value.trim(), amal = $('#fAmal')?.value.trim()
  if (!$('#pvName')) return
  $('#pvName').textContent = name || 'আমলের নাম'
  $('#pvAr').textContent = ar || ''
  $('#pvPron').textContent = pron || (amal && !AR_RE.test(amal) ? amal : 'আমল পেস্ট করলে এখানে দেখা যাবে')
}
function onAmalInput() {
  const v = $('#fAmal').value
  const lines = v.split(/\n/)
  const arLines = lines.filter(l => AR_RE.test(l))
  if (arLines.length) {
    const ar = arLines.join('\n').trim()
    if ($('#fAr').value.trim() !== ar) $('#fAr').value = ar
    const rest = lines.filter(l => l.trim() && !AR_RE.test(l)).join('\n').trim()
    if (rest && !$('#fPron').value.trim()) $('#fPron').value = rest
    $('#detect').classList.add('show')
  } else $('#detect').classList.remove('show')
  sync()
}
async function pasteIt() {
  try {
    const text = (await navigator.clipboard.readText()).trim()
    if (!text) return toast('ক্লিপবোর্ড খালি')
    $('#fAmal').value = text
    onAmalInput()
    toast('পেস্ট হয়েছে ✓')
  } catch (e) {
    toast('চিহ্নিত জায়গায় ম্যানুয়ালি পেস্ট করুন')
    $('#fAmal').focus()
  }
}
function pickCat(k, el) {
  form.category = k
  $$('#catChips .chip').forEach(b => b.classList.toggle('on', b === el))
  const pv = $('#pvCat')
  pv.textContent = CATS[k].label
  pv.style.setProperty('--c', CATS[k].color)
}
function pickTime(i, el) {
  form.time = i
  $$('#timeChips .chip').forEach(b => b.classList.toggle('on', b === el))
  $('#pvTime').textContent = SLOTS[i]
}
function setGoal(g, el) {
  form.goal = g
  $('#goalVal').textContent = fmtNum(g)
  $$('#goalPresets .chip').forEach(b => b.classList.toggle('on', b === el))
  $('#pvGoal').textContent = 'লক্ষ্য ' + fmtNum(g)
}
function bumpGoal(d) {
  let i = GOALS.indexOf(form.goal)
  if (i < 0) i = GOALS.findIndex(g => g > form.goal)
  if (i < 0) i = GOALS.length - 1
  i = Math.min(GOALS.length - 1, Math.max(0, i + d))
  const g = GOALS[i]
  form.goal = g
  $('#goalVal').textContent = fmtNum(g)
  $$('#goalPresets .chip').forEach(b => b.classList.toggle('on', +b.textContent.replace(/[^\d০-৯]/g, '') === g))
  $('#pvGoal').textContent = 'লক্ষ্য ' + fmtNum(g)
}
function toggleReminder(el) {
  form.reminder = !form.reminder
  el.classList.toggle('on', form.reminder)
  el.setAttribute('aria-pressed', String(form.reminder))
}
function addWhy(s) {
  const t = $('#fWhy')
  const cur = t.value.trim().replace(/[।,;]+$/, '')
  t.value = cur ? (cur.includes(s) ? cur : cur + ', ' + s) : s
  t.focus()
}
function saveAmal(e) {
  e.preventDefault()
  const name = $('#fName').value.trim()
  let amal = $('#fAmal').value.trim(), ar = $('#fAr').value.trim(), pron = $('#fPron').value.trim()
  if (!name) { toast('আমলের একটি নাম দিন'); $('#fName').focus(); return }
  if (!amal && !ar && !pron) { toast('আমল পেস্ট করুন বা উচ্চারণ লিখুন'); $('#fAmal').focus(); return }
  if (!ar && AR_RE.test(amal)) {
    ar = amal
    if (!pron) pron = amal.split(/\n/).filter(l => !AR_RE.test(l)).join(' ').trim()
  }
  if (!pron && amal) pron = amal
  const data = {
    name, ar, pron,
    meaning: $('#fMeaning').value.trim(), why: $('#fWhy').value.trim(),
    benefit: $('#fBenefit').value.trim(), source: $('#fSource').value.trim(),
    category: form.category, time: form.time, goal: form.goal, reminder: form.reminder
  }
  let item
  if (state.editId != null) {
    item = db.items.find(i => i.id === state.editId)
    Object.assign(item, data)
    toast('আমল আপডেট হয়েছে ✓')
  } else {
    item = { id: Date.now(), done: 0, log: [], favorite: false, ...data }
    db.items.unshift(item)
    toast('আমল সংরক্ষিত হয়েছে ✓')
  }
  saveDb()
  state.editId = null
  state.detailId = item.id
  state.counterId = item.id
  state.view = 'detail'
  render(true)
}

/* ---------------- progress ---------------- */
function progressView() {
  const days = ['শনি', 'রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র']
  const today = db.items.reduce((a, x) => a + x.done, 0)
  const vals = [96, 148, 72, 190, 120, 210, today]
  const max = Math.max(...vals, 1)
  const total = vals.reduce((a, b) => a + b, 0)
  const prayerDone = db.prayers.filter(Boolean).length
  const goalsDone = db.items.filter(x => x.done >= x.goal).length
  return `<div class="pagehead"><h1 class="pagetitle">অগ্রগতি</h1><span class="range">শেষ ৭ দিন</span></div>
  <main>
    <article class="overviewprog">
      <div class="otext">
        <small>শেষ ৭ দিন</small>
        <strong>${fmtNum(total)} জিকির</strong>
        <small>৬টি সক্রিয় দিন</small>
      </div>
      <div class="ring" style="--fill:80%"><b>২৮/৩৫</b><small>নামাজ</small></div>
    </article>

    <article class="panel">
      <div class="cardhead"><b>কার্যক্রম</b><span class="switchpills"><button class="on">আমল</button><button onclick="toast('এই ডেমোতে নামাজের চার্টও একই রকম দেখাবে')">নামাজ</button></span></div>
      <div class="bars">
        ${vals.map((v, i) => `<div class="col ${i === 6 ? 'today' : ''}">
          <span class="cnt">${bn(Intl.NumberFormat('en', { notation: 'compact' }).format(v))}</span>
          <span class="stem"><i style="height:${Math.max(6, v / max * 100)}%"></i></span>
          <span class="day">${days[i]}</span>
        </div>`).join('')}
      </div>
    </article>

    <article class="panel">
      <div class="cardhead"><b>আজকের নামাজ</b><small style="font-size:10.5px;color:var(--muted)">${bn(prayerDone)}/৫ নামাজ</small></div>
      <div class="prayerday">
        ${PRAYERS.map((p, i) => `<div class="${db.prayers[i] ? 'on' : ''}"><span>${db.prayers[i] ? '✓' : '·'}</span><small>${p.name}</small></div>`).join('')}
      </div>
    </article>

    <article class="panel">
      <div class="cardhead"><b>আমলের হিসাব</b><small style="font-size:10.5px;color:var(--muted)">${bn(goalsDone)}/${bn(db.items.length)} লক্ষ্য</small></div>
      ${db.items.slice().sort((a, b) => b.done - a.done).map(x => {
        const pct = Math.min(100, Math.round(x.done / x.goal * 100))
        return `<div class="breakrow"><span class="bn">${esc(x.name)}</span><span class="btrack"><i style="width:${pct}%"></i></span><b>${fmtNum(x.done)} / ${fmtNum(x.goal)}</b></div>`
      }).join('')}
    </article>
  </main>
  ${nav('progress')}`
}

/* ---------------- routing / render ---------------- */
function go(view) {
  if (state.view === 'compose') { form = blankForm(); state.editId = null }
  state.view = view
  render(true)
}
function openDetail(id) { state.detailId = id; state.view = 'detail'; render(true) }
function newAmal() { state.editId = null; form = blankForm(); state.view = 'compose'; render(true) }
function editAmal(id) {
  const x = db.items.find(i => i.id === id)
  if (!x) return
  state.editId = id
  form = {
    category: x.category || 'dhikr', time: x.time ?? 11, goal: x.goal || 100, reminder: !!x.reminder,
    name: x.name || '', amal: '', ar: x.ar || '', pron: x.pron || '', meaning: x.meaning || '',
    why: x.why || '', benefit: x.benefit || '', source: x.source || ''
  }
  state.view = 'compose'
  render(true)
}
function openTasbih(id) {
  if (id != null) state.counterId = id
  if (!currentItem()) return
  state.view = 'tasbih'
  render(true)
}
function startTasbih(id) { openTasbih(id) }
function setPreview(v) { state.preview = +v; render(false) }
function togglePrayer(i) {
  db.prayers[i] = !db.prayers[i]
  saveDb()
  render(false)
}
function render(scroll) {
  const views = { home, library, detail: detailView, compose: composeView, tasbih: tasbihView, progress: progressView }
  const view = views[state.view] || home
  $('#app').innerHTML = view()
  if (state.view === 'tasbih') bindCountzone()
  if (scroll) window.scrollTo({ top: 0 })
}

/* ---------------- toast / clock ---------------- */
let toastTimer
function toast(msg) {
  const el = $('#toast')
  el.textContent = msg
  el.classList.add('show')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => el.classList.remove('show'), 2200)
}
setInterval(() => {
  const el = $('#heroClock')
  if (el && state.view === 'home') el.textContent = clockText(prayerLeft(state.preview ?? nextPrayer().i))
}, 1000)

render()
