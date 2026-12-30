/* 路由、操作與表單 */
'use strict';
const dlg=$('#dlg');
const open=h=>{dlg.innerHTML=h;if(!dlg.open)dlg.showModal();dlg.scrollTop=0;if(dlg.querySelector('#pt'))payRefresh()};
const close=()=>dlg.open&&dlg.close();
let tt;const toast=t=>{const e=$('#toast');e.textContent=t;e.className='on';clearTimeout(tt);tt=setTimeout(()=>e.className='',2800);if(dlg.open){dlg.querySelector('.dt')?.remove();const s=document.createElement('p');s.className='dt';s.textContent=t;dlg.prepend(s)}};
const route=()=>{const r=location.hash.slice(1)||'start';return V[r]?r:'start'};
const isA=()=>route().startsWith('admin');
let last;
function draw(){const r=route(),a=isA(),y=scrollY,keep={};document.querySelectorAll('#app .scroll').forEach((e,i)=>keep[i]=e.scrollLeft);
  $('#app').innerHTML=`<div class="demo"><span>${TOUR?'自動導覽中・資料為範例':'提案示意・宇桐科技製作・資料為範例'}</span><div>${r==='start'?'':`<a href="#${a?'home':'admin'}">${a?'看前台':'看店家後台'}</a><a href="#start">${ic('swap',15)}切換身分</a>`}<button data-a="reset">${ic('redo',15)}重置</button></div></div>`+V[r]();
  if(last===r){scrollTo(0,y);document.querySelectorAll('#app .scroll').forEach((e,i)=>e.scrollLeft=keep[i]||0)}else scrollTo(0,0);last=r;
  document.querySelectorAll('.stack td').forEach(c=>c.dataset.l=c.closest('table').rows[0].cells[c.cellIndex].textContent);
  document.body.classList.toggle('isadm',a)}
const done2=(t)=>{save();draw();if(t)toast(t)};
let after=null;
const need=f=>{if(me()?.off)return open(`${dlgHead('目前無法線上預約')}<p>你的會員已停用，請聯絡官方 LINE @pickpick。</p>`);const m=me();if(m&&m.line?.friend)return f();if(m)return open(`${dlgHead('先加入官方 LINE')}<p>預約前需要加入 PickPick 官方 LINE 好友，預約成功、開打前提醒和進場碼都會傳到 LINE。</p><div class="act"><button class="btn big lineb" data-a="addfriend">${ic('chat',20)}${m.line?'加入官方 LINE 好友':'綁定 LINE 並加入好友'}</button></div><p class="demo-note">示範畫面：正式版會開啟 LINE 的加好友頁面。</p>`),after=f;after=()=>need(f);open(dlgHead('先加入官方 LINE')+loginForm(true))};let GF=null;
const logged=()=>{save();draw();if(after){const f=after;after=null;f()}else close()};
const ask=(t,body,act,v,btn)=>open(`${dlgHead(t)}<p>${body}</p><div class="act"><button class="btn" data-a="${act}" data-v="${v}">${btn}</button><button class="btn ghost" data-a="close">先不要</button></div>`);
function moveDlg(o,d){d=d||(o.date>today()?o.date:today());const n=o.b-o.a,hs=HOURS.filter(h=>HOURS.includes(h+n-1)&&at(d,h)>Date.now()&&free(o.space,d,h,h+n,o.id)&&!(d===o.date&&h===o.a));
  open(`${dlgHead('改期')}<p>${esc(what(o))}，原訂 ${fd(o.date)} ${span(o.a,o.b)}</p><label class="far">新日期 <input type="date" id="mvd" data-c="mvd" data-v="${o.id}" min="${today()}" max="${addD(today(),S.set.ahead)}" value="${d}"></label><h4>${fd(d)} 可改的 ${n} 小時時段</h4><div class="slots">${hs.map(h=>{const df=quote(o.space,d,h,h+n,o.people).amount-o.amount;return `<button class="slot" data-a="moved" data-v="${o.id}|${d}|${h}"><b>${hh(h)}</b><small>${df?(df>0?'補 ':'退 ')+money(Math.abs(df)):'無差額'}</small></button>`}).join('')||'<p class="empty">這天沒有足夠的連續時段，換一天試試。</p>'}</div>`)}
const cancelIt=(o,why,full)=>{const paid=o.status==='paid',r=full?{pct:100,amt:o.amount}:rfOf(o);ptCancel(o,paid?r.pct:100);o.status='cancelled';if(paid){Object.assign(o,{rfPct:r.pct,rfAmt:r.amt});if(r.amt)o.refund='待退款';else{o.refund='不退款'}}close();done2(why||(paid?(r.amt?`已取消，退款 ${money(r.amt)} 等待店家處理`:'已取消，依退費規則不退款'):'已取消預約'))};

let lineFriend=true;
const A={
  line(){const ex=S.members.find(x=>x.line?.uid==='demo');if(!me()&&ex){S.me=ex.id;toast('已用 LINE 登入');return logged()}open(`${dlgHead('LINE 授權')}<div class="lauth"><p class="demo-note">示範畫面：正式版會跳到 LINE 的授權頁，在 LINE 裡打開則會自動略過這一步。</p><div class="lapp"><img src="logo.png" alt=""><div><b>PickPick 預約系統</b><small>想取得你的 LINE 資料</small></div></div><ul class="lperm"><li>顯示名稱與大頭貼</li><li>LINE 使用者 ID（用來辨識你的會員帳號）</li></ul><label class="chk"><input type="checkbox" id="lf" checked><span>加入 PickPick 官方帳號好友，接收預約成功、開打前提醒等通知</span></label><div class="act"><button class="btn big lineb" data-a="lineok">同意並登入</button></div><p class="mut">${ex?`這個 LINE 帳號已經綁定會員「${esc(ex.name)}」，會直接登入。`:'第一次用 LINE 登入，下一步會請你補填手機。'}</p></div>`)},
  lineok(){lineFriend=!!$('#lf')?.checked;const ex=S.members.find(x=>x.line?.uid==='demo'),cur=me();
    if(ex){ex.line.friend=lineFriend;S.me=ex.id;toast('已用 LINE 登入');return logged()}
    if(cur){cur.line={uid:'demo',name:cur.name,friend:lineFriend};save();draw();close();return toast('已綁定 LINE')}
    open(`${dlgHead('補填手機')}<p>嗨，<b>陳怡安</b>（LINE 名稱）！LINE 不提供手機號碼，第一次登入請補填，之後用 LINE 登入就不用再填。</p><form class="form" data-f="lineph"><label>姓名<input name="name" id="ln" required maxlength="20" value="陳怡安"></label><label>手機<input name="phone" id="lp" required inputmode="tel" placeholder="0900-000-000"></label><p class="mut">手機如果已經是會員，會自動綁定原本的會員資料。</p><button class="btn big">完成登入</button></form>`)},
  tour(){tourStart()},
  role(v){const[r,m]=v.split('|');S.me=m||null;save();location.hash=r},
  menu(){$('.adm').classList.toggle('open')},
  reset(){seed();Object.assign(U,{a:null,b:null,space:'court',date:today(),from:null,tab:'up'});close();done2('Demo 資料已重置')},
  close,
  space(v){U.space=v;U.a=U.b=null;U.people=v==='machine'?1:4;draw()},
  date(v){U.date=v;U.a=U.b=null;U.from=addD(today(),Math.floor(Math.round((toD(v)-toD(today()))/864e5)/7)*7);draw()},
  wk(v){const f=addD(U.from||today(),+v);U.from=f<today()?today():f;draw()},
  month:monthDlg,pick(v){close();A.date(v)},
  slot(v){const h=+v,c=inCart(U.space,U.date),clr=(a,b)=>{for(let x=a;x<b;x++)if(c[x])return false;return true};if(U.a!=null&&h===U.a&&U.b===U.a+1)U.a=U.b=null;else if(U.a!=null&&h>=U.b&&free(U.space,U.date,U.a,h+1)&&clr(U.a,h+1))U.b=h+1;else{U.a=h;U.b=h+1}draw()},
  clear(){U.a=U.b=null;draw()},
  ppl(v){U.people=Math.min(sp(U.space).max,Math.max(1,U.people+ +v));draw()},
  kind(v){U.kind=v;draw()},tab(v){U.tab=v;draw()},
  price(){const s=sp(U.space);open(`${dlgHead(s.name+'價目')}<table><thead><tr><th>時段</th><th>平日</th><th>假日</th></tr></thead><tbody>${s.wd.map((b,i)=>`<tr><td>${span(b[0],b[1])}</td><td>${money(b[2])}</td><td>${money(s.we[i][2])}</td></tr>`).join('')}</tbody></table><p class="mut">每小時價格，02:00–06:00 不營業。</p><h3 class="ph3">計費與使用規則</h3><ul class="prule">${[
 ['假日價','週六、週日與國定假日'+(S.set.holidays.length?`（${S.set.holidays.map(md).join('、')}）`:'')+'都用假日價計算。'],
 ...(s.id==='court'?[['人數上限','租 2 小時含 8 人、3 小時以上含 12 人，超過每人加收 $150。'],['固定時段','每週固定時段可申請季繳（連續 9 或 12 週），單價同上，請洽官方 LINE @pickpick。']]:[['人數上限','發球機區每次最多 2 人。']]),
 ['取消與退費',`${tierText()}。可以在會員中心線上取消，退款金額會自動計算。`],['改期',`使用前 ${S.set.cancelH} 小時以前可以線上改期。`],
 ['逾時','結束後 10 分鐘內離場，超過視同續租 1 小時。']].map(([t,d])=>`<li><b>${t}</b><span>${d}</span></li>`).join('')}</ul>`)},
  checkout(){need(()=>{const q=quote(U.space,U.date,U.a,U.b,U.people);open(payForm('pay','',q.amount,`<p class="when">${sp(U.space).name}，${U.people} 人<b>${fd(U.date)} ${span(U.a,U.b)}</b>${who()}</p>`))})},
  reg(v){need(()=>{const e=ev(v);if(S.me&&regs(e).some(o=>o.mid===S.me)){close();return toast('你已經報名這個活動')}const l=left(e);open(payForm('reg',v,e.price,`<p class="when">${esc(e.title)}<b>${sess(e)} ${span(e.sessions[0].a,e.sessions[0].b)}</b>${who()}</p>`,`<div class="row"><span><b>報名人數</b><small class="mut" style="display:block">含你自己，剩 ${l} 個名額・每人 ${money(e.price)}</small></span><span class="step"><button type="button" data-a="rn" data-v="-1" aria-label="減少人數">−</button><b id="rnv">1</b><button type="button" data-a="rn" data-v="1" aria-label="增加人數">＋</button></span></div><input type="hidden" name="n" id="rn" value="1" data-max="${l}" data-price="${e.price}"><label id="gwrap" hidden>同行者姓名（選填，一行一位）<textarea name="guests" id="rg" rows="2" maxlength="200" placeholder="例如：王小明"></textarea></label>`,false,'event'))})},
  addcart(){if(U.a==null)return;if(cart().length>=CART_MAX)return toast(`購物車最多放 ${CART_MAX} 項，請先結帳`);if(!free(U.space,U.date,U.a,U.b))return toast('這個時段剛被訂走了，請重新選擇');cart().push({k:'space',space:U.space,date:U.date,a:U.a,b:U.b,people:U.people});U.a=U.b=null;done2('已加入購物車，可以再選其他日期或場地')},
  evcart(v){const e=ev(v);if(cart().some(i=>i.k==='event'&&i.event===v))return location.hash='cart';if(S.me&&regs(e).some(o=>o.mid===S.me))return toast('你已經報名這個活動');if(cart().length>=CART_MAX)return toast(`購物車最多放 ${CART_MAX} 項，請先結帳`);cart().push({k:'event',event:v,n:1});done2('已加入購物車，人數可以在購物車調整')},
  cn(v){const[k,d]=v.split('|').map(Number),i=cart()[k];if(!i)return;const x=cLine(i),n=Math.min(x.max,Math.max(1,x.n+d));if(i.k==='space')i.people=n;else i.n=n;save();draw()},
  cdel(v){cart().splice(+v,1);done2('已從購物車移除')},
  cgo(){need(()=>{const L=cart().map(cLine);if(L.some(x=>x.bad)){close();draw();return toast('購物車裡有無法預約的項目，請先移除')}open(payForm('cart','',cartAmt(),`<ul class="cpay">${cart().map((i,k)=>`<li><span>${L[k].t}<small>${L[k].w}・${L[k].n} 人</small></span><b>${money(L[k].amount)}</b></li>`).join('')}</ul><p class="when">${who()}</p>`,'',false,'cart'))})},
  rn(v){const i=$('#rn'),n=Math.min(+i.dataset.max,Math.max(1,+i.value+ +v));if(+i.value+ +v>+i.dataset.max)toast(`只剩 ${i.dataset.max} 個名額`);i.value=n;$('#rnv').textContent=n;$('#gwrap').hidden=n<2;$('#paybtn').closest('form').dataset.base=n*i.dataset.price;payRefresh()},
  cpn(){payRefresh(true)},
  ptall(){const i=$('#pt');if(!i)return;i.value=i.max||0;payRefresh()},
  ptadj(v){const m=mem(v);open(`${dlgHead('調整點數：'+esc(m.name))}<p>目前 ${ptOf(v).bal} 點。補點填正數，扣點填負數。</p><form class="form" data-f="ptadj" data-v="${v}"><label>點數<input name="n" id="pan" type="number" step="1" required placeholder="例如 50 或 -20"></label><label>原因<input name="note" id="pare" maxlength="40" required placeholder="例如：活動贈點、客訴補償"></label><p class="err" role="alert"></p><button class="btn big">確認調整</button></form>`)},
  addfriend(){const m=me();if(!m)return;m.line={...(m.line||{uid:'U'+m.id,name:m.name}),friend:true};save();close();toast('已加入官方 LINE 好友');const f=after;after=null;if(f)f();else draw()},
  guest(){const f=GF;after=null;GF=null;if(f)f()},
  cpnew(v){cpDlg(v)},
  wait(v){need(()=>{close();if(S.wait.some(x=>x.e===v&&x.mid===S.me)||regs(ev(v)).some(o=>o.mid===S.me))return toast('你已經在名單裡了');S.wait.push({e:v,mid:S.me,t:Date.now()});done2('已加入候補')})},
  unwait(v){S.wait=S.wait.filter(x=>!(x.e===v&&x.mid===S.me));done2('已取消候補')},
  login(){S.me='M1';logged()},logout(){S.me=null;done2('已登出')},
  last5(v){open(`${dlgHead('回報轉帳')}<form class="form" data-f="last5" data-v="${v}"><label>匯款帳號末五碼<input id="l5" name="n" required inputmode="numeric" pattern="[0-9]{5}" maxlength="5" title="請輸入 5 位數字"></label><button class="btn big">送出</button></form>`)},
  again(v){const o=ord(v);Object.assign(U,{space:o.space,date:addD(today(),1),from:null,a:null,b:null,people:o.people});location.hash='book'},
  door(v,pv){const o=ord(v),on=doorOpen(o)||!!pv,f=new Date(doorFrom(o));open(`${dlgHead('進場碼')}<div class="door"><p class="when">${sp(o.space).name}<b>${fd(o.date)} ${span(o.a,o.b)}</b>${esc(o.name)}</p><div class="qrw ${on?'':'wait'}">${qrSvg(o.id+pinOf(o))}${on?'':`<span>${p2(f.getHours())}:${p2(f.getMinutes())} 起生效</span>`}</div><p class="pin">PIN <b>${on?pinOf(o).replace(/^(\d{3})/,'$1 '):'••• •••'}</b></p><p class="mut">${on?`到大門門禁機掃 QR 碼，或在鍵盤輸入 PIN。燈光和冷氣已自動開啟，結束後 ${S.set.iot.post} 分鐘自動關閉。`:`開始前 ${S.set.iot.pre} 分鐘生效，到時候也會用 LINE 傳給你。QR 碼和 PIN 只在預約時段內有效。`}</p>${on?'':`<button class="btn ghost" data-a="doorpv" data-v="${o.id}">Demo：預覽生效後的畫面</button>`}</div>`)},
  doorpv(v){A.door(v,1)},
  ext(v){const o=ord(v),ks=[1,2].filter(k=>o.b+k<=24&&free(o.space,o.date,o.b,o.b+k,o.id));if(!ks.length)return ask('無法加時','後面的時段已經有人預約，或已到營業結束時間。','close','','知道了');const add=k=>Math.max(0,quote(o.space,o.date,o.a,o.b+k,o.people).amount-(o.cpn?.off||0))-o.amount;open(payForm('ext',o.id,add(ks[0]),`<p class="when">${sp(o.space).name}，${o.people} 人<b>${fd(o.date)} ${span(o.a,o.b)}</b>接在原本的時段後面，進場碼和燈光冷氣時間會一起延長</p>`,`<fieldset><legend>加多久</legend>${ks.map((k,i)=>`<label class="rad"><input type="radio" name="k" value="${k}" data-add="${add(k)}" ${i?'':'checked'}><span><b>加 ${k} 小時，到 ${hh(o.b+k)}</b><small>${money(add(k))}</small></span></label>`).join('')}</fieldset>`,true))},
  iot(v){const[s,k,x]=v.split('|');S.iot[s]=S.iot[s]||{};S.iot[s][k]=x==='auto'?null:x==='on';const n=k==='light'?'燈光':'冷氣';S.iotLog.push({t:Date.now(),s:sp(s).short,x:x==='auto'?`${n}改回自動`:`店長手動${x==='on'?'開啟':'關閉'}${n}`});done2(`${sp(s).short}${n}：${x==='auto'?'依預約自動開關':x==='on'?'已開啟':'已關閉'}`)},
  unlock(v){S.iotLog.push({t:Date.now(),s:sp(v).short,x:'店長遠端開門'});done2('已遠端開門，5 秒後自動上鎖')},
  move(v){const o=ord(v);if(!isA()&&!canCancel(o))return ask('無法線上改期',`距離使用時間不到 ${S.set.cancelH} 小時，請聯絡官方 LINE @pickpick。`,'close','','知道了');moveDlg(o)},
  moved(v){const[i,d,h]=v.split('|'),o=ord(i),n=o.b-o.a;if(!free(o.space,d,+h,+h+n,i))return toast('這個時段剛被訂走了');const q=quote(o.space,d,+h,+h+n,o.people);if(o.cpn)q.amount=Math.max(0,q.amount-o.cpn.off);const df=q.amount-o.amount;Object.assign(o,q,{date:d,a:+h,b:+h+n,diff:(o.diff||0)+(o.status==='paid'?df:0)});if(o.status==='paid')invDiff(o,df);close();done2(`已改到 ${fd(d)} ${hh(+h)}`+(o.status==='paid'&&df?(df>0?'，已開立補差額發票':'，已開立折讓'):''))},
  cancel(v){const o=ord(v),r=rfOf(o);ask('取消這筆預約？',`${esc(what(o))}，${fd(o.date)} ${span(o.a,o.b)}。</p><p class="rfbox">${o.status==='paid'?`現在取消可${r.pct>=100?'全額退款':r.pct?`退 ${r.pct}%`:'退款 0 元'}：<b>${money(r.amt)}</b>${r.pct&&r.pct<100?`（不退的 ${money(o.amount-r.amt)} 為取消手續費）`:''}`:'尚未付款，取消後不需付費。'}<small>退費規則：${tierText()}</small>`,'cancelok',v,'確定取消')},
  cancelok(v){const o=ord(v);if(o&&!isPast(o))cancelIt(o)},
  /* 後台 */
  paid(v){const o=ord(v),os=o.grp?S.orders.filter(y=>y.grp===o.grp&&y.status==='pending'):[o],no=invNo();os.forEach(y=>{y.status='paid';issueInv(y,null,no);ptEarn(y)});close();done2(`${o.name} 的轉帳已確認${os.length>1?`（同一次結帳 ${os.length} 筆）`:''}，已開立發票`)},
  refunded(v){const o=ord(v),a=o.rfAmt??o.amount;o.refund='已退款';invRefund(o,a);close();const l=o.invs?.at(-1);done2(`已標記退款 ${money(a)}，發票已`+(l?.k==='void'?'作廢':`折讓 ${money(a)}`))},
  od:odDlg,new:newDlg,
  acancel(v){const o=ord(v),r=rfOf(o);if(o.status!=='paid')return ask('取消這筆訂單？',`${esc(o.name)}，${esc(what(o))}，${fd(o.date)}。尚未付款。`,'acok',v,'確定取消');open(`${dlgHead('取消這筆訂單？')}<p>${esc(o.name)}，${esc(what(o))}，${fd(o.date)} ${span(o.a,o.b)}，已付 ${money(o.amount)}。</p><p class="rfbox">${r.pct?`依退費規則現在可${pctT(r.pct)}：<b>${money(r.amt)}</b>`:'依退費規則，現在取消<b>不退款</b>'}<small>${tierText()}</small></p><div class="act"><button class="btn" data-a="acok" data-v="${v}">${r.amt?`依規則退 ${money(r.amt)}`:'依規則不退款'}</button><button class="btn ghost" data-a="acfull" data-v="${v}">全額退款</button></div><p class="mut">遇到天候、設備等店家因素，可以選全額退款。</p>`)},
  acfull(v){cancelIt(ord(v),'已取消，全額退款列入待退款',true)},
  acok(v){const o=ord(v);cancelIt(o,o.status==='paid'?'':'訂單已取消')},
  wsp(v){W.space=v;draw()},week(v){W.week=+v?addD(W.week,+v):monday(today());draw()},ost(v){W.st=v;draw()},
  block(v){const[s,d,h]=(v||`${W.space}|${today()}|9`).split('|');open(`${dlgHead('關閉時段')}<form class="form" data-f="block">${slotFields(s,d,+h,+h+1)}<label>原因<input name="why" id="bw" required maxlength="20" value="場地保養"></label><p class="err" role="alert"></p><button class="btn big">關閉這段時間</button></form>`)},
  unblock(v){const b=S.blocks.find(x=>x.id===v);ask('重新開放？',`${sp(b.space).name}，${fd(b.date)} ${span(b.a,b.b)}，${esc(b.why)}`,'unblockok',v,'重新開放')},
  unblockok(v){S.blocks=S.blocks.filter(b=>b.id!==v);close();done2('時段已重新開放')},
  evgo(v){W.ev=v;if(route()==='admin-events')draw();else location.hash='admin-events'},
  evedit:evDlg,tags:tagDlg,
  kdel(v){const k=tl()[v],n=tn(k.name),t=TG[W.tg].t;if(!n){tl().splice(v,1);return kset(`已刪除「${k.name}」`)}open(`${dlgHead('刪除「'+esc(k.name)+'」')}<p>有 ${n} 個活動使用這個${t}，刪除前要先換成別的${t}。</p><form class="form" data-f="kmove" data-v="${v}"><label>改成<select name="to" id="kto">${tl().filter(x=>x!==k).map(x=>`<option>${esc(x.name)}</option>`).join('')}</select></label><div class="act"><button class="btn">更換並刪除</button><button type="button" class="btn ghost" data-a="tags">返回</button></div></form>`)},
  evcancel(v){const e=ev(v);ask('取消這個活動？',`${esc(e.title)} 有 ${seats(e)} 人報名，已付款的會列入待退款，場地時段會釋出。`,'evcok',v,'確定取消')},
  evcok(v){const e=ev(v);regs(e).forEach(o=>{ptCancel(o,100);if(o.status==='paid')Object.assign(o,{refund:'待退款',rfPct:100,rfAmt:o.amount});o.status='cancelled'});e.status='cancelled';S.wait=S.wait.filter(x=>x.e!==v);close();done2('活動已取消')},
  promote(v){const[e,m]=v.split('|'),x=ev(e),b=mem(m),s=x.sessions[0];if(!left(x))return;W.ev=e;S.wait=S.wait.filter(q=>!(q.e===e&&q.mid===m));S.orders.push({id:'PP'+(++S.seq),type:'event',event:e,space:x.space,date:s.date,a:s.a,b:s.b,people:1,base:x.price,extra:0,amount:x.price,pay:'轉帳',status:'pending',last5:'',mid:m,name:b.name,phone:b.phone,made:Date.now()});done2(`${b.name} 已遞補，等待付款`)},
  mst(v){W.mst=v;draw()},mview:mviewDlg,medit:meditDlg,
  moff(v){const m=mem(v);if(m.off){m.off=false;save();draw();mviewDlg(v);return toast(`${m.name} 已恢復使用`)}const n=S.orders.filter(o=>o.mid===v&&o.status!=='cancelled'&&!isPast(o)).length;ask(`停用 ${esc(m.name)}？`,`停用後不能線上預約、報名或候補，歷史紀錄會保留，隨時可以恢復。${n?`已成立的 ${n} 筆預約不會自動取消。`:''}`,'moffok',v,'確定停用')},
  moffok(v){const m=mem(v);m.off=true;save();draw();mviewDlg(v);toast(`${m.name} 已停用`)}
};
const monday=d=>addD(d,-((dow(d)+6)%7));
const err=(f,t)=>{$('.err',f).textContent=t};
const F={
  lineph(d){if(tel(d.phone).length<9)return toast('請輸入完整的手機號碼');let x=S.members.find(y=>tel(y.phone)===tel(d.phone));const bound=!!x;if(!x){x={id:'M'+(S.members.length+1),name:d.name.trim(),phone:d.phone.trim(),email:'',level:'2.0',note:'',joined:today()};S.members.push(x);if(ptSet().on)ptAdd(x.id,ptSet().signup,'新會員禮')}x.line={uid:'demo',name:'陳怡安',friend:lineFriend};S.me=x.id;toast(bound?`已綁定原本的會員「${x.name}」`:'已用 LINE 建立會員');logged()},
  kadd(d){const n=d.name.trim(),b=kbad(n,-1);if(b)return toast(b);tl().push({name:n,color:d.color});kset(`已新增「${n}」`)},
  kmove(d,v){const k=tl()[v],f=W.tg;S.events.forEach(e=>{if(e[f]===k.name)e[f]=d.to});tl().splice(v,1);kset(`已刪除「${k.name}」，活動改為「${d.to}」`)},
  pay(d,v,f){const G=guestOf(d,f);if(G===false)return;if(!free(U.space,U.date,U.a,U.b)||at(U.date,U.a)<=Date.now()){close();return toast('這個時段剛被訂走了，請重新選擇')}const o=newOrder({type:'space',space:U.space,date:U.date,a:U.a,b:U.b,people:U.people,...withPt(withCpn(quote(U.space,U.date,U.a,U.b,U.people),d,'space',cpKey(d)),d),pay:d.pay,inv:d.inv,status:d.pay==='轉帳'?'pending':'paid',...G});if(me())Object.assign(me(),{pay:d.pay,inv:d.inv});U.a=U.b=null;U.tab='up';save();draw();done(o)},
  reg(d,v,f){const G=guestOf(d,f);if(G===false)return;const e=ev(v),s=e.sessions[0],n=Math.max(1,+d.n||1),g=(d.guests||'').split(/[\n,，、]+/).map(x=>x.trim()).filter(Boolean).slice(0,n-1);if(left(e)<n){close();return toast(left(e)?`名額只剩 ${left(e)} 個，請減少人數`:'名額剛好滿了，可以改為候補')}const o=newOrder({type:'event',event:v,space:e.space,date:s.date,a:s.a,b:s.b,people:n,guests:g,...withPt(withCpn({base:e.price,amount:e.price*n},d,'event',cpKey(d)),d),pay:d.pay,inv:d.inv,status:d.pay==='轉帳'?'pending':'paid',...G});if(me())Object.assign(me(),{pay:d.pay,inv:d.inv});U.tab='up';save();draw();done(o)},
  join(d){if(tel(d.phone).length<9)return toast('請輸入完整的手機號碼');if(dupTel(d.phone))return toast('這支手機已經是會員，請直接登入');const id='M'+(S.members.length+1);S.members.push({id,name:d.name.trim(),phone:d.phone.trim(),email:d.email,level:'2.0',note:'',joined:today()});S.me=id;logged()},
  profile(d){if(tel(d.phone).length<9)return toast('請輸入完整的手機號碼');if(dupTel(d.phone,S.me))return toast('這支手機已經是其他會員');Object.assign(me(),d);syncM(me());done2('已儲存')},
  last5(d,v){const o=ord(v);(o.grp?S.orders.filter(y=>y.grp===o.grp&&y.status==='pending'):[o]).forEach(y=>y.last5=d.n);close();done2('已通知店家')},
  cart(d,v,f){const L=cart().map(cLine);if(L.some(x=>x.bad)){close();draw();return toast('購物車裡有項目剛被訂走，請重新確認')}const r=cpCheck(d.cpn,'cart',cartAmt(),S.me),g='CK'+(++S.seq),no=d.pay==='轉帳'?null:invNo(),st=d.pay==='轉帳'?'pending':'paid';
    const el=L.map(x=>r.c&&(r.c.scope==='all'||r.c.scope===x.scope)?x.amount:0),es=el.reduce((a,b)=>a+b,0);let left=r.c?r.off:0;const last=el.map((x,k)=>x?k:-1).filter(k=>k>=0).at(-1);
    const offs=L.map((x,k)=>{let off=0;if(el[k]){off=k===last?left:Math.round(r.off*el[k]/es);left-=off}return off}),net=L.map((x,k)=>x.amount-offs[k]),pv=ptSet().val,pn=Math.max(0,Math.min(Math.floor(+d.pt||0),ptMax(S.me,net.reduce((a,b)=>a+b,0),!!r.c))),pa=ptSplit(net,pn,pv);
    const os=cart().map((i,k)=>{const x=L[k],off=offs[k],pu=pa[k];const q={base:x.base,extra:x.extra,amount:net[k]-pu*pv,...(off?{cpn:{code:r.c.code,off}}:{}),...(pu?{ptUse:pu,ptOff:pu*pv}:{})};const e=i.k==='event'&&ev(i.event),s=e&&e.sessions[0];
      return newOrder(i.k==='space'?{type:'space',space:i.space,date:i.date,a:i.a,b:i.b,people:i.people,...q,pay:d.pay,inv:d.inv,status:st,grp:g}:{type:'event',event:i.event,space:e.space,date:s.date,a:s.a,b:s.b,people:i.n,guests:[],...q,pay:d.pay,inv:d.inv,status:st,grp:g},no)});
    if(me())Object.assign(me(),{pay:d.pay,inv:d.inv});S.cart=[];U.tab='up';save();draw();doneCart(os,g)},
  anew(d,v,f){const a=+d.a,b=+d.b,n=+d.people,w=+d.weeks;if(b<=a)return err(f,'結束時間要晚於開始時間。');if(d.space==='machine'&&n>2)return err(f,'發球機區最多 2 人。');const ds=Array.from({length:w},(_,i)=>addD(d.date,7*i)),bad=ds.filter(x=>!free(d.space,x,a,b));if(bad.length)return err(f,`這些日期的時段已有安排或不在營業時間：${bad.map(md).join('、')}`);const m=mem(d.mid);ds.forEach(x=>S.orders.push({id:'PP'+(++S.seq),type:'space',space:d.space,date:x,a,b,people:n,...quote(d.space,x,a,b,n),pay:d.pay,status:d.pay==='轉帳'?'pending':'paid',last5:'',mid:m.id,name:m.name,phone:m.phone,made:Date.now()}));S.orders.slice(-w).forEach(o=>{if(o.status==='paid'){issueInv(o);ptEarn(o)}});close();done2(w>1?`已建立 ${w} 週預約`:'預約已建立')},
  block(d,v,f){const a=+d.a,b=+d.b;if(b<=a)return err(f,'結束時間要晚於開始時間。');const m=busy(d.space,d.date);for(let h=a;h<b;h++)if(m[h])return err(f,`${hh(h)} 已有「${label(m[h])}」，請先改期或取消。`);S.blocks.push({id:'B'+(++S.seq),space:d.space,date:d.date,a,b,why:d.why});close();done2('時段已關閉')},
  event(d,v,f){const o={title:d.title.trim(),kind:d.kind,level:d.level,coach:d.coach.trim(),cap:+d.cap,price:+d.price,desc:d.desc};if(v){const e=ev(v);if(o.cap<seats(e))return err(f,`已有 ${seats(e)} 人報名，名額不能更少。`);Object.assign(e,o);W.ev=v}else{const a=+d.a,b=+d.b;if(b<=a)return err(f,'結束時間要晚於開始時間。');const ss=Array.from({length:+d.n},(_,i)=>({date:addD(d.date,7*i),a,b})),bad=ss.filter(s=>!free('court',s.date,a,b));if(bad.length)return err(f,`球場在這些日期已有安排：${bad.map(s=>md(s.date)).join('、')}`);const id='E'+(++S.seq);S.events.push({id,space:'court',status:'open',...o,sessions:ss});W.ev=id}close();done2('課程活動已儲存，前台同步更新')},
  ext(d,v){const o=ord(v),k=+d.k;if(!free(o.space,o.date,o.b,o.b+k,o.id)){close();return toast('後面的時段剛被訂走了')}const q=quote(o.space,o.date,o.a,o.b+k,o.people);q.amount=Math.max(0,q.amount-(o.cpn?.off||0));const add=q.amount-o.amount;Object.assign(o,{b:o.b+k,base:q.base,extra:q.extra,amount:q.amount,ext:(o.ext||0)+k,extAmt:(o.extAmt||0)+add,extPay:d.pay});o.invs=o.invs||[];o.invs.push({k:'ext',no:invNo(),amt:add,t:Date.now()});if(ptSet().on)ptAdd(o.mid,Math.floor(add/ptSet().earn),'加時得點',o.id);if(me())me().pay=d.pay;close();done2(`已加時到 ${hh(o.b)}，進場碼和燈光冷氣時間已一起延長`)},
  iotset(d){const p=S.set.iot,c=(x,a,b,v)=>Math.min(b,Math.max(a,Number.isFinite(+x)?Math.round(+x):v));Object.assign(p,{pre:c(d.pre,0,60,10),post:c(d.post,0,60,10),temp:c(d.temp,20,30,26)});done2('自動規則已更新')},
  coupon(d,v,f){const code=(d.code||'').trim().toUpperCase(),val=Math.round(+d.val);if(!/^[A-Z0-9]{3,20}$/.test(code))return err(f,'代碼請用 3–20 個英文字母或數字。');if(S.coupons.some(c=>c.code===code&&c.code!==v))return err(f,'這個代碼已經存在。');if(d.kind==='pct'?!(val>=1&&val<=90):!(val>=1))return err(f,d.kind==='pct'?'折扣請輸入 1–90 之間的數字。':'請輸入折抵金額。');
    const x={code,kind:d.kind,val,scope:d.scope,min:Math.max(0,Math.round(+d.min||0)),until:d.until||addD(today(),30),limit:Math.max(0,Math.round(+d.limit||0)),once:!!d.once,on:!!d.on,note:(d.note||'').trim()};const c=v&&S.coupons.find(c=>c.code===v);if(c){if(c.code!==code)S.orders.forEach(o=>{if(o.cpn?.code===v)o.cpn.code=code});Object.assign(c,x)}else S.coupons.unshift({...x,seed:0});close();done2(c?'優惠碼已更新':'優惠碼已新增，前台馬上可以使用')},
  find(d,v,f){const t=tel(d.tel||''),id=(d.id||'').trim().toUpperCase(),o=S.orders.find(x=>x.id===id&&tel(x.phone)===t);if(!o){U.find=null;return err(f,'找不到這筆預約，請確認手機和訂單編號。')}U.find={id,tel:t,raw:d.tel};draw();setTimeout(()=>$('.found')?.scrollIntoView({behavior:'smooth',block:'start'}),50)},
  price(d,v){const s=sp(v);s.open=!!d.open;for(const k of['wd','we'])s[k].forEach((b,i)=>b[2]=+d[k+i]);done2(s.name+'已更新，前台同步生效')},
  set(d){const hs=d.holidays.split(/[,，、\s]+/).filter(Boolean);if(hs.some(h=>!/^\d{4}-\d{2}-\d{2}$/.test(h)||iso(toD(h))!==h))return toast('國定假日請用 2027-01-01 這種格式');const t=[{d:Math.round(+d.t0d),pct:Math.round(+d.t0p)},{d:Math.round(+d.t1d),pct:Math.round(+d.t1p)}];if(!(t[0].d>t[1].d&&t[1].d>=0))return toast('第一級的天數要大於第二級');if(t.some(x=>!(x.pct>=0&&x.pct<=100))||t[0].pct<t[1].pct)return toast('退款比例要在 0–100% 之間，而且越早取消退越多');Object.assign(S.set,{tiers:t,notice:d.notice.trim(),cancelH:+d.cancelH,ahead:+d.ahead,holidays:hs});done2('設定已儲存')},
  ptset(d,v,f){const g=(k,a,b)=>{const x=Math.round(+d[k]);return Number.isFinite(x)&&x>=a&&x<=b?x:null},p={on:!!d.on,earn:g('earn',1,100000),val:g('val',1,100),max:g('max',0,100),exp:g('exp',0,60),signup:g('signup',0,100000),stack:!!d.stack};const bad=Object.entries(p).find(([,x])=>x===null);if(bad)return err(f,{earn:'得點金額請填 1 以上的整數。',val:'每點折抵金額請填 1–100。',max:'折抵上限請填 0–100%。',exp:'有效期限請填 0–60 個月。',signup:'新會員贈點請填 0 以上的整數。'}[bad[0]]);S.set.pts=p;done2(p.on?'點數規則已更新，之後的訂單照新規則計算':'已停用會員點數')},
  ptadj(d,v,f){const n=Math.round(+d.n);if(!n)return err(f,'請輸入要調整的點數。');if(n<0&&ptOf(v).bal+n<0)return err(f,`目前只有 ${ptOf(v).bal} 點，扣不了 ${-n} 點。`);ptAdd(v,n,'店家調整');ptLog().at(-1).note=d.note.trim();save();draw();mviewDlg(v);toast(n>0?`已補 ${n} 點`:`已扣 ${-n} 點`)},
  member(d,v,f){const x={name:d.name.trim(),phone:d.phone.trim(),email:d.email,level:d.level,note:d.note.trim()};if(!x.name)return err(f,'請輸入姓名。');if(tel(x.phone).length<9)return err(f,'請輸入完整的手機號碼。');if(dupTel(x.phone,v))return err(f,'這支手機已經是會員。');let id=v;if(v){Object.assign(mem(v),x);syncM(mem(v))}else{id='M'+(S.members.length+1);S.members.push({id,joined:today(),...x});if(ptSet().on)ptAdd(id,ptSet().signup,'新會員禮')}save();draw();mviewDlg(id);toast(v?'會員資料已更新':'會員已新增')}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)A[b.dataset.a]?.(b.dataset.v)});
document.addEventListener('submit',e=>{const f=e.target;if(!f.dataset.f)return;e.preventDefault();const d=Object.fromEntries(new FormData(f));if(d.cpn&&d.cpn.trim()&&f.querySelector('#cpm')&&!cpCheck(d.cpn,f.dataset.scope,+f.dataset.base,cpKey(d)).c)return payRefresh(true),f.querySelector('#cpn').focus();if(d.pay==='Apple Pay'&&!f.dataset.ap&&f.querySelector('#paybtn'))return applePay(f);F[f.dataset.f](d,f.dataset.v,f)});
/* 模擬 Apple Pay 付款面板 */
function applePay(f){const amt=(f.querySelector('#paybtn').textContent.match(/\$[\d,]+/)||[''])[0];const w=document.createElement('div');w.className='aps';w.innerHTML=`<div class="apc" role="dialog" aria-label="Apple Pay"><p class="aph"><span class="apl">Apple Pay</span><button type="button">取消</button></p><p class="apm">PickPick 匹克球俱樂部</p><p class="apa">${amt}</p><div class="fid" aria-hidden="true"></div><p class="apt">以 Face ID 確認</p></div>`;dlg.appendChild(w);let t=setTimeout(()=>{w.querySelector('.apt').textContent='完成';w.classList.add('ok');t=setTimeout(()=>{f.dataset.ap=1;w.remove();f.requestSubmit()},650)},1300);w.querySelector('button').onclick=()=>{clearTimeout(t);w.remove()}}
document.addEventListener('change',e=>{const t=e.target;if(t.name==='k'&&t.dataset.add){t.form.dataset.base=t.dataset.add;payRefresh()}});
/* 付款金額與優惠碼即時試算 */
function payRefresh(show){const b=$('#paybtn');if(!b)return;const f=b.closest('form'),amt=+f.dataset.base,i=f.querySelector('#cpn'),m=f.querySelector('#cpm');const gp=f.querySelector('#gp'),r=i?cpCheck(i.value,f.dataset.scope,amt,S.me||(gp&&gp.value?'tel:'+tel(gp.value):null)):{};const off=r.c?r.off:0;
  let po=0;const pi=f.querySelector('#pt');if(pi){const p=ptSet(),bal=ptOf(S.me).bal,mx=ptMax(S.me,amt-off,!!r.c);pi.max=mx;let n=Math.floor(+pi.value||0);if(n<0)n=0;if(n>mx)n=mx;if(String(n)!==pi.value&&document.activeElement!==pi||+pi.value>mx||+pi.value<0)pi.value=n;po=n*p.val;$('#ptm').textContent=mx?`你有 ${bal} 點，這筆最多用 ${mx} 點（折 ${money(mx*p.val)}）${n?`，已折 ${money(po)}`:''}`:r.c&&!p.stack&&bal?'已使用優惠碼，這筆不能再用點數':bal?'這筆金額太小，不能用點數':'目前沒有點數'}
  b.textContent='模擬付款 '+money(amt-off-po);if(m&&(show||i.value)){m.textContent=i.value.trim()?r.msg:'';m.className='cpm '+(r.c?'ok':'bad')}}
document.addEventListener('input',e=>{if(e.target.id==='cpn'){const m=$('#cpm');if(m)m.textContent='';payRefresh()}if(e.target.id==='pt')payRefresh()});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.c==='kname'){const f=W.tg,k=tl()[t.dataset.v],n=t.value.trim();if(n===k.name)return;const b=kbad(n,+t.dataset.v);if(b){t.value=k.name;return toast(b)}S.events.forEach(x=>{if(x[f]===k.name)x[f]=n});k.name=n;return kset(TG[f].t+'已更新')}if(t.dataset.c==='kcol'){tl()[t.dataset.v].color=t.value;return kset('顏色已更新')}if(t.dataset.c==='mvd'&&t.value&&t.checkValidity())moveDlg(ord(t.dataset.v),t.value)});
document.addEventListener('input',e=>{const i=e.target.dataset.i;if(i){if(i==='oq'){W.q=e.target.value;$('#olist').innerHTML=olist()}else{W.mq=e.target.value;$('#mlist').innerHTML=mlist()}document.querySelectorAll('.stack td').forEach(c=>c.dataset.l=c.closest('table').rows[0].cells[c.cellIndex].textContent)}});
dlg.addEventListener('click',e=>{if(e.target===dlg)close()});
dlg.addEventListener('cancel',()=>after=null);
addEventListener('hashchange',()=>{if(TOUR)return;close();draw()});
load();U.date=new Date().getHours()>=22?addD(today(),1):today();W.week=monday(today());draw();

/* 非會員預約：填姓名、手機、Email，不需加入會員 */
const who=()=>me()?`${esc(me().name)}　${esc(me().phone)}`:'非會員預約，不需加入會員';
const cpKey=d=>S.me||(d.gphone?'tel:'+tel(d.gphone):null);
function guestOf(d,f){if(me())return{};const n=(d.gname||'').trim(),p=tel(d.gphone||''),m=(d.gmail||'').trim();
  if(!n){err(f,'請填寫姓名。');$('#gn',f)?.focus();return false}if(!/^09\d{8}$/.test(p)){err(f,'手機請填 09 開頭的 10 碼。');$('#gp',f)?.focus();return false}if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m)){err(f,'請填寫正確的 Email，確認信和發票會寄到這裡。');$('#gm',f)?.focus();return false}
  return{mid:null,guest:true,name:n,phone:p.replace(/(\d{4})(\d{3})(\d{3})/,'$1-$2-$3'),email:m}}

/* 點數依金額比例分到購物車各筆訂單，每筆折抵不超過該筆金額 */
function ptSplit(amts,n,val){const tot=amts.reduce((a,b)=>a+b,0),cap=amts.map(a=>Math.floor(a/val)),out=amts.map((a,k)=>tot?Math.min(cap[k],Math.floor(n*a/tot)):0);let r=n-out.reduce((a,b)=>a+b,0);const ord=amts.map((a,k)=>k).sort((x,y)=>amts[y]-amts[x]);while(r>0){let moved=false;for(const k of ord){if(r&&out[k]<cap[k]){out[k]++;r--;moved=true}}if(!moved)break}return out}
