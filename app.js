const $=s=>document.querySelector(s), main=$('main'), num=n=>n.toLocaleString('en-GB')
const prayers=['Fajr','Dhuhr','Asr','Maghrib','Isha'], times=[315,725,935,1040,1120]
const palettes=['#e0d7ff #fff0db #342c4d #827697','#c6ebfa #eff9ef #164357 #50949e','#ffe0a1 #fff2cf #553d25 #b18a59','#ffcab1 #ffe2bf #612d36 #ab6163','#272949 #555985 white #242344','#def0ae #f5f8d9 #303313 #789532']
const options=a=>a.map((x,i)=>`<option value="${i}">${x}</option>`).join('')
const prayerClock=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Dhaka',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'})
function now(){
 const p=Object.fromEntries(prayerClock.formatToParts(Date.now()).map(({type,value})=>[type,value]))
 return new Date(Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second))
}
const key=(back=0)=>new Date(+now()-back*86400000).toISOString().slice(0,10)
let day=key(),page=0,id=0
const samples=NoorData.samples
let db=NoorData.seedDatabase()
const oldSamples=[
 ['দরুদ','আল্লাহুম্মা সাল্লি আলা মুহাম্মাদ','হে আল্লাহ, মুহাম্মদের ওপর রহমত বর্ষণ করুন।','দরুদ, দোয়া'],
 ['তাসবিহ','সুবহানাল্লাহ','আল্লাহ পবিত্র।','জিকির, প্রশংসা'],
 ['ইস্তিগফার','আস্তাগফিরুল্লাহ','আমি আল্লাহর কাছে ক্ষমা চাই।','ক্ষমা, জিকির']
]
function migrateOldSamples(){
 oldSamples.forEach((values,i)=>{
  const item=db.items[i],keys=['name','pron','meaning','tags']
  if(item?.ar===samples.items[i].ar && keys.every((k,j)=>item[k]===values[j])){
    keys.forEach(k=>item[k]=samples.items[i][k])
  }
 })
}
const record=(d=day)=>db.days[d]??={p:[],logs:{}}
const sum=(i,d)=> (record(d).logs[i]||[]).reduce((a,b)=>a+b,0)
function showProblem(error){
 const box=$('output')
 box.hidden=false
 box.textContent=error?.message||String(error)
}
function persist(){return NoorStorage.save(db)}
function save(){persist().then(render).catch(showProblem)}
function showVersion(){
 const version=window.NOOR_VERSION?.name||''
 const label=$('#appVersion')
 if(label)label.textContent=version?`v${version}`:''
}
function tick(){
 if(day!==key()){day=key();render()}
 const t=now(),s=t.getUTCHours()*3600+t.getUTCMinutes()*60+t.getUTCSeconds()
 let j=times.findIndex(m=>m*60>s)
 const left=(j<0?times[0]+1440:times[j])*60-s
 j=Math.max(j,0)
 const i=(j+4)%5
 const root=document.documentElement
 if(root.dataset.theme===String(i))return updateClock(j,left,t)
 root.dataset.theme=i
 palettes[i].split(' ').forEach((v,k)=>root.style.setProperty('--'+['sky','light','ink','building'][k],v))
 root.style.setProperty('--accent',['#68508c','#16647b','#845118','#963f46','#c6c4ff','#37390f'][i])
 $('#orb').setAttribute('d',i===4?'M0-26A26 26 0 1 0 26 0Q-5 6 0-26M-60-28h8m-4-4v8':'M-26 0a26 26 0 1 0 52 0a26 26 0 1 0-52 0')
 updateClock(j,left,t)
}
function updateClock(j,left,t){
 const current=(j+4)%5
 document.body.dataset.current=current
 document.querySelectorAll('.prayers button').forEach((button,i)=>button.classList.toggle('current',i===current))
 $('#next').textContent=`${prayers[j]} at ${fmt(times[j])} ${times[j]<720?'AM':'PM'}`
 $('#clock').textContent=[left/3600,left/60%60,left%60].map(x=>num(Math.floor(x)).padStart(2,'0')).join(':')
 $('#date').textContent=t.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'})
}
const fmt=m=>num(Math.floor(m/60)%12||12)+':'+num(m%60).padStart(2,'0')
function home(){
 main.innerHTML=`<div class="quick">${['Library','New','Tasbih','Progress','Prayers'].map((label,i)=>`<button onclick="${['go(1)','edit()','go(2)','go(3)',`document.querySelector('.prayers').scrollIntoView({block:'center'})`][i]}"><span>${['📗','＋','📿','◔','🕌'][i]}</span>${label}</button>`).join('')}</div>
 <div class="row"><h2>Today’s Amal</h2><button onclick="go(1)">View all ›</button></div><section>${cards()}</section>
 <article class="prayers" aria-label="Today’s prayers">${prayers.map((x,i)=>`<button aria-pressed="${!!record().p[i]}" class="${record().p[i]?'active':''}" onclick="record().p[${i}]=!record().p[${i}];save()">${x}<i>${record().p[i]?'✓':['☼','☀','☀','☼','☾'][i]}</i>${fmt(times[i])}</button>`).join('')}</article>`
}
const slots=['Tahajjud',...prayers.flatMap(x=>['Before '+x,'After '+x]),'Anytime']
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
function cards(){
 return db.items.map((x,i)=>({...x,i}))
 .sort((a,b)=>a.time-b.time).map((x,index)=>{
 const n=sum(x.i)
 if(page===0)return `<button class="tile" onclick="go(2,${x.i})"><b>${esc(x.name)}</b><small>${slots[x.time]}</small><span>${num(n)} / ${num(x.goal)}</span><progress value="${n}" max="${x.goal}"></progress><em>${n>=x.goal?'Done':n?'Resume ›':'Start ›'}</em><img alt="" src="${['night-prayer','book','beads'][index%3]}.svg"></button>`
 }).join('')||'No matches found'
}
const filters={query:'',slot:-1,tab:0}
function library(){
 const done=db.items.filter((x,i)=>sum(i)>=x.goal).length
 main.innerHTML=`<div class="row libraryTitle"><h2>My Library</h2><button onclick="edit()">＋ New Amal</button></div>
 <div class="overview"><img src="book.svg" alt=""><small>Daily goals</small><strong>${done} of ${db.items.length} complete</strong><progress value="${done}" max="${db.items.length}"></progress></div>
 <div class="tools"><input id="query" type="search" aria-label="Search library" placeholder="Search name or tag" value="${esc(filters.query)}"><select id="slot" aria-label="Prayer time"><option value="-1">All times</option>${options(slots)}</select></div>
 <div class="tabs">${['All','Favorites','In progress','Done'].map((t,i)=>`<button onclick="filters.tab=${i};showLibrary()">${t}</button>`).join('')}</div><section></section>`
 $('#slot').value=filters.slot
 $('#query').oninput=$('#slot').onchange=()=>{
 filters.query=$('#query').value
 filters.slot=+$('#slot').value
 showLibrary()
 }
 showLibrary()
}
function favorite(i){
 db.items[i].favorite=!db.items[i].favorite
 persist().then(showLibrary).catch(showProblem)
}
function showLibrary(){
 document.querySelectorAll('.tabs button').forEach((b,i)=>b.setAttribute('aria-pressed',filters.tab===i))
 $('section').innerHTML=db.items.map((x,i)=>({...x,i,n:sum(i)})).sort((a,b)=>a.time-b.time).filter(x=>
 (filters.slot<0||x.time===filters.slot)&&[true,x.favorite,x.n>0&&x.n<x.goal,x.n>=x.goal][filters.tab]&&
 [x.name,x.tags,x.pron,x.ar,x.meaning].join(' ').toLowerCase().includes(filters.query.trim().toLowerCase())
 ).map(x=>`<article class="entry">
 <button class="openAmal" onclick="go(2,${x.i})">
 <span class="entryHead"><img alt="" src="${x.time===0?'night-prayer':x.i%2?'beads':'book'}.svg"><span><b>${esc(x.name)}</b><small>${slots[x.time]}</small></span></span>
 <span class="tags">${(x.tags||'').split(/[,،]/).filter(t=>t.trim()).map(t=>`<small>${esc(t.trim())}</small>`).join('')}</span>
 <span class="row"><small>${num(x.n)} / ${num(x.goal)}</small><b>${x.n>=x.goal?'Completed ✓':x.n?'Resume →':'Start →'}</b></span>
 <progress value="${x.n}" max="${x.goal}"></progress></button>
 <button class="star" aria-label="Favorite ${esc(x.name)}" aria-pressed="${!!x.favorite}" onclick="favorite(${x.i})">${x.favorite?'★':'☆'}</button></article>`).join('')||
 `<p>${filters.tab===1?'Tap the star on an amal to save it here.':'No matching amal found.'}</p><button onclick="Object.assign(filters,{query:'',slot:-1,tab:0});library()">Show all</button>`
}
const fields={name:'Name',ar:'Arabic',pron:'Amal text or pronunciation (paste Bangla here)',meaning:'Meaning',source:'Source',tags:'Tags (comma-separated)'}
function edit(i=db.items.length){
 const x=db.items[i]||{},f=$('#editor')
 f.innerHTML=`<div class="row"><b>Amal details</b><button type="button" onclick="this.closest('dialog').close()">Close</button></div>`+
 Object.entries(fields).map(([k,v])=>`<label>${v}<textarea rows="${['name','tags','source'].includes(k)?1:2}" name="${k}" ${k==='ar'?'lang="ar" dir="rtl"':''} ${k==='name'?'required':''}>${esc(x[k])}</textarea></label>`).join('')+
 `<label>Daily goal<input required type="number" name="goal" min="1" max="99999999" value="${x.goal||1}"></label><label>Time<select name="time">${options(slots)}</select></label><button class="active">Save</button>`
 f.elements.time.value=x.time??11
 f.onsubmit=e=>{
 e.preventDefault()
 const data=Object.fromEntries(new FormData(f))
 if(!data.name.trim())return
 db.items[i]={...x,...data,goal:+data.goal,time:+data.time}
 $('dialog').close();save()
 }
 $('dialog').showModal()
}
async function copyText(k){
 const x=db.items[id],text=k?x[k]:Object.keys(fields).map(a=>x[a]).filter(Boolean).join('\n')
 try{await navigator.clipboard.writeText(text);$('output').hidden=false;$('output').textContent='Copied';setTimeout(()=>$('output').hidden=true,1500)}
 catch{prompt('Copy text',text)}
}
function add(n){
 tick()
 const log=record().logs[id]??=[]
 if(n>0)log.push(n)
 else if(!log.pop())return
 save()
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const motion={duration:300,easing:'cubic-bezier(.2,.75,.3,1)'}
 $('.count b').animate([{transform:'translateY(5px) scale(.94)'},{transform:'scale(1.1)',offset:.45},{transform:'none'}],motion)
 const beads=[...document.querySelectorAll('.string span')]
 const direction=n>0?1:-1
 beads.forEach((bead,i)=>{
   const from=beads[i-direction]
   const dx=from?from.offsetLeft-bead.offsetLeft:-direction*bead.offsetWidth
   const dy=from?from.offsetTop-bead.offsetTop:14
   bead.animate([{translate:`${dx}px ${dy}px`},{translate:`${dx*.5}px ${dy*.5-4}px`,offset:.5},{translate:'0px 0px'}],motion)
 })
}
function counter(){
 const x=db.items[id],n=sum(id)
 main.innerHTML=`<div class="row"><h2>Tasbih</h2><button aria-label="Close" onclick="go(0)">✕</button></div>
 <div class="verse"><div class="row"><b>${esc(x.name)}</b><button onclick="go(1)">Change ›</button></div>${x.ar?`<div lang="ar" dir="rtl">${esc(x.ar)}</div>`:''}${x.pron?`<div class="reading" dir="auto">${esc(x.pron)}</div>`:''}${x.meaning?`<small dir="auto">${esc(x.meaning)}</small>`:''}</div>
 <div class="goal">${slots[x.time]} · Goal ${num(x.goal)}</div>
 <button class="count" onclick="add(1)"><b>${num(n)}</b><span class="string">${Array.from({length:8},(_,i)=>`<span style="--x:${[0,11,22,33,67,78,89,100][i]}%;--y:${[42,24,11,3,3,11,24,42][i]}px"></span>`).join('')}</span>Tap or swipe right to count →</button>
 <form class="row" id="manual"><input aria-label="Count" placeholder="Count" type="number" required min="1" max="99999999" style="width:36%;margin:0"><button class="active">Add</button><button type="button" onclick="add(0)">Undo</button></form>
 <article class="amalDetails"><div class="row"><b>Amal details</b><button onclick="edit(id)">Edit</button><button class="active" onclick="copyText()">Copy all</button></div>
 ${['ar','pron','meaning','source'].filter(k=>x[k]).map(k=>{
 const label=k==='pron'?'Amal text':fields[k]
 return `<div class="detailLine"><div><small>${label}</small><div class="text" ${k==='ar'?'lang="ar" dir="rtl"':'dir="auto"'}>${esc(x[k])}</div></div>
 <button aria-label="Copy ${label}" title="Copy ${label}" onclick="copyText('${k}')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="3"/><path d="M15 5V4a2 2 0 0 0-2-2H5a3 3 0 0 0-3 3v8a2 2 0 0 0 2 2h1"/></svg></button></div>`
 }).join('')}</article>`
 $('#manual').onsubmit=e=>{e.preventDefault();add(+e.target.elements[0].value)}
 const bead=$('.count')
 let start
 bead.onpointerdown=e=>{start=e.clientX;bead.setPointerCapture(e.pointerId)}
 bead.onpointerup=e=>{
 if(e.clientX-start>40){bead.onclick=null;add(1)}
 }
}
function historyView(offset=0,metric=0){
 const week=Array.from({length:7},(_,i)=>{
   const date=key(6-i),p=record(date).p
   const label=opts=>new Date(date).toLocaleDateString('en-GB',{timeZone:'UTC',...opts})
   return {date,p,short:label({weekday:'short'}),title:label({day:'numeric',month:'short'}),
     values:[db.items.reduce((total,_,j)=>total+sum(j,date),0),p.filter(Boolean).length]}
 })
 const selected=week[6-offset]
 const total=k=>week.reduce((a,d)=>a+d.values[k],0)
 const peak=metric?5:Math.max(1,...week.map(d=>d.values[0]))
 const goals=db.items.filter((x,i)=>sum(i,selected.date)>=x.goal).length
 const count=selected.values[0]
 let end=0
 const slices=db.items.map((x,i)=>{
   const n=sum(i,selected.date),start=end
   end+=count?n/count*100:0
   const color=['var(--accent)','#df9840','#42ac9c'][i]||`hsl(${i*137.5%360} 57% 59%)`
   return {x,n,color,stop:`${color} ${start}% ${end}%`}
 })
 main.innerHTML=`<div class="row libraryTitle"><h2>Progress</h2><small>${week[0].title} – ${week[6].title}</small></div>
 <div class="overview weekly"><div><small>Last 7 days</small><strong>${num(total(0))} recitations</strong><small>${week.filter(d=>d.values.some(Boolean)).length} active days</small></div>
 <div class="ring" style="--fill:${total(1)/35*100}%"><b>${total(1)}/35</b><small>Prayers</small></div></div>
 <article class="activity"><div class="row"><b>Activity</b><div class="switch">${['Amal','Prayers'].map((name,i)=>`<button aria-pressed="${metric===i}" onclick="historyView(${offset},${i})">${name}</button>`).join('')}</div></div>
 <div class="bars">${week.map((d,i)=>`<button aria-pressed="${d===selected}" aria-label="${d.title}: ${num(d.values[metric])}" onclick="historyView(${6-i},${metric})">
 <span>${Intl.NumberFormat('en',{notation:'compact'}).format(d.values[metric])}</span>
 <span class="column"><span style="height:${100*d.values[metric]/peak}%"></span></span>${d.short}</button>`).join('')}</div></article>
 <div class="row"><h2>${offset?selected.title:'Today'}</h2><small>${selected.values[1]} of 5 prayers</small></div>
 <div class="prayerDay">${prayers.map((name,i)=>`<div><span aria-label="${selected.p[i]?'Logged':'Not logged'}">${selected.p[i]?'✓':'–'}</span>${name}</div>`).join('')}</div>
 <article class="breakdown"><div class="row"><b>Amal breakdown</b><small>${goals}/${db.items.length} goals</small></div>
 <small>${num(count)} recitations</small>
 <div class="pieLayout"><div class="amalPie" aria-hidden="true" style="background:${count?`conic-gradient(${slices.map(s=>s.stop).join(',')})`:'var(--track)'}"></div>
 <div>${slices.map(({x,n,color})=>`<div class="pieKey" style="--slice:${color}"><span>${esc(x.name)}</span><b>${count?num(Math.round(n/count*1000)/10)+'%':'—'}</b><small>${num(n)} / ${num(x.goal)}</small></div>`).join('')}</div></div></article>
 <article class="backupCard"><div class="row"><b>Backup</b><small>v${esc(window.NOOR_VERSION?.name||'')}</small></div>
 <small>Export a JSON file to move records from the browser to the phone, or to keep an extra copy.</small>
 <div class="backupActions"><button class="active" onclick="exportBackup()">Export backup</button><button onclick="chooseBackup()">Import backup</button></div></article>`
}
async function exportBackup(){
 try{await persist();await NoorStorage.exportBackup(db);toast('Backup ready')}
 catch(error){showProblem(error)}
}
function chooseBackup(){$('#backupFile').click()}
function toast(message){
 const box=$('output')
 box.hidden=false
 box.textContent=message
 setTimeout(()=>box.hidden=true,1500)
}
async function importBackupFile(file){
 if(!file)return
 try{
  const text=await file.text()
  const backup=NoorData.validateBackupText(text)
  if(!confirm('Replace the records on this device with the imported backup?'))return
  db=await NoorStorage.replaceAll(backup.data)
  migrateOldSamples()
  await persist()
  go(3)
  toast('Backup imported')
 }catch(error){showProblem(error)}
 finally{$('#backupFile').value=''}
}
function go(p,i=id){page=p;id=i;render();window.scrollTo(0,0)}
function render(){
 const views=[home,library,counter,historyView]
 views[page]()
 document.body.dataset.page=page
 const icons=['M3 10 12 3l9 7v11h-6v-7H9v7H3Z','M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15','M12 3a8 8 0 1 0 .01 0M12 19v3m-2 0h4M9 11h6m-3-3v6','M4 20v-7h3v7zm7 0V4h3v16zm7 0V9h3v11z']
 $('nav').innerHTML=['Today','Library','Tasbih','Progress'].map((x,i)=>`<button class="${page===i?'active':''}" onclick="go(${i})"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[i]}"/></svg>${x}</button>`).join('')
 const nav=$('nav')
 nav.prepend($('#dunes').content.cloneNode(true))
 if(page===0){
   nav.prepend($('.prayers'))
   tick()
 }
 nav.querySelectorAll('button[onclick^="go"]').forEach(button=>{
   button.setAttribute('aria-label',button.textContent)
 })
}
async function boot(){
 showVersion()
 try{
  const loaded=await NoorStorage.load()
  db=loaded.data
  migrateOldSamples()
  tick()
  setInterval(tick,1000)
  render()
 }catch(error){
  main.innerHTML=`<article class="backupCard"><b>Could not open saved records</b><p>${esc(error.message||error)}</p><small>Your existing data was left unchanged. Restore a backup after the problem is fixed.</small></article>`
  showProblem(error)
 }
}
$('#backupFile').onchange=event=>importBackupFile(event.target.files[0])
boot()
