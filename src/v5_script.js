<script>
(() => {
"use strict";

/* =========================================================
   STATE
   ========================================================= */
const KEY = "constant.proto.v5";
const TODAY = new Date(); TODAY.setHours(0,0,0,0);
const dayKey = d => `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;
const TKEY = dayKey(TODAY);
const keyDate = k => { const [y,m,d] = k.split("-").map(Number); return new Date(y,m-1,d); };
const addDays = (d,n) => { const x = new Date(d); x.setDate(x.getDate()+n); return x; };
const inVal = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const fromIn = v => v ? dayKey(keyDate(v)) : null;
const dk = n => dayKey(addDays(TODAY,n));
const GROUPS = ["Утро","День","Вечер"];
const MON = ["января","февраля","марта","апреля","мая","июня","июля","августа","сентября","октября","ноября","декабря"];
const MONN = ["январь","февраль","март","апрель","май","июнь","июль","август","сентябрь","октябрь","ноябрь","декабрь"];
const DAYS = ["воскресенье","понедельник","вторник","среда","четверг","пятница","суббота"];
const DN = ["пн","вт","ср","чт","пт","сб","вс"];
const PRESETS = [
  {g:"Утро", name:"Подъём до 7:00"}, {g:"Утро", name:"Зарядка 15 минут"}, {g:"Утро", name:"Первый час без телефона"}, {g:"Утро", name:"Медитация 10 минут"},
  {g:"День", name:"Вода 2 литра"}, {g:"День", name:"Чтение 30 минут"}, {g:"День", name:"10 000 шагов"}, {g:"День", name:"Без сладкого"},
  {g:"Вечер", name:"Дневник"}, {g:"Вечер", name:"Сон до 23:30"},
];
const DEMO = [
  {g:"Утро", name:"Подъём до 7:00", streak:23, best:23, done:true},
  {g:"Утро", name:"Зарядка 15 минут", streak:8, best:19, done:true},
  {g:"Утро", name:"Первый час без телефона", streak:3, best:11, done:false},
  {g:"День", name:"Вода 2 литра", streak:41, best:41, done:true},
  {g:"День", name:"Чтение 30 минут", streak:12, best:30, done:false},
  {g:"Вечер", name:"Дневник", streak:5, best:16, done:false},
  {g:"Вечер", name:"Сон до 23:30", streak:0, best:14, done:false, missed:true},
];
const DEMO_GOALS = [
  {name:"Запустить сайт-визитку", type:"steps", start:dk(-18), due:dk(26), steps:[
    {text:"Выбрать конструктор", done:true, date:dk(-14)}, {text:"Написать тексты", done:true, date:dk(-6)},
    {text:"Собрать макет", done:false, date:dk(4)}, {text:"Подключить домен", done:false, date:dk(12)}, {text:"Опубликовать", done:false, date:dk(24)}]},
  {name:"Пробежать 100 км", type:"count", cur:63, target:100, unit:"км", start:dk(-50), due:dk(34)},
  {name:"Прочитать 12 книг", type:"count", cur:2, target:12, unit:"книг", start:dk(-80), due:dk(285)},
  {name:"30 дней без сахара", type:"count", cur:12, target:30, unit:"дн.", start:dk(-12), due:dk(18)},
];
const DEMO_PLANS = [
  {text:"Сдать анализы", off:-1}, {text:"Позвонить Диме насчёт поездки", off:0, time:"19:00"},
  {text:"Записаться к стоматологу", off:1}, {text:"Оплатить интернет", off:1, time:"18:00"},
  {text:"Подготовить отчёт к встрече", off:3}, {text:"Купить подарок маме", off:9},
  {text:"Продлить страховку", off:34}, {text:"Налоговая декларация", off:120}, {text:"Купить билеты в отпуск", off:200},
];
const DEMO_NOTES = [
  {title:"Почему я это делаю", body:"Хочу к лету просыпаться без будильника и успевать час на себя до работы.\n\nЕсли сорвался — не бросать, а начать серию заново на следующий день."},
  {title:"Список книг", body:"1. Атомные привычки\n2. Глубокая работа\n3. Сила воли"},
];
let uid = Date.now();
const nid = () => (uid++).toString(36);
function fresh(){ return {name:"", onboarded:false, demo:false, start:TKEY, doneDay:TKEY, habits:[], goals:[], notes:[], plans:[], dayNotes:{}, reviews:{}, reminded:"", settings:{remind:true, remindAt:"21:00", morning:false, morningAt:"08:00", sysn:true, sound:true, vol:50, hum:true, intro:true, fx:true, tilt:true, calm:false, fsStart:false, top:false, wsize:1, dust:3, bright:100, lang:null, langChosen:false}}; }
function normGoal(g){
  if (!g.id) g.id = nid();
  if (g.type!=="steps") g.type = "count";
  if (!Array.isArray(g.steps)) g.steps = [];
  g.steps.forEach(st => { if (!st.id) st.id = nid(); });
  if (g.unit===undefined) g.unit = "";
  if (!(g.target>=1)) g.target = 1;
  if (!(g.cur>=0)) g.cur = 0;
  if (!g.start) g.start = TKEY;
  if (g.due===undefined) g.due = null;
  return g;
}
/* every value from storage or a backup file is re-typed and length-capped, so a damaged or hostile file
   can neither break the app nor smuggle markup into it */
const S_ = (v, n) => typeof v==="string" ? v.slice(0, n) : "";
const N_ = (v, lo, hi, d) => { v = +v; return isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v))) : d; };
const ID_ = v => typeof v==="string" && /^[a-z0-9]{1,24}$/i.test(v) ? v : nid();
const DK_ = v => typeof v==="string" && /^\d{4}-\d{1,2}-\d{1,2}$/.test(v) ? v : null;
const TM_ = v => typeof v==="string" && /^\d{2}:\d{2}$/.test(v) ? v : "";
const ARR_ = (v, n) => Array.isArray(v) ? v.slice(0, n).filter(x => x && typeof x==="object") : [];
const MAP_ = (v, f, n) => { const o = {}; if (v && typeof v==="object" && !Array.isArray(v)) for (const k of Object.keys(v).slice(0, n)){ const x = f(v[k], k); if (x!==undefined) o[k] = x; } return o; };
function cleanState(s){
  const f = fresh(), o = {};
  o.name = S_(s.name, 20); o.onboarded = !!s.onboarded; o.demo = !!s.demo;
  o.start = DK_(s.start) || f.start; o.doneDay = DK_(s.doneDay) || f.doneDay; o.since = DK_(s.since) || undefined;
  o.reminded = DK_(s.reminded) || ""; o.mReminded = DK_(s.mReminded) || "";
  o.habits = ARR_(s.habits, 200).map(h => ({ id:ID_(h.id), name:S_(h.name, 40) || "—", g: GROUPS.includes(h.g) ? h.g : GROUPS[0], done:!!h.done,
    streak:N_(h.streak,0,100000,0), best:N_(h.best,0,100000,0), missed:!!h.missed, wasMissed:!!h.wasMissed, since: DK_(h.since) || undefined }));
  o.goals = ARR_(s.goals, 100).map(g => ({ id:ID_(g.id), name:S_(g.name, 48) || "—", type: g.type==="steps" ? "steps" : "count", start: DK_(g.start) || f.start, due: DK_(g.due),
    unit:S_(g.unit, 10), target:N_(g.target,1,1e6,1), cur:N_(g.cur,0,1e6,0),
    steps: ARR_(g.steps, 200).map(st => ({ id:ID_(st.id), text:S_(st.text, 60) || "—", done:!!st.done, date: DK_(st.date) || "" })) }));
  o.goals.forEach(g => g.cur = Math.min(g.cur, g.target));
  o.plans = ARR_(s.plans, 2000).map(p => ({ id:ID_(p.id), date: DK_(p.date) || f.start, text:S_(p.text, 80) || "—", done:!!p.done, time:TM_(p.time) }));
  o.notes = ARR_(s.notes, 500).map(n => ({ id:ID_(n.id), title:S_(n.title, 120), body:S_(n.body, 20000), t:N_(n.t, 0, 9e15, Date.now()) }));
  o.dayNotes = MAP_(s.dayNotes, (v,k) => DK_(k) && typeof v==="string" ? v.slice(0, 5000) : undefined, 5000);
  o.reviews = MAP_(s.reviews, (v,k) => k.length<=20 ? (typeof v==="string" ? v.slice(0, 5000) : v===1 ? 1 : undefined) : undefined, 1000);
  const ids = new Set(o.habits.map(h => h.id));
  o.log = MAP_(s.log, (v,k) => DK_(k) && Array.isArray(v) ? v.filter(x => typeof x==="string" && ids.has(x)) : undefined, 4000);
  const st = s.settings && typeof s.settings==="object" ? s.settings : {}, fs = f.settings; o.settings = {};
  for (const k in fs){
    const d = fs[k], v = st[k];
    if (typeof d==="boolean") o.settings[k] = typeof v==="boolean" ? v : d;
    else if (typeof d==="number"){ const [lo,hi] = {vol:[0,100], dust:[0,3], bright:[50,150], wsize:[0,2]}[k] || [0,200]; o.settings[k] = N_(v===undefined ? d : v, lo, hi, d); }
    else if (k==="remindAt" || k==="morningAt") o.settings[k] = TM_(v) || d;
    else if (k==="lang") o.settings[k] = typeof v==="string" && /^[a-z]{2}$/.test(v) ? v : null;
    else o.settings[k] = d;
  }
  if (o.since===undefined) delete o.since;
  o.habits.forEach(h => { if (h.since===undefined) delete h.since; });
  return o;
}
function load(){
  let s = null;
  try { s = JSON.parse(localStorage.getItem(KEY)); } catch(e){}
  const f = fresh();
  if (!s || !s.habits) return f;
  try { s = cleanState(s); } catch(e){ return f; }
  for (const k in f) if (s[k]===undefined) s[k]=f[k];
  s.goals.forEach(normGoal);
  return s;
}
function save(){ try { localStorage.setItem(KEY, JSON.stringify(state)); } catch(e){} }
let state = load();
/* fullscreen: button, F11, double-click on the empty top bar */
const isFS = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
const TAU = window.__TAURI__ && window.__TAURI__.window ? window.__TAURI__.window.getCurrentWindow() : null;
if (TAU){
  document.body.classList.add("tauri");
  const $ = id => document.getElementById(id);
  $("tbMin").addEventListener("click", () => TAU.minimize());
  $("tbMax").addEventListener("click", () => TAU.toggleMaximize());
  $("tbClose").addEventListener("click", () => TAU.close());
  const syncMax = () => TAU.isMaximized().then(m => $("tbMax").classList.toggle("max-on", m)).catch(()=>{});
  TAU.onResized && TAU.onResized(syncMax); syncMax();
}
function toggleFS(){
  try {
    if (TAU){ TAU.isFullscreen().then(f => TAU.setFullscreen(!f).then(() => { document.body.classList.toggle("fs", !f); setTimeout(() => { dispatchEvent(new Event("resize")); if (typeof scene!=="undefined" && scene==="settings" && settingsTab==="window") panelSettings(); }, 90); })); return; }
    if (isFS()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else { const el = document.documentElement; (el.requestFullscreen || el.webkitRequestFullscreen).call(el); }
  } catch(_){}
}
function syncFS(){ setTimeout(() => { dispatchEvent(new Event("resize")); if (typeof scene!=="undefined" && scene==="settings" && settingsTab==="window") panelSettings(); }, 90); }
document.addEventListener("fullscreenchange", syncFS); document.addEventListener("webkitfullscreenchange", syncFS);
if (TAU){
  if (state.settings.fsStart){ TAU.setFullscreen(true).then(() => document.body.classList.add("fs")).catch(()=>{}); }
  if (state.settings.top && TAU.setAlwaysOnTop) TAU.setAlwaysOnTop(true).catch(()=>{});
} else if (state.settings.fsStart){ addEventListener("pointerdown", () => { if (!isFS()) toggleFS(); }, {once:true}); }
const winFS = () => TAU ? document.body.classList.contains("fs") : isFS();
addEventListener("keydown", e => { if (e.key==="F11"){ e.preventDefault(); toggleFS(); } });
/* ---- custom date / time pickers (replace the native popups) ---- */
const Pick = (() => {
  let pop = null, owner = null;
  const pad = n => String(n).padStart(2,"0");
  function close(){ if (pop){ pop.classList.remove("on"); const x = pop; setTimeout(() => x.remove(), 160); } pop = null; owner = null; }
  function place(inp){
    const r = inp.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight;
    let x = Math.min(Math.max(8, r.right - pw), innerWidth - pw - 8), y = r.bottom + 6;
    if (y + ph > innerHeight - 8) y = Math.max(8, r.top - ph - 6);
    pop.style.left = x + "px"; pop.style.top = y + "px";
  }
  function fire(inp){ inp.dispatchEvent(new Event("input",{bubbles:true})); inp.dispatchEvent(new Event("change",{bubbles:true})); }
  function open(inp){
    if (owner === inp){ close(); return; }
    close(); owner = inp; pop = document.createElement("div"); pop.className = "pk"; pop.setAttribute("role","dialog"); document.body.appendChild(pop);
    inp.type === "time" ? timeUI(inp) : dateUI(inp);
    place(inp); requestAnimationFrame(() => pop && pop.classList.add("on"));
  }
  function timeUI(inp){
    const [h0,m0] = (inp.value || "09:00").split(":").map(Number); let h = h0, m = m0;
    const mins = []; for (let i=0;i<60;i+=5) mins.push(i); if (mins.indexOf(m) < 0){ mins.push(m); mins.sort((a,b)=>a-b); }
    pop.classList.add("pk-time");
    pop.innerHTML = `<div class="pk-cols"><div class="pk-col" data-k="h">${Array.from({length:24},(_,i)=>`<button type="button" data-v="${i}" class="${i===h?"sel":""}">${pad(i)}</button>`).join("")}</div><span class="pk-colon">:</span><div class="pk-col" data-k="m">${mins.map(i=>`<button type="button" data-v="${i}" class="${i===m?"sel":""}">${pad(i)}</button>`).join("")}</div></div><div class="pk-foot"><button type="button" data-a="now">Сейчас</button><button type="button" data-a="ok" class="solid">Готово</button></div>`;
    const apply = () => { inp.value = pad(h)+":"+pad(m); fire(inp); };
    pop.querySelectorAll(".pk-col").forEach(c => { const sel = c.querySelector(".sel"); if (sel) c.scrollTop = sel.offsetTop - c.clientHeight/2 + sel.offsetHeight/2; });
    pop.onclick = e => { const b = e.target.closest("button"); if (!b) return; e.stopPropagation();
      if (b.dataset.a==="ok"){ Snd.click(); close(); return; }
      if (b.dataset.a==="now"){ const n = new Date(); h = n.getHours(); m = Math.round(n.getMinutes()/5)*5 % 60; }
      else { const k = b.parentNode.dataset.k, v = +b.dataset.v; if (k==="h") h = v; else m = v; }
      pop.querySelectorAll(".pk-col").forEach(c => { c.querySelectorAll("button").forEach(x => x.classList.toggle("sel", +x.dataset.v === (c.dataset.k==="h"?h:m))); const sel = c.querySelector(".sel"); if (sel && b.dataset.a==="now") c.scrollTo({top: sel.offsetTop - c.clientHeight/2 + sel.offsetHeight/2, behavior:"smooth"}); });
      Snd.click(); apply();
    };
  }
  function dateUI(inp){
    const parse = v => { const [y,m,d] = v.split("-").map(Number); return new Date(y,m-1,d); };
    const lo = inp.min ? parse(inp.min) : null, hi = inp.max ? parse(inp.max) : null;
    let cur = inp.value ? parse(inp.value) : null, view = new Date((cur || TODAY).getFullYear(), (cur || TODAY).getMonth(), 1);
    pop.classList.add("pk-date");
    const draw = () => {
      const first = (view.getDay()+6)%7, days = new Date(view.getFullYear(), view.getMonth()+1, 0).getDate(), mn = MONN[view.getMonth()];
      let cells = ""; for (let i=0;i<first;i++) cells += "<i></i>";
      for (let d=1; d<=days; d++){ const dt = new Date(view.getFullYear(), view.getMonth(), d), off = (lo && dt<lo) || (hi && dt>hi), isSel = cur && +dt===+cur, isT = +dt===+TODAY;
        cells += `<button type="button" data-d="${inVal(dt)}" class="${isSel?"sel":""}${isT?" today":""}"${off?" disabled":""}>${d}</button>`; }
      const prevOff = lo && new Date(view.getFullYear(), view.getMonth(), 0) < lo, nextOff = hi && new Date(view.getFullYear(), view.getMonth()+1, 1) > hi;
      pop.innerHTML = `<div class="pk-head"><button type="button" data-a="prev" aria-label="Предыдущий месяц"${prevOff?" disabled":""}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 6 8.5 12l6 6"/></svg></button><span>${mn[0].toUpperCase()+mn.slice(1)} ${view.getFullYear()}</span><button type="button" data-a="next" aria-label="Следующий месяц"${nextOff?" disabled":""}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 6l6 6-6 6"/></svg></button></div><div class="pk-dn">${DN.map(x=>`<span>${x}</span>`).join("")}</div><div class="pk-grid">${cells}</div><div class="pk-foot"><button type="button" data-a="clear">Очистить</button><button type="button" data-a="today">Сегодня</button></div>`;
      if (pop) place(inp);
    };
    draw();
    pop.onclick = e => { const b = e.target.closest("button"); if (!b || b.disabled) return; e.stopPropagation();
      const a = b.dataset.a;
      if (a==="prev"){ view = new Date(view.getFullYear(), view.getMonth()-1, 1); draw(); Snd.click(); return; }
      if (a==="next"){ view = new Date(view.getFullYear(), view.getMonth()+1, 1); draw(); Snd.click(); return; }
      if (a==="clear"){ inp.value = ""; fire(inp); Snd.click(); close(); return; }
      if (a==="today"){ if ((lo && TODAY<lo) || (hi && TODAY>hi)) return; inp.value = inVal(TODAY); fire(inp); Snd.click(); close(); return; }
      if (b.dataset.d){ inp.value = b.dataset.d; fire(inp); Snd.check(); close(); }
    };
  }
  document.addEventListener("click", e => {
    const t = e.target;
    if (t && t.matches && t.matches('input[type="date"],input[type="time"]')){ e.preventDefault(); open(t); return; }
    if (pop && !pop.contains(t)) close();
  }, true);
  document.addEventListener("keydown", e => { if (e.key==="Escape" && pop){ e.stopPropagation(); close(); } }, true);
  addEventListener("resize", close); document.addEventListener("scroll", e => { if (pop && !pop.contains(e.target)) close(); }, true);
  return {open, close};
})();
/* date fields: the native box keeps its value, but what you see is our own text — "29 декабря", not mm/dd/yyyy */
const CAL_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5.5" width="16" height="14" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/></svg>';
function dateLabel(v){ if (!v) return ""; const [y,m,d] = v.split("-").map(Number); return `${d} ${MON[m-1]}${y!==TODAY.getFullYear()?" "+y:""}`; }
function syncDate(inp){
  let w = inp.parentNode;
  if (!w.classList || !w.classList.contains("dwrap")){ w = document.createElement("span"); w.className = "dwrap"; inp.parentNode.insertBefore(w, inp); w.appendChild(inp);
    const t = document.createElement("span"); t.className = "dtxt"; w.appendChild(t); const ic = document.createElement("span"); ic.className = "dico"; ic.innerHTML = CAL_SVG; w.appendChild(ic); }
  const t = w.querySelector(".dtxt"), empty = !inp.value;
  const txt = empty ? tr(inp.id==="newStepDate" ? "Дата" : "Без срока") : dateLabel(inp.value);
  if (t.textContent !== txt) t.textContent = txt;     // write only on a real change, or the observer would feed itself
  if (t.classList.contains("ph") !== empty) t.classList.toggle("ph", empty);
}
function syncDates(root){ (root||document).querySelectorAll('input[type="date"]').forEach(syncDate); }
document.addEventListener("input", e => { if (e.target && e.target.type==="date") syncDate(e.target); }, true);
addEventListener("contextmenu", e => {
  if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
  e.preventDefault();
  if (phase!=="live" || !e.target.closest) return;
  let g = null; const row = e.target.closest(".goal[data-gid]");
  if (row) g = state.goals.find(q => String(q.id)===row.dataset.gid);
  else if (scene==="goals" && center.contains(e.target)) g = goalAt(e.clientX, e.clientY);
  if (g) openGoalCM(g, e.clientX, e.clientY);
});
addEventListener("selectstart", e => { if (!/^(INPUT|TEXTAREA)$/.test((e.target.nodeType===1?e.target:e.target.parentNode||{}).tagName||"")) e.preventDefault(); });
addEventListener("dragstart", e => e.preventDefault());
/* ---- real history: state.log[dayKey] = [habit ids done that day] ---- */
const YKEY = dayKey(addDays(TODAY, -1));
function logHas(k, id){ const a = state.log && state.log[k]; return !!a && a.indexOf(id) >= 0; }
function setLog(k, id, on){
  if (!state.log) state.log = {};
  const a = state.log[k] || (state.log[k] = []), i = a.indexOf(id);
  if (on && i < 0) a.push(id); else if (!on && i >= 0) a.splice(i, 1);
  if (!a.length) delete state.log[k];
}
function deriveHabits(){
  if (state.demo) return;
  if (!state.since) state.since = TKEY;
  for (const h of state.habits){
    if (!h.since) h.since = state.since;
    const start = keyDate(h.since);
    h.done = logHas(TKEY, h.id);
    let d = h.done ? new Date(TODAY) : addDays(TODAY, -1), n = 0;
    while (d >= start && logHas(dayKey(d), h.id)){ n++; d = addDays(d, -1); }
    h.streak = n;
    let run = 0, best = 0;
    for (let x = new Date(start); x <= TODAY; x = addDays(x, 1)){ if (logHas(dayKey(x), h.id)){ run++; if (run > best) best = run; } else run = 0; }
    h.best = Math.max(best, h.best || 0);
    const existedY = keyDate(h.since) <= addDays(TODAY, -1);
    h.missed = !h.done && n === 0 && existedY && h.best > 0;
  }
}
if (!state.demo){
  if (!state.log){ state.log = {}; if (state.doneDay) state.habits.forEach(h => { if (h.done) setLog(state.doneDay, h.id || "", true); }); }
  deriveHabits(); state.doneDay = TKEY; save();
} else if (state.doneDay !== TKEY){ state.habits.forEach(h=>{ if(!h.done && h.streak>0){ h.streak=0; h.missed=true; } h.done=false; }); state.doneDay=TKEY; save(); }
/* the app may stay open over midnight: reload into the new day quietly */
setInterval(() => {
  if (dayKey(new Date()) === TKEY) return;
  const a = document.activeElement; if (a && /INPUT|TEXTAREA/.test(a.tagName)) return;
  try { sessionStorage.setItem("constant.nointro", "1"); } catch(_){}
  location.reload();
}, 30000);
const habits = () => state.habits;
//@@I18N@@
// today's productivity = habits + today's dated to-dos (plans and goal steps) together
function dayTotals(){ const hs = habits(), td = allItems().filter(i => i.date===TKEY); return {done: hs.filter(h=>h.done).length + td.filter(i=>i.done).length, total: hs.length + td.length, hd: hs.filter(h=>h.done).length, hn: hs.length}; }
const pct = () => { const t = dayTotals(); return t.total ? Math.round(t.done / t.total * 100) : 0; };
function refreshCells(){ if (!state.demo) for (const c of cells) if (!c.today) c.v = realValue(c.date); }
function onDayChange(){
  refreshCells();
  document.getElementById("live").textContent = `Продуктивность ${pct()} процентов`;
  updateCounts();
  if (scene==="today") retarget(); else if (scene==="calendar") rebuildScene();
}
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const clamp = (v,a,b) => v<a?a:v>b?b:v;
const lerp = (a,b,t) => a+(b-a)*t;

/* =========================================================
   HISTORY (demo data is generated, a new user starts today)
   ========================================================= */
const weekdayMon = d => (d.getDay()+6)%7;
const todayRow = weekdayMon(TODAY);
const COLS = 53;
const cells = []; let cellMap = new Map();
function realValue(d){
  const k = dayKey(d); if (!state.since || d < keyDate(state.since)) return null;
  // same rule as today: habits and that day's to-dos count together
  const act = state.habits.filter(h => !h.since || keyDate(h.since) <= d), its = itemsOn(k);
  if (!act.length && !its.length) return null;
  return (act.filter(h => logHas(k, h.id)).length + its.filter(i => i.done).length) / (act.length + its.length);
}
function buildCells(){
  cells.length = 0;
  let seed = 7; const rnd = () => (seed = (seed*16807) % 2147483647) / 2147483647;
  for (let c=0;c<COLS;c++) for (let r=0;r<7;r++){
    const back = (COLS-1-c)*7 + (todayRow - r);
    if (back < 0) continue;
    const d = new Date(TODAY); d.setDate(d.getDate()-back);
    let v = null;
    if (state.demo){ const trend = 0.45 + 0.4*(1-back/371); v = Math.min(1, Math.max(0, trend + (rnd()-0.5)*0.7)); if (rnd()<0.07) v = 0; }
    else if (back > 0) v = realValue(d);
    cells.push({c, r, date:d, v: back===0 ? null : v, today: back===0});
  }
  cellMap = new Map(cells.map(c => [dayKey(c.date), c]));
}
buildCells();
function hash(s){ let h = 2166136261; for (let i=0;i<s.length;i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h>>>0) % 10000) / 10000; }
function dayValue(d){ const k = dayKey(d); if (k===TKEY) return pct()/100; const c = cellMap.get(k); return c ? c.v : null; }
function doneOn(h, d){
  const k = dayKey(d);
  if (k===TKEY) return h.done;
  if (!state.demo){ if (!h.since || d < keyDate(h.since)) return null; return logHas(k, h.id); }
  const v = dayValue(d); if (v===null || v===undefined) return null;
  const bias = 0.75 + 0.5*Math.min(h.best||0,40)/40;
  return hash(k + h.name) < clamp(v*bias, 0, 1);
}
function daysBack(n){ const out=[]; for (let i=1;i<=n;i++){ const d=new Date(TODAY); d.setDate(d.getDate()-i); out.push(d); } return out; }
function rate30(h){ const ds = daysBack(30).map(d=>doneOn(h,d)).filter(x=>x!==null); return ds.length ? ds.filter(Boolean).length/ds.length : null; }
function discipline30(){ const vs = daysBack(30).map(dayValue).filter(v=>v!==null && v!==undefined); return vs.length ? vs.reduce((a,b)=>a+b,0)/vs.length : null; }
function prev30(){ const vs = daysBack(60).slice(30).map(dayValue).filter(v=>v!==null && v!==undefined); return vs.length>=7 ? vs.reduce((a,b)=>a+b,0)/vs.length : null; }
function missed30(){ return daysBack(30).map(dayValue).filter(v=>v!==null && v!==undefined && v<0.5).length; }
function weekNo(d){ const j=new Date(d.getFullYear(),0,1); return Math.ceil(((d-j)/864e5 + weekdayMon(j) + 1)/7); }
const HUES = [[0,4],[0.2,8],[0.5,46],[0.75,82],[1,128]];
function hueFor(v){ for (let i=1;i<HUES.length;i++){ const [x1,h1]=HUES[i], [x0,h0]=HUES[i-1]; if (v<=x1) return Math.round(h0+(h1-h0)*(v-x0)/(x1-x0)); } return 128; }

/* =========================================================
   SOUND — barely there
   ========================================================= */
const Snd = {
  ctx:null, out:null,
  ok(){
    if (!state.settings.sound) return false;
    try {
      if (!this.ctx && !window.__TAURI__ && navigator.userActivation && !navigator.userActivation.hasBeenActive) return false;   // browsers refuse audio before the first click
      if (!this.ctx){ this.ctx = new (window.AudioContext||window.webkitAudioContext)(); this.out = this.ctx.createGain(); this.out.gain.value = (state.settings.vol===undefined?50:state.settings.vol)/50; this.out.connect(this.ctx.destination); }
      if (this.ctx.state === "suspended") this.ctx.resume();
      return this.ctx.state === "running";
    } catch(e){ return false; }
  },
  tone(f, dur, g, f2, type="sine", delay=0){
    if (!this.ok()) return;
    const c = this.ctx, t = c.currentTime + delay, o = c.createOscillator(), a = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t+dur);
    a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(g, t+0.006); a.gain.exponentialRampToValueAtTime(0.0001, t+dur);
    o.connect(a); a.connect(this.out); o.start(t); o.stop(t+dur+0.02);
  },
  click(){ this.tone(2100, 0.03, 0.006, 1500); },
  check(){ this.tone(880, 0.16, 0.009); this.tone(1320, 0.2, 0.005, null, "sine", 0.03); },
  win(){ [523,659,784,1047].forEach((f,i)=>this.tone(f, 0.9, 0.008, null, "sine", i*0.07)); },
  chime(){ this.tone(659, 0.7, 0.014); this.tone(988, 0.8, 0.009, null, "sine", 0.14); },
  hum(dur){
    if (state.settings.hum===false || !this.ok()) return;
    const c = this.ctx, t = c.currentTime;
    [55, 82.4].forEach((f,i) => { const o=c.createOscillator(), a=c.createGain(); o.frequency.value=f; a.gain.setValueAtTime(0.0001,t); a.gain.exponentialRampToValueAtTime(i?0.008:0.014, t+dur*0.85); a.gain.exponentialRampToValueAtTime(0.0001, t+dur+0.15); o.connect(a); a.connect(this.out); o.start(t); o.stop(t+dur+0.2); });
  },
  whoosh(){
    if (!this.ok()) return;
    const c = this.ctx, t = c.currentTime, len = c.sampleRate*0.9, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (let i=0;i<len;i++) d[i] = (Math.random()*2-1) * Math.pow(1-i/len, 2);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), a = c.createGain();
    s.buffer = buf; f.type = "lowpass"; f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(2400, t+0.25); f.frequency.exponentialRampToValueAtTime(400, t+0.9);
    a.gain.value = 0.018; s.connect(f); f.connect(a); a.connect(this.out); s.start(t);
  },
};
addEventListener("pointerdown", () => Snd.ok(), {once:true, capture:true});
addEventListener("keydown", () => Snd.ok(), {once:true, capture:true});

/* =========================================================
   CANVAS + PARTICLES
   ========================================================= */
const center = document.getElementById("center");
const cv = document.getElementById("stage"), ctx = cv.getContext("2d");
const fxc = document.getElementById("fx"), fx = fxc.getContext("2d");
let W=0, H=0, DPR=1, R={x0:0,w:0,cx:0};
const COL = { t:[172,171,168], a:[242,241,238], b:[134,142,154], w:[154,146,136], v:[142,138,154] };  // grey, bright, steel-blue, dusty amber, lavender
const GLYPH = 32, GL2 = 16, CROW = {}; let ATL = null, ATL2 = null;
// one atlas image for every colour (a row each), plus a half-size mip copy: all glyph draws share one source image
function buildAtlas(){
  const keys = Object.keys(COL); keys.forEach((k,i) => CROW[k] = i);
  const a = document.createElement("canvas"); a.width = GLYPH*10; a.height = GLYPH*keys.length;
  const g = a.getContext("2d"); g.font = `500 ${GLYPH*0.78}px Fira`; g.textAlign="center"; g.textBaseline="middle";
  keys.forEach((k,r) => { g.fillStyle = `rgb(${COL[k]})`; for (let i=0;i<10;i++) g.fillText(String(i), i*GLYPH+GLYPH/2, r*GLYPH+GLYPH/2+1); });
  const m = document.createElement("canvas"); m.width = GL2*10; m.height = GL2*keys.length;
  const mg = m.getContext("2d"); mg.imageSmoothingEnabled = true; mg.imageSmoothingQuality = "high";
  keys.forEach((k,r) => mg.drawImage(a, 0, r*GLYPH, GLYPH*10, GLYPH, 0, r*GL2, GL2*10, GL2));   // row by row: no bleeding between colours
  ATL = a; ATL2 = m;
}
function drawGlyph(ch,x,y,size,col,g=ctx){
  if (x < -size || y < -size || x > W+size || y > H+size) return;   // off screen: nothing to draw
  const d = size*DPR, h = size/2, r = CROW[col];
  if (d <= GL2) g.drawImage(ATL2, ch*GL2, r*GL2, GL2, GL2, x-h, y-h, size, size);
  else if (d <= GLYPH*1.05) g.drawImage(ATL, ch*GLYPH, r*GLYPH, GLYPH, GLYPH, x-h, y-h, size, size);
  else { g.imageSmoothingQuality = "high"; g.drawImage(ATL, ch*GLYPH, r*GLYPH, GLYPH, GLYPH, x-h, y-h, size, size); g.imageSmoothingQuality = "low"; }
}
const P = [];
const now = () => performance.now();
const ease = { outExpo:t=>t>=1?1:1-Math.pow(2,-10*t), inOut:t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2, out:t=>1-Math.pow(1-t,3), in3:t=>t*t*t };
function go(p,tx,ty,delay,dur,e="inOut"){ p.sx=p.x; p.sy=p.y; p.tx=tx; p.ty=ty; p.t0=now()+delay; p.dur=dur; p.e=e; }
const digit = () => (Math.random()*10)|0;
const gauss = () => (Math.random()+Math.random()+Math.random()-1.5)/1.5;

// render any short text as points; used for the day's percent and for the year-in-review figures
function sampleText(text, cx, cy, maxW, maxH, pctSuffix){
  const off = document.createElement("canvas"); off.width = W; off.height = H;
  const g = off.getContext("2d"); g.fillStyle = "#fff";
  let size = maxH;
  g.font = `600 ${size}px Fira`; let wN = g.measureText(text).width;
  g.font = `500 ${size*0.36}px Fira`; let wP = pctSuffix ? g.measureText("%").width + size*0.06 : 0;
  if (wN + wP > maxW){ const k = maxW/(wN+wP); size*=k; wN*=k; wP*=k; }
  const x0 = cx - (wN+wP)/2, base = cy + size*0.36;
  g.font = `600 ${size}px Fira`; g.fillText(text, x0, base);
  if (pctSuffix){ g.font = `500 ${size*0.36}px Fira`; g.fillText("%", x0 + wN + size*0.06, base - size*0.38); }
  const step = Math.max(4, Math.round(size/62));
  const data = g.getImageData(0,0,W,H).data, pts = [];
  let minY=1e9, maxY=-1e9;
  for (let y=0;y<H;y+=step) for (let x=0;x<W;x+=step) if (data[(y*W+x)*4+3]>140){ pts.push({x,y,pct:pctSuffix && x>x0+wN}); if(y<minY)minY=y; if(y>maxY)maxY=y; }
  if (!pts.length){ minY=cy-size*0.35; maxY=cy+size*0.35; }
  return {pts, box:{top:minY, bottom:maxY, step, cy:(minY+maxY)/2}};
}
let numBox = null, strip = null;
function sampleNumber(value){ const r = sampleText(String(value), R.cx, H*0.33, R.w*0.7, H*0.36, true); numBox = r.box; return r.pts; }

function layoutStrip(){
  const sizes = [], xs = []; let x = 0;
  for (let c=0;c<COLS;c++){ const s = 2.6 + 6*Math.pow(c/(COLS-1), 2.6); const pitch = s + 1.8; sizes.push(s); xs.push(x + pitch/2); x += pitch; }
  const maxPitch = sizes[COLS-1] + 1.8, yc = H - 58 - 3.5*maxPitch, left = R.cx - x/2;
  strip = {sizes, xs:xs.map(v=>v+left), yc, half:3.5*maxPitch, left, width:x};
  for (const c of cells){ const s=sizes[c.c], p=s+1.8; c.gx = strip.xs[c.c]; c.gy = yc + (c.r-3)*p; c.gs = s; }
}
function cellColor(c, val){
  const v = c.today ? val : c.v;
  if (v===null || v===undefined) return "rgba(255,255,255,0.045)";
  if (!v) return "rgba(255,255,255,0.07)";
  return `rgba(236,234,230,${(0.1 + 0.66*Math.pow(v,1.7)).toFixed(3)})`;
}

const DUST_N = 480, DUSTLV = [0, 0.34, 0.68, 1.01];
// dust is a real volume: ~55% fills the screen box, the rest extends far past every edge and deep in z,
// so turning the camera never reveals an empty side or a flat sheet
function setDust(p){
  const outer = Math.random()<0.45;
  if (outer){ p.fx=-W*0.9+Math.random()*W*2.8; p.fy=-H*0.7+Math.random()*H*2.2; p.z=(Math.random()-0.5)*Math.max(W,H)*1.5; p.ymin=-H*0.7; p.ymax=H*1.5; }
  else { p.fx=Math.random()*W; p.fy=Math.random()*H*0.8; p.z=(Math.random()-0.5)*620; p.ymin=-10; p.ymax=H*0.85; }
  p.kind="dust"; p.cell=null; p.target=null; p.baseA=0.05+Math.random()*0.13; p.fsize=8+Math.random()*5; const q=Math.random(); p.fcol = q<0.16?"b":q<0.22?"w":q<0.26?"v":"t"; }
function setNum(p,pt){ p.kind="num"; p.cell=null; p.target=null; p.fx=pt.x; p.fy=pt.y; p.z=(Math.random()-0.5)*110+(pt.pct?14:0); p.fsize=numBox.step*1.4; p.baseA=pt.pct?0.4+Math.random()*0.3:0.52+Math.random()*0.45; p.fcol="t"; }
function setForm(p,pt){ p.kind="form"; p.cell=null; p.fx=pt.x; p.fy=pt.y; p.z=pt.z||0; p.baseA=pt.a; p.fsize=pt.size; p.fcol=pt.col||"t"; p.target=pt.target||null; p.tw=pt.tw||0; p.occ=pt.occ||null; }
function makeParticles(){
  P.length = 0;
  const pts = sampleNumber(pct());
  layoutStrip();
  const total = Math.max(pts.length*2.4, 3200) + 1800 + cells.length + DUST_N;
  for (let i=0;i<total;i++) P.push({x:0,y:0,sx:0,sy:0,tx:0,ty:0,t0:0,dur:1,e:"out",ch:digit(),size:8,alpha:0,kind:"dust",m:0,ph:Math.random()*6.28,cell:null,z:0,target:null,fcol:"t"});
  let i = 0;
  if (state.onboarded && scene==="today"){
    for (const pt of pts.slice().sort((a,b)=>a.x-b.x||a.y-b.y)) setNum(P[i++], pt);
    for (const c of cells){ const p=P[i++]; p.kind="cell"; p.cell=c; p.fx=c.gx; p.fy=c.gy; p.z=0; p.baseA=1; p.fsize=8; }
  }
  for (; i<P.length; i++) setDust(P[i]);
}

/* =========================================================
   CAMERA (hover tilt, drag to turn)
   ========================================================= */
const cam = {yaw:0, pitch:0, dYaw:0, dPitch:0, drag:false, lx:0, ly:0, moved:0};
let mx=-1e4, my=-1e4, overCenter=false;
const F = 900;
const camScenes = {today:1, habits:1, goals:1, stats:1, settings:1, story:1};
function pivotY(){ return scene==="today" ? (numBox?numBox.cy:H*0.33) : scene==="story" ? H*0.36 : H*0.45; }
function pivotX(){ return scene==="story" ? W/2 : R.cx; }
function project(x,y,z){
  const px=pivotX(), py=pivotY(), dx=x-px, dy=y-py;
  const cy=Math.cos(cam.yaw), sy=Math.sin(cam.yaw), cp=Math.cos(cam.pitch), sp=Math.sin(cam.pitch);
  const x1=dx*cy+z*sy, z1=-dx*sy+z*cy, y1=dy*cp-z1*sp, z2=dy*sp+z1*cp, s=F/(F+z2);
  return [px+x1*s, py+y1*s, s, z2];
}
center.addEventListener("pointermove", e => {
  mx=e.clientX; my=e.clientY; overCenter=true;
  if (cam.drag){ cam.moved += Math.abs(e.clientX-cam.lx)+Math.abs(e.clientY-cam.ly); if (camScenes[scene]){ cam.dYaw=clamp(cam.dYaw+(e.clientX-cam.lx)*0.006,-1.1,1.1); cam.dPitch=clamp(cam.dPitch-(e.clientY-cam.ly)*0.005,-0.75,0.75); } cam.lx=e.clientX; cam.ly=e.clientY; }
});
center.addEventListener("pointerleave", () => { mx=my=-1e4; overCenter=false; });
center.addEventListener("pointerdown", e => {
  if (phase!=="live"||e.button!==0||scene==="notes"||e.target.closest("button,input,textarea,.calnav")) return;
  cam.drag=true; cam.moved=0; cam.lx=e.clientX; cam.ly=e.clientY; center.setPointerCapture(e.pointerId); if (camScenes[scene]) center.classList.add("dragging");
});
const endDrag = e => { if (cam.drag && cam.moved<5 && e && e.type==="pointerup") sceneClick(e.clientX, e.clientY); cam.drag=false; center.classList.remove("dragging"); };
center.addEventListener("pointerup", endDrag); center.addEventListener("pointercancel", endDrag);

/* =========================================================
   INTRO — black hole
   ========================================================= */
let phase="idle", introStart=0, uiShown=false, flashAt=-1e9, BH=null, onbAt=0, cellsAt=0, lastDt=0.016;
let scene = "today";
const T = {gather:450, collapse:1900, open:2650};
function startIntro(){
  document.body.classList.remove("ready","onboarding","storymode"); uiShown=false;
  setSceneClass("today"); scene = "today"; story = null; markNav("today");
  makeParticles();
  introStart = now();
  const m = Math.min(W,H);
  BH = {cx:W/2, cy:H*0.46, rin:m*0.075, rout:m*0.34, tilt:0.3};
  for (const p of P){
    p.ring = Math.random()<0.13;
    const u = Math.pow(Math.random(),1.7);
    p.rd = p.ring ? BH.rin*(1.18+Math.random()*0.12) : BH.rin*1.5+(BH.rout-BH.rin*1.5)*u;
    p.r0 = p.rd*(1.7+Math.random()*1.8); p.th = Math.random()*Math.PI*2;
    p.h0 = (Math.random()-0.5)*BH.rout*1.5; p.hd = (Math.random()-0.5)*p.rd*0.035;
    p.sz0 = 6+Math.random()*4; p.alpha = 0;
  }
  phase = "stars"; neb.cur = null; neb.prev = null; setSky("intro");
  Snd.hum(2.6);
}
function bhPos(p,r,h,B=BH){
  if (p.ring) return [B.cx+Math.cos(p.th)*r, B.cy+Math.sin(p.th)*r*0.98, false, 1];
  const xd=Math.cos(p.th)*r, zd=Math.sin(p.th)*r, ct=Math.cos(B.tilt), st=Math.sin(B.tilt);
  const y=h*ct-zd*st, z=h*st+zd*ct, s=F/(F+z*0.6);
  return [B.cx+xd*s, B.cy+y*s, z>0, s];
}
function openHole(fast){
  phase="assemble"; flashAt = fast ? -1e9 : now();
  if (!fast) Snd.whoosh();
  for (const p of P){
    if (!fast){ const a=Math.random()*6.283, j=Math.random()*8; p.x=BH.cx+Math.cos(a)*j; p.y=BH.cy+Math.sin(a)*j; p.size=3+Math.random()*3; p.alpha=0.95; }
    go(p, p.fx, p.fy, fast?0:Math.random()*140, fast?500:950+Math.random()*550, fast?"inOut":"outExpo");
  }
  setTimeout(state.onboarded ? showUI : startOnboarding, fast?250:650);
}
function showUI(){
  if (uiShown) return; uiShown=true; phase="live"; setSky(scene||"today");
  document.body.classList.remove("onboarding"); document.body.classList.add("ready");
  renderIdentity(); renderPanel(); placeOverlays();
  maybeSundayReview();
}
function skip(){ if (phase==="stars"||phase==="gather"||phase==="collapse") openHole(true); }
addEventListener("pointerdown", () => { if (phase==="stars"||phase==="gather"||phase==="collapse") skip(); }, true);

/* =========================================================
   SCENES — each tab gets its own picture made of the same digits
   ========================================================= */
function setSceneClass(s){ document.body.classList.remove("s-today","s-habits","s-goals","s-calendar","s-notes","s-stats","s-settings","s-story"); document.body.classList.add("s-"+s); }
function assign(pts){
  // pool: everything; the closest-in-x particles fly to the closest-in-x targets for a calm reflow
  const pool = P.slice().sort((a,b)=>a.x-b.x);
  const cap = Math.floor(pool.length*0.88);
  if (pts.length > cap){ const k = pts.length/cap; pts = pts.filter((_,i)=> Math.floor(i/k) !== Math.floor((i-1)/k)); }
  const tg = pts.slice().sort((a,b)=>a.x-b.x);
  const n = Math.min(pool.length, tg.length);
  const idx = []; for (let i=0;i<pool.length;i++) idx.push(i);
  // spread assignment evenly through the pool so the remainder dust stays everywhere
  const pick = new Set(); for (let k=0;k<n;k++) pick.add(Math.floor(k*pool.length/n));
  let k = 0;
  pool.forEach((p,i) => {
    if (pick.has(i) && k<n){
      const pt = tg[k++];
      if (pt.kind==="num") setNum(p, pt); else if (pt.kind==="cell"){ p.kind="cell"; p.cell=pt.cell; p.target=null; p.fx=pt.x; p.fy=pt.y; p.z=0; p.baseA=1; p.fsize=8; } else setForm(p, pt);
      p.m = 0;
    } else setDust(p);
    go(p, p.fx, p.fy, Math.random()*220, 900+Math.random()*400, "inOut");
  });
}
function sceneToday(){
  const pts = sampleNumber(pct()).map(p => ({...p, kind:"num"}));
  layoutStrip();
  for (const c of cells) pts.push({x:c.gx, y:c.gy, kind:"cell", cell:c});
  return pts;
}
let orbitInfo = [];
function sceneHabits(){
  const hs = habits(), cx = R.cx, cy = H*0.45, pts = [];
  const maxR = Math.min(R.w*0.47, H*0.75);
  for (let i=0;i<190;i++){ const r=Math.abs(gauss())*26; const a=Math.random()*6.283; pts.push({x:cx+Math.cos(a)*r, y:cy+Math.sin(a)*r*0.9, z:(Math.random()-0.5)*30, a:0.5+Math.random()*0.45, size:7}); }
  orbitInfo = [];
  const n = Math.max(hs.length,1);
  hs.forEach((h,i) => {
    const r = 70 + (i+0.5)*(maxR-70)/n, w = (0.24/Math.sqrt(i+1)) * (h.missed?0.5:1), a0 = i*2.4;
    const st = Math.min(h.streak, 40), pr = h.missed ? 14 : 7 + st*0.25, bright = h.missed ? 0.25 : 0.35 + 0.6*Math.min(h.streak,30)/30;
    orbitInfo.push({h, r, w, a0, pr});
    for (let j=0;j<90;j++){ const a=j/90*6.283; pts.push({x:cx+Math.cos(a)*r, y:cy+Math.sin(a)*r*0.4, z:Math.sin(a)*r*0.8, a:0.11, size:6}); }
    const m = 34 + st*2.5;
    for (let j=0;j<m;j++){
      const ox = gauss()*pr, oy = gauss()*pr, oz = gauss()*pr;
      const hueC = ["b","w","v","t"][i%4];
      pts.push({x:cx+r, y:cy, a:bright*(0.6+Math.random()*0.4), size:7, col: h.missed ? "t" : (h.streak>=14 && Math.random()<0.35) ? "a" : (Math.random()<0.6 ? hueC : "t"),
        target: t => { const a = a0 + w*t/1000; return [cx+Math.cos(a)*r+ox, cy+Math.sin(a)*r*0.4+oy, Math.sin(a)*r*0.8+oz]; }});
    }
  });
  return pts;
}
/* ---- dated items: one-off plans and dated goal steps ---- */
function itemsOn(key){
  const out = [];
  for (const p of state.plans) if (p.date===key) out.push({k:"plan", id:p.id, text:p.text, done:p.done, time:p.time||"", date:p.date});
  for (const g of state.goals) for (const st of g.steps) if (st.date===key) out.push({k:"step", id:st.id, gid:g.id, text:st.text, done:st.done, time:"", date:key, tag:g.name});
  out.sort((a,b) => (a.done-b.done) || (a.time||"99").localeCompare(b.time||"99"));
  return out;
}
function allItems(){
  const out = [];
  for (const p of state.plans) out.push({k:"plan", id:p.id, text:p.text, done:p.done, time:p.time||"", date:p.date});
  for (const g of state.goals) for (const st of g.steps) if (st.date) out.push({k:"step", id:st.id, gid:g.id, text:st.text, done:st.done, time:"", date:st.date, tag:g.name});
  return out;
}
const shortDate = k => { const d = keyDate(k); return `${d.getDate()} ${MON[d.getMonth()].slice(0,3)}${d.getFullYear()!==TODAY.getFullYear()?" "+d.getFullYear():""}`; };
function itemRef(k, id, gid){
  if (k==="plan") return state.plans.find(p=>p.id===id);
  const g = state.goals.find(g=>g.id===gid); return g && g.steps.find(st=>st.id===id);
}
function refreshItems(){
  if (scene==="today") renderList(); else if (scene==="calendar") panelCalendar(); else if (scene==="goals"){ panelGoals(); rebuildScene(); }
  onDayChange();
}
function planRow(it, o={}){
  const meta = [o.date ? shortDate(it.date) : "", it.time, it.tag ? "цель · "+it.tag : ""].filter(Boolean).join(" · ");
  const d = `data-k="${it.k}" data-id="${it.id}" data-g="${it.gid||""}"`;
  return `<div class="plan${it.done?" done":""}"><button class="pcheck" role="checkbox" aria-checked="${it.done}" data-act="plantoggle" ${d}><i></i><span class="pt"><span class="px">${esc(it.text)}</span>${meta?`<span class="pm${o.late?" late":""}">${esc(meta)}</span>`:""}</span></button>${o.push&&!it.done?`<button class="ibtn" data-act="planpush" ${d} aria-label="Перенести на завтра" title="На завтра">${ICON.next}</button>`:""}<button class="ibtn" data-act="plandel" ${d} aria-label="Удалить">${ICON.del}</button></div>`;
}

/* ---- goals: pace, lanes ---- */
function goalProg(g){ return g.type==="steps" ? (g.steps.length ? g.steps.filter(s=>s.done).length/g.steps.length : 0) : clamp(g.cur/g.target,0,1); }
function goalPace(g){
  const p = goalProg(g), r = {p, exp:null, state:"free", label:"без срока", daysLeft:null, need:""};
  if (p>=1){ r.state = "done"; r.label = "достигнута"; return r; }
  if (!g.due) return r;
  const sd = keyDate(g.start), dd = keyDate(g.due), total = Math.max(1,(dd-sd)/864e5), el = (TODAY-sd)/864e5;
  r.exp = clamp(el/total,0,1); r.daysLeft = Math.round((dd-TODAY)/864e5);
  if (r.daysLeft<0){ r.state = "over"; r.label = "срок вышел"; return r; }
  if (p+0.04 >= r.exp){ r.state = "ok"; r.label = "в графике"; }
  else { r.state = "late"; r.label = `отстаёшь на ${Math.max(1,Math.round((r.exp-p)*100))}%`; }
  if (g.type==="count" && r.daysLeft>0){ const w = (g.target-g.cur)/(r.daysLeft/7); r.need = `нужно ~${w>=10?Math.round(w):(Math.round(w*10)/10).toString().replace(".",",")} ${g.unit||"ед."}/нед`; }
  return r;
}
const daysWord = n => `${n} ${plural(n,"день","дня","дней")}`;
let goalInfo = [], selGoal = null;
function sceneGoals(){
  const real = state.goals.slice(0,7), ghost = !real.length;
  const list = ghost ? [{p:0.34},{p:0.74},{p:0.52}] : real.map(g => ({g}));
  const pts = []; goalInfo = [];
  const n = list.length, spacing = Math.min(R.w*0.84/n, 190), r = Math.min(32, spacing*0.26), colH = Math.min(H*0.36, 310), baseY = H*0.62;
  const x0 = R.cx - spacing*(n-1)/2, ROWS = n>5 ? 18 : 22, PER = n>5 ? 8 : 10, half = Math.min(R.w*0.47, spacing*n/2 + 90);
  for (let gx=-half; gx<=half; gx+=40) for (let gz=-170; gz<=330; gz+=46){
    const d = Math.hypot(gx/half, (gz-80)/260); if (d>1) continue;
    pts.push({x:R.cx+gx, y:baseY, z:gz, a:(ghost?0.28:0.6)*(1-d*d)+0.05, size:11, col:"t"});
  }
  list.forEach((it,gi) => {
    const g = it.g, pc = g ? goalPace(g) : {p:it.p, exp:null, state:"free", label:"", daysLeft:null}, p = pc.p, cx = x0 + gi*spacing, lg = ghost ? 0.45 : 1;
    for (let j=0;j<ROWS;j++){
      const f = (j+0.5)/ROWS, lit = f <= p + 1e-9, yj = baseY - f*colH, k = lit ? f/Math.max(p,0.01) : 0, sp = 0.00032*(1+0.3*Math.sin(j*1.3+gi));
      for (let q=0;q<PER;q++){
        const ph = q/PER*6.283 + j*0.41 + gi*1.7;
        pts.push({x:cx, y:yj, z:0, a: lit ? (0.5+0.5*k)*lg : 0.13*lg, size: lit?13:11, col: lit ? (k>0.82?"a":k>0.45?"b":"t") : "t",
          target: t => { const th = ph + t*sp; return [cx + Math.cos(th)*r, yj, Math.sin(th)*r]; }});
      }
    }
    for (let j=0;j<ROWS;j++){
      const f = (j+0.5)/ROWS; if (f > p + 1e-9) break;
      const yj = baseY - f*colH, k = f/Math.max(p,0.01), sp = 0.00032*(1+0.3*Math.sin(j*1.3+gi)), col = k>0.82?"a":k>0.45?"b":"t";
      for (let q=0;q<Math.round(PER*0.95);q++){
        const ph = Math.random()*6.283, rr = r*(0.12+0.68*Math.sqrt(Math.random()));
        pts.push({x:cx, y:yj, z:0, a:(0.3+0.42*k)*lg, size:11.5, col, target: t => { const th = ph - t*sp*0.7; return [cx + Math.cos(th)*rr, yj, Math.sin(th)*rr]; }});
      }
    }
    for (let q=0;q<14;q++){ const ph = q/14*6.283, yb = baseY; pts.push({x:cx, y:yb, z:0, a:0.7*lg, size:10, col:"b", target: t => { const th = ph + t*0.0002; return [cx+Math.cos(th)*(r+16), yb, Math.sin(th)*(r+16)]; }}); }
    if (p>0){
      const yh = baseY - Math.min(p,1)*colH;
      for (let q=0;q<12;q++){ const ph = q/12*6.283; pts.push({x:cx, y:yh, z:0, a:1*lg, size:14, col:"a", tw:1, target: t => { const th = ph - t*0.0012; return [cx+Math.cos(th)*(r+3), yh, Math.sin(th)*(r+3)]; }}); }
      for (let q=0;q<(p>=1?34:16);q++){ const f = q/16, dy = 8 + f*(p>=1?150:80), sw = (Math.random()-0.5)*r*0.9; pts.push({x:cx+sw, y:yh-dy, z:(Math.random()-0.5)*r, a:(0.85*(1-f))*lg, size:11, col:q%3?"b":"a"}); }
    }
    goalInfo.push({g, ghost, cx, baseY, colH, r, pc, spacing});
  });
  return pts;
}
let cal = null, selDay = TKEY, calOff = 0;
function sceneCalendar(){
  const pts = [];
  const base = new Date(TODAY.getFullYear(), TODAY.getMonth()+calOff, 1);
  const y = base.getFullYear(), m = base.getMonth(), first = new Date(y,m,1), days = new Date(y,m+1,0).getDate();
  const off = weekdayMon(first), rows = Math.ceil((off+days)/7);
  const gap = 8, cs = Math.floor(Math.min((R.w-120)/7 - gap, (H-250)/rows - gap, 86));
  const gw = 7*cs + 6*gap, gh = rows*cs + (rows-1)*gap, left = R.cx - gw/2, top = Math.max(120, H*0.5 - gh/2 + 10);
  cal = {cells:[], left, top, cs, gap, gw};
  for (let d=1; d<=days; d++){
    const i = off + d - 1, cx = left + (i%7)*(cs+gap), cy = top + Math.floor(i/7)*(cs+gap), date = new Date(y,m,d);
    const future = date > TODAY, v = future ? null : dayValue(date);
    cal.cells.push({x:cx, y:cy, date, v, future, key:dayKey(date)});
    const n = 5, inset = cs*0.22, sp = (cs-inset*2)/(n-1);
    for (let a=0;a<n;a++) for (let b=0;b<n;b++){
      if (future && (a+b)%3) continue;
      const vv = v===null||v===undefined ? 0 : v;
      const on = !future && hash(dayKey(date)+a+","+b) < 0.25 + vv*0.75;
      pts.push({x: cx+inset+b*sp, y: cy+inset+a*sp+4, a: future ? 0.04 : on ? 0.18+0.72*vv : 0.05, size: Math.max(6, cs*0.11), col: dayKey(date)===TKEY && on ? "a":"t"});
    }
  }
  return pts;
}
function sceneNotes(){
  const pts = [], cols = Math.floor(R.w/22);
  for (let i=0;i<560;i++){
    const c = (Math.random()*cols)|0, x = R.x0 + 11 + c*22, sp = 14 + Math.random()*38, y0 = Math.random()*(H+40);
    pts.push({x, y:y0, a:0.04+Math.random()*0.12, size:9, tw:2, target: t => [x, ((y0 + sp*t/1000) % (H+40)) - 20, 0]});
  }
  return pts;
}
let BH2 = null;
function bh3(xd,h,zd){ const B=BH2, ct=Math.cos(B.tilt), st=Math.sin(B.tilt); return [B.cx+xd, B.cy+h*ct-zd*st, h*st+zd*ct]; }
function sceneStats(){
  const pts = [], d = discipline30() ?? pct()/100, miss = state.demo ? missed30() : 0;
  const m = Math.min(R.w, H);
  BH2 = {cx:R.cx, cy:H*0.45, rin:m*0.06, rout:Math.min(R.w*0.42, m*0.36), tilt:0.32};
  const B = BH2, gA = 0.45+0.55*d;
  // thick, flared accretion disk
  for (let i=0;i<1900;i++){
    const u = Math.pow(Math.random(),1.6), r = B.rin*1.5 + (B.rout-B.rin*1.5)*u;
    const th0 = Math.random()*6.283, flare = 0.03+0.2*Math.pow((r-B.rin)/(B.rout-B.rin),1.2);
    const h = (Math.random()+Math.random()+Math.random()-1.5)*r*flare;
    const w = Math.min(2.2, 0.9*Math.pow(B.rin*1.5/r,1.5)), inner = Math.pow(B.rin/r,0.8);
    pts.push({x:B.cx, y:B.cy, a:(0.12+0.7*inner)*gA, size:6+Math.random()*3, occ:true,
      col: inner>0.7 ? "a" : inner>0.42 ? "w" : Math.random()<0.35 ? "b" : "t",
      target: t => { const th = th0 + w*t/1000, [x,y,z] = bh3(Math.cos(th)*r, h, Math.sin(th)*r); return [x,y,z,false]; }});
  }
  // faint spherical skin around the horizon: the hole becomes a ball, not a ring
  const N = 340, ga = Math.PI*(3-Math.sqrt(5));
  for (let i=0;i<N;i++){
    const yy = 1-2*(i+0.5)/N, rr = Math.sqrt(1-yy*yy), lon0 = i*ga, rad = B.rin*1.16;
    pts.push({x:B.cx, y:B.cy, a:(0.2+0.3*Math.random())*gA, size:5.5+Math.random()*2, occ:true, col:"a",
      target: t => { const lon = lon0 + t*0.00012, [x,y,z] = bh3(Math.cos(lon)*rr*rad, yy*rad, Math.sin(lon)*rr*rad); return [x,y,z,false]; }});
  }
  // polar jets, pushed out along the spin axis
  for (let i=0;i<260;i++){
    const ph = Math.random(), sg = i%2 ? 1 : -1, spread = Math.random()*B.rin*0.28, an = Math.random()*6.283;
    pts.push({x:B.cx, y:B.cy, a:0.55, size:6+Math.random()*2.5, occ:true, fall:true, col: Math.random()<0.4 ? "b" : "t",
      target: t => { const f = ((t/6500)+ph)%1, hh = sg*(B.rin*1.1 + f*B.rout*0.95), k = 1+f*1.6, [x,y,z] = bh3(Math.cos(an)*spread*k, hh, Math.sin(an)*spread*k); return [x,y,z,false,f]; }});
  }
  // missed days fall in along the disk
  for (let i=0;i<miss*7;i++){
    const ph = Math.random(), th0 = Math.random()*6.283;
    pts.push({x:B.cx, y:B.cy, a:0.7, size:8, col:"a", occ:true, fall:true,
      target: t => { const f = ((t/7000) + ph) % 1, r = B.rout*1.25*(1-f) + B.rin*0.4*f, th = th0 + f*f*14, [x,y,z] = bh3(Math.cos(th)*r, 0, Math.sin(th)*r); return [x,y,z,false,f]; }});
  }
  return pts;
}
// settings: a slow armillary of digits — sphere, three tilted orbits, tiny satellites
function sceneSettings(){
  const pts = [], cx = R.cx, cy = H*0.45, r0 = Math.min(R.w*0.26, H*0.2), N = 1100, ga = Math.PI*(3-Math.sqrt(5));
  for (let i=0;i<N;i++){
    const yy = 1-2*(i+0.5)/N, rr = Math.sqrt(1-yy*yy), lon0 = i*ga, lat = yy;
    pts.push({x:cx, y:cy, a:0.1+0.34*Math.random(), size:6.5+Math.random()*2.5, col: Math.random()<0.1 ? "b" : "t", tw: Math.random()<0.2?1:0,
      target: t => { const lon = lon0 + t*0.00011; return [cx+Math.cos(lon)*rr*r0, cy+lat*r0, Math.sin(lon)*rr*r0, false]; }});
  }
  const rings = [{rad:1.42, tx:0.5, tz:0.2, sp:0.00022, col:"a", n:230}, {rad:1.72, tx:-0.95, tz:0.9, sp:-0.00016, col:"w", n:260}, {rad:2.05, tx:1.35, tz:-0.5, sp:0.00011, col:"b", n:300}];
  for (const rg of rings){
    const cX=Math.cos(rg.tx), sX=Math.sin(rg.tx), cZ=Math.cos(rg.tz), sZ=Math.sin(rg.tz);
    const pos = (th) => { const x=Math.cos(th)*r0*rg.rad, z=Math.sin(th)*r0*rg.rad, y1=-z*sX, z1=z*cX, x2=x*cZ-y1*sZ, y2=x*sZ+y1*cZ; return [cx+x2, cy+y2, z1, false]; };
    for (let i=0;i<rg.n;i++){
      const th0 = i/rg.n*6.283 + Math.random()*0.02;
      pts.push({x:cx, y:cy, a:0.2+0.3*Math.random(), size:6+Math.random()*2, col:rg.col, target: t => pos(th0 + t*rg.sp)});
    }
    for (let k=0;k<3;k++){ const th0 = k*2.09 + rg.tx; pts.push({x:cx, y:cy, a:0.95, size:12, col:"a", target: t => pos(th0 + t*rg.sp*1.9)}); }
  }
  return pts;
}
function sceneStory(fig){ const r = sampleText(fig, W/2, H*0.36, W*0.7, H*0.34, /%$/.test(fig) && false); return r.pts.map(p => ({x:p.x, y:p.y, z:(Math.random()-0.5)*36, a:0.5+Math.random()*0.45, size:r.box.step*1.4})); }

function switchTab(t, quiet){
  if (t===scene && !quiet) return;
  if (!quiet) Snd.click();
  scene = t; setSceneClass(t); setSky(t);
  markNav(t);
  cam.dYaw = cam.dPitch = 0;
  rebuildScene();
  renderPanel();
  placeOverlays();
}
function markNav(t){
  document.querySelectorAll("[data-tab]").forEach(b => { if (b.dataset.tab===t) b.setAttribute("aria-current","page"); else b.removeAttribute("aria-current"); });
  const nav = document.getElementById("nav"); let pill = nav.querySelector(".navpill");
  if (!pill){ pill = document.createElement("i"); pill.className = "navpill"; nav.prepend(pill); nav.classList.add("haspill"); }
  const b = nav.querySelector(`[data-tab="${t}"]`);
  if (b){ pill.style.transform = `translateY(${b.offsetTop}px)`; pill.style.opacity = 1; } else pill.style.opacity = 0;
}
function rebuildScene(){
  const pts = scene==="today" ? sceneToday() : scene==="habits" ? sceneHabits() : scene==="goals" ? sceneGoals() : scene==="calendar" ? sceneCalendar() : scene==="notes" ? sceneNotes() : scene==="stats" ? sceneStats() : scene==="settings" ? sceneSettings() : [];
  assign(pts);
  if (scene==="today") cellsAt = now()+400;
  captions();
}

/* ---- today's number retarget (habit toggles) ---- */
function retarget(){
  if (scene!=="today") return;
  const pts = sampleNumber(pct()).sort((a,b)=>a.x-b.x||a.y-b.y);
  const nums = P.filter(p=>p.kind==="num"), dust = P.filter(p=>p.kind==="dust");
  while (nums.length<pts.length){
    let p = dust.pop();
    if (!p){ p = {x:W/2,y:H/2,sx:W/2,sy:H/2,tx:W/2,ty:H/2,t0:0,dur:1,e:"out",ch:digit(),size:8,alpha:0,kind:"dust",m:0,ph:Math.random()*6.28,cell:null,z:0,target:null,fcol:"t",fx:W/2,fy:H/2,baseA:0.1,fsize:8}; P.push(p); }
    p.kind="num"; nums.push(p);
  }
  while (nums.length>pts.length){ const p=nums.splice((Math.random()*nums.length)|0,1)[0]; setDust(p); go(p,p.fx,p.fy,0,900,"out"); }
  nums.sort((a,b)=>a.x-b.x||a.y-b.y);
  nums.forEach((p,k)=>{ setNum(p,pts[k]); go(p,p.fx,p.fy,Math.random()*160,640,"inOut"); p.flash=now()+260+Math.random()*320; });
  placeOverlays();
}

/* =========================================================
   NEBULA — secondary space colour, barely there
   ========================================================= */
const NEB = {
  indigo:[46,50,68], teal:[36,56,60], rose:[66,48,54], amber:[76,64,52], violet:[54,50,68],
};
const SKY = {
  intro:   [["indigo",.5,.42,.5,.16],["amber",.5,.46,.22,.10],["teal",.85,.8,.45,.10]],
  onb:     [["indigo",.22,.3,.55,.14],["teal",.82,.72,.5,.12],["rose",.6,.12,.32,.06]],
  today:   [["indigo",.12,.22,.6,.15],["teal",.92,.78,.55,.12],["rose",.7,.08,.35,.06]],
  habits:  [["teal",.5,.48,.5,.15],["indigo",.1,.15,.5,.13],["violet",.9,.9,.4,.08]],
  goals:   [["indigo",.3,.3,.6,.16],["violet",.75,.25,.45,.10],["teal",.6,.9,.45,.08]],
  calendar:[["teal",.15,.85,.5,.08],["indigo",.85,.15,.5,.08]],
  notes:   [["indigo",.5,.1,.6,.09],["teal",.5,1,.5,.06]],
  stats:   [["amber",.5,.42,.32,.12],["rose",.62,.5,.45,.09],["indigo",.1,.1,.55,.13]],
  settings:[["indigo",.2,.2,.5,.08],["teal",.9,.9,.5,.06]],
  story:   [["indigo",.2,.3,.6,.16],["teal",.85,.7,.55,.12],["rose",.55,.05,.35,.07]],
};
let neb = {cur:null, prev:null, at:0};
function paintSky(name){ return upSky(paintSky0(name)); }
// the sky is painted at quarter size, then scaled up ONCE (high quality) to its exact on-screen size,
// so each frame is a plain 1:1 copy instead of a big resample
const SKY_M = 130;
function upSky(c){
  const b = document.createElement("canvas"); b.width = Math.ceil((W+2*SKY_M)*DPR); b.height = Math.ceil((H+2*SKY_M)*DPR);
  const g = b.getContext("2d"); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; g.drawImage(c, 0, 0, b.width, b.height);
  return b;
}
function paintSky0(name){
  const c = document.createElement("canvas"), sc = 0.25; c.width = Math.ceil(W*sc); c.height = Math.ceil(H*sc);
  const g = c.getContext("2d"), wide = true;
  const x0 = wide ? 0 : R.x0, w = wide ? W : R.w;
  for (const [k,x,y,r,a0] of SKY[name]||SKY.today){
    const cx=(x0+x*w)*sc, cy=y*H*sc, rr=r*Math.max(w,H)*sc, col=NEB[k], a=a0*0.85;
    const gr = g.createRadialGradient(cx,cy,0,cx,cy,rr);
    gr.addColorStop(0,`rgba(${col},${a})`); gr.addColorStop(0.55,`rgba(${col},${a*0.45})`); gr.addColorStop(1,`rgba(${col},0)`);
    g.fillStyle = gr; g.fillRect(0,0,c.width,c.height);
  }
  for (const [fx,fy] of [[0.04,0.3],[0.96,0.72]]){
    const cx=fx*W*sc, cy=fy*H*sc, rr=Math.max(W,H)*0.3*sc, gr=g.createRadialGradient(cx,cy,0,cx,cy,rr);
    gr.addColorStop(0,"rgba(96,102,116,.3)"); gr.addColorStop(1,"rgba(92,98,112,0)"); g.fillStyle=gr; g.fillRect(0,0,c.width,c.height);
  }
  return c;
}
function setSky(name){ if (!W) return; neb.prev = neb.cur; neb.cur = {c:paintSky(name), name}; neb.at = now(); }
function drawSky(t, fade){
  const k = clamp((t-neb.at)/1400,0,1), drift = Math.sin(t*0.00009)*18, px = clamp(-cam.yaw*60,-100,100), py = clamp(cam.pitch*40,-60,60), M = SKY_M;
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
  if (neb.prev && k<1){ ctx.globalAlpha = (1-k)*fade; ctx.drawImage(neb.prev.c, px+drift-M, py-M, W+2*M, H+2*M); }
  if (neb.cur){ ctx.globalAlpha = (neb.prev ? k : 1)*fade; ctx.drawImage(neb.cur.c, px+drift-M, py+Math.cos(t*0.00007)*12-M, W+2*M, H+2*M); }
  ctx.globalAlpha = 1; ctx.imageSmoothingQuality = "low";
}

/* =========================================================
   RENDER LOOP
   ========================================================= */
const bursts = [], rings = [];
function celebrate(){
  if (!numBox) return;
  if (state.settings.fx===false){ Snd.win(); return; }
  const cx = (numBox.left!==undefined ? (numBox.left+numBox.right)/2 : R.cx), cy = (numBox.top+numBox.bottom)/2, t = now();
  rings.push({x:cx,y:cy,r0:30,r1:Math.min(R.w*0.5,520),sq:0.42,t0:t,dur:1400,a:0.7},{x:cx,y:cy,r0:20,r1:Math.min(R.w*0.36,380),sq:0.42,t0:t+160,dur:1300,a:0.45});
  for (let i=0;i<70;i++){ const a=Math.random()*6.2832, d=120+Math.random()*Math.min(R.w*0.45,420); bursts.push({sx:cx+(Math.random()-.5)*60, sy:cy+(Math.random()-.5)*60, tx:cx+Math.cos(a)*d, ty:cy+Math.sin(a)*d*0.5, t0:t+i*6, dur:900+Math.random()*500, arc:(Math.random()-.5)*80, ch:digit()}); }
  Snd.win();
  setTimeout(() => say("День закрыт на 100%. Так держать"), 500);
}
let last = now();
function frame(){
  const t=now(), dt=Math.min(0.05,(t-last)/1000); last=t; lastDt=dt;
  ctx.setTransform(DPR,0,0,DPR,0,0); ctx.clearRect(0,0,W,H);
  const e = t-introStart;
  if (phase==="stars" && e>=T.gather) phase="gather";
  if (phase==="gather" && e>=T.collapse) phase="collapse";
  if (phase==="collapse" && e>=T.open) openHole(false);

  if (!cam.drag){ const k=Math.exp(-dt*1.6); cam.dYaw*=k; cam.dPitch*=k; }
  let hy=0, hp=0;
  if (scene==="goals" && phase==="live") hp = 0.3;
  if (overCenter && phase==="live" && camScenes[scene] && state.settings.tilt!==false && !state.settings.calm){ hy=clamp((mx-pivotX())/(R.w/2),-1,1)*0.2; hp+=-clamp((my-pivotY())/(H/2),-1,1)*0.14; }
  const kc=1-Math.exp(-dt*5); cam.yaw+=(hy+cam.dYaw-cam.yaw)*kc; cam.pitch+=(hp+cam.dPitch-cam.pitch)*kc;

  const skyFade = (phase==="stars"||phase==="gather"||phase==="collapse") ? clamp((e-300)/1400,0,1)*(1-ease.in3(clamp((e-T.collapse)/(T.open-T.collapse),0,1))*0.6) : 1;
  drawSky(t, skyFade);
  if (phase==="stars"||phase==="gather"||phase==="collapse") drawHole(e,dt); else { drawLive(t, pct()/100); if (phase==="live") drawSceneOverlay(t); }

  const fa = 1-(t-flashAt)/650;
  if (fa>0){ const r=40+(1-fa)*Math.min(W,H)*0.6, g=ctx.createRadialGradient(BH.cx,BH.cy,0,BH.cx,BH.cy,r); g.addColorStop(0,`rgba(242,241,238,${0.55*fa*fa})`); g.addColorStop(1,"rgba(242,241,238,0)"); ctx.globalAlpha=1; ctx.fillStyle=g; ctx.fillRect(0,0,W,H); }

  fx.setTransform(DPR,0,0,DPR,0,0); fx.clearRect(0,0,W,H);
  for (let i=bursts.length-1;i>=0;i--){
    const b=bursts[i], k=(t-b.t0)/b.dur;
    if (k>=1){ bursts.splice(i,1); continue; } if (k<0) continue;
    const q=ease.inOut(k), x=b.sx+(b.tx-b.sx)*q, y=b.sy+(b.ty-b.sy)*q-Math.sin(Math.PI*q)*b.arc;
    fx.globalAlpha=(k<0.15?k/0.15:1)*(1-Math.pow(k,6))*0.9; drawGlyph(b.ch,x,y,9,"a",fx);
  }
  for (let i=rings.length-1;i>=0;i--){
    const r=rings[i], k=(t-r.t0)/r.dur; if (k>=1){ rings.splice(i,1); continue; } if (k<0) continue;
    const q=ease.out(k), rad=r.r0+(r.r1-r.r0)*q;
    fx.globalAlpha=(1-k)*(1-k)*r.a; fx.strokeStyle="#ece9e4"; fx.lineWidth=1.2+(1-k)*1.4;
    fx.beginPath(); fx.ellipse(r.x, r.y, rad, rad*r.sq, 0, 0, 6.2832); fx.stroke();
  }
  fx.globalAlpha=1;
  requestAnimationFrame(frame);
}
function drawHole(e,dt){
  const gu=clamp((e-T.gather)/(T.collapse-T.gather),0,1), g=ease.inOut(gu);
  const c=ease.in3(clamp((e-T.collapse)/(T.open-T.collapse),0,1));
  const coreR=BH.rin*0.96*(1-c);
  if (gu>0){ const halo=ctx.createRadialGradient(BH.cx,BH.cy,coreR*0.9,BH.cx,BH.cy,coreR*3.2+1); halo.addColorStop(0,`rgba(236,234,230,${0.06*g*(1-c)})`); halo.addColorStop(1,"rgba(236,234,230,0)"); ctx.globalAlpha=1; ctx.fillStyle=halo; ctx.fillRect(0,0,W,H); }
  for (const p of P){
    const r=lerp(p.r0,p.rd,g)*(1-c), h=lerp(p.h0,p.hd,g)*(1-c);
    const w=Math.min(16, 2.4*Math.pow(BH.rin/Math.max(r,BH.rin*0.25),1.5))*(0.25+0.75*g)*(1+3*c);
    p.th+=w*dt;
    const [x,y,behind,s]=bhPos(p,r,h); p.x=x; p.y=y;
    if (behind && Math.hypot(x-BH.cx,y-BH.cy)<coreR) continue;
    const inner=Math.pow(BH.rin/Math.max(r,BH.rin),0.8), doppler=p.ring?1:0.75+0.4*Math.cos(p.th);
    let a=(0.12+0.75*inner*g+0.25*(1-g))*doppler*clamp(e/450,0,1); a=Math.min(1,a+c*0.4);
    p.alpha=a; p.size=p.sz0*(1-0.4*c);
    if (gu<1 && Math.random()<0.08) p.ch=digit();
    if (p.tint===undefined){ const q=Math.random(); p.tint = q<0.2?"b":q<0.25?"v":"t"; }
    ctx.globalAlpha=a; drawGlyph(p.ch,x,y,p.size*s, inner>0.75||c>0.5 ? "a" : inner>0.45 ? "w" : p.ring ? "a" : p.tint);
  }
  ctx.globalAlpha=1;
}
function drawLive(t,val){
  const dt = lastDt, use3d = !!camScenes[scene], BRI = (state.settings.bright||100)/100;
  for (const p of P){
    let k=(t-p.t0)/p.dur; k=k<0?0:k>1?1:k;
    const ek=ease[p.e](k);
    let tz = p.z, behind = false, fall = -1;
    if (p.target){ const r = p.target(t); p.tx=r[0]; p.ty=r[1]; if (r[2]!==undefined) tz=r[2]; behind=!!r[3]; if (r[4]!==undefined) fall=r[4]; if (k>=1){ p.fx=p.tx; p.fy=p.ty; } }
    p.x=p.sx+(p.tx-p.sx)*ek; p.y=p.sy+(p.ty-p.sy)*ek;
    let size=p.size+(p.fsize-p.size)*ek, a=p.alpha+(p.baseA-p.alpha)*ek, col="t", x=p.x, y=p.y;
    if (k>=1){ p.size=p.fsize; p.alpha=p.baseA; }

    if (p.kind==="cell"){
      if (phase==="onb" || scene!=="today") continue;
      const cf = clamp((t-cellsAt)/700,0,1); a*=cf;
      p.m = k<0.72?0:ease.out((k-0.72)/0.28);
      const s=p.cell.gs;
      if (p.m<1){ ctx.globalAlpha=a*(1-p.m); drawGlyph(p.ch,x,y,size,"t"); }
      if (p.m>0){
        ctx.globalAlpha=p.m*cf; ctx.fillStyle=cellColor(p.cell,val);
        ctx.beginPath(); ctx.roundRect?ctx.roundRect(x-s/2,y-s/2,s,s,Math.min(2,s/3)):ctx.rect(x-s/2,y-s/2,s,s); ctx.fill();
        if (p.cell.today){ ctx.strokeStyle="rgba(236,234,230,.8)"; ctx.lineWidth=1; ctx.strokeRect(x-s/2-1.5,y-s/2-1.5,s+3,s+3); }
      }
      continue;
    }
    if (p.kind==="dust" && phase==="onb"){
      const b = ease.inOut(clamp((t-onbAt)/1500,0,1));
      p.oa += dt*0.07/p.or;
      const rx = Math.min(W,H)*0.47*p.or, ox = W/2 + Math.cos(p.oa)*rx*1.3, oy = H/2 + Math.sin(p.oa)*rx*0.28 + p.oh*rx;
      const front = Math.sin(p.oa), X = lerp(x, ox, b), Y = lerp(y, oy, b);
      p.lx=X; p.ly=Y;
      const aa = a*(1-b) + b*(0.05 + 0.22*p.ob*(0.55+0.45*front));
      if (aa>0.01){ ctx.globalAlpha=aa; drawGlyph(p.ch, X, Y, size*(0.85+0.25*(front+1)/2), p.fcol||"t"); }
      if (Math.random()<0.002) p.ch=digit();
      continue;
    }
    if (p.kind==="dust" && k>=1){ const mv = state.settings.calm ? 0.12 : 1; p.fx+=Math.sin(t*0.0002+p.ph)*0.06*mv; p.fy-=0.035*mv; if(p.fy<(p.ymin===undefined?-10:p.ymin))p.fy=(p.ymax===undefined?H*0.85:p.ymax); p.x=p.sx=p.tx=p.fx; p.y=p.sy=p.ty=p.fy; x=p.x; y=p.y; }
    if (p.kind==="num" && k>=1){ const mv2 = state.settings.calm ? 0.2 : 1; x+=Math.sin(t*0.0011+p.ph)*0.5*mv2; y+=Math.cos(t*0.0013+p.ph)*0.5*mv2; if(Math.random()<0.004)p.ch=digit(); }
    if (p.kind==="form" && k>=1 && Math.random()<0.002) p.ch=digit();

    let s = 1;
    let zc = 0;
    if (use3d || p.kind==="dust"){ const pr=project(x,y,tz*ek); x=pr[0]; y=pr[1]; s=pr[2]; zc=pr[3]; size*=s; if (p.occ) behind = zc>0; }
    if (p.kind==="dust"){ if (s<=0.12||s>2.6 || p.ph > DUSTLV[state.settings.dust===undefined?3:state.settings.dust]*6.283) continue; a*=clamp(1.3-Math.abs(s-1)*1.4,0.25,1); size=Math.min(size,15); if (scene==="notes"||scene==="calendar") a*=0.5; if (x<R.x0||x>R.x0+R.w) a*=3.6; }
    if (p.kind==="num"){
      if (k>=1 && !cam.drag){ const dx=x-mx, dy=y-my, d2=dx*dx+dy*dy; if (d2<4900){ const d=Math.sqrt(d2)||1, f=Math.pow(1-d/70,2)*16; x+=dx/d*f; y+=dy/d*f; } }
      if (p.flash && t<p.flash) col="a";
    }
    if (p.kind==="form"){
      col = p.fcol;
      if (scene==="goals") a *= clamp(0.5+(s-1)*3.2, 0.3, 1.15);
      else if (scene==="settings"||scene==="stats") a *= clamp(0.45+(s-1)*3.4, 0.22, 1.2) * (scene==="settings" ? 1.55 : 1.3);
      if (p.tw===1) a *= 0.72 + 0.28*Math.sin(t*0.0021 + p.ph*3);
      if (p.tw===2){ const yy = y/H; a *= clamp(yy*6,0,1)*clamp((1-yy)*6,0,1); }
      if (p.occ && BH2 && behind && Math.hypot(x-BH2.cx, y-BH2.cy) < BH2.rin*0.96) continue;
      if (fall>=0) a *= Math.sin(Math.PI*clamp(fall*1.05,0,1));
    }
    if (p.kind==="dust") col = p.fcol || "t";
    if (a<=0.01) continue;
    ctx.globalAlpha=Math.min(1, a*BRI); drawGlyph(p.ch,x,y,size,col);
  }
  ctx.globalAlpha=1;
}
function drawSceneOverlay(t){
  ctx.globalAlpha = 1;
  ctx.font = "400 12px Fira"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  if (scene==="habits"){
    const cx = R.cx, cy = H*0.45;
    for (const o of orbitInfo){
      const a = o.a0 + o.w*t/1000, x = cx+Math.cos(a)*o.r, y = cy+Math.sin(a)*o.r*0.4, z = Math.sin(a)*o.r*0.8;
      const [px,py,s] = project(x,y,z);
      ctx.globalAlpha = clamp(0.55 + (s-1)*2.4, 0.28, 1);
      const tail = "  ·  " + tr(o.h.missed ? "серия прервана" : o.h.streak ? `${o.h.streak} ${plural(o.h.streak,"день","дня","дней")}` : "с нуля");
      let nm = tr(o.h.name); const maxW = Math.min(300, R.w*0.42);
      if (ctx.measureText(nm+tail).width > maxW){ while (nm.length>1 && ctx.measureText(nm+"…"+tail).width > maxW) nm = nm.slice(0,-1); nm += "…"; }
      const lbl = nm + tail, hw = ctx.measureText(lbl).width/2 + 8;
      ctx.fillStyle = o.h.missed ? "#c4928b" : "#a19e99";
      ctx.fillText(lbl, clamp(px, R.x0+hw, R.x0+R.w-hw), py - o.pr*s - 16);
    }
  } else if (scene==="goals"){
    const STC = {ok:"#9fb09f", late:"#c4928b", over:"#c4928b", done:"#e9e7e3", free:"#8c8984"};
    const ring = (cx, y, rad) => { ctx.beginPath(); for (let i=0;i<=40;i++){ const a = i/40*6.283, [px,py] = project(cx+Math.cos(a)*rad, y, Math.sin(a)*rad); i ? ctx.lineTo(px,py) : ctx.moveTo(px,py); } };
    const fit = (txt, w) => { if (ctx.measureText(txt).width <= w) return txt; while (txt.length>1 && ctx.measureText(txt+"…").width > w) txt = txt.slice(0,-1); return txt+"…"; };
    for (const gi of goalInfo){
      if (gi.ghost) continue;
      const {g, pc} = gi, sel = g.id===selGoal;
      if (sel){ ctx.strokeStyle = "rgba(233,231,227,.4)"; ctx.lineWidth = 1; ring(gi.cx, gi.baseY, gi.r+26); ctx.stroke(); }
      if (pc.exp!==null && pc.state!=="done"){
        ctx.strokeStyle = pc.state==="ok" ? "rgba(233,231,227,.55)" : "rgba(196,146,139,.9)"; ctx.lineWidth = 1.5;
        ring(gi.cx, gi.baseY - gi.colH*pc.exp, gi.r+10); ctx.stroke();
      }
      { const yTop = gi.baseY - gi.colH*Math.min(pc.p,1), r0 = gi.r;
        
                const [cx0,cy0] = project(gi.cx, gi.baseY, 0), [cx1,cy1] = project(gi.cx, gi.baseY-gi.colH, 0);
        const lg2 = ctx.createLinearGradient(0,cy0,0,cy1); lg2.addColorStop(0,"rgba(233,231,227,.22)"); lg2.addColorStop(1,"rgba(233,231,227,.02)");
        ctx.strokeStyle = lg2; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx0,cy0); ctx.lineTo(cx1,cy1); ctx.stroke(); }
      { ctx.setLineDash([2,6]); ctx.strokeStyle = "rgba(233,231,227,.2)"; ctx.lineWidth = 1; ring(gi.cx, gi.baseY - gi.colH, gi.r); ctx.stroke();
        const [t1,u1] = project(gi.cx-gi.r, gi.baseY - gi.colH, 0), [t2,u2] = project(gi.cx+gi.r, gi.baseY - gi.colH, 0), [l1,m1] = project(gi.cx-gi.r, gi.baseY - gi.colH*Math.min(pc.p,1), 0), [l2,m2] = project(gi.cx+gi.r, gi.baseY - gi.colH*Math.min(pc.p,1), 0);
        ctx.beginPath(); ctx.moveTo(l1,m1); ctx.lineTo(t1,u1); ctx.moveTo(l2,m2); ctx.lineTo(t2,u2); ctx.stroke(); ctx.setLineDash([]); }
      const [tx,ty] = project(gi.cx, gi.baseY - gi.colH, 0), [bx,by] = project(gi.cx, gi.baseY, -95), mw = gi.spacing - 10;
      ctx.textAlign = "center";
      ctx.fillStyle = sel ? "#ffffff" : "#e9e7e3"; ctx.font = "500 16px Fira"; ctx.fillText(Math.round(pc.p*100)+"%", tx, ty - 34);
      ctx.font = "500 14px Fira"; ctx.fillStyle = sel ? "#ffffff" : "#e9e7e3"; ctx.fillText(fit(tr(g.name), mw), bx, by + 10);
      ctx.font = "400 12px Fira"; ctx.fillStyle = STC[pc.state]; ctx.fillText(fit(tr(pc.label + (pc.daysLeft>=0 && g.due ? " · " + daysWord(pc.daysLeft) : "")), mw), bx, by + 30);
    }
    ctx.textAlign = "center";
  } else if (scene==="calendar" && cal){
    ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
    DN.forEach((d,i) => { ctx.fillStyle = "#76736e"; ctx.fillText(d, cal.left + i*(cal.cs+cal.gap) + 2, cal.top - 12); });
    const planCount = {}; for (const it of allItems()){ const c = planCount[it.date] || (planCount[it.date] = {n:0, open:0}); c.n++; if (!it.done) c.open++; }
    for (const k in planCount){ const its = itemsOn(k); planCount[k].n = its.length; planCount[k].open = its.filter(i=>!i.done).length; }
    for (const c of cal.cells){
      const isT = c.key===TKEY, sel = c.key===selDay;
      const has = c.v!==null && c.v!==undefined && !c.future;
      if (has){
        ctx.fillStyle = `rgba(233,231,227,${(0.025 + 0.07*c.v).toFixed(3)})`;
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(c.x, c.y, cal.cs, cal.cs, 10) : ctx.rect(c.x,c.y,cal.cs,cal.cs); ctx.fill();
      }
      ctx.strokeStyle = sel ? "rgba(233,231,227,.75)" : isT ? "rgba(233,231,227,.42)" : c.future ? "rgba(255,255,255,.08)" : "rgba(255,255,255,.06)";
      ctx.setLineDash(c.future ? [3,4] : []); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(c.x+.5, c.y+.5, cal.cs-1, cal.cs-1, 10) : ctx.rect(c.x,c.y,cal.cs,cal.cs); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = isT ? "#e9e7e3" : c.future ? "#55534f" : "#9e9b96";
      ctx.fillText(String(c.date.getDate()), c.x + 9, c.y + 18);
      const its = planCount[c.key];
      if (its){
        const shown = Math.min(3, its.n);
        for (let i=0;i<shown;i++){
          const done = i >= its.open, cx = c.x + 12 + i*9, cy = c.y + cal.cs - 12;
          ctx.beginPath(); ctx.arc(cx, cy, 2.8, 0, 6.283);
          if (done){ ctx.strokeStyle = "rgba(138,160,184,.5)"; ctx.lineWidth = 1.2; ctx.stroke(); } else { ctx.fillStyle = "rgba(150,172,196,.95)"; ctx.fill(); }
        }
        if (its.n>3){ ctx.textAlign = "right"; ctx.fillStyle = "#8aa0b8"; ctx.fillText("+"+(its.n-3), c.x + cal.cs - 8, c.y + cal.cs - 8); ctx.textAlign = "left"; }
      }
    }
    ctx.textAlign = "center";
  }
  ctx.globalAlpha = 1;
}
function sceneClick(x, y){
  if (scene==="goals" && goalInfo.length){
    let best = null, bd = 1e9;
    for (const gi of goalInfo){ if (gi.ghost) continue; const [px,py] = project(gi.cx, gi.baseY - gi.colH/2, 0), d = Math.abs(px-x); if (d<bd && Math.abs(py-y) < gi.colH*0.7){ bd = d; best = gi; } }
    if (best && bd < best.spacing*0.5){ selGoal = selGoal===best.g.id ? null : best.g.id; Snd.click(); panelGoals(); }
    return;
  }
  if (scene==="calendar" && cal){
    const c = cal.cells.find(c => x>=c.x && x<=c.x+cal.cs && y>=c.y && y<=c.y+cal.cs);
    if (c){ selDay = c.key; Snd.click(); renderPanel(); }
  }
}
function sparkle(el, n=16){
  if (state.settings.fx===false) return;
  const r=el.getBoundingClientRect(), sx=r.left+r.width/2, sy=r.top+r.height/2, t=now();
  for (let i=0;i<n;i++){ const a=Math.random()*6.2832, d=18+Math.random()*34; bursts.push({sx, sy, tx:sx+Math.cos(a)*d, ty:sy+Math.sin(a)*d, t0:t+i*5, dur:420+Math.random()*220, arc:(Math.random()-.3)*14, ch:digit()}); }
  rings.push({x:sx,y:sy,r0:6,r1:26,sq:1,t0:t,dur:520,a:0.6});
}
function burstFrom(el){
  if (state.settings.fx===false) return;
  const r=el.getBoundingClientRect(), sx=r.left+r.width/2, sy=r.top+r.height/2;
  const nums=P.filter(p=>p.kind==="num"), t=now();
  for (let i=0;i<46;i++){
    const tg=nums[(Math.random()*nums.length)|0]||{fx:R.cx,fy:H*0.33,z:0};
    const [tx,ty]=project(tg.fx,tg.fy,tg.z);
    bursts.push({sx:sx+(Math.random()-.5)*10, sy:sy+(Math.random()-.5)*10, tx, ty, t0:t+i*7, dur:560+Math.random()*260, arc:40+Math.random()*90, ch:digit()});
  }
}

/* =========================================================
   PANELS
   ========================================================= */
const pbody = document.getElementById("pbody");
{ let q = 0; new MutationObserver(muts => { if (q) return; if (!muts.some(m => [...m.addedNodes].some(n => n.nodeType===1 && (n.matches("input[type=date]") || n.querySelector("input[type=date]"))))) return; q = requestAnimationFrame(() => { q = 0; syncDates(pbody); }); }).observe(pbody, {childList:true, subtree:true}); }
const ICON = {
  edit:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>`,
  del:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13"/></svg>`,
  plus:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M12 6v12M6 12h12"/></svg>`,
  next:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h13M13 7l5 5-5 5"/></svg>`,
  minus:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M6 12h12"/></svg>`,
};
let editId = null, confirmId = null, addGroup = "Утро", noteId = null;
function setHead(title, count){ document.getElementById("ptitle").textContent = title; document.getElementById("count").innerHTML = count||""; }
function renderPanel(){
  pbody.style.animation = "none"; void pbody.offsetWidth; pbody.style.animation = "";
  pbody.classList.remove("enter"); void pbody.offsetWidth; pbody.classList.add("enter"); clearTimeout(renderPanel.t); renderPanel.t = setTimeout(() => pbody.classList.remove("enter"), 700);
  ({today:panelToday, habits:panelHabits, goals:panelGoals, calendar:panelCalendar, notes:panelNotes, stats:panelStats, settings:panelSettings}[scene] || panelToday)();
  captions();
}
function captions(){
  const cap = document.getElementById("caption"), c1 = document.getElementById("cap1"), c2 = document.getElementById("cap2");
  let a = "", b = "", top = H - 92;
  if (scene==="habits"){ a = habits().length ? "твои привычки на орбите" : "здесь будут твои привычки"; b = habits().length ? "чем длиннее серия, тем ярче планета · потяни, чтобы повернуть" : ""; }
  else if (scene==="goals"){ a = state.goals.length ? "колонны целей" : "целей пока нет"; b = state.goals.length ? "высота — прогресс, кольцо — где ты должен быть по сроку" : "добавь первую справа"; }
  else if (scene==="calendar"){ const bd = new Date(TODAY.getFullYear(), TODAY.getMonth()+calOff, 1), mm = MONN[bd.getMonth()]; a = mm[0].toUpperCase()+mm.slice(1)+" "+bd.getFullYear(); b = "нажми на день: дела, заметка, история"; top = 64; }
  else if (scene==="stats"){ const d = discipline30(); a = "дисциплина за 30 дней"; b = d===null ? `${pct()}% сегодня · история только началась` : `${Math.round(d*100)}% · пропущено ${missed30()} ${plural(missed30(),"день","дня","дней")}, они уходят за горизонт`; top = (BH2 ? BH2.cy + BH2.rout*0.5 + 40 : H*0.7); }
  c1.textContent = a; c2.textContent = b; cap.style.top = top + "px";
  if (scene==="calendar") c1.innerHTML = `<span class="calnav"><button class="ibtn" data-cal="-1" aria-label="Предыдущий месяц" ${calOff<=-12?"disabled":""}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 6 8.5 12l6 6"/></svg></button><span class="calm">${esc(a)}</span><button class="ibtn" data-cal="1" aria-label="Следующий месяц" ${calOff>=12?"disabled":""}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 6l6 6-6 6"/></svg></button>${calOff!==0?`<button class="homebtn" data-cal="home">Сегодня</button>`:""}</span>`;
  cap.style.opacity = (scene==="today"||scene==="notes"||scene==="settings"||!a) ? 0 : 1;
  document.getElementById("editorWrap").classList.toggle("on", scene==="notes");
  if (scene==="notes") loadNote();
}

/* ---- today ---- */
function panelToday(){
  pbody.innerHTML = `<div class="list pscroll" id="list" role="group" aria-label="Отметки привычек"></div>
    <dl class="stats"><div class="stat"><dt>Дисциплина, 30 дней</dt><dd id="d30"></dd></div><div class="stat"><dt>Лучшая текущая серия</dt><dd id="best"></dd></div></dl>`;
  setHead("Сегодня", "");
  renderList();
}
function metaFor(h){
  if (h.done) return {t:"выполнено сегодня", miss:false};
  if (h.missed) return {t:`серия прервана · рекорд ${h.best}`, miss:true};
  if (!h.streak) return {t:"начни серию сегодня", miss:false};
  return {t:`${h.streak} ${plural(h.streak,"день","дня","дней")} подряд`, miss:false};
}
function rowHTML(h,i){
  const m = metaFor(h);
  return `<button class="habit${h.done?" done":""}" role="checkbox" aria-checked="${h.done}" data-i="${i}">
    <span class="box"><svg viewBox="0 0 12 12"><path d="M2.5 6.3l2.3 2.3 4.7-5"/></svg></span>
    <span class="h-text"><span class="h-name">${esc(h.name)}</span><span class="h-meta${m.miss?" miss":""}">${m.t}</span></span>
    ${i<9 && !h.done ? `<span class="h-key">${i+1}</span>` : "<span></span>"}</button>`;
}
let qpWhen = 0;
function plansTodayHTML(){
  const od = [], td = [], up = [];
  for (const it of allItems()){
    const diff = Math.round((keyDate(it.date)-TODAY)/864e5);
    if (diff<0 && !it.done) od.push(it); else if (diff===0) td.push(it); else if (diff>0 && diff<=7 && !it.done) up.push(it);
  }
  const byDate = (a,b) => keyDate(a.date)-keyDate(b.date) || (a.time||"99").localeCompare(b.time||"99");
  od.sort(byDate); up.sort(byDate); td.sort((a,b) => (a.done-b.done) || (a.time||"99").localeCompare(b.time||"99"));
  let h = "";
  if (od.length) h += `<div class="group late">Просрочено · ${od.length}</div>` + od.map(it=>planRow(it,{date:true,late:true,push:true})).join("");
  h += `<div class="group">Дела${td.length?` · ${td.filter(i=>!i.done).length} из ${td.length}`:""}</div>`;
  h += td.length ? td.map(it=>planRow(it,{push:true})).join("") : `<div class="pnone">На сегодня дел нет</div>`;
  if (up.length) h += `<div class="group">Скоро</div>` + up.map(it=>planRow(it,{date:true})).join("");
  h += `<div class="addform qadd"><input class="field" id="qpText" maxlength="80" placeholder="Новое дело" autocomplete="off"><div class="rowf"><div class="seg sm" role="group">${[[0,"Сегодня"],[1,"Завтра"],[7,"+7 дней"]].map(([v,l])=>`<button data-act="qpwhen" data-id="${v}" aria-pressed="${qpWhen===v}">${l}</button>`).join("")}</div><button class="btn solid" data-act="qpadd" style="margin-left:auto" aria-label="Добавить дело">${ICON.plus}</button></div><div class="pnone">Дела на любую дату до года вперёд — во вкладке «Календарь».</div></div>`;
  return h;
}
function renderList(arriveIdx){
  const list = document.getElementById("list"); if (!list) return;
  const before = {};
  list.querySelectorAll(".habit").forEach(b => before[b.dataset.i] = b.getBoundingClientRect().top);
  const hs = habits();
  let html = "";
  for (const g of GROUPS){
    const items = hs.map((h,i)=>[h,i]).filter(([h])=>!h.done && h.g===g);
    if (items.length) html += `<div class="group">${g}</div>` + items.map(([h,i])=>rowHTML(h,i)).join("");
  }
  if (!hs.length) html += `<div class="empty"><b>Привычек пока нет</b>Добавь их во вкладке «Привычки».</div>`;
  else if (hs.every(h=>h.done) && dayTotals().done===dayTotals().total) html += `<div class="alldone"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 12.3l2.4 2.4 4.8-5.2"/></svg>Всё на сегодня сделано</div>`;
  const done = hs.map((h,i)=>[h,i]).filter(([h])=>h.done);
  if (done.length) html += `<div class="group donehead">Выполнено · ${done.length}</div>` + done.map(([h,i])=>rowHTML(h,i)).join("");
  html += plansTodayHTML();
  list.innerHTML = html;
  list.querySelectorAll(".habit").forEach(b => {
    const was = before[b.dataset.i], nowTop = b.getBoundingClientRect().top;
    if (String(arriveIdx)===b.dataset.i) b.animate([{opacity:0, transform:"translateY(-8px)"},{opacity:1, transform:"none"}], {duration:380, easing:"cubic-bezier(.16,1,.3,1)"});
    else if (was!==undefined && Math.abs(was-nowTop)>1) b.animate([{transform:`translateY(${was-nowTop}px)`},{transform:"none"}], {duration:320, easing:"cubic-bezier(.16,1,.3,1)"});
  });
  updateCounts();
}
function updateCounts(){
  const hs = habits(), tt = dayTotals(), done = tt.done;
  if (scene==="today") document.getElementById("count").innerHTML = `<b>${done}</b> из ${tt.total}`;
  document.getElementById("sub").innerHTML = `<b>${done}</b> из ${tt.total} выполнено`;
  const best = hs.reduce((a,b)=>(!a||b.streak>a.streak)?b:a, null);
  const bEl = document.getElementById("best"), dEl = document.getElementById("d30");
  if (bEl) bEl.textContent = best && best.streak ? `${best.name} · ${best.streak} ${plural(best.streak,"день","дня","дней")}` : "пока нет серий";
  const d = discipline30();
  if (dEl){ const p = prev30(), dl = (d!==null && p!==null) ? Math.round(d*100) - Math.round(p*100) : null;
    dEl.innerHTML = d!==null ? `<span class="big">${Math.round(d*100)}%</span>${dl!==null ? `<span class="delta">${dl>=0?"+":"−"}${Math.abs(dl)} к прошлым 30 дням</span>` : ""}` : `<span class="big">—</span><span class="delta">появится завтра</span>`; }
  renderWeek();
}
pbody.addEventListener("change", e => {
  const f = e.target.dataset && e.target.dataset.f, g = f && state.goals.find(g=>g.id===e.target.dataset.id); if (!g) return;
  if (f==="goaldue"){ g.due = fromIn(e.target.value); save(); panelGoals(); rebuildScene(); }
  if (f==="goalcur"){ g.cur = clamp(Math.round(+e.target.value)||0, 0, g.target); save(); panelGoals(); rebuildScene(); }
});
pbody.addEventListener("keydown", e => {
  if (e.key!=="Enter" || e.isComposing) return;
  const map = {qpText:["qpadd"], planText:["planadd"], newGoal:["addgoal"], newGoalN:["addgoal"], newGoalU:["addgoal"], newStep:["stepadd", e.target.dataset && e.target.dataset.id]};
  const m = map[e.target.id]; if (m) onAct(m[0], m[1]);
});
pbody.addEventListener("input", e => {
  const k = e.target.dataset && e.target.dataset.s; if (!k) return;
  const v = +e.target.value; state.settings[k] = v; save();
  const lbl = document.getElementById("sv-"+k); if (lbl) lbl.textContent = v+"%";
  if (k==="vol" && Snd.out) Snd.out.gain.value = v/50;
});
pbody.addEventListener("change", e => { if (e.target.dataset && e.target.dataset.s==="vol") Snd.click(); });
let busy = false;
pbody.addEventListener("click", e => {
  const b = e.target.closest(".habit"); if (b && scene==="today"){ toggle(+b.dataset.i); return; }
  const act = e.target.closest("[data-act]"); if (act) onAct(act.dataset.act, act.dataset.id, act, e);
});
function toggle(i){
  if (!uiShown || busy || scene!=="today") return;
  const h = habits()[i]; if (!h) return;
  const row = document.querySelector(`.habit[data-i="${i}"]`);
  if (state.demo){
    h.done = !h.done; h.streak += h.done?1:-1;
    if (h.done){ if (h.streak>h.best) h.best=h.streak; h.wasMissed=h.missed; h.missed=false; } else { h.missed = !!h.wasMissed; }
  } else { setLog(TKEY, h.id, !h.done); deriveHabits(); }
  save();
  document.getElementById("live").textContent = `Продуктивность ${pct()} процентов`;
  updateCounts();
  if (h.done){
    busy = true; Snd.check();
    row.setAttribute("aria-checked","true"); row.classList.add("striking");
    burstFrom(row.querySelector(".box"));
    setTimeout(retarget, 380);
    if (pct()===100) setTimeout(celebrate, 1050);
    setTimeout(() => row.classList.add("leaving"), 300);
    setTimeout(() => { busy=false; renderList(i); }, 620);
  } else { Snd.click(); renderList(i); retarget(); }
}
addEventListener("keydown", e => {
  if (phase==="onb") return;
  if (!uiShown){ skip(); return; }
  if (document.body.classList.contains("storymode")){ storyKey(e); return; }
  if (/INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
  if (scene==="calendar" && (e.key==="ArrowLeft"||e.key==="ArrowRight")){ calGo(e.key==="ArrowLeft"?"-1":"1"); return; }
  const n = parseInt(e.key,10);
  if (scene==="today" && n>=1 && n<=9 && !e.ctrlKey && !e.metaKey && !e.altKey && habits()[n-1] && !habits()[n-1].done) toggle(n-1);
});

/* ---- habits ---- */
function segHTML(sel, act){ return `<div class="seg sm" role="group">${GROUPS.map(g=>`<button data-act="${act}" data-id="${g}" aria-pressed="${g===sel}">${g}</button>`).join("")}</div>`; }
function panelHabits(){
  const hs = habits();
  setHead("Привычки", `<b>${hs.length}</b> ${plural(hs.length,"привычка","привычки","привычек")}`);
  let html = `<div class="addform"><input class="field" id="newHabit" maxlength="40" placeholder="Новая привычка" autocomplete="off"><div class="rowf">${segHTML(addGroup,"addgroup")}<button class="btn solid" data-act="addhabit" style="margin-left:auto">Добавить</button></div></div><div class="pscroll">`;
  for (const g of GROUPS){
    const items = hs.filter(h=>h.g===g); if (!items.length) continue;
    html += `<div class="psec">${g}</div>`;
    for (const h of items){
      if (editId===h.id){
        html += `<div class="prow" style="flex-wrap:wrap"><input class="editname" id="editName" value="${esc(h.name)}" maxlength="40"><div style="display:flex;gap:8px;width:100%;margin-top:8px">${segHTML(h.g,"editgroup")}<button class="btn solid" data-act="saveedit" data-id="${h.id}" style="margin-left:auto">Сохранить</button><button class="btn" data-act="canceledit">Отмена</button></div></div>`;
      } else {
        const r = rate30(h);
        const tail = confirmId===h.id
          ? `<span class="confirm">Удалить вместе с историей?<button class="yes" data-act="delhabit" data-id="${h.id}">Да</button><button data-act="noconfirm">Нет</button></span>`
          : `<button class="ibtn" data-act="edithabit" data-id="${h.id}" aria-label="Изменить">${ICON.edit}</button><button class="ibtn" data-act="askdel" data-id="${h.id}" aria-label="Удалить">${ICON.del}</button>`;
        html += `<div class="prow"><div class="grow"><div class="t1">${esc(h.name)}</div><div class="t2">${h.missed?`<span style="color:var(--miss)">серия прервана</span>`:`серия ${h.streak}`} · рекорд ${h.best}${r!==null?` · ${Math.round(r*100)}% за 30 дней`:""}</div></div>${tail}</div>`;
      }
    }
  }
  if (!hs.length) html += `<div class="empty"><b>Начни с одной привычки</b>Маленькой и ежедневной: стакан воды утром, десять страниц книги.</div>`;
  pbody.innerHTML = html + `</div>`;
  const ni = document.getElementById("newHabit"); if (ni) ni.addEventListener("keydown", e => { if (e.key==="Enter") onAct("addhabit"); });
  const en = document.getElementById("editName"); if (en){ en.focus(); en.select(); en.addEventListener("keydown", e => { if (e.key==="Enter") onAct("saveedit", editId); if (e.key==="Escape") onAct("canceledit"); }); }
}
let editGroup = null;

/* ---- goals ---- */
let addGoalType = "steps";
function goalBody(g){
  const open = g.id===selGoal; if (!open) return "";
  const dueRow = `<label class="dl"><span>Срок</span><input class="field" type="date" data-f="goaldue" data-id="${g.id}" value="${g.due?inVal(keyDate(g.due)):""}" min="${inVal(TODAY)}" max="${inVal(addDays(TODAY,1100))}" aria-label="Срок цели"></label>`;
  const del = confirmId===g.id
    ? `<span class="confirm">Удалить цель${g.steps.length?" и её этапы":""}?<button class="yes" data-act="delgoal" data-id="${g.id}">Да</button><button data-act="noconfirm">Нет</button></span>`
    : `<button class="btn" data-act="askdel" data-id="${g.id}">Удалить цель</button>`;
  let h = `<div class="gbody">`;
  if (g.type==="count"){
    h += `<div class="gcount"><button class="ibtn" data-act="goaldec" data-id="${g.id}" aria-label="Минус один">${ICON.minus}</button><input class="field num" type="number" min="0" max="${g.target}" value="${g.cur}" data-f="goalcur" data-id="${g.id}" aria-label="Текущее значение"><span>из ${g.target}${g.unit?" "+esc(g.unit):""}</span><button class="ibtn" data-act="goalinc" data-id="${g.id}" aria-label="Плюс один">${ICON.plus}</button><button class="btn" data-act="goalinc5" data-id="${g.id}" style="height:32px">+5</button></div>`;
  } else {
    h += g.steps.length ? g.steps.map(st => planRow({k:"step", id:st.id, gid:g.id, text:st.text, done:st.done, time:"", date:st.date||"", tag:""}, {date:!!st.date})).join("") : `<div class="pnone">Разбей цель на этапы. Этап с датой появится в календаре и в «Сегодня».</div>`;
    h += `<div class="stepadd"><input class="field" id="newStep" maxlength="60" placeholder="Следующий этап" autocomplete="off" data-id="${g.id}"><div class="rowf"><input class="field" id="newStepDate" type="date" min="${inVal(TODAY)}" max="${inVal(addDays(TODAY,1100))}" aria-label="Дата этапа"><button class="btn solid" data-act="stepadd" data-id="${g.id}" style="margin-left:auto">Добавить этап</button></div></div>`;
  }
  return h + `<div class="rowf gfoot">${dueRow}</div><div class="gdel">${del}</div></div>`;
}
function panelGoals(){
  const gs = state.goals, isC = addGoalType==="count";
  setHead("Цели", gs.length ? `<b>${gs.length}</b> ${plural(gs.length,"цель","цели","целей")}` : "");
  let html = `<div class="addform"><input class="field" id="newGoal" maxlength="48" placeholder="Что хочешь получить" autocomplete="off">
    <div class="rowf"><div class="seg sm" role="group"><button data-act="gtype" data-id="steps" aria-pressed="${!isC}">По этапам</button><button data-act="gtype" data-id="count" aria-pressed="${isC}">По числу</button></div></div>${isC?`<div class="rowf"><input class="field num" id="newGoalN" type="number" min="1" max="100000" placeholder="100" aria-label="Сколько всего"><input class="field" id="newGoalU" maxlength="10" placeholder="единица: км, книг" autocomplete="off" aria-label="Единица"></div>`:""}
    <div class="rowf"><label class="dl"><span>Срок</span><input class="field" id="newGoalDue" type="date" min="${inVal(TODAY)}" max="${inVal(addDays(TODAY,1100))}" aria-label="Срок цели"></label><button class="btn solid" data-act="addgoal" style="margin-left:auto">Добавить</button></div></div><div class="pscroll">`;
  for (const g of gs){
    const pc = goalPace(g), p = pc.p, open = g.id===selGoal;
    const sub = g.type==="steps" ? `${g.steps.filter(s=>s.done).length} из ${g.steps.length} этапов` : `${g.cur} из ${g.target}${g.unit?" "+esc(g.unit):""}`;
    const tail = [g.due ? (pc.daysLeft>=0 ? `до ${shortDate(g.due)}` : `был до ${shortDate(g.due)}`) : "", pc.need].filter(Boolean).join(" · ");
    html += `<div class="goal${open?" open":""}" data-gid="${g.id}"><button class="ghead" data-act="opengoal" data-id="${g.id}" aria-expanded="${open}"><span class="gtop"><span class="gname">${esc(g.name)}</span><span class="gst ${pc.state}">${pc.label}</span></span>
      <span class="gbar pace"><i style="width:${p*100}%"></i>${pc.exp!==null&&pc.state!=="done"?`<b style="left:${pc.exp*100}%"></b>`:""}</span>
      <span class="t2 gsub">${sub} · ${Math.round(p*100)}%${tail?" · "+esc(tail):""}</span></button>${goalBody(g)}</div>`;
  }
  if (!gs.length) html += `<div class="empty"><b>Цель — это путь со сроком</b>Раздели её на этапы или посчитай числом: 100 км, 12 книг. Задай срок, и программа покажет, идёшь ли ты в графике.</div>`;
  pbody.innerHTML = html + `</div>`;
}

/* ---- context menu (goals): rename / delete ---- */
let cmEl = null;
function closeCM(){ if (!cmEl) return; const el = cmEl; cmEl = null; el.classList.remove("on"); setTimeout(()=>el.remove(), 180); }
function goalAt(x,y){
  if (scene!=="goals" || !goalInfo.length) return null;
  let best = null, bd = 1e9;
  for (const gi of goalInfo){ if (gi.ghost) continue; const [px,py] = project(gi.cx, gi.baseY - gi.colH/2, 0), d = Math.abs(px-x); if (d<bd && Math.abs(py-y) < gi.colH*0.7){ bd = d; best = gi; } }
  return best && bd < best.spacing*0.5 ? best.g : null;
}
function openGoalCM(g, x, y){
  closeCM();
  const el = document.createElement("div"); el.className = "cm"; el.setAttribute("role","menu"); let mode = "menu";
  const draw = () => {
    if (mode==="menu") el.innerHTML = `<div class="cmt">${esc(g.name)}</div><button data-c="ren" role="menuitem">${ICON.edit}<span>Переименовать</span></button><button data-c="ask" class="dng" role="menuitem">${ICON.del}<span>Удалить цель</span></button>`;
    else if (mode==="ren"){ el.innerHTML = `<div class="cmt">Название цели</div><input class="field" maxlength="48" value="${esc(g.name)}" autocomplete="off" aria-label="Название цели"><div class="cmr"><button data-c="cancel">Отмена</button><button data-c="save" class="sv">Сохранить</button></div>`; const i = el.querySelector("input"); setTimeout(()=>{ i.focus(); i.select(); }, 30); }
    else el.innerHTML = `<div class="cmt wrap">Удалить цель${g.steps && g.steps.length ? " и её этапы" : ""}?</div><div class="cmr"><button data-c="cancel">Нет</button><button data-c="del" class="dng">Да</button></div>`;
  };
  const save1 = () => { const v = (el.querySelector("input").value || "").trim().slice(0,48); if (v){ g.name = v; save(); Snd.click(); panelGoals(); rebuildScene(); } closeCM(); };
  el.addEventListener("click", e => {
    const b = e.target.closest("[data-c]"); if (!b) return; const c = b.dataset.c;
    if (c==="ren"){ mode = "ren"; draw(); } else if (c==="ask"){ mode = "ask"; draw(); } else if (c==="cancel") closeCM();
    else if (c==="save") save1();
    else if (c==="del"){ state.goals = state.goals.filter(q => q.id!==g.id); if (selGoal===g.id) selGoal = null; confirmId = null; save(); Snd.click(); panelGoals(); rebuildScene(); closeCM(); }
  });
  el.addEventListener("keydown", e => { if (e.key==="Escape"){ e.stopPropagation(); closeCM(); } else if (e.key==="Enter" && mode==="ren"){ e.preventDefault(); save1(); } });
  draw(); document.body.appendChild(el);
  const w = el.offsetWidth, h = el.offsetHeight;
  el.style.left = Math.max(8, Math.min(x, innerWidth - w - 8)) + "px"; el.style.top = Math.max(8, Math.min(y, innerHeight - h - 8)) + "px";
  requestAnimationFrame(() => el.classList.add("on")); cmEl = el; Snd.click();
}
addEventListener("pointerdown", e => { if (cmEl && !cmEl.contains(e.target)) closeCM(); }, true);
addEventListener("keydown", e => { if (e.key==="Escape") closeCM(); });
addEventListener("blur", closeCM); addEventListener("resize", closeCM);

/* ---- calendar ---- */
function panelCalendar(){
  const [y,m,d] = selDay.split("-").map(Number), date = new Date(y,m-1,d), future = date > TODAY, canAdd = date >= TODAY;
  const dn = DAYS[date.getDay()];
  setHead(`${dn[0].toUpperCase()+dn.slice(1)}, ${d} ${MON[m-1]}${y!==TODAY.getFullYear()?" "+y:""}`, "");
  const its = itemsOn(selDay), diff = Math.round((date-TODAY)/864e5);
  let html = `<div class="pscroll">`;
  if (diff>0) html += `<div class="pnone first">${diff===1?"Завтра":"Через "+daysWord(diff)}</div>`;
  html += `<div class="psec">Дела${its.length?` · ${its.filter(i=>!i.done).length} из ${its.length}`:""}</div>`;
  html += its.length ? its.map(it=>planRow(it,{late:!it.done && date<TODAY, push:!it.done && date<=TODAY})).join("") : `<div class="pnone">${future?"Ничего не запланировано":canAdd?"На сегодня дел нет":"В этот день дел не было"}</div>`;
  if (canAdd) html += `<div class="addform"><div class="rowf"><input class="field" id="planText" maxlength="80" placeholder="Что нужно сделать" autocomplete="off"><input class="field timef" id="planTime" type="time" aria-label="Время"></div><div class="rowf"><button class="btn solid" data-act="planadd" style="margin-left:auto">Добавить дело</button></div></div>`;
  if (!future){
    const v = dayValue(date);
    html += `<div class="psec">Привычки</div><div class="kv"><span>Продуктивность</span><span class="big" style="${v!==null&&v!==undefined?`color:rgba(233,231,227,${(0.55+0.45*v).toFixed(2)})`:""}">${v===null||v===undefined?"—":Math.round(v*100)+"%"}</span></div>`;
    const hs = habits();
    if (!hs.length) html += `<div class="chk off">Нет привычек</div>`;
    const canFix = !state.demo && selDay===YKEY;
    hs.forEach(h => { const dn2 = doneOn(h, date);
      if (canFix && dn2!==null) html += `<button class="chk fix ${dn2?"on":"off"}" data-act="backfill" data-id="${h.id}" role="checkbox" aria-checked="${!!dn2}"><i></i>${esc(h.name)}</button>`;
      else html += `<div class="chk ${dn2?"on":"off"}"><i></i>${esc(h.name)}${dn2===null?` <span style="color:var(--text-3);font-size:12px">· нет данных</span>`:""}</div>`; });
    if (canFix && hs.length) html += `<div class="pnone">Вчерашний день ещё можно отметить задним числом.</div>`;
  }
  html += `<div class="psec">Заметка к дню</div><textarea class="daynote" id="dayNote" placeholder="${future?"Мысли и договорённости на этот день":"Как прошёл день, что помогло, что помешало"}">${esc(state.dayNotes[selDay]||"")}</textarea></div>`;
  pbody.innerHTML = html;
  document.getElementById("dayNote").addEventListener("input", e => { state.dayNotes[selDay] = e.target.value; save(); });
}

/* ---- notes ---- */
function fmtTime(ts){ const d = new Date(ts); return `${d.getDate()} ${MON[d.getMonth()]}, ${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`; }
function panelNotes(){
  const ns = state.notes.slice().sort((a,b)=>b.t-a.t);
  setHead("Заметки", ns.length ? `<b>${ns.length}</b>` : "");
  if (!noteId && ns.length) noteId = ns[0].id;
  let html = `<div class="addform"><button class="btn solid" data-act="newnote">Новая заметка</button></div><div class="pscroll">`;
  for (const n of ns){
    const tail = confirmId===n.id ? `<span class="confirm"><button class="yes" data-act="delnote" data-id="${n.id}">Удалить</button><button data-act="noconfirm">Нет</button></span>` : `<span class="ibtn" role="button" tabindex="0" data-act="askdel" data-id="${n.id}" aria-label="Удалить">${ICON.del}</span>`;
    html += `<div class="prow note-item" aria-current="${n.id===noteId}" data-act="opennote" data-id="${n.id}" style="cursor:pointer"><div class="grow"><div class="t1">${esc(n.title||"Без названия")}</div><div class="t2">${fmtTime(n.t)} · ${esc((n.body||"").replace(/\s+/g," ").slice(0,40)||"пусто")}</div></div>${tail}</div>`;
  }
  if (!ns.length) html += `<div class="empty"><b>Здесь будут заметки</b>Мысли, планы, список книг. Начни писать в центре — заметка создастся сама.</div>`;
  pbody.innerHTML = html + `</div>`;
}
const nT = document.getElementById("noteTitle"), nB = document.getElementById("noteBody"), nM = document.getElementById("noteMeta");
function loadNote(){ const n = state.notes.find(n=>n.id===noteId); nT.value = n ? n.title : ""; nB.value = n ? n.body : ""; nM.textContent = n ? `Сохранено · ${fmtTime(n.t)}` : "Новая заметка"; }
let noteTimer;
function onNoteInput(){
  let n = state.notes.find(n=>n.id===noteId);
  if (!n){ n = {id:nid(), title:"", body:"", t:Date.now()}; state.notes.push(n); noteId = n.id; }
  n.title = nT.value; n.body = nB.value; n.t = Date.now();
  nM.textContent = "Сохраняю…";
  clearTimeout(noteTimer); noteTimer = setTimeout(() => { save(); nM.textContent = `Сохранено · ${fmtTime(n.t)}`; if (scene==="notes") panelNotes(); }, 500);
}
nT.addEventListener("input", onNoteInput); nB.addEventListener("input", onNoteInput);

/* ---- stats ---- */
function panelStats(){
  setHead("Статистика", "");
  const d = discipline30(), hs = habits();
  let html = `<div class="pscroll">`;
  html += `<div class="kv"><span>Дисциплина, 30 дней</span><span class="big">${d===null?"—":Math.round(d*100)+"%"}</span></div>`;
  html += `<div class="kv"><span>Пропущено дней</span><span>${state.demo?missed30():0} из 30</span></div>`;
  const best = hs.reduce((a,b)=>(!a||b.best>a.best)?b:a, null);
  html += `<div class="kv"><span>Рекорд серии</span><span>${best&&best.best?`${esc(best.name)} · ${best.best}`:"—"}</span></div>`;
  html += `<div class="psec">По дням недели</div><div class="bars">`;
  const sums = Array(7).fill(0), cnt = Array(7).fill(0);
  for (const c of cells){ if (c.v!==null && c.v!==undefined){ sums[c.r]+=c.v; cnt[c.r]++; } }
  DN.forEach((dn,i) => { const v = cnt[i] ? sums[i]/cnt[i] : null; html += `<div class="bar"><span>${dn}</span><span class="tr"><i style="width:${v===null?0:v*100}%;background:rgba(233,231,227,${(0.22+0.5*(v||0)).toFixed(2)});animation-delay:${i*40}ms"></i></span><b>${v===null?"—":Math.round(v*100)+"%"}</b></div>`; });
  html += `</div><div class="psec">Привычки за 30 дней</div>`;
  hs.forEach(h => { const r = rate30(h); html += `<div class="prow"><div class="grow"><div class="t1">${esc(h.name)}</div><div class="gbar"><i style="width:${(r||0)*100}%;background:rgba(233,231,227,${(0.22+0.5*(r||0)).toFixed(2)})"></i></div></div><span style="font-size:13px;color:var(--text-2);min-width:38px;text-align:right">${r===null?"—":Math.round(r*100)+"%"}</span></div>`; });
  if (!hs.length) html += `<div class="chk off">Нет привычек</div>`;
  html += `</div><div class="pfoot"><button class="btn" data-act="weekreview">Обзор недели</button><button class="btn" data-act="yearreview">Итоги ${TODAY.getFullYear()}</button></div>`;
  pbody.innerHTML = html;
}

/* ---- settings ---- */
let settingsTab = "general";
function applyWinSize(i){
  try { const dpi = window.__TAURI__.dpi, [w,h] = [[1100,700],[1440,900],[1760,990]][i] || [1440,900];
    TAU.setFullscreen(false).then(() => { document.body.classList.remove("fs"); return TAU.unmaximize ? TAU.unmaximize() : null; }).then(() => TAU.setSize(new dpi.LogicalSize(w,h))).then(() => TAU.center && TAU.center()).catch(()=>{}); } catch(_){}
}
const STABS = [["general","Общие"],["look","Вид"],["window","Окно"],["sound","Звук"],["notify","Напоминания"],["data","Данные"]];
function sToggle(key, title, desc){ const on = state.settings[key]!==false && !!state.settings[key] || (state.settings[key]===undefined && ["fx","tilt","hum","sysn"].includes(key)); return `<div class="prow"><div class="grow"><div class="t1">${title}</div>${desc?`<div class="t2">${desc}</div>`:""}</div><button class="toggle" role="switch" aria-checked="${on}" data-act="st" data-id="${key}" aria-label="${title}"></button></div>`; }
function sSlider(key, title, min, max, step, fmt){ const v = state.settings[key]; return `<div class="prow srow"><div class="grow"><div class="t1">${title}</div></div><span class="sval" id="sv-${key}">${fmt(v)}</span></div><div class="srng"><input type="range" class="rng" min="${min}" max="${max}" step="${step}" value="${v}" data-s="${key}" aria-label="${title}"></div>`; }
function sSeg(key, title, opts){ const v = state.settings[key]; return `<div class="prow"><div class="grow"><div class="t1">${title}</div></div></div><div class="addform tight"><div class="seg" role="group" aria-label="${title}">${opts.map(([val,l])=>`<button data-act="sset" data-k="${key}" data-id="${val}" aria-pressed="${String(v)===String(val)}">${l}</button>`).join("")}</div></div>`; }
function panelSettings(){
  setHead("Настройки", "");
  const s = state.settings; let b = "";
  if (settingsTab==="general"){
    b = `<div class="psec">Профиль</div>
      <div class="addform"><input class="field" id="setName" maxlength="20" value="${esc(state.name||"")}" placeholder="Как к тебе обращаться" autocomplete="off" aria-label="Имя"></div>
      <div class="psec">Язык</div>
      <div class="addform"><div class="seg langseg" role="group" aria-label="Язык">${LANGS.map(([c,n])=>`<button data-act="setlang" data-id="${c}" aria-pressed="${LANG===c}" lang="${c}">${n}</button>`).join("")}</div></div>
      <div class="psec">Запуск</div>
      ${sToggle("intro","Заставка при запуске","чёрная дыра при каждом открытии")}
      <div class="psec">О программе</div>
      <div class="prow"><div class="grow"><div class="t1">Constant 1.0</div><div class="t2">Бесплатно, без аккаунта и без интернета. Данные хранятся только на этом компьютере.</div></div></div>
      <div class="prow"><div class="grow"><div class="t1">Горячие клавиши</div><div class="t2 keys"><span><kbd>1</kbd>–<kbd>9</kbd> отметить привычку</span><span><kbd>←</kbd> <kbd>→</kbd> месяцы в календаре</span><span><kbd>F11</kbd> полный экран</span><span><kbd>Esc</kbd> закрыть окно</span></div></div></div>`;
  } else if (settingsTab==="look"){
    b = `<div class="psec">Фон</div>
      ${sSeg("dust","Цифры на фоне",[[0,"Выкл"],[1,"Мало"],[2,"Обычно"],[3,"Много"]])}
      ${sSlider("bright","Яркость цифр",50,150,5,v=>v+"%")}
      <div class="psec">Движение</div>
      ${sToggle("fx","Эффекты при выполнении","искры, кольца и вспышки цифр")}
      ${sToggle("tilt","Наклон за курсором","сцена слегка поворачивается за мышью")}
      ${sToggle("calm","Спокойный режим","цифры почти не дрожат и не плывут")}`;
  } else if (settingsTab==="window"){
    const fsn = winFS();
    b = `<div class="psec">Режим окна</div>
      <div class="addform tight"><div class="seg" role="group" aria-label="Режим окна"><button data-act="fsmode" data-id="0" aria-pressed="${!fsn}">Обычное окно</button><button data-act="fsmode" data-id="1" aria-pressed="${fsn}">Полный экран</button></div></div>
      <div class="prow"><div class="grow"><div class="t2">F11 — полный экран в любой момент</div></div></div>
      <div class="psec">Запуск</div>
      ${sToggle("fsStart","Запускать в полном экране","сразу открывать на весь экран")}`
      + (TAU ? `<div class="psec">Окно программы</div>
      ${sToggle("top","Поверх всех окон","окно остаётся над остальными")}
      ${sSeg("wsize","Размер окна",[["0","Компактное"],["1","Обычное"],["2","Большое"]])}` : "");
  } else if (settingsTab==="sound"){
    b = `<div class="psec">Звук</div>
      ${sToggle("sound","Звук","еле слышные щелчки и сигналы")}
      ${sSlider("vol","Громкость",0,100,5,v=>v+"%")}
      ${sToggle("hum","Гул заставки","низкий звук чёрной дыры при запуске")}
      <div class="addform"><div class="rowf"><button class="btn" data-act="testsound">Проверить звук</button></div></div>`;
  } else if (settingsTab==="notify"){
    b = `<div class="psec">Вечер</div>
      ${sToggle("remind","Вечернее напоминание","если остались неотмеченные привычки")}
      <div class="prow"><div class="grow"><div class="t1">Время</div></div><input class="timein" type="time" id="remindAt" value="${s.remindAt}"></div>
      <div class="psec">Утро</div>
      ${sToggle("morning","Утреннее напоминание","коротко напомнит про привычки дня")}
      <div class="prow"><div class="grow"><div class="t1">Время</div></div><input class="timein" type="time" id="morningAt" value="${s.morningAt}"></div>
      <div class="psec">Как показывать</div>
      ${sToggle("sysn","Системные уведомления","в программе для Windows, поверх других окон")}
      <div class="addform"><div class="rowf"><button class="btn" data-act="testremind">Показать напоминание</button></div></div>`;
  } else {
    b = `<div class="psec">Данные</div>
      <div class="prow"><div class="grow"><div class="t1">Всё хранится на этом компьютере</div><div class="t2">без аккаунта и интернета</div></div></div>
      <div class="addform"><div class="rowf"><button class="btn" data-act="export">Сохранить копию</button><button class="btn" data-act="import">Восстановить из копии</button></div><input type="file" id="importIn" accept=".json,application/json" hidden></div>
      <div class="psec">Обзоры</div>
      <div class="addform"><div class="rowf"><button class="btn" data-act="weekreview">Обзор недели</button><button class="btn" data-act="yearreview">Итоги ${TODAY.getFullYear()}</button></div></div>
      <div class="psec">Опасная зона</div>
      <div class="addform">${confirmId==="all" ? `<span class="confirm">Стереть все привычки, цели и дела?<button class="yes" data-act="wipe">Стереть</button><button data-act="noconfirm">Отмена</button></span>` : `<div class="rowf"><button class="btn danger" data-act="askwipe">Стереть все данные</button></div>`}</div>`;
  }
  pbody.innerHTML = `<div class="stabs" role="tablist">${STABS.map(([k,n])=>`<button role="tab" data-act="stab" data-id="${k}" aria-selected="${k===settingsTab}">${n}</button>`).join("")}</div><div class="pscroll sbody">${b}</div>`;
  const bindT = (id, key) => { const el = document.getElementById(id); if (el) el.addEventListener("change", e => { s[key] = e.target.value || (key==="remindAt"?"21:00":"08:00"); if (key==="remindAt") state.reminded = ""; else state.mReminded = ""; save(); }); };
  bindT("remindAt","remindAt"); bindT("morningAt","morningAt");
  const nm = document.getElementById("setName");
  if (nm) nm.addEventListener("input", e => { state.name = e.target.value.trim().slice(0,20); save(); renderIdentity(); });
}

/* ---- language ---- */
function setLang(l){
  if (!LOCALE[l] || l===LANG) return;
  const apply = () => {
    LANG = l; memo.clear(); state.settings.lang = l; state.settings.langChosen = true; save();
    document.documentElement.lang = l;
    trTree(document.body); document.title = tr("Constant — прототип");
    if (phase==="live"){ renderPanel(); captions(); renderIdentity(); renderWeek(); }
    renderLangCards();
    if (phase==="onb"){ const cur = onbSteps.concat(langStep).find(s=>s.classList.contains("on")); const hh = cur && cur.querySelector("h1"); if (hh) decodeEl(hh, hh.dataset.text || hh.textContent, 500); renderChips(); }
  };
  document.body.classList.add("lang-swap");
  setTimeout(() => { apply(); requestAnimationFrame(() => document.body.classList.remove("lang-swap")); }, 170);
}
function renderLangCards(){
  const box = document.getElementById("langCards"); if (!box) return;
  box.innerHTML = LANGS.map(([c,n,en]) => `<button class="lang-card" data-lang="${c}" aria-pressed="${c===LANG}" lang="${c}"><b>${n}</b><span>${en}</span></button>`).join("");
}
/* ---- panel actions ---- */
/* list motion: new rows slide in, deleted rows fold away before the data changes */
const reduceMotion = () => !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
const ADD_ACTS = new Set(["addhabit","addgoal","stepadd","qpadd","planadd"]), DEL_ACTS = new Set(["delhabit","delgoal","plandel","delnote"]);
const rowOf = el => el && el.closest && el.closest(".plan,.prow,.goal");
const idsNow = () => new Set([...pbody.querySelectorAll("[data-id]")].map(e => e.dataset.id));
function onAct(a, id, el){
  if (DEL_ACTS.has(a) && !reduceMotion()){
    const row = rowOf(el);
    if (row && !row.dataset.leaving){
      row.dataset.leaving = "1"; const h = row.offsetHeight;
      row.style.overflow = "hidden"; row.style.pointerEvents = "none";
      row.animate([{opacity:1, height:h+"px", transform:"none"},{opacity:0, height:"0px", transform:"translateX(10px)"}], {duration:220, easing:"cubic-bezier(.4,0,.2,1)", fill:"forwards"})
        .finished.then(() => onAct0(a, id, el), () => onAct0(a, id, el));
      return;
    }
  }
  const pre = ADD_ACTS.has(a) ? idsNow() : null;
  onAct0(a, id, el);
  if (a==="opengoal" && !reduceMotion()){ const gb = pbody.querySelector(".goal.open .gbody"); if (gb) gb.animate([{opacity:0, transform:"translateY(-4px)"},{opacity:1, transform:"none"}], {duration:320, easing:"cubic-bezier(.16,1,.3,1)"}); }
  if (pre && !reduceMotion()) requestAnimationFrame(() => {
    pbody.querySelectorAll("[data-id]").forEach(e => { if (pre.has(e.dataset.id)) return; const r = rowOf(e); if (r && !r.dataset.anim){ r.dataset.anim = "1"; r.animate([{opacity:0, transform:"translateY(-6px)"},{opacity:1, transform:"none"}], {duration:380, easing:"cubic-bezier(.16,1,.3,1)"}); } });
  });
}
function onAct0(a, id, el){
  const hs = habits();
  switch(a){
    case "addgroup": addGroup = id; Snd.click(); document.querySelectorAll('[data-act="addgroup"]').forEach(b=>b.setAttribute("aria-pressed", String(b.dataset.id===id))); return;
    case "addhabit": { const inp = document.getElementById("newHabit"); const v = inp && inp.value.trim(); if (!v) { inp && inp.focus(); return; } hs.push({id:nid(), g:addGroup, name:v.slice(0,40), streak:0, best:0, done:false, since:TKEY}); save(); Snd.check(); panelHabits(); rebuildScene(); document.getElementById("newHabit").focus(); return; }
    case "edithabit": editId = id; editGroup = (hs.find(h=>h.id===id)||{}).g; confirmId=null; panelHabits(); return;
    case "editgroup": editGroup = id; document.querySelectorAll('[data-act="editgroup"]').forEach(b=>b.setAttribute("aria-pressed", String(b.dataset.id===id))); return;
    case "saveedit": { const h = hs.find(h=>h.id===id||h.id===editId); const v = document.getElementById("editName").value.trim(); if (h && v){ h.name = v.slice(0,40); if (editGroup) h.g = editGroup; save(); } editId=null; Snd.click(); panelHabits(); rebuildScene(); return; }
    case "canceledit": editId=null; panelHabits(); return;
    case "askdel": confirmId = id; Snd.click(); renderPanel(); return;
    case "noconfirm": confirmId = null; renderPanel(); return;
    case "delhabit": state.habits = hs.filter(h=>h.id!==id); confirmId=null; save(); panelHabits(); rebuildScene(); return;
    case "setlang": if (id!==LANG){ Snd.click(); setLang(id); } return;
    case "gtype": addGoalType = id; Snd.click(); panelGoals(); return;
    case "addgoal": {
      const n = document.getElementById("newGoal"), v = n.value.trim(); if (!v){ n.focus(); return; }
      const g = {id:nid(), name:v.slice(0,48), type:addGoalType, cur:0, target:1, unit:"", steps:[], start:TKEY, due:fromIn(document.getElementById("newGoalDue").value)};
      if (addGoalType==="count"){ const k = document.getElementById("newGoalN"), t = Math.round(+k.value); if (!(t>=1)){ k.focus(); return; } g.target = Math.min(t,100000); g.unit = document.getElementById("newGoalU").value.trim().slice(0,10); }
      state.goals.push(g); selGoal = g.id; save(); Snd.check(); panelGoals(); rebuildScene();
      const ns = document.getElementById("newStep"); if (ns) ns.focus(); return;
    }
    case "opengoal": selGoal = selGoal===id ? null : id; confirmId = null; Snd.click(); panelGoals(); return;
    case "goalinc": case "goalinc5": case "goaldec": { const g = state.goals.find(g=>g.id===id); if (!g) return; const was = g.cur; g.cur = clamp(g.cur + (a==="goaldec"?-1:a==="goalinc5"?5:1), 0, g.target); save(); const won = g.cur>=g.target && was<g.target; if (won){ Snd.win(); setTimeout(() => say("Цель достигнута: " + tr(g.name)), 300); } else a==="goaldec" ? Snd.click() : Snd.check(); if (a!=="goaldec" && g.cur!==was) sparkle(el, won ? 40 : 10); panelGoals(); rebuildScene(); return; }
    case "delgoal": state.goals = state.goals.filter(g=>g.id!==id); if (selGoal===id) selGoal = null; confirmId=null; save(); panelGoals(); rebuildScene(); return;
    case "stepadd": {
      const g = state.goals.find(g=>g.id===id), t = document.getElementById("newStep"); if (!g) return; const v = t.value.trim(); if (!v){ t.focus(); return; }
      g.steps.push({id:nid(), text:v.slice(0,60), done:false, date:fromIn(document.getElementById("newStepDate").value)}); save(); Snd.check(); panelGoals(); rebuildScene(); document.getElementById("newStep").focus(); return;
    }
    case "plantoggle": { const r = itemRef(el.dataset.k, id, el.dataset.g); if (!r) return; r.done = !r.done; save(); const all = el.dataset.k==="step" && (state.goals.find(g=>g.id===el.dataset.g)||{steps:[]}).steps.every(s=>s.done); if (r.done && all) Snd.chime(); else r.done ? Snd.check() : Snd.click(); if (r.done){ const bx = el.querySelector("i"); if (bx) (scene==="today" ? burstFrom : sparkle)(bx); } refreshItems(); if (r.done && pct()===100 && scene==="today") setTimeout(celebrate, 700); if (r.done) document.querySelectorAll(`[data-act="plantoggle"][data-id="${id}"]`).forEach(b => b.closest(".plan") && b.closest(".plan").classList.add("justdone")); return; }
    case "plandel": { if (el.dataset.k==="plan") state.plans = state.plans.filter(p=>p.id!==id); else { const g = state.goals.find(g=>g.id===el.dataset.g); if (g) g.steps = g.steps.filter(st=>st.id!==id); } save(); Snd.click(); refreshItems(); return; }
    case "planpush": { const r = itemRef(el.dataset.k, id, el.dataset.g); if (!r) return; r.date = dk(Math.max(1, Math.round((keyDate(r.date)-TODAY)/864e5)+1)); save(); Snd.click(); refreshItems(); return; }
    case "qpwhen": qpWhen = +id; Snd.click(); document.querySelectorAll('[data-act="qpwhen"]').forEach(b=>b.setAttribute("aria-pressed", String(b.dataset.id===id))); return;
    case "qpadd": { const t = document.getElementById("qpText"), v = t.value.trim(); if (!v){ t.focus(); return; } state.plans.push({id:nid(), date:dk(qpWhen), text:v.slice(0,80), done:false, time:""}); save(); Snd.check(); renderList(); onDayChange(); document.getElementById("qpText").focus(); return; }
    case "planadd": { const t = document.getElementById("planText"), v = t.value.trim(); if (!v){ t.focus(); return; } state.plans.push({id:nid(), date:selDay, text:v.slice(0,80), done:false, time:document.getElementById("planTime").value||""}); save(); Snd.check(); panelCalendar(); onDayChange(); document.getElementById("planText").focus(); return; }
    case "newnote": noteId = null; loadNote(); nT.focus(); Snd.click(); panelNotes(); return;
    case "opennote": if (confirmId) return; noteId = id; loadNote(); Snd.click(); panelNotes(); return;
    case "delnote": state.notes = state.notes.filter(n=>n.id!==id); if (noteId===id) noteId=null; confirmId=null; save(); panelNotes(); loadNote(); return;
    case "stab": settingsTab = id; Snd.click(); panelSettings(); return;
    case "st": { if (id==="top" && TAU && TAU.setAlwaysOnTop) TAU.setAlwaysOnTop(!state.settings.top).catch(()=>{});
      state.settings[id] = !(state.settings[id]===undefined ? ["fx","tilt","hum","sysn"].includes(id) : state.settings[id]); save(); el.setAttribute("aria-checked", String(!!state.settings[id])); if (id==="sound" && state.settings.sound) Snd.click(); return; }
    case "sset": { const k = el.dataset.k; state.settings[k] = +id; save(); Snd.click(); if (k==="wsize") applyWinSize(+id); panelSettings(); return; }
    case "fsmode": if ((id==="1") !== winFS()) toggleFS(); return;
    case "testsound": Snd.check(); setTimeout(()=>Snd.chime(), 260); return;
    case "testremind": remind(true); return;
    case "weekreview": openWeekReview(); return;
    case "yearreview": openYearReview(); return;
    case "backfill": { const on = !logHas(YKEY, id); setLog(YKEY, id, on); deriveHabits(); buildCells(); save(); on ? Snd.check() : Snd.click(); if (on) sparkle(el.querySelector("i")||el); panelCalendar(); rebuildScene(); return; }
    case "export": {
      const blob = new Blob([JSON.stringify({app:"constant", v:1, saved:new Date().toISOString(), state}, null, 1)], {type:"application/json"});
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `constant-${TKEY}.json`; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000); Snd.check(); say("Копия сохранена в «Загрузки»"); return;
    }
    case "import": { const inp = document.getElementById("importIn"); inp.onchange = () => {
      const f = inp.files && inp.files[0]; if (!f) return;
      if (f.size > 20*1024*1024){ Snd.click(); say("Не получилось прочитать файл копии"); return; }
      f.text().then(txt => { const o = JSON.parse(txt), st = o && typeof o==="object" && (o.state || o); if (!st || typeof st!=="object" || !Array.isArray(st.habits)) throw 0;
        localStorage.setItem(KEY, JSON.stringify(cleanState(st))); try { sessionStorage.setItem("constant.nointro","1"); } catch(_){} location.reload(); })
      .catch(() => { Snd.click(); say("Не получилось прочитать файл копии"); });
    }; inp.click(); return; }
    case "askwipe": confirmId = "all"; panelSettings(); return;
    case "wipe": try{ localStorage.removeItem(KEY); }catch(_){} state = fresh(); buildCells(); confirmId=null; startIntro(); return;
  }
}

/* =========================================================
   THIS WEEK + TODAY OVERLAYS
   ========================================================= */
function renderWeek(){
  const wk = document.getElementById("week");
  const mon = new Date(TODAY); mon.setDate(mon.getDate()-todayRow);
  let html = "";
  for (let i=0;i<7;i++){
    const d = new Date(mon); d.setDate(mon.getDate()+i);
    const label = `<div class="dn"><span>${DN[i]}</span><span>${d.getDate()}</span></div>`;
    if (i>todayRow){ html += `<div class="day future">${label}<div class="dv">—</div></div>`; continue; }
    const v = dayValue(d);
    if (v===null || v===undefined){ html += `<div class="day none">${label}<div class="dv">—</div></div>`; continue; }
    const isT = i===todayRow, a = (0.02 + 0.07*v).toFixed(3);
    const st = `background:rgba(233,231,227,${a});` + (isT ? "" : `border-color:rgba(233,231,227,${(0.08+0.14*v).toFixed(3)})`);
    const vc = `color:rgba(233,231,227,${isT ? 1 : (0.5+0.4*v).toFixed(2)})`;
    html += `<div class="day${isT?" today":""}" style="${st};--v:${v.toFixed(3)};--i:${i}">${label}<div class="dv" style="${vc}">${Math.round(v*100)}<small>%</small></div><i class="db"></i></div>`;
  }
  if (wk.children.length===7 && wk.dataset.ready){
    const tmp = document.createElement("div"); tmp.innerHTML = html;
    [...tmp.children].forEach((n,i) => { const o = wk.children[i];
      o.className = n.className + " calm"; o.setAttribute("style", n.getAttribute("style")||"");
      const odv = o.querySelector(".dv"), ndv = n.querySelector(".dv"); if (odv.innerHTML!==ndv.innerHTML){ odv.innerHTML = ndv.innerHTML; odv.classList.remove("bump"); void odv.offsetWidth; odv.classList.add("bump"); }
      if (!o.querySelector(".db") && n.querySelector(".db")) o.appendChild(document.createElement("i")).className = "db";
      if (o.querySelector(".db") && !n.querySelector(".db")) o.querySelector(".db").remove();
    });
  } else { wk.innerHTML = html; wk.dataset.ready = "1"; }
}
function placeOverlays(){
  if (!numBox || !strip) return;
  document.getElementById("readout").style.top = (numBox.bottom + 24) + "px";
  const wk = document.getElementById("week"), ww = 7*64 + 6*8;
  wk.style.left = (R.cx - R.x0 - ww/2) + "px"; wk.style.top = (strip.yc - strip.half - 30 - 70) + "px";
  const yl = document.getElementById("yearlbl");
  yl.style.left = (strip.left - R.x0) + "px"; yl.style.width = strip.width + "px"; yl.style.top = (strip.yc + strip.half + 10) + "px";
  const strong = cells.filter(c=>c.v!==null && c.v>=0.8).length;
  const hasHist = cells.some(c => c.v!==null && c.v!==undefined);
  yl.textContent = ""; yl.style.display = "none";
  renderWeek();
  if (uiShown) captions();
}

/* =========================================================
   STORIES: year in review, weekly review
   ========================================================= */
let story = null;
const story$ = id => document.getElementById(id);
function openStory(slides, startScene){
  story = {slides, i:0, back: scene};
  document.body.classList.add("storymode");
  scene = "story"; setSceneClass("story"); setSky("story"); cam.dYaw = cam.dPitch = 0;
  showSlide(0);
}
function showSlide(i){
  story.i = i; const s = story.slides[i];
  story$("sdots").innerHTML = story.slides.length>1 ? story.slides.map((_,k)=>`<i class="${k===i?"on":""}"></i>`).join("") : "";
  decodeEl(story$("s1"), s.s1, 420); story$("s2").textContent = s.s2 || "";
  story$("sextra").innerHTML = s.extra || "";
  const last = i===story.slides.length-1;
  story$("snav").innerHTML = story.slides.length>1
    ? `${i>0?`<button class="btn" data-s="prev">Назад</button>`:""}<button class="btn solid" data-s="${last?"close":"next"}">${last?(s.finish||"Готово"):"Дальше"}</button><span class="shint">стрелки ← →</span>`
    : `<button class="btn solid" data-s="close">${s.finish||"Готово"}</button>`;
  assign(sceneStory(s.fig));
  Snd.click();
  if (s.onShow) s.onShow();
}
function closeStory(){
  if (!story) return;
  const s = story.slides[story.i]; if (s.onClose) s.onClose();
  document.body.classList.remove("storymode");
  const back = story.back; story = null; scene = ""; switchTab(back, true);
}
story$("snav").addEventListener("click", e => { const b = e.target.closest("[data-s]"); if (!b) return; const a = b.dataset.s; if (a==="next") showSlide(story.i+1); else if (a==="prev") showSlide(story.i-1); else closeStory(); });
story$("sclose").addEventListener("click", closeStory);
function storyKey(e){
  if (/TEXTAREA/.test(document.activeElement.tagName)) { if (e.key==="Escape") closeStory(); return; }
  if (e.key==="Escape") closeStory();
  else if ((e.key==="ArrowRight"||e.key===" ") && story.i<story.slides.length-1){ e.preventDefault(); showSlide(story.i+1); }
  else if (e.key==="ArrowLeft" && story.i>0) showSlide(story.i-1);
}
function weekKeyOf(d){ return `${d.getFullYear()}-w${weekNo(d)}`; }
function openWeekReview(){
  const mon = new Date(TODAY); mon.setDate(mon.getDate()-todayRow);
  const vals = [], prev = [];
  for (let i=0;i<=todayRow;i++){ const d=new Date(mon); d.setDate(mon.getDate()+i); const v=dayValue(d); if (v!==null&&v!==undefined) vals.push(v); }
  for (let i=0;i<7;i++){ const d=new Date(mon); d.setDate(mon.getDate()-7+i); const v=dayValue(d); if (v!==null&&v!==undefined) prev.push(v); }
  const avg = vals.length ? Math.round(vals.reduce((a,b)=>a+b,0)/vals.length*100) : pct();
  const pAvg = prev.length ? Math.round(prev.reduce((a,b)=>a+b,0)/prev.length*100) : null;
  const rates = habits().map(h => { const ds=[]; for (let i=0;i<=todayRow;i++){ const d=new Date(mon); d.setDate(mon.getDate()+i); const x=doneOn(h,d); if (x!==null) ds.push(x); } return {h, r: ds.length ? ds.filter(Boolean).length/ds.length : 0}; }).sort((a,b)=>b.r-a.r);
  const bestH = rates[0], worstH = rates[rates.length-1];
  const missed = vals.filter(v=>v<0.5).length;
  const wk = weekKeyOf(TODAY);
  const extra = `<div class="review"><div class="facts">
      <div class="fact"><div>Сильнее всего</div><div>${bestH?esc(bestH.h.name):"—"}</div></div>
      <div class="fact"><div>Проседает</div><div>${worstH&&rates.length>1?esc(worstH.h.name):"—"}</div></div>
      <div class="fact"><div>Слабых дней</div><div>${missed} из ${vals.length||1}</div></div></div>
    <textarea id="reviewNote" placeholder="Что изменишь на следующей неделе?">${esc(state.reviews[wk]||"")}</textarea></div>`;
  openStory([{fig:`${avg}`, s1:`Неделя ${weekNo(TODAY)} · ${avg}% в среднем`, s2: pAvg===null ? "Первая неделя — точка отсчёта." : `${avg>=pAvg?"+":""}${avg-pAvg} к прошлой неделе`, extra, finish:"Сохранить",
    onShow(){ setTimeout(()=>{ const t=document.getElementById("reviewNote"); t && t.addEventListener("input", e => { state.reviews[wk]=e.target.value; save(); }); }, 0); },
    onClose(){ state.reviews[wk+"-seen"]=1; save(); }}]);
}
function maybeSundayReview(){
  if (TODAY.getDay()===0 && new Date().getHours()>=18 && !state.reviews[weekKeyOf(TODAY)+"-seen"] && habits().length) setTimeout(openWeekReview, 1600);
}
function openYearReview(){
  if (!state.demo){ say("Итоги появятся, когда накопится история. Посмотри их с примером данных: «Знакомство заново»"); return; }
  const y = TODAY.getFullYear();
  const strong = cells.filter(c=>c.v!==null && c.v>=0.8).length;
  const best = habits().reduce((a,b)=>(!a||b.best>a.best)?b:a, null);
  const ms = Array(12).fill(0), mc = Array(12).fill(0);
  for (const c of cells) if (c.v!==null && c.date.getFullYear()===y){ ms[c.date.getMonth()]+=c.v; mc[c.date.getMonth()]++; }
  let bm = 0; for (let i=1;i<12;i++) if (mc[i] && ms[i]/mc[i] > (mc[bm]?ms[bm]/mc[bm]:0)) bm = i;
  const bmp = mc[bm] ? Math.round(ms[bm]/mc[bm]*100) : 0;
  const checks = cells.filter(c=>c.v!==null && c.date.getFullYear()===y).reduce((a,c)=>a+Math.round(c.v*habits().length),0);
  openStory([
    {fig:String(y), s1:`Твой ${y} в цифрах`, s2:"Короткий итог года."},
    {fig:String(strong), s1:`${plural(strong,"день","дня","дней")} от 80%`, s2:"Столько дней ты закрыл почти полностью."},
    {fig:String(best?best.best:0), s1:`${plural(best?best.best:0,"день","дня","дней")} подряд`, s2: best ? `${best.name} — самая длинная серия года.` : ""},
    {fig:`${bmp}`, s1:`${MONN[bm][0].toUpperCase()+MONN[bm].slice(1)} — лучший месяц`, s2:`${bmp}% средней продуктивности.`},
    {fig:checks.toLocaleString(LOCALE[LANG]).replace(/ /g," "), s1:"отметок за год", s2:"Каждая — маленькое обещание, которое ты сдержал."},
    {fig:String(y+1), s1:"Новый год — новая серия", s2:"Пусть следующий будет ещё ровнее.", finish:"Закрыть"},
  ]);
}

/* =========================================================
   REMINDER
   ========================================================= */
const toast = document.getElementById("toast"); let tt;
function say(msg, action, onAction, sticky){
  toast.innerHTML = esc(msg) + (action ? `<button class="tact">${esc(action)}</button>` : "");
  toast.classList.toggle("sticky", !!sticky); toast.classList.add("on"); clearTimeout(tt);
  if (action) toast.querySelector(".tact").addEventListener("click", () => { toast.classList.remove("on"); onAction && onAction(); });
  tt = setTimeout(()=>toast.classList.remove("on"), sticky ? 12000 : 2400);
}
/* desktop build (Tauri): a real Windows notification */
async function sysNotify(body){
  const n = window.__TAURI__ && window.__TAURI__.notification; if (!n || state.settings.sysn===false) return;
  try { let ok = await n.isPermissionGranted(); if (!ok) ok = (await n.requestPermission()) === "granted"; if (ok) n.sendNotification({title:"Constant", body}); } catch(_){}
}
function remind(force){
  const left = habits().filter(h=>!h.done).length;
  if (!force){
    const s = state.settings; if (!s.remind || !uiShown || state.reminded===TKEY || !left) return;
    const [hh,mm] = s.remindAt.split(":").map(Number), n = new Date();
    if (n.getHours()*60+n.getMinutes() < hh*60+mm) return;
    state.reminded = TKEY; save();
  }
  Snd.chime();
  const msg = left ? `Осталось ${left} ${plural(left,"привычка","привычки","привычек")} на сегодня` : "На сегодня всё отмечено. Так держать";
  say(msg, left ? "Отметить" : null, () => switchTab("today"), true);
  sysNotify(tr(msg));
}
function morning(){
  const s = state.settings; if (!s.morning || !uiShown || state.mReminded===TKEY) return;
  const [hh,mm] = s.morningAt.split(":").map(Number), n = new Date(), cur = n.getHours()*60+n.getMinutes();
  if (cur < hh*60+mm || cur > hh*60+mm+180) return;
  const left = habits().filter(h=>!h.done).length; if (!left) return;
  state.mReminded = TKEY; save(); Snd.chime();
  const msg = `Новый день. Впереди ${left} ${plural(left,"привычка","привычки","привычек")}`;
  say(msg, "Открыть", () => switchTab("today"), true); sysNotify(tr(msg));
}
setInterval(() => { remind(false); morning(); }, 20000);

/* =========================================================
   ONBOARDING
   ========================================================= */
const onbSteps = [...document.querySelectorAll(".step:not(#stepLang)")], langStep = document.getElementById("stepLang");
let picked = new Set(), customs = [], customGroup = "Утро";
function decodeEl(el, text, total){
  text = tr(text);
  el.dataset.text = text;
  const chars = [...text];
  el.innerHTML = chars.map(c => c===" " ? " " : `<span class="dc hide" data-d="${digit()}">${esc(c)}</span>`).join("");
  const spans = [...el.querySelectorAll(".dc")], n = spans.length, t0 = now();
  const tick = () => { const tt2 = now()-t0; let left = 0; spans.forEach((sp,i) => { const at = 80 + (i/n)*total; if (tt2 >= at){ if (sp.classList.contains("hide")) sp.classList.remove("hide"); } else { left++; if (Math.random()<0.35) sp.dataset.d = digit(); } }); if (left) requestAnimationFrame(tick); };
  tick();
}
function showStep(n){
  if (n==="lang"){
    onbSteps.forEach(s=>s.classList.remove("on")); langStep.classList.add("on");
    const h = langStep.querySelector("h1"); decodeEl(h, h.dataset.text, 650);
    renderLangCards(); setTimeout(()=>{ const f = langStep.querySelector('[aria-pressed="true"]'); f && f.focus(); }, 60); return;
  }
  langStep.classList.remove("on");
  onbSteps.forEach((s,i)=>s.classList.toggle("on", i===n));
  const h = onbSteps[n].querySelector("h1"); if (h) decodeEl(h, h.dataset.text || h.textContent, 650);
  const f = onbSteps[n].querySelector("input,.primary"); setTimeout(()=>f && f.focus(), 60);
}
const nameView = document.getElementById("nameView"), NI = document.getElementById("nameIn");
let prevName = "";
function renderName(animate){
  const v = NI.value, chars = [...v], prev = [...prevName];
  let html = "";
  chars.forEach((c,i) => { const isNew = animate && (i>=prev.length || prev[i]!==c); html += `<span class="ch${isNew?" new":""}">${c===" "?"&nbsp;":esc(c)}</span>`; });
  html += `<span class="caret"></span>`;
  if (!chars.length) html += `<span class="ph">Имя</span>`;
  nameView.innerHTML = html;
  if (animate){
    nameView.querySelectorAll(".ch.new").forEach(sp => {
      const real = sp.textContent; let k = 0;
      const iv = setInterval(() => { if (++k>4){ clearInterval(iv); sp.textContent = real; return; } sp.textContent = digit(); }, 45);
      const r = sp.getBoundingClientRect(), t = now();
      for (let j=0;j<12;j++){ const a = Math.random()*6.283, d = 160+Math.random()*260; bursts.push({sx:r.left+r.width/2+Math.cos(a)*d*1.4, sy:r.top+r.height/2+Math.sin(a)*d*0.5, tx:r.left+r.width/2+(Math.random()-.5)*10, ty:r.top+r.height/2+(Math.random()-.5)*16, t0:t+j*8, dur:380+Math.random()*160, arc:(Math.random()-.5)*60, ch:digit()}); }
    });
    Snd.click();
  }
  prevName = v;
}
NI.addEventListener("focus", () => renderName(false));
NI.addEventListener("blur", () => renderName(false));
NI.addEventListener("input", () => { document.getElementById("n0").disabled = !NI.value.trim(); renderName(true); });
NI.addEventListener("keydown", e => { if (e.key==="Enter" && NI.value.trim()) document.getElementById("n0").click(); });
const IDEAS = ["Английский 20 минут","Растяжка 10 минут","Прогулка без наушников","Холодный душ","План на завтра","Без соцсетей до обеда"];
let ideaI = 0;
function cycleIdea(){
  const inp = document.getElementById("customIn");
  if (phase==="onb" && onbSteps[1].classList.contains("on") && !inp.value){
    const from = inp.placeholder, to = tr(IDEAS[ideaI = (ideaI+1)%IDEAS.length]), t0 = now(), L = Math.max(from.length, to.length);
    const tick = () => { const k = clamp((now()-t0)/700,0,1); let out = ""; for (let i=0;i<L;i++){ const at = i/L; out += k>at+0.18 ? (to[i]||"") : k>at ? (to[i]&&to[i]!==" " ? digit() : (to[i]||"")) : (from[i]||""); } inp.placeholder = out.trimEnd() || " "; if (k<1) requestAnimationFrame(tick); else inp.placeholder = to; };
    tick();
  }
}
setInterval(cycleIdea, 3200);
function startOnboarding(){
  phase = "onb";
  document.body.classList.add("onboarding"); setSky("onb");
  picked = new Set(); customs = [];
  NI.value = state.name || "";
  document.getElementById("n0").disabled = !state.name;
  document.getElementById("customIn").placeholder = tr(IDEAS[0]);
  onbAt = now();
  for (const p of P){ p.oa=Math.random()*6.283; p.or=0.82+Math.random()*0.4; p.oh=(Math.random()-0.5)*0.05; p.ob=Math.random(); }
  prevName = ""; renderChips(); renderName(false); showStep(state.settings.langChosen ? 0 : "lang");
}
const allChoices = () => PRESETS.concat(customs);
function pickedText(){ const pn=document.getElementById("pickedN"), txt=picked.size?`выбрано ${picked.size}`:"выбери хотя бы одну"; if (pn.dataset.text!==txt) decodeEl(pn, txt, 260); document.getElementById("n1").disabled = picked.size===0; }
function renderChips(){ document.getElementById("chips").innerHTML = allChoices().map((p,i)=>`<button class="chip" style="--d:${i}" aria-pressed="${picked.has(i)}" data-c="${i}">${esc(p.name)}</button>`).join(""); pickedText(); }
document.getElementById("chips").addEventListener("click", e => { const c=e.target.closest(".chip"); if(!c) return; const i=+c.dataset.c; picked.has(i)?picked.delete(i):picked.add(i); c.setAttribute("aria-pressed", String(picked.has(i))); Snd.click(); pickedText(); });
document.getElementById("langCards").addEventListener("click", e => { const b = e.target.closest(".lang-card"); if (!b) return; Snd.click(); if (b.dataset.lang!==LANG) setLang(b.dataset.lang); });
document.getElementById("nL").addEventListener("click", () => { state.settings.langChosen = true; save(); Snd.click(); showStep(0); });
langStep.addEventListener("keydown", e => { if (e.key==="Enter" && document.activeElement.tagName!=="BUTTON") document.getElementById("nL").click(); });
document.getElementById("n0").addEventListener("click", () => { state.name = NI.value.trim().slice(0,20); save(); document.getElementById("h1").dataset.text = `${state.name}, с каких привычек начнём?`; Snd.click(); showStep(1); });
document.querySelectorAll("#seg button").forEach(b => b.addEventListener("click", () => { document.querySelectorAll("#seg button").forEach(x=>x.setAttribute("aria-pressed", String(x===b))); customGroup=b.textContent; }));
const customIn = document.getElementById("customIn");
function addCustom(){ const v=customIn.value.trim(); if(!v) return; customs.push({g:customGroup, name:v.slice(0,40)}); picked.add(PRESETS.length+customs.length-1); customIn.value=""; renderChips(); }
document.getElementById("addCustom").addEventListener("click", addCustom);
customIn.addEventListener("keydown", e => { if (e.key==="Enter") addCustom(); });
document.getElementById("n1").addEventListener("click", () => {
  const ch = allChoices();
  state.habits = [...picked].sort((a,b)=>GROUPS.indexOf(ch[a].g)-GROUPS.indexOf(ch[b].g)).map(i=>({id:nid(), g:ch[i].g, name:tr(ch[i].name), streak:0, best:0, done:false}));
  state.demo = false; state.goals = []; state.plans = []; state.notes = []; state.log = {}; state.since = TKEY; state.habits.forEach(h => h.since = TKEY); Snd.click(); showStep(2);
});
document.getElementById("demo").addEventListener("click", () => {
  state.demo = true; state.log = {}; state.habits = DEMO.map(h=>({...h, name:tr(h.name), id:nid()}));
  state.goals = DEMO_GOALS.map(g=>normGoal({...g, name:tr(g.name), unit:tr(g.unit||""), steps:(g.steps||[]).map(st=>({...st, text:tr(st.text)}))}));
  state.plans = DEMO_PLANS.map(p=>({id:nid(), date:dk(p.off), text:tr(p.text), done:false, time:p.time||""}));
  state.notes = DEMO_NOTES.map((n,i)=>({...n, id:nid(), t:Date.now()-i*86400000*2}));
  Snd.click(); showStep(2);
});
document.getElementById("n2").addEventListener("click", finishOnboarding);
onbSteps[2].addEventListener("keydown", e => { if (e.key==="Enter") finishOnboarding(); });
function finishOnboarding(){
  if (phase!=="onb") return;
  state.onboarded = true; state.start = TKEY; state.doneDay = TKEY; save();
  buildCells(); layoutStrip();
  onbSteps.forEach(s=>s.classList.remove("on"));
  for (const p of P){ if (p.kind==="dust" && p.lx!==undefined){ p.x=p.lx; p.y=p.ly; p.alpha=0.15; p.size=p.fsize; } }
  Snd.check();
  showUI();
  scene = "today"; assign(sceneToday()); cellsAt = now() + 600;
  for (const p of P) if (p.kind==="num") p.flash = now()+900+Math.random()*400;
  placeOverlays();
}

/* =========================================================
   IDENTITY, MISC, BOOT
   ========================================================= */
function renderIdentity(){
  const hr = new Date().getHours();
  const hi = hr<5?"Доброй ночи":hr<12?"Доброе утро":hr<17?"Добрый день":hr<23?"Добрый вечер":"Доброй ночи";
  document.getElementById("greet").textContent = state.name ? `${hi}, ${state.name}` : hi;
  const dn = DAYS[TODAY.getDay()];
  document.getElementById("date").textContent = `${dn[0].toUpperCase()+dn.slice(1)}, ${TODAY.getDate()} ${MON[TODAY.getMonth()]}`;
  document.getElementById("ava").textContent = (state.name||"?")[0].toUpperCase();
  document.getElementById("meName").textContent = state.name || "Гость";
  const [y,m,d] = state.start.split("-").map(Number);
  document.getElementById("meSub").textContent = state.demo ? "пример данных" : `с ${d} ${MON[m-1]}`;
}
function calGo(v){ const n = v==="home" ? 0 : clamp(calOff + (+v), -12, 12); if (n===calOff) return; calOff = n; if (v==="home") selDay = TKEY; Snd.click(); rebuildScene(); captions(); if (v==="home") panelCalendar(); }
document.getElementById("caption").addEventListener("click", e => { const b = e.target.closest("[data-cal]"); if (!b || b.disabled) return; calGo(b.dataset.cal); });
document.getElementById("nav").addEventListener("click", e => { const b = e.target.closest("[data-tab]"); if (b && uiShown){ confirmId=null; editId=null; switchTab(b.dataset.tab); } });
document.querySelector('.dev [data-tab="settings"]').addEventListener("click", e => { if (uiShown){ confirmId=null; switchTab("settings"); } });

function resize(){
  DPR = Math.min(2, devicePixelRatio||1); W = innerWidth; H = innerHeight;
  const r = center.getBoundingClientRect(); R = {x0:r.left, w:r.width, cx:r.left+r.width/2};
  cv.width=W*DPR; cv.height=H*DPR; fxc.width=W*DPR; fxc.height=H*DPR;
}
let rt;
function relayout(){
  resize();
  if (neb.cur) setSky(neb.cur.name);
  if (phase==="live"){ if (scene==="story" && story) showSlide(story.i); else { sampleNumber(pct()); layoutStrip(); rebuildScene(); placeOverlays(); } }
  else if (phase!=="onb") startIntro();
}
addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(relayout, 120); });

/* ---- resizable side panels ---- */
const LAY_KEY = "constant.layout", LAY_DEF = {l:216, r:360}, LAY_MIN = {l:180, r:300}, LAY_MAX = {l:340, r:560};
let lay = Object.assign({}, LAY_DEF);
try { const o = JSON.parse(localStorage.getItem(LAY_KEY)); if (o && o.l>0 && o.r>0) lay = {l:o.l, r:o.r}; } catch(_){}
function applyLay(save_){
  lay.l = clamp(Math.round(lay.l), LAY_MIN.l, LAY_MAX.l); lay.r = clamp(Math.round(lay.r), LAY_MIN.r, LAY_MAX.r);
  const over = (lay.l + lay.r) - (innerWidth - 520); if (over>0){ const cut = Math.min(over, lay.r-LAY_MIN.r); lay.r -= cut; lay.l = Math.max(LAY_MIN.l, lay.l-(over-cut)); }
  const st = document.documentElement.style; st.setProperty("--wl", lay.l+"px"); st.setProperty("--wr", lay.r+"px");
  if (save_) try { localStorage.setItem(LAY_KEY, JSON.stringify(lay)); } catch(_){}
}
applyLay(false);
let layTimer = 0, layLast = 0;
function relayoutPanels(){
  if (!W) return;
  const r = center.getBoundingClientRect(); R = {x0:r.left, w:r.width, cx:r.left+r.width/2};
  if (neb.cur) neb.cur.c = paintSky(neb.cur.name);
  if (phase==="live"){ if (scene==="story" && story) showSlide(story.i); else { sampleNumber(pct()); layoutStrip(); rebuildScene(); placeOverlays(); } }
}
function layChanged(){
  if (layTimer) return;
  layTimer = setTimeout(() => { layTimer = 0; layLast = performance.now(); relayoutPanels(); }, Math.max(0, 140 - (performance.now()-layLast)));
}
[["rzL","l",1],["rzR","r",-1]].forEach(([id,k,dir]) => {
  const h = document.getElementById(id); if (!h) return;
  let x0 = 0, w0 = 0;
  h.addEventListener("pointerdown", e => { if (e.button!==0) return; e.preventDefault(); h.setPointerCapture(e.pointerId); h.classList.add("on"); document.body.classList.add("resizing"); x0 = e.clientX; w0 = lay[k]; });
  h.addEventListener("pointermove", e => { if (!h.classList.contains("on")) return; lay[k] = w0 + (e.clientX-x0)*dir; applyLay(false); layChanged(); });
  const end = () => { if (!h.classList.contains("on")) return; h.classList.remove("on"); document.body.classList.remove("resizing"); applyLay(true); layChanged(); };
  h.addEventListener("pointerup", end); h.addEventListener("pointercancel", end);
  h.addEventListener("dblclick", () => { lay[k] = LAY_DEF[k]; applyLay(true); layChanged(); });
  h.addEventListener("keydown", e => { if (e.key!=="ArrowLeft" && e.key!=="ArrowRight") return; e.preventDefault(); lay[k] += (e.key==="ArrowRight" ? 1 : -1)*dir*16; applyLay(true); layChanged(); });
});
setInterval(() => { if (uiShown) renderIdentity(); const d=new Date(); d.setHours(0,0,0,0); if (d.getTime()!==TODAY.getTime()) location.reload(); }, 30000);

document.fonts.load('600 100px Fira').then(()=>Promise.all([document.fonts.load('500 20px Fira'), document.fonts.load('400 14px Fira'), document.fonts.ready])).then(()=>{
  resize(); buildAtlas(); renderIdentity(); startIntro(); requestAnimationFrame(frame);
  try { if (sessionStorage.getItem("constant.nointro")){ sessionStorage.removeItem("constant.nointro"); setTimeout(() => { if (!uiShown) skip(); }, 60); } } catch(_){}
  if (state.onboarded && !state.settings.intro) setTimeout(skip, 30);
});
})();
</script>
</body>
</html>
