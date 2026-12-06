/* =========================================================
   i18n — Russian is the source language. tr() translates what the app renders
   (DOM text, attributes, canvas text); the dictionary lives in the dict marker below.
   ========================================================= */
const LANGS = [["en","English","English"],["ru","Русский","Russian"],["es","Español","Spanish"],["zh","中文","Chinese"]];
const LOCALE = {ru:"ru-RU", en:"en-US", es:"es-ES", zh:"zh-CN"};
function detectLang(){ const n = (navigator.language||"en").toLowerCase(); return /^(ru|uk|be|kk)/.test(n) ? "ru" : n.startsWith("es") ? "es" : n.startsWith("zh") ? "zh" : "en"; }
let LANG = LOCALE[state.settings.lang] ? state.settings.lang : detectLang();
const EX = {}, FR = [], RX = [];
const ex = (ru,en,es,zh) => { EX[ru] = {en,es,zh}; };
const fr = (ru,en,es,zh) => { FR.push([ru,{en,es,zh}]); };
const rx = (re,en,es,zh) => { RX.push([re,{en,es,zh}]); };
const CYR = /[А-Яа-яЁё]/;
let FRs = null; const memo = new Map();
function tr(s){
  if (LANG==="ru" || !s || typeof s!=="string" || !CYR.test(s)) return s;
  const hit = memo.get(s); if (hit!==undefined) return hit;
  const m = s.match(/^(\s*)([\s\S]*?)(\s*)$/); let core = m[2], out = null;
  const e = EX[core]; if (e && e[LANG]!==undefined) out = e[LANG];
  if (out===null) for (const [re,v] of RX){ const r = v[LANG]; if (r!==undefined && re.test(core)){ out = core.replace(re, r); break; } }
  if (out===null) out = core;
  if (CYR.test(out)){
    if (!FRs) FRs = FR.map(([k,v]) => [new RegExp("(?<![А-Яа-яЁё])"+k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?![А-Яа-яЁё])","g"), v, k.length]).sort((a,b)=>b[2]-a[2]);
    for (const [re,v] of FRs){ const r = v[LANG]; if (r!==undefined) out = out.replace(re, r); }
  }
  if (typeof dates==="function") out = dates(out, LANG);
  out = m[1] + out + m[3];
  if (memo.size>4000) memo.clear(); memo.set(s,out); return out;
}
const SRCN = new WeakMap(), TR_ATTR = ["placeholder","aria-label","title"];
function trText(n){
  if (n.parentNode && n.parentNode.nodeName==="TEXTAREA") return;
  const d = n.data; let rec = SRCN.get(n);
  if (!rec || rec.out!==d){ if (!CYR.test(d) && !rec) return; rec = {ru:d, out:d}; SRCN.set(n,rec); }
  const out = tr(rec.ru); rec.out = out; if (n.data!==out) n.data = out;
}
function trAttr(el, a){
  const v = el.getAttribute(a); if (v===null) return;
  const st = el.__i18n || (el.__i18n = {}); let rec = st[a];
  if (!rec || rec.out!==v){ rec = {ru:v, out:v}; st[a] = rec; }
  const out = tr(rec.ru); rec.out = out; if (v!==out) el.setAttribute(a, out);
}
function trTree(root){
  if (!root) return;
  if (root.nodeType===3){ trText(root); return; }
  if (root.nodeType!==1 || /^(SCRIPT|STYLE|CANVAS)$/.test(root.nodeName)) return;
  const w = document.createTreeWalker(root, 1|4); let n = root;
  do { if (n.nodeType===1){ for (const a of TR_ATTR) if (n.hasAttribute(a)) trAttr(n,a); } else trText(n); } while ((n = w.nextNode()));
}
new MutationObserver(ms => { for (const m of ms){
  if (m.type==="childList") m.addedNodes.forEach(trTree); else if (m.type==="characterData") trText(m.target); else if (m.type==="attributes") trAttr(m.target, m.attributeName);
} }).observe(document.body, {subtree:true, childList:true, characterData:true, attributes:true, attributeFilter:TR_ATTR});
{ const ft = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function(t,x,y,w){ return ft.call(this, tr(String(t)), x, y, w); }; }
const PLU = {
  "день":{en:["day","days"], es:["día","días"], zh:["天","天"]},
  "привычка":{en:["habit","habits"], es:["hábito","hábitos"], zh:["个习惯","个习惯"]},
  "цель":{en:["goal","goals"], es:["objetivo","objetivos"], zh:["个目标","个目标"]},
};
const plural = (n,a,b,c) => { if (LANG!=="ru" && PLU[a]){ const f = PLU[a][LANG]; return n===1 ? f[0] : f[1]; } const m10=n%10, m100=n%100; return m10===1&&m100!==11?a:(m10>=2&&m10<=4&&(m100<12||m100>14)?b:c); };
/*DICT*/
