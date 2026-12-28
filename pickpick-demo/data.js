/* 共用：工具、範例資料、計價與時段邏輯 */
'use strict';
const KEY='pickpick-demo-v5';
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
  x: '<path d="M6 6l12 12M18 6 6 18"/>'
};
const ic = (n, s = 18) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;
Object.assign(I,{chat:'<path d="M12 4c-4.970 0-9 3.130-9 7 0 2.400 1.560 4.520 3.940 5.780L6 20l3.700-2.300c.750.140 1.520.200 2.300.200 4.970 0 9-3.130 9-7s-4.030-7-9-7z"/>',cal:'<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 10h18M8 2v4M16 2v4"/>',list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',flag:'<path d="M5 22V4M5 4h13l-3 4.5L18 13H5"/>',chart:'<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',gear2:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',dash:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',person:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',people:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20c.8-3.5 3.4-5 7-5s6.200 1.500 7 5M16 4.700a3.500 3.500 0 0 1 0 6.600M18 15.300c2 .7 3.400 2.200 4 4.700"/>',go:'<path d="M5 12h14M13 6l6 6-6 6"/>',swap:'<path d="M7 4 3 8l4 4M3 8h14M17 12l4 4-4 4M21 16H7"/>',redo:'<path d="M3 12a9 9 0 1 0 3-6.700L3 8M3 3v5h5"/>'});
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
function seed(){
  let x=20261215;const R=()=>{x|=0;x=x+0x6D2B79F5|0;let t=Math.imul(x^x>>>15,1|x);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const T=today(),now=Date.now();
  S={v:1,kinds:KINDS(),levels:LEVELS(),me:null,seq:1000,
    set:{cancelH:48,ahead:60,notice:'開放季繳時段申請，請洽官方 LINE。',holidays:['2026-12-25','2027-01-01']},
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
      if(R()<p&&h+len<=24&&free(sp.id,day,h,h+len))O(1+(R()*11|0),sp.id,day,h,h+len,{pay:R()<.7?'信用卡':'轉帳'});h+=len}}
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
const canCancel=o=>at(o.date,o.a)-Date.now()>=S.set.cancelH*3600e3;
const isPast=o=>{const e=o.type==='event'&&ev(o.event);const l=e?e.sessions[e.sessions.length-1]:o;return at(l.date,l.b)<Date.now()};
const stOf=o=>o.status==='cancelled'?['已取消'+(o.refund?'・'+o.refund:''),'off']:o.status==='pending'?['待確認轉帳','warn']:isPast(o)?['已完成','off']:['預約成功','ok'];
const chip=([t,c])=>`<span class="chip ${c}">${esc(t)}</span>`;
const what=o=>o.type==='event'?ev(o.event)?.title:sp(o.space).name;
