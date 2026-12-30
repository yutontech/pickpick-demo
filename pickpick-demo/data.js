/* 共用：工具、範例資料、計價與時段邏輯 */
'use strict';
const KEY='pickpick-demo-v10';
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const p2=n=>String(n).padStart(2,'0');
const money=n=>(n<0?'-':'')+'$'+Math.abs(Math.round(n)).toLocaleString('en-US');
const iso=d=>`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`;
const toD=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const addD=(s,n)=>{const d=toD(s);d.setDate(d.getDate()+n);return iso(d)};
const today=()=>iso(new Date());
const WD='日一二三四五六';
const dow=s=>toD(s).getDay();
const md=s=>`${+s.slice(5,7)}/${+s.slice(8)}`;
const fd=s=>`${md(s)}（${WD[dow(s)]}）`;
const hh=h=>p2(h)+':00';
const span=(a,b)=>`${hh(a)}–${hh(b)}`;
const at=(d,h)=>{const x=toD(d);x.setHours(h);return x.getTime()};
const HOURS=[0,1,...Array.from({length:18},(_,i)=>i+6)];
const stamp=t=>{const d=new Date(t);return `${d.getMonth()+1}/${d.getDate()} ${p2(d.getHours())}:${p2(d.getMinutes())}`};
const I = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  home: '<path d="M3 21V8l9-5 9 5v13"/><path d="M9 21v-7h6v7"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  users: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6"/><path d="M16 4a4 4 0 0 1 0 8M22 21c0-3-2-5-4-5.5"/>',
  doc: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  cash: '<rect x="2" y="6" width="20" height="13" rx="2"/><circle cx="12" cy="12.5" r="2.5"/>',
  clock: '<path d="M12 8v4l3 2"/><circle cx="12" cy="12" r="9"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  pulse: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
  out: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="m10 17 5-5-5-5"/><path d="M15 12H3"/>',
  qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM18 18h3v3h-3z"/>',
  back: '<path d="m15 18-6-6 6-6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  next: '<path d="m9 18 6-6-6-6"/>',
  filter: '<path d="M4 5h16"/><path d="M7 12h10"/><path d="M10 19h4"/>',
  download: '<path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/>',
  swap: '<path d="M7 4 3 8l4 4"/><path d="M3 8h14"/><path d="m17 20 4-4-4-4"/><path d="M21 16H7"/>',
  reset: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  play: '<path d="M7 4.5v15l12-7.5z"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  cart: '<path d="M3 4h2.2l2.3 11h10.3l2-8H6.4"/><circle cx="9.5" cy="19" r="1.4"/><circle cx="16.5" cy="19" r="1.4"/>'
};
const ic = (n, s = 18) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;
Object.assign(I,{door:'<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M15 12h.01M3 21h18"/>',bolt:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',qr:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/>',plus:'<path d="M12 5v14M5 12h14"/>',tag:'<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z"/><circle cx="8" cy="8" r="1.5"/>',bulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',wind:'<path d="M3 8h10a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7"/>',chat:'<path d="M12 4c-4.970 0-9 3.130-9 7 0 2.400 1.560 4.520 3.940 5.780L6 20l3.700-2.300c.750.140 1.520.200 2.300.200 4.970 0 9-3.130 9-7s-4.030-7-9-7z"/>',cal:'<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 10h18M8 2v4M16 2v4"/>',list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',flag:'<path d="M5 22V4M5 4h13l-3 4.5L18 13H5"/>',chart:'<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',gear2:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',dash:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',person:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',people:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20c.8-3.5 3.4-5 7-5s6.200 1.500 7 5M16 4.700a3.500 3.500 0 0 1 0 6.600M18 15.300c2 .7 3.400 2.200 4 4.700"/>',go:'<path d="M5 12h14M13 6l6 6-6 6"/>',swap:'<path d="M7 4 3 8l4 4M3 8h14M17 12l4 4-4 4M21 16H7"/>',redo:'<path d="M3 12a9 9 0 1 0 3-6.700L3 8M3 3v5h5"/>',coin:'<circle cx="12" cy="12" r="9"/><path d="M14.8 9.2c-.5-.8-1.5-1.300-2.800-1.300-1.700 0-2.800.9-2.800 2.100 0 2.900 5.800 1.600 5.800 4.300 0 1.300-1.200 2.200-3 2.200-1.400 0-2.500-.6-3-1.500M12 6v1.900M12 16.300V18"/>'});
let S;

const COLORS=[['ok','綠色'],['pink','粉紅'],['blue','藍色'],['warn','黃色'],['purple','紫色'],['off','灰色']];
const KINDS=()=>[{name:'課程',color:'ok'},{name:'Open Play',color:'pink'},{name:'包場活動',color:'blue'}];
const LEVELS=()=>['新手','中階','不限'].map(name=>({name,color:'off'}));
const tchip=(l,n)=>`<span class="chip ${l.find(k=>k.name===n)?.color||'off'}">${esc(n)}</span>`;
const kchip=n=>tchip(S.kinds,n),lchip=n=>tchip(S.levels,n);
const INV=['會員載具（寄到 Email）','手機載具','捐贈發票','公司發票'];
const LV=['2.0','2.5','3.0','3.5','4.0'];
const joinOf=i=>addD(today(),-[210,188,171,160,133,120,108,96,81,67,54,42,12,5][i%14]);
const tel=s=>String(s).replace(/\D/g,'');
const dupTel=(p,id)=>S.members.some(m=>m.id!==id&&tel(m.phone)===tel(p));
const syncM=m=>S.orders.forEach(o=>{if(o.mid===m.id){o.name=m.name;o.phone=m.phone}});
/* 電子發票（模擬）：收款時開立；改期補差額另開、退差額開折讓；退款時同一期作廢、跨期折讓 */
const invPer=t=>{const d=new Date(t);return d.getFullYear()*10+(d.getMonth()>>1)};
const invNo=()=>'PK-'+String(20481000+(++S.invSeq));
const invNet=(o,no)=>(o.invs||[]).reduce((n,x)=>x.no!==no?n:x.k==='allow'?n-x.amt:x.k==='void'?0:n+x.amt,0);
function issueInv(o,t,no){o.invs=o.invs||[];if(o.invs.length)return;o.invs.push({k:'issue',no:no||invNo(),amt:o.amount,t:t||Date.now()})}
function invDiff(o,df){if(!o.invs?.length||!df)return;if(df>0)o.invs.push({k:'extra',no:invNo(),amt:df,t:Date.now()});else{let r=-df;for(const x of o.invs.filter(x=>x.k!=='allow'&&x.k!=='void')){const n=invNet(o,x.no),a=Math.min(n,r);if(a>0){o.invs.push({k:'allow',no:x.no,amt:a,t:Date.now()});r-=a}if(!r)break}}}
function invRefund(o,amt){const tot=(o.invs||[]).filter(x=>x.k!=='allow'&&x.k!=='void').reduce((n,x)=>n+Math.max(0,invNet(o,x.no)),0);if(amt!=null&&amt<tot){invDiff(o,-amt);return}for(const x of (o.invs||[]).filter(x=>x.k!=='allow'&&x.k!=='void')){const n=invNet(o,x.no);if(n<=0)continue;const shared=o.grp&&S.orders.some(y=>y!==o&&y.grp===o.grp&&y.status!=='cancelled'&&(y.invs||[]).some(z=>z.no===x.no)),same=!shared&&invPer(x.t)===invPer(Date.now())&&!o.invs.some(y=>y.no===x.no&&y.k==='allow');o.invs.push(same?{k:'void',no:x.no,amt:x.amt,t:Date.now()}:{k:'allow',no:x.no,amt:n,t:Date.now()})}}
/* 優惠碼：scope 適用 all／space／event；kind amt 折抵金額、pct 打折 */
const cpUsed=c=>c.seed+new Set(S.orders.filter(o=>o.cpn?.code===c.code&&o.status!=='cancelled').map(o=>o.grp||o.id)).size;
const cpState=c=>!c.on?['已停用','off']:c.until<today()?['已過期','off']:c.limit&&cpUsed(c)>=c.limit?['已用完','off']:['使用中','ok'];
const cpText=c=>c.kind==='amt'?`折抵 ${money(c.val)}`:`打 ${(100-c.val)/10} 折`;
const cart=()=>S.cart||(S.cart=[]);
const CPS={all:'全部',space:'場地預約',event:'課程活動'};
function cpCheck(code,scope,amt,mid){const k=(code||'').trim().toUpperCase();if(!k)return{msg:''};const c=S.coupons.find(x=>x.code===k);if(!c)return{msg:'找不到這個優惠碼'};const st=cpState(c)[0];if(st!=='使用中')return{msg:'這個優惠碼'+st};
  if(scope==='cart'){const el=c.scope==='all'?amt:cartAmt(c.scope);if(!el)return{msg:`購物車裡沒有${CPS[c.scope]}的項目`};amt=el}
  else if(c.scope!=='all'&&c.scope!==scope)return{msg:`這個優惠碼只能用在${CPS[c.scope]}`};if(amt<c.min)return{msg:`消費滿 ${money(c.min)} 才能使用`};if(c.once&&mid&&S.orders.some(o=>(o.mid||'tel:'+tel(o.phone||''))===mid&&o.cpn?.code===k&&o.status!=='cancelled'))return{msg:'每人限用一次，你已經用過了'};
  const off=Math.min(amt,c.kind==='amt'?c.val:Math.round(amt*c.val/100));return{c,off,msg:`已套用 ${k}，${c.kind==='pct'?cpText(c)+'，':''}折 ${money(off)}`}}
const withCpn=(q,d,scope,mid)=>{const r=cpCheck(d.cpn,scope,q.amount,mid);return r.c?{...q,amount:q.amount-r.off,cpn:{code:r.c.code,off:r.off}}:q};
const INVK={issue:'開立',extra:'補差額開立',ext:'加時開立',allow:'折讓',void:'作廢'};
/* 門禁與電控（模擬）：QR／PIN 只在預約時段有效；開始前自動開燈和冷氣，結束後自動關閉 */
const pinOf=o=>{let h=7;for(const c of o.id+o.date+o.a)h=(h*31+c.charCodeAt(0))%1000000;return String(h).padStart(6,'0')};
const doorFrom=o=>at(o.date,o.a)-S.set.iot.pre*60e3;
const doorOpen=o=>Date.now()>=doorFrom(o)&&Date.now()<=at(o.date,o.b);
function qrSvg(s,n=25){let h=0;for(const c of s)h=(h*131+c.charCodeAt(0))>>>0;const r=()=>(h=(h*1103515245+12345)>>>0)/4294967296;let p='';
  const cor=(x,y)=>x<8&&y<8?[x,y]:x>=n-8&&y<8?[x-(n-7),y]:x<8&&y>=n-8?[x,y-(n-7)]:null;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const c=cor(x,y);let on;if(c){const[a,b]=c;on=a>=0&&b>=0&&a<7&&b<7&&(a===0||a===6||b===0||b===6||(a>1&&a<5&&b>1&&b<5))}else on=r()<.5;if(on)p+=`M${x} ${y}h1v1h-1z`}
  return `<svg class="qr" viewBox="-2 -2 ${n+4} ${n+4}" role="img" aria-label="進場 QR 碼"><rect x="-2" y="-2" width="${n+4}" height="${n+4}" fill="#fff"/><path d="${p}" fill="#16212e"/></svg>`}
/* 某場地某日的使用：已付款的預約與課程 */
const usesOf=(s,d)=>[...S.orders.filter(o=>o.type==='space'&&o.space===s&&o.date===d&&o.status==='paid').map(o=>({a:o.a,b:o.b,who:o.name,o})),...S.events.filter(e=>e.space===s&&e.status!=='cancelled').flatMap(e=>e.sessions.filter(q=>q.date===d).map(q=>({a:q.a,b:q.b,who:e.title,e})))].sort((x,y)=>x.a-y.a);
function iotNow(s){const d=today(),t=Date.now(),p=S.set.iot;const us=usesOf(s,d);const cur=us.find(u=>t>=at(d,u.a)-p.pre*60e3&&t<=at(d,u.b)+p.post*60e3);const next=us.find(u=>at(d,u.a)>t);const m=S.iot[s]||{};
  const st=k=>m[k]==null?!!cur:m[k];return{cur,next,light:st('light'),ac:st('ac'),man:m}}
const invHtml=o=>o.invs?.length?o.invs.map(x=>`<span class="invl"><b>${esc(x.no)}</b>${INVK[x.k]} ${x.k==='void'?'':money(x.amt)}</span>`).join(''):o.status==='pending'?'確認入帳後開立':o.status==='cancelled'?'未付款，不開立':'—';
function seed(){
  let x=20261215;const R=()=>{x|=0;x=x+0x6D2B79F5|0;let t=Math.imul(x^x>>>15,1|x);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const T=today(),now=Date.now();
  S={v:1,kinds:KINDS(),levels:LEVELS(),me:null,seq:1000,invSeq:0,iot:{court:{},machine:{}},iotLog:[],coupons:[],
    set:{iot:{pre:10,post:10,temp:26},tiers:[{d:7,pct:100},{d:2,pct:50}],cancelH:48,ahead:60,notice:'開放季繳時段申請，請洽官方 LINE。',holidays:['2026-12-25','2027-01-01']},
    spaces:[
      {id:'court',name:'整面球場',short:'球場',img:'court.jpg',open:true,desc:'左右緩衝各 1.8 米、前後 2.5 米，挑高 9 米。不含發球機區。',gear:['球拍免費借用','藍牙喇叭','冷氣與風扇','飲水機','獨立廁所','門口可停 2 台車'],
       wd:[[0,2,880],[6,18,880],[18,24,1190]],we:[[0,2,1190],[6,18,1190],[18,24,1190]],max:20},
      {id:'machine',name:'發球機練習區',short:'發球機',img:'machine.jpg',open:true,desc:'1/4 面場地配專業發球機，丁克、截擊、吊高、定點都能自己練。',gear:['專業發球機','冷氣與風扇','獨立廁所','桌 1 張、椅 4 張'],
       wd:[[0,2,350],[6,18,350],[18,24,450]],we:[[0,2,350],[6,18,450],[18,24,450]],max:2}],
    members:[],orders:[],events:[],blocks:[],wait:[]};
  ['林小晴','陳柏宇','張雅雯','黃志豪','吳佩珊','劉冠廷','蔡宜君','許家銘','鄭心怡','謝承翰','郭子瑜','洪偉哲','周品妍','高子翔'].forEach((n,i)=>S.members.push({id:'M'+(i+1),name:n,phone:'0900-000-'+p2(i+1).padStart(3,'1'),email:`member${i+1}@example.com`,joined:joinOf(i),...(i<9?{line:{uid:i?'U'+i:'demo',name:n,friend:i%4!==3}}:{}),level:['2.0','2.5','3.0','3.5'][i%4],note:i===3?'固定週四晚上，常用轉帳':'' }));
  const next=w=>{let d=addD(T,2);while(dow(d)!==w)d=addD(d,1);return d};
  const ser=(d,n,a,b)=>Array.from({length:n},(_,i)=>({date:addD(d,7*i),a,b}));
  S.events=[
    {id:'E1',kind:'Open Play',title:'新手揪團 2.0–2.5',coach:'',level:'新手',cap:8,price:300,sessions:[{date:addD(T,1),a:18,b:20}],desc:'一個人也能來，現場輪轉配對。球拍可免費借用。'},
    {id:'E2',kind:'課程',title:'基礎球技提升班・週二早班',coach:'小安教練',level:'新手',cap:8,price:3600,sessions:ser(next(2),3,9,12),desc:'三堂課從握拍、發球到丁克，適合剛接觸的球友。'},
    {id:'E3',kind:'課程',title:'基礎球技提升班・週三午班',coach:'阿哲教練',level:'新手',cap:8,price:3600,sessions:ser(next(3),3,13,16),desc:'三堂課從握拍、發球到丁克，平日下午小班教學。'},
    {id:'E4',kind:'課程',title:'進階實戰訓練營',coach:'Mia 教練',level:'中階',cap:8,price:5600,sessions:ser(next(6),4,9,12),desc:'四堂實戰課，練第三拍、網前攻防與雙打站位。'},
    {id:'E5',kind:'Open Play',title:'週五夜場 3.0 以上',coach:'',level:'中階',cap:12,price:350,sessions:[{date:next(5),a:20,b:22}],desc:'節奏較快的輪轉場，建議程度 3.0 以上。'},
    {id:'E6',kind:'包場活動',title:'企業包場・團隊匹克球日',coach:'小安教練',level:'不限',cap:12,price:450,sessions:[{date:next(0),a:14,b:16}],desc:'公司或社團包下整面球場，教練帶暖身、基礎教學與小組對抗賽。'},
    {id:'E7',kind:'課程',title:'基礎球技提升班・上一期',coach:'小安教練',level:'新手',cap:8,price:3600,sessions:ser(addD(T,-20),3,9,12),desc:'三堂課從握拍、發球到丁克。'},
    {id:'E8',kind:'Open Play',title:'新手揪團 2.0–2.5（上週）',coach:'',level:'新手',cap:8,price:300,sessions:[{date:addD(T,-5),a:18,b:20}],desc:'現場輪轉配對。'}]
    .map(e=>({space:'court',status:'open',...e}));
  const O=(m,sp,d,a,b,o={})=>{const mb=S.members[m];const n=o.people||(sp==='machine'?1+(R()*2|0):3+(R()*5|0));
    S.orders.push({id:'PP'+(++S.seq),type:'space',space:sp,date:d,a,b,people:n,...quote(sp,d,a,b,n),pay:'信用卡',status:'paid',mid:mb.id,name:mb.name,phone:mb.phone,made:Math.min(now-3600e3,at(addD(d,-3),11)),...o})};
  O(0,'court',addD(T,1),10,12,{people:4});O(0,'court',addD(T,6),20,22,{people:6});O(0,'machine',addD(T,4),19,20,{people:1,pay:'轉帳',status:'pending',last5:''});
  O(0,'court',addD(T,-6),19,21,{people:8});O(0,'machine',addD(T,-11),15,16,{people:2});
  O(3,'court',addD(T,2),20,22,{pay:'轉帳',status:'pending',last5:'20417'});O(5,'machine',addD(T,3),18,20,{pay:'轉帳',status:'pending',last5:'88032'});
  O(6,'court',addD(T,5),14,16,{status:'cancelled',refund:'待退款'});
  const reg=(e,ms)=>ms.forEach(x=>{const[i,n,g]=Array.isArray(x)?x:[x,1,[]],ev=S.events.find(q=>q.id===e),m=S.members[i];S.orders.push({id:'PP'+(++S.seq),type:'event',event:e,space:ev.space,date:ev.sessions[0].date,a:ev.sessions[0].a,b:ev.sessions[0].b,people:n,guests:g,base:ev.price,extra:0,amount:ev.price*n,pay:'信用卡',status:'paid',mid:m.id,name:m.name,phone:m.phone,made:Math.min(now,at(ev.sessions[0].date,9))-(2+i)*86400e3})});
  reg('E1',[1,2,[4,2,['張小美']],5,7]);reg('E2',[1,2,3,4,5,6,7,8]);reg('E3',[2,9,10]);reg('E4',[0,3,7,11]);reg('E5',[3,5,7,9,11]);reg('E6',[[4,6,['同事 A','同事 B','同事 C','同事 D','同事 E']],8]);reg('E7',[1,3,5,6,8,9,11]);reg('E8',[2,4,6,7,9,10]);
  S.wait=[{e:'E2',mid:'M10',t:now-86400e3},{e:'E2',mid:'M1',t:now-40e6}];
  S.blocks=[{id:'B1',space:'machine',date:addD(T,2),a:9,b:11,why:'發球機保養'}];
  for(let d=-27;d<=14;d++)for(const sp of S.spaces){const day=addD(T,d),hol=isHol(day);let h=6;
    while(h<23){const len=sp.id==='court'?2:1+(R()*2|0);let p=h>=18?.72:hol&&h>8?.6:h>8?.3:.1;if(d>3)p*=Math.max(.25,1-d/16);if(sp.id==='machine')p*=.75;
      if(R()<p&&h+len<=24&&free(sp.id,day,h,h+len))O(1+(R()*11|0),sp.id,day,h,h+len,{pay:(r=>r<.45?'信用卡':r<.7?'Apple Pay':'轉帳')(R())});h+=len}}
  S.coupons=[{code:'NEWPICK100',kind:'amt',val:100,scope:'all',min:500,until:addD(T,90),limit:300,once:true,on:true,note:'新會員首單',seed:57},
    {code:'MORNING15',kind:'pct',val:15,scope:'space',min:0,until:addD(T,60),limit:0,once:false,on:true,note:'早場推廣',seed:23},
    {code:'OPENPLAY50',kind:'amt',val:50,scope:'event',min:0,until:addD(T,30),limit:100,once:true,on:true,note:'第一次參加 Open Play',seed:41},
    {code:'XMAS2026',kind:'pct',val:20,scope:'all',min:1000,until:'2026-12-26',limit:50,once:true,on:true,note:'聖誕活動',seed:50}];
  S.orders.forEach(o=>{if(o.refund&&o.rfAmt==null)Object.assign(o,{rfPct:100,rfAmt:o.amount})});
  S.orders.forEach(o=>{if(o.status==='paid'||o.refund)issueInv(o,o.made)});
  S.set.pts=PTS0();S.pts=[];S.members.forEach(m=>ptAdd(m.id,S.set.pts.signup,'新會員禮','',at(m.joined,12)));S.orders.filter(o=>o.status==='paid'&&o.made<now).sort((a,b)=>a.made-b.made).forEach(o=>ptEarn(o,o.made));
  [['M1',30,3],['M3',20,9],['M5',15,15]].forEach(([m,n,d])=>ptAdd(m,-n,'點數折抵','',now-d*86400e3));
  [['M1',60,350],['M2',40,345],['M6',30,355]].forEach(([m,n,d])=>{ptAdd(m,n,'店家調整','',now-d*86400e3);ptLog().at(-1).note='週年活動贈點'});
}
const load=()=>{try{S=JSON.parse(localStorage.getItem(KEY))}catch{S=null}if(!S||S.v!==1){seed();save()}if(!S.kinds||!S.levels){S.kinds=S.kinds||KINDS();S.levels=S.levels||LEVELS();save()}if(S.members.some(m=>!m.joined)){S.members.forEach((m,i)=>m.joined=m.joined||joinOf(i));save()}};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};

const sp=id=>S.spaces.find(x=>x.id===id),ev=id=>S.events.find(x=>x.id===id),mem=id=>S.members.find(x=>x.id===id),ord=id=>S.orders.find(x=>x.id===id);
const me=()=>S.me&&mem(S.me);
const isHol=d=>dow(d)%6===0||S.set.holidays.includes(d);
const priceAt=(s,d,h)=>{const b=sp(s)[isHol(d)?'we':'wd'].find(b=>h>=b[0]&&h<b[1]);return b?b[2]:null};
const limit=(s,n)=>s==='machine'?2:n>=3?12:8;
function quote(s,d,a,b,n){let base=0;for(let h=a;h<b;h++)base+=priceAt(s,d,h)||0;const extra=s==='court'?Math.max(0,n-limit(s,b-a))*150:0;return{base,extra,amount:base+extra}}
/* 某場地某日占用：hour -> 內容 */
function busy(s,d,skip){const m={};const put=(a,b,v)=>{for(let h=a;h<b;h++)m[h]=v};
  for(const o of S.orders)if(o.type==='space'&&o.space===s&&o.date===d&&o.status!=='cancelled'&&o.id!==skip)put(o.a,o.b,{k:'order',o,a:o.a,b:o.b});
  for(const e of S.events)if(e.space===s&&e.status!=='cancelled')for(const q of e.sessions)if(q.date===d)put(q.a,q.b,{k:'event',e,a:q.a,b:q.b});
  for(const b of S.blocks)if(b.space===s&&b.date===d)put(b.a,b.b,{k:'block',bk:b,a:b.a,b:b.b});return m}
const free=(s,d,a,b,skip)=>{const m=busy(s,d,skip);for(let h=a;h<b;h++)if(m[h]||priceAt(s,d,h)==null)return false;return true};
const regs=e=>S.orders.filter(o=>o.event===e.id&&o.status!=='cancelled');
const seats=e=>regs(e).reduce((n,o)=>n+(o.people||1),0);
const left=e=>Math.max(0,e.cap-seats(e));
const evOver=e=>at(e.sessions[0].date,e.sessions[0].a)<Date.now();
/* 分段退費：依開始前天數決定退款比例 */
const tiersOf=()=>[...S.set.tiers].sort((a,b)=>b.d-a.d);
const rfPct=o=>{const h=(at(o.date,o.a)-Date.now())/3600e3;for(const t of tiersOf())if(h>=t.d*24)return t.pct;return 0};
const rfOf=o=>{const p=o.status==='paid'?rfPct(o):0;return{pct:p,amt:Math.round(o.amount*p/100)}};
const pctT=p=>p>=100?'全額退款':p<=0?'不退款':`退 ${p}%`;
const tierText=()=>{const t=tiersOf();return '開始前 '+t.map((x,i)=>`${i?`${x.d}–${t[i-1].d} 天`:`${x.d} 天以上`}${pctT(x.pct)}`).join('、')+(t.at(-1).d>0?`、${t.at(-1).d} 天內不退款`:'')};
const canCancel=o=>at(o.date,o.a)-Date.now()>=S.set.cancelH*3600e3;
const isPast=o=>{const e=o.type==='event'&&ev(o.event);const l=e?e.sessions[e.sessions.length-1]:o;return at(l.date,l.b)<Date.now()};
const stOf=o=>o.status==='cancelled'?['已取消'+(o.refund?'・'+o.refund:''),'off']:o.status==='pending'?['待確認轉帳','warn']:isPast(o)?['已完成','off']:['預約成功','ok'];
const chip=([t,c])=>`<span class="chip ${c}">${esc(t)}</span>`;
const what=o=>o.type==='event'?ev(o.event)?.title:sp(o.space).name;

/* 會員點數：消費得點、付款折抵、到期與取消扣回；規則由店家在後台設定，改規則只影響之後的訂單 */
const PTS0=()=>({on:true,earn:100,val:1,max:30,exp:12,signup:50,stack:true});
const ptSet=()=>S.set.pts||(S.set.pts=PTS0());
const ptLog=()=>S.pts||(S.pts=[]);
const addMo=(d,n)=>{const x=toD(d);x.setMonth(x.getMonth()+n);return iso(x)};
function ptAdd(mid,d,why,oid,t){if(!mid||!d)return;const p=ptSet(),tt=t||Date.now();ptLog().push({mid,d,why,oid:oid||'',t:tt,exp:d>0&&p.exp?addMo(iso(new Date(tt)),p.exp):''})}
/* 餘額：先到期的點數先用，過期的不能用 */
function ptOf(mid){const L=ptLog().filter(x=>x.mid===mid).sort((a,b)=>a.t-b.t),lots=[],T=today();let debt=0;
  for(const x of L){if(x.d>0){lots.push({n:x.d,exp:x.exp||'9999-12-31'});continue}let r=-x.d;const day=iso(new Date(x.t));lots.sort((a,b)=>a.exp<b.exp?-1:a.exp>b.exp?1:0);for(const l of lots){if(l.exp<day||!l.n)continue;const a=Math.min(l.n,r);l.n-=a;r-=a;if(!r)break}debt+=r}
  const live=lots.filter(l=>l.n>0&&l.exp>=T),bal=Math.max(0,live.reduce((n,l)=>n+l.n,0)-debt),lim=addD(T,30),sl=live.filter(l=>l.exp<=lim).sort((a,b)=>a.exp<b.exp?-1:1);
  return{bal,soon:Math.min(bal,sl.reduce((n,l)=>n+l.n,0)),soonAt:sl[0]?.exp||'',hist:L}}
const ptMax=(mid,amt,cpn)=>{const p=ptSet();if(!p.on||!mid||(cpn&&!p.stack))return 0;return Math.max(0,Math.min(ptOf(mid).bal,Math.floor(amt*p.max/100/p.val)))};
const withPt=(q,d)=>{const n=Math.max(0,Math.min(Math.floor(+d.pt||0),ptMax(S.me,q.amount,!!q.cpn)));return n?{...q,amount:q.amount-n*ptSet().val,ptUse:n,ptOff:n*ptSet().val}:q};
const ptGot=o=>ptLog().filter(x=>x.oid===o.id&&x.d>0&&x.why.endsWith('得點')).reduce((n,x)=>n+x.d,0);
function ptEarn(o,t){const p=ptSet();if(!p.on||!o.mid||o.status!=='paid'||ptLog().some(x=>x.oid===o.id&&x.why==='消費得點'))return;ptAdd(o.mid,Math.floor(o.amount/p.earn),'消費得點',o.id,t)}
function ptCancel(o,pct){if(!o.mid)return;const g=ptGot(o);if(g)ptAdd(o.mid,-g,'取消扣回',o.id);if(o.ptUse){const b=Math.round(o.ptUse*pct/100);if(b)ptAdd(o.mid,b,'取消退回點數',o.id)}}
const ptRule=p=>`每消費 ${money(p.earn)} 得 1 點，1 點折 ${money(p.val)}，每筆最多折 ${p.max}%${p.exp?`，點數 ${p.exp} 個月內有效`:'，點數不會到期'}${p.stack?'':'，不能和優惠碼一起用'}`;
