{
const KEY='pitchcount-v1',CHECKED='2026年11月26日';
const $=(s,r)=>(r||document).querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const DT=window.DTDateTime;
const ymd=d=>{const value=DT&&DT.toLocalDateString&&DT.toLocalDateString(d);return value||d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());};
const localDate=s=>{const shared=DT&&DT.parseLocalDate&&DT.parseLocalDate(s);if(shared)return shared;const d=new Date(s+'T00:00:00');return !isNaN(d)&&ymd(d)===s?d:null;};
const today=()=>DT&&DT.todayLocal&&DT.todayLocal()||ymd(new Date());
const addDays=(s,n)=>DT&&DT.addDays&&DT.addDays(s,n)||(()=>{const d=localDate(s);if(!d)return '';d.setDate(d.getDate()+n);return ymd(d);})();
const WD='日月火水木金土';
const md=s=>{const d=localDate(s);return d?(d.getMonth()+1)+'/'+d.getDate()+'('+WD[d.getDay()]+')':'';};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);

/* ---------- 団体ごとの球数ルール（数字はアプリの中でも確認できるように出典を付ける） ---------- */
const LLREST=n=>n>=66?4:n>=51?3:n>=36?2:n>=21?1:0;
const RULES={
  gakudo:{name:'学童（全日本軟式野球連盟）',desc:'1日70球・1週間210球（4年生以下は60球・180球）',finish:true,balk:true,
    classes:[['','5・6年生'],['low','4年生以下']],lim:p=>p.cls==='low'?{day:60,week:180}:{day:70,week:210}},
  chu:{name:'中学軟式（全日本軟式野球連盟 少年部）',desc:'1日100球・1週間350球',finish:true,balk:true,lim:()=>({day:100,week:350})},
  koko:{name:'高校（日本高等学校野球連盟）',desc:'1週間500球（対象は公式大会。アプリは直近7日間で計算）',finish:true,lim:()=>({week:500})},
  boys:{name:'ボーイズリーグ（日本少年野球連盟）',desc:'1日80球・連続2日で120球。連続2日で80球を超えたら3日目は投げられない。3連投は1日40球まで、4連投は禁止',lim:()=>({day:80,two:120,boys:true})},
  little:{name:'リトルリーグ',desc:'1日85球（マイナー75球、インターメディエート95球）と休養日',finish:true,
    classes:[['major','メジャー（小5〜中1前半）'],['minor','マイナー（小4以下）'],['inter','インターメディエート']],
    lim:p=>({day:p.cls==='minor'?75:p.cls==='inter'?95:85,rest:LLREST})},
  custom:{name:'自分で決める',desc:'1日・連続2日・1週間の上限を入力（大会ルールやチームの約束）',lim:()=>({day:+D.custom.day||0,two:+D.custom.two||0,week:+D.custom.week||0})}
};

let D={v:1,rule:'',custom:{day:'',two:'',week:''},players:[],outings:[],live:null};
let noStore=false,broken=0;   // broken：1＝読めない保存データを別のキーに残した／2＝残せなかったので、上書きしないよう保存を止めている
// 保存データ・控えファイルの中身を確かめて、使える形だけを取り出す（壊れた行は捨てる）
function cleanData(d){
  if(!d||typeof d!=='object'||!Array.isArray(d.players))return null;
  const okId=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,40}$/.test(x),seen=new Set();
  const realDay=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&!!localDate(x);
  const players=d.players.filter(p=>p&&okId(p.id)&&!seen.has(p.id)&&seen.add(p.id)&&typeof p.name==='string'&&p.name.trim())
    .map(p=>({id:p.id.slice(0,40),name:p.name.trim().slice(0,16),no:String(p.no==null?'':p.no).slice(0,4),cls:typeof p.cls==='string'?p.cls:'',...(p.sample?{sample:true}:{})}));
  const ids=new Set(players.map(p=>p.id));
  const outings=(Array.isArray(d.outings)?d.outings:[]).filter(o=>o&&ids.has(o.pid)&&realDay(o.date)&&Number.isInteger(o.n)&&o.n>0&&o.n<=300)
    .map(o=>{const x={id:okId(o.id)?o.id:uid(),pid:o.pid,date:o.date,n:o.n,opp:String(o.opp||'').slice(0,20)};if(okId(o.sid))x.sid=o.sid;if(o.sample)x.sample=true;return x;});
  const num=v=>{const n=parseInt(v,10);return n>0?String(Math.min(999,n)):'';},c=d.custom||{};
  const L=d.live,live=L&&okId(L.id)&&realDay(L.date)?{id:L.id,date:L.date,opp:String(L.opp||'').slice(0,20),cur:ids.has(L.cur)?L.cur:null,hist:(Array.isArray(L.hist)?L.hist:[]).filter(x=>ids.has(x)),...(L.sample?{sample:true}:{})}:null;
  const out={v:1,rule:RULES[d.rule]?d.rule:'',custom:{day:num(c.day),two:num(c.two),week:num(c.week)},players,outings,live};
  if(d.cq&&Array.isArray(d.cq.games))out.cq={q:String(d.cq.q||'plan'),games:d.cq.games.filter(g=>g&&realDay(g.d)).map(g=>({d:g.d,n:[1,2,3].indexOf(+g.n)>=0?+g.n:1,m:String(g.m||'').slice(0,12)})),
    feel:String(d.cq.feel||'').slice(0,80),free:String(d.cq.free||'').slice(0,300),hide:d.cq.hide!==false,ex:(Array.isArray(d.cq.ex)?d.cq.ex:[]).filter(x=>ids.has(x))};
  return out;
}
// 保存データが読めないとき（壊れている・形が違う）は、消さずに KEY+'.broken' へ残してから新しく始める。残せないときは保存を止める（黙って上書きしない）
try{const raw=localStorage.getItem(KEY);if(raw!=null){let v=null;try{v=cleanData(JSON.parse(raw));}catch(_){}
  if(v)D=v;else{try{localStorage.setItem(KEY+'.broken',raw);broken=1;}catch(_){broken=2;}}}}catch(e){noStore=true;}
function save(){if(broken===2)return;try{localStorage.setItem(KEY,JSON.stringify(D));if(noStore){noStore=false;render();}}catch(e){noStore=true;toast('この画面では保存できません。閉じると記録が消えます');}}
const ui={view:D.live?'count':'board',date:today(),sheet:null};

function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('show'),2800);}
function vib(p){try{navigator.vibrate&&navigator.vibrate(p);}catch(e){}}
const rule=()=>RULES[D.rule]||null;
const pl=id=>D.players.find(p=>p.id===id);
const label=p=>p?(p.no?'#'+p.no+' ':'')+p.name:'（削除した選手）';

/* ---------- 計算 ---------- */
function lim(p){const R=rule();if(!R)return {day:0,two:0,week:0,rest:null};const L=R.lim(p);return {day:L.day||0,two:L.two||0,week:L.week||0,rest:L.rest||null,boys:!!L.boys};}
function used(pid,a,b){let s=0;for(const o of D.outings)if(o.pid===pid&&o.date>=a&&o.date<=b)s+=o.n;return s;}
function stat(p,date){
  const L=lim(p),items=[];
  if(L.day)items.push({k:'今日',u:used(p.id,date,date),l:L.day});
  if(L.two)items.push({k:'連続2日',u:used(p.id,addDays(date,-1),date),l:L.two});
  if(L.week)items.push({k:'7日間',u:used(p.id,addDays(date,-6),date),l:L.week});
  let bind=null;items.forEach(i=>{i.r=i.l-i.u;if(!bind||i.r<bind.r)bind=i;});
  let rest=null;
  if(L.rest){const by={};D.outings.forEach(o=>{if(o.pid===p.id&&o.date<date)by[o.date]=(by[o.date]||0)+o.n;});
    Object.keys(by).forEach(d0=>{const rd=L.rest(by[d0]),from=addDays(d0,rd+1);if(rd&&from>date&&(!rest||from>rest.from))rest={from,n:by[d0],d:d0,rd};});}
  // ボーイズ：連続2日で80球を超えたら3日目は禁止、3連投は1日40球まで、4連投は禁止
  let ban=null;
  if(L.boys){const u=k=>used(p.id,addDays(date,-k),addDays(date,-k)),d1=u(1),d2=u(2),d3=u(3);
    if(d1&&d2&&d3)ban={why:'前の3日間続けて投げているので、4連投になる今日は投げられません'};
    else if(d1&&d2&&d1+d2>80)ban={why:'前の2日間で'+(d1+d2)+'球（80球超）投げているので、3日目の今日は投げられません'};
    else if(d1&&d2){const x={k:'3連投',u:used(p.id,date,date),l:40};x.r=x.l-x.u;items.push(x);if(!bind||x.r<bind.r)bind=x;}}
  const rem=bind?Math.max(0,bind.r):Infinity;
  return {items,bind,rem,rest,ban,blocked:!!rest||!!ban||rem<=0,dayU:used(p.id,date,date)};
}
function level(s){if(s.blocked)return 'over';return s.bind&&s.bind.u/s.bind.l>=0.8?'warn':'ok';}
function next(p,date){for(let i=1;i<=21;i++){const d=addDays(date,i),s=stat(p,d);if(!s.blocked)return {d,rem:s.rem};}return null;}
function why(p,s,date){
  if(s.rest)return s.rest.n+'球投げた（'+md(s.rest.d)+'）ので休養日が必要。'+md(s.rest.from)+'から投げられます';
  if(s.ban){const n=next(p,date);return s.ban.why.replace('今日',md(date))+(n?'。次は'+md(n.d)+'から':'');}
  if(s.rem<=0){const n=next(p,date);return s.bind.k+'の上限'+s.bind.l+'球に達しています'+(n?'。次は'+md(n.d)+'から（'+(n.rem===Infinity?'制限なし':'最大'+n.rem+'球')+'）':'');}
  return '';
}
const remText=s=>s.rem===Infinity?'制限なし':'あと'+s.rem+'球';

/* ---------- 画面 ---------- */
function render(){
  const tabs=[['board','登板可否'],['count','数える'],['history','履歴'],['settings','設定']];
  let h='<header class="mast"><div class="apphead"><svg class="applogo" width="32" height="32" viewBox="0 0 64 64" aria-hidden="true"><rect class="lh" x="25" y="7" width="14" height="14" rx="3" transform="rotate(45 32 14)"/><rect class="lb" x="7" y="25" width="14" height="14" rx="3" transform="rotate(45 14 32)"/><rect class="lb" x="43" y="25" width="14" height="14" rx="3" transform="rotate(45 50 32)"/><path class="lp" d="M24.5 44 H39.5 V51 L32 58 L24.5 51 Z"/></svg><h1>PitchCount<span class="series-tag">DugoutTools</span></h1></div><small>'+(rule()?esc(shortRule())+'　':'')+'<a class="helpl" href="help.html" target="_blank" rel="noopener">使い方</a></small></header>'+
    '<nav class="tabs" role="tablist">'+tabs.map(t=>'<button role="tab" data-act="tab" data-v="'+t[0]+'" aria-selected="'+(ui.view===t[0])+'">'+t[1]+(t[0]==='count'&&D.live?' ●':'')+'</button>').join('')+'</nav>';
  if(noStore)h+='<p class="banner">この画面では記録を保存できません。閉じると消えます。</p>';
  if(broken===1)h+='<p class="banner">保存していた記録を読めなかったため、新しく始めました。読めなかった記録は消さずに、この端末に別に残してあります。</p>';
  if(broken===2)h+='<p class="banner">保存していた記録を読めませんでした。記録を消さないよう、この画面では保存しません。閉じると、ここで入力した内容は消えます。</p>';
  if(D.players.some(p=>p.sample)&&!ui.tour)h+='<div class="samplebar"><span>見本のデータが入っています</span><button class="btn sm" data-act="sdel">見本を消す</button></div>';
  if(!D.rule&&ui.view!=='settings')h+=setupRule();
  else if(ui.view==='board')h+=board();
  else if(ui.view==='count')h+=count();
  else if(ui.view==='history')h+=history();
  else h+=settings();
  $('#main').innerHTML=h;document.body.dataset.view=ui.view;document.body.classList.toggle('touring',!!ui.tour);
  if(ui.tour)requestAnimationFrame(tourPlace);
  if(ui.view==='count'&&D.live)keepAwake();else releaseWake();
}
function shortRule(){const R=rule();return R?R.name.replace(/（.*$/,''):'';}

function setupRule(){
  return '<section class="card"><h2>はじめに：どの団体のルールで数えますか？</h2><p class="muted">選ぶと、1日・1週間の上限が自動で入ります。あとから「設定」で変えられます。選んだあと、見本のデータで1分の体験ができます。</p></section>'+ruleList();
}
function ruleList(){
  return '<p class="muted">団体の基本ルールで計算します。大会・地域・カテゴリーで違うことがあるので、大会要項を優先してください。</p><div class="rules">'+Object.keys(RULES).map(k=>'<button class="rule'+(D.rule===k?' on':'')+'" data-act="rule" data-v="'+k+'"><b>'+esc(RULES[k].name)+'</b><small>'+esc(RULES[k].desc)+'</small></button>').join('')+'</div>';
}

function board(){
  const d=ui.date,isT=d===today();
  let h='<div class="dbar"><button data-act="day" data-v="-1" aria-label="前の日">◀</button><div class="d">'+md(d)+'<small>'+(isT?'今日':'<button class="btn sm" data-act="day" data-v="0">今日に戻る</button>')+'</small></div><button data-act="day" data-v="1" aria-label="次の日">▶</button></div>';
  if(!D.players.length)return h+'<section class="card" style="display:flex;flex-direction:column;gap:8px"><h2>はじめての方へ</h2><p class="muted">見本の投手3人で、数え方と画面の見方を1分で体験できます。見本はあとでまとめて消せます。</p><button class="btn primary" data-act="tour">見本で体験する（1分）</button></section><section class="card"><h2>投手を登録しましょう</h2><p class="muted">名前と背番号だけで始められます。</p></section>'+playerForm()+'';
  h+='<ul class="plist">'+D.players.map(p=>{
    const s=stat(p,d),lv=level(s),w=why(p,s,d);
    return '<li class="pc '+lv+'"><span class="no">'+esc(p.no||'–')+'</span><span class="nm">'+esc(p.name)+'</span>'+
      '<span class="rem">'+(s.blocked?'<b>投げられない</b>':'<b>'+(s.rem===Infinity?'—':s.rem)+'</b><small>'+(s.rem===Infinity?'制限なし':'球まで投げられる')+'</small>')+'</span>'+
      '<span class="sub">'+(s.dayU?'この日 '+s.dayU+'球':'この日の登板なし')+clsName(p)+'</span>'+
      (s.items.length?'<div class="meters">'+s.items.map(meter).join('')+'</div>':'')+
      (w?'<p class="why">'+esc(w)+'</p>':'')+'</li>';}).join('')+'</ul>';
  h+='<div class="row"><button class="btn primary" data-act="tab" data-v="count">'+(D.live?'試合のカウントに戻る':'試合で数える')+'</button><button class="btn" data-act="shareBoard">LINEで共有</button></div>';
  h+=consultHTML();
  h+='<details><summary>投手を追加・編集する</summary>'+playerForm()+playerList()+'</details>';
  return h;
}
function meter(i){const r=Math.min(1,i.u/i.l),lv=i.u>=i.l?'over':r>=.8?'warn':'ok';
  return '<div class="mt '+lv+'"><span>'+i.k+'</span><i><span style="width:'+(r*100).toFixed(0)+'%"></span></i><b>'+i.u+' / '+i.l+'</b></div>';}
function clsName(p){const R=rule();if(!R||!R.classes)return '';const c=R.classes.find(c=>c[0]===(p.cls||''))||R.classes[0];return '・'+c[1];}
function clsSelect(v,id){const R=rule();if(!R||!R.classes)return '';
  return '<label class="fld">区分<select id="'+id+'">'+R.classes.map(c=>'<option value="'+c[0]+'"'+(c[0]===(v||R.classes[0][0])?' selected':'')+'>'+c[1]+'</option>').join('')+'</select></label>';}
function playerForm(){
  return '<form class="card" data-form="addp" style="display:flex;flex-direction:column;gap:8px"><div class="grid2" style="grid-template-columns:5.5em minmax(0,1fr)"><label class="fld">背番号<input id="np-no" inputmode="numeric" maxlength="4"></label><label class="fld">名前<input id="np-name" maxlength="16" required></label></div>'+clsSelect('','np-cls')+'<button class="btn primary">投手を追加</button></form>';
}
function playerList(){
  if(!D.players.length)return '';
  return '<div class="hlist" style="margin-top:8px">'+D.players.map(p=>'<button class="hrow" data-act="editp" data-id="'+esc(p.id)+'"><span>'+esc(label(p))+'<small>'+esc(clsName(p).slice(1))+'</small></span><span class="muted">編集</span></button>').join('')+'</div>';
}

function count(){
  if(!D.players.length)return '<section class="card"><h2>先に投手を登録してください</h2></section>'+playerForm();
  const L=D.live;
  if(!L){
    return '<form class="card" data-form="start" style="display:flex;flex-direction:column;gap:10px"><h2>試合を始める</h2>'+
      '<div class="grid2"><label class="fld">日付<input type="date" id="st-date" value="'+today()+'"></label><label class="fld">相手・メモ<input id="st-opp" maxlength="20" placeholder="例：〇〇少年野球"></label></div>'+
      '<div class="fld">先発投手</div><div class="chips" id="st-chips">'+pitcherChips(ui.pick,today(),'pick')+'</div>'+
      '<button class="btn primary">カウントを始める</button></form><p class="muted">けん制や野手への送球は数えません。'+(rule().balk?'ボークでも投げた球は数えます（全軟連の運用）。':'ボークの球を数えるかは、大会要項で確かめてください。')+'</p>';
  }
  const p=pl(L.cur);let h='<div class="live"><div class="lhead"><b>'+md(L.date)+(L.opp?' vs '+esc(L.opp):'')+'</b><button class="btn sm" data-act="finish">試合終了</button></div>';
  h+='<div class="chips" aria-label="投手">'+pitcherChips(L.cur,L.date,'cur')+'</div>';
  if(!p){h+='<p class="empty">投げている投手を選んでください</p></div>';return h;}
  const s=stat(p,L.date),lv=level(s),n=sessN(p.id);
  let st='';
  if(s.rest)st='休養日の投手です（'+md(s.rest.from)+'から投げられます）';
  else if(s.ban)st=s.ban.why.replace('今日',md(L.date));
  else if(s.rem<=0){const over=s.bind.u-s.bind.l;st=s.bind.k+'の上限'+s.bind.l+'球に'+(over>0?'達し、'+over+'球超えています':'達しました')+(rule().finish?'。規定では、その打者との対戦が終わるまで続投が認められています':'');}
  else st=remText(s)+(s.bind?'（'+s.bind.k+'の上限'+s.bind.l+'球）':'');
  h+='<button class="tap '+lv+'" data-act="plus" aria-label="1球数える"><span class="who">'+esc(label(p))+'</span><span class="n">'+n+'</span><span class="plus">タップで ＋1球</span></button>';
  h+='<p class="state '+lv+'">'+esc(st)+'</p>';
  h+='<div class="row"><button class="btn" data-act="minus"'+(L.hist.length?'':' disabled')+'>1球取り消す</button><button class="btn" data-act="adj">球数を修正</button></div>';
  if(s.items.length||s.dayU!==n)h+='<section class="card cmeters"><div class="meters" style="margin:0">'+s.items.map(meter).join('')+'</div>'+(s.dayU!==n?'<p class="muted" style="margin-top:6px">この日の合計 '+s.dayU+'球（ほかの試合を含む）</p>':'')+'</section>';
  const ids=sessIds();
  if(ids.length)h+='<section class="card"><h2>この試合</h2><ul class="sess">'+ids.map(id=>'<li><span>'+esc(label(pl(id)))+'</span><b>'+sessN(id)+'球</b></li>').join('')+'</ul></section>';
  return h+'</div>';
}
function pitcherChips(cur,date,act){
  return D.players.map(p=>{const s=stat(p,date),n=D.live?sessN(p.id):0;
    return '<button type="button" class="chip'+(p.id===cur?' on':'')+(s.blocked&&p.id!==cur?' no':'')+'" data-act="'+act+'" data-id="'+esc(p.id)+'">'+esc(label(p))+'<small>'+(n?n+'球':s.blocked?'不可':s.rem===Infinity?'':'あと'+s.rem)+'</small></button>';}).join('');
}
const sessOut=pid=>D.outings.find(o=>o.sid===D.live.id&&o.pid===pid);
const sessN=pid=>{const o=sessOut(pid);return o?o.n:0;};
const sessIds=()=>D.outings.filter(o=>o.sid===D.live.id&&o.n>0).map(o=>o.pid);

function addPitch(pid,delta){
  const L=D.live;let o=sessOut(pid);
  if(!o){if(delta<0)return;o={id:uid(),sid:L.id,pid,date:L.date,opp:L.opp,n:0};if(L.sample)o.sample=true;D.outings.push(o);}
  o.n=Math.max(0,o.n+delta);if(!o.n)D.outings=D.outings.filter(x=>x!==o);
}
function plus(){
  const L=D.live,p=pl(L&&L.cur);if(!p)return;
  const t=Date.now();if(t-(ui.tapAt||0)<400)return;ui.tapAt=t;   // 指が2回当たったときの二重加算を防ぐ
  const b=level(stat(p,L.date));addPitch(p.id,1);L.hist.push(p.id);save();
  const s=stat(p,L.date),a=level(s);
  if(a!==b&&a==='warn'){vib([80]);toast('上限の8割です：'+remText(s));}
  else if(a!==b&&a==='over'){vib([250,120,250]);toast('上限に達しました'+(rule().finish?'。規定では、その打者との対戦が終わるまで続投が認められています':''));}
  else vib(15);
  render();
}
function minus(){const L=D.live;const pid=L.hist.pop();if(!pid)return;addPitch(pid,-1);L.cur=pid;save();vib([30,60,30]);toast('1球取り消しました（'+label(pl(pid))+' '+sessN(pid)+'球）');render();}

function history(){
  let h='<div class="row"><button class="btn primary" data-act="addo">登板を手で追加</button></div><p class="muted">練習試合や数え忘れた登板もここで入れると、7日間の合計に入ります。</p>';
  const os=D.outings.slice().sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:0);
  if(!os.length)return h+'<p class="empty">まだ登板の記録はありません</p>';
  let last='';h+='<div class="hlist">';
  os.forEach(o=>{if(o.date!==last){last=o.date;h+='<p class="hday">'+md(o.date)+'</p>';}
    h+='<button class="hrow" data-act="edito" data-id="'+esc(o.id)+'"><span>'+esc(label(pl(o.pid)))+(o.opp?'<small>vs '+esc(o.opp)+'</small>':'')+'</span><b>'+o.n+'球</b></button>';});
  return h+'</div>';
}

function settings(){
  let h='<h2>球数ルール</h2>'+ruleList();
  if(D.rule==='custom')h+='<form class="card" data-form="custom" style="display:flex;flex-direction:column;gap:8px"><p class="muted">空欄は「制限なし」です。</p><div class="grid2" style="grid-template-columns:repeat(3,minmax(0,1fr))"><label class="fld">1日<input id="cu-day" inputmode="numeric" value="'+esc(D.custom.day)+'"></label><label class="fld">連続2日<input id="cu-two" inputmode="numeric" value="'+esc(D.custom.two)+'"></label><label class="fld">1週間<input id="cu-week" inputmode="numeric" value="'+esc(D.custom.week)+'"></label></div><button class="btn primary">保存</button></form>';
  h+='<section class="card"><h2>ルールの出典（'+CHECKED+'に確認）</h2><ul class="src">'+
    '<li>学童・中学軟式：全日本軟式野球連盟「2026年 競技者必携改訂について」。学童部は1週間210球以内（4年生以下180球）が新設、少年部は1週間350球以内を追加。 <a href="https://jsbb.or.jp/docs/ef12bb25f222e15e423c170cdf1cc501576ca00d.pdf">PDF</a></li>'+
    '<li>高校：日本高野連は「1週間500球」を2025年度から正式な高校野球特別規則にしました。規定では、登板中に500球に達したら、その打者との対戦が終わるまで投げられ、降板した投手は再登板できません。アプリは500球に達した投手を「投げられない」と表示し、選ぶときに確認を出しますが、再登板を止めはしません。対象は公式大会で、1週間は大会の日程で数えます（アプリは直近7日間の参考値）。</li>'+
    '<li>ボーイズ：2022年のガイドライン。1日80球、連続する2日間で120球以内。連続2日間で80球を超えたら3日目は投球禁止、3連投は1日40球以内、4連投は禁止。</li>'+
    '<li>リトルリーグ：1日の上限はメジャー85球・マイナー75球・インターメディエート95球。休養日は世界リトルリーグの規定（21〜35球で1日、36〜50球で2日、51〜65球で3日、66球以上で4日）で計算しています。</li>'+
    '<li>「1週間」は、その日を含む直近7日間で計算しています。大会によって数え方や上限が違うことがあるので、大会要項を確かめてください。</li></ul></section>';
  h+='<section class="card" style="display:flex;flex-direction:column;gap:8px"><h2>データ</h2><p class="muted">記録はこのスマホのブラウザに保存します。LINEで共有したとき、AI相談の文をAIアプリに渡したとき、控えファイルを送ったときは、自分が選んだ相手に内容が渡ります。機種変更やもしもの時のために、控えをとっておけます。<a href="help.html#data" target="_blank" rel="noopener" style="color:var(--accent)">データの扱いをくわしく</a></p>'+
    '<div class="row"><button class="btn" data-act="export">控えを作る</button><label class="btn" style="display:flex;align-items:center;justify-content:center">控えで置き換える<input type="file" accept="application/json,.json" id="imp" hidden></label></div>'+
    '<button class="btn danger" data-act="wipe">すべての記録を消す</button></section>';
  h+='<section class="card" style="display:flex;flex-direction:column;gap:8px"><h2>使い方</h2><div class="row"><a class="btn" href="help.html" target="_blank" rel="noopener" style="display:flex;align-items:center;justify-content:center;text-decoration:none;color:var(--ink)">使い方ページ</a><button class="btn" data-act="tour">チュートリアル</button></div>'+(D.players.some(p=>p.sample)?'<button class="btn" data-act="sdel">見本のデータを消す</button>':'')+'</section>';
  return h;
}

/* ---------- AIに起用を相談：上限や休養日はアプリが計算し、AIはその範囲で起用を組み立てるだけ ---------- */
const CQ=[
  {k:'plan',l:'予定の試合の起用を組みたい',q:()=>'下の「予定」の試合を、全員が球数ルールの範囲に収まるように戦うには、どの投手を、どの試合に、何球くらいをめやすに投げさせればよいですか？起用案を2つ示してください。'},
  {k:'ace',l:'大事な試合に投手を残したい',q:()=>'いちばん大事な試合（予定のメモと「条件」を見てください）で、中心の投手が十分な球数を投げられる状態に残しつつ、それまでの試合をどう回すか、起用案を示してください。'},
  {k:'share',l:'登板機会をかたよらせたくない',q:()=>'登板がかたよらないように、予定の試合で投手を回す案を示してください。直近の登板が少ない投手にも、無理のない範囲で機会をつくってください。'},
  {k:'free',l:'自分で書く',q:()=>''}];
const HOW=['1. 起用案（試合ごとに、先発と継投の順番、各投手の球数のめやす）','2. ルールの確認表（投手ごと・日ごとの予定球数と、1日・連続2日・1週間の上限までの残り）','3. 予定がくずれたとき（先発が早く崩れた、試合が長引いた）の代わりの手','4. 気をつけること（1つ）'];
// 月〜金：その週の土日／土：今日と明日／日：次の週の土日
function nextWeekend(){const d=localDate(today()),w=d?d.getDay():new Date().getDay(),sat=addDays(today(),(6-w+7)%7);return [{d:sat,n:1,m:''},{d:addDays(sat,1),n:1,m:''}];}
function cq(){if(!D.cq||!Array.isArray(D.cq.games))D.cq={q:'plan',games:nextWeekend(),feel:'',free:'',hide:true,ex:[]};
  // 過ぎた予定は消し、空になったら次の週末を入れる
  D.cq.games=D.cq.games.filter(g=>g&&g.d&&g.d>=today());if(!D.cq.games.length)D.cq.games=nextWeekend();return D.cq;}
const letter=i=>{let s='';i++;while(i>0){i--;s=String.fromCharCode(65+i%26)+s;i=Math.floor(i/26);}return s;};
function ruleLines(){const R=rule(),L=[];if(!R)return L;
  L.push('- 団体：'+R.name);
  if(D.rule==='custom'){const c=D.custom;L.push('- 上限：1日'+(c.day?c.day+'球':'なし')+'、連続2日'+(c.two?c.two+'球':'なし')+'、1週間'+(c.week?c.week+'球':'なし'));}
  else if(D.rule==='gakudo')L.push('- 上限：1日70球・1週間210球。4年生以下は1日60球・1週間180球');
  else if(D.rule==='boys')L.push('- 上限：1日80球、連続する2日間で120球','- 連続する2日間で80球を超えたら、3日目は投げられない。3日続けて投げる日は、その日40球まで。4日続けて投げることはできない');
  else if(D.rule==='little')L.push('- 1日の上限：メジャー85球、マイナー75球、インターメディエート95球','- 休養日：1日に21〜35球で1日、36〜50球で2日、51〜65球で3日、66球以上で4日（20球以下は休養日なし）。たとえば土曜に40球なら、日・月が休みで火曜から投げられる');
  else L.push('- 上限：'+R.desc);
  L.push('- 1日はその日の合計（1日2試合なら2試合の合計）。連続2日は前日とその日の合計。1週間はその日を含む直近7日間の合計。');
  if(R.finish)L.push('- 試合中に上限に達したら、その打者の打撃が終わるまでは投げられる。');
  return L;}
function cqText(){
  const o=cq(),c=CQ.find(x=>x.k===o.q)||CQ[0],now=today();
  const name=(p,i)=>o.hide?'投手'+letter(i):label(p);
  const mask=t=>{t=String(t||'');if(!o.hide)return t;D.players.map((p,i)=>[p.name,'投手'+letter(i)]).filter(x=>x[0].length>=2).sort((a,b)=>b[0].length-a[0].length).forEach(x=>{t=t.split(x[0]).join(x[1]);});return t;};
  const q=(o.q==='free'?mask(o.free.trim()):c.q())||'下の予定と記録から、投手の起用について気づくことを教えてください。';
  // 同じ日の予定は1行にまとめる（1日の上限は、その日の試合の合計にかかるため）
  const G=[];o.games.slice().sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0).forEach(g=>{const x=G.find(y=>y.d===g.d);if(x){x.n+=g.n;if(g.m)x.m=x.m?x.m+'・'+g.m:g.m;}else G.push({d:g.d,n:g.n,m:g.m});});
  const L=['あなたは少年野球チームの監督・コーチの、投手起用の参謀です。下の「記録」は、球数カウントアプリ PitchCount が記録した登板と、団体の球数ルールから計算したものです。',
    '','# 守ってほしいこと',
    '- 球数の上限と休養日は、下の「ルール」と「投手ごとの状況」の数字を使ってください。予定日に投げられる最大球数はアプリが計算済みです。案の中で前の試合に投げさせた分を差し引くときだけ、ルールに従って計算し、確認表に式を残してください。',
    '- 上限ぎりぎりまで投げさせる案ではなく、余裕を残した案にしてください（上限の8割をめやすに）。',
    '- 肩・ひじの痛みや疲れの判断はしないでください。体調に不安がある選手は、監督・コーチが起用から外す前提です。',
    '- 「今回は起用しない」投手は、案に入れないでください。',
    '- 記録にないこと（投手の実力・相手の強さ・天気など）は推測しないでください。必要なら、何がわかれば案が変わるかを書いてください。',
    '- 選手は子どもです。日本語で、全体で500〜700字に。'];
  L.push('','# 相談したいこと',q);
  const feel=mask(String(o.feel||'').trim());if(feel)L.push('','（監督・コーチからの条件・悩み）「'+feel+'」');
  if(o.q!=='free')L.push('','# 答え方',...HOW);
  L.push('','# 記録','## ルール',...ruleLines());
  L.push('','## 予定（今日は'+md(now)+'）');
  if(G.length)G.forEach(g=>L.push('- '+md(g.d)+'：'+g.n+'試合'+(g.m?'（'+mask(g.m)+'）':'')+(g.n>1?'。同じ日の試合の球数は合計して1日の上限に数える':'')));else L.push('- 予定の入力なし');
  const from=addDays(G.length&&G[0].d<now?G[0].d:now,-6);   // 予定が先でも、直近7日間の登板は必ず入れる
  L.push('','## 投手ごとの状況（アプリで計算）','「予定日に投げられる最大球数」は、それまでに投げなかった場合の、その日の試合を合計した最大の球数です。'+(o.hide?'選手の名前は伏せています。':''));
  D.players.forEach((p,i)=>{const cls=clsName(p).slice(1);
    if(o.ex.indexOf(p.id)>=0){L.push('- '+name(p,i)+(cls?'（'+cls+'）':'')+'：今回は起用しない');return;}
    const os=D.outings.filter(x=>x.pid===p.id&&x.date>=from&&x.date<=now).sort((a,b)=>a.date<b.date?-1:1),by={};
    os.forEach(x=>{by[x.date]=(by[x.date]||0)+x.n;});
    const rec=Object.keys(by).map(d=>md(d)+' '+by[d]+'球').join('、');
    L.push('- '+name(p,i)+(cls?'（'+cls+'）':'')+'：直近の登板 '+(rec||'なし')+(rec?'（計'+os.reduce((a,x)=>a+x.n,0)+'球）':''));
    if(G.length)L.push('  予定日に投げられる最大球数：'+G.map(g=>{const s=stat(p,g.d);return md(g.d)+' '+(s.blocked?'投げられない（'+mask(why(p,s,g.d)||'上限')+'）':s.rem===Infinity?'制限なし':s.rem+'球'+(s.bind&&s.bind.k==='3連投'?'（3連投の日）':''));}).join('、'));});
  return L.join('\n');
}
function consultHTML(){
  if(!D.players.length||!rule())return '';
  const o=cq(),txt=ui.cqEdited!=null?ui.cqEdited:cqText();
  let h='<section class="consult"><h2>AIに起用を相談</h2><div class="chips">'+CQ.map(x=>'<button class="chip'+(o.q===x.k?' on':'')+'" data-act="cq" data-v="'+x.k+'" aria-pressed="'+(o.q===x.k)+'">'+esc(x.l)+'</button>').join('')+'</div>';
  if(o.q==='free')h+='<label class="fld" for="cq-free">相談したいこと<textarea id="cq-free" rows="3" maxlength="300" placeholder="例：土曜に2試合あるとき、誰を2試合目に残せばいい？">'+esc(o.free)+'</textarea></label>';
  h+='<p class="lab">予定の試合</p><div class="sched">'+o.games.map((g,i)=>'<div class="sg"><input type="date" data-cg="d" data-i="'+i+'" value="'+esc(g.d)+'" min="'+today()+'" aria-label="試合の日"><select data-cg="n" data-i="'+i+'" aria-label="試合数"><option value="1"'+(g.n==1?' selected':'')+'>1試合</option><option value="2"'+(g.n==2?' selected':'')+'>2試合</option><option value="3"'+(g.n==3?' selected':'')+'>3試合</option></select><input data-cg="m" data-i="'+i+'" maxlength="12" placeholder="メモ（例：準決勝）" value="'+esc(g.m)+'" aria-label="メモ"><button data-act="cqdel" data-i="'+i+'" aria-label="この予定を消す">×</button></div>').join('')+'</div>'+
    (o.games.length<7?'<button class="btn sm" data-act="cqadd" style="align-self:flex-start">＋ 試合の日を追加</button>':'');
  h+='<p class="lab">今回は投げさせない投手（タップで外す）</p><div class="chips">'+D.players.map(p=>'<button class="chip'+(o.ex.indexOf(p.id)>=0?' ex':'')+'" data-act="cqex" data-id="'+esc(p.id)+'" aria-pressed="'+(o.ex.indexOf(p.id)>=0)+'">'+esc(label(p))+'</button>').join('')+'</div>';
  h+='<input id="cq-feel" class="cqin" maxlength="80" aria-label="条件・悩み" placeholder="条件・悩み（例：日曜の決勝は田中を先発にしたい）" value="'+esc(o.feel)+'">';
  h+='<label class="ck"><input type="checkbox" id="cq-hide"'+(o.hide?' checked':'')+'> 選手の名前を伏せる（「投手A」などとして渡す）</label>';
  h+='<textarea id="cq-text" class="cqtext" rows="6" aria-label="AIへの質問文">'+esc(txt)+'</textarea>'+
    '<button class="btn primary wide" data-act="cqsend">質問文をコピーして、AIアプリに送る</button><p class="aimsg" role="status">'+esc(ui.cqMsg||'')+'</p>'+
    '<p class="muted">質問と、投手ごとの直近の登板・予定日に投げられる最大球数・団体のルールをまとめた相談用の文章を作ります。上限や休養日はこのアプリが計算した数字を渡します。AIの案は、起用する前にこの画面で確かめてください。<b>肩やひじに痛み・違和感がある選手は、AIに相談せず、投げさせないでください。</b></p></section>';
  return h;
}
function cqRefresh(){save();if(ui.cqEdited==null){const t=$('#cq-text');if(t)t.value=cqText();}}
// shared/share.v1.js が読み込めないときの予備（今までのコピー処理）
async function copyText(t){
  try{if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(t);return true;}}catch(e){}
  try{const a=document.createElement('textarea');a.value=t;a.setAttribute('readonly','');a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();a.setSelectionRange(0,t.length);
    const ok=document.execCommand('copy');a.remove();return ok;}catch(e){return false;}}
function cqSend(){
  const o=cq();if(o.q==='free'&&!String(o.free||'').trim()&&ui.cqEdited==null){toast('相談したいことを書いてください');return;}
  if(o.q!=='free'&&!o.games.length){toast('予定の試合を入れてください');return;}
  const ta=$('#cq-text'),t=ta?ta.value:cqText(),cp=(window.DTShare&&typeof window.DTShare.copy==='function')?window.DTShare.copy(t):copyText(t),say=m=>{ui.cqMsg=m;const e=$('.consult .aimsg');if(e)e.textContent=m;};
  const inFrame=window.self!==window.top;
  // TapScore と同じ：共有画面（AIアプリを選ぶ）だけ。共有画面がない環境ではコピーして貼ってもらう
  // iframe の中では共有しない（今までどおり）。共有はボタンを押したその流れの中で始める
  if(!inFrame&&navigator.share){
    if(window.DTShare&&typeof window.DTShare.share==='function'){window.DTShare.share({text:t}).then(async r=>{
      if(r==='shared')say((await cp)?'質問文はコピー済みです。AIアプリに文章が入っていないときは、貼り付けてください。':'');
      else if(r==='cancelled')say((await cp)?'質問文をコピーしました。':'');
      else say((await cp)?'質問文をコピーしました。AIアプリに貼り付けてください。':'質問文を長押しでコピーして、AIアプリに貼り付けてください。');});return;}
    // shared/share.v1.js が読み込めないときの予備（今までの共有処理）
    navigator.share({text:t}).then(async()=>say((await cp)?'質問文はコピー済みです。AIアプリに文章が入っていないときは、貼り付けてください。':''),
      async e=>{if(e&&e.name==='AbortError'){say((await cp)?'質問文をコピーしました。':'');return;}say((await cp)?'質問文をコピーしました。AIアプリに貼り付けてください。':'質問文を長押しでコピーして、AIアプリに貼り付けてください。');});return;}
  cp.then(ok=>say(ok?'質問文をコピーしました。AIアプリ（ChatGPT・Claudeなど）に貼り付けてください。':'質問文を選んでコピーし、AIアプリに貼り付けてください。'));
}

/* ---------- 見本データ（チュートリアル用。sample の印で、自分の記録と分けて消せる） ---------- */
function sampleAdd(){
  if(D.players.some(p=>p.sample))return;
  const cl=(rule()&&rule().classes)||null,mk=(name,no,c)=>({id:uid(),name,no,cls:c||'',sample:true});
  const a=mk('見本 大西','1',cl?cl[0][0]:''),b=mk('見本 森田','10',cl?cl[0][0]:''),c=mk('見本 川村','11',cl&&cl[1]?cl[1][0]:''),t=today(),L=lim(b);
  D.players.push(a,b,c);
  D.outings.push({id:uid(),pid:a.id,date:addDays(t,-3),n:50,opp:'見本の試合',sample:true},{id:uid(),pid:a.id,date:addDays(t,-1),n:45,opp:'見本の試合',sample:true},
    {id:uid(),pid:b.id,date:t,n:L.day||L.week||80,opp:'見本の試合',sample:true},{id:uid(),pid:c.id,date:addDays(t,-2),n:35,opp:'見本の試合',sample:true});
  save();
}
function sampleDel(){
  const ids=new Set(D.players.filter(p=>p.sample).map(p=>p.id));
  D.players=D.players.filter(p=>!p.sample);D.outings=D.outings.filter(o=>!o.sample&&!ids.has(o.pid));
  if(D.live&&(D.live.sample||ids.has(D.live.cur)))D.live=null;
  if(D.cq)D.cq.ex=D.cq.ex.filter(x=>!ids.has(x));
  save();toast('見本を消しました');ui.view='board';render();
}

/* ---------- チュートリアル：画面の部分を光らせて、1つずつ案内する ---------- */
const TOUR=[
  {v:'board',sel:'.plist .pc',t:'登板可否ボード',b:'投手ごとに、この日あと何球投げられるかが大きく出ます。下のメーターは、1日・1週間などの上限に対して、今どこまで投げたかです。'},
  {v:'board',sel:'.plist .pc.over',t:'投げられない投手',b:'上限に達した投手や休養日の投手は赤くなり、理由と「次は何日から」が出ます。'},
  {v:'board',sel:'.dbar',t:'先の日も確かめられる',b:'◀ ▶ で日付を送ると、明日や週末に誰が何球投げられるかがわかります。'},
  {v:'count',live:1,sel:'.tap',do:1,t:'1球ずつタップ',b:'試合中は、投げるたびにこのボタンをタップします。何回か押してみてください。上限の8割で黄色、上限で赤になり、振動でも知らせます。'},
  {v:'count',live:1,sel:'.live .row',t:'まちがえたとき',b:'押しすぎたら「1球取り消す」。まとめて直すときは「球数を修正」。'},
  {v:'count',live:1,sel:'.live .chips',t:'投手交代',b:'次の投手の名前をタップするだけです。投手ごとの球数は別々に数えます。'},
  {v:'count',live:1,sel:'.cmeters',t:'今日と1週間の残り',b:'この投手が今日・1週間であと何球投げられるかを、メーターで確かめられます。'},
  {v:'count',live:1,sel:'button[data-act="finish"]',t:'試合終了',b:'試合が終わったら押します。投手ごとの球数と次に投げられる日をまとめた文章ができ、LINEで送れます。'},
  {v:'board',sel:'.consult .chips',t:'AIに起用を相談',b:'週末の連戦の前に。予定の試合と投げられる球数をまとめた相談文を作り、ChatGPTなどのAIに渡せます。'},
  {end:1,t:'体験はここまでです',b:'見本のデータを消して、自分のチームの投手を登録しましょう。使い方は、画面上の「使い方」からいつでも見られます。'}];
function tourStart(){
  if(!rule()){toast('先に団体のルールを選んでください');return;}
  sampleAdd();closeSheet();
  // 自分の試合を数えている途中なら、カウント画面の案内は飛ばす（自分の記録に見本の球を入れない）
  const steps=TOUR.filter(x=>!x.live||!D.live||D.live.sample);
  ui.tour={steps,i:0,dir:1};tourShow();
}
function tourShow(){
  const T=ui.tour;if(!T)return;const st=T.steps[T.i];
  if(st.live&&!D.live){const a=D.players.find(p=>p.sample)||D.players[0];D.live={id:uid(),date:today(),opp:'見本の試合',cur:a.id,hist:[],sample:true};save();}
  if(st.v&&ui.view!==st.v){ui.view=st.v;if(st.v==='board')ui.date=today();}
  render();
  // 光らせる場所が画面にないとき（投げられない投手がいない など）は、その案内を飛ばす
  if(st.sel&&!$(st.sel)){const n=T.i+T.dir;if(n>=0&&n<T.steps.length){T.i=n;tourShow();return;}}
  const el=st.sel&&$(st.sel);if(el)el.scrollIntoView({block:'center',behavior:'instant'});
  tourPlace();
}
function tourGo(d){const T=ui.tour;if(!T)return;const n=T.i+d;if(n<0||n>=T.steps.length)return tourEnd();T.i=n;T.dir=d;tourShow();}
function tourEnd(){
  ui.tour=null;const o=$('#tour');if(o)o.remove();
  if(D.live&&D.live.sample){D.live=null;save();}
  ui.view='board';ui.date=today();render();scrollTo(0,0);
}
function tourPlace(){
  const T=ui.tour;if(!T)return;const st=T.steps[T.i],el=st.sel?$(st.sel):null;
  let o=$('#tour');if(!o){o=document.createElement('div');o.id='tour';document.body.appendChild(o);}
  o.className=st.do?'do':'';
  const btns=st.end?'<button class="link" data-act="tend">見本を残して見る</button><button class="btn primary" data-act="sdel">見本を消して始める</button>'
    :'<button class="link" data-act="tend">やめる</button>'+(T.i?'<button class="btn" data-act="tback">戻る</button>':'')+'<button class="btn primary" data-act="tnext">'+(T.i===T.steps.length-2?'おわり':'次へ')+'</button>';
  const card='<div class="tcard" role="dialog" aria-live="polite"><span class="tn">'+(T.i+1)+' / '+T.steps.length+'</span><h3>'+esc(st.t)+'</h3><p>'+esc(st.b)+'</p><div class="tbar">'+btns+'</div></div>';
  if(!el){o.innerHTML='<div class="tmask dim"></div>'+card;const c=o.querySelector('.tcard');c.style.top='28%';return;}
  const r=el.getBoundingClientRect(),pd=6,H=innerHeight;
  o.innerHTML=(st.do?'':'<div class="tmask"></div>')+'<div class="tspot" style="top:'+(r.top-pd)+'px;left:'+(r.left-pd)+'px;width:'+(r.width+pd*2)+'px;height:'+(r.height+pd*2)+'px"></div>'+card;
  const c=o.querySelector('.tcard'),ch=c.offsetHeight;
  if(r.bottom+pd+12+ch<=H)c.style.top=(r.bottom+pd+12)+'px';
  else if(r.top-pd-12-ch>=0)c.style.top=(r.top-pd-12-ch)+'px';
  else c.style.bottom='12px';
}

/* ---------- シート（確認・編集） ---------- */
function sheet(html){const s=$('#sheet');s.innerHTML='<div class="panel" role="dialog" aria-modal="true">'+html+'</div>';s.hidden=false;const f=s.querySelector('input');if(f)setTimeout(()=>f.focus(),50);}
function closeSheet(){$('#sheet').hidden=true;$('#sheet').innerHTML='';ui.sheet=null;}
function confirmSheet(msg,yes,fn,danger){ui.sheet={fn};sheet('<h3>'+esc(msg)+'</h3><div class="row"><button class="btn" data-act="close">やめる</button><button class="btn '+(danger?'danger':'primary')+'" data-act="yes">'+esc(yes)+'</button></div>');}
function shareSheet(text){
  ui.sheet={text};
  sheet('<h3>共有する</h3><textarea rows="8" readonly>'+esc(text)+'</textarea><div class="row"><a class="btn linebtn" href="https://line.me/R/share?text='+encodeURIComponent(text)+'" target="_blank" rel="noopener">LINEで送る</a><button class="btn" data-act="copy">コピー</button></div><button class="btn" data-act="close">閉じる</button>');
}

function boardText(d){return '【登板可否】'+md(d)+'\n'+D.players.map(p=>{const s=stat(p,d);
  return label(p)+'：'+(s.blocked?'投げられない'+(s.rest?'（'+md(s.rest.from)+'から）':(()=>{const n=next(p,d);return n?'（'+md(n.d)+'から）':'';})()):remText(s));}).join('\n')+'\n（'+shortRule()+'のルール・PitchCount）';}
function gameText(L){return '【球数】'+md(L.date)+(L.opp?' vs '+L.opp:'')+'\n'+D.outings.filter(o=>o.sid===L.id).map(o=>{const p=pl(o.pid),s=stat(p,L.date),n=next(p,L.date);
  return label(p)+' '+o.n+'球'+(n?'（次は'+md(n.d)+'から'+(n.rem===Infinity?'':'最大'+n.rem+'球')+'）':'');}).join('\n')+'\n（PitchCount）';}

let wake=null;
async function keepAwake(){try{if(!navigator.wakeLock||wake||document.visibilityState!=='visible')return;wake=await navigator.wakeLock.request('screen');wake.addEventListener('release',()=>{wake=null;});}catch(e){}}
function releaseWake(){if(wake){const w=wake;wake=null;try{w.release().catch(()=>{});}catch(e){}}}
document.addEventListener('visibilitychange',()=>{if(D.live&&ui.view==='count')keepAwake();});

/* ---------- 操作 ---------- */
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act,id=b.dataset.id,v=b.dataset.v;
  if(a==='tab'){ui.view=v;render();scrollTo(0,0);}
  else if(a==='rule'){D.rule=v;save();if(ui.view!=='settings')ui.view='board';toast(RULES[v].name+'のルールにしました');render();}
  else if(a==='day'){ui.date=v==='0'?today():addDays(ui.date,+v);render();}
  else if(a==='pick'){document.querySelectorAll('[data-act="pick"]').forEach(x=>x.classList.toggle('on',x===b));ui.pick=id;
    const p=pl(id),dt=($('#st-date')||{}).value||today(),s=stat(p,dt);if(s.blocked)toast(label(p)+'はこの日は投げられません：'+(why(p,s,dt)||'上限に達しています'));}
  else if(a==='cur'){if(id===D.live.cur)return;const p=pl(id),s=stat(p,D.live.date);
    const go=()=>{D.live.cur=id;save();render();const t=stat(p,D.live.date);toast(label(p)+'：この日'+t.dayU+'球・'+(t.blocked?'投げられない':remText(t)));};
    if(s.blocked)confirmSheet(label(p)+'は投げられない状態です（'+(why(p,s,D.live.date)||'上限に達しています')+'）。記録を直すときなどに限って、投手にしますか？','投手にする',go);else go();}
  else if(a==='cq'){cq().q=v;ui.cqEdited=null;ui.cqMsg='';save();render();if(v==='free'){const t=$('#cq-free');if(t)t.focus();}}
  else if(a==='cqex'){const o=cq(),i=o.ex.indexOf(id);if(i>=0)o.ex.splice(i,1);else o.ex.push(id);ui.cqEdited=null;save();render();}
  else if(a==='cqadd'){const o=cq(),last=o.games.length?o.games[o.games.length-1].d:today();o.games.push({d:addDays(last,1),n:1,m:''});ui.cqEdited=null;save();render();}
  else if(a==='cqdel'){cq().games.splice(+b.dataset.i,1);ui.cqEdited=null;save();render();}
  else if(a==='cqsend')cqSend();
  else if(a==='tour')tourStart();
  else if(a==='tnext')tourGo(1);
  else if(a==='tback')tourGo(-1);
  else if(a==='tend')tourEnd();
  else if(a==='sdel'){if(ui.tour){sampleDel();tourEnd();}else confirmSheet('見本の投手と記録を消しますか？自分で入れた記録は消えません。','見本を消す',sampleDel,true);}
  else if(a==='plus')plus();
  else if(a==='minus')minus();
  else if(a==='adj'){const p=pl(D.live.cur);if(!p)return;ui.sheet={adj:p.id};
    sheet('<h3>'+esc(label(p))+'の球数を直す</h3><label class="fld">この試合の球数<input id="adj-n" type="number" inputmode="numeric" min="0" max="300" value="'+sessN(p.id)+'"></label><div class="row"><button class="btn" data-act="close">やめる</button><button class="btn primary" data-act="adjok">直す</button></div>');}
  else if(a==='adjok'){const n=Math.max(0,Math.min(300,parseInt($('#adj-n').value,10)||0)),pid=ui.sheet.adj,cur=sessN(pid);addPitch(pid,n-cur);D.live.hist=D.live.hist.filter(x=>x!==pid);save();closeSheet();toast('球数を'+n+'球にしました');render();}
  else if(a==='finish'){const L=D.live;
    confirmSheet('試合終了にしますか？（記録は履歴に残ります）','試合終了',()=>{const t=gameText(L);D.live=null;save();ui.view='board';ui.date=L.date;render();if(D.outings.some(o=>o.sid===L.id))shareSheet(t);});}
  else if(a==='shareBoard')shareSheet(boardText(ui.date));
  else if(a==='copy'){const t=$('#sheet textarea');
    if(window.DTShare&&typeof window.DTShare.copy==='function'){
      // コピーできなかったときは、シートの文字を選んだまま残す（長押しでコピーできるように）
      const ok=await window.DTShare.copy(ui.sheet.text,{fallbackElement:t});
      toast(ok?'コピーしました':'文字を選びました。長押しでコピーしてください');
    }else{try{await navigator.clipboard.writeText(ui.sheet.text);toast('コピーしました');}catch(_){t.select();toast('文字を選びました。長押しでコピーしてください');}}}
  else if(a==='close')closeSheet();
  else if(a==='yes'){const f=ui.sheet&&ui.sheet.fn;closeSheet();f&&f();}
  else if(a==='editp'){const p=pl(id);ui.sheet={pid:id};
    sheet('<h3>投手を編集</h3><div class="grid2" style="grid-template-columns:5.5em minmax(0,1fr)"><label class="fld">背番号<input id="ep-no" inputmode="numeric" maxlength="4" value="'+esc(p.no)+'"></label><label class="fld">名前<input id="ep-name" maxlength="16" value="'+esc(p.name)+'"></label></div>'+clsSelect(p.cls,'ep-cls')+
      '<div class="row"><button class="btn" data-act="close">やめる</button><button class="btn primary" data-act="epok">保存</button></div><button class="btn danger" data-act="delp">この投手を削除</button>');}
  else if(a==='epok'){const p=pl(ui.sheet.pid),nm=$('#ep-name').value.trim();if(!nm){toast('名前を入れてください');return;}p.name=nm;p.no=$('#ep-no').value.trim();const c=$('#ep-cls');if(c)p.cls=c.value;save();closeSheet();render();}
  else if(a==='delp'){const p=pl(ui.sheet.pid);confirmSheet(label(p)+'を削除しますか？登板の記録も消えます。','削除する',()=>{D.players=D.players.filter(x=>x!==p);D.outings=D.outings.filter(o=>o.pid!==p.id);if(D.live&&D.live.cur===p.id)D.live.cur=null;if(D.live)D.live.hist=D.live.hist.filter(x=>x!==p.id);save();render();},true);}
  else if(a==='addo'){if(!D.players.length){toast('先に投手を登録してください');return;}ui.sheet={};
    sheet('<h3>登板を追加</h3><div class="grid2"><label class="fld">日付<input type="date" id="ao-date" value="'+today()+'"></label><label class="fld">球数<input id="ao-n" type="number" inputmode="numeric" min="1" max="300"></label></div><label class="fld">投手<select id="ao-p">'+D.players.map(p=>'<option value="'+esc(p.id)+'">'+esc(label(p))+'</option>').join('')+'</select></label><label class="fld">相手・メモ<input id="ao-opp" maxlength="20"></label><div class="row"><button class="btn" data-act="close">やめる</button><button class="btn primary" data-act="aook">追加</button></div>');}
  else if(a==='aook'){const n=parseInt($('#ao-n').value,10),d=$('#ao-date').value;if(!(n>0&&n<=300)||!d){toast('日付と球数を入れてください');return;}
    D.outings.push({id:uid(),pid:$('#ao-p').value,date:d,n,opp:$('#ao-opp').value.trim()});save();closeSheet();toast('追加しました');render();}
  else if(a==='edito'){const o=D.outings.find(x=>x.id===id);if(!o)return;ui.sheet={oid:id};
    sheet('<h3>'+esc(label(pl(o.pid)))+'　'+md(o.date)+'</h3><div class="grid2"><label class="fld">日付<input type="date" id="eo-date" value="'+o.date+'"></label><label class="fld">球数<input id="eo-n" type="number" inputmode="numeric" min="1" max="300" value="'+o.n+'"></label></div><label class="fld">相手・メモ<input id="eo-opp" maxlength="20" value="'+esc(o.opp||'')+'"></label><div class="row"><button class="btn" data-act="close">やめる</button><button class="btn primary" data-act="eook">保存</button></div><button class="btn danger" data-act="delo">この登板を削除</button>');}
  else if(a==='eook'){const o=D.outings.find(x=>x.id===ui.sheet.oid),n=parseInt($('#eo-n').value,10),d=$('#eo-date').value;if(!(n>0&&n<=300)||!d){toast('日付と球数を入れてください');return;}
    o.n=n;o.opp=$('#eo-opp').value.trim();if(!(D.live&&o.sid===D.live.id))o.date=d;save();closeSheet();render();}
  else if(a==='delo'){const oid=ui.sheet.oid;confirmSheet('この登板を削除しますか？','削除する',()=>{const o=D.outings.find(x=>x.id===oid);D.outings=D.outings.filter(x=>x.id!==oid);if(D.live&&o)D.live.hist=D.live.hist.filter(x=>x!==o.pid||o.sid!==D.live.id);save();render();},true);}
  else if(a==='export'){const txt=JSON.stringify({app:'PitchCount',v:1,at:Date.now(),data:D}),name='pitchcount-'+today()+'.json';
    // スマホ：TapScore と同じく共有画面（Googleドライブ・iCloud・LINEのKeepなど）へ送る
    // iframe の中では共有しない・タッチ端末だけ共有（今までどおりの判定）
    if(window.self===window.top&&matchMedia('(pointer:coarse)').matches){const f=new File([txt],name,{type:'application/json'});
      if(window.DTShare&&typeof window.DTShare.share==='function'){
        const r=await window.DTShare.share({files:[f],title:'PitchCountの控え'});
        if(r==='shared'){toast('控えのファイルを送りました。ドライブやLINEのKeepなどに保存しておいてください');return;}
        if(r==='cancelled')return;
        if(r==='failed'){toast('送れませんでした。もう一度お試しください');return;}
        // unsupported（共有がない・canShare が false）は今までどおりファイル保存に進む
      }else if(navigator.canShare){try{
        if(navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:'PitchCountの控え'});toast('控えのファイルを送りました。ドライブやLINEのKeepなどに保存しておいてください');}
          catch(e2){if(!(e2&&e2.name==='AbortError'))toast('送れませんでした。もう一度お試しください');}return;}}catch(_){}}}
    let ok=false;try{const u=URL.createObjectURL(new Blob([txt],{type:'application/json'})),l=document.createElement('a');l.href=u;l.download=name;document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);ok=true;}catch(_){}
    ui.sheet={text:txt};sheet('<h3>控え</h3><p class="muted">'+(ok?'ファイルを保存しました。保存されないときは、下の文字をコピーしてメモなどに残してください。':'下の文字をコピーして、メモなどに残してください。')+'</p><textarea rows="5" readonly>'+esc(txt)+'</textarea><div class="row"><button class="btn" data-act="copy">コピー</button><button class="btn" data-act="close">閉じる</button></div>');}
  else if(a==='wipe')confirmSheet('すべての投手と記録を消しますか？元に戻せません。','すべて消す',()=>{D={v:1,rule:D.rule,custom:D.custom,players:[],outings:[],live:null};save();ui.view='board';render();},true);
});
document.addEventListener('submit',e=>{
  e.preventDefault();const f=e.target.dataset.form;
  if(f==='addp'){const nm=$('#np-name').value.trim();if(!nm)return;const c=$('#np-cls');D.players.push({id:uid(),name:nm,no:$('#np-no').value.trim(),cls:c?c.value:''});save();toast(nm+'を追加しました');render();const i=$('#np-name');if(i)i.focus();}
  else if(f==='start'){const pid=ui.pick||(D.players.length===1?D.players[0].id:null),date=$('#st-date').value||today(),opp=$('#st-opp').value.trim();
    const go=()=>{D.live={id:uid(),date,opp,cur:pid,hist:[]};ui.pick=null;save();render();},p=pl(pid),st=p&&stat(p,date);
    if(st&&st.blocked)confirmSheet(label(p)+'は'+md(date)+'に投げられない状態です（'+(why(p,st,date)||'上限に達しています')+'）。このまま先発にしますか？','先発にする',go);else go();}
  else if(f==='custom'){const g=id=>{const n=parseInt($(id).value,10);return n>0?String(Math.min(999,n)):'';};D.custom={day:g('#cu-day'),two:g('#cu-two'),week:g('#cu-week')};save();toast('上限を保存しました');render();}
});
document.addEventListener('input',e=>{const el=e.target;if(!D.cq)return;
  if(el.id==='cq-feel'){D.cq.feel=el.value;cqRefresh();}
  else if(el.id==='cq-free'){D.cq.free=el.value;cqRefresh();}
  else if(el.id==='cq-text'){ui.cqEdited=el.value;}   // 質問文を自分で直したら、その文章を送る
  else if(el.dataset.cg==='m'){const g=D.cq.games[+el.dataset.i];if(g){g.m=el.value;cqRefresh();}}});
document.addEventListener('change',e=>{
  const el=e.target;
  if(el.id==='st-date'){const c=$('#st-chips');if(c)c.innerHTML=pitcherChips(ui.pick,el.value||today(),'pick');return;}
  if(el.id==='cq-hide'&&D.cq){D.cq.hide=el.checked;ui.cqEdited=null;cqRefresh();return;}
  if(el.dataset&&(el.dataset.cg==='d'||el.dataset.cg==='n')&&D.cq){const g=D.cq.games[+el.dataset.i];if(!g)return;
    if(el.dataset.cg==='d'){if(!el.value||el.value<today()){el.value=g.d;toast('今日より後の日を選んでください');return;}g.d=el.value;}else g.n=+el.value;
    ui.cqEdited=null;cqRefresh();return;}
  if(e.target.id!=='imp'||!e.target.files[0])return;const fr=new FileReader();
  fr.onload=()=>{let d=null;try{d=JSON.parse(fr.result);}catch(_){}
    const c=d&&d.app==='PitchCount'?cleanData(d.data):null;
    if(!c){toast('PitchCountの控えではないようです');return;}
    const skip=(d.data.players.length-c.players.length)+((d.data.outings||[]).length-c.outings.length);
    confirmSheet('控え（投手'+c.players.length+'人・登板'+c.outings.length+'件）に置き換えますか？'+(skip?'（読めない記録'+skip+'件は入れません）':''),'置き換える',()=>{
      // 置き換える前の記録を1つだけ残しておく。残せないときは置き換えない（黙って消さない）
      try{localStorage.setItem(KEY+'.before-restore',JSON.stringify(D));}catch(_){toast('いまの記録を残せなかったので、控えからは戻していません。端末の空き容量を確かめてください');return;}
      D=c;save();ui.view='board';toast('控えから戻しました');render();},true);};
  fr.readAsText(e.target.files[0]);e.target.value='';
});
$('#sheet').addEventListener('click',e=>{if(e.target.id==='sheet')closeSheet();});
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!$('#sheet').hidden)closeSheet();else if(ui.tour)tourEnd();});
addEventListener('resize',()=>{if(ui.tour)tourPlace();});addEventListener('scroll',()=>{if(ui.tour)tourPlace();},{passive:true});
render();
// 一度開いたら、電波がない球場でも開き直せるように（https の公開ページだけ。claude.ai のプレビューでは使わない）
try{if('serviceWorker' in navigator&&location.protocol==='https:'&&window.self===window.top)navigator.serviceWorker.register('sw.js').catch(()=>{});}catch(e){}
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});}catch(e){}
}
