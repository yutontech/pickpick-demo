/* 自動導覽：游標自動點擊並附字幕，結束後資料還原（沿用 CIC Demo 的導覽方式） */
'use strict';
let TOUR = null;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const vis = el => { if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden' && !el.closest('[hidden]'); };
const q1 = s => typeof s === 'function' ? s() : document.querySelector(s);

/* 導覽用的範例動作 */
function tourSlot() {
  for (let k = 1; k < 7; k++) { const d = addD(today(), k); for (const h of [19, 18, 20, 17, 10, 14, 8]) if (free('court', d, h, h + 2)) return [d, h]; }
  return [addD(today(), 1), 8];
}
function tourPick() { if (!TOUR.slot) TOUR.slot = tourSlot(); const [d, h] = TOUR.slot; Object.assign(U, { space: 'court', date: d, from: null, people: 4 }); return h; }
function tourCart() { const out = [], d0 = addD(today(), 2); for (const [s, n] of [['court', 2], ['machine', 1]]) for (let k = 0; k < 6 && out.length < (s === 'court' ? 1 : 2); k++) { const d = addD(d0, k); const h = [9, 10, 14, 15, 11, 16].find(h => free(s, d, h, h + n)); if (h != null) out.push({ k: 'space', space: s, date: d, a: h, b: h + n, people: s === 'court' ? 4 : 1 }); } const e = tourEv(); if (e) out.push({ k: 'event', event: e.id, n: 2 }); return out; }
function tourSel() { const h = tourPick(); U.a = h; U.b = h + 2; }
const tourEv = () => evs().find(e => left(e) >= 2 && !regs(e).some(o => o.mid === 'M1')) || evs().find(e => left(e) >= 2);

const TOUR_STEPS = [
  { h: 'start', who: '開始', t: '一套系統，三種角色', d: '非會員不用登入就能看空檔和價格；預約前要用 LINE 登入並加入官方 LINE，之後免填資料、能管理自己的預約；店家在後台處理訂單、課程、會員與價格。', spot: '.lr>div', hv: '.role' },
  { say: '以客人身分進入', via: '.role', h: 'home', who: '非會員', t: '首頁就能訂場', d: '首頁直接放場地預約與近期課程，客人不用找，一進來就能選時段。', spot: '.hero', hv: '.ht .btn' },
  { say: '前往場地預約', via: '.top nav a[href="#book"]', h: 'book', who: '非會員', t: '選場地、選日期', d: '一次看 7 天，每天還剩幾個時段一目了然，已過的時段自動隱藏；也可以打開月曆看整個月。', after: () => { tourPick(); U.a = U.b = null; draw(); }, spot: '.booker>div', hv: '.day' },
  { h: 'book', who: '非會員', t: '連續時段一次選', d: '點開始時段、再點下一格就能連續預約，右側自動算出場地費；超過人數上限會自動加收。', after: () => { tourPick(); U.a = U.b = null; draw(); },
    act: async () => { const h = tourPick(); curSay(`選 ${hh(h)}–${hh(h + 2)}`); for (const x of [h, h + 1]) { if (!tourOn(3)) return; await curClick($(`.slot[data-v="${x}"]`)); if (!tourOn(3)) return; A.slot(String(x)); } curSay(''); }, spot: '.sumbox' },
  { say: '前往結帳', via: '[data-a=checkout]', h: 'book', who: '會員', t: '會員登入後免填資料', d: '已登入的會員自動帶入姓名和電話，並記住上次的付款方式與發票；有優惠碼的話，輸入後金額馬上重算。選銀行轉帳的話，回報末五碼後由店家確認。', after: () => { tourSel(); S.me = 'M1'; save(); draw(); A.checkout(); },
    act: async () => { const r = $('dialog input[value=轉帳]'); if (!r) return; curSay('選擇銀行轉帳'); await curClick(r.closest('label')); if (tourOn(4)) r.checked = true; curSay(''); } },
  { say: '模擬付款', via: '#paybtn', h: 'book', who: '會員', t: '預約完成', d: '付款後立刻成立；選轉帳的會先保留時段，等店家確認入帳。客人和店家都看得到同一筆訂單。',
    after: () => { S.me = 'M1'; if (TOUR.oid && ord(TOUR.oid)) return done(ord(TOUR.oid)); tourSel(); F.pay({ pay: '轉帳', inv: INV[0] }); TOUR.oid = S.orders.at(-1).id; } },
  { say: '查看我的預約', via: 'dialog a[href="#me"]', h: 'me', who: '會員', t: '會員中心', d: '即將到來的預約、改期、取消、回報轉帳都在這裡。取消時依開始前的天數自動計算退款，例如 7 天前全退、2 天前退一半。', after: () => { S.me = 'M1'; U.tab = 'up'; draw(); }, spot: '.mewrap+.band', hv: '.ticket .act .btn' },
  { say: '查看進場碼', via: () => $('.ticket [data-a=door]'), h: 'me', who: '會員', t: '自助進場與線上加時', d: '開始前 10 分鐘，票卡上的 QR 碼和 PIN 生效，到門禁機掃碼就能進場，燈光和冷氣已經先開好。想多打一下，可以直接線上加時，用信用卡或 Apple Pay 付差額。',
    after: () => { S.me = 'M1'; U.tab = 'up'; draw(); const o = S.orders.filter(o => o.mid === 'M1' && o.type === 'space' && o.status === 'paid' && !isPast(o)).sort((x, y) => at(x.date, x.a) - at(y.date, y.a))[0]; if (o) A.door(o.id, 1); }, spot: 'dialog .door' },
  { say: '前往課程活動', via: '.top nav a[href="#events"]', h: 'events', who: '會員', t: '課程與揪團', d: '依類型篩選課程、Open Play 和包場活動，看得到剩餘名額；額滿可以加入候補。', after: () => { S.me = 'M1'; U.kind = '全部'; draw(); }, spot: '.evs', hv: '.ev' },
  { say: '報名這堂課', via: () => $(`[data-a=reg][data-v="${tourEv()?.id}"]`), h: 'events', who: '會員', t: '一次多人報名', d: '可以一次幫朋友一起報名：選人數、填同行者姓名，金額自動乘上人數，名額依人數扣。', after: () => { S.me = 'M1'; draw(); const e = tourEv(); if (e) A.reg(e.id); },
    act: async () => { const p = $('[data-a=rn][data-v="1"]'); if (!p) return; curSay('報名 2 人'); await curClick(p); if (!tourOn(9)) return; A.rn('1'); const g = $('#rg'); if (g) { await curTo(g); if (tourOn(9)) g.value = '王小明'; } curSay(''); } },
  { say: '打開購物車', via: '.cartb', h: 'cart', who: '會員', t: '購物車一次結帳', d: '不同天、不同場地的時段和課程可以先放進購物車，最後一次付款、開一張發票；優惠碼依適用範圍自動計算。時段被別人訂走會先標出來，結帳不會失敗。', after: () => { S.me = 'M1'; S.cart = tourCart(); save(); draw(); }, spot: '.cartp', hv: '.clist li' },
  { say: '切換到店家後台', via: '.demo a[href="#admin"]', h: 'admin', who: '店家', t: '今日總覽', d: '今天的營收、預約、使用率和待處理事項。會員剛剛用轉帳訂的場地，出現在「待確認轉帳」。', spot: '.kpi', hv: '.tasks li' },
  { h: 'admin', who: '店家', t: '確認轉帳入帳', d: '對完末五碼按「確認入帳」，會員的預約就成立，會員中心同步更新。', spot: '.adm .cols',
    act: async () => { const id = TOUR.oid && ord(TOUR.oid)?.status === 'pending' ? TOUR.oid : S.orders.find(o => o.status === 'pending')?.id; const b = id && $(`[data-a=paid][data-v="${id}"]`); if (!b) return; curSay('確認入帳'); await curClick(b); if (tourOn(12)) A.paid(id); curSay(''); } },
  { say: '前往行事曆', via: '.side a[href="#admin-cal"]', h: 'admin-cal', who: '店家', t: '週行事曆', d: '場地預約、待確認轉帳、課程活動、關閉時段用顏色區分。點空白時段可以代客預約或關閉時段，也能一次建立 12 週季繳。', spot: '.cal', hv: '.cal .bk' },
  { say: '前往課程活動', via: '.side a[href="#admin-events"]', h: 'admin-events', who: '店家', t: '報名名單與候補', d: '每個活動的報名人數、同行者和候補名單一覽；有人取消時一鍵遞補。', after: () => { W.ev = 'E2'; draw(); }, spot: '.evadm details[open]', hv: '.evadm details[open] .tasks li' },
  { say: '管理標籤', via: '[data-a=tags]', h: 'admin-events', who: '店家', t: '類型與程度自己管理', d: '課程、Open Play、包場活動這些類型，以及程度標籤，名稱和顏色都能自己新增、改名，前台同步更新。', after: () => { W.ev = 'E2'; draw(); tagDlg('kind'); } },
  { say: '前往會員管理', via: '.side a[href="#admin-members"]', h: 'admin-members', who: '店家', t: '會員管理', d: '搜尋會員、看預約與消費紀錄、代客預約、停用；改了會員資料，相關訂單一起更新。', spot: '#mlist', hv: '#mlist tbody tr' },
  { say: '前往門禁與電控', via: '.side a[href="#admin-iot"]', h: 'admin-iot', who: '店家', t: '門禁與電控', d: '有預約才開門：進場碼只在預約時段有效。開始前自動開燈、開冷氣，結束後自動關閉；也能遠端開門、手動開關，每一次進場和開關都有紀錄。', spot: '.iotg', hv: '.iotg .irow' },
  { say: '前往報表', via: '.side a[href="#admin-reports"]', h: 'admin-reports', who: '店家', t: '營運報表', d: '近 28 天營收、場地與課程占比、各時段使用率，調整價格和排課都有依據。', spot: '.kpi', hv: '.kpi>div' },
  { say: '前往場地與價格', via: '.side a[href="#admin-settings"]', h: 'admin-settings', who: '店家', t: '價格與規則自己改', d: '平日、假日各時段的價格，取消時限、國定假日和前台公告都在這裡，儲存後前台立刻生效。', spot: '.adm .cols', hv: 'form[data-v=court] input[type=number]' },
  { say: '回到角色選擇', h: 'start', who: '導覽結束', t: '三種角色，同一份資料', d: '會員訂的場地、報名的課程，店家後台立刻看到；店家改的價格、課程和標籤，前台立刻更新。導覽結束後資料會還原，可以選任一角色自己操作。', spot: '.lr>div', last: true }
];
const tourOn = i => TOUR && TOUR.i === i;

/* 彈出視窗在最上層，游標和導覽框要跟著放進視窗裡才看得到 */
const layer = () => dlg.open ? dlg : document.body;
function curEl() { let c = $('#tour-cur'); if (!c) { c = document.createElement('div'); c.id = 'tour-cur'; c.innerHTML = '<span class="tc-say"></span><svg width="26" height="26" viewBox="0 0 24 24"><path d="M5 3l14 8.2-6.3 1.4L9.6 19z" fill="#2B3440" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>'; if (TOUR.cx == null) { TOUR.cx = innerWidth * .5; TOUR.cy = innerHeight * .55; } c.style.transform = `translate(${TOUR.cx}px,${TOUR.cy}px)`; c.classList.add('on'); }
  if (c.parentNode !== layer()) layer().appendChild(c); return c; }
async function curTo(el, ms) {
  if (!TOUR || !vis(el)) return false;
  let r = el.getBoundingClientRect();
  if (r.top < 60 || r.bottom > innerHeight - 40) { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); await sleep(450); if (!TOUR) return false; r = el.getBoundingClientRect(); }
  const x = r.left + Math.min(r.width / 2, 90), y = Math.max(12, Math.min(innerHeight - 12, r.top + r.height / 2)), c = curEl();
  const t = ms || Math.max(450, Math.min(1000, Math.hypot(x - TOUR.cx, y - TOUR.cy) * 1.2));
  c.style.transition = `transform ${t}ms cubic-bezier(.45,.05,.25,1)`; c.style.transform = `translate(${x}px,${y}px)`; c.classList.add('on'); TOUR.cx = x; TOUR.cy = y;
  await sleep(t + 60); return true;
}
async function curClick(el, ms) {
  if (!(await curTo(el, ms))) return false;
  const c = curEl(); c.classList.add('down'); const w = document.createElement('div'); w.className = 'tour-ripple'; w.style.left = TOUR.cx + 'px'; w.style.top = TOUR.cy + 'px'; layer().appendChild(w); setTimeout(() => w.remove(), 650);
  el.classList.add('tour-press'); await sleep(260); c.classList.remove('down'); el.classList.remove('tour-press'); await sleep(120); return true;
}
function curSay(t) { if (!TOUR) return; const c = curEl(), b = c.querySelector('.tc-say'); if (t) { b.textContent = t; c.classList.add('say'); c.classList.toggle('say-l', TOUR.cx > innerWidth - 240); } else c.classList.remove('say'); }
const unHover = () => document.querySelectorAll('.tour-hover').forEach(x => x.classList.remove('tour-hover'));
async function tourHover(i) {
  const st = TOUR_STEPS[i]; if (!st.hv) return;
  const root = TOUR.spotEl || document; let list = [...root.querySelectorAll(st.hv)].filter(vis).slice(0, 4);
  if (!list.length) list = [...document.querySelectorAll(st.hv)].filter(vis).slice(0, 4);
  for (const el of list) { if (!tourOn(i) || TOUR.hvStop) break; unHover(); if (!(await curTo(el, 650))) continue; if (!tourOn(i) || TOUR.hvStop) break; el.classList.add('tour-hover'); await sleep(850); }
  unHover();
}
function ringLoop() {
  let r = $('#tour-ring'); if (!TOUR) { r?.remove(); return; }
  if (!r) { r = document.createElement('div'); r.id = 'tour-ring'; document.body.appendChild(r); }
  const el = TOUR.spotEl;
  if (el && el.isConnected && !dlg.open) { const b = el.getBoundingClientRect(), g = innerWidth < 600 ? 12 : 24, L = Math.max(4, b.left - g), R = Math.min(innerWidth - 4, b.right + g), T = Math.max(4, b.top - g); r.style.cssText = `left:${L}px;top:${T}px;width:${R - L}px;height:${b.bottom + g - T}px`; r.classList.add('on'); } else r.classList.remove('on');
  requestAnimationFrame(ringLoop);
}
async function tourAdvance(to) {
  if (!TOUR || TOUR.busy) return; if (to > TOUR_STEPS.length - 1) return tourEnd();
  const st = TOUR_STEPS[to];
  if (to === TOUR.i + 1 && (st.via || st.say)) {
    TOUR.busy = true; TOUR.hvStop = true; unHover();
    const el = st.via && q1(st.via); if (st.say) curSay(st.say);
    if (!(el && vis(el) && (await curClick(el)))) await sleep(900);
    if (!TOUR) return; TOUR.busy = false;
  }
  tourGo(to);
}
async function tourPost(i) {
  if (!tourOn(i)) return; const st = TOUR_STEPS[i]; TOUR.busy = true;
  await sleep(650);
  if (tourOn(i)) { curSay(''); if (st.act) await st.act(); }
  if (tourOn(i)) { TOUR.busy = false; TOUR.el = 0; TOUR.hvStop = false; tourHover(i); }
}
function tourBox() {
  let el = $('#tour');
  if (!el) {
    el = document.createElement('div'); el.id = 'tour'; el.className = 'tour'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', '自動導覽');
    el.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b || !TOUR || (TOUR.busy && b.dataset.t !== 'end' && b.dataset.t !== 'play')) return; const k = b.dataset.t;
      if (k === 'prev') tourGo(TOUR.i - 1); else if (k === 'next') tourAdvance(TOUR.i + 1); else if (k === 'end') tourEnd(); else if (k === 'dot') tourGo(+b.dataset.i);
      else if (k === 'play') { TOUR.playing = !TOUR.playing; if (TOUR.playing && TOUR.i >= TOUR_STEPS.length - 1) return tourGo(0); tourPaint(); } });
    document.body.appendChild(el);
  }
  if (el.parentNode !== layer()) layer().appendChild(el);
  return el;
}
function tourPaint() {
  if (!TOUR) return; const st = TOUR_STEPS[TOUR.i], n = TOUR_STEPS.length, last = TOUR.i === n - 1;
  tourBox().innerHTML = `<div class="tour-h"><span class="tour-who">${st.who}</span><span class="tour-n">${TOUR.i + 1} / ${n}</span><button class="tour-x" data-t="end" aria-label="結束導覽">${ic('x', 16)}</button></div>
<h3>${st.t}</h3><p>${st.d}</p>
<div class="tour-dots">${TOUR_STEPS.map((_, i) => `<button data-t="dot" data-i="${i}" aria-label="第 ${i + 1} 步"><i style="width:${i < TOUR.i ? 100 : i === TOUR.i ? Math.min(100, TOUR.el / TOUR.dur * 100) : 0}%"></i></button>`).join('')}</div>
<div class="tour-c"><button data-t="prev"${TOUR.i ? '' : ' disabled'}>${ic('back', 16)}上一步</button><button data-t="play">${TOUR.playing ? `${ic('pause', 16)}暫停` : `${ic('play', 14)}${last ? '重新播放' : '播放'}`}</button>${last ? '<button data-t="end" class="tour-main">開始操作</button>' : `<button data-t="next" class="tour-main">下一步${ic('next', 16)}</button>`}</div>`;
}
function tourBar() { const i = $('#tour .tour-dots button:nth-child(' + (TOUR.i + 1) + ') i'); if (i) i.style.width = Math.min(100, TOUR.el / TOUR.dur * 100) + '%'; }
function tourSpot() {
  const st = TOUR_STEPS[TOUR.i]; TOUR.spotEl = st.spot ? q1(st.spot) : null; const el = TOUR.spotEl;
  if (el && TOUR.scroll) { TOUR.scroll = false; const r = el.getBoundingClientRect(); if (r.top < 60 || r.top > innerHeight * .45) scrollTo({ top: Math.max(0, scrollY + r.top - 90), behavior: 'smooth' }); }
}
function tourGo(i) {
  if (!TOUR) return; i = Math.max(0, Math.min(TOUR_STEPS.length - 1, i));
  const st = TOUR_STEPS[i]; Object.assign(TOUR, { i, el: 0, dur: st.ms || 6500, scroll: true, spotEl: null }); TOUR.busy = false;
  close(); curSay(''); W.ev = null; $('.adm')?.classList.remove('open');
  S.me = i >= 4 && i < 9 ? 'M1' : null; save();
  const run = () => { if (!tourOn(i)) return; if (st.after) st.after(); tourPaint(); tourSpot(); tourPost(i); };
  if (location.hash.slice(1) !== st.h) { location.hash = st.h; setTimeout(() => { if (tourOn(i)) { draw(); run(); } }, 60); } else { draw(); run(); }
  if (st.last) TOUR.playing = false;
  tourPaint();
}
function tourStart() {
  TOUR = { i: 0, el: 0, dur: 6500, playing: true, snap: JSON.stringify(S), scroll: true };
  seed(); Object.assign(U, { space: 'court', a: null, b: null, people: 4, kind: '全部', tab: 'up', from: null }); W.q = ''; W.st = '全部'; W.mq = ''; W.mst = '全部';
  document.body.classList.add('touring'); requestAnimationFrame(ringLoop);
  TOUR.tick = setInterval(() => { if (!TOUR || !TOUR.playing || TOUR.busy || document.hidden) return; TOUR.el += 100; if (TOUR.el >= TOUR.dur) { if (TOUR.i < TOUR_STEPS.length - 1) tourAdvance(TOUR.i + 1); else { TOUR.playing = false; tourPaint(); } } else tourBar(); }, 100);
  tourGo(0);
}
function tourEnd() {
  if (!TOUR) return; clearInterval(TOUR.tick);
  try { S = JSON.parse(TOUR.snap); } catch { seed(); }
  TOUR = null; S.me = null; save(); close(); unHover();
  document.body.classList.remove('touring'); ['tour', 'tour-cur', 'tour-ring'].forEach(x => $('#' + x)?.remove());
  Object.assign(U, { a: null, b: null, from: null, date: today() });
  if (location.hash !== '#start') location.hash = 'start'; else draw();
}
/* 使用者自己點畫面時暫停自動播放 */
document.addEventListener('click', e => { if (!e.isTrusted || !TOUR || !TOUR.playing || e.target.closest('#tour')) return; if (e.target.closest('#app,dialog')) { TOUR.playing = false; tourPaint(); } }, true);
document.addEventListener('keydown', e => { if (!TOUR) return; if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); tourEnd(); } else if (e.key === 'ArrowRight') tourAdvance(TOUR.i + 1); else if (e.key === 'ArrowLeft') tourGo(TOUR.i - 1); }, true);
