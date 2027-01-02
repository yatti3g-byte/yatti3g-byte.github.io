/*ENGINE-START*/
// 試合のデータ（コード）から表示の文を作るときの言葉（言語ごとの表）。データはコードのままで、言葉だけをここから取る。
// 日本語はここに置く。ほかの言語は、のちの段階で言語別のデータ（window.TS_ENGINE_TEXT_<言語>）から読む（TapScore/I18N.md 段階2）。
// {name} は値を入れる所。関数の項目（resText など）は、言語ごとに語順や書き方が違うので、関数ごと言語別に持つ。
const ENGINE_TEXT={
  ja:{
    pos:['','投','捕','一','二','三','遊','左','中','右','指'],
    posk:['','ピッチャー','キャッチャー','ファースト','セカンド','サード','ショート','レフト','センター','ライト'],
    why:{reg:'',time:'時間切れ',cold:'コールド',rain:'降雨',other:'打ち切り'},
    ended:'試合終了',endWhy:'（{why}）',
    res:{'1B':'単打','2B':'二塁打','3B':'三塁打','HR':'本塁打',GO:'ゴロ',FO:'フライ',LO:'ライナー',DP:'併殺打',SAC:'犠打',SF:'犠牲フライ',E:'エラー',FC:'野選'},
    pl:{'1B':'安','2B':'2','3B':'3',HR:'本',GO:'ゴ',FO:'飛',LO:'直',DP:'併',SAC:'犠',SF:'犠飛',E:'失',FC:'野選'},
    nl:{'1B':'ヒット','2B':'二塁打','3B':'三塁打',HR:'本塁打',GO:'ゴロ',FO:'飛球',LO:'直',DP:'ゲッツー',SAC:'犠打',SF:'犠飛',E:'エラー',FC:'野選'},
    runk:{SB:'盗塁',WP:'ワイルドピッチ',PB:'パスボール',BK:'ボーク',ADV:'進塁',CS:'盗塁死',PO:'走塁死・けん制死'},
    // 打球の結果の文（新聞の書き方：方向が先、結果があと、かっこなし）
    resText(res,f,posk,resl){
      const k=posk[f]||'',inf=f>=1&&f<=6;
      switch(res){
        case '1B':return !k?'ヒット':inf?k+'への内野ヒット':k+'前ヒット';
        case '2B':return k?k+'への二塁打':'二塁打';
        case '3B':return k?k+'への三塁打':'三塁打';
        case 'HR':return k?k+'への本塁打':'本塁打';
        case 'GO':return k+'ゴロ';
        case 'FO':return k+'フライ';
        case 'LO':return k+'ライナー';
        case 'DP':return k?k+'ゴロ併殺打':'併殺打';
        case 'SAC':return k?k+'への送りバント（犠打）':'送りバント（犠打）';
        case 'SF':return k?k+'への犠牲フライ':'犠牲フライ';
        case 'E':return k?k+'のエラーで出塁':'エラーで出塁';
        case 'FC':return k?k+'ゴロ野選':'野選';
      }
      return resl.GO;
    },
    // 打席の結果の短い表示（成績表のマス）。野選は位置を付けない
    paLabel(res,f,pos,pl,nl){return res==='FC'?pl.FC:pos[f]?pos[f]+pl[res]:nl[res];},
    unknownName:'名前不明（{n}番）',unknownShort:'名前不明',
    away:'先攻',home:'後攻',starter:'先発投手',reliever:'救援投手{n}',
    k:'三振',kLabel:'三振',kLabelL:'三振',bbLabel:'四球',hbpLabel:'死球',kd:'振逃',kdText:'振り逃げ（一塁へ）',kLooking:'見逃し三振',kSwinging:'空振り三振',bb:'四球',hbp:'死球',
    triplePlay:'（三重殺）',doublePlay:'ゲッツー',
    bases:['','一塁','二塁','三塁','ホーム'],
    runnerOut:'{base}ランナー {who}はアウト',runnerHome:'{base}ランナー {who}は生還',runnerTo:'{base}ランナー {who}は{to}へ',
    batterOutTrying:'バッターは次の塁をねらってアウト',batterOut:'バッターはアウト',batterHome:'バッターも生還',batterTo:'バッターは{to}へ',
    lostRuns:'3アウト目がフォースアウト（またはバッターのアウト）なので、生還の{n}点は得点になりません',
    listSep:'、',
    runWho:'{n}番 {who}',runAdv:'進塁',runOut:'{lab}（{from}塁ランナーアウト）',runHome:'{lab}で生還',runTo:'{lab}で{to}塁へ',
    sub:'{team} {n}番：{change}（{pos}）',subChange:'{old} → {new}',noPos:'守備なし',
    pc:'{team} ピッチャー交代：{old} → {new}',
    bat:'{team}：次のバッターを{n}番に合わせた',
    drop:'{team}：{n}番 {who} が打順から外れた',
    add:'{team}：{n}番に {who} が入った',addPos:'（{pos}）',
    tb:'タイブレーク：無死{bases}から（{list}）',tbFull:'満塁',tbTwo:'一・二塁',tbRunner:'{k}塁 {who}',
    cut:'記録のないままチェンジ（アウト{outs}）',
    endAt:'　{inn}回{half}{outs}で終了',top:'表',bottom:'裏',endOuts:' {n}アウト',
    winRelief:'救援の{w}は1回未満で、登板した回に失点したため、勝利投手は次に登板した{next}。',
    winStarter:'先発・{st}は{inn}回未満で降板したため、勝利投手{who}{short}',winIs:'は救援の{w}。',winNone:'なし。',
    winShort:'（規則には5回未満の試合の決まりがないため、このアプリでは守備回数より1回少ない回数を条件にしています。大会の決まりがあれば直してください）',
    winClose:'救援投手どうしの投球回の差が1回未満のため、本来は記録員が判断します。ここでは投球回が最も多いピッチャーにしています。',
    // 回の表示（「5回表」）と、回の番号だけの表示（成績表の見出し・ピッチャーの登板した回）
    inning(inn,half){return inn+'回'+(half?'裏':'表');},
    innNo:'{n}回',
    // 打順・守備の表記で、守備に就かなかった選手（代走・代打）。posSep は、守備が変わったときに並べるつなぎ（日本語は「打遊」のように続けて書く）
    posPR:'走',posPH:'打',posSep:'',
    // 成績表の見出しと注記
    statHead:['打数','ヒット','打点','三振','四死球','得点','打率','OPS'],
    pitchHead:['ピッチャー','回','投球回','球数','バッター','被安','三振','四死','失点','自責','防御率','三振率'],
    extraHead:['バッター','打席','二塁打','三塁打','本塁打','塁打','盗塁','盗塁刺','犠打','犠飛','四球','死球','併殺打','長打率','出塁率','盗塁成功率','得点圏打率'],
    pitchCountNote:'累計はピッチャーごと。ピッチャーが替わった回は「前のピッチャーの累計→新しいピッチャーの球数」、球数は「合計（前＋後）」。',
    legend:'結果：赤＝ヒット（本塁打は金の縁）／青＝凡退／緑＝四死球・犠打。名前の色は最初に就いた守備位置（ピンク＝ピッチャー、水色＝キャッチャー、黄＝内野手、緑＝外野手）。紫の数字＝打点、●＝生還',
    erNote:'自責点は簡易判定（エラーで出たランナー、エラー・パスボールでの生還、エラーがなければチェンジだった後の得点を除く）。',
    rateNote:'防御率・三振率は{reg}回換算。',
    // 日付：年月日（「2026年5月3日」）、月日（「5/3」）、日時と日（保存した時刻などの表示）。
    // dateLong は {y}{m}{d} の文か、関数（年・月・日の数を受けとる。月の名前を使う言語のため）
    dateLong:'{y}年{m}月{d}日',dateShort:'{m}/{d}',
    dateTime(d){return d.toLocaleString('ja-JP');},
    // 勝敗の印（勝利投手 W・敗戦投手 L・セーブ S・ホールド H）。計算の中ではコードで持ち、表示のときだけこの表から取る
    mark:{W:'勝',L:'敗',S:'S',H:'H'},
    // 経過の文から打席の種類を見分けるときの文字（正規表現）。今は、カルテの推移の集計でこの文字を探している
    kindText:{k:'三振',bb:'四球|死球',walk:'四球',sac:'犠',kd:'振り逃げ'},
    dateDay(d){return d.toLocaleDateString('ja-JP');}
  }
};
// 言語の一覧は langs.js（TS_LANGS）。読みこめないときは日本語だけで動く
const LANGS=(typeof window!=='undefined'&&Array.isArray(window.TS_LANGS)&&window.TS_LANGS.length)?window.TS_LANGS:[{code:'ja'}];
// 表示の言語：ページの lang（一覧にない言語は日本語）
const ENGINE_LANG=(()=>{try{const l=String(document.documentElement.lang||'ja').toLowerCase().split('-')[0];return LANGS.some(x=>x.code===l)?l:'ja';}catch(e){return 'ja';}})();
// この言語の一覧の行（なければ日本語の決まり）
const LANG_ENTRY=LANGS.find(x=>x.code===ENGINE_LANG)||{code:'ja'};
// 日本語のほかは、言語別データ（data/<言語>/engine.js）の表を使う。まだないときは空の表にして、日本語に倒す（項目がないことは記録する）
if(ENGINE_LANG!=='ja'&&!ENGINE_TEXT[ENGINE_LANG])ENGINE_TEXT[ENGINE_LANG]=(LANG_ENTRY.engine&&window[LANG_ENTRY.engine])||{};
// その言語の表に項目がないときは記録して、日本語に倒す（テストで空であることを確かめる）
window.TS_ENGINE_MISSING=[];
const ET=new Proxy(ENGINE_TEXT[ENGINE_LANG]||ENGINE_TEXT.ja,{get(o,k){if(Object.prototype.hasOwnProperty.call(o,k))return o[k];
  if(typeof k==='string'&&window.TS_ENGINE_MISSING.indexOf(k)<0)window.TS_ENGINE_MISSING.push(k);return ENGINE_TEXT.ja[k];}});
// {name} を1回だけ置きかえる（入れた値の中の { } はそのまま残す）
const tf=(text,vars)=>String(text).replace(/\{(\w+)\}/g,(m,k)=>Object.prototype.hasOwnProperty.call(vars||{},k)?String(vars[k]):m);
const POS=ET.pos;
const WHY=ET.why;
function endLabel(S){return S.ended?ET.ended+(WHY[S.endWhy]?tf(ET.endWhy,{why:WHY[S.endWhy]}):''):'';}
// 打球の結果のコード（データ）と、記録の計算に使う印。表示名 l は言語の表から
const RES={
  '1B':{hit:1,ab:1,tb:1},'2B':{hit:1,ab:1,tb:2},'3B':{hit:1,ab:1,tb:3},'HR':{hit:1,ab:1,tb:4},
  GO:{ab:1},FO:{ab:1},LO:{ab:1},DP:{ab:1},
  SAC:{ab:0},SF:{ab:0},E:{ab:1},FC:{ab:1}
};
Object.keys(RES).forEach(k=>{RES[k].l=ET.res[k];});
const PL=ET.pl;
const NL=ET.nl;
const RUNK=ET.runk;
const FP={1:[150,192],2:[150,268],3:[232,158],4:[194,126],5:[68,158],6:[106,126],7:[60,84],8:[150,54],9:[240,84]};
const BP={1:[212,184],2:[150,122],3:[88,184],4:[150,246]};
const POSK=ET.posk;
// Play text: the wording comes from the language table (ENGINE_TEXT). Data stays as codes (result + fielder number).
function resText(res,f){return ET.resText(res,f,POSK,ET.res);}
function defaultLineup(){return [8,6,4,3,5,7,9,2,1].map(p=>({n:'',p}));}
function pname(pl,i){return (pl&&pl.n)?pl.n:tf(ET.unknownName,{n:i+1});}
// 名前のないバッターの表示名（「名前不明（3番）」）を、短い形（「名前不明」）にする。形は言語の表の unknownName から作る
const UNKNOWN_RE=new RegExp('^'+String(ET.unknownName).replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace('\\{n\\}','\\d+')+'$');
const shortName=n=>String(n==null?'':n).replace(UNKNOWN_RE,ET.unknownShort);
function defaults(res,bases){
  const r={};const occ=[1,2,3].filter(k=>bases[k]);const forced={};
  for(let k=1;k<=3;k++){if(bases[k])forced[k]=true;else break;}
  const all=n=>occ.forEach(k=>{r[k]=Math.min(4,k+n);});
  const stay=()=>occ.forEach(k=>{r[k]=k;});
  const forcedAdv=()=>occ.forEach(k=>{r[k]=forced[k]?k+1:k;});
  let b=0;
  switch(res){
    case '1B':b=1;all(1);break;
    case '2B':b=2;all(2);break;
    case '3B':b=3;all(3);break;
    case 'HR':b=4;all(3);break;
    case 'SAC':b=0;all(1);break;
    case 'SF':b=0;stay();if(bases[3])r[3]=4;break;
    case 'E':b=1;forcedAdv();break;
    case 'FC':{b=1;forcedAdv();const fk=occ.filter(k=>forced[k]);const t=fk.length?fk[fk.length-1]:occ[occ.length-1];if(t)r[t]=0;break;}
    case 'DP':{b=0;forcedAdv();const t=bases[1]?1:occ[occ.length-1];if(t)r[t]=0;break;}
    case 'GO':b=0;forcedAdv();break;
    default:b=0;stay();
  }
  return {b,r};
}
function destConflict(b,r){
  const seen={};const ds=[b].concat(Object.keys(r||{}).map(k=>r[k]));
  for(const d of ds){if(d>=1&&d<=3){if(seen[d])return true;seen[d]=1;}}
  return false;
}
function replay(g){
  const lu=[0,1].map(t=>((g.lu&&g.lu[t]&&g.lu[t].length)?g.lu[t]:defaultLineup()).map(p=>({n:String((p&&p.n)||''),p:(p&&p.p)|0,no:String((p&&p.no)||''),pid:String((p&&p.pid)||'')})));
  const teams=[(g.teams&&g.teams[0])||ET.away,(g.teams&&g.teams[1])||ET.home];
  const initPit=t=>{const i=lu[t].findIndex(p=>p.p===1);return i>=0?pname(lu[t][i],i):(String((g.sp&&g.sp[t])||'').trim()||ET.starter);};
  const S={inn:1,half:0,outs:0,errs:0,b:0,s:0,bases:[null,null,null,null],bat:[0,0],line:[[0],[]],R:[0,0],H:[0,0],E:[0,0],
    lu,teams,act:0,lob:[0,0],how:[{},{}],adv:[{},{}],pitFix:[false,false],pit:[initPit(0),initPit(1)],ppid:[0,1].map(t=>{const i=lu[t].findIndex(p=>p.p===1);return i>=0?lu[t][i].pid:'';}),bst:[new Map(),new Map()],pst:[new Map(),new Map()],log:[],spray:[[],[]],ended:false,seq:[],dec:null,win:-1};
  // ph[t]['打順|名前'] = その選手が就いた守備位置の順（0＝代打、-1＝代走）。表記は読み取りアプリと同じ「打左」「左投」
  S.ph=[{},{}];lu.forEach((L,t)=>L.forEach((p,i)=>{S.ph[t][i+'|'+pname(p,i)]=p.p?[p.p]:[];}));
  const posTo=(t,i)=>{const L=S.lu[t];if(!L||!L[i])return;const k=i+'|'+pname(L[i],i),a=S.ph[t][k]||(S.ph[t][k]=[]);let v=L[i].p|0;
    if(v===0){if(a.length)return;if(S.half===t&&[1,2,3].some(b=>S.bases[b]&&S.bases[b].i===i))v=-1;}
    if(a[a.length-1]!==v)a.push(v);};
  let ci=0,wp=null,lp=null;
  const bt=()=>S.half,ft=()=>1-S.half;
  const cur=()=>{const t=bt();const i=S.bat[t]%S.lu[t].length;return {i,n:pname(S.lu[t][i],i)};};
  const bs=(t,i)=>{const n=pname(S.lu[t][i],i);const k=i+'|'+n;let r=S.bst[t].get(k);
    if(!r){r={i,n,pid:S.lu[t][i]?S.lu[t][i].pid||'':'',pos:S.lu[t][i]?S.lu[t][i].p:0,seq:S.bst[t].size,pas:[],gdp:0,pa:0,ab:0,h:0,d2:0,d3:0,hr:0,tb:0,rbi:0,r:0,bb:0,hbp:0,k:0,sh:0,sf:0,sb:0,cs:0,rab:0,rh:0};S.bst[t].set(k,r);}return r;};
  // One row per pitcher, created at his first pitch. lead/on describe the situation he entered in (for save/hold).
  const ps=()=>{const t=ft();const n=S.pit[t];let r=S.pst[t].get(n);
    if(!r){r={n,pid:S.ppid[t]||'',byInn:{},ra:0,raEnt:0,out:false,leave:null,kill:false,np:0,bf:0,outs:0,h:0,bb:0,hbp:0,k:0,r:0,er:0,i0:S.inn,i1:S.inn,lead:S.R[t]-S.R[1-t],on:[1,2,3].filter(k=>S.bases[k]).length,starter:S.pst[t].size===0,lost:false};S.pst[t].set(n,r);}r.i1=S.inn;return r;};
  const leaveMound=t=>{const r=S.pst[t].get(S.pit[t]);if(r){r.out=true;r.leave=S.R[t]-S.R[1-t];}};
  const pitch=pr=>{S.hasPitch=true;pr.np++;pr.byInn[S.inn]=(pr.byInn[S.inn]||0)+1;};
  const entry=o=>{S.log.push(Object.assign({ei:ci,inn:S.inn,half:S.half,sc:S.R[0]+'-'+S.R[1]},o));};
  // 打席の場面（結果が出る直前のアウト数・ランナー）と、バッターの選手ID
  const snap=i=>{const t=bt(),p=S.lu[t][i];return {pid:(p&&p.pid)||'',o:S.outs,on:[1,2,3].filter(k=>S.bases[k]).join('')};};
  // Runs are charged to the pitcher who put the runner on. Earned unless: runner reached on an error, the play is an
  // error or passed ball (noER), or errors+outs already reached three in this half inning.
  const score=(rs,noER)=>{if(!rs.length)return;const t=bt(),f=ft(),now=ps();const clean=!noER&&(S.outs+S.errs<3);
    rs.forEach(rn=>{const before=S.R[t]-S.R[f];S.R[t]++;const hw=(rn.pa&&rn.pa.type)||'other';S.how[t][hw]=(S.how[t][hw]||0)+1;S.line[t][S.inn-1]=(S.line[t][S.inn-1]||0)+1;
      const row=S.pst[f].get(rn.pr)||now;row.r++;if(clean&&rn.er!==false)row.er++;bs(t,rn.i).r++;if(rn.pa)rn.pa.run=true;
      now.ra++;if(S.inn===now.i0)now.raEnt++;
      // NPB hold note: a runner this pitcher left on base scores and ties or puts his team behind -> no hold
      if(row!==now&&S.R[f]-S.R[t]<=0)row.kill=true;
      if(before===0){wp=[t,S.pit[t]];lp=[f,row.n];}else if(before===-1){wp=null;lp=null;}});
    if(S.R[f]-S.R[t]<=0)now.lost=true;};
  const addOut=n=>{n=Math.min(n,3-S.outs);if(n<=0)return;S.outs+=n;ps().outs+=n;};
  const endPA=()=>{const t=bt();S.bat[t]=(S.bat[t]+1)%S.lu[t].length;S.b=0;S.s=0;S.seq=[];};
  const checkHalf=()=>{if(S.outs<3)return;S.lob[S.half]+=[1,2,3].filter(k=>S.bases[k]).length;S.outs=0;S.errs=0;S.act=0;S.b=0;S.s=0;S.seq=[];S.bases=[null,null,null,null];
    if(S.half===0)S.half=1;else{S.half=0;S.inn++;}
    if(S.line[S.half][S.inn-1]==null)S.line[S.half][S.inn-1]=0;};
  // looking：見逃し三振（成績表のマスの印を言語の表 kLabelL から。日本語はどちらも「三振」）
  const strikeout=(text,looking)=>{const t=bt(),c=cur(),st=bs(t,c.i),pr=ps(),sn=snap(c.i);st.pa++;st.ab++;st.k++;if(S.bases[2]||S.bases[3])st.rab++;pr.k++;pr.bf++;
    st.pas.push({inn:S.inn,type:'strikeout',lbl:looking?ET.kLabelL:ET.kLabel,rbi:0,run:false});entry(Object.assign({k:'pa',i:c.i,who:c.n,text,seq:S.seq.slice(),runs:0,pit:pr.n},sn));addOut(1);endPA();checkHalf();};
  // 振り逃げ：バッターとピッチャーに三振を付け、バッターは一塁へ（押し出されたランナーだけ進む）
  const dropped3=()=>{const t=bt(),c=cur(),st=bs(t,c.i),pr=ps(),sn=snap(c.i);st.pa++;st.ab++;st.k++;if(S.bases[2]||S.bases[3])st.rab++;pr.k++;pr.bf++;
    const pa={inn:S.inn,type:'strikeout',lbl:ET.kd,rbi:0,run:false};st.pas.push(pa);
    let carry={i:c.i,pr:pr.n,er:true,pa};const sc=[];for(let k=1;k<=3&&carry;k++){const o=S.bases[k];S.bases[k]=carry;carry=o;}
    if(carry)sc.push(carry);score(sc);entry(Object.assign({k:'pa',i:c.i,who:c.n,text:ET.kdText,seq:S.seq.slice(),runs:sc.length,pit:pr.n},sn));endPA();};
  // 四球（kind 'bb'）・死球（kind 'hbp'）。判定はコードで行い、表示の文（label）とマスの印（bbLabel・hbpLabel）は言語の表から
  const walk=kind=>{const label=kind==='hbp'?ET.hbp:ET.bb;const t=bt(),c=cur(),st=bs(t,c.i),pr=ps(),sn=snap(c.i);st.pa++;if(kind==='hbp'){st.hbp++;pr.hbp++;}else{st.bb++;pr.bb++;}pr.bf++;
    const pa={inn:S.inn,type:kind==='hbp'?'hbp':'walk',lbl:kind==='hbp'?ET.hbpLabel:ET.bbLabel,rbi:0,run:false};st.pas.push(pa);
    let carry={i:c.i,pr:pr.n,er:true,pa};const sc=[];
    for(let k=1;k<=3&&carry;k++){const o=S.bases[k];S.bases[k]=carry;carry=o;}
    if(carry)sc.push(carry);st.rbi+=sc.length;pa.rbi=sc.length;score(sc);
    entry(Object.assign({k:'pa',i:c.i,who:c.n,text:label,seq:S.seq.slice(),runs:sc.length,rbi:sc.length,pit:pr.n},sn));endPA();};
  const E=g.ev||[];
  for(ci=0;ci<E.length;ci++){
    const e=E[ci];if(S.ended||!e)break;
    if(e.t==='p'||e.t==='hbp'||e.t==='bip'||e.t==='run'||e.t==='pa')S.act++;
    switch(e.t){
      case 'p':{
        pitch(ps());S.seq.push(e.k);
        if(e.k==='B'){S.b++;if(S.b>=4)walk('bb');}
        else if(e.k==='F'){if(S.s<2)S.s++;}
        else{S.s++;if(S.s>=3)strikeout(e.k==='C'?ET.kLooking:ET.kSwinging,e.k==='C');}
        break;}
      case 'pa':
        // 打席の結果だけを入れる簡易入力（投球数は数えない）
        if(e.pk){pitch(ps());S.seq.push(e.pk);}
        if(e.k==='KD'){dropped3();break;}
        if(e.k==='BB')walk('bb');else if(e.k==='HBP')walk('hbp');else strikeout(e.k==='KL'?ET.kLooking:e.k==='KS'?ET.kSwinging:ET.k,e.k==='KL');
        break;
      case 'hbp':pitch(ps());S.seq.push('D');walk('hbp');break;
      case 'bip':{
        const t=bt(),c=cur(),st=bs(t,c.i),R=RES[e.res]||RES.GO,pr=ps(),risp=!!(S.bases[2]||S.bases[3]),sn=snap(c.i);if(!e.q){pitch(pr);S.seq.push('X');}pr.bf++;
        const nb=[null,null,null,null];let outs=0;const sc=[];
        for(const k of [3,2,1]){const rn=S.bases[k];if(!rn)continue;
          const d=(e.r&&e.r[k]!=null)?(e.r[k]|0):k;
          if(d===0)outs++;else if(d>=4)sc.push(rn);else nb[d]=rn;}
        const pa={inn:S.inn,type:R.hit?'hit':(e.res==='SAC'||e.res==='SF')?'sac':e.res==='E'?'error':e.res==='FC'?'fc':'out',
          lbl:ET.paLabel(e.res,e.f,POS,PL,NL),hr:e.res==='HR',rbi:0,run:false};st.pas.push(pa);
        const me={i:c.i,pr:pr.n,er:e.res!=='E',pa};
        const d=e.b|0;if(d===0)outs++;else if(d>=4)sc.push(me);else nb[d]=me;
        // 3アウト目が、バッターランナーが一塁に着く前のアウトか、フォースアウト（ゴロ・ゲッツー・野選・犠打）なら、そのプレーの得点は認めない（規則5.08(a)）。
        // フライ・ライナーのゲッツー（ランナーが戻れない）は、得点が先ならタイムプレーで認められるので、記録係の入力どおりにする
        let lost=0;if(S.outs+outs>=3&&sc.length&&(['GO','DP','FC','SAC'].indexOf(e.res)>=0||(d===0&&!R.hit&&['FO','LO','SF'].indexOf(e.res)<0))){lost=sc.length;sc.length=0;}
        st.pa++;if(R.ab){st.ab++;if(risp)st.rab++;}
        if(R.hit){st.h++;st.tb+=R.tb;if(risp)st.rh++;S.H[t]++;pr.h++;if(e.res==='2B')st.d2++;else if(e.res==='3B')st.d3++;else if(e.res==='HR')st.hr++;}
        if(e.res==='SAC')st.sh++;if(e.res==='SF')st.sf++;if(e.res==='DP')st.gdp++;
        if(e.res==='E'){S.E[1-t]++;S.errs++;}
        const rbi=e.rbi!=null?(e.rbi|0):((e.res==='E'||e.res==='DP')?0:sc.length);st.rbi+=rbi;pa.rbi=rbi;
        if(e.x!=null)S.spray[t].push({x:+e.x,y:+e.y,hit:!!R.hit,i:c.i,pid:(S.lu[t][c.i]&&S.lu[t][c.i].pid)||'',n:c.n});
        // 経過に、バッターの結果だけでなくランナーの動きも書く（そのままのランナーは書かない）
        const RB=ET.bases,mv=[];
        for(const k of [3,2,1]){const rn=S.bases[k];if(!rn)continue;const dd=(e.r&&e.r[k]!=null)?(e.r[k]|0):k;if(dd===k||e.res==='HR')continue;
          const rv={base:RB[k],who:shortName(pname(S.lu[t][rn.i],rn.i)),to:RB[dd]};mv.push(tf(dd===0?ET.runnerOut:dd>=4?ET.runnerHome:ET.runnerTo,rv));}
        const bx=R.hit?R.tb:(e.res==='E'||e.res==='FC')?1:0;
        if(d!==bx)mv.push(d===0?(R.hit?ET.batterOutTrying:ET.batterOut):d>=4?ET.batterHome:tf(ET.batterTo,{to:RB[d]}));
        if(lost)mv.push(tf(ET.lostRuns,{n:lost}));
        let txt=resText(e.res,e.f);if((e.res==='FO'||e.res==='LO'||e.res==='GO')&&outs>=2)txt+=outs>=3?ET.triplePlay:ET.doublePlay;
        S.bases=nb;score(sc,e.res==='E');
        entry(Object.assign({k:'pa',i:c.i,who:c.n,text:txt,sub:mv.join(ET.listSep),hit:!!R.hit,res:e.res,f:e.f|0,seq:S.seq.slice(),runs:sc.length,rbi,pit:pr.n},sn));
        addOut(outs);endPA();checkHalf();
        break;}
      case 'run':{
        const rn=S.bases[e.from];if(!rn)break;const t=bt();S.adv[t][e.k||'ADV']=(S.adv[t][e.k||'ADV']||0)+1;const who=tf(ET.runWho,{n:rn.i+1,who:shortName(pname(S.lu[t][rn.i],rn.i))});const lab=RUNK[e.k]||ET.runAdv;
        if(e.to===0){S.bases[e.from]=null;if(e.k==='CS')bs(t,rn.i).cs++;entry({k:'run',who,text:tf(ET.runOut,{lab,from:e.from}),runs:0});addOut(1);checkHalf();}
        else if(e.to>=4){S.bases[e.from]=null;if(e.k==='SB')bs(t,rn.i).sb++;score([rn],e.k==='PB');entry({k:'run',who,text:tf(ET.runHome,{lab}),runs:1});}
        else{if(S.bases[e.to]||e.to<=e.from)break;S.bases[e.to]=rn;S.bases[e.from]=null;if(e.k==='SB')bs(t,rn.i).sb++;
          entry({k:'run',who,text:tf(ET.runTo,{lab,to:e.to}),runs:0});}
        break;}
      case 'sub':{
        const L=S.lu[e.tm];if(!L||!L[e.i])break;const old=pname(L[e.i],e.i);
        L[e.i]={n:String(e.n||''),p:e.p|0,no:String(e.no||''),pid:String(e.pid||'')};const nw=pname(L[e.i],e.i);posTo(e.tm,e.i);
        const pi=L.findIndex(p=>p.p===1);if(pi>=0&&!S.pitFix[e.tm]){const nn=pname(L[pi],pi);if(nn!==S.pit[e.tm]){leaveMound(e.tm);S.pit[e.tm]=nn;S.ppid[e.tm]=L[pi].pid||'';}}
        entry({k:'sub',text:tf(ET.sub,{team:teams[e.tm],n:e.i+1,change:old===nw?nw:tf(ET.subChange,{old,new:nw}),pos:POS[e.p|0]||ET.noPos})});
        break;}
      case 'pc':{
        const L=S.lu[e.tm];if(!L)break;const j=L.findIndex(p=>p.p===1);let nm;
        let npid=String(e.pid||'');
        if(e.i!=null&&L[e.i]){const q=L[e.i].p;L[e.i].p=1;posTo(e.tm,e.i);if(j>=0&&j!==e.i){L[j].p=q;posTo(e.tm,j);}nm=pname(L[e.i],e.i);npid=L[e.i].pid||'';}
        else{nm=String(e.n||'').trim()||tf(ET.reliever,{n:S.pst[e.tm].size+1});if(j>=0&&!e.keep){L[j]={n:nm,p:1,pid:npid};posTo(e.tm,j);}}
        S.pitFix[e.tm]=!!e.keep;
        const old=S.pit[e.tm];leaveMound(e.tm);S.pit[e.tm]=nm;S.ppid[e.tm]=npid;
        entry({k:'sub',text:tf(ET.pc,{team:teams[e.tm],old,new:nm})});
        break;}
      case 'bat':{const L=S.lu[e.tm];if(!L||!(e.i>=0&&e.i<L.length))break;S.bat[e.tm]=e.i;
        entry({k:'sub',text:tf(ET.bat,{team:teams[e.tm],n:e.i+1})});break;}
      case 'drop':{const L=S.lu[e.tm];if(!L||L.length<=1||(e.i!=null&&e.i!==L.length-1))break;const i=L.length-1,nm=pname(L[i],i);L.pop();if(S.bat[e.tm]>=L.length)S.bat[e.tm]=0;
        entry({k:'sub',text:tf(ET.drop,{team:teams[e.tm],n:i+1,who:nm})});break;}
      case 'add':{const L=S.lu[e.tm];if(!L||L.length>=25)break;L.push({n:String(e.n||''),p:e.p|0,no:String(e.no||''),pid:String(e.pid||'')});const i=L.length-1;posTo(e.tm,i);
        entry({k:'sub',text:tf(ET.add,{team:teams[e.tm],n:i+1,who:pname(L[i],i)})+(POS[e.p|0]?tf(ET.addPos,{pos:POS[e.p|0]}):'')});break;}
      case 'tb':{
        if(S.outs||S.act||[1,2,3].some(k=>S.bases[k]))break;
        const t=bt(),len=S.lu[t].length,n=e.n===3?3:2,lead=S.bat[t];
        for(let k=1;k<=n;k++){const i=((lead-k)%len+len)%len;S.bases[k]={i,pr:S.pit[ft()],er:false};}
        entry({k:'sub',text:tf(ET.tb,{bases:n===3?ET.tbFull:ET.tbTwo,list:[1,2,3].filter(k=>S.bases[k]).map(k=>tf(ET.tbRunner,{k,who:pname(S.lu[t][S.bases[k].i],S.bases[k].i)})).join(ET.listSep)})});break;}
      case 'cut':entry({k:'sub',text:tf(ET.cut,{outs:S.outs})});addOut(3-S.outs);checkHalf();break;
      case 'end':
        // a half inning that was never played (home team already ahead, or the game was called) leaves no 0 on the board
        if(S.act===0&&S.outs===0&&S.line[S.half].length===S.inn&&!S.line[S.half][S.inn-1]&&!(S.inn===1&&S.half===0))S.line[S.half].length=S.inn-1;
        S.ended=true;S.endWhy=WHY[e.why]?e.why:'reg';
        entry({k:'end',text:endLabel(S)+(S.endWhy!=='reg'?tf(ET.endAt,{inn:S.inn,half:S.half?ET.bottom:ET.top,outs:S.outs?tf(ET.endOuts,{n:S.outs}):''}):'')});break;
    }
  }
  S.cur=cur();S.pitcher=S.pit[ft()];
  const pr=S.pst[ft()].get(S.pitcher);S.np=pr?pr.np:0;S.npInn=pr?(pr.byInn[S.inn]||0):0;
  S.win=S.ended&&S.R[0]!==S.R[1]?(S.R[0]>S.R[1]?0:1):-1;S.decNote=[];
  if(S.ended){
    // 公認野球規則 9.17（勝投手・敗ピッチャー）・9.19（セーブ）と NPB のホールド規定。記録員の判断が要る所は注記を出し、手で直せる。
    const dec={W:null,L:null,S:null,H:[]},w=S.win;
    if(w>=0){
      const pw=[...S.pst[w].values()],starter=pw.find(r=>r.starter);
      let W=wp&&wp[0]===w?S.pst[w].get(wp[1]):null;
      if(W&&!W.starter&&W.outs<3&&W.raEnt>0){const nx=pw[pw.indexOf(W)+1];
        if(nx){S.decNote.push(tf(ET.winRelief,{w:W.n,next:nx.n}));W=nx;}}
      if(W&&W.starter){
        const def=Math.floor(pw.reduce((a,r)=>a+r.outs,0)/3),need=def>=6?15:def>=5?12:Math.max(3,(def-1)*3);
        if(W.outs<need){
          const rel=pw.filter(r=>!r.starter).sort((a,b)=>b.outs-a.outs);
          const st=W.n;W=rel[0]||null;
          S.decNote.push(tf(ET.winStarter,{st,inn:need/3,who:W?tf(ET.winIs,{w:W.n}):ET.winNone,short:def<5?ET.winShort:''}));
          if(rel.length>1&&rel[0].outs-rel[1].outs<3)S.decNote.push(ET.winClose);
        }
      }
      dec.W=W?W.n:null;
      if(lp&&lp[0]===1-w)dec.L=lp[1];
      const fin=S.pst[w].get(S.pit[w]);
      if(fin&&!fin.starter&&fin.n!==dec.W&&fin.outs>=1&&fin.lead>0&&!fin.lost&&((fin.lead<=3&&fin.outs>=3)||fin.lead<=fin.on+2||fin.outs>=9))dec.S=fin.n;
    }
    [0,1].forEach(t=>{S.pst[t].forEach(r=>{
      if(r.starter||!r.out||r.outs<1||r.kill)return;
      if((t===w&&(r.n===dec.W||r.n===dec.S))||(t===1-w&&r.n===dec.L))return;
      // NPB のホールド：リードの場面で出て（3点差以内なら1回以上、同点のランナーが塁・打席・次バッターにいる、または3回以上）、リードを保って降板
      const saveSit=r.lead>0&&((r.lead<=3&&r.outs>=3)||r.lead<=r.on+2||r.outs>=9)&&!r.lost&&r.leave>0;
      const tieSit=r.lead===0&&((r.ra===0&&r.leave>=0)||r.leave>0);
      if(saveSit||tieSit)dec.H.push(t+'|'+r.n);});});
    S.dec=dec;
    const fx=g.decFix;
    if(fx&&typeof fx==='object'){
      const has=(t,n)=>t>=0&&!!n&&S.pst[t].has(n);
      S.dec={W:has(w,fx.W)?fx.W:null,L:has(1-w,fx.L)?fx.L:null,S:has(w,fx.S)?fx.S:null,
        H:(Array.isArray(fx.H)?fx.H:[]).filter(k=>{const i=String(k).indexOf('|');return i>0&&has(+String(k).slice(0,i),String(k).slice(i+1));})};
      S.decManual=true;
    }
  }
  return S;
}
/*ENGINE-END*/
// 画面の文言（言語ごとの表。TapScore/I18N.md 段階3）。日本語はここに置く。ほかの言語は、のちに言語別のデータ（window.TS_UI_<言語>）から読む。
// {name} は値を入れる所。HTMLのタグは表に入れず、画面を作る関数の側に置く。段階3は画面ごとにPRを分けて、ここに足していく。
// 引く関数は ut()（UI text の略）。TapScore では t を、先攻・後攻（0・1）の変数の名前に広く使っているため。
const UI_STRINGS={
  ja:{
    // 知らせ（バナー）
    'banner.legacyConflict':'以前の保存先に、別の記録が残っています。消さずに残しています。',
    'banner.legacyExport':'以前の記録を控えファイルに書き出す',
    'banner.unsavedTitle':'入れた記録を保存できていません（閲覧のみの共有設定です）。',
    'banner.unsavedBody':'画面を閉じると消えるので、試合をHTMLで保存して残してください。共有した人に「編集できる」設定を頼むと、続けて記録できます。',
    'banner.unsavedSave':'この試合をHTMLで保存',
    'banner.saveErrorTitle':'記録をこの端末に保存できていません。',
    'banner.saveErrorBody':'ブラウザの空き容量不足やプライベートモードが原因のことがあります。自動でやり直していますが、画面を閉じる前に「控えファイルを作る」で控えを残してください。',
    'banner.saveRetry':'もう一度保存',
    'banner.recovered':'保存データが{why}ため、自動保存の予備（{when}）から戻しました。それより後の記録が足りないときは、控えファイルがあれば「ファイルを開く」で戻してください。',
    'banner.recoveredMissing':'見つからなかった','banner.recoveredBroken':'壊れていた',
    'banner.unreadable':'保存データを読み込めませんでした。記録のファイルがあれば、トップ画面の「ファイルを開く」で控えファイルを開くと戻せます。',
    'banner.keepBroken':'保存データが壊れていて、別に残すこともできませんでした。元のデータを上書きしないよう、この画面では保存しません。端末の空き容量を確かめて、開き直してください。',
    'banner.migrationFailed':'以前の記録を新しい保存先へ移せませんでした。端末の空き容量を確認してください。古い記録は削除せず残しています。',
    'banner.noStore':'このブラウザでは記録を保存できません（プライベートモードなど）。通常のモードで開いてください。',
    'banner.sharedFailed':'共有データを読み込めませんでした。ページを開き直してください。',
    'banner.sharedStale':'共有データにまだ接続できていません。表示が古い可能性があります。',
    'banner.readOnly':'閲覧モードです。記録は編集できるメンバーが行います。',
    // 控えファイルの知らせ
    'backup.make':'控えファイルを作る',
    'backup.today':'今日','backup.daysAgo':'{n}日前',
    'backup.okNote':'控えファイル：{when}に作成（そのあとの変更はありません）',
    'backup.changedSince':'控えファイルを作った日（{when}）のあと、{n}試合の記録が変わっています。',
    'backup.none':'まだ控えファイルがありません（{n}試合）。',
    'backup.why':'記録はこのスマホに自動で保存されています。スマホをなくしたときのために、控えファイルを作っておきましょう。',
    // 試合のカード
    'game.live':'記録中 {inning}','game.beforeTbd':'試合前・先攻後攻未定','game.before':'試合前',
    'game.continue':'続きを記録する ›','game.delete':'削除','game.deleteLabel':'{away} 対 {home} を削除',
    // トップ画面
    'home.tagline':'野球のスコアを、スマホのタップで記録する',
    'home.demoKicker':'はじめての方へ','home.demoTitle':'1分で、AI相談まで体験','home.demoStart':'体験をはじめる',
    'home.demoNote':'サンプルの選手を使います（あとで消せます）',
    'home.startNow':'すぐに試合の記録を始める','home.newGame':'新しい試合を始める',
    'home.tourTitle':'はじめての方へ：チュートリアル',
    'home.tourBody':'サンプルの試合を使って、画面のどこを見れば何がわかるかを案内します。どれも1分ほどです。',
    'home.karte':'選手カルテ ›','home.karteSample':'（サンプル）',
    'home.karteBody':'{players}人・{games}試合分の成績、成長の推移、AIに相談',
    'home.roster':'名簿を登録する ›','home.rosterBody':'選手ごとの成績（選手カルテ）が貯まり、打順も名前を押すだけで入ります',
    'home.loading':'読み込み中…','home.noGames':'まだ試合がありません。',
    'home.games':'試合','home.deleteDone':'削除を終える','home.deleteMode':'試合を削除する',
    'home.moreGames':'ほかの試合も見る（あと{n}試合）',
    'home.rosterBackup':'名簿と控え','home.ownRoster':'自チームの名簿',
    'home.ownRosterClubs':'{n}クラブ・','home.ownRosterPlayers':'{n}人',
    'home.backupSub':'全試合と名簿を1つのファイルに',
    'home.open':'ファイルを開く','home.openSub':'控えファイル・送られてきた試合・名簿',
    'home.other':'そのほか','home.sampleDelete':'サンプルの試合と名簿を消す',
    'home.tours':'チュートリアル','home.help':'使い方','home.lang':'言語',
    'home.footLocal':'記録はこのスマホの中にだけ保存されます（サーバーには送りません）。',
    'home.footShared':'記録はチームで共有されます。',
    // 試合の画面（上の帯・タブ・戻る）
    'game.backTo':'{where}へ戻る','game.miniScore':'{away} {r0} 対 {r1} {home}','game.lineNews':'LINE速報','game.shareNews':'速報を共有',
    'game.innings':'{n}回制','game.settings':'⚙ 試合の設定',
    'tab.record':'記録','tab.live':'速報','tab.log':'経過','tab.stats':'成績','tab.lineup':'打順',
    'nav.game':'試合（{tab}）','nav.karte':'選手カルテ','nav.players':'選手一覧','nav.roster':'名簿','nav.games':'試合一覧',
    // スコアボードとグラウンド図
    'board.label':'スコアボード','board.total':'計','board.hits':'安','board.errors':'失',
    'field.label':'グラウンド図。守備位置とランナー',
    // 記録の画面
    'rec.insTitle':'途中に追加しています','rec.insFrom':'{inning}　{n}番 {who}の打席から（追加 {count}件）','rec.insDone':'追加を終える',
    'rec.bsoLabel':'ボール{b} ストライク{s} ','rec.outsLabel':'アウト{o}',
    'rec.limitOver':'上限{lim}球を{over}超え','rec.limitOverBy':'{n}球','rec.limitReached':'上限{lim}球に到達','rec.limitNear':'上限まであと{n}球',
    'rec.pitchesLabel':'投球数{n}球。押すと上限を設定','rec.pitchesUnit':'球','rec.pitchesInning':'（この回 {n}{lim}）','rec.pitchesLimit':'・上限{lim}','rec.limitSet':'上限',
    'rec.batter':'バッター','rec.pitcher':'ピッチャー','rec.batterNow':'{n}番 {who}','rec.batterPos':'（{pos}）',
    'rec.share':'記録係を交代する・途中経過を送る','rec.undoEnd':'試合終了を取り消す',
    'rec.sideTitle':'先攻・後攻を選んでください','rec.sideBody':'打順はそのまま引き継がれます。{inn}回・{how}で記録します（',
    'rec.sideBodyEnd':'）。','rec.modePa':'打席の結果だけ','rec.modePitch':'1球ごと','rec.change':'変える',
    'rec.sideAway':'{team}が先攻','rec.sideHome':'{team}が後攻',
    'rec.placeHint':'：打球が飛んだ方向の野手をタップ（アウトなら捕った野手）。上の図で野手をドラッグすると、打球の位置も残せます。',
    'rec.placeGrid':'打球の方向の野手','rec.placeCancel':'やめる','rec.placeSkip':'野手を記録しない',
    'rec.undo':'↩ 取り消し','rec.runner':'盗塁・進塁','rec.subs':'選手交代','rec.more':'その他','rec.fix':'直す',
    'rec.q2B':'二塁打','rec.q3B':'三塁打','rec.qHR':'本塁打','rec.qFC':'野選','rec.qSAC':'犠打','rec.qSF':'犠飛','rec.qDP':'ゲッツー','rec.qKD':'振り逃げ',
    'rec.qBB':'四球','rec.qHBP':'死球','rec.qE':'エラー','rec.qLO':'ライナー','rec.q1B':'単打','rec.qGO':'ゴロ','rec.qFO':'フライ','rec.qK':'三振',
    'rec.hbp':'死球','rec.kd':'振り逃げ','rec.hit':'打った','rec.hitInPlay':'打った（前に飛んだ）',
    'rec.ball':'ボール','rec.strike':'ストライク','rec.looking':'見逃し','rec.swinging':'空振り','rec.foul':'ファウル',
    // 直前の記録（入力の上の1行）
    'last.startPa':'打席の結果を押してください。打球は、図の野手をタップしても入力できます。',
    'last.startPitch':'最初の1球からどうぞ。打球は、図の野手をタップすると早く入力できます。',
    'last.prefix':'直前：','last.paWho':'{n}番 {who}','last.subSep':'。','last.runs':'（+{n}点）','last.record':'記録','last.count':'　カウント {b}-{s}',
    'pitch.B':'ボール','pitch.C':'見逃しストライク','pitch.S':'空振りストライク','pitch.F':'ファウル',
    // 振り逃げが選べないとき
    'kd.why':'一塁にランナーがいて{outs}アウトなので、振り逃げは選べません（一塁が空いているか、2アウトのときだけ）。',
    'kd.bad':'この場面では振り逃げは成り立ちません。{why}ほかの結果に直してください。',
    // 経過
    'seq.B':'ボール','seq.C':'見逃し','seq.S':'空振り','seq.F':'ファウル','seq.X':'打','seq.D':'死球','seq.first':'初球打ち',
    'log.empty':'まだ記録がありません。','log.hint':'記録をタップすると訂正できます。','log.undoEdit':'直前の訂正を取り消す',
    'log.half':'{inning}　{team}の攻撃','log.runs':'+{n}点（{who}）','log.who':'{n}番 {who}','log.rbi':'　打点{n}','log.runWho':'{who}：{text}',
    // 入力の選択画面（共通）
    'sheet.cancel':'やめる','sheet.close':'閉じる','sheet.save':'保存','sheet.none':'なし',
    // 打球の結果
    'res.toward':'{pos}への打球','res.title':'打球の結果','res.SF':'犠飛','res.DP':'ゲッツー',
    'pend.DP':'ゴロの併殺打','pend.LO':'ライナーのゲッツー','pend.FO':'フライのゲッツー','pend.dp':'ゲッツー',
    // 投球数の上限
    'plim.title':'投球数の上限（1人のピッチャー）','plim.value':'{n}球',
    'plim.note':'上限まであと10球になると残りの球数を、超えると超えた球数を出します。次の試合にも引き継ぎます。同じ日の別の試合で投げた球数は数えません。1日・1週間の上限や、次にいつ投げられるかは {link} で管理できます。',
    // ゲッツー
    'dpk.title':'ゲッツー：どんな打球？','dpk.DP':'ゴロ','dpk.LO':'ライナー','dpk.FO':'フライ',
    'dpk.note':'ライナーやフライでランナーが戻れずにアウトになったときは「ライナー」「フライ」。バッターの「併殺打」に数えるのはゴロだけです。',
    // ランナーの確認（打球のあと）
    'adv.title':'{what}：ランナーを確認','adv.dpOut':'戻れずにアウトになったランナーを「アウト」にしてください。',
    'adv.tagUp':'三塁ランナーがタッチアップで還ったら「生還」を選んでください。外野手が捕ったので、犠牲フライとして記録します。',
    'adv.sfAsk':'三塁ランナーがタッチアップで還ったら「生還」を選び、犠牲フライにするかを選んでください。内野手が外野まで下がって捕ったときは犠牲フライです。','adv.sfYes':'犠牲フライにする','adv.sfNo':'犠牲フライにしない',
    'adv.sum':'この打席で　アウト {outs}　得点 {runs}','adv.conflict':'同じ塁に2人います。行き先を直してください。','adv.ok':'この内容で記録',
    'dest.out':'アウト','dest.1':'1塁','dest.2':'2塁','dest.3':'3塁','dest.home':'生還','dest.stay':'そのまま',
    'dest.batter':'バッター　{n}番 {who}','dest.runner':'{base}塁ランナー　{n}番 {who}',
    // ランナーの動き
    'run.title':'ランナーの動き','run.which':'どのランナー','run.base':'{base}塁 {who}','run.runner':'{base}塁ランナー　{who}',
    'run.what':'どうなった','run.out':'アウト','run.home':'生還','run.to':'{base}塁へ','run.reason':'理由を選ぶと記録します','run.other':'その他',
    'run.cannot':'{to}へは進めません{blocked}。前のランナーを先に動かすか、行き先を選んでください。','run.cannotHome':'ホーム','run.cannotBase':'{n}塁','run.blocked':'（{n}塁にランナーがいます）',
    // 新しい試合
    'new.title':'新しい試合','new.own':'自チーム','new.ownPh':'例：〇〇少年野球クラブ','new.opp':'相手チーム','new.oppPh':'例：△△ジュニア（あとで入れてもよい）',
    'new.sum':'{date}・{inn}回・{how}で始めます。先攻・後攻は打順を入れた後に記録の画面で選びます。どれも「試合の設定」で変えられます。',
    'new.ok':'試合を作る','new.ownDefault':'自チーム','new.oppDefault':'相手チーム',
    'new.lineupFirst':'先に打順を入れておけます','new.lineupTab':'「打順」タブで選手名を入れられます',
    // 勝敗・セーブ・ホールド
    'dec.title':'勝敗・セーブ・ホールドを直す','dec.W':'勝利投手（{team}）','dec.L':'敗戦投手（{team}）','dec.S':'セーブ（{team}）',
    'dec.draw':'引き分けのため、勝敗とセーブはありません。','dec.H':'ホールド（複数可）','dec.hold':'{who}（{team}）',
    'dec.note':'自動判定は公認野球規則 9.17・9.19 と NPB のホールド規定によります。記録員の判断が要る場面や、大会独自の決まりがあるときに直してください。',
    'dec.auto':'自動判定に戻す','dec.sameWS':'勝利投手とセーブは同じピッチャーにできません','dec.saved':'勝敗の記録を直しました','dec.autoDone':'自動判定に戻しました',
    // 試合の終了
    'end.title':'試合を終了する','end.now':'いまは {inning}{outs}。スコアは {away} {r0} − {r1} {home} です。','end.outs':'、{n}アウト',
    'end.why':'終了の理由','end.reg':'規定の回まで','end.note':'まだ攻撃していない回は空欄になります。{mid}あとで取り消して再開できます。',
    'end.mid':'この回の途中の得点も数えます。','end.ok':'試合を終了する',
    'end.askTop':'{inn}回表が終わり、後攻がリードしています。試合を終了しますか？','end.askInning':'{inn}回が終わりました。試合を終了しますか？',
    'end.askWalkoff':'後攻が勝ち越しました（サヨナラ）。試合を終了しますか？','end.askYes':'終了する',
    // 試合の設定
    'gset.title':'試合の設定','gset.inn':'試合の回数','gset.innValue':'{n}回',
    'gset.innNote':'スコアボードの列数、試合終了の確認、防御率の換算に使います。延長した回は自動で増えます。',
    'gset.mode':'入力のしかた','gset.modeNote':'試合の途中でも切りかえられます。「打席の結果だけ」で入れた打席は、投球数に入りません。',
    'gset.plimNote':'記録画面に、上限まであと10球になると残りの球数を、超えると超えた球数を出します。次の試合にも引き継ぎます。同じ日の別の試合で投げた球数は数えないので、合わせて確認してください。1日・1週間の上限や、次にいつ投げられるかは {link} で管理できます。',
    'gset.ownTbd':'自チーム（先攻・後攻は未定）','gset.away':'先攻チーム','gset.opp':'相手チーム','gset.home':'後攻チーム','gset.swap':'先攻・後攻を入れかえる',
    'gset.date':'日付','gset.name':'大会名・メモ',
    'gset.saved':'試合の設定を保存しました','gset.swapped':'先攻：{away}　後攻：{home}','gset.sideSet':'{away}が先攻、{home}が後攻で始めます',
    'plim.saved':'投球数の上限を{n}球にしました（次の試合にも引き継ぎます）','plim.cleared':'投球数の上限をなしにしました',
    // その他
    'more.title':'その他','more.redo':'取り消した記録を元に戻す','more.toPitch':'1球ごとの入力にする','more.toPa':'打席の結果だけの入力にする',
    'more.gset':'⚙ 試合の設定（チーム名・回数・日付・投球数の上限）','more.tb2':'タイブレーク（無死一・二塁）','more.tb3':'タイブレーク（無死満塁）',
    'mode.pa':'打席の結果だけで入力します','mode.pitch':'1球ごとに入力します',
    // 記録の訂正
    'edit.title':'記録を訂正','edit.at':'{inning}　{n}番 {who}','edit.result':'結果','edit.fielder':'打球の方向の野手（アウトなら捕った野手）',
    'edit.rbi':'打点','edit.rbiAuto':'自動','edit.runnerAt':'{inning}　{base}塁ランナー {who}','edit.reason':'理由','edit.otherAdv':'その他の進塁',
    'edit.BB':'四球','edit.HBP':'死球','edit.K':'三振','edit.KD':'振り逃げ','edit.paNote':'打球の結果に直すときは、この記録を削除して入れ直してください。',
    'edit.lastPitch':'{inning}　{n}番 {who}　この打席の最後の1球','edit.pB':'ボール','edit.pC':'見逃し','edit.pS':'空振り','edit.pF':'ファウル','edit.pD':'死球','edit.pKD':'振り逃げ',
    'edit.added':'打順に加わった選手','edit.subbed':'{n}番に入った選手','edit.subAt':'{team}　{who}','edit.name':'名前','edit.number':'背番号','edit.pos':'守備位置',
    'edit.noPos':'守備なし','edit.dh':'指（DH）','edit.newPitcher':'{team}　新しく入ったピッチャー','edit.deleteOnly':'この記録は、削除だけできます。',
    'edit.note':'訂正すると、これより後のランナー・アウト・得点・成績を自動で計算し直します。保存後に「経過」を確認してください。',
    'edit.save':'訂正を保存','edit.insertHere':'この記録の前に、記録を追加する','edit.delete':'この記録を削除',
    'edit.kdBad':'この場面では振り逃げにできません。一塁が空いているか、2アウトのときだけです',
    'edit.sacBad':'この場面では犠打にできません。犠打は、0・1アウトでランナーがいるときだけです。ほかの結果を選んでください',
    'edit.sacLead':'先のランナーがアウトになってバッターが出塁したときは、犠打になりません。「野選」を選んでください（打数に入ります）',
    'edit.sacDP':'バッターもランナーもアウトになったときは、犠打になりません。「併殺打」を選んでください',
    'edit.sacNone':'ランナーが1人も進んでいないときは、犠打になりません。ランナーの行き先を直すか、「ゴロ」などを選んでください',
    'edit.sfBad':'この場面では犠牲フライにできません。犠牲フライは、0・1アウトで三塁にランナーがいるときだけです。ほかの結果を選んでください',
    'edit.sfShape':'犠牲フライは、バッターがアウトで、三塁ランナーが生還したときだけです。行き先を直すか、ほかの結果を選んでください','edit.saved':'訂正しました。後ろの記録も計算し直しました',
    'edit.insertStart':'この時点の状況から記録してください。終わったら「追加を終える」','edit.deleted':'記録を削除しました','edit.undone':'訂正を取り消しました',
    'ins.done':'{n}件を途中に追加しました。後ろの記録も計算し直しました','ins.cancel':'途中への追加をやめました',
    // 打球のあとの知らせ
    'fb.change':'{what}チェンジ　{inning}へ','fb.changeWhat':'{what}　→　','fb.outs':'　{n}アウト','fb.who':'{who}：','fb.runs':'　+{n}点',
    // 保存の知らせ
    'save.notSaved':'この端末に保存できていません','save.notSavedRetry':'この端末に保存できていません。自動でやり直しています',
    'save.ok':'記録は保存されています','save.done':'保存しました','save.still':'まだ保存できていません',
    'save.readOnly':'この共有設定では記録を保存できません（閲覧のみ）。入れた記録は「HTMLで保存」で残してください',
    // 試合の削除（トップ画面）
    'game.deleteAsk':'{date}「{away} 対 {home}」を削除しますか？元に戻せません。','game.deleteYes':'削除する',
    // 打順の画面
    'side.own':'自チーム','side.opp':'相手',
    'lu.insert':'{inning}の時点の交代として記録します','lu.attacking':'攻撃中','lu.fielding':'守備中',
    'lu.modeSub':'選手交代','lu.modeFix':'スタメンを直す',
    'lu.fixHint':'試合開始時の打順を直します。交代ではなく、最初から入力を間違えていたときに使います。名前を直すと、それまでの記録や成績の名前も直ります。',
    'lu.subHint':'代打・代走・守備位置・ピッチャーの交代を、まとめて入れて保存できます。守備位置を選ぶと、その位置にいた選手と入れかわります（ピッチャーと野手の入れかえも1回で済みます）。',
    'lu.roster':'名簿','lu.rosterNone':'使わない','lu.clubNoName':'自チーム','lu.sample':'（サンプル）','lu.squad':'チーム','lu.squadNone':'区分なし',
    'lu.prev':'前回の打順を入れる（{date} 対 {opp}）',
    'lu.chipsTitle':'名簿から入れる（押すと{n}番に入ります。背番号を打っても入ります）',
    'lu.headNo':'背番号','lu.optNo':'背番号{no}','lu.optNick':'　{nick}','lu.headName':'名前','lu.headPos':'守備',
    'lu.noLabel':'{n}番の背番号','lu.nameLabel':'{n}番の名前','lu.posLabel':'{n}番の守備位置',
    'lu.spFix':'先発投手（打順に入らない・DHのとき）','lu.sp':'ピッチャー（打順に入らない・DHのとき）','lu.spPh':'ピッチャーの名前',
    'lu.add':'バッターを追加（{n}番）','lu.del':'最後のバッターを消す',
    'lu.saveFix':'スタメンを保存','lu.saveSub':'交代を記録','lu.save':'打順を保存',
    'lu.noteFix':'途中から出た選手の名前は、「経過」でその交代の記録を押して直せます。打順の人数を直すと、それまでの打席のバッターも数え直します。',
    'lu.noteLive':'試合中の変更は、選手交代として「経過」に残ります。追加したバッターは打順の最後に入り、打順が回ってきたときから打ちます。最後のバッターを消すと、次からそのバッターを飛ばします。',
    'lu.noteTbd':'先攻・後攻が決まったら「記録」タブで選んでください。入れた打順はそのまま引き継がれます。',
    'lu.note':'10人目以降も追加できます（全員打順のときなど）。DHを使うときは、バッターの守備位置を「指（DH）」にして、ピッチャーを打順の外に入れてください。',
    'lu.dupPos':'守備位置「{pos}」が2人います','lu.dupName':'{name}が打順に2回入っています','lu.dupNo':'背番号{no}が2人います',
    'lu.fixSaved':'スタメンを直しました。記録と成績も直しました','lu.subSaved':'交代を記録しました','lu.saved':'打順を保存しました',
    'lu.prevDone':'前回の打順を入れました。直してから保存してください',
    'lu.delAsk':'{n}番 {name}を打順から消しますか？{how}','lu.delFix':'これまでの打席のバッターを数え直します。','lu.delLive':'次からこのバッターを飛ばします。これまでの成績は残ります。','lu.delYes':'消す',
    'lu.sameNo':'背番号{no}の選手が何人かいます。名前を選んでください','lu.swapped':'{name}は{pos}へ','lu.thatPlayer':'その選手',
    // 背番号を名簿に合わせる
    'num.ask':'{n}人の背番号が名簿と違います（{list}{more}）。名簿を今の背番号に合わせますか？','num.item':'{name} {from}→{to}','num.more':' ほか',
    'num.yes':'名簿を合わせる','num.no':'今回だけの番号','num.saveFail':'名簿を保存できませんでした',
    'num.done':'名簿の背番号を{n}人分合わせました{cleared}','num.cleared':'（同じ番号だったほかの{n}人は番号を空けました）',
    // 成績のタブ
    'stat.state':'{inning}の途中','stat.notStarted':'開始前','stat.title':'{away} 対 {home}','stat.metaSep':' ／ ','stat.decSep':' ／ ',
    'stat.play':'{inning}　{who}　{text}（{runs}点、{sc}）','stat.pitMark':'（{m}）','stat.pcSplit':'{tot}（{list}）',
    'stat.teamTotal':'チーム合計','stat.batting':'打撃成績','stat.noPa':'まだ打席がありません。','stat.extra':'そのほかの打撃指標',
    'stat.extraNote':'得点圏打率は、二塁か三塁にランナーがいた打数での打率。表は横にスクロールできます。','stat.plays':'得点の場面',
    'stat.pitching':'ピッチャー成績','stat.noPitch':'まだ投球がありません。','stat.markNote':'勝・敗・S・H は試合終了後に付きます。',
    'stat.byInn':'回ごとの投球数','stat.innCount':'その回の球数','stat.cum':'ピッチャーごとの累計',
    'stat.spray':'打球の方向','stat.sprayLabel':'打球方向の図。塗りつぶしがヒット',
    'stat.sprayNote':'●ヒット　○アウトなど（選んだ野手の位置で記録しているので、だいたいの方向です。図で野手をドラッグした打球は、その位置です）',
    'stat.more':'詳しい成績（そのほかの打撃指標・打球の方向）',
    'stat.decManual':'勝敗・セーブ・ホールドは手で直した内容です。','stat.decEdit':'勝敗・セーブ・ホールドを直す',
    'stat.thanksTitle':'試合おつかれさまでした。','stat.thanksBody':'記録はこのスマホに自動で保存されています。控えファイルを作っておくと、スマホをなくしても戻せます。',
    'stat.img':'成績を画像で保存・送る','stat.imgSub':'LINEなどで保護者に送れる1枚の画像',
    // 試合後のふりかえり
    'review.promptTitle':'選手カルテに入れるには',
    'review.promptBody':'この試合は、どちらが自チームか（名簿のどのチームか）が決まっていません。「打順」で自チームの側を開き、「名簿」でチームを選ぶと、選手ごとの成績に入ります。',
    'review.promptBtn':'打順で名簿を選ぶ','review.title':'今日のふりかえり（{team}）','review.line':'{ab}打数{h}ヒット','review.rbi':' {n}打点','review.sb':' {n}盗塁',
    'review.karte':'カルテ','review.notInRoster':'名簿にない名前','review.setRt':'自チームの側で、「名簿」のチームを選んでください',
    // 選手カルテ（一覧）
    'karte.title':'選手カルテ','karte.tagline':'試合の成績と今の課題が、選手ごとに貯まります',
    'karte.noRoster':'まだ名簿がありません。名簿に選手を登録して、試合の「打順」で名簿のチームを選ぶと、ここに成績が貯まります。','karte.addRoster':'名簿を登録する',
    'karte.sample':'（サンプル）','karte.sqLabel':'チームで絞る','karte.sqAll':'すべてのチーム',
    'karte.games':'{n}試合','karte.avg':'・打率 {v}','karte.noGames':'試合の記録なし','karte.hasGoal':'課題あり','karte.goalSep':'・','karte.left':'退団・卒団した選手',
    'karte.foot':'{n}試合から集計しています。試合の「打順」で、このチームの名簿を選んだ試合だけが入ります。',
    'karte.missTitle':'名簿のチームを選んでいない試合が{n}試合あります。','karte.missBody':'その試合の「成績」から設定できます。',
    // 選手カルテ（ひとり）
    'karte.squadSep':'・','karte.nickSep':'　','karte.leftMark':'退団・卒団　','karte.appear':'{n}試合に出場','karte.appearSplit':'（打席あり{bat}試合{pit}）','karte.appearPit':'・登板{n}試合',
    'karte.numbers':'背番号：{list}','karte.numberRange':'{no}（{from}{to}）','karte.numberTo':'〜{to}',
    'karte.goal':'今の課題','karte.goalPh':'例：ステップが早く開く。トップで「ため」をつくる',
    'karte.goalEditNote':'書きかえて保存すると、いまの課題は取り組んだ期間といっしょに「これまでの課題」に残ります。言い回しを直すだけでも新しい課題として残ります。空にして保存すると、課題を終えます。',
    'karte.goalNone':'まだありません。試合やフォームを見て、次に取り組むことを書いておきましょう。','karte.goalSince':'{date}から取り組み中',
    'karte.goalChange':'次の課題に変える・直す','karte.goalWrite':'書く','karte.goalLog':'これまでの課題（{n}）','karte.goalRange':'{from}〜{to}',
    'karte.formNote':'FormNoteでフォームを見る ↗','karte.formNoteUrl':'https://yatti3g-byte.github.io/form-note/',
    'karte.batTotal':'打撃（通算）','karte.noBat':'まだ打席の記録がありません。',
    'karte.tAvg':'打率','karte.tObp':'出塁率','karte.tOps':'OPS','karte.tH':'ヒット','karte.tRbi':'打点','karte.tBb':'四死球','karte.tSb':'盗塁','karte.tKr':'三振率',
    'karte.batNote':'{g}試合 {pa}打席 {ab}打数。直近{n}試合の打率は <b>{avg}</b>（{rab}打数{up}）。','karte.batUp':'。通算を上回っています',
    'karte.batTrend':'打撃の推移','karte.pitTotal':'ピッチャー（通算）','karte.tIp':'投球回','karte.tNp':'球数','karte.tEra':'防御率','karte.tKr9':'奪三振率',
    'karte.pitNote':'{g}試合{wl}。防御率・奪三振率は{inn}回換算（試合の回数設定でいちばん多いもの）。自責点は簡易判定です。{pa}','karte.pitWl':'　{w}勝{l}敗',
    'karte.pitPaNote':'打席の結果だけを入れた試合は、球数に入りません。','karte.pitTrend':'投球の推移',
    'karte.startOwn':'自分のチームで記録を始める','karte.sampleNote':'サンプルは、ホームの「そのほか」から消せます',
    'karte.byGame':'試合ごとの記録','karte.hDate':'日付','karte.hOpp':'相手','karte.hLine':'成績','karte.hRes':'打席の内容',
    'karte.line':'{ab}-{h}','karte.lineRbi':' {n}打点','karte.ip':'{ip}回','karte.ipK':' {n}K','karte.ipMark':' {m}','karte.lineSep':' / ','karte.resSep':'、',
    'karte.win':'○','karte.loss':'●','karte.draw':'△','karte.byGameNote':'行を押すと、その試合を開きます。○勝ち ●負け △引き分け',
    'karte.sprayAll':'打球の方向（全試合）','karte.sprayLabel':'{name}の打球方向。塗りつぶしがヒット','karte.sprayNote':'●ヒット　○アウトなど',
    'karte.goalSaveFail':'保存できませんでした（ブラウザの空き容量など）。書いた内容は残しています',
    'karte.goalSaved':'課題を保存しました','karte.goalSavedLog':'（前の課題は「これまでの課題」に残しました）','karte.goalDone':'課題を終えました（「これまでの課題」に残しました）',
    // 推移のグラフ
    'tr.obp':'出塁率','tr.obpD':'ヒットと四死球で塁に出た割合','tr.kr':'三振率','tr.krD':'打席のうち三振の割合（低いほど良い）',
    'tr.whiff':'空振り率','tr.whiffD':'振ったうち空振りの割合（低いほど良い）。1球ずつ記録した試合だけ',
    'tr.ppp':'1打席あたりの投球数','tr.pppD':'1打席で投げさせた球数。粘れているか。1球ずつ記録した試合だけ',
    'tr.avg':'打率','tr.avgD':'少ない打数では偶然の差が大きい数字です',
    'tr.fps':'初球ストライク率','tr.fpsD':'投球を記録したバッターのうち、初球がストライク（見逃し・空振り・ファウル・打球）だった割合',
    'tr.bbr':'四死球率','tr.bbrD':'対戦したバッターのうち四死球の割合（低いほど良い）',
    'tr.b3':'3ボールになったバッターの割合','tr.b3D':'3ボールまでいったバッターの割合（低いほど良い）。1球ずつ記録した試合だけ',
    'tr.uPa':'打席','tr.uSwing':'スイング','tr.uAb':'打数','tr.uBf':'人',
    'tr.needTwo':'{d}。2試合以上になると推移が見えます。','tr.label':'{name}の推移。{n}試合。最新の試合 {last}、直近3試合 {recent}',
    'tr.read':'<b>{date} 対{opp}</b>　{name} {v}（{n}{unit}）　直近{rg}試合 <b>{r}</b>（{rn}{unit}）',
    'tr.legend':'点：その試合　線：直近3試合をまとめた値{goal}。{d}。','tr.legendGoal':'　縦線：課題に取り組み始めた日',
    // 保存の状態（試合の画面の上）
    'save.stOk':'✓ 保存済み','save.stSaving':'保存中…','save.stError':'⚠ 保存できていません',
    // 控えファイル
    'bk.shareTitle':'TapScoreの記録','bk.sent':'記録のファイルを送りました。ドライブやLINEのKeepなどに保存しておいてください','bk.saved':'記録のファイルを保存しました','bk.failed':'保存できませんでした',
    'bk.legacyReadFail':'以前の記録を読み込めませんでした','bk.legacyMakeFail':'以前の記録を控えファイルにできませんでした','bk.legacyTitle':'TapScoreの以前の記録',
    'bk.legacySent':'以前の記録を送りました。ドライブなどに保存してください','bk.legacySaved':'以前の記録を控えファイルに保存しました','bk.legacyFailed':'以前の記録を保存できませんでした',
    'file.readFail':'ファイルを読めませんでした','file.notTapScore':'TapScoreのファイルではないようです','file.notBackup':'TapScoreの控えファイルではないようです',
    'rb.allIn':'すべて入っていました','rb.allInKeep':'（この端末の方が新しい試合が{n}件あります）','rb.cantCheck':'変更前の記録を確認できなかったため、控えを戻しませんでした',
    'rb.rollbackFail':'控えの復元に失敗し、変更前の状態へ戻せませんでした。記録を確認してください','rb.writeFail':'控えファイルを開けませんでした（ブラウザの空き容量など）。何も変えていません',
    'rb.rosterFail':'名簿を戻せませんでした。何も変えていません','rb.added':'{n}試合を追加しました','rb.updated':'{n}試合を続きの記録に更新しました',
    'rb.forked':'{n}試合は別々に進んでいたので、両方残しました（「別の記録」）','rb.roster':'名簿に{n}人を追加しました','rb.sep':'。','rb.keep':'（この端末の方が新しい{n}試合はそのまま）',
    'fork.suffix':'（別の記録）','game.removeFail':'削除できませんでした',
    // 試合の読み込み（TapScoreで保存した試合・読み取りの結果のHTML）
    'imp.tooBig':'ファイルが大きすぎます','imp.htmlBroken':'TapScoreのHTMLですが、内容を読み取れませんでした',
    'imp.cannotOpen':'開けないファイルでした。TapScoreの控えファイルか、TapScoreで保存した試合のファイルを選んでください',
    'imp.teamN':'チーム{n}','imp.oppDefault':'相手チーム',
    'imp.wOuts':'{inning}：アウトが3つを超えるため、{name}の「{lbl}」をエラーでの出塁として入れました','imp.wCut':'{inning}：アウトの記録が3つに足りないままチェンジにしました',
    'imp.wRuns':'{inning}：得点が合いません（読み取り {read}点／取り込み後 {got}点）','imp.wMissing':'片方のチームの打撃記録がないため、そのチームの攻撃は「記録なしでチェンジ」として入れました',
    'imp.title':'読み込みました','imp.sum':'打席の結果・打順・交代・得点を取り込みました。「経過」で記録をタップすると訂正できます。',
    'imp.limits':'取り込めないもの・推定したもの','imp.noPitch':'球数は読み取り結果にないため、打席の結果だけを入れています（投球数は空欄）。続きは「打席の結果だけ」の入力で記録できます。',
    'imp.runners':'ランナーの進み方は、打点と生還の印から推定しています。','imp.more':'ほか{n}件','imp.ok':'経過を確認する',
    // 名簿の画面
    'roster.title':'自チームの名簿','roster.lead':'背番号と名前を登録しておくと、打順やピッチャーの入力で選べます。クラブはいくつでも登録できます。',
    'roster.clubs':'クラブ','roster.noClubName':'（クラブ名なし）','roster.addClub':'＋ クラブを追加',
    'roster.clubName':'クラブ名','roster.clubPh':'例：〇〇少年野球クラブ','roster.alias':'別の書き方（複数なら読点「、」で区切る）','roster.aliasPh':'例：〇〇クラブ、〇〇野球部','roster.aliasSep':'、',
    'roster.opp':'対戦相手のチーム（1行に1チーム）','roster.oppPh':'例：△△ジュニア',
    'roster.squads':'チーム（試合ごとに選ぶ区分）','roster.squadsNote':'選手はクラブで1つの名簿です。Aチーム・Bチームなどは、試合を作るときに選びます。選手がどのチームで出ても、同じ選手の成績にまとまります。',
    'roster.sqDel':'{name}を消す','roster.sqPh':'例：Aチーム、低学年','roster.sqLabel':'チームの名前','roster.sqAdd':'＋ チームを追加',
    'roster.dupTitle':'「{name}」が{n}人います','roster.dupItem':'背番号{no}','roster.dupSq':'・{sq}','roster.dupSep':'／',
    'roster.dupBody':'（{list}）。同じ子なら1人にまとめると、成績もまとまります。兄弟など別の子なら、別名（下の名前）を入れて区別してください。','roster.dupMerge':'同じ子なので1人にまとめる',
    'roster.hNo':'背番号','roster.hName':'名前（姓）','roster.hNick':'別名（下の名前など）','roster.nth':'{n}人目',
    'roster.noLabel':'{who}の背番号','roster.nameLabel':'{who}の名前','roster.nickLabel':'{who}の別名','roster.left':'退団・卒団','roster.unleave':'戻す','roster.leave':'退団','roster.delLabel':'{who}を削除',
    'roster.rowsNote':'試合の記録がある選手は削除できません。「退団」にすると、成績は残したまま、新しい試合の打順の候補から外れます。','roster.addRow':'＋ 選手を追加',
    'roster.more':'クラブ名・別の書き方・対戦相手','roster.export':'このクラブの名簿をCSVで保存','roster.delClub':'このクラブを削除','roster.save':'名簿を保存',
    'roster.import':'CSVの名簿を読み込む','roster.importSub':'「チーム,背番号,名前（姓）,別名」の列があるCSV',
    'roster.foot':'CSVはクラブごとです。表計算ソフトで作るときは、1行目を「チーム,背番号,名前（姓）,別名（下の名前など）」にしてください。読み込むと、ファイル名（名簿_クラブ名_日付.csv）のクラブ名で、同じクラブがあればそこに入れ（同じ名前の選手は背番号などを更新、新しい選手は追加、CSVにない選手は消しません）、なければ新しいクラブとして追加します。「別の書き方」はCSVに入らないため、必要なら入れ直してください。名簿はこの端末のブラウザに保存されます。',
    // 名簿の読み込み
    'rf.added':'{n}人を追加しました（今の名簿にいる選手はそのまま）。確認して「名簿を保存」を押してください','rf.allIn':'読み込んだ名簿の選手は、すべて入っていました',
    'rf.notRoster':'名簿のファイルとして読めませんでした（「チーム,背番号,名前（姓）,別名」の列があるCSVを選んでください）',
    'rf.what':'{teams}チーム・{n}人','rf.whatOpp':'・対戦相手{n}件','rf.noClub':'クラブ名なし',
    'rf.filled':'「{club}」に読み込みました（追加{add}人・更新{up}人。CSVにない選手は残しています）。確認して「名簿を保存」を押してください',
    'rf.ask':'ファイル名からクラブ名がわかりませんでした。読み込んだ名簿（{what}）を、表示中の「{club}」に入れますか？（同じ名前の選手は更新、新しい選手は追加。いまの選手は消しません）',
    'rf.askYes':'このクラブに入れる','rf.askNo':'新しいクラブとして追加',
    // 名簿の操作
    'rs.leaveAsk':'名簿の変更を保存せずに戻りますか？','rs.leaveYes':'保存せずに戻る',
    'rs.clubUsed':'試合の記録がある選手がいるため、このクラブは削除できません','rs.delClubAsk':'「{club}」（{teams}チーム・{n}人）を名簿から削除しますか？','rs.delYes':'削除する',
    'rs.teamUsed':'試合の記録がある選手がいるため、このチームは削除できません。選手を「退団」にしてください','rs.noTeamName':'呼び名なし','rs.delTeamAsk':'「{team}」（{n}人）を名簿から削除しますか？',
    'rs.rowUsed':'試合の記録があるため削除できません。「退団」にしてください','rs.sqDeleted':'チームの区分を消しました（これまでの試合の区分はそのまま残ります）',
    'rs.mergeAsk':'「{name}」の2人を1人にまとめますか？試合の成績・課題もまとめます（背番号は{no}を残します）。','rs.mergeYes':'1人にまとめる','rs.merged':'1人にまとめました。「名簿を保存」で確定します',
    'rs.thisPlayer':'この選手','rs.leftDone':'{name}を退団・卒団にしました（成績は残ります。「名簿を保存」で確定）','rs.backDone':'{name}を在籍に戻しました',
    'rs.namedPlayer':'「{name}」','rs.numberedPlayer':'背番号{no}の選手','rs.nameRequired':'{who}は試合の記録があるため、名前を空にできません。やめる場合は「退団」にしてください',
    'rs.dupClub':'クラブ名「{name}」が2つあります','rs.dupNo':'{where}：背番号{no}が2人います（{a}・{b}）',
    'rs.gamesSaveFail':'名簿を保存できませんでした（試合の記録を保存できません）','rs.saveFail':'名簿を保存できませんでした（ブラウザの空き容量など）。入力はそのまま残っています',
    'rs.saved':'名簿を保存しました（{clubs}クラブ・{teams}チーム・{n}人）','rs.exported':'「{club}」の名簿をCSVで書き出しました','rs.exportClub':'クラブ','rs.exportFail':'書き出せませんでした',
    // サンプルを消す
    'sample.delAsk':'サンプルの試合（{n}試合）とサンプルの名簿を消しますか？自分で入れた試合と名簿は消えません。','sample.delYes':'サンプルを消す',
    'sample.rosterFail':'消せませんでした（保存できません）','sample.gamesFail':'試合を消せませんでした（保存できません）','sample.deleted':'サンプルを消しました',
    // LINE速報の文
    'line.ended':'【試合終了】','line.live':'【速報】','line.date':'{date} ','line.score':'{away} {r0} − {r1} {home}',
    'line.win':'（勝ち）','line.loss':'（負け）','line.draw':'（引き分け）','line.now':'{inning} {outs}アウト {runners}',
    'line.attackOf':'（攻撃：{team}）','line.attacking':'（攻撃中）','line.fielding':'（守備中）','line.pitcher':'ピッチャー {name} {n}球',
    'line.row':'{team} {cells}｜{r}','line.runsHead':'得点','line.run':'{inning} {who}{text}（{n}点）','line.who':'{who} ','line.last':'直前の打席：{inning} {who}{text}',
    // 共有の文の最後の行（DUGOUTTOOLS.md §7）。URL は入れない
    'line.foot':'（TapScoreで記録 · DugoutTools）',
    'line.opened':'LINEを開きました（速報の文はコピー済み）','line.copied':'速報の文をコピーしました。LINEに貼り付けてください',
    'line.openedNoCopy':'LINEを開きました。文が入っていないときは、速報の文を長押しでコピーして貼り付けてください','line.copyFail':'速報の文をコピーできませんでした。もう一度お試しください',
    // 端末の共有で送るとき（日本語のほかの言語版。I18N.md 決定5）
    'line.copiedNative':'速報の文をコピーしました。送りたいアプリに貼り付けてください',
    // ランナーの場面（LINE速報・AI相談の文）
    'runners.none':'ランナーなし','runners.1':'一塁','runners.2':'二塁','runners.3':'三塁','runners.12':'一・二塁','runners.13':'一・三塁','runners.23':'二・三塁','runners.123':'満塁',
    // 記録係の交代・途中経過
    'share.title':'記録係を交代する・途中経過を送る',
    'share.body':'このリンクを開いた人のスマホに、いまの記録がそのまま入ります。次の記録係に送れば続きから入力でき、途中経過を見せたい人にも送れます。送ったあとの入力は自動では届かないので、交代のたびに送り直してください。',
    'share.link':'引き継ぎリンク','share.copy':'リンクをコピー','share.send':'LINEなどで送る','share.sendTitle':'{away} {r0} – {r1} {home}',
    'share.copied':'リンクをコピーしました','share.copyHold':'リンクを長押ししてコピーしてください','share.failed':'送れませんでした。もう一度お試しください。',
    // 送られてきた試合の受け取り
    'recv.adopted':'試合の記録を受け取りました','recv.badLink':'リンクを読み取れませんでした。もう一度送ってもらってください','recv.badData':'リンクの内容が正しくありません',
    'recv.newer':'続きの記録（{n}件）を取り込みました','recv.older':'この端末の記録の方が先まで進んでいるので、そのままにしました',
    'recv.forkAsk':'この試合は、2台で別々に記録が進んでいます（共通の記録{common}件のあと、この端末に{mine}件、受け取った記録に{theirs}件）。どうしますか？',
    'recv.forkYes':'受け取った記録にする','recv.forkNo':'この端末の記録を残す','recv.forkAlt':'両方残す（別の試合として追加）',
    'recv.forkAdded':'受け取った記録を別の試合として追加しました。正しい方を残してください',
    // 書き出したHTML
    'doc.titleDate':'{title}（{date}）','doc.foot':'TapScoreで記録。このファイルはTapScoreのトップ画面の「ファイルを開く」で開くと、記録の訂正や続きの入力ができます。',
    'doc.saved':'HTMLを保存しました','doc.failed':'保存できませんでした',
    // 成績の画像
    'img.making':'画像を作っています…','img.fail':'画像を作れませんでした','img.hold':'画像を長押しして保存してください',
    'img.title':'成績の画像','img.alt':'スコアボードと両チームの打撃成績・ピッチャー成績をまとめた画像','img.note':'保存できないときは、画像を長押しして保存してください。',
    'img.save':'端末に保存','img.share':'LINEなどで送る','img.board':'スコアボード','img.batting':'{label}（{team}）の打撃成績',
    'img.appHint':'QRコードを読み取ってアプリを開く',
    // 選手のAI相談：集計の名前（相談文の中で、名前と値を並べて出す。値を読み出すときもこの名前を使う）
    'cq.s.pa':'打席','cq.s.ab':'打数','cq.s.h':'ヒット','cq.s.avg':'打率','cq.s.k':'三振','cq.s.bb':'四死球','cq.s.xbh':'長打','cq.s.rbi':'打点','cq.s.obp':'出塁率',
    'cq.sp.all':'全打席','cq.sp.recent':'直近5試合','cq.sp.before':'それより前','cq.sp.risp':'得点圏','cq.sp.none':'ランナーなし','cq.sp.early':'1〜3回','cq.sp.late':'4回以降',
    'cq.sp.pitched':'投球の記録がある打席','cq.sp.two':'追い込まれた打席','cq.sp.notTwo':'追い込まれる前に決着','cq.sp.firstSwing':'初球を振った打席','cq.sp.firstTake':'初球を見送った打席',
    'cq.sp.firstHit':'初球打ちの結果','cq.sp.whiffs':'空振りの数','cq.sp.called':'見逃しストライクの数','cq.sp.ppa':'1打席の平均球数',
    'cq.ps.bf':'対戦バッター','cq.ps.bb':'四死球','cq.ps.k':'三振','cq.ps.pitched':'投球の記録があるバッター','cq.ps.fps':'初球ストライク','cq.ps.b3':'3ボールまでいったバッター',
    'cq.ps.strike':'ストライク率','cq.ps.ppb':'バッター1人あたりの球数','cq.ps.two3':'3球以内に2ストライクにしたバッター','cq.ps.two':'追い込んだバッター','cq.ps.lead':'イニングの先頭バッター',
    'cq.ps.strikeV':'{pct}%（{st}/{np}球）','cq.ps.twoV':'{n}（三振{k}・ヒット{h}・四死球{bb}）','cq.ps.leadV':'{n}人（出塁{on}）',
    'cq.pb.b1':'1〜30球目','cq.pb.b2':'31〜50球目','cq.pb.b3':'51球目以降','cq.pb.line':'{band}：バッター{n} 出塁{on} 三振{k}',
    // 過程の数字
    'cq.proc.none':'打席なし','cq.proc.head':'{n}打席：出塁率{obp}（{on}/{d}） 三振率{kr}（{k}/{n}）',
    'cq.proc.pitch':' 空振り率{wr}（{wh}/{sw}スイング） 1打席の球数{ppa}（{p}打席）','cq.proc.two':' 追い込まれてから1打席{v}球（{n}打席）','cq.proc.noPitch':' （球数の記録なし）',
    // 掛け合わせ
    'cq.x.line':'- {label}：{list}','cq.x.firstSwing':'初球を振った打席の結果','cq.x.firstTake':'初球を見送った打席の結果',
    'cq.x.ahead':'結果の球がバッター有利のカウント（ボールが多い）','cq.x.even':'結果の球が五分のカウント','cq.x.behind':'結果の球がピッチャー有利のカウント（ストライクが多い）',
    'cq.x.two':'- 追い込まれてから：{n}打席で、2ストライクのあとに{after}球（うちファウル{foul}球、1打席平均{avg}球）',
    'cq.x.first01':'初球がストライク（見逃し・空振り・ファウル）で0-1から始まった打席','cq.x.first10':'初球がボールで1-0から始まった打席',
    'cq.x.takes':'- 見送った球{n}球のうちストライク（見逃し）{c}球（{pct}%）。初球のストライクを見逃した打席：{fc}/{p}打席',
    'cq.x.ks':'- 三振{n}の内訳：見逃し三振{kl}・空振り三振{ks}{other}','cq.x.ksOther':'・その他{n}',
    'cq.x.outs0':'無死','cq.x.outs1':'1死','cq.x.outs2':'2死','cq.x.outs':'{x}の打席','cq.x.lead':'イニングの先頭バッター',
    'cq.x.tto1':'その試合で同じピッチャーとの1打席目','cq.x.tto2':'同じピッチャーとの2打席目以降',
    'cq.x.third':'- 三塁にランナー・2死未満の打席：{n}打席で、打点がついた打席{rbi}（犠飛{sf}・三振{k}）','cq.x.first':'- 一塁にランナー・2死未満の打席：{n}打席で、併殺打{dp}',
    'cq.x.go':'ゴロ','cq.x.fo':'フライ','cq.x.lo':'ライナー','cq.x.hit':'ヒット','cq.x.e':'エラー','cq.x.other':'その他',
    'cq.x.bat':'- 前に飛んだ打球{n}本の内訳：{list}（ヒットは打球の種類を記録していません）',
    'cq.x.left':'左側（三塁・遊撃・左翼）','cq.x.right':'右側（一塁・二塁・右翼）','cq.x.center':'中央（ピッチャー・キャッチャー・中堅）',
    'cq.x.dir':'- 打球の方向（打球が飛んだ方向の野手）：{list}','cq.x.dirItem':'{side} {n}本（うちヒット{h}）','cq.x.sep':'、',
    // 用語の定義
    'cq.def.head':'# 用語の定義（アプリの計算）',
    'cq.def.seq':'- 球の順番：B=ボール（見送り） C=見逃しストライク S=空振り F=ファウル X=打った（前に飛んだ） D=死球。「-」は打席の結果だけを記録した試合で、球の順番がない。',
    'cq.def.count':'- カウント：結果の球を投げる前のボール-ストライク。','cq.def.two':'- 追い込まれた打席：打席の途中で2ストライクになった打席（2ストライクからの三振を含む）。',
    'cq.def.first':'- 初球を振った：初球が S・F・X。初球を見送った：初球が B・C。','cq.def.risp':'- 得点圏：二塁か三塁にランナーがいた打席。四死球：四球と死球。打数に四死球・犠打・犠飛は入らない。',
    'cq.def.hand':'- バッター・ピッチャーの左右（右打ち・左打ち）は記録していません。打球の方向から引っ張り・流しを決めつけないでください。ストライクゾーンのコース・高さも記録していません。',
    // 質問の候補
    'cq.q.goal.l':'課題は良くなっている？','cq.q.goal.q':'今の課題「{goal}」は、試合の記録で良くなっていますか？課題に取り組み始めた日の前と後、これまでの課題の期間とも、過程の数字で比べてください。',
    'cq.q.goal.h1':'1. 確認できる変化（期間・打席数とともに）','cq.q.goal.h2':'2. まだ確認できないこと（打席が足りないもの、記録がないもの）','cq.q.goal.h3':'3. 次の一手（次の練習か試合で確かめること1つ）',
    'cq.q.grow.l':'伸びているところは？','cq.q.grow.h1':'1. 伸びているところ（以前と直近を比べて、改善の兆しがある数字）',
    'cq.q.grow.h2':'2. 変わっていないところ・伸び悩んでいるところ（以前から続いていて、改善が確かめられない数字。結果が出なかっただけでは伸び悩みとしない）',
    'cq.q.grow.h3':'3. 課題への取り組みとの関係（確かめられることと、まだ確かめられないことを分けて）','cq.q.grow.h4':'4. 次の一手（次の練習か試合で確かめること1つ）',
    'cq.q.grow.q':'試合ごとの推移（過程の数字）から、伸びているところと、伸び悩んでいるところを教えてください。課題に取り組み始めた時期との関係も見てください。',
    'cq.q.strength.l':'隠れた強みは？','cq.q.strength.q':'結果（ヒット）が出ていても出ていなくても、1球ごとの記録を数えて初めて見える、この選手の隠れた強みと、打席内容の偏りを教えてください。',
    'cq.q.hidden.l':'見えていない傾向は？','cq.q.hidden.q':'試合を見ているだけでは気づきにくい、記録を数えて初めてわかるこの選手の傾向を教えてください。',
    'cq.q.sign.l':'待て・打ての判断は？','cq.q.sign.q':'初球・ボール先行・ストライク先行・追い込まれてからのカウントごとに、この選手に「打て」と「待て」のどちらを出すべきか、記録から判断材料を示してください。',
    'cq.q.sign.h1':'1. 打たせたいカウント（数字と打席数とともに）','cq.q.sign.h2':'2. 待たせたいカウント','cq.q.sign.h3':'3. 次の試合で出すサインや声かけ（1つ）',
    'cq.q.next.l':'次の練習で何をする？','cq.q.next.q':'記録から見て、次の練習で優先して取り組むことを1つ提案してください。',
    'cq.q.pitch.l':'ピッチャーとして崩れるきっかけは？','cq.q.pitch.q':'ピッチャーとして、崩れ始めるきっかけ（回・球数・カウント・先頭バッター・ランナー）が記録に表れていますか？交代のめやす（球数・回）も、記録から示してください。',
    'cq.q.free.l':'自分で書く',
    // ピッチャーの質問（体に関わる相談。DUGOUTTOOLS.md §7）：画面に出す注意と、相談文に入れる指示
    'cq.armWarn':'肩やひじに痛み・違和感がある選手は、AIに相談せず、投げさせないでください。','cq.armRule':'- 肩やひじに痛み・違和感がある選手は、投げさせない前提で考えてください。',
    // 相談文（選手）
    'cq.hidden':'この選手（選手A）','cq.named':'{name}{no}','cq.no':'（背番号{no}）','cq.default':'記録から見て、この選手について気づくことを教えてください。',
    'cq.role':'あなたは少年野球チームの監督・コーチの、データ分析の参謀です。下の「記録」は、スコア記録アプリTapScoreが、試合中に1球ずつ（または1打席ずつ）記録したデータから計算したものです。',
    'cq.where':'日付・相手・回',
    'cq.growRule1':'- 課題に取り組み始めた時期と数字の変化が重なっても、取り組みが原因だと断定しないでください。単に結果（ヒット）が出なかったことを「伸び悩み」としないでください。',
    'cq.growRule2':'- 比べられない項目や記録が足りない項目は、無理に分析せず「記録不足」と書いてください。',
    'cq.hAsk':'# 相談したいこと','cq.hHow':'# 答え方','cq.hRecord':'# 記録','cq.hPlayer':'## 選手','cq.player':'- {name}{left}','cq.left':'（退団・卒団）',
    'cq.goal':'- 今の課題：{goal}','cq.goalSince':'（取り組み始めた日：{date}）','cq.goalNone':'なし','cq.range':'- 記録の範囲：{n}試合{dates}','cq.rangeDates':'（{from}〜{to}）',
    'cq.hBat':'## 打撃の通算',
    'cq.bat':'打席{pa}・打数{ab}・ヒット{h}（二塁打{d2}・三塁打{d3}・本塁打{hr}）・打点{rbi}・三振{k}・四死球{bb}・盗塁{sb}・打率{avg}・出塁率{obp}・OPS{ops}',
    'cq.hSplits':'## 場面別（アプリで計算）','cq.split':'- {k}：{v}','cq.hCross':'## 掛け合わせ（アプリで計算）',
    'cq.hGoals':'## 課題の履歴','cq.noGoals':'- 課題の記録はありません。課題との関係は分析しないでください。','cq.hGoalsCalc':'## 課題の履歴と、その期間の打撃（アプリで計算）',
    'cq.goalLine':'- 課題{mark}「{text}」 {from}〜{to}：{v}{two}','cq.goalNow':'今','cq.goalNoPa':'この期間の打席なし','cq.goalTwo':'／追い込まれた打席：打席{pa} 三振{k} ヒット{h}',
    'cq.goalProc':'  過程の数字　{proc}','cq.goalPre':'- 課題を記録する前（〜{from}）：{v}',
    'cq.hCompare':'## 以前と直近の比較（過程の数字、アプリで計算）','cq.compareOld':'- 以前（{n}試合、{range}）：{proc}','cq.compareNew':'- 直近（3試合、{range}）：{proc}','cq.range2':'{from}〜{to}',
    'cq.hCompareNo':'## 以前と直近の比較','cq.compareNo':'- 試合が{n}試合しかないので、以前と直近は比べられません。',
    'cq.hTrend':'## 試合ごとの推移（古い順。直近3試合は、その試合を含む3試合をまとめた値）','cq.trendHead':'日付 | 相手 | 打席 | ヒット | 三振 | 四死球 | 出塁率（直近3試合） | 空振り/スイング | 1打席の球数',
    'cq.trendObp':'{v}（{r}）','cq.hPas':'## 打席の一覧（新しい順{which}）','cq.pasLatest':'、最新{n}打席','cq.pasAll':'、全{n}打席',
    'cq.pasHead':'日付 | 相手 | 回 | アウト | ランナー | 球の順番 | カウント | 結果','cq.paInn':'{n}回','cq.paOuts':'{n}死','cq.paRbi':'（打点{n}）',
    'cq.noPa':'（まだ打席の記録がありません）',
    'cq.hPit':'## ピッチャー','cq.pitHead':'試合ごと：日付 | 相手 | 投球回 | 球数 | 回ごとの球数 | 被安打 | 四死球 | 三振 | 失点 | 自責点','cq.pitInn':'{i}回{n}','cq.pitMark':'（{m}）',
    'cq.pitSum':'- 対戦のまとめ：{list}','cq.pitByInn':'- 回ごとの対戦：{list}','cq.pitByInnItem':'{inn}回 バッター{bf} 四死球{bb} 三振{k}','cq.pitBand':'- その試合の球数ごとの対戦（バッターに投げ始めた時点の球数）：{list}',
    'cq.pitTrend':'- 試合ごとの推移（古い順）：日付 | バッター | 四死球 | 初球ストライク | 3ボールまで',
    // 共通の指示
    'cq.rules':'# 守ってほしいこと','cq.r1':'- 根拠は、下の記録の数字と場面だけにしてください。記録にないこと（フォーム・体格・性格・天気など）は推測しないでください。',
    'cq.r2':'- 数字を使うときは、何試合・何打席（何人）の中の数字かを添えてください。どちらかが10打席未満（または3試合未満）の比較は、結論を「まだ判断できない」と保留したうえで、その少ない打席に共通する特徴に絞って述べてください。',
    'cq.r3':'- 監督・コーチはベンチで試合を見ています。見ればわかる事実（「ヒットが出ていない」「初球からよく振る」など）や、精神論・一般論（「積極的に振ろう」など）は省き、記録の数字を掛け合わせて初めてわかる偏りや、意外な強みを優先してください。',
    'cq.r4':'- 掛け合わせた数字は、下の「掛け合わせ（アプリで計算）」をそのまま使い、打席の一覧から数え直さないでください。',
    'cq.r5':'- 根拠にした場面を、{what}で1つ以上あげてください。','cq.r6':'- 選手は子どもです。否定的な言い方は避け、次の練習か試合で「これだけ意識すればいい」という具体的な声かけを1つ添えてください。',
    'cq.r7':'- 日本語で、全体で400〜500字に。',
    'cq.feel':'（ベンチから見た監督・コーチの印象）「{v}」。この印象と記録が合っているところ、ずれているところも教えてください。',
    'cq.aliasMine':'選手{x}','cq.aliasOpp':'相手{n}',
    // 相談の入れもの（画面）
    'cq.box':'{who}AIに相談','cq.boxPlayer':'この選手について','cq.boxGame':'この試合について','cq.boxTeam':'このチームについて',
    'cq.freeLabel':'相談したいこと','cq.feelLabel':'前提（ベンチから見た印象・悩み）','cq.feelPh':'ベンチから見た印象・悩み',
    'cq.hide':' 選手の名前を伏せる（「選手A」などとして渡す）','cq.textLabel':'AIへの質問文','cq.send':'質問文をコピーして、AIアプリに送る',
    'cq.note':'数字はこのアプリが計算したものだけを渡すので、AIの答えにも根拠が付きます。',
    'cq.pIntro':'質問とこの選手の記録をまとめた相談用の文章を作ります。',
    'cq.pNote':'渡すのは、この選手の打席・投球の記録、今の課題、相手チーム名です。ほかの選手のことは入りません。打席が少ないうちは、AIも「まだ判断できない」と答えるように指示しています。',
    'cq.pPh':'例：最近、打順を2番から6番にしたが、記録上の違いはある？',
    // 相談文を送る
    'cq.needFree':'相談したいことを書いてください','cq.sentCopied':'質問文はコピー済みです。AIアプリに文章が入っていないときは、貼り付けてください。',
    'cq.copied':'質問文をコピーしました。','cq.copiedPaste':'質問文をコピーしました。AIアプリに貼り付けてください。','cq.hold':'質問文を長押しでコピーして、AIアプリに貼り付けてください。',
    'cq.gptOpened':'ChatGPTを開きました。質問文はコピー済みなので、文章が入っていないときは貼り付けてください。','cq.select':'質問文を選んでコピーし、AIアプリに貼り付けてください。',
    // 試合とチームの相談で共通
    'cq.innItem':'{i}回{v}','cq.innNone':'x','cq.g.role':'あなたは少年野球チームの監督・コーチの、データ分析の参謀です。下の「記録」は、スコア記録アプリTapScoreが、試合中に1球ずつ（または1打席ずつ）記録したデータです。',
    'cq.orderN':'{n}番','cq.first':'先攻','cq.second':'後攻',
    // 試合の質問
    'cq.gq.turn.l':'試合を左右した要因は？','cq.gq.turn.live':'ここまでの試合の流れを左右している要因','cq.gq.turn.tie':'同点になった要因と、勝ち越せなかった（勝ち越されなかった）要因',
    'cq.gq.turn.win':'勝ちにつながった要因','cq.gq.turn.lose':'負けにつながった要因','cq.gq.turn.any':'試合結果を左右した要因',
    'cq.gq.turn.q':'この試合で、{base}は何ですか？目立った場面を並べるのではなく、得点・失点の構造（何で出塁し、何で進み、何で得点したか）、自責点とエラー、得点圏の打席と残塁から、記録を集計して初めてわかる要因を示してください。試合経過の説明は不要です。',
    'cq.gq.opp.l':'相手ピッチャーの攻略は？','cq.gq.mineSubj':'自チームが',
    'cq.gq.opp.pitch':'相手ピッチャーの投球（回ごとの球数・四死球・初球の入り方・カウント）から、次に対戦するときに{who}狙えることはありますか？',
    'cq.gq.opp.noPitch':'相手ピッチャーの投球（回ごとの四死球・被安打・三振と、バッターの結果）から、次に対戦するときに{who}狙えることはありますか？（この試合は球数を記録していません）',
    'cq.gq.pchg.l':'ピッチャー交代のタイミングは？','cq.gq.pchg.mine':'自チームの','cq.gq.pchg.both':'両チームの','cq.gq.pchg.q':'{who}ピッチャー交代のタイミングは、記録から見て適切でしたか？{how}',
    'cq.gq.pchg.pitch':'球数と、回ごとの四死球・被安打の変化から考えてください。','cq.gq.pchg.noPitch':'回ごとの四死球・被安打・失点の変化から考えてください（球数は記録していません）。',
    // 得点したランナーの出塁のしかた・打席以外の進塁
    'cq.how.hit':'ヒット','cq.how.walk':'四球','cq.how.hbp':'死球','cq.how.error':'エラー','cq.how.fc':'野選','cq.how.out':'凡打のあいだ','cq.how.sac':'犠打','cq.how.strikeout':'振り逃げ','cq.how.other':'その他',
    'cq.adv.SB':'盗塁','cq.adv.WP':'ワイルドピッチ','cq.adv.PB':'パスボール','cq.adv.BK':'ボーク','cq.adv.ADV':'その他の進塁','cq.adv.CS':'盗塁死','cq.adv.PO':'けん制死','cq.adv.sh':'犠打','cq.adv.sf':'犠飛',
    // 得点・失点の構造
    'cq.rs.h':'ヒット','cq.rs.bb':'四死球','cq.rs.e':'エラーで出塁','cq.rs.fc':'野選','cq.rs.kd':'振り逃げ',
    'cq.rs.runs':'- 得点{r}（相手ピッチャーの失点{pr}、うち自責点{er}{unearned}）','cq.rs.unearned':'。自責にならない失点{n}は、エラー・パスボールなどがからんだもの',
    'cq.rs.on':'- 出塁：{list}（打席{pa}）{lob}','cq.rs.lob':'　残塁{n}','cq.rs.how':'- 得点したランナーの出塁のしかた：{list}','cq.rs.adv':'- 打席以外の進塁・走塁：{list}',
    'cq.rs.scored':'- 得点が入ったプレー：{list}','cq.rs.scoredItem':'{inn} {play}（+{n}）','cq.rs.sep':'、',
    'cq.rs.risp':'- 得点圏（二塁か三塁にランナー）の打席：{pa}打席・{ab}打数{h}ヒット・三振{k}・四死球{bb}・打点{rbi}',
    'cq.rs.lead':'- 先頭バッターが出塁した回：{on}回中、得点した回{onS}（{onR}点）／出塁しなかった回：{off}回中、得点した回{offS}（{offR}点）',
    'cq.rs.two':'- 2死からの得点：{n}点（全{all}点）',
    'cq.rs.ctl':'- 投げたピッチャーの制球（バッター | 初球ストライク | ストライク率 | 3ボールまでいったバッター）：{list}','cq.rs.ctlItem':'{name} {n}人 | {fs}/{n} | {pct}% | {b3}',
    // 試合の相談文
    'cq.g.default':'この試合の記録から、気づくことを教えてください。','cq.g.mine':'・自チーム','cq.g.where':'回・表裏・打順・アウト・ランナー',
    'cq.g.rule1':'- 事実（記録にあること）と、記録からの解釈を分けて書いてください。個人を責めず、チームとして次に確かめられる形にしてください。',
    'cq.g.rule2':'- 記録の数字どうしに食い違いがあれば、分析の前に1行で指摘してください。','cq.g.noPitch':'- この試合は球数を記録していません。球数やピッチャーの負担については評価しないでください。',
    'cq.g.how1':'1. 試合を分けた最大の要因（1つ。数字と場面で）','cq.g.how2':'2. 得点・失点の構造（自チームの得点と失点を比べて）',
    'cq.g.how3':'3. 見逃せない場面（最大3つ。なぜ重要かを、回・表裏・打順・アウト・ランナーとともに）','cq.g.how4':'4. 次の練習・試合で確かめること（1〜2個）',
    'cq.g.hGame':'## 試合','cq.g.game':'- {date}　{t0}（{s0}） {r0} - {r1} {t1}（{s1}）　{state}　{reg}回制','cq.g.mid':'{inn}の途中','cq.g.before':'開始前',
    'cq.g.played':'- 実際に攻撃した回：{list}{short}','cq.g.playedItem':'{team} {n}回','cq.g.short':'（{reg}回制だが、{mx}回まで行って{end}）',
    'cq.g.pitch':'- 投球数：{how}{hide}','cq.g.pitchYes':'1球ずつ記録','cq.g.pitchNo':'打席の結果だけを記録（球数なし）','cq.g.hide':'。選手の名前は伏せています（{how}）',
    'cq.g.hideMine':'自チーム：選手A〜、相手：相手1〜','cq.g.hideBoth':'先攻：選手A〜、後攻：相手1〜',
    'cq.g.hBoard':'## スコアボード','cq.g.board':'- {team}：{inns}　計{r} 安{h} 失{e}',
    'cq.g.hBat':'## {team}（{side}）の打撃','cq.g.batHead':'打順 | 選手 | 守備 | 打席 | 打数 | ヒット | 打点 | 三振 | 四死球 | 盗塁 | 打席の結果','cq.g.paItem':'{i}回{lbl}',
    'cq.g.hPit':'## {team}のピッチャー','cq.g.pitHead':'ピッチャー | 登板 | 投球回 | 球数 | 回ごとの球数 | バッター | 被安打 | 四死球 | 三振 | 失点 | 自責点',
    'cq.g.hStruct':'## 得点・失点の構造（アプリで計算）','cq.g.struct':'### {team}（{side}）の攻撃 ＝ {def}の守り',
    'cq.g.hLog':'## 経過（記録した順）','cq.g.logNote':'アウト・ランナーは結果が出る直前。','cq.g.logHead':'回 | 打順・バッター | アウト | ランナー | 球の順番 | 結果 | 得点 | ピッチャー',
    'cq.g.outs':'{n}死','cq.g.sub':'（{v}）','cq.g.runs':'+{n}点（{sc}）','cq.g.runsCol':' | +{n}点（{sc}）',
    'cq.g.intro':'質問とこの試合の記録（スコアボード・打撃・ピッチャー・1打席ずつの経過）をまとめた相談用の文章を作ります。',
    'cq.g.note':'渡すのは、この試合の両チームの記録と、チーム名です。名前を伏せると、両チームの選手の名前を記号に置きかえます。','cq.g.ph':'例：5回の守りで崩れた原因は記録に表れている？',
    // チームの質問
    'cq.tq.wl.l':'勝ち試合と負け試合の違いは？','cq.tq.wl.q':'勝った試合と負けた試合で、記録の上で何が違いますか？打撃・ピッチャー・エラーの数字で比べてください。',
    'cq.tq.order.l':'打順の組み方は？','cq.tq.order.q':'記録から見て、打順の組み方で見直せるところはありますか？選手ごとの出塁率・長打・得点圏の結果から考えてください。',
    'cq.tq.runs.l':'得点・失点のパターンは？','cq.tq.runs.q':'このチームは、どの回に、どんな形で点を取り、点を取られていますか？',
    'cq.tq.prac.l':'練習の優先順位は？','cq.tq.prac.q':'チームとして、次の練習で優先して取り組むことを2つまで、記録の根拠つきで提案してください。',
    // チームの相談文
    'cq.t.default':'このチームの記録から、気づくことを教えてください。','cq.t.hTeam':'## チーム',
    'cq.t.team':'- {team}{sq}　{n}試合（{range}）　{w}勝{l}敗{d}{live}','cq.t.sq':'（{v}の試合だけ）','cq.t.range':'{from}〜{to}','cq.t.draw':'{n}分','cq.t.live':'（途中の試合を含む）',
    'cq.t.pitch':'- 投球数を記録した試合：{n}試合{hide}','cq.t.hide':'。選手の名前は伏せています（選手A〜）','cq.t.none':'（まだ試合の記録がありません）',
    'cq.t.hGames':'## 試合ごと','cq.t.gamesHead':'日付 | 相手 | 先攻/後攻 | スコア（自-相手） | 結果 | ヒット（自-相手） | エラー（自-相手） | 回ごとの得点 | 回ごとの失点',
    'cq.t.W':'勝','cq.t.L':'負','cq.t.D':'分','cq.t.live2':'途中',
    'cq.t.rf':'- 回ごとの得点の合計：{v}','cq.t.ra':'- 回ごとの失点の合計：{v}',
    'cq.t.hBat':'## チームの打撃（場面別、アプリで計算）','cq.t.win':'勝った試合','cq.t.lose':'負けた試合',
    'cq.t.first':'- 初球を振った打席：{n}／{p}打席　1打席の平均球数：{avg}','cq.t.hCross':'## 掛け合わせ（チーム全体、アプリで計算）',
    'cq.t.hPlayers':'## 選手ごとの打撃','cq.t.playersHead':'選手 | 打席 | 打数 | ヒット | 長打 | 打率 | 出塁率 | OPS | 三振 | 四死球 | 盗塁 | 打点 | 多い打順','cq.t.offRoster':'（名簿外）',
    'cq.t.hPit':'## ピッチャーごと','cq.t.pitHead':'ピッチャー | 試合 | 投球回 | 球数 | 被安打 | 四死球 | 三振 | 失点 | 自責点 | 防御率 | 勝敗','cq.t.era':'{v}（{n}回換算）','cq.t.wl':'{w}勝{l}敗',
    'cq.t.hAvg':'## 勝ち・負けの1試合平均','cq.t.avg':'- {label}（{n}試合）：得点{r} 失点{ra} ヒット{h} エラー{e} 与四死球{bb} 打線の三振{k}',
    'cq.t.intro':'質問とこのチームの全試合の記録（試合ごとの結果・回ごとの得失点・場面別の打撃・選手ごと・ピッチャーごと）をまとめた相談用の文章を作ります。',
    'cq.t.note':'渡すのは、このチームの試合の記録と、チーム名・相手チーム名です。打席ごとの細かい経過は入れず、集計だけを渡します。','cq.t.ph':'例：後攻の試合で負けが多いのはなぜ？',
    // チュートリアル（tour.<種類>.<手順の番号>.t＝見出し・b＝説明）
    'tour.view.t':'記録画面の見方',
    'tour.view.d':'点数・場面・入力ボタン・経過・成績の見方',
    'tour.view.1.t':'点数',
    'tour.view.1.b':'両チームの点数です。左が先攻、右が後攻。いま攻撃しているチームの名前に色がつきます。',
    'tour.view.2.t':'4つの画面',
    'tour.view.2.b':'「記録」で入力、「経過」で打席ごとの記録、「成績」で打撃・ピッチャー成績、「打順」で打順と選手交代を見ます。',
    'tour.view.3.t':'グラウンド',
    'tour.view.3.b':'白い丸が守っている選手、黒い丸の数字がバッターの打順です。ランナーが出ると塁の上に打順の数字が出ます。ランナーを指で動かすと、盗塁や進塁を入れられます。',
    'tour.view.4.t':'いまの場面',
    'tour.view.4.b':'何回の表か裏か、ボール・ストライク・アウトのランプ、バッターの名前、ピッチャーの名前と球数（その回の球数）がわかります。',
    'tour.view.5.t':'直前の記録',
    'tour.view.5.b':'いま入れた記録が出ます。間違えたら「直す」。右はしの「保存済み」は、この端末に保存できている印です。',
    'tour.view.6.t':'入力ボタン',
    'tour.view.6.b':'1球ごとに押します。打ったら「打った」→結果→打球の方向の野手。「その他」から、打席の結果だけを入れる簡単な入力にも切りかえられます。',
    'tour.view.7.t':'経過',
    'tour.view.7.b':'打席ごとの結果と、ランナーの動き、点が入った場面が新しい順に並びます。記録を押すと、あとから訂正できます。',
    'tour.view.8.t':'スコアボード',
    'tour.view.8.b':'回ごとの点数と、計（合計点）・安（ヒット）・失（エラー）です。',
    'tour.view.9.t':'打撃成績',
    'tour.view.9.b':'選手ごとの打席の結果と、打数・ヒット・打点などです。下にピッチャー成績や打球の方向も続きます。',
    'tour.view.10.t':'打順',
    'tour.view.10.b':'背番号・名前・守備位置です。試合中の代打・守備交代・ピッチャー交代も、ここ（または記録画面の「選手交代」）で入れます。',
    'tour.view.11.t':'見方は以上です',
    'tour.view.11.b':'このサンプル試合は自由にさわって大丈夫です。トップ画面の「サンプルの試合と名簿を消す」でまとめて消せます。',
    'tour.prep.t':'試合の準備',
    'tour.prep.d':'名簿の登録から、打順を入れて始めるまで',
    'tour.prep.1.t':'名簿を登録する',
    'tour.prep.1.b':'最初に、自チームの選手（背番号・名前）を名簿に登録します。表計算ソフトで作ったCSVも読み込めます。',
    'tour.prep.2.t':'選手の一覧',
    'tour.prep.2.b':'選手はクラブで1つの名簿です。Aチーム・Bチームなどは上の「チーム」に足しておき、試合ごとに選びます。背番号は大会で変わったら、打順で新しい番号を入れると名簿も合わせられます。',
    'tour.prep.3.t':'新しい試合',
    'tour.prep.3.b':'「新しい試合を始める」で試合を作ります。自チームは前回のチームが入っているので、相手チーム名を入れるだけで始められます。',
    'tour.prep.4.t':'名簿とチームを選ぶ',
    'tour.prep.4.b':'自チームの側で名簿（クラブ）を選び、Aチーム・Bチームなどの区分があれば選びます。選手はクラブで1つの名簿なので、どのチームで出ても同じ選手の成績にまとまります。',
    'tour.prep.5.t':'打順を入れる',
    'tour.prep.5.b':'候補の名前を押した順に、1番から入ります。背番号を打っても入ります。同じチームの前の試合があれば「前回の打順を入れる」も使えます。',
    'tour.prep.6.t':'準備は以上です',
    'tour.prep.6.b':'打順を保存したら「記録」タブで先攻・後攻を選んで、記録を始めます。',
    'tour.karte.t':'選手カルテ',
    'tour.karte.d':'選手ごとの通算成績・試合ごとの記録・今の課題',
    'tour.karte.1.t':'選手カルテ',
    'tour.karte.1.b':'名簿の選手ごとに、全試合の成績が貯まります。試合の「打順」で名簿のチームを選んだ試合が入ります。',
    'tour.karte.2.t':'選手の一覧',
    'tour.karte.2.b':'背番号・名前・出場試合数・打率と、課題があるかがわかります。押すと、その選手のページを開きます。',
    'tour.karte.3.t':'通算の成績',
    'tour.karte.3.b':'打率・出塁率・OPS（出塁率と長打率を足した数字）などの通算と、直近5試合の打率です。直近の打率には打数も出ます。少ない打数の差は偶然のこともあります。',
    'tour.karte.4.t':'成長の推移',
    'tour.karte.4.b':'試合ごとの点と、直近3試合をまとめた線で、出塁率・三振率・空振り率などの変化を見ます。点を押すと、その試合の値と打席数が出ます。',
    'tour.karte.5.t':'今の課題',
    'tour.karte.5.b':'次に取り組むことを書いておけます。書きかえても前の課題は期間といっしょに残り、推移のグラフに取り組み始めた日の縦線が出ます。',
    'tour.karte.6.t':'試合ごとの記録',
    'tour.karte.6.b':'日付・相手・成績・打席の内容です。行を押すと、その試合を開きます。',
    'tour.karte.7.t':'試合のあとのふりかえり',
    'tour.karte.7.b':'試合が終わると、成績タブの上に選手ごとの今日の成績が出ます。「カルテ」でその選手のページへ移れます。',
    'tour.karte.8.t':'選手カルテは以上です',
    'tour.karte.8.b':'退団・卒団した選手も、成績は残って一覧の下に出ます。',
    'tour.ai.t':'AIに相談',
    'tour.ai.d':'選手・試合・チームの記録をAIアプリに渡して相談する',
    'tour.ai.1.t':'質問を選ぶ',
    'tour.ai.1.b':'選手カルテの下の「AIに相談」で、聞きたいことを選びます。「自分で書く」もできます。',
    'tour.ai.2.t':'質問文を確かめる',
    'tour.ai.2.b':'質問・AIへの指示・この選手の記録が入っています。数字はこのアプリが計算したものなので、AIの答えにも根拠の打席が付きます。直してから送ることもできます。',
    'tour.ai.3.t':'名前を伏せてAIへ',
    'tour.ai.3.b':'名前は初めから「選手A」に置きかえてあります。「質問文をコピーして、AIアプリに送る」を押すと、ChatGPTなどに送れます。',
    'tour.ai.4.t':'試合について相談',
    'tour.ai.4.b':'試合の成績タブでは、試合を左右した要因（得点・失点の構造）・相手ピッチャーの攻略・ピッチャー交代のタイミングを相談できます。',
    'tour.ai.5.t':'チームについて相談',
    'tour.ai.5.b':'選手カルテの一覧のいちばん下では、勝ち試合と負け試合の違い・打順・得点と失点のパターン・練習の優先順位を相談できます。',
    'tour.ai.6.t':'AIに相談は以上です',
    'tour.ai.6.b':'試合の記録が多いほど、AIの答えの根拠が増えます。打席が少ないうちは「まだ判断できない」と答えるように指示しています。',
    'tour.demo.t':'1分体験',
    'tour.demo.d':'サンプルの選手で、記録からAI相談まで',
    'tour.demo.1.t':'選手カルテ',
    'tour.demo.1.b':'試合を記録すると、自動でできます。打率は.250。',
    'tour.demo.2.t':'でも、中身は伸びている',
    'tour.demo.2.b':'課題を始めた日（縦線）から、出塁率が上がっています。',
    'tour.demo.3.t':'質問を選ぶ',
    'tour.demo.3.b':'質問を選ぶだけ。数字はアプリがまとめます。',
    'tour.demo.4.t':'AIに聞いてみる',
    'tour.demo.4.b':'ボタン1つで、AIアプリに質問文が入ります。',
    'tour.demo.4.al':'AIアプリに送る',
    'tour.input.t':'記録の入力',
    'tour.input.d':'1球ずつの入れ方・打ったとき・訂正（実際に押しながら）',
    'tour.input.1.t':'1球ずつ押す',
    'tour.input.1.b':'ピッチャーが1球投げるたびに押します。「ボール」を押してみましょう。',
    'tour.input.2.t':'ストライクは3つ',
    'tour.input.2.b':'見逃し・空振り・ファウルを分けて押します。どれか押してみましょう。',
    'tour.input.3.t':'打ったら「打った」',
    'tour.input.3.b':'打球が前に飛んだら「打った」。押してみましょう。',
    'tour.input.4.t':'結果を選ぶ',
    'tour.input.4.b':'よく使う結果は下の大きいボタンです。「ゴロ」を押してみましょう。',
    'tour.input.5.t':'打球の方向',
    'tour.input.5.b':'打球を捕った野手を押します。ランナーがいれば、行き先を確かめて記録します。',
    'tour.input.6.t':'間違えたら',
    'tour.input.6.b':'いま入れた記録がここに出ます。「直す」で訂正、「↩ 取り消し」で1つ前に戻せます。',
    'tour.input.7.t':'盗塁・進塁',
    'tour.input.7.b':'ランナーを指で次の塁へ動かすか、「盗塁・進塁」で入れます。',
    'tour.input.8.t':'もっと簡単に',
    'tour.input.8.b':'「その他」から、打席の結果だけを入れる方法にも切りかえられます。',
    'tour.input.9.t':'入力は以上です',
    'tour.input.9.b':'このサンプル試合は、自由に入力して大丈夫です。',
    'tour.subs.t':'選手交代',
    'tour.subs.d':'代打・代走・守備交代・ピッチャー交代の入れ方',
    'tour.subs.1.t':'選手交代はここから',
    'tour.subs.1.b':'代打・代走・守備交代・ピッチャー交代は、記録画面の「選手交代」から入れます。',
    'tour.subs.2.t':'交代するチーム',
    'tour.subs.2.b':'交代するチームを選びます。はじめは守っているチームが選ばれています。',
    'tour.subs.3.t':'名前と守備位置を書きかえる',
    'tour.subs.3.b':'代打・代走は、その打順の名前を新しい選手に書きかえます。守備位置を選ぶと、その位置にいた選手と入れかわります。',
    'tour.subs.4.t':'ピッチャー交代',
    'tour.subs.4.b':'控えのピッチャーに代えるときは、ピッチャーの打順の名前を書きかえます。野手と入れかえるときは、その選手の守備位置を「投」にします。',
    'tour.subs.5.t':'交代を記録',
    'tour.subs.5.b':'まとめて入れたら「交代を記録」。経過に交代として残り、成績も交代の前と後で分かれます。',
    'tour.subs.6.t':'選手交代は以上です',
    'tour.subs.6.b':'間違えたときは、経過の交代の記録を押すと直せます。',
    'tour.after.t':'試合が終わったら',
    'tour.after.d':'試合の終え方・成績を送る・AIに相談・控えファイル',
    'tour.after.1.t':'試合を終える',
    'tour.after.1.b':'コールドや時間切れのときは、「その他」→「試合を終了する」で理由を選びます。あとで取り消して再開もできます。',
    'tour.after.2.t':'LINE速報',
    'tour.after.2.b':'スコアと、自チームの得点の入ったプレーを、文が入った状態でLINEに送れます。試合中もいつでも使えます。',
    'tour.after.3.t':'成績を画像で送る',
    'tour.after.3.b':'スコアと打撃・ピッチャー成績が1枚の画像になります。LINEなどで保護者に送れます。',
    'tour.after.4.t':'試合をAIに相談',
    'tour.after.4.b':'勝ち負けを分けた要因、先頭バッターや四球からの失点、ピッチャー交代のタイミングを相談できます。',
    'tour.after.5.t':'控えファイルを作る',
    'tour.after.5.b':'記録はスマホに自動で保存されています。ときどき控えファイルを作っておけば、スマホをなくしても戻せます。',
    'tour.after.6.t':'試合のあとは以上です',
    'tour.after.6.b':'次の試合は「新しい試合を始める」から。自チームと打順は前の試合から入れられます。',
    'tour.seen':'見た',
    'tour.min':'（約{n}分）',
    'tour.step':'{title}　{i} / {n}',
    'tour.close':'閉じる',
    'tour.end':'終わる',
    'tour.prev':'戻る',
    'tour.skip':'とばす',
    'tour.next':'次へ',
    'tour.sheetTitle':'チュートリアル',
    'tour.sheetSum':'サンプルの試合と名簿を使って案内します（ないときは自動で入れます。トップ画面の「サンプルの試合と名簿を消す」でまとめて消せます）。',
    'boot.missing':'保存データが見つからなかったため、自動の控えから戻しました',
    'boot.broken':'保存データが壊れていたため、自動の控えから戻しました',
    'sample.demoFail':'サンプルを入れられませんでした',
    'img.bullet':'・',
    'sample.players':'大西,森田,川村,石原,杉山,久保,野村,松井,北川,岡本,吉川,前田',
    'sample.oppPlayers':'三浦,小野,原田,竹内,金子,和田,中山,上野,柴田',
    'sample.oppRelief':'藤井,西村',
    'sample.team':'サンプルベアーズ',
    'sample.opp1':'サンプルホークス',
    'sample.opp2':'サンプルイーグルス',
    'sample.opp3':'サンプルライオンズ',
    'sample.liveName':'サンプル（途中）',
    'sample.doneName':'サンプル（終了）',
    'sample.storyName':'サンプル 第{n}戦',
    'sample.goal':'追い込まれたら、バットを短く持ってコンパクトに振る',
    'story.insight':'課題に取り組む前の{pre}打席と後の{post}打席で、打率は{a0}→{a1}{same}。でも、追い込まれてからの三振は{k0}/{t0}打席→{k1}/{t1}打席、1打席の球数は{p0}→{p1}球。',
    'story.same':'と同じ',
    'story.near':'とほぼ同じ'
  }
};
// 表示の言語：ページの lang（言葉の表 ENGINE_LANG と同じ決め方）。日本語のほかは言語別データ（data/<言語>/ui.js）の表。
// まだないときは空の表にして、日本語に倒す（項目がないことは記録する）
const UI_LANG=ENGINE_LANG;
if(UI_LANG!=='ja'&&!UI_STRINGS[UI_LANG])UI_STRINGS[UI_LANG]=(LANG_ENTRY.ui&&window[LANG_ENTRY.ui])||{};
// 速報の送り方：'line'＝LINEで送る（日本語版）、ほかは端末の共有（使えない端末はコピー）。I18N.md 決定5
const SHARE_MODE=(LANG_ENTRY.share||(UI_LANG==='ja'?'line':'native'))==='line'?'line':'native';
// 読み取りアプリの結果（日本語のHTML）を取り込むか。日本語版だけ（I18N.md 決定8）
const READER_IMPORT=LANG_ENTRY.reader!=null?LANG_ENTRY.reader===true:UI_LANG==='ja';
// 表にない key を使ったら記録する（テストで空であることを確かめる）。表示は日本語に倒す
window.TS_UI_MISSING_STRINGS=[];
function ut(key,vars){
  let text=(UI_STRINGS[UI_LANG]||UI_STRINGS.ja)[key];
  if(typeof text!=='string'){
    if(window.TS_UI_MISSING_STRINGS.indexOf(key)<0)window.TS_UI_MISSING_STRINGS.push(key);
    text=UI_STRINGS.ja[key];if(typeof text!=='string')return key;}
  return vars?tf(text,vars):text;
}

const $=(s,r)=>(r||document).querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ui={gid:null,tab:'score',mode:'idle',pend:null,rs:null,sheet:null,conf:null,statTeam:0,luTeam:0,luDraft:null,redo:[],
  loading:true,stale:false,local:false,failed:false,canWrite:true,drag:null,needRender:false,migrationFailed:false,legacyConflict:false,S:null};
let games={};
const store={db:null};
const dirty={},busy={};
// 保存キーの一覧（§2・§6）。すべてこの接頭辞で始める。接頭辞は言語の一覧の storagePrefix から決める
// （日本語は今のまま tapscore-。ほかの言語は tapscore-<言語>-。I18N.md 決定2）。tapscore- で始まらない値は使わない
const STORE_PREFIX=(()=>{const head='tapscore-',k=LANG_ENTRY.storagePrefix;if(typeof k==='string'&&/^tapscore-(?:[a-z0-9]+-)?$/.test(k))return k;return UI_LANG==='ja'?head:head+UI_LANG+'-';})();
const KEYS={games:STORE_PREFIX+'games-v1',clubs:STORE_PREFIX+'clubs-v1',prefs:STORE_PREFIX+'prefs',lastBackup:STORE_PREFIX+'lastbak',
  tourSeen:STORE_PREFIX+'tour-seen',toursSeen:STORE_PREFIX+'tours-seen'};
// 前の名前・前の版のときのキー（§6 の移し替え。読んで新しいキーに移し、消す）。日本語版だけが持っていたもの。
// ほかの言語版では読まない・移さない・消さない（null）
const LEGACY_KEYS=UI_LANG==='ja'?{games:'team-scorebook-games',clubs:'scorebook-roster-v2'}:{games:null,clubs:null};
const NEW_LS=KEYS.games,LEGACY_LS=LEGACY_KEYS.games;
let LS=NEW_LS,BAK=LS+'.bak',BRK=LS+'.broken';
const LEGACY_BAK=LEGACY_LS?LEGACY_LS+'.bak':null;
const localStorageScope=window.DTStorage&&typeof window.DTStorage.scope==='function'?window.DTStorage.scope(STORE_PREFIX):null;
const SAMPLE_SEED=[3,7];
const STORY_SEED=6973;
const DT=window.DTDateTime;

function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('show'),2600);}
function localYmd(d){const shared=DT&&typeof DT.toLocalDateString==='function'?DT.toLocalDateString(d):'';return shared||d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function today(){const shared=DT&&typeof DT.todayLocal==='function'?DT.todayLocal():'';return shared||localYmd(new Date());}
function addLocalDays(value,n){const shared=DT&&typeof DT.addDays==='function'?DT.addDays(value,n):'';if(shared)return shared;
  const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(value||'');if(!m)return '';
  const d=new Date(+m[1],+m[2]-1,+m[3]);if(d.getFullYear()!==+m[1]||d.getMonth()!==+m[2]-1||d.getDate()!==+m[3])return '';
  d.setDate(d.getDate()+n);return localYmd(d);}
function localDateFromYmd(value){const shared=DT&&typeof DT.parseLocalDate==='function'?DT.parseLocalDate(value):null;if(shared)return shared;
  const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(value||'');if(!m)return null;
  const d=new Date(+m[1],+m[2]-1,+m[3]);return d.getFullYear()===+m[1]&&d.getMonth()===+m[2]-1&&d.getDate()===+m[3]?d:null;}
function localDaysBetween(from,to){const shared=DT&&typeof DT.daysBetween==='function'?DT.daysBetween(from,to):null;if(typeof shared==='number')return shared;
  const a=/^(\d{4})-(\d{2})-(\d{2})$/.exec(from||''),b=/^(\d{4})-(\d{2})-(\d{2})$/.exec(to||'');if(!a||!b)return null;
  return Math.round((Date.UTC(+b[1],+b[2]-1,+b[3])-Date.UTC(+a[1],+a[2]-1,+a[3]))/86400000);}
function fmtDate(s){const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||'');if(!m)return '';const D=ET.dateLong;return typeof D==='function'?D(+m[1],+m[2],+m[3]):tf(D,{y:m[1],m:+m[2],d:+m[3]});}
// The memo line is hidden when it only repeats the two team names (the line below already shows them).
function gameMemo(g){const n=String(g.name||'').trim(),t=g.teams||[];return (n&&t[0]&&t[1]&&n.indexOf(t[0])>=0&&n.indexOf(t[1])>=0)?'':n;}
function newId(){return 'g'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);}
function canInput(){return ui.canWrite&&ui.S&&!ui.S.ended;}

/* ---------- storage ---------- */
// 端末への保存の読み書きは、すべてこの節の関数を通す（localStorage をじかに触るのはこの節だけ）。
// JSON の読み書きは shared/storage.v1.js（DTStorage）を使う。DTStorage を使わないのは次のときだけ：
// ・DTStorage が読めなかったとき（§6：shared/ の部品がなくても本体が動くように）
// ・接頭辞の外にある前のキー（LEGACY_KEYS）を読んで移すとき（DTStorage は接頭辞の外のキーを扱わない）
// ・中身をそのまま（JSON に直さず）写すとき（読めないデータの写し .broken、取り込みの取り消し、前のキーからの移し替え）
function rawGet(key){try{return {ok:true,value:localStorage.getItem(key)};}catch(e){return {ok:false,value:null};}}
function readStoredJson(key,legacyKey,validate){
  if(localStorageScope&&key.indexOf(STORE_PREFIX)===0){
    const result=localStorageScope.read(key,{validate});
    if(result.reason==='broken'&&result.raw==='')return {ok:false,reason:'missing',raw:null};
    if(result.reason!=='missing'||!legacyKey)return result;
    // Keep reading the prior backup key until a verified current backup replaces it.
    const lr=rawGet(legacyKey);if(!lr.ok)return {ok:false,reason:'unavailable',raw:null};const legacyRaw=lr.value;
    if(legacyRaw===null||legacyRaw==='')return result;
    try{
      const value=JSON.parse(legacyRaw);
      if(validate&&!validate(value))return {ok:false,reason:'broken',raw:legacyRaw};
      return {ok:true,value:value};
    }catch(e){return {ok:false,reason:'broken',raw:legacyRaw};}
  }
  // The legacy-key and missing-module paths retain the previous guarded read behavior.
  let got=rawGet(key);if(!got.ok)return {ok:false,reason:'unavailable',raw:null};let raw=got.value;
  if(raw===null&&legacyKey){
    // Legacy backup keys are read as raw strings to avoid rewriting existing backup bytes.
    got=rawGet(legacyKey);if(!got.ok)return {ok:false,reason:'unavailable',raw:null};raw=got.value;
  }
  if(raw===null)return {ok:false,reason:'missing',raw:null};
  if(raw==='')return {ok:false,reason:'missing',raw:null};
  try{
    const value=JSON.parse(raw);
    if(validate&& !validate(value))return {ok:false,reason:'broken',raw:raw};
    return {ok:true,value:value};
  }catch(e){return {ok:false,reason:'broken',raw:raw};}
}
function writeStoredJson(key,value){
  if(localStorageScope&&key.indexOf(STORE_PREFIX)===0)return localStorageScope.write(key,value);
  // This is the original guarded fallback when the shared module is unavailable or the key is legacy.
  try{
    const text=JSON.stringify(value);
    if(typeof text!=='string')return false;
    localStorage.setItem(key,text);
    return localStorage.getItem(key)===text;
  }catch(e){return false;}
}
const readRawKey=rawGet;
// Raw helpers are limited to byte-preserving legacy migration and import rollback.
function writeRawKey(key,value){
  try{localStorage.setItem(key,value);return localStorage.getItem(key)===value;}catch(e){return false;}
}
function removeRawKey(key){
  try{localStorage.removeItem(key);return localStorage.getItem(key)===null;}catch(e){return false;}
}
// 消すだけで、消えたかを読み直さない（前のキーを移したあとの片づけ。今までと同じ確かめ方）
function rawRemoveTry(key){try{localStorage.removeItem(key);return true;}catch(e){return false;}}
function validGames(value){return !!value&&typeof value==='object'&&!Array.isArray(value);}
function storedTruthy(key){
  const result=readStoredJson(key);
  return result.ok?!!result.value:result.reason==='broken'&&!!result.raw;
}
function migrateLocalStorage(){
  // Legacy migration intentionally moves the original serialized bytes without JSON re-encoding.
  const o=rawGet(LEGACY_LS),n=o.ok?rawGet(NEW_LS):o;
  if(!o.ok||!n.ok){LS=LEGACY_LS;ui.noStore=true;ui.migrationFailed=true;}
  else{
    const oldValue=o.value,newValue=n.value;
    if(newValue!==null){
      LS=NEW_LS;
      if(oldValue!==null){
        if(oldValue===newValue){if(!rawRemoveTry(LEGACY_LS))ui.migrationFailed=true;}
        else ui.legacyConflict=true;
      }
    }else if(oldValue!==null){
      if(writeRawKey(NEW_LS,oldValue)){
        LS=NEW_LS;
        if(!rawRemoveTry(LEGACY_LS))ui.migrationFailed=true;
      }else{LS=LEGACY_LS;ui.migrationFailed=true;}
    }else LS=NEW_LS;
  }
  BAK=LS+'.bak';BRK=LS+'.broken';
}
function setSave(st){if(ui.save===st)return;const was=ui.save;ui.save=st;paintSave();if(was==='error'||st==='error')render();}
function paintSave(){
  const t={ok:ut('save.stOk'),saving:ut('save.stSaving'),error:ut('save.stError')}[ui.save||'ok'];
  document.querySelectorAll('.savest').forEach(el=>{el.textContent=t;el.dataset.st=ui.save||'ok';});
}
function loadLocal(){
  const result=readStoredJson(LS,null,validGames);
  if(result.reason==='unavailable')ui.noStore=true;
  // メインの保存データがないときも、自動保存の予備（.bak）に試合が残っていればそこから戻す（壊れていたときと同じ扱い）
  if(result.reason==='missing'){games={};try{const b=readStoredJson(BAK,LEGACY_BAK).value;
    if(b&&b.games&&typeof b.games==='object'&&!Array.isArray(b.games)&&Object.keys(b.games).length){games=b.games;ui.recovered=b.at||1;ui.recoveredWhy='missing';
      writeStoredJson(LS,games);}}catch(_){}
    return;}
  if(result.ok){games=result.value;return;}
  if(result.reason==='broken'){
    // keep the unreadable copy, then fall back to the rolling backup
    // 残せないときは、上書きしないよう保存を止める（黙って消さない）
    // BRK keeps the exact malformed source text, so this write must not JSON-encode it.
    if(!writeRawKey(BRK,result.raw))ui.keepBroken=true;
    try{const b=readStoredJson(BAK,LEGACY_BAK).value;if(b&&b.games&&typeof b.games==='object'){games=b.games;ui.recovered=b.at||1;return;}}catch(_){}
    games={};ui.recovered=-1;
  }
}
let retryT=null,retryN=0;
function retryLater(){clearTimeout(retryT);const ms=[2000,5000,10000,30000][Math.min(retryN++,3)];retryT=setTimeout(()=>{
  if(ui.local)saveLocal();else Object.keys(games).forEach(id=>{if(dirty[id]&&!busy[id])flush(id);});},ms);}
function saveLocal(){
  if(ui.keepBroken){setSave('error');return false;}
  try{
    if(!writeStoredJson(LS,games))throw new Error('verify');
    retryN=0;setSave('ok');
    const now=Date.now();if(now-(ui.bakAt||0)>5*60000){try{if(!writeStoredJson(BAK,{at:now,games}))throw new Error('backup');ui.bakAt=now;
      // The old backup key is outside the TapScore namespace and is removed only after the new copy verifies.
      if(LEGACY_BAK&&BAK!==LEGACY_BAK&&!removeRawKey(LEGACY_BAK))ui.migrationFailed=true;}catch(e){if(LEGACY_BAK&&BAK!==LEGACY_BAK)ui.migrationFailed=true;}}
    return true;
  }catch(e){setSave('error');retryLater();return false;}
}
function save(id){
  if(ui.local)return saveLocal();
  dirty[id]=true;setSave('saving');if(!busy[id])flush(id);return true;
}
async function flush(id){
  busy[id]=true;
  try{
    while(dirty[id]){
      dirty[id]=false;const g=games[id];if(!g)break;
      try{await store.db.doc('games/'+id).set(JSON.parse(JSON.stringify(g)));}
      catch(e){dirty[id]=true;throw e;}
    }
    retryN=0;if(!Object.keys(dirty).some(k=>dirty[k]))setSave('ok');
  }catch(e){
    // 書き込めない共有設定になった：保存できていない記録があることを知らせ、ファイルで残せるようにする（画面を閉じると消えるため）
    if(e&&e.code==='invalid_argument'){dirty[id]=false;ui.canWrite=false;ui.unsavedGid=id;setSave('error');
      toast(ut('save.readOnly'));render();}
    else{setSave('error');retryLater();}
  }finally{busy[id]=false;}
}
window.addEventListener('beforeunload',e=>{if(ui.save&&ui.save!=='ok'){e.preventDefault();e.returnValue='';}});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&ui.save==='error'){if(ui.local)saveLocal();}});
// バックアップ：スマホでは共有画面（Googleドライブ・iCloud・LINEなど）へ、パソコンではダウンロード
const BAKKEY=KEYS.lastBackup;
function lastBackup(){const result=readStoredJson(BAKKEY);return result.ok?+result.value||0:0;}
function markBackup(){writeStoredJson(BAKKEY,Date.now());}
async function saveBackup(){
  const name='tapscore-records-'+today()+'.json',blob=backupBlob();   // 日本語のファイル名は一部のスマホで化けるので英数字にする
  if(!(window.claude&&window.claude.use)){const f=new File([blob],name,{type:'application/json'});
    if(window.DTShare&&typeof window.DTShare.share==='function'){
      // 共有はボタンを押したその流れの中で始める。送れたときだけ「送った」扱いにする
      const r=await window.DTShare.share({files:[f],title:ut('bk.shareTitle')});
      if(r==='shared'){markBackup();toast(ut('bk.sent'));return true;}
      if(r==='cancelled')return false;
      // unsupported・failed は今までどおりファイル保存に進む
    }else if(navigator.canShare){try{
      if(navigator.canShare({files:[f]})){await navigator.share({files:[f],title:ut('bk.shareTitle')});markBackup();toast(ut('bk.sent'));return true;}}
      catch(e){if(e&&e.name==='AbortError')return false;}}}
  const r=await saveFile(blob,name);if(r){markBackup();toast(ut('bk.saved'));return true;}if(r===false)toast(ut('bk.failed'));return false;}
// 最後のバックアップより後に、記録が変わった試合があるか
function unbacked(){const t=lastBackup();return Object.keys(games).filter(id=>{const g=games[id];return g&&!g.sample&&(g.ev||[]).length&&(g.upd||0)>t;}).length;}
// 「ファイルを開く」：控えファイル（JSON）・試合のファイル（HTML）・名簿（CSV）を中身で見分ける。使う人は種類を気にしなくてよい
async function openAnyFile(f){if(!f)return;let t='';try{t=await f.text();}catch(e){toast(ut('file.readFail'));return;}
  const head=t.slice(0,2000).trim();
  if(/^[{[]/.test(head)){let d=null;try{d=JSON.parse(t);}catch(e){}
    if(d&&d.app==='TapScore'&&d.games)return restoreBackup(f);
    if(d&&(d.clubs||(d.app==='TapScore'&&d.roster))){ui.view='roster';ui.rd=null;render();return readRosterFile(f);}
    toast(ut('file.notTapScore'));return;}
  if(/<html|<!doctype/i.test(head))return importReaderFile(f);
  // それ以外は名簿（CSV）として
  ui.gid=null;ui.view='roster';ui.rd=null;render();readRosterFile(f);}
function backupNote(){if(!ui.local)return '';const t=lastBackup(),n=unbacked();
  const d=t?localDaysBetween(ymd(t),today()):-1;
  const when=d<=0?ut('backup.today'):ut('backup.daysAgo',{n:d});
  if(!n&&t)return '<p class="bknote ok">'+ut('backup.okNote',{when})+'</p>';
  if(!n)return '';
  return '<div class="bknote warn"><b>'+(t?ut('backup.changedSince',{when,n}):ut('backup.none',{n}))+'</b>'+ut('backup.why')+'<button class="btn primary" data-act="backup">'+ut('backup.make')+'</button></div>';}
function backupBlob(gameData=games){return new Blob([JSON.stringify({app:'TapScore',kind:'backup',v:2,at:Date.now(),games:gameData,roster:{v:1,clubs:clubsOut(CLUBS)}},null,1)],{type:'application/json'});}
async function saveLegacyBackup(){
  // The legacy game value is parsed only to build an export; it is never rewritten or removed here.
  let oldGames=null;try{const raw=readRawKey(LEGACY_LS);oldGames=raw.value===null?null:JSON.parse(raw.value);}
  catch(e){toast(ut('bk.legacyReadFail'));return false;}
  if(!oldGames||typeof oldGames!=='object'||Array.isArray(oldGames)){toast(ut('bk.legacyMakeFail'));return false;}
  const name='tapscore-previous-records-'+today()+'.json',blob=backupBlob(oldGames);
  if(!(window.claude&&window.claude.use)){const file=new File([blob],name,{type:'application/json'});
    if(window.DTShare&&typeof window.DTShare.share==='function'){
      const r=await window.DTShare.share({files:[file],title:ut('bk.legacyTitle')});
      if(r==='shared'){toast(ut('bk.legacySent'));return true;}
      if(r==='cancelled')return false;
    }else if(navigator.canShare){try{
      if(navigator.canShare({files:[file]})){await navigator.share({files:[file],title:ut('bk.legacyTitle')});toast(ut('bk.legacySent'));return true;}}
      catch(e){if(e&&e.name==='AbortError')return false;}}}
  const result=await saveFile(blob,name);
  if(result){toast(ut('bk.legacySaved'));return true;}
  if(result===false)toast(ut('bk.legacyFailed'));
  return false;
}
function cleanGame(g){
  if(!g||!Array.isArray(g.ev)||g.ev.length>5000||!Array.isArray(g.teams))return null;
  return {tbd:g.tbd?true:undefined,inn:regInn(g),mode:g.mode==='pa'?'pa':undefined,rt:Array.isArray(g.rt)?[String(g.rt[0]||''),String(g.rt[1]||'')]:undefined,sp:Array.isArray(g.sp)?[String(g.sp[0]||'').slice(0,20),String(g.sp[1]||'').slice(0,20)]:undefined,decFix:g.decFix&&typeof g.decFix==='object'?g.decFix:undefined,
    plim:+g.plim>0?Math.min(300,+g.plim):undefined,name:String(g.name||'').slice(0,30),date:String(g.date||'').slice(0,10),teams:[String(g.teams[0]||ET.away).slice(0,20),String(g.teams[1]||ET.home).slice(0,20)],
    lu:Array.isArray(g.lu)?g.lu.slice(0,2):[defaultLineup(),defaultLineup()],ev:g.ev,created:+g.created||Date.now(),upd:+g.upd||Date.now(),sample:g.sample?true:undefined};
}
function restoreBackup(file){
  if(!file)return;const fr=new FileReader();fr.onerror=()=>toast(ut('file.readFail'));
  fr.onload=()=>{
    let d=null;try{d=JSON.parse(String(fr.result||''));}catch(e){}
    if(!d||d.app!=='TapScore'||!d.games||typeof d.games!=='object'){toast(ut('file.notBackup'));return;}
    // 試合：端末にない試合は追加。両方にある試合は、更新時刻が新しい方を残す（古いバックアップで新しい記録を上書きしない）
    const next=Object.assign({},games);let add=0,upd=0,keep=0,fork=0;
    Object.keys(d.games).forEach(id=>{if(!/^[\w-]{1,40}$/.test(id))return;const c=cleanGame(d.games[id]);if(!c)return;
      const o=games[id];if(!o){next[id]=c;add++;return;}
      if(JSON.stringify(cleanGame(o))===JSON.stringify(c))return;
      const r=evRel(o.ev,c.ev);
      if(r.k==='newer'){next[id]=c;upd++;}else if(r.k==='older')keep++;
      // 別々に進んだ記録：バックアップの方が古いなら、手元で訂正したあとの古い控えなので手元を残す。新しいなら両方残す
      else if(r.k==='fork'){if((c.upd||0)<=(o.upd||0))keep++;else{const [nid,cc]=forkCopy(id,c);next[nid]=cc;fork++;}}
      else if((c.upd||0)>(o.upd||0)){next[id]=c;upd++;}else keep++;});   // 記録は同じで設定（日付・チーム名など）だけ違う：新しい方
    // 名簿：端末にある選手を優先し、バックアップにしかない選手だけ足す
    const m=d.roster?mergeClubs(CLUBS,normClubs(d.roster)):{clubs:CLUBS,added:0};
    if(!add&&!upd&&!fork&&!m.added){toast(ut('rb.allIn')+(keep?ut('rb.allInKeep',{n:keep}):''));return;}
    // まとめて書き込み、途中で失敗したら何も変えない
    if(ui.local){let og=null,or=null,hadOg=false,hadOr=false;
      // Capture raw bytes so a failed multi-key import can restore the exact original strings.
      const oldGame=readRawKey(LS),oldRoster=readRawKey(CKEY);
      if(!oldGame.ok||!oldRoster.ok){toast(ut('rb.cantCheck'));return;}
      og=oldGame.value;or=oldRoster.value;hadOg=og!==null;hadOr=or!==null;
      let ok=writeStoredJson(LS,next);
      if(ok&&m.added)ok=writeStoredJson(CKEY,{v:1,clubs:clubsOut(m.clubs)});
      if(!ok){try{
          const restoredGames=hadOg?writeRawKey(LS,og):removeRawKey(LS);
          const restoredRoster=!m.added||(hadOr?writeRawKey(CKEY,or):removeRawKey(CKEY));
          if(!restoredGames||!restoredRoster)throw 0;
        }catch(e){toast(ut('rb.rollbackFail'));return;}
        toast(ut('rb.writeFail'));return;}
      games=next;if(m.added){CLUBS=normClubs({clubs:clubsOut(m.clubs)});ROSTER_V++;}setSave('ok');}
    else{if(m.added&&!saveRoster(m.clubs)){toast(ut('rb.rosterFail'));return;}
      Object.keys(next).forEach(id=>{if(next[id]!==games[id]){games[id]=next[id];save(id);}});}
    toast([add?ut('rb.added',{n:add}):'',upd?ut('rb.updated',{n:upd}):'',fork?ut('rb.forked',{n:fork}):'',m.added?ut('rb.roster',{n:m.added}):''].filter(Boolean).join(ut('rb.sep'))+(keep?ut('rb.keep',{n:keep}):''));render();
  };
  fr.readAsText(file);
}
async function removeGame(id){
  delete games[id];
  if(ui.local){saveLocal();return;}
  try{await store.db.doc('games/'+id).delete();}catch(e){toast(ut('game.removeFail'));}
}
async function boot(){
  navInit();
  render();
  let db=null,user=null;
  try{
    if(window.claude&&window.claude.use){
      const r=await Promise.all([window.claude.use('db'),window.claude.use('user')]);db=r[0];user=r[1];
    }
  }catch(e){}
  if(user){try{const c=await user.can('data.write');if(c===false)ui.canWrite=false;}catch(e){}}
  if(!db&&LEGACY_LS)migrateLocalStorage();
  loadRoster();
  if(!db){ui.local=true;loadLocal();ui.save='ok';if(stampAll().length)saveLocal();
    // 一度開いたら電波がなくても開き直せるように（https の公開ページだけ。claude.ai のアーティファクトでは使えない）
    try{if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost')&&!(window.claude&&window.claude.use))navigator.serviceWorker.register('/TapScore/sw.js',{scope:'/TapScore/'}).catch(()=>{});}catch(e){}try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().then(v=>{ui.persist=v;}).catch(()=>{});}catch(e){}
    if(ui.recovered>0)toast(ui.recoveredWhy==='missing'?ut('boot.missing'):ut('boot.broken'));ui.loading=false;render();importFromHash();window.addEventListener('hashchange',importFromHash);return;}
  store.db=db;
  const timer=setTimeout(()=>{ui.stale=true;ui.loading=false;softRender();},10000);
  db.collection('games').onSnapshot(snap=>{
    if(!snap.metadata||!snap.metadata.fromCache){clearTimeout(timer);ui.stale=false;}
    const next={};
    snap.docs.forEach(d=>{const v=d.data();if(!v)return;
      next[d.id]=((dirty[d.id]||busy[d.id])&&games[d.id])?games[d.id]:JSON.parse(JSON.stringify(v));});
    Object.keys(games).forEach(id=>{if((dirty[id]||busy[id])&&!next[id])next[id]=games[id];});
    games=next;ui.loading=false;softRender();
  },()=>{clearTimeout(timer);ui.loading=false;ui.failed=true;render();});
}

/* ---------- hand-off by link (stand-alone mode) ---------- */
async function pack(obj){
  let bytes=new TextEncoder().encode(JSON.stringify(obj)),tag='j';
  if(window.CompressionStream){try{
    const cs=new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));
    bytes=new Uint8Array(await new Response(cs).arrayBuffer());tag='z';}catch(e){}}
  let s='';for(let i=0;i<bytes.length;i++)s+=String.fromCharCode(bytes[i]);
  return tag+btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
async function unpack(str){
  const tag=str[0];let b=str.slice(1).replace(/-/g,'+').replace(/_/g,'/');while(b.length%4)b+='=';
  const bin=atob(b);let bytes=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
  if(tag==='z'){const ds=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    bytes=new Uint8Array(await new Response(ds).arrayBuffer());}
  return JSON.parse(new TextDecoder().decode(bytes));
}
function adopt(id,g){games[id]=g;saveLocal();ui.gid=id;ui.tab='score';ui.redo=[];ui.luDraft=null;ui.mode='idle';toast(ut('recv.adopted'));render();}
async function importFromHash(){
  const m=/^#g=([A-Za-z0-9_-]+)$/.exec(location.hash||'');if(!m)return;
  try{history.replaceState(history.state,'',location.pathname+location.search);}catch(e){}
  let d;try{d=await unpack(m[1]);}catch(e){toast(ut('recv.badLink'));return;}
  if(!receiveGame(d))toast(ut('recv.badData'));
}
// 同じ試合の2つの記録を比べる：same（同じ）／newer（受け取った方が続き）／older（手元の方が続き）／fork（別々に進んだ）
function evRel(mine,theirs){const a=mine||[],b=theirs||[],n=Math.min(a.length,b.length);let i=0;
  while(i<n&&JSON.stringify(a[i])===JSON.stringify(b[i]))i++;
  if(i===a.length&&i===b.length)return {k:'same',common:i};if(i===a.length)return {k:'newer',common:i};if(i===b.length)return {k:'older',common:i};return {k:'fork',common:i};}
function forkCopy(id,g){const nid=newId(),c=JSON.parse(JSON.stringify(g));c.name=(String(c.name||'')+ut('fork.suffix')).slice(0,30);c.created=Date.now();return [nid,c];}
function receiveGame(d){
  const g=d&&d.g,id=d&&String(d.id||'');
  if(!g||!/^[\w-]{1,40}$/.test(id)||!Array.isArray(g.ev)||g.ev.length>5000||!Array.isArray(g.teams))return false;
  const clean=cleanGame(g);if(!clean)return false;
  const old=games[id];
  if(!old){adopt(id,clean);return true;}
  const r=evRel(old.ev,clean.ev);
  if(r.k==='same'||r.k==='newer'){adopt(id,clean);if(r.k==='newer')toast(ut('recv.newer',{n:clean.ev.length-r.common}));return true;}
  if(r.k==='older'){ui.gid=id;ui.tab='score';render();toast(ut('recv.older'));return true;}
  // 2台で別々に記録が進んでいる：黙ってどちらかを消さない
  ui.conf={msg:ut('recv.forkAsk',{common:r.common,mine:old.ev.length-r.common,theirs:clean.ev.length-r.common}),
    yes:ut('recv.forkYes'),fn(){adopt(id,clean);},no:ut('recv.forkNo'),nofn(){ui.gid=id;ui.tab='score';render();},
    alt:ut('recv.forkAlt'),altfn(){const [nid,c]=forkCopy(id,clean);adopt(nid,c);toast(ut('recv.forkAdded'));}};
  openSheet('confirm');return true;
}

/* ---------- mutations ---------- */
function pushEv(e,keepRedo){
  const g=games[ui.gid];if(!g||!ui.canWrite)return;const before=ui.S;
  if(ui.ins!=null){g.ev=(g.ev||[]).slice();g.ev.splice(ui.ins,0,e);ui.ins++;ui.insN=(ui.insN||0)+1;}
  else g.ev=(g.ev||[]).concat([e]);
  g.upd=Date.now();if(!keepRedo)ui.redo=[];
  save(ui.gid);render();feedback(before,ui.S);
}
// Tell the scorer what the app did on its own (walk, strikeout, change of sides), so nothing happens unnoticed.
function feedback(b,a){
  try{if(navigator.vibrate)navigator.vibrate(12);}catch(e){}
  if(!b||!a||ui.tab!=='score'||a.ended)return;
  const l=a.log.length>b.log.length?a.log[a.log.length-1]:null,what=l&&l.k!=='sub'?(l.who?ut('fb.who',{who:l.who}):'')+l.text+(l.runs?ut('fb.runs',{n:l.runs}):''):'';
  if(b.half!==a.half||b.inn!==a.inn)toast(ut('fb.change',{what:what?ut('fb.changeWhat',{what}):'',inning:ET.inning(a.inn,a.half)}));
  else if(what)toast(what+(a.outs>b.outs?ut('fb.outs',{n:a.outs}):''));
  const g=games[ui.gid],reg=regInn(g),lead=a.R[1]>a.R[0];let msg='';
  if(b.half===0&&a.half===1&&a.inn>=reg&&lead)msg=ut('end.askTop',{inn:a.inn});
  else if(b.half===1&&a.half===0&&b.inn>=reg&&a.R[0]!==a.R[1])msg=ut('end.askInning',{inn:b.inn});
  else if(a.half===1&&b.half===1&&a.inn>=reg&&lead&&!(b.R[1]>b.R[0]))msg=ut('end.askWalkoff');
  if(msg&&ui.ins==null){ui.conf={msg,yes:ut('end.askYes'),fn(){pushEv({t:'end'});}};openSheet('confirm');}
}
let wakeLock=null;
async function keepAwake(){
  try{if(!navigator.wakeLock||wakeLock||!ui.gid||ui.tab!=='score'||document.visibilityState!=='visible')return;
    wakeLock=await navigator.wakeLock.request('screen');wakeLock.addEventListener('release',()=>{wakeLock=null;});}catch(e){}
}
document.addEventListener('visibilitychange',keepAwake);
function endInsert(){if(ui.ins==null)return;const n=ui.insN||0;ui.ins=null;ui.insN=0;ui.redo=[];
  toast(n?ut('ins.done',{n}):ut('ins.cancel'));}
function undo(){
  const g=games[ui.gid];if(!g||!ui.canWrite||!(g.ev||[]).length)return;
  if(ui.ins!=null){if(!ui.insN)return;g.ev=g.ev.slice();g.ev.splice(ui.ins-1,1);ui.ins--;ui.insN--;g.upd=Date.now();save(ui.gid);render();return;}
  ui.redo.push(g.ev[g.ev.length-1]);g.ev=g.ev.slice(0,-1);g.upd=Date.now();save(ui.gid);render();
}
function redo(){const e=ui.redo.pop();if(e)pushEv(e,true);}
function swapSides(g){
  const sw=a=>Array.isArray(a)&&a.length===2?[a[1],a[0]]:a;
  g.teams=sw(g.teams);g.lu=sw(g.lu||[defaultLineup(),defaultLineup()]);g.sp=sw(g.sp);g.rt=sw(g.rt);g.upd=Date.now();
  ui.luTeam=1-(ui.luTeam|0);ui.statTeam=1-(ui.statTeam|0);ui.luDraft=null;
}
const sideName=(g,t)=>g&&g.tbd?(t?ut('side.opp'):ut('side.own')):(t?ET.home:ET.away);
function keepNg(){const o=$('#ng-own'),p=$('#ng-opp');if(o)ui.ng.own=o.value;if(p)ui.ng.opp=p.value;}
// 前回の回数・入力のしかた・自チームを覚えておき、新しい試合の初期値にする
function prefs(){const result=readStoredJson(KEYS.prefs);let v=result.ok?result.value:{};if(!v)v={};return {inn:[5,6,7,9].indexOf(+v.inn)>=0?+v.inn:7,mode:v.mode==='pa'?'pa':'pitch',team:String(v.team||''),own:String(v.own||''),plim:Math.max(0,Math.min(300,+v.plim||0)),formUrl:String(v.formUrl||'')};}
function setPrefs(o){writeStoredJson(KEYS.prefs,Object.assign(prefs(),o));}
function applyEdit(ev,msg){
  const g=games[ui.gid];if(!g||!ui.canWrite)return;
  ui.editBackup={gid:ui.gid,ev:g.ev};g.ev=ev;g.upd=Date.now();ui.redo=[];closeSheet();save(ui.gid);toast(msg);render();
}
// サンプルは自分の名簿と別のクラブ（sample）として入れ、サンプルだけまとめて消せる
// サンプルの名前（表から。保存したサンプルには、入れたときの言語の名前が残る）
const SPN=ut('sample.players').split(','),SPO=ut('sample.oppPlayers').split(','),SPR=ut('sample.oppRelief').split(',');
const SAMPLE_PL=['8','6','4','3','5','7','9','2','1','10','11','12'].map((no,i)=>[no,SPN[i]]);
function sampleTeam(){let c=CLUBS.find(x=>x.sample);
  if(!c){const L=normClubs({clubs:clubsOut(CLUBS)});c=normClub({clubName:ut('sample.team'),sample:true,teams:[{id:uid('t'),name:'',players:SAMPLE_PL.map(x=>({number:x[0],name:x[1]}))}]},uid('c'));
    L.push(c);if(!saveRoster(L))return '';c=CLUBS.find(x=>x.sample);}
  return c&&c.teams[0]?c.teams[0].id:'';}
function sampleCount(){return Object.keys(games).filter(id=>games[id]&&games[id].sample).length+(CLUBS.some(c=>c.sample)?1:0);}
function makeSample(done,o){o=o||{};
  let seed=o.seed||(done?SAMPLE_SEED[1]:SAMPLE_SEED[0]);const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};
  const pick=w=>{let r=rnd()*w.reduce((a,b)=>a+b[1],0);for(const x of w){if((r-=x[1])<0)return x[0];}return w[0][0];};
  const pos=[8,6,4,3,5,7,9,2,1],mk=a=>a.map((n,i)=>({n,p:pos[i]}));
  const g={name:o.name||(done?ut('sample.doneName'):ut('sample.liveName')),date:today(),inn:7,teams:[ut('sample.team'),o.opp||ut('sample.opp1')],
    lu:[mk([o.story?SPN[0]:SPN[11]].concat(SPN.slice(1,9))),   // 1番（SPN[0]）は体験用の8試合だけに出る（数字が変わらないように）
    mk(SPO.slice(0,9))],
    ev:[],created:Date.now(),upd:Date.now(),sample:true};
  const relief=[[SPN[9],SPN[10]],SPR.slice(0,2)],used=[0,0];
  for(let n=0;n<1500;n++){
    const S=replay(g),ft=1-S.half,fresh=S.outs===0&&S.b+S.s===0&&![1,2,3].some(k=>S.bases[k]);
    if(done){if(S.inn>=8&&S.half===0&&fresh&&S.R[0]!==S.R[1]){g.ev.push({t:'end'});break;}
      if(S.inn===7&&S.half===1&&S.R[1]>S.R[0]){g.ev.push({t:'end'});break;}}
    else if(S.inn>5||(S.inn===5&&S.half===0&&S.outs>=1&&S.b+S.s>=1))break;
    if(fresh&&used[ft]<2&&S.inn>=(used[ft]?(done?7:9):4)){g.ev.push({t:'pc',tm:ft,n:relief[ft][used[ft]++]});continue;}
    if(S.bases[1]&&!S.bases[2]&&rnd()<0.07){const ok=rnd()<0.7;g.ev.push({t:'run',k:ok?'SB':'CS',from:1,to:ok?2:0});continue;}
    const star=o.bat&&S.half===0&&S.bat[0]%9===0,BW=star?o.bat(S):null;   // 注目選手（1番）の打席だけ、決めた傾向で
    const k=pick(BW?BW.p:[['B',33],['C',14],['S',11],['F',14],['D',1.5],['X',26]]);
    if(k==='D'){g.ev.push({t:'hbp'});continue;}
    if(k!=='X'){g.ev.push({t:'p',k});continue;}
    const live=S.outs<2;
    const res=BW?pick(BW.r):pick([['1B',17],['2B',5],['3B',1],['HR',2],['GO',29],['FO',25],['LO',6],['E',3],['DP',S.bases[1]&&live?7:0],['SAC',S.bases[1]&&live?3:0],['SF',S.bases[3]&&live?4:0]]);
    const far=['2B','3B','HR','FO','SF'].indexOf(res)>=0||(res==='1B'&&rnd()<0.7);
    const f=far?7+Math.floor(rnd()*3):[1,3,4,5,6,6,4][Math.floor(rnd()*7)];
    const d=defaults(res,S.bases),e={t:'bip',res,b:d.b,f,x:Math.round(FP[f][0]+(rnd()-0.5)*36),y:res==='HR'?24:Math.round(FP[f][1]+(rnd()-0.5)*36)};
    if(Object.keys(d.r).length)e.r=d.r;g.ev.push(e);
  }
  const tid=sampleTeam();if(tid){g.rt=[tid,''];stampGame(g);}
  if(done)g.date=o.date||addLocalDays(today(),-7);
  if(o.story)g.story=true;
  const id=newId();games[id]=g;if(o.quiet){save(id);return id;}ui.gid=id;ui.tab='score';ui.redo=[];ui.luDraft=null;ui.mode='idle';save(id);
}

/* ---------- はじめての人向けの体験：8試合分のサンプルで、選手カルテとAI相談まで1分で ----------
   1番・大西：5試合目から課題「追い込まれたらバットを短く持つ」に取り組む。ヒットはほぼ同じでも、
   追い込まれてからの空振り・三振が減り、1打席で投げさせる球が増える（結果だけでは見えない「中身の伸び」）。 */
const STORY={n:8,from:4,seed:STORY_SEED,goal:ut('sample.goal'),
  opp:[1,2,1,3,2,1,3,2].map(k=>ut('sample.opp'+k))};
const ymdOf=localYmd;
function storyDates(){const out=[],t=today();for(let i=0;i<STORY.n;i++){const value=addLocalDays(t,-((STORY.n-1-i)*7+3)),d=localDateFromYmd(value);if(d)out.push(d);}return out;}
function storyBat(after){return S=>{const two=S.s>=2;
  return after?{p:two?[['B',28],['C',3],['S',10],['F',36],['X',23]]:[['B',36],['C',22],['S',8],['F',8],['X',26]],r:[['1B',20],['2B',6],['GO',32],['FO',32],['LO',10]]}
              :{p:two?[['B',18],['C',4],['S',48],['F',10],['X',20]]:[['B',30],['C',18],['S',18],['F',10],['X',24]],r:[['1B',20],['2B',4],['GO',38],['FO',30],['LO',8]]};};}
function storyPid(){const c=CLUBS.find(x=>x.sample),t=c&&c.teams[0],p=t&&t.players.find(x=>x.name===SPN[0]);return p?p.id:'';}
const hasStory=()=>Object.keys(games).some(id=>games[id]&&games[id].story);
function ensureStory(){
  if(!hasStory()){sampleTeam();const D=storyDates();
    for(let i=0;i<STORY.n;i++)makeSample(true,{seed:STORY.seed+i*7919,date:ymdOf(D[i]),opp:STORY.opp[i],name:ut('sample.storyName',{n:i+1}),bat:storyBat(i>=STORY.from),story:true,quiet:true});
    // 5試合目の日から課題に取り組む
    const L=normClubs({clubs:clubsOut(CLUBS)}),c=L.find(x=>x.sample),pl=c&&c.teams[0].players.find(x=>x.name===SPN[0]);
    if(pl&&!pl.goal){pl.goal=STORY.goal;pl.gupd=localDateFromYmd(ymdOf(D[STORY.from])).getTime();saveRoster(L);}}
  return storyPid();}
// 課題の前と後（打席の中身）。カルテの冒頭に、数字で一言
function storyInsight(pid){const f=findPlayer(pid);if(!f||!f.p.gupd)return '';const from=ymd(f.p.gupd),A=playerPAs(pid),pre=A.filter(a=>a.date<from),post=A.filter(a=>a.date>=from);
  if(pre.length<8||post.length<8)return '';
  const avg=L=>{const ab=L.filter(a=>a.kind!=='BB'&&a.kind!=='SAC').length;return ab?L.filter(a=>a.kind==='H').length/ab:0;},tk=L=>{const T=L.filter(a=>a.two);return [T.filter(a=>a.kind==='K').length,T.length];},
    ppa=L=>(L.reduce((x,a)=>x+a.pitches,0)/L.length).toFixed(1),a0=avg(pre),a1=avg(post),k0=tk(pre),k1=tk(post),r=x=>x.toFixed(3).replace(/^0/,'');
  return ut('story.insight',{pre:pre.length,post:post.length,a0:r(a0),a1:r(a1),same:a1===a0?ut('story.same'):Math.abs(a1-a0)<0.06?ut('story.near'):'',k0:k0[0],t0:k0[1],k1:k1[0],t1:k1[1],p0:ppa(pre),p1:ppa(post)});}

/* ---------- import: HTML saved by the scorebook-reader app ---------- */
// 読み取りの結果のHTML（日本語のページ）の守備位置の字は、表示の言語に関係なく日本語の表で引く
const READER_POS=ENGINE_TEXT.ja.pos;
function parseReaderHTML(text){
  const doc=new DOMParser().parseFromString(text,'text/html');
  const cards=[...doc.querySelectorAll('.card.tb')].filter(c=>c.querySelector('.pw .pwrow'));
  if(!cards.length)throw new Error('format');
  const tx=el=>el?String(el.textContent||'').trim():'';
  const own=el=>[...el.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').replace(/[?？]/g,'').trim();
  const sb=doc.getElementById('sb');
  const sbRows=sb?[...sb.querySelectorAll('tr')].slice(1).map(tr=>{const c=[...tr.children].map(tx);return {name:c[0],cells:c.slice(1,-3)};}):[];
  const pill=(el,inn)=>{
    const c=el.classList,lbl=own(el).slice(0,8),fm=/[投捕一二三遊左中右]/.exec(lbl),f=fm?READER_POS.indexOf(fm[0]):0;
    const p={inn,lbl,f,rbi:Math.max(0,Math.min(4,parseInt(tx(el.querySelector('.rb')),10)||0)),run:!!el.querySelector('.rn')};
    if(c.contains('ro'))p.kind='ro';
    else if(c.contains('hit')){p.kind='bip';p.res=/本/.test(lbl)?'HR':/三塁打|3/.test(lbl)?'3B':/二塁打|2/.test(lbl)?'2B':'1B';}
    else if(c.contains('bb')){if(/死/.test(lbl))p.kind='hbp';else if(/犠飛/.test(lbl)){p.kind='bip';p.res='SF';}else if(/犠|バ/.test(lbl)){p.kind='bip';p.res='SAC';}else p.kind='walk';}
    else if(/振|K/.test(lbl))p.kind='K';
    else{p.kind='bip';p.res=/失|E/.test(lbl)?'E':/野選|FC/.test(lbl)?'FC':/併/.test(lbl)?'DP':/飛|邪|フ/.test(lbl)?'FO':/直/.test(lbl)?'LO':'GO';}
    return p;};
  let N=sbRows.reduce((a,r)=>Math.max(a,r.cells.length),0);
  const teams=cards.slice(0,2).map((card,ci)=>{
    const m=/^(.*?)(?:（(.*)）)?の打撃成績/.exec(tx(card.querySelector('h2')));const name=((m&&(m[2]||m[1]))||ut('imp.teamN',{n:ci+1})).slice(0,20);
    const rows=[];let last=0;
    card.querySelectorAll('.pw .pwrow').forEach(row=>{
      if(row.classList.contains('pwh')||row.classList.contains('pwt'))return;
      const od=parseInt(tx(row.querySelector('.od')),10)||last;if(!od||od>20)return;last=od;
      const cells=[...row.querySelectorAll('.pwc')];N=Math.max(N,cells.length);const pas=[];
      cells.forEach((c,i)=>c.querySelectorAll('.pill').forEach(el=>pas.push(pill(el,i+1))));
      rows.push({order:od,pos:tx(row.querySelector('.ps')),name:tx(row.querySelector('.nm')).slice(0,20),pas});});
    const pit=[...card.querySelectorAll('table.pt tr')].slice(1).map(tr=>{const c=[...tr.children].map(tx),r=/(\d+)/.exec(c[1]||'');return {name:(c[0]||'').slice(0,20),from:r?+r[1]:0};}).filter(x=>x.name&&x.name!=='全体');
    return {name,rows,pit};});
  const side=[null,null];
  if(teams.length===2){const a=sbRows.findIndex(r=>r.name===teams[0].name),b=sbRows.findIndex(r=>r.name===teams[1].name);
    if(a===1||b===0){side[1]=teams[0];side[0]=teams[1];}else{side[0]=teams[0];side[1]=teams[1];}}
  else{const a=sbRows.length===2?sbRows.findIndex(r=>r.name===teams[0].name):0,s=a===1?1:0;side[s]=teams[0];
    side[1-s]={name:((sbRows[1-s]&&sbRows[1-s].name)||ut('imp.oppDefault')).slice(0,20),rows:[],pit:[],missing:true};}
  return {title:tx(doc.getElementById('ttl')).slice(0,30),meta:tx(doc.getElementById('meta')),N:Math.max(1,Math.min(15,N)),side,
    sb:[0,1].map(t=>{const r=sbRows.find(q=>q.name===side[t].name);return r?r.cells:null;})};
}
function readerToGame(P){
  const warn=[],ev=[],N=P.N,posOf=s=>{if(/指|DH/i.test(s||''))return 10;const m=/[投捕一二三遊左中右]/.exec(s||'');return m?READER_POS.indexOf(m[0]):0;};
  // lineups: one slot per batting order; the first row of an order is the starter, later rows are substitutes
  const slots=[0,1].map(t=>{const T=P.side[t],max=T.rows.reduce((a,r)=>Math.max(a,r.order),0)||9,out=Array.from({length:max},()=>[]);
    T.rows.forEach(r=>out[r.order-1].push(r));return out;});
  const lu=[0,1].map(t=>{const used={};return slots[t].map(rs=>{const r=rs[0];let p=r?posOf(r.pos):0;if(p&&used[p])p=0;if(p)used[p]=1;return {n:r?r.name:'',p};});});
  // each slot's plate appearances in time order; a pinch runner's "走" chip marks the run on the batter he replaced
  const q=[0,1].map(t=>slots[t].map((rs,s)=>{const L=[];rs.forEach((r,ri)=>r.pas.forEach(p=>{
      if(p.kind==='ro'){for(let k=L.length-1;k>=0;k--)if(L[k].inn===p.inn){L[k].run=true;break;}return;}
      L.push(Object.assign({slot:s,ri,name:r.name},p));}));return L;}));
  const halves=[];let lastH=-1;
  for(let i=1;i<=N;i++)for(let t=0;t<2;t++){halves.push({i,t});if(q[t].some(L=>L.some(p=>p.inn===i)))lastH=halves.length-1;}
  const bat=[0,0],curRow=[slots[0].map(()=>0),slots[1].map(()=>0)],names=[lu[0].map(p=>p.n),lu[1].map(p=>p.n)];
  const memoParts=String(P.meta||'').split('／').map(x=>x.trim()).filter(x=>x&&!/^\d{4}\D+\d{1,2}\D+\d{1,2}\D*$/.test(x)&&!/^時間[:：]/.test(x));
  const g={mode:'pa',name:memoParts.join('　').slice(0,30),date:today(),inn:N,teams:[P.side[0].name,P.side[1].name],lu,ev,created:Date.now(),upd:Date.now(),imported:true};
  const dm=/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/.exec(P.meta||'');if(dm)g.date=dm[1]+'-'+('0'+dm[2]).slice(-2)+'-'+('0'+dm[3]).slice(-2);
  const hn=h=>ET.inning(h.i,h.t);
  halves.slice(0,lastH+1).forEach((h,hi)=>{
    const t=h.t,f=1-t,len=lu[t].length;
    P.side[f].pit.forEach((pt,k)=>{if(pt.from!==h.i||(k===0&&lu[f].some(p=>p.p===1)))return;
      const s=names[f].indexOf(pt.name);ev.push(s>=0?{t:'pc',tm:f,i:s}:{t:'pc',tm:f,n:pt.name,keep:1});});
    // batting order inside the inning: continue from the next batter, cycling
    const rem=q[t].map(L=>L.filter(p=>p.inn===h.i)),list=[];let cur=bat[t]%len,left=rem.reduce((a,L)=>a+L.length,0);
    while(left>0){let s=cur,n=0;while(!rem[s].length&&n<len){s=(s+1)%len;n++;}list.push(rem[s].shift());left--;cur=(s+1)%len;}
    let bases=[null,null,null,null],outs=0;
    const flush=()=>{[3,2,1].forEach(k=>{const r=bases[k];if(r&&r.run){ev.push({t:'run',k:'ADV',from:k,to:4});bases[k]=null;}});};
    list.forEach((p,j)=>{
      const more=list.length-1-j;
      if(curRow[t][p.slot]!==p.ri){curRow[t][p.slot]=p.ri;const r=slots[t][p.slot][p.ri];names[t][p.slot]=r.name;ev.push({t:'sub',tm:t,i:p.slot,n:r.name,p:posOf(r.pos)===1?0:posOf(r.pos)});}
      if(bat[t]%len!==p.slot)ev.push({t:'bat',tm:t,i:p.slot});bat[t]=p.slot+1;
      let kind=p.kind,res=p.res,d=null,pred=0;
      if(kind==='K')pred=1;
      else if(kind==='bip'){if(res==='DP'&&(outs>=2||![1,2,3].some(k=>bases[k])))res='GO';d=defaults(res,bases);pred=(d.b===0?1:0)+Object.keys(d.r).filter(k=>d.r[k]===0).length;}
      if(pred&&outs+pred>=3&&more>0){warn.push(ut('imp.wOuts',{inning:hn(h),name:p.name,lbl:p.lbl}));kind='bip';res='E';d=defaults('E',bases);pred=0;}
      if(pred&&outs+pred>=3)flush();
      if(kind==='walk'||kind==='hbp'){
        ev.push({t:'pa',k:kind==='hbp'?'HBP':'BB'});
        let carry=p;for(let k=1;k<=3&&carry;k++){const o=bases[k];bases[k]=carry;carry=o;}
      }else if(kind==='K'){ev.push({t:'pa',k:'K'});outs++;
      }else{
        const build=hold=>{const r={};let ceil=4,sc=0,b=d.b,ok=true;
          [3,2,1].forEach(k=>{const rn=bases[k];if(!rn)return;let w=d.r[k];
            if(hold){if(rn.run&&sc<p.rbi&&w!==0)w=4;if(w>=4&&!rn.run)w=3;}
            if(w>0&&w<4){if(w>=ceil)w=ceil-1;if(w<k)ok=false;else ceil=w;}
            if(w>=4)sc++;r[k]=w;});
          if(b>0&&b<4){if(b>=ceil)ok=false;}
          return ok?{r,b}:null;};
        const m=build(true)||build(false)||{r:d.r,b:d.b};
        const e={t:'bip',q:1,res,b:m.b,rbi:p.rbi};if(p.f){e.f=p.f;e.x=FP[p.f][0];e.y=FP[p.f][1];}if(Object.keys(m.r).length)e.r=m.r;ev.push(e);
        const nb=[null,null,null,null];[3,2,1].forEach(k=>{const rn=bases[k];if(!rn)return;const w=m.r[k];if(w===0)outs++;else if(w<4)nb[w]=rn;});
        if(m.b===0)outs++;else if(m.b<4)nb[m.b]=p;bases=nb;
      }
    });
    if(outs<3)flush();
    if(hi<lastH){const S=replay(g);if(!S.ended&&S.half===t&&S.inn===h.i){ev.push({t:'cut'});if(!P.side[t].missing&&list.length)warn.push(ut('imp.wCut',{inning:hn(h)}));}}
  });
  ev.push({t:'end'});
  const S=replay(g);
  [0,1].forEach(t=>{if(!P.sb[t])return;P.sb[t].forEach((c,i)=>{if(!/^\d+$/.test(c))return;const got=S.line[t][i]||0;
    if(+c!==got)warn.push(ut('imp.wRuns',{inning:ET.inning((i+1),t),read:c,got}));});});
  if(P.side[0].missing||P.side[1].missing)warn.push(ut('imp.wMissing'));
  return {g,warn};
}
function importReaderFile(file){
  if(!file)return;
  if(file.size>4e6){toast(ut('imp.tooBig'));return;}
  const fr=new FileReader();
  fr.onerror=()=>toast(ut('file.readFail'));
  fr.onload=()=>{
    const text=String(fr.result||'');
    if(/id="tapscore-game"/.test(text)){
      let d=null;try{const el=new DOMParser().parseFromString(text,'text/html').getElementById('tapscore-game');d=JSON.parse(el.textContent);}catch(e){}
      if(!d||d.app!=='TapScore'||!receiveGame(d))toast(ut('imp.htmlBroken'));
      return;
    }
    // 読み取りアプリの結果（日本語のHTML）は、日本語版だけ取り込む（I18N.md 決定8）。TapScore の試合ファイルは上で、どの言語でも取り込む
    if(!READER_IMPORT){toast(ut('file.notTapScore'));return;}
    let out;try{out=readerToGame(parseReaderHTML(text));}
    catch(e){toast(ut('imp.cannotOpen'));return;}
    const id=newId();games[id]=out.g;ui.gid=id;ui.tab='log';ui.redo=[];ui.luDraft=null;ui.mode='idle';save(id);
    ui.impWarn=out.warn;render();openSheet('imp');window.scrollTo(0,0);
  };
  fr.readAsText(file);
}
/* ---------- 自チームの名簿 ----------
   クラブ1つ分 = {id, clubName, aliases:[別の書き方], opponents:[対戦相手], teams:[{id,name,players:[{number,name,nick}]}]}
   （id以外はスコアブック読み取りアプリの名簿と同じ形）。CLUBS はその配列。 */
const LEGACY_RKEY=LEGACY_KEYS.clubs;
let CKEY=KEYS.clubs;
// 複数のクラブを持てる。1クラブ分は読み取りアプリの名簿と同じ形（＋id）なので、CSVの書き出し・読み込みはクラブ単位で互換。
let CLUBS=[];
const digits=v=>String(v==null?'':v).replace(/\D/g,'');
const uid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
function normRoster(d){
  if(!d||typeof d!=='object')return null;
  const teams=Array.isArray(d.teams)?d.teams:(Array.isArray(d.players)?[{id:'A',name:'',players:d.players}]:[]);
  return {clubName:String(d.clubName||d.teamName||''),aliases:(Array.isArray(d.aliases)?d.aliases:[]).map(String).filter(Boolean),
    opponents:(Array.isArray(d.opponents)?d.opponents:[]).map(x=>String(x).trim()).filter(Boolean),
    squads:(Array.isArray(d.squads)?d.squads:[]).map(x=>String(x).trim()).filter(Boolean),numAt:+d.numAt||0,
    oldTeams:(d.oldTeams&&typeof d.oldTeams==='object')?Object.assign({},d.oldTeams):{},pidAlias:(d.pidAlias&&typeof d.pidAlias==='object')?Object.assign({},d.pidAlias):{},
    teams:teams.map((t,i)=>({id:String(t.id||('t'+i)),name:String(t.name||''),players:(Array.isArray(t.players)?t.players:[]).map(p=>({id:String((p&&p.id)||''),number:String(p.number==null?'':p.number),name:String(p.name||''),nick:String(p.nick||''),
      left:!!(p&&p.left),goal:String((p&&p.goal)||''),gupd:+(p&&p.gupd)||0,sq:String((p&&p.sq)||''),
      goalLog:(Array.isArray(p&&p.goalLog)?p.goalLog:[]).filter(x=>x&&x.text).map(x=>({text:String(x.text).slice(0,200),from:+x.from||0,to:+x.to||0}))}))}))};
}
function rosterOut(R){
  // 人数・チーム数で黙って切り捨てない。選手の id・退団・今の課題も残す
  return {clubName:String(R.clubName||'').trim(),aliases:(R.aliases||[]).map(x=>String(x).trim()).filter(Boolean),opponents:(R.opponents||[]).map(x=>String(x).trim()).filter(Boolean),
    squads:(R.squads||[]).map(x=>String(x).trim()).filter(Boolean),numAt:+R.numAt||0,oldTeams:Object.assign({},R.oldTeams||{}),pidAlias:Object.assign({},R.pidAlias||{}),
    teams:R.teams.map(t=>({id:t.id,name:String(t.name||'').trim(),players:t.players.map(p=>{const o={id:String(p.id||''),number:digits(p.number),name:String(p.name||'').trim(),nick:String(p.nick||'').trim()};
      if(p.left)o.left=true;if(p.sq)o.sq=String(p.sq);if(p.goal){o.goal=String(p.goal);o.gupd=+p.gupd||0;}if(p.goalLog&&p.goalLog.length)o.goalLog=p.goalLog.map(x=>({text:x.text,from:x.from,to:x.to}));return o;}).filter(p=>p.name)})),updatedAt:Date.now()};
}
function normClub(d,id){const r=normRoster(d);if(!r)return null;r.id=String((d&&d.id)||id||uid('c'));if(d&&d.sample)r.sample=true;return poolify(r);}
// 選手はクラブで1つにまとめ、A・B・C…のチームは「試合の区分」にする。以前の形（クラブの中に複数チーム）の名簿はここで1つにまとめる。
// 試合の記録は書きかえず、前のチームのIDは oldTeams（→区分の名前）、まとめた選手のIDは pidAlias（→残したID）で読みかえる。
function poolify(c){
  const T=c.teams||[];
  T.forEach(t=>{const n=String(t.name||'').trim();if(n&&c.squads.indexOf(n)<0)c.squads.push(n);});
  if(T.length===1&&!String(T[0].name||'').trim())return c;
  const pool={id:uid('t'),name:'',players:[]};
  if(!T.length){c.teams=[pool];return c;}
  T.forEach(t=>{const sq=String(t.name||'').trim();c.oldTeams[t.id]=sq;
    t.players.forEach(p=>{const q=Object.assign({},p);if(!q.sq&&sq)q.sq=sq;
      // 同じ名前で同じ背番号（どちらもある）なら同じ子として1人に。名前だけ同じなら別の子として残し、名簿の画面で「まとめる」を出す
      const same=pool.players.find(x=>x.name===q.name&&((x.id&&x.id===q.id)||(digits(x.number)!==''&&digits(x.number)===digits(q.number))));
      if(same){if(q.id&&q.id!==same.id)c.pidAlias[q.id]=same.id;if(!same.goal&&q.goal){same.goal=q.goal;same.gupd=q.gupd;}
        if(q.goalLog&&q.goalLog.length)same.goalLog=(same.goalLog||[]).concat(q.goalLog);same.left=same.left&&q.left;}
      else pool.players.push(q);});});
  c.teams=[pool];return c;}
// まとめたあとのID（何回まとめても最後のIDまでたどる）
function rp(pid){if(!pid)return '';let x=pid,n=0;for(;n<20;n++){let nx=null;for(const c of CLUBS){if(c.pidAlias&&c.pidAlias[x]){nx=c.pidAlias[x];break;}}if(!nx)break;x=nx;}return x;}
// 試合のその側の区分（Aチームなど）
function squadOf(g,t){const v=g&&g.sq&&g.sq[t];if(v)return String(v);const id=g&&g.rt&&g.rt[t];if(!id)return '';for(const c of CLUBS)if(c.oldTeams&&c.oldTeams[id]!=null)return c.oldTeams[id];return '';}
const poolOf=id=>{const f=findTeam(id);return f?f.t.id:'';};
const clubsOut=L=>L.map(c=>Object.assign({id:c.id},c.sample?{sample:true}:{},rosterOut(c)));
// 選手ID：一度付けたら変えない。試合の記録（打順・交代）はこのIDで選手とつなぐ
function newPid(used){let id;do{id='p'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);}while(used&&used.has(id));if(used)used.add(id);return id;}
function ensureIds(L){const seen=new Set();let ch=false;
  L.forEach(c=>c.teams.forEach(t=>t.players.forEach(p=>{if(!p.id||seen.has(p.id)){p.id=newPid(seen);ch=true;}else seen.add(p.id);})));return ch;}
let ROSTER_V=0;
function normClubs(d){
  if(d&&Array.isArray(d.clubs))return d.clubs.map((c,i)=>normClub(c,'c'+(i+1))).filter(Boolean);
  const one=normClub(d,'c1');return one&&(one.clubName||one.teams.length)?[one]:[];
}
function loadRoster(){
  let ok=false,mig=false,legacy=false;try{const result=readStoredJson(CKEY);const v=result.ok?result.value:null;if(v&&Array.isArray(v.clubs)){mig=v.clubs.some(c=>!Array.isArray(c.teams)||c.teams.length!==1||String((c.teams[0]||{}).name||'').trim());CLUBS=normClubs(v);ok=true;}}catch(e){}
  // The old roster key is converted by the existing migration below; keep its raw read and removal.
  if(!ok){try{const raw=LEGACY_RKEY?rawGet(LEGACY_RKEY).value:null;if(raw!=null){CLUBS=normClubs(JSON.parse(raw));legacy=true;}else CLUBS=[];}catch(e){CLUBS=[];}}   // 以前の1クラブ形式から引き継ぐ
  if(ensureIds(CLUBS)||mig||!ok){const saved=saveRoster(CLUBS);if(legacy){if(saved){if(!removeRawKey(LEGACY_RKEY))ui.migrationFailed=true;}else{CKEY=LEGACY_RKEY;ui.migrationFailed=true;}}}   // IDのない選手・旧キーの名簿を、クラブ単位にして保存
  ROSTER_V++;
}
function saveRoster(L){ensureIds(L);const data=clubsOut(L);
  if(!writeStoredJson(CKEY,{v:1,clubs:data}))return false;CLUBS=normClubs({clubs:data});ROSTER_V++;return true;}
const clubPlayers=c=>c.teams.reduce((b,t)=>b+t.players.filter(p=>p.name).length,0);
const rosterCount=()=>CLUBS.reduce((a,c)=>a+clubPlayers(c),0);
const teamCount=()=>CLUBS.reduce((a,c)=>a+c.teams.length,0);
const allTeams=()=>CLUBS.flatMap(c=>c.teams.map(t=>({c,t})));
const findTeam=id=>{if(!id)return null;for(const c of CLUBS){const t=c.teams.find(x=>x.id===id);if(t)return {c,t};if(c.oldTeams&&c.oldTeams[id]!=null&&c.teams[0])return {c,t:c.teams[0]};}return null;};
const rTeam=id=>{const f=findTeam(id);return f?f.t:null;};
const teamLabel=id=>{const f=findTeam(id);if(!f)return '';return f.c.clubName||ut('lu.clubNoName');};
const gameName=id=>{const f=findTeam(id);return f?(String(f.c.clubName||'').trim()||String(f.t.name||'').trim()||ut('lu.clubNoName')):'';};
const oppNames=()=>{const set=new Set();CLUBS.forEach(c=>{c.opponents.forEach(o=>set.add(o));if(c.clubName)set.add(c.clubName);});return [...set];};
function rosterList(id,teamId){const t=rTeam(teamId);if(!t)return '';
  return '<datalist id="'+id+'">'+t.players.filter(p=>p.name&&!p.left).map(p=>'<option value="'+esc(p.name)+'">'+(digits(p.number)?ut('lu.optNo',{no:digits(p.number)}):'')+(p.nick?ut('lu.optNick',{nick:esc(p.nick)}):'')+'</option>').join('')+'</datalist>';}
// 名前は退団した選手も探す（在籍の選手を優先）。背番号は在籍の選手だけ（番号は新しい選手に引き継がれるため）
// 背番号で探すとき、同じ番号が何人もいれば、この試合のチーム（A・Bなど）の選手を選ぶ。それでも決まらなければ選ばない（名前で選んでもらう）
function rosterFind(teamId,name,no,sq){const t=rTeam(teamId);if(!t)return null;const nm=String(name||'').trim(),n=digits(no);
  if(nm){const a=t.players.filter(p=>p.name&&(p.name===nm||p.nick===nm));return a.find(p=>!p.left&&p.name===nm)||a.find(p=>!p.left)||a.find(p=>p.name===nm)||a[0]||null;}
  if(!n)return null;
  // ①同じチーム（A・Bなど）の直近の試合でその番号だった選手 ②名簿でそのチームにその番号の選手が1人 ③ほかのチームの直近の試合（A・Bを行き来する選手）④名簿にその番号が1人
  const f=findTeam(teamId),A=t.players.filter(p=>p.name&&!p.left&&digits(p.number)===n);
  if(sq&&f){const r=recentNumber(f.c,t.id,n,sq);if(r)return r;const B=A.filter(p=>(p.sq||'')===sq);if(B.length===1)return B[0];}
  const rec=f?recentNumber(f.c,t.id,n):null;if(rec)return rec;
  return A.length===1?A[0]:null;}
// 同じ背番号の在籍選手の数（名前で選んでもらう案内に使う）
function sameNoCount(teamId,no){const t=rTeam(teamId),n=digits(no);return t&&n?t.players.filter(p=>p.name&&!p.left&&digits(p.number)===n).length:0;}
// 名簿の背番号を最後に直したあとに試合をしていれば、いちばん新しい試合でその番号を付けていた選手（大会で番号が変わったとき用）
function recentNumber(c,poolId,n,sq){let best=null;
  for(const id in games){if(id===ui.gid)continue;const g=games[id];if(!g||!Array.isArray(g.rt))continue;
    [0,1].forEach(x=>{if(poolOf(g.rt[x])!==poolId)return;if(sq&&squadOf(g,x)!==sq)return;const k=(g.date||'')+'|'+String(g.created||0).padStart(15,'0');if(!best||k>best.k)best={k,g,x};});}
  if(!best||(best.g.upd||0)<=(c.numAt||0))return null;
  const g=best.g,x=best.x;let pid='';((g.lu||[])[x]||[]).forEach(p=>{if(p&&digits(p.no)===n&&p.pid)pid=p.pid;});
  (g.ev||[]).forEach(e=>{if(e&&(e.t==='sub'||e.t==='add')&&e.tm===x&&digits(e.no)===n&&e.pid)pid=e.pid;});
  const pl=pid?findPlayer(rp(pid)):null;return pl&&!pl.p.left?pl.p:null;}
// 試合の記録からわかる背番号の移りかわり（古い順）
function numberHistory(pid){const L=[];
  Object.keys(games).map(id=>games[id]).filter(g=>g&&Array.isArray(g.lu)).sort((a,b)=>String(a.date).localeCompare(String(b.date))||(a.created||0)-(b.created||0)).forEach(g=>{
    let no='';[0,1].forEach(x=>{((g.lu||[])[x]||[]).forEach(p=>{if(p&&rp(p.pid)===pid&&digits(p.no))no=no||digits(p.no);});
      (g.ev||[]).forEach(e=>{if(e&&(e.t==='sub'||e.t==='add')&&e.tm===x&&rp(e.pid)===pid&&digits(e.no))no=no||digits(e.no);});});
    if(!no)return;const last=L[L.length-1];if(last&&last.no===no)last.to=g.date;else L.push({no,from:g.date,to:g.date});});
  return L;}
function findPlayer(pid){if(!pid)return null;for(const c of CLUBS)for(const t of c.teams){const p=t.players.find(x=>x.id===pid);if(p)return {c,t,p};}return null;}
function pidByName(team,name){if(!team)return '';const nm=String(name||'').trim();if(!nm)return '';
  const a=team.players.filter(p=>p.name===nm);return a.length===1?a[0].id:(a.find(p=>!p.left)||a[0]||{}).id||'';}
// 古いデータ（pid なし）の打順・交代に、その試合で選んでいる名簿の同じ名前の選手を当てる。当てられない名前はそのまま（カルテに入らない）
function stampGame(g){if(!g||!Array.isArray(g.rt))return false;let ch=false;
  [0,1].forEach(t=>{const team=rTeam(g.rt[t]);if(!team)return;
    (g.lu&&g.lu[t]||[]).forEach(p=>{if(p&&!p.pid&&p.n){const id=pidByName(team,p.n);if(id){p.pid=id;ch=true;}}});
    (g.ev||[]).forEach(e=>{if(e&&(e.t==='sub'||e.t==='add')&&e.tm===t&&!e.pid&&e.n){const id=pidByName(team,e.n);if(id){e.pid=id;ch=true;}}});});
  return ch;}
function stampAll(){let ch=[];Object.keys(games).forEach(id=>{if(stampGame(games[id]))ch.push(id);});return ch;}
// 読み取りアプリの「名簿を書き出す（CSV）」と同じ形式：
//   見出し行「チーム,背番号,名前（姓）,別名（下の名前など）」、選手1人1行、対戦相手は「【相手チーム】,,チーム名,」、
//   UTF-8（BOM付き）・改行CRLF、ファイル名「名簿_クラブ名_YYYYMMDD.csv」（クラブ名はファイル名にだけ入る）
// 名簿のCSVの形（ファイルの形なので、画面の言葉の表には入れない）。I18N.md 決定8：
// 書き出しは画面の言語の形（見出し・対戦相手の印・ファイル名の頭）。読み込みは、どの言語の形でも受け付ける
// （1行目の見出し・対戦相手の印・ファイル名の頭は、読み込むときにこの字で見分けている）
const ROSTER_CSV_FORMATS={
  ja:{head:['チーム','背番号','名前（姓）','別名（下の名前など）'],opp:'【相手チーム】',prefix:'名簿_',noClub:'チーム'},
  en:{head:['Team','Number','Last name','Nickname'],opp:'[Opponent]',prefix:'Roster_',noClub:'Team'},
  es:{head:['Equipo','Número','Apellido','Apodo'],opp:'[Rival]',prefix:'Lista_',noClub:'Equipo'}};
const ROSTER_CSV=Object.assign({},ROSTER_CSV_FORMATS[UI_LANG]||ROSTER_CSV_FORMATS.ja,{
  re:{head:/名前|背番号|^(?:last name|name|number|apellido|nombre|n[úu]mero)$/i,team:/チーム|^(?:team|equipo)$/i,number:/背番号|番号|^(?:number|no\.?|#|n[úu]mero)$/i,name:/名前|氏名|^(?:last name|name|apellido|nombre)$/i,nick:/別名|下の名前|^(?:nickname|first name|apodo)$/i,
    file:/^(?:名簿|Roster|Lista)_(.+)_\d{8}(?:\s*\(\d+\))?\.csv$/i}});
const OPP_MARK=ROSTER_CSV.opp,OPP_MARKS=Object.keys(ROSTER_CSV_FORMATS).map(k=>ROSTER_CSV_FORMATS[k].opp),NO_CLUBS=Object.keys(ROSTER_CSV_FORMATS).map(k=>ROSTER_CSV_FORMATS[k].noClub);
function csvCell(v){v=String(v==null?'':v);return /[",\r\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;}
function rosterCSV(R){
  const rows=[ROSTER_CSV.head.slice()];
  R.teams.forEach(t=>t.players.filter(p=>p.name).forEach(p=>rows.push([p.sq||t.name||'',p.number||'',p.name,p.nick||''])));
  (R.opponents||[]).forEach(o=>rows.push([OPP_MARK,'',o,'']));
  return '﻿'+rows.map(r=>r.map(csvCell).join(',')).join('\r\n');
}
function rosterFileName(c){return ROSTER_CSV.prefix+(c.clubName||ROSTER_CSV.noClub)+'_'+today().replace(/-/g,'')+'.csv';}
function parseCSV(text){
  const rows=[];let row=[],cell='',q=false;
  for(let i=0;i<text.length;i++){const c=text[i];
    if(q){if(c==='"'){if(text[i+1]==='"'){cell+='"';i++;}else q=false;}else cell+=c;}
    else if(c==='"')q=true;else if(c===','){row.push(cell);cell='';}
    else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell);rows.push(row);row=[];cell='';}
    else cell+=c;}
  if(cell!==''||row.length){row.push(cell);rows.push(row);}
  return rows.filter(r=>r.some(c=>String(c).trim()!==''));
}
function rosterFromCSV(text,fileName){
  const rows=parseCSV(text.replace(/^﻿/,''));if(!rows.length)return null;
  // columns are found by their headings, so a sheet edited in Excel with columns moved still reads
  let col={team:0,number:1,name:2,nick:3},start=0;const h=rows[0].map(x=>String(x).trim());
  if(h.some(x=>ROSTER_CSV.re.head.test(x))){start=1;const f=re=>h.findIndex(x=>re.test(x));
    col={team:f(ROSTER_CSV.re.team),number:f(ROSTER_CSV.re.number),name:f(ROSTER_CSV.re.name),nick:f(ROSTER_CSV.re.nick)};if(col.name<0)return null;}
  const get=(r,k)=>col[k]>=0?String(r[col[k]]==null?'':r[col[k]]).trim():'';
  const R={clubName:'',aliases:[],opponents:[],teams:[]},byName={};
  rows.slice(start).forEach(r=>{const team=get(r,'team'),name=get(r,'name');if(!name)return;
    if(OPP_MARKS.indexOf(team)>=0){if(R.opponents.indexOf(name)<0)R.opponents.push(name);return;}
    let t=byName[team];if(!t){t={id:'t'+(R.teams.length+1),name:team,players:[]};byName[team]=t;R.teams.push(t);}
    t.players.push({number:digits(get(r,'number')),name,nick:get(r,'nick')});});
  const m=ROSTER_CSV.re.file.exec(String(fileName||''));if(m&&NO_CLUBS.indexOf(m[1])<0)R.clubName=m[1];
  return R;
}
// 名簿を合わせる：同じクラブ（id か名前）・同じチーム（id か名前）・同じ選手（id か同じチームの同じ名前）は、
// 端末にある方（cur）を優先して残す。新しいクラブ・チーム・選手だけ足す。どちらにも消すものはない。
function mergeClubs(cur,inc){
  const out=normClubs({clubs:clubsOut(cur)}),seen=new Set();out.forEach(c=>c.teams.forEach(t=>t.players.forEach(p=>{if(p.id)seen.add(p.id);})));let added=0;
  const fresh=p=>{const q=Object.assign({},p);if(!q.id||seen.has(q.id))q.id=newPid(seen);else seen.add(q.id);added++;return q;};
  inc.forEach(ic=>{let c=out.find(x=>x.id===ic.id&&!!x.sample===!!ic.sample)||(ic.clubName&&out.find(x=>x.clubName===ic.clubName));
    if(!c){c=normClub(Object.assign({},ic,{teams:[]}),out.some(x=>x.id===ic.id)?uid('c'):ic.id);out.push(c);}
    ic.opponents.forEach(o=>{if(c.opponents.indexOf(o)<0)c.opponents.push(o);});
    (ic.squads||[]).forEach(o=>{if(c.squads.indexOf(o)<0)c.squads.push(o);});Object.keys(ic.oldTeams||{}).forEach(k=>{if(c.oldTeams[k]==null)c.oldTeams[k]=ic.oldTeams[k];});
    Object.keys(ic.pidAlias||{}).forEach(k=>{if(!c.pidAlias[k])c.pidAlias[k]=ic.pidAlias[k];});
    if(c.teams.length&&ic.teams.length&&c.teams[0].id!==ic.teams[0].id&&c.oldTeams[ic.teams[0].id]==null)c.oldTeams[ic.teams[0].id]='';
    ic.teams.forEach(it=>{let t=c.teams.find(x=>x.id===it.id)||c.teams.find(x=>x.name===it.name);
      if(!t){t={id:c.teams.some(x=>x.id===it.id)?uid('t'):it.id,name:it.name,players:[]};c.teams.push(t);}
      it.players.forEach(ip=>{if(!ip.name)return;const q=(ip.id&&t.players.find(x=>x.id===ip.id))||t.players.find(x=>x.name===ip.name);
        if(!q)t.players.push(fresh(ip));});});});
  return {clubs:out,added};
}
// CSV（IDなし）を1つのクラブに反映：同じチームの同じ名前の選手はIDを残して背番号・別名を更新、新しい選手は追加、CSVにない選手は消さない
function applyCSV(c,r){let up=0,add=0;const seen=new Set();ui.rd.forEach(x=>x.teams.forEach(t=>t.players.forEach(p=>{if(p.id)seen.add(p.id);})));
  if(!c.teams.length)c.teams=[{id:uid('t'),name:'',players:[]}];const t=c.teams[0];
  r.teams.forEach(it=>{const sq=String(it.name||'').trim();if(sq&&c.squads.indexOf(sq)<0)c.squads.push(sq);
    it.players.forEach(ip=>{const q=t.players.find(x=>x.name===ip.name);
      if(q){if(q.number!==ip.number||(ip.nick&&q.nick!==ip.nick)){if(q.number!==ip.number)c.numAt=Date.now();q.number=ip.number;if(ip.nick)q.nick=ip.nick;up++;}if(sq)q.sq=sq;}
      else{t.players.push({id:newPid(seen),number:ip.number,name:ip.name,nick:ip.nick,sq,left:false,goal:'',gupd:0});add++;}});});
  r.opponents.forEach(o=>{if(c.opponents.indexOf(o)<0)c.opponents.push(o);});if(r.clubName&&!c.clubName)c.clubName=r.clubName;
  return {up,add};}
// 試合の記録がある選手ID（打順・交代のpid、pidのない古い試合は名前で当てた分も）。今の課題がある選手も含める
function usedPids(){const s=new Set();
  Object.keys(games).forEach(id=>{const g=games[id];if(!g)return;
    (g.lu||[]).forEach(L=>(L||[]).forEach(p=>{if(p&&p.pid)s.add(rp(p.pid));}));
    (g.ev||[]).forEach(e=>{if(e&&e.pid)s.add(rp(e.pid));});
    const L=gameLines(id);if(L)L.forEach(x=>{x.bat.forEach(b=>{if(b.pid)s.add(b.pid);});x.pit.forEach(b=>{if(b.pid)s.add(b.pid);});});});
  CLUBS.forEach(c=>c.teams.forEach(t=>t.players.forEach(p=>{if(p.goal||(p.goalLog&&p.goalLog.length))s.add(p.id);})));
  return s;}
function decodeText(buf){try{return new TextDecoder('utf-8',{fatal:true}).decode(buf);}catch(e){}
  try{return new TextDecoder('shift_jis').decode(buf);}catch(e){return new TextDecoder().decode(buf);}}
function readRosterFile(file){
  if(!file)return;const fr=new FileReader();fr.onerror=()=>toast(ut('file.readFail'));
  fr.onload=()=>{
    const text=decodeText(fr.result).replace(/^﻿/,'');let r=null,all=null;
    if(/^\s*[{[]/.test(text)){let d=null;try{d=JSON.parse(text);}catch(e){}if(d&&d.app==='TapScore'&&d.roster)d=d.roster;
      if(d&&Array.isArray(d.clubs))all=normClubs(d);else r=normRoster(d);}
    else r=rosterFromCSV(text,file.name);
    const D=ui.rd;
    if(all&&all.length){const m=mergeClubs(D,all);ui.rd=m.clubs;ui.rdDirty=true;render();
      toast(m.added?ut('rf.added',{n:m.added}):ut('rf.allIn'));return;}
    if(!r||!r.teams.length){toast(ut('rf.notRoster'));return;}
    const n=r.teams.reduce((a,t)=>a+t.players.length,0),what=ut('rf.what',{teams:r.teams.length,n})+(r.opponents.length?ut('rf.whatOpp',{n:r.opponents.length}):'');
    const cur=D.find(c=>c.id===ui.rdClub);
    const same=r.clubName?D.find(c=>c.clubName===r.clubName||c.aliases.indexOf(r.clubName)>=0):null;
    const fillInto=c=>{ // 置きかえない：同じ名前の選手はIDを残して更新、新しい選手だけ追加、CSVにない選手は消さない
      const k=applyCSV(c,r);ui.rdClub=c.id;ui.rdTeam=(c.teams.find(x=>x.name===(r.teams[0]||{}).name)||c.teams[0]||{}).id||'';ui.rdDirty=true;render();
      toast(ut('rf.filled',{club:c.clubName||ut('rf.noClub'),add:k.add,up:k.up}));};
    const addNew=()=>{const c=Object.assign(normClub({},uid('c')),{clubName:r.clubName});D.push(c);fillInto(c);};
    if(same)fillInto(same);
    else if(cur&&!cur.clubName&&!clubPlayers(cur))fillInto(cur);
    else if(r.clubName)addNew();
    else{ui.conf={msg:ut('rf.ask',{what,club:(cur&&cur.clubName)||ut('rf.noClub')}),yes:ut('rf.askYes'),no:ut('rf.askNo'),fn(){fillInto(cur);},nofn:addNew};openSheet('confirm');}
  };
  fr.readAsArrayBuffer(file);
}
function viewRoster(){
  if(!ui.rd){ui.rd=normClubs({clubs:clubsOut(CLUBS)});if(!ui.rd.some(c=>!c.sample))ui.rd.unshift(normClub({},uid('c')));
    ui.rd.forEach(c=>{if(!c.teams.length)c.teams=[{id:uid('t'),name:'',players:[]}];});
    const f=ui.rd.find(c=>!c.sample);ui.rdClub=f.id;ui.rdTeam=(f.teams[0]||{}).id||'';ui.rdDirty=false;ui.rdUsed=usedPids();}
  const D=ui.rd,R=D.find(c=>c.id===ui.rdClub)||D[0],t=R?R.teams[0]||null:null;
  let h='<nav class="top"><button class="back" data-act="rs-back">‹ '+esc(navLabel())+'</button></nav><header class="mast"><h1>'+ut('roster.title')+'</h1><p>'+ut('roster.lead')+'</p></header>'+
    '<h2>'+ut('roster.clubs')+'</h2><div class="chips">'+D.map(c=>'<button class="chip'+(c===R?' on':'')+'" data-act="rs-club" data-v="'+esc(c.id)+'">'+esc(c.clubName||ut('roster.noClubName'))+(c.sample?ut('lu.sample'):'')+'</button>').join('')+'<button class="chip" data-act="rs-addclub">'+ut('roster.addClub')+'</button></div>';
  if(!R)return h;
  const clubF='<label class="fld" for="rs-club"><span>'+ut('roster.clubName')+'</span><input id="rs-club" data-rs="club" maxlength="30" placeholder="'+ut('roster.clubPh')+'" value="'+esc(R.clubName)+'"></label>'+
    '<label class="fld" for="rs-alias"><span>'+ut('roster.alias')+'</span><input id="rs-alias" data-rs="alias" placeholder="'+ut('roster.aliasPh')+'" value="'+esc(R.aliases.join(ut('roster.aliasSep')))+'"></label>'+
    '<label class="fld" for="rs-opp"><span>'+ut('roster.opp')+'</span><textarea id="rs-opp" data-rs="opp" rows="4" placeholder="'+ut('roster.oppPh')+'">'+esc(R.opponents.join('\n'))+'</textarea></label>';
  const squadF='<h2>'+ut('roster.squads')+'</h2><p class="hint">'+ut('roster.squadsNote')+'</p>'+
    '<div class="chips">'+R.squads.map((q,i)=>'<span class="chip sqchip">'+esc(q)+'<button class="sqdel" data-act="rs-sq-del" data-i="'+i+'" aria-label="'+esc(ut('roster.sqDel',{name:q}))+'">✕</button></span>').join('')+'</div>'+
    '<div class="row sqadd"><input id="rs-sq" maxlength="12" placeholder="'+ut('roster.sqPh')+'" aria-label="'+ut('roster.sqLabel')+'"><button class="btn" data-act="rs-sq-add">'+ut('roster.sqAdd')+'</button></div>';
  h+='<div class="clubbox">';
  if(t){
    // 同じ名前の選手が2人いる：同じ子ならまとめる（以前のA・B別の名簿から移した場合など）
    const dupN={};t.players.forEach(p=>{if(p.name)(dupN[p.name]=dupN[p.name]||[]).push(p);});
    Object.keys(dupN).filter(n=>dupN[n].length>1).forEach(n=>{const a=dupN[n];
      h+='<div class="dupnote"><b>'+ut('roster.dupTitle',{name:esc(n),n:a.length})+'</b>'+ut('roster.dupBody',{list:a.map(p=>ut('roster.dupItem',{no:digits(p.number)||ut('sheet.none')})+(p.sq?ut('roster.dupSq',{sq:esc(p.sq)}):'')).join(ut('roster.dupSep'))})+
        '<button class="btn" data-act="rs-merge" data-a="'+esc(a[0].id||'')+'" data-b="'+esc(a[1].id||'')+'">'+ut('roster.dupMerge')+'</button></div>';});
    h+='<div class="tscroll"><table class="stats rtab"><thead><tr><th>'+ut('roster.hNo')+'</th><th>'+ut('roster.hName')+'</th><th>'+ut('roster.hNick')+'</th><th></th></tr></thead><tbody>'+
      t.players.map((p,i)=>{const used=!!(p.id&&ui.rdUsed&&ui.rdUsed.has(p.id)),lbl=esc((p.name||ut('roster.nth',{n:i+1}))+'');
        return '<tr'+(p.left?' class="gone"':'')+'><td><input data-rs="number" data-i="'+i+'" inputmode="numeric" maxlength="3" aria-label="'+ut('roster.noLabel',{who:lbl})+'" value="'+esc(p.number)+'"></td><td><input data-rs="name" data-i="'+i+'" maxlength="20" aria-label="'+ut('roster.nameLabel',{who:lbl})+'" value="'+esc(p.name)+'">'+(p.left?'<small class="lt">'+ut('roster.left')+'</small>':'')+'</td><td><input data-rs="nick" data-i="'+i+'" maxlength="20" aria-label="'+ut('roster.nickLabel',{who:lbl})+'" value="'+esc(p.nick)+'"></td><td>'+
          (used?'<button class="rleave" data-act="rs-leave" data-i="'+i+'">'+(p.left?ut('roster.unleave'):ut('roster.leave'))+'</button>':'<button class="rdel" data-act="rs-delrow" data-i="'+i+'" aria-label="'+ut('roster.delLabel',{who:lbl})+'">✕</button>')+'</td></tr>';}).join('')+
      '</tbody></table></div><p class="hint">'+ut('roster.rowsNote')+'</p><div class="row"><button class="btn" data-act="rs-addrow">'+ut('roster.addRow')+'</button></div>';
  }
  // 選手の一覧を上に。チーム（区分）、めったに直さないクラブ名・対戦相手などは下（クラブ名が空のときは開いておく）
  h+=squadF+'<details class="more clubmore"'+(R.clubName?'':' open')+'><summary>'+ut('roster.more')+'</summary>'+clubF+'</details>'+
    '<div class="row"><button class="btn" data-act="rs-export"'+(clubPlayers(R)?'':' disabled')+'>'+ut('roster.export')+'</button></div>'+
    '<button class="link danger" data-act="rs-delclub">'+ut('roster.delClub')+'</button></div>'+
    '<button class="btn primary wide" data-act="rs-save">'+ut('roster.save')+'</button>'+
    '<label class="btn wide filebtn" for="rsin">'+ut('roster.import')+'<small>'+ut('roster.importSub')+'</small></label><input id="rsin" type="file" accept=".csv,text/csv,.json,application/json" hidden>'+
    '<p class="foot">'+ut('roster.foot')+'</p>';
  return h;
}
// 新しい試合で選べる自チーム：クラブ（とその区分）。値は「名簿のID|区分」
function ownOptions(){const C=CLUBS.filter(c=>c.teams[0]&&c.teams[0].players.some(p=>p.name)),real=C.filter(c=>!c.sample),L=real.length?real:C,multi=L.length>1,out=[];
  L.forEach(c=>{const id=c.teams[0].id,nm=c.clubName||ut('lu.clubNoName');if(c.squads.length)c.squads.forEach(q=>out.push({v:id+'|'+q,l:(multi?nm+' ':'')+q}));else out.push({v:id+'|',l:nm});});return out;}
function ownName(v){const [id,sq]=String(v||'').split('|');const n=gameName(id);return n?(n+(sq?' '+sq:'')):'';}
function createGame(away,home,date,name,inn,rt,mode,tbd){
  const id=newId();
  games[id]={tbd:tbd?true:undefined,name:name,date:date,inn:inn||7,mode:mode==='pa'?'pa':'pitch',plim:prefs().plim||undefined,rt:rt||['',''],teams:[away,home],lu:[defaultLineup(),defaultLineup()],ev:[],created:Date.now(),upd:Date.now()};
  ui.gid=id;ui.tab=tbd?'lineup':'score';ui.luTeam=0;ui.redo=[];ui.luDraft=null;save(id);
  toast(tbd?ut('new.lineupFirst'):ut('new.lineupTab'));
}

/* ---------- views ---------- */
function banners(){
  let h='';
  if(ui.legacyConflict)h+='<div class="banner"><b>'+ut('banner.legacyConflict')+'</b><div class="row"><button class="btn" data-act="backup-legacy">'+ut('banner.legacyExport')+'</button></div></div>';
  if(ui.save==='error'&&!ui.local&&ui.unsavedGid)h+='<div class="banner err"><b>'+ut('banner.unsavedTitle')+'</b>'+ut('banner.unsavedBody')+'<div class="row"><button class="btn" data-act="save-unsaved">'+ut('banner.unsavedSave')+'</button></div></div>';
  else if(ui.save==='error')h+='<div class="banner err"><b>'+ut('banner.saveErrorTitle')+'</b>'+ut('banner.saveErrorBody')+'<div class="row"><button class="btn" data-act="backup">'+ut('backup.make')+'</button><button class="btn" data-act="save-retry">'+ut('banner.saveRetry')+'</button></div></div>';
  if(ui.recovered>0)h+='<p class="banner">'+ut('banner.recovered',{why:ut(ui.recoveredWhy==='missing'?'banner.recoveredMissing':'banner.recoveredBroken'),when:ET.dateTime(new Date(ui.recovered))})+'</p>';
  else if(ui.recovered<0)h+='<p class="banner">'+ut('banner.unreadable')+'</p>';
  if(ui.keepBroken)h+='<p class="banner">'+ut('banner.keepBroken')+'</p>';
  if(ui.migrationFailed)h+='<p class="banner">'+ut('banner.migrationFailed')+'</p>';
  if(ui.noStore)h+='<p class="banner">'+ut('banner.noStore')+'</p>';
  if(ui.failed)h+='<p class="banner">'+ut('banner.sharedFailed')+'</p>';
  else if(ui.stale)h+='<p class="banner">'+ut('banner.sharedStale')+'</p>';
  if(!ui.canWrite)h+='<p class="banner">'+ut('banner.readOnly')+'</p>';
  return h;
}
function gameCard(id,cls){
  const g=games[id],S=replayRO(g);
  const st=S.ended?'<span class="pill done">'+endLabel(S)+'</span>':((g.ev||[]).length?'<span class="pill live">'+ut('game.live',{inning:ET.inning(S.inn,S.half)})+'</span>':(g.tbd?'<span class="pill">'+ut('game.beforeTbd')+'</span>':'<span class="pill">'+ut('game.before')+'</span>'));
  const memo=gameMemo(g);
  return '<li class="gitem'+(cls?' '+cls:'')+'"><button class="gcard" data-act="open" data-id="'+esc(id)+'"><span class="meta">'+esc(fmtDate(g.date))+(memo?'　'+esc(memo):'')+'</span>'+st+
    '<span class="teams"><span>'+esc(S.teams[0])+'</span><b>'+S.R[0]+' – '+S.R[1]+'</b><span>'+esc(S.teams[1])+'</span></span>'+(cls==='hero'?'<span class="go">'+ut('game.continue')+'</span>':'')+'</button>'+
    (ui.canWrite&&cls!=='hero'&&ui.delMode?'<button class="gdel" data-act="del" data-id="'+esc(id)+'" aria-label="'+esc(ut('game.deleteLabel',{away:S.teams[0],home:S.teams[1]}))+'">'+ut('game.delete')+'</button>':'')+'</li>';}
// トップ画面：刺さる機能（記録中の試合・新しい試合・選手カルテ）ほど上に大きく、使う回数の少ないものは下の「そのほか」に畳む
function viewHome(){
  let h='<header class="mast"><button class="savest" data-act="save-retry"></button><div class="apphead"><svg class="applogo" width="40" height="40" viewBox="0 0 64 64" aria-hidden="true"><rect class="lb" x="25" y="7" width="14" height="14" rx="3" transform="rotate(45 32 14)"/><rect class="lb" x="7" y="25" width="14" height="14" rx="3" transform="rotate(45 14 32)"/><rect class="lh" x="43" y="25" width="14" height="14" rx="3" transform="rotate(45 50 32)"/><path class="lp" d="M24.5 44 H39.5 V51 L32 58 L24.5 51 Z"/></svg><h1>TapScore<span class="series-tag">DugoutTools</span></h1></div><p>'+ut('home.tagline')+'</p></header>'+banners();
  h+=backupNote();
  const ids=Object.keys(games).sort((a,b)=>(games[b].created||0)-(games[a].created||0));
  const live=ui.loading?[]:ids.filter(id=>{const g=games[id];if(!(g.ev||[]).length)return false;return !replayRO(g).ended;});
  if(live.length)h+='<ul class="games">'+gameCard(live[0],'hero')+'</ul>';
  const first=ui.canWrite&&!ui.loading&&!ids.some(id=>!games[id].sample);
  if(first)h+='<section class="democard"><p class="dk">'+ut('home.demoKicker')+'</p><h2>'+ut('home.demoTitle')+'</h2>'+
    '<button class="btn primary wide" data-act="demo">'+ut('home.demoStart')+'</button><small>'+ut('home.demoNote')+'</small></section>';
  if(ui.canWrite)h+='<button class="btn '+(first?'':'primary ')+'wide" data-act="new">'+(first?ut('home.startNow'):ut('home.newGame'))+'</button>';
  if(ui.canWrite&&!ui.loading&&!first){const seen=storedTruthy(KEYS.tourSeen);
    if(!seen)h+='<div class="tourcard"><p><b>'+ut('home.tourTitle')+'</b><br>'+ut('home.tourBody')+'</p>'+tourList()+'</div>';}
  // 選手カルテ：名簿があれば大きなカード、なければ名簿の登録へ
  const ka=karteTeams(),kt=ka.some(x=>!x.c.sample)?ka.filter(x=>!x.c.sample):ka,kn=kt.reduce((a,x)=>a+x.t.players.filter(p=>p.name&&!p.left).length,0);
  if(!ui.loading){
    if(kn){const ng=ids.filter(id=>(gameLines(id)||[]).some(L=>kt.some(x=>x.t.id===L.team))).length;
      h+='<button class="kcard" data-act="players"><span class="kt">'+ut('home.karte')+'</span><span class="kd">'+(kt.every(x=>x.c.sample)?ut('home.karteSample'):'')+ut('home.karteBody',{players:kn,games:ng})+'</span></button>';}
    if(ui.canWrite&&(!kn||kt.every(x=>x.c.sample)))h+='<button class="kcard sub" data-act="roster"><span class="kt">'+ut('home.roster')+'</span><span class="kd">'+ut('home.rosterBody')+'</span></button>';}
  // 試合一覧（スマホの縦画面で長くならないよう、最初は10試合）
  const rest=ids.filter(id=>id!==live[0]);
  if(ui.loading)h+='<p class="empty">'+ut('home.loading')+'</p>';
  else if(!ids.length)h+='<p class="empty">'+ut('home.noGames')+'</p>';
  else if(rest.length){const N=10,show=ui.allGames?rest:rest.slice(0,N);
    h+='<div class="ghead"><h2>'+ut('home.games')+'</h2>'+(ui.canWrite?'<button class="link" data-act="del-mode">'+(ui.delMode?ut('home.deleteDone'):ut('home.deleteMode'))+'</button>':'')+'</div><ul class="games'+(ui.delMode?' delmode':'')+'">'+show.map(id=>gameCard(id)).join('')+'</ul>'+(rest.length>N&&!ui.allGames?'<button class="btn wide" data-act="all-games">'+ut('home.moreGames',{n:rest.length-N})+'</button>':'');}
  if(ui.canWrite){
    h+='<h2>'+ut('home.rosterBackup')+'</h2>'+(kn&&!kt.every(x=>x.c.sample)?'<button class="btn wide filebtn" data-act="roster">'+ut('home.ownRoster')+'<small>'+(CLUBS.filter(c=>!c.sample).length>1?ut('home.ownRosterClubs',{n:CLUBS.filter(c=>!c.sample).length}):'')+ut('home.ownRosterPlayers',{n:kn})+'</small></button>':'')+
      (ui.local?'<div class="row"><button class="btn filebtn" data-act="backup">'+ut('backup.make')+'<small>'+ut('home.backupSub')+'</small></button><label class="btn filebtn" for="fin">'+ut('home.open')+'<small>'+ut('home.openSub')+'</small></label><input id="fin" type="file" accept=".json,.html,.htm,.csv,.txt,application/json,text/html,text/csv" hidden></div>':'')+
      (sampleCount()?'<details class="more home"><summary>'+ut('home.other')+'</summary>'+
        '<button class="link danger" data-act="sample-del">'+ut('home.sampleDelete')+'</button>'+
      '</details>':'');}
  h+='<div class="row helprow"><button class="btn" data-act="tours">'+ut('home.tours')+'</button><a class="btn helpl2" href="help.html">'+ut('home.help')+'</a></div>';
  // 言語の切りかえ（言語が2つ以上あるときだけ）。記録が言語ごとに分かれることは、使い方ページに書く（I18N.md 決定10）
  if(ui.local&&LANGS.length>1)h+='<nav class="langs" aria-label="'+ut('home.lang')+'"><span>'+ut('home.lang')+'</span>'+LANGS.map(x=>x.code===LANG_ENTRY.code?'<strong lang="'+esc(x.code)+'" aria-current="true">'+esc(x.label)+'</strong>':'<a lang="'+esc(x.code)+'" hreflang="'+esc(x.code)+'" href="/TapScore/'+esc(x.segment||'')+'">'+esc(x.label)+'</a>').join('')+'</nav>';
  h+='<p class="foot">'+(ui.local?ut('home.footLocal'):ut('home.footShared'))+'</p>';
  return h;
}
// LINE速報：自チームの情報を中心に（スコア・回・自チームの得点の入ったプレー・自チームの直前の打席／ピッチャーの球数）
// 自チーム：名簿をつないだ側。わからないときは両チームを同じように扱う
function ownSideOf(g){const rt=g.rt||[];if(rt[0]&&!rt[1])return 0;if(rt[1]&&!rt[0])return 1;
  let on='';try{on=ownName(prefs().team);}catch(e){}const T=g.teams||[];if(on){if(T[0]===on&&T[1]!==on)return 0;if(T[1]===on&&T[0]!==on)return 1;}return null;}
function lineText(g,S){const T=S.teams,d=g.date?md(g.date):'',n=Math.max(S.line[0].length,S.line[1].length,1),me=ownSideOf(g),HS=e=>ET.inning(e.inn,e.half);
  const mine=me==null?[0,1]:[me],opp=me==null?null:1-me;
  // スコアは両チーム（先攻・後攻の順）。終わった試合は自チームの勝ち負けも
  const L=[(S.ended?ut('line.ended'):ut('line.live'))+(d?ut('line.date',{date:d}):'')+(gameMemo(g)||'').trim()];
  L.push(ut('line.score',{away:T[0],r0:S.R[0],r1:S.R[1],home:T[1]})+(S.ended&&me!=null?(S.R[me]>S.R[opp]?ut('line.win'):S.R[me]<S.R[opp]?ut('line.loss'):ut('line.draw')):''));
  if(!S.ended){const bat=S.half;L.push(ut('line.now',{inning:ET.inning(S.inn,S.half),outs:S.outs,runners:RUNNERS[[1,2,3].filter(k=>S.bases[k]).join('')]||''})+(me==null?ut('line.attackOf',{team:T[bat]}):bat===me?ut('line.attacking'):ut('line.fielding')));
    if(me!=null&&bat!==me&&S.pitcher)L.push(ut('line.pitcher',{name:S.pitcher,n:S.np}));}
  L.push('');[0,1].forEach(t=>{const c=[];for(let i=0;i<n;i++){const v=lineCell(S,t,i);c.push(v===''?'-':v);}L.push(ut('line.row',{team:T[t],cells:c.join(' '),r:S.R[t]}));});
  const sc=S.log.filter(e=>e.runs>0&&mine.includes(e.half));if(sc.length){L.push('',ut('line.runsHead'));sc.forEach(e=>L.push(ut('line.run',{inning:HS(e),who:e.who?ut('line.who',{who:e.who}):'',text:e.text,n:e.runs})));}
  if(!S.ended){const last=[...S.log].reverse().find(e=>e.k==='pa'&&mine.includes(e.half));if(last)L.push('',ut('line.last',{inning:HS(last),who:last.who?ut('line.who',{who:last.who}):'',text:last.text}));}
  L.push('',ut('line.foot'));
  return L.join('\n');}
// 速報を端末の共有で送る（LINEを使わない言語版。I18N.md 決定5）。コピーを先に始め（待たない）、共有の画面もすぐ開く。
// 送れた・やめたときは何も出さない。共有できない端末では、コピーの結果を知らせる
function shareNews(t){
  const cp=(window.DTShare&&typeof window.DTShare.copy==='function')?window.DTShare.copy(t):copyText(t);
  const after=r=>{if(r==='shared'||r==='cancelled')return;cp.then(ok=>toast(ok?ut('line.copiedNative'):ut('line.copyFail')));};
  if(window.DTShare&&typeof window.DTShare.share==='function'){window.DTShare.share({text:t}).then(after,()=>after('failed'));return;}
  try{if(navigator.share){navigator.share({text:t}).then(()=>after('shared'),e=>after(e&&e.name==='AbortError'?'cancelled':'failed'));return;}}catch(e){after('failed');return;}
  after('unsupported');}
function lineCell(S,t,i){const v=S.line[t][i];if(v!=null)return v;
  const last=Math.max(S.line[0].length,S.line[1].length,1);
  return (S.ended&&t===1&&i===last-1&&S.line[0][i]!=null&&S.R[1]>S.R[0])?'X':'';}
function regInn(g){const v=+(g&&g.inn);return v>=1&&v<=12?Math.floor(v):7;}
function boardHTML(g,S){
  const last=Math.max(S.line[0].length,S.line[1].length,1),n=S.ended?last:Math.max(regInn(g),S.inn,last);let h='<section class="board" aria-label="'+ut('board.label')+'"><div class="bscroll"><table><thead><tr><th></th>';
  for(let i=1;i<=n;i++)h+='<th>'+i+'</th>';
  h+='<th class="tot">'+ut('board.total')+'</th><th>'+ut('board.hits')+'</th><th>'+ut('board.errors')+'</th></tr></thead><tbody>';
  [0,1].forEach(t=>{
    h+='<tr class="'+(!S.ended&&S.half===t?'atbat':'')+'"><th class="tname" scope="row">'+esc(S.teams[t])+'</th>';
    for(let i=0;i<n;i++){const v=S.line[t][i];const now=!S.ended&&S.half===t&&S.inn===i+1;
      h+='<td class="'+(now?'now':'')+'">'+lineCell(S,t,i)+'</td>';}
    h+='<td class="tot">'+S.R[t]+'</td><td>'+S.H[t]+'</td><td>'+S.E[t]+'</td></tr>';
  });
  return h+'</tbody></table></div></section>';
}
function fieldBase(){
  let h='<rect class="f-out" x="0" y="0" width="300" height="286" rx="14"/><path class="f-fair" d="M150 246 L6 102 Q150 -52 294 102 Z"/>'+
    '<polygon class="f-dirt" points="150,246 212,184 150,122 88,184"/><polygon class="f-in" points="150,226 192,184 150,142 108,184"/>'+
    '<path class="f-line" d="M150 246 L6 102 M150 246 L294 102"/><circle class="f-mound" cx="150" cy="190" r="9"/>';
  [1,2,3,4].forEach(k=>{h+='<rect class="f-base" x="-6" y="-6" width="12" height="12" transform="translate('+BP[k][0]+','+BP[k][1]+') rotate(45)"/>';});
  return h;
}
function fieldSVG(S){
  let h='<svg id="field" class="field'+(ui.mode==='place'?' placing':'')+'" viewBox="0 0 300 286" role="img" aria-label="'+ut('field.label')+'">'+fieldBase();
  for(let p=1;p<=9;p++)h+='<g class="tok fld" data-f="'+p+'" transform="translate('+FP[p][0]+','+FP[p][1]+')"><circle r="13"/><text dy="4.5">'+POS[p]+'</text></g>';
  if(!S.ended){
    h+='<g class="tok bat" transform="translate(124,252)"><circle r="12"/><text dy="4.5">'+(S.cur.i+1)+'</text></g>';
    [1,2,3].forEach(k=>{const rn=S.bases[k];if(!rn)return;
      h+='<g class="tok run" data-rn="'+k+'" transform="translate('+BP[k][0]+','+BP[k][1]+')"><circle class="hit" r="24"/><circle r="12"/><text dy="4.5">'+(rn.i+1)+'</text></g>';});
  }
  return h+'</svg>';
}
function lamps(cls,on,total){let h='';for(let i=0;i<total;i++)h+='<i class="lamp '+cls+(i<on?' on':'')+'"></i>';return h;}
const PK={B:ut('pitch.B'),C:ut('pitch.C'),S:ut('pitch.S'),F:ut('pitch.F')};
function fixBtn(g){if(ui.ins!=null)return '';const n=(g.ev||[]).length,e=n?g.ev[n-1]:null;
  return e&&(e.t==='bip'||e.t==='run'||e.t==='pa')?'<button class="fixlast" data-act="edit" data-ei="'+(n-1)+'">'+ut('rec.fix')+'</button>':'';}
function lastText(g,S){
  const n=(g.ev||[]).length;if(!n)return quickMode(g)?ut('last.startPa'):ut('last.startPitch');
  const l=S.log[S.log.length-1];
  if(l&&l.ei===n-1)return ut('last.prefix')+(l.who?(l.k==='pa'?ut('last.paWho',{n:l.i+1,who:shortName(l.who)}):l.who)+' ':'')+l.text+(l.sub?ut('last.subSep')+l.sub:'')+(l.runs?ut('last.runs',{n:l.runs}):'');
  const e=g.ev[n-1];return ut('last.prefix')+(e.t==='p'?PK[e.k]:ut('last.record'))+ut('last.count',{b:S.b,s:S.s});
}
function scoreTab(g,S){
  const bt=S.half,pl=S.lu[bt][S.cur.i];
  let h=(ui.ins!=null?'<div class="insbar"><span><b>'+ut('rec.insTitle')+'</b>'+ut('rec.insFrom',{inning:ET.inning(S.inn,bt),n:S.cur.i+1,who:esc(S.cur.n),count:ui.insN||0})+'</span><button class="btn primary" data-act="ins-done">'+ut('rec.insDone')+'</button></div>':'')+
    '<div class="fwrap">'+fieldSVG(S)+'</div><div class="dock">';
  const Q=quickMode(g),midCount=S.b+S.s>0;
  h+='<section class="status"><div class="inn">'+(S.ended?ET.ended:ET.inning(S.inn,bt))+'</div>'+
    '<div class="bso" aria-label="'+(Q&&!midCount?'':ut('rec.bsoLabel',{b:S.b,s:S.s}))+ut('rec.outsLabel',{o:S.outs})+'">'+(Q&&!midCount?'':'<span class="g"><b>B</b>'+lamps('b',S.b,3)+'</span><span class="g"><b>S</b>'+lamps('s',S.s,2)+'</span>')+'<span class="g"><b>O</b>'+lamps('o',S.outs,2)+'</span></div>';
  // 投球数の上限：近づいたら残りの球数、超えたら超えた球数を出す（その試合の、いまのピッチャーの球数）
  const lim=+g.plim||0,rest=lim-S.np;
  const pw=Q||!lim?'':rest<=0?'<span class="plw over" role="status">'+(rest<0?ut('rec.limitOver',{lim,over:ut('rec.limitOverBy',{n:-rest})}):ut('rec.limitReached',{lim}))+'</span>':rest<=10?'<span class="plw near" role="status">'+ut('rec.limitNear',{n:rest})+'</span>':'';
  const npb=Q?'':'<button class="npbtn" data-act="plim" aria-label="'+ut('rec.pitchesLabel',{n:S.np})+'"><b>'+S.np+'</b>'+ut('rec.pitchesUnit')+'<small class="ni">'+ut('rec.pitchesInning',{n:S.npInn,lim:lim&&rest>10?ut('rec.pitchesLimit',{lim}):''})+'</small>'+pw+(lim?'':'<span class="plset">'+ut('rec.limitSet')+'</span>')+'</button>';
  if(!S.ended)h+='<div class="duel"><div><small>'+ut('rec.batter')+'</small>'+ut('rec.batterNow',{n:S.cur.i+1,who:esc(pl.n||ET.unknownShort)})+(POS[pl.p]?ut('rec.batterPos',{pos:POS[pl.p]}):'')+'</div><div><small>'+ut('rec.pitcher')+'</small>'+esc(S.pitcher)+' '+npb+'</div></div>';
  h+='</section>';
  const shareBtn=ui.local?'<button class="btn" data-act="share">'+ut('rec.share')+'</button>':'';
  if(S.ended){h+='<div class="row">'+(ui.canWrite?'<button class="btn" data-act="undo">'+ut('rec.undoEnd')+'</button>':'')+shareBtn+'</div></div>';return h;}
  if(g.tbd&&ui.canWrite&&!(g.ev||[]).length){
    h+='<div class="place"><p><b>'+ut('rec.sideTitle')+'</b><br>'+ut('rec.sideBody',{inn:regInn(g),how:quickMode(g)?ut('rec.modePa'):ut('rec.modePitch')})+'<button class="inl" data-act="gset">'+ut('rec.change')+'</button>'+ut('rec.sideBodyEnd')+'</p><div class="row"><button class="btn" data-act="side-set" data-v="0">'+ut('rec.sideAway',{team:esc(S.teams[0])})+'</button><button class="btn" data-act="side-set" data-v="1">'+ut('rec.sideHome',{team:esc(S.teams[0])})+'</button></div></div></div>';
    return h;
  }
  if(!ui.canWrite)return h+'</div>';
  if(ui.mode==='place'){
    const fb=p=>'<button data-act="place-f" data-f="'+p+'">'+POS[p]+'</button>';
    h+='<div class="place"><p><b>'+esc(pendLabel(ui.pend))+'</b>'+ut('rec.placeHint')+'</p>'+
      '<div class="fgrid" aria-label="'+ut('rec.placeGrid')+'"><div>'+fb(7)+fb(8)+fb(9)+'</div><div>'+fb(5)+fb(6)+fb(4)+fb(3)+'</div><div>'+fb(1)+fb(2)+'</div></div>'+
      '<div class="row"><button class="btn" data-act="place-cancel">'+ut('rec.placeCancel')+'</button><button class="btn" data-act="place-skip">'+ut('rec.placeSkip')+'</button></div></div></div>';
    return h;
  }
  const hasRun=[1,2,3].some(k=>S.bases[k]),n=(g.ev||[]).length;
  if(Q&&!midCount){
    const rb=(code,label,cls,span)=>{let dis=false;
      if((code==='DP'||code==='SAC'||code==='FC')&&!hasRun)dis=true;if((code==='DP'||code==='SAC')&&S.outs>=2)dis=true;if(code==='SF'&&(!S.bases[3]||S.outs>=2))dis=true;
      return '<button class="btn qb '+(cls||'')+(span?' span2':'')+'" data-act="qres" data-res="'+code+'"'+(dis?' disabled':'')+'>'+label+'</button>';};
    h+='<div class="lastrow"><p class="last" role="status">'+esc(lastText(g,S))+'</p>'+fixBtn(g)+'<button class="savest" data-act="save-retry"></button></div><div class="pad qpad">'+
      '<button class="btn sm" data-act="undo"'+((ui.ins!=null?ui.insN:n)?'':' disabled')+'>'+ut('rec.undo')+'</button><button class="btn sm" data-act="runner"'+(hasRun?'':' disabled')+'>'+ut('rec.runner')+'</button>'+
      '<button class="btn sm" data-act="subs">'+ut('rec.subs')+'</button><button class="btn sm" data-act="more">'+ut('rec.more')+'</button>'+
      // 回数の少ない結果は上の小さい段、よく使う結果ほど下の大きい段（親指に近い）
      rb('2B',ut('rec.q2B'),'hitb rare')+rb('3B',ut('rec.q3B'),'hitb rare')+rb('HR',ut('rec.qHR'),'hitb rare')+rb('FC',ut('rec.qFC'),'onb rare')+
      rb('SAC',ut('rec.qSAC'),'rare')+rb('SF',ut('rec.qSF'),'rare')+rb('DP',ut('rec.qDP'),'rare')+'<button class="btn qb rare" data-act="kd"'+(kdOk(S)?'':' disabled')+'>'+ut('rec.qKD')+'</button>'+
      rb('BB',ut('rec.qBB'),'onb')+rb('HBP',ut('rec.qHBP'),'onb')+rb('E',ut('rec.qE'),'onb')+rb('LO',ut('rec.qLO'))+
      rb('1B',ut('rec.q1B'),'hitb big')+rb('GO',ut('rec.qGO'),'big')+rb('FO',ut('rec.qFO'),'big')+rb('K',ut('rec.qK'),'big')+'</div></div>';
    return h;
  }
  h+='<div class="lastrow"><p class="last" role="status">'+esc(lastText(g,S))+'</p>'+fixBtn(g)+'<button class="savest" data-act="save-retry"></button></div><div class="pad">'+
    '<button class="btn sm" data-act="undo"'+((ui.ins!=null?ui.insN:n)?'':' disabled')+'>'+ut('rec.undo')+'</button><button class="btn sm" data-act="runner"'+(hasRun?'':' disabled')+'>'+ut('rec.runner')+'</button>'+
    '<button class="btn sm" data-act="subs">'+ut('rec.subs')+'</button><button class="btn sm" data-act="more">'+ut('rec.more')+'</button>'+
    '<button class="btn hbpb" data-act="hbp">'+ut('rec.hbp')+'</button>'+(S.s===2?'<button class="btn hbpb" data-act="kd"'+(kdOk(S)?'':' disabled')+'>'+ut('rec.kd')+'</button><button class="btn bip span2" data-act="bip">'+ut('rec.hit')+'</button>':'<button class="btn bip span3" data-act="bip">'+ut('rec.hitInPlay')+'</button>')+
    '<button class="btn pb k-b" data-act="pitch" data-k="B"><b>'+ut('rec.ball')+'</b></button>'+
    '<button class="btn pb k-s" data-act="pitch" data-k="C"><small>'+ut('rec.looking')+'</small><b>'+ut('rec.strike')+'</b></button>'+
    '<button class="btn pb k-s" data-act="pitch" data-k="S"><small>'+ut('rec.swinging')+'</small><b>'+ut('rec.strike')+'</b></button>'+
    '<button class="btn pb k-s" data-act="pitch" data-k="F"><b>'+ut('rec.foul')+'</b></button></div></div>';
  return h;
}
// 振り逃げができるのは、一塁が空いているか2アウトのとき
function kdOk(S){return !S.bases[1]||S.outs===2;}
// 訂正の画面で、振り逃げが選べない・成り立たないときの説明（P＝その記録の直前の場面）
function kdEditBad(d){return !!d&&d.e.t==='pa'&&d.e.k==='KD'&&!kdOk(d.pre);}
// 犠打は0・1アウトでランナーがいるときだけ（規則9.08(a)）。先のランナーがアウトでバッターが出塁したら犠打ではなく野選（9.08(c)）。全員セーフの犠打（9.08(b)）は残す
function sacOk(P){return P.outs<2&&[1,2,3].some(k=>P.bases[k]);}
// 犠打として残せるのは、ランナーがだれもアウトにならず、1人以上進んだ形（バッターアウト、または全員セーフ）だけ
function sacEditWhy(d){if(!d||d.e.t!=='bip'||d.e.res!=='SAC')return '';const P=d.pre,e=d.e;if(!sacOk(P))return 'edit.sacBad';
  const on=[1,2,3].filter(k=>P.bases[k]),to=k=>e.r&&e.r[k]!=null?e.r[k]:k;
  if(on.some(k=>to(k)===0))return (e.b|0)>=1?'edit.sacLead':'edit.sacDP';
  return on.some(k=>to(k)>k)?'':'edit.sacNone';}
// 犠牲フライは0・1アウトで三塁にランナーがいるときだけ。バッターがアウトで、三塁ランナーが生還した形だけを残す（規則9.08(d)）
function sfOk(P){return P.outs<2&&!!P.bases[3];}
function sfEditWhy(d){if(!d||d.e.t!=='bip'||d.e.res!=='SF')return '';if(!sfOk(d.pre))return 'edit.sfBad';
  return (d.e.b|0)===0&&d.e.r&&d.e.r[3]===4?'':'edit.sfShape';}
function bipEditWhy(d){return sacEditWhy(d)||sfEditWhy(d);}
function kdEditNote(P,e){if(kdOk(P))return '';
  const why=ut('kd.why',{outs:P.outs});
  return e.t==='pa'&&e.k==='KD'?'<p class="warn">'+ut('kd.bad',{why})+'</p>':'<p class="sum">'+why+'</p>';}
function quickMode(g){return !!g&&g.mode==='pa';}
const SEQ={B:['b',ut('seq.B')],C:['s',ut('seq.C')],S:['s',ut('seq.S')],F:['s',ut('seq.F')],X:['x',ut('seq.X')],D:['d',ut('seq.D')]};
function seqHTML(q){if(q.length===1&&q[0]==='X')return '<i class="pt x">'+ut('seq.first')+'</i>';return q.map(c=>SEQ[c]?'<i class="pt '+SEQ[c][0]+'">'+SEQ[c][1]+'</i>':'').join('');}
function logTab(g,S){
  if(!S.log.length)return '<p class="empty">'+ut('log.empty')+'</p>';
  const ed=ui.canWrite;
  let h=ed?'<p class="hint">'+ut('log.hint')+'</p>':'';
  if(ed&&ui.editBackup&&ui.editBackup.gid===ui.gid)h+='<button class="btn wide" data-act="ed-undo">'+ut('log.undoEdit')+'</button>';
  h+='<ul class="log">';let key='';
  for(let i=S.log.length-1;i>=0;i--){
    const e=S.log[i],k=e.inn+'-'+e.half;
    if(k!==key&&e.k!=='end'){key=k;h+='<li class="half">'+ut('log.half',{inning:ET.inning(e.inn,e.half),team:esc(S.teams[e.half])})+'</li>';}
    const can=ed&&e.k!=='end';
    const o=cls=>can?'<li><button class="'+cls+'" data-act="edit" data-ei="'+e.ei+'">':'<li class="'+cls+'">',c=can?'</button></li>':'</li>';
    const plus=e.runs?'<span class="plus">'+ut('log.runs',{n:e.runs,who:esc(e.sc)})+'</span>':'<span></span>';
    if(e.k==='pa')h+=o('pa'+(e.hit?' hit':''))+'<span><span class="who">'+ut('log.who',{n:e.i+1,who:esc(shortName(e.who))})+'</span>　<span class="what">'+esc(e.text)+'</span>'+(e.rbi?ut('log.rbi',{n:e.rbi}):'')+(e.sub?'<span class="mv">'+esc(e.sub)+'</span>':'')+'</span>'+plus+
      '<span class="seq">'+seqHTML(e.seq)+'</span>'+c;
    else if(e.k==='run')h+=o('ev')+'<span>'+ut('log.runWho',{who:esc(e.who),text:esc(e.text)})+'</span>'+plus+c;
    else h+=o('ev')+'<span>'+esc(e.text)+'</span><span></span>'+c;
  }
  return h+'</ul>';
}
function seg(act,sel,S){
  const g=games[ui.gid];return '<div class="seg">'+[0,1].map(t=>'<button data-act="'+act+'" data-t="'+t+'" aria-pressed="'+(sel===t)+'">'+esc(S.teams[t])+'<small>'+sideName(g,t)+'</small></button>').join('')+'</div>';
}
/* ---------- result view (same look as the scorebook-reader app) ---------- */
const fr=v=>isFinite(v)?(v<1?v.toFixed(3).replace(/^0/,''):v.toFixed(3)):'-';
function statCells(s){
  const bb=s.bb+s.hbp,avg=s.ab?s.h/s.ab:NaN,den=s.ab+bb+s.sf,obp=den?(s.h+bb)/den:NaN,slg=s.ab?s.tb/s.ab:NaN;
  const ops=(isFinite(obp)||isFinite(slg))?(isFinite(obp)?obp:0)+(isFinite(slg)?slg:0):NaN;
  return [s.ab,s.h,s.rbi,s.k,bb,s.r,fr(avg),fr(ops)];
}
const STL=ET.statHead;
const PCLS={hit:'hit',walk:'bb',hbp:'bb',sac:'bb'};
const nmCls=p=>p===1?'pp':p===2?'pc':(p>=3&&p<=6)?'pi':(p>=7&&p<=9)?'po':'pn';
function resultModel(g,S){
  const lastInn=Math.max(S.line[0].length,S.line[1].length,1),reg=regInn(g),N=S.ended?lastInn:Math.max(reg,lastInn);
  const cell=(t,i)=>lineCell(S,t,i);
  let ml=2;
  const teams=[0,1].map(t=>{
    const rows=[...S.bst[t].values()].sort((a,b)=>a.i-b.i||a.seq-b.seq);let last=-1;
    const tot={};rows.forEach(r=>{Object.keys(r).forEach(k=>{if(typeof r[k]==='number'&&k!=='i'&&k!=='pos'&&k!=='seq')tot[k]=(tot[k]||0)+r[k];});ml=Math.max(ml,[...shortName(r.n)].length);});
    const posStr=r=>{const a=S.ph[t][r.i+'|'+r.n];if(!a||!a.length)return POS[r.pos]||'';return a.map(v=>v>0?POS[v]:v<0?ET.posPR:ET.posPH).join(ET.posSep);};
    const firstField=r=>{const a=S.ph[t][r.i+'|'+r.n];return (a&&a.find(v=>v))||r.pos;};
    const out=rows.map(r=>{const o={order:r.i+1,sub:r.i===last,pos:posStr(r),cls:nmCls(firstField(r)),name:shortName(r.n),pas:r.pas,stat:statCells(r),hot:r.h>=3,raw:r};last=r.i;return o;});
    const mx=Array.from({length:N},(_,i)=>Math.max(1,...rows.map(r=>r.pas.filter(x=>x.inn===i+1).length)));
    const d=S.dec,pit=[...S.pst[t].values()].map(r=>{let m='';
      if(d){if(t===S.win&&d.W===r.n)m='W';else if(t!==S.win&&d.L===r.n)m='L';else if(t===S.win&&d.S===r.n)m='S';else if(d.H.indexOf(t+'|'+r.n)>=0)m='H';}
      const ip=Math.floor(r.outs/3)+(r.outs%3?' '+(r.outs%3)+'/3':'');
      return [(m?ut('stat.pitMark',{m:ET.mark[m]}):'')+r.n,tf(ET.innNo,{n:r.i0+(r.i1>r.i0?'-'+r.i1:'')}),ip,S.hasPitch?r.np:'-',r.bf,r.h,r.k,r.bb+r.hbp,r.r,r.er,r.outs?(r.er*reg*3/r.outs).toFixed(2):'-',r.outs?(r.k*reg*3/r.outs).toFixed(2):'-'];});
    const pcs=[...S.pst[t].values()],pc={inn:[],cum:[]};
    for(let i=1;i<=N;i++){const L=pcs.filter(r=>r.byInn[i]);
      if(!L.length){pc.inn.push('');pc.cum.push('');continue;}
      const cum=r=>Object.keys(r.byInn).filter(k=>+k<=i).reduce((a,k)=>a+r.byInn[k],0),tot=L.reduce((a,r)=>a+r.byInn[i],0);
      pc.inn.push(L.length>1?ut('stat.pcSplit',{tot,list:L.map(r=>r.byInn[i]).join('+')}):String(tot));pc.cum.push(L.map(cum).join('→'));}
    const plays=S.log.filter(e=>e.half===t&&e.runs>0&&(e.k==='pa'||e.k==='run')).map(e=>ut('stat.play',{inning:ET.inning(e.inn,t),who:e.who,text:e.text,runs:e.runs,sc:e.sc}));
    return {label:t?ET.home:ET.away,name:S.teams[t],pc:S.hasPitch?pc:null,rows:out,tot:tot.pa!=null?statCells(tot):null,totRaw:tot,mx,pit,plays};
  });
  const state=S.ended?endLabel(S):((g.ev||[]).length?ut('stat.state',{inning:ET.inning(S.inn,S.half)}):ut('stat.notStarted'));
  return {N,reg,cell,teams,pnote:tf(ET.rateNote,{reg})+PNOTE,lw:Math.max(92,14+20+6+4+8+ml*11+8)+posExtra(teams),title:ut('stat.title',{away:S.teams[0],home:S.teams[1]}),meta:[fmtDate(g.date),gameMemo(g),state].filter(Boolean).join(ut('stat.metaSep')),
    rs:S.teams[0]+' '+S.R[0]+' - '+S.R[1]+' '+S.teams[1],dec:decList(S).map(x=>x[0]+' '+x[1]).join(ut('stat.decSep')),S};
}
const PCN=ET.pitchCountNote;
const PTH=ET.pitchHead;
const LEGEND=ET.legend;
const PNOTE=ET.erNote;
function posExtra(teams){const n=Math.max(1,...teams.flatMap(T=>T.rows.map(r=>[...r.pos].length)));return Math.max(0,(n-1)*9);}
function pwHTML(M,T){
  const N=M.N,lw=' style="width:'+M.lw+'px"',wd=i=>' style="width:'+44*T.mx[i]+'px"';
  let h='<div class="pw"><div class="pwrow pwh"><div class="pwl"'+lw+'></div>'+Array.from({length:N},(_,i)=>'<div class="pwc ih b'+(i%2)+'"'+wd(i)+'><span class="ia">'+(i+1)+'</span></div>').join('')+STL.map(l=>'<div class="pws">'+l+'</div>').join('')+'</div>';
  T.rows.forEach(r=>{
    h+='<div class="pwrow"><div class="pwl'+(r.sub?' sub':'')+'"'+lw+'><span class="od">'+(r.sub?'':r.order)+'</span><span class="ps">'+esc(r.pos)+'</span><span class="nm '+r.cls+'">'+esc(r.name)+'</span></div>';
    for(let i=1;i<=N;i++)h+='<div class="pwc b'+((i-1)%2)+'"'+wd(i-1)+'>'+r.pas.filter(x=>x.inn===i).map(x=>'<div class="rp '+(PCLS[x.type]||'out')+(x.hr?' hr':'')+'">'+esc(x.lbl)+(x.run?'<span class="rn">●</span>':'')+(x.rbi>0?'<span class="rb">'+x.rbi+'</span>':'')+'</div>').join('')+'</div>';
    h+=r.stat.map((v,i)=>'<div class="pws'+(r.hot&&i===1?' hot':'')+'">'+v+'</div>').join('')+'</div>';
  });
  if(T.tot)h+='<div class="pwrow pwt"><div class="pwl"'+lw+'><span class="od"></span><span class="nm">'+ut('stat.teamTotal')+'</span></div>'+Array.from({length:N},(_,i)=>'<div class="pwc b'+(i%2)+'"'+wd(i)+'></div>').join('')+T.tot.map(v=>'<div class="pws">'+v+'</div>').join('')+'</div>';
  return h+'</div>';
}
function fitAll(){document.querySelectorAll('.pwfit').forEach(f=>{const p=f.firstElementChild;if(!p)return;
  p.style.transform='';f.style.height='';f.style.overflowX='hidden';
  const av=f.clientWidth,w=p.scrollWidth,k=w>av?Math.max(.5,av/w):1;
  if(k<1)p.style.transform='scale('+k+')';
  f.style.height=Math.ceil(p.offsetHeight*k)+'px';
  if(w*k>av+1)f.style.overflowX='auto';});}
window.addEventListener('resize',fitAll);
const f3=(n,d)=>d?(n/d).toFixed(3).replace(/^0\./,'.'):'-';
// NPB's column order (打席・二塁打・三塁打・本塁打・塁打・盗塁・盗塁刺・犠打・犠飛・四球・死球・併殺打・長打率・出塁率),
// leaving out what the chart above already shows (打数・得点・ヒット・打点・三振・打率). 盗塁成功率・得点圏打率 are TapScore extras.
const XTH=ET.extraHead;
function extraRow(label,r,cls){
  const od=r.ab+r.bb+r.hbp+r.sf,try2=r.sb+r.cs;
  return '<tr class="'+(cls||'')+'"><td class="l">'+label+'</td>'+[r.pa,r.d2,r.d3,r.hr,r.tb,r.sb,r.cs,r.sh,r.sf,r.bb,r.hbp,r.gdp||0,f3(r.tb,r.ab),f3(r.h+r.bb+r.hbp,od),try2?Math.round(100*r.sb/try2)+'%':'-',f3(r.rh,r.rab)].map(v=>'<td>'+v+'</td>').join('')+'</tr>';
}
function teamBody(S,M,t,saved){
  const T=M.teams[t];let h='<h2>'+ut('stat.batting')+'</h2>',x='';
  if(!T.rows.length)h+='<p class="empty">'+ut('stat.noPa')+'</p>';
  else{
    h+='<div class="card tb"><div class="pwfit">'+pwHTML(M,T)+'</div><p class="mu">'+LEGEND+'</p></div>';
    // 1試合では意味の薄い指標と、精度の低い打球方向は「詳しい成績」に畳む（保存したHTMLでは開いたまま）
    let h0=h;h='';
    h+='<h2>'+ut('stat.extra')+'</h2><div class="card tb"><div class="sc"><table class="pt"><tr>'+XTH.map(x=>'<th>'+x+'</th>').join('')+'</tr>';
    T.rows.forEach(r=>{h+=extraRow(r.order+' '+esc(r.name),r.raw);});
    h+=extraRow(ut('stat.teamTotal'),T.totRaw,'total')+'</table></div><p class="mu">'+ut('stat.extraNote')+'</p></div>';
    x=h;h=h0;
  }
  if(T.plays.length)h+='<h2>'+ut('stat.plays')+'</h2><div class="card"><ul>'+T.plays.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div>';
  h+='<h2>'+ut('stat.pitching')+'</h2>';
  if(!T.pit.length)h+='<p class="empty">'+ut('stat.noPitch')+'</p>';
  else h+='<div class="card tb"><div class="sc"><table class="pt"><tr>'+PTH.map(x=>'<th>'+x+'</th>').join('')+'</tr>'+T.pit.map(r=>'<tr>'+r.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</table></div><p class="mu">'+esc(M.pnote)+ut('stat.markNote')+'</p>'+(!T.pc?'</div>':
    '<p class="mu" style="margin:10px 0 4px">'+ut('stat.byInn')+'</p><div class="sc"><table class="pt"><tr><th></th>'+T.pc.inn.map((_,i)=>'<th>'+tf(ET.innNo,{n:i+1})+'</th>').join('')+'</tr><tr><td class="l">'+ut('stat.innCount')+'</td>'+T.pc.inn.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr><tr><td class="l">'+ut('stat.cum')+'</td>'+T.pc.cum.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr></table></div><p class="mu">'+PCN+'</p></div>');
  if(T.rows.length){
    x+='<h2>'+ut('stat.spray')+'</h2><svg class="field" viewBox="0 0 300 286" role="img" aria-label="'+ut('stat.sprayLabel')+'">'+fieldBase();
    S.spray[t].forEach(q=>{x+='<circle class="dot '+(q.hit?'hit':'out')+'" cx="'+(+q.x||0)+'" cy="'+(+q.y||0)+'" r="6"/>';});
    x+='</svg><p class="hint">'+ut('stat.sprayNote')+'</p>';
  }
  if(x)h+=saved?x:'<details class="more"><summary>'+ut('stat.more')+'</summary>'+x+'</details>';
  return h;
}
function decHTML(S,edit){const dl=decList(S);
  const note=(S.decNote&&S.decNote.length?'<p class="hint">'+S.decNote.map(esc).join('<br>')+'</p>':'')+(S.decManual?'<p class="hint">'+ut('stat.decManual')+'</p>':'');
  const btn=edit&&S.ended?'<button class="link" data-act="dec">'+ut('stat.decEdit')+'</button>':'';
  return (dl.length?'<div class="status"><div class="duel" style="border:0;padding:0">'+dl.map(x=>'<div><span class="mark">'+x[0]+'</span>'+esc(x[1])+'</div>').join('')+'</div></div>':'')+note+btn;}
function statsTab(g,S){
  const M=resultModel(g,S),t=ui.statTeam;
  const bk=S.ended&&ui.local&&!g.sample&&(g.upd||0)>lastBackup()?'<div class="bknote warn"><b>'+ut('stat.thanksTitle')+'</b>'+ut('stat.thanksBody')+'<button class="btn primary" data-act="backup">'+ut('backup.make')+'</button></div>':'';
  const ai=gameConsultHTML(ui.gid);
  return bk+reviewHTML(g,S)+'<button class="btn wide imgbtn" data-act="img">'+ut('stat.img')+'<small>'+ut('stat.imgSub')+'</small></button>'+(S.ended?ai:'')+
    decHTML(S,ui.canWrite)+seg('stat-team',t,S)+'<div class="rv">'+teamBody(S,M,t,false)+'</div>'+(S.ended?'':ai)+
    '';
}
// A saved result page: the same look as the stats tab, both teams on one page, and the game data inside so it can be read back.
function resultDocHTML(id,g){
  const S=replay(g),M=resultModel(g,S),title=ut('stat.title',{away:S.teams[0],home:S.teams[1]});
  // 画面に読みこんだスタイル（shared/tokens.v1.css・app.css・ページの中の <style>）を、書き出すファイルに埋めこむ。
  // 同じドメインのスタイルは通信なしで読める。読めないもの（ほかのドメイン）は飛ばす
  const css=[...document.styleSheets].map(sh=>{try{return [...sh.cssRules].map(r=>r.cssText).join('\n');}catch(e){return '';}}).join('\n')+'\n#main.saved{max-width:760px}@media print{.board,.card{break-inside:avoid}}';
  const data=JSON.stringify({app:'TapScore',v:1,id,g}).replace(/</g,'\\u003c');
  let body='<main id="main" class="saved"><header class="mast"><h1>'+esc(title)+'</h1><p>'+esc(M.meta)+'</p></header>'+boardHTML(g,S)+decHTML(S);
  [0,1].forEach(t=>{body+='<h2 class="teamhead">'+(t?ET.home:ET.away)+'　'+esc(S.teams[t])+'</h2><div class="rv">'+teamBody(S,M,t,true)+'</div>';});
  body+='<p class="foot">'+ut('doc.foot')+'</p></main>';
  const js='const fitAll='+fitAll.toString()+';addEventListener("load",fitAll);addEventListener("resize",fitAll);';
  return '<!DOCTYPE html>\n<html lang="'+UI_LANG+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="generator" content="TapScore">'+
    '<title>'+esc(ut('doc.titleDate',{title,date:fmtDate(g.date)}))+'</title>'+
    '<style>'+css+'</style><script type="application/json" id="tapscore-game">'+data+'</'+'script></head><body>'+body+'<scr'+'ipt>'+js+'</'+'script></body></html>';
}
// claude.ai のアーティファクトでは、ページから直接ダウンロードできないので downloads を使う。GitHub Pages などでは従来どおり。
async function saveFile(blob,name){
  try{const dl=window.claude&&window.claude.use?await window.claude.use('downloads'):null;
    if(dl){try{await dl.save({filename:name,data:blob});return true;}catch(e){if(e&&e.code==='declined')return null;return false;}}}catch(e){}
  try{const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);return true;}
  catch(e){return false;}
}
function saveToast(r,ok,ng){if(r===null)return;toast(r?ok:ng);}
function decList(S){
  if(!S.dec)return [];
  return [[ET.mark.W,S.dec.W],[ET.mark.L,S.dec.L],[ET.mark.S,S.dec.S]].filter(x=>x[1]).concat(S.dec.H.map(k=>[ET.mark.H,k.slice(k.indexOf('|')+1)]));
}
/* The image is drawn on a canvas (not captured from the DOM) so it also works in mobile Safari. */
function drawResult(x,M,dryAll){
  const W=540,IW=W-44,X0=22,S=M.S;let dry=dryAll,y=10;
  const C={bg:'#f6f5f0',sf:'#fff',tx:'#1f2a22',mu:'#6b756e',ac2:'#e8f3ec',bd:'#d9d8d0',b:['#cdd9f1','#d6ebd0']};
  const F='"Hiragino Sans","Noto Sans JP","Zen Kaku Gothic New",system-ui,sans-serif';
  const font=(s,w)=>{x.font=(w||400)+' '+s+'px '+F;};
  const txt=(str,px,py,o)=>{o=o||{};font(o.s||12,o.w);x.textAlign=o.a||'left';x.textBaseline='middle';str=String(str);
    if(o.max){while(str.length>1&&x.measureText(str).width>o.max)str=str.slice(0,-2)+'…';}
    if(!dry){x.fillStyle=o.c||C.tx;x.fillText(str,px,py);}return x.measureText(str).width;};
  const rr=(px,py,w,h,r)=>{x.beginPath();x.moveTo(px+r,py);x.arcTo(px+w,py,px+w,py+h,r);x.arcTo(px+w,py+h,px,py+h,r);x.arcTo(px,py+h,px,py,r);x.arcTo(px,py,px+w,py,r);x.closePath();};
  const grad=(py,h,a,b)=>{const gr=x.createLinearGradient(0,py,0,py+h);gr.addColorStop(0,a);gr.addColorStop(1,b);return gr;};
  const wrap=(str,max,s,w)=>{font(s,w);const out=[];let line='';for(const ch of String(str)){if(x.measureText(line+ch).width>max&&line){out.push(line);line=ch;}else line+=ch;}if(line)out.push(line);return out;};
  const para=(str,o)=>{o=o||{};const s=o.s||12.5,lh=s*1.55;wrap(str,IW-(o.ind||0),s,o.w).forEach(l=>{txt(l,X0+(o.ind||0),y+lh/2,{s,w:o.w,c:o.c||C.mu});y+=lh;});};
  const h2=(str,sub)=>{if(sub)y+=8;wrap(str,IW,16,700).forEach(l=>{txt(l,X0,y+12,{s:16,w:700});y+=24;});y+=4;};
  const table=(head,rows,widths,fs)=>{const sum=widths.reduce((a,b)=>a+b,0),k=IW/sum,ws=widths.map(w=>w*k),rh=fs>11?26:22;
    [head].concat(rows).forEach((r,ri)=>{let px=X0;r.forEach((v,ci)=>{
      if(!dry){x.fillStyle=ri===0?C.ac2:C.sf;x.fillRect(px,y,ws[ci],rh);x.strokeStyle=C.bd;x.lineWidth=1;x.strokeRect(px+.5,y+.5,ws[ci],rh);}
      const left=ci===0&&ri>0;txt(v,left?px+5:px+ws[ci]/2,y+rh/2+.5,{s:fs,w:(ri===0||r.bold&&ci>=r.bold)?700:400,a:left?'left':'center',max:ws[ci]-6});px+=ws[ci];});y+=rh;});y+=6;};
  const card=fn=>{const y0=y,was=dry;dry=true;y=y0+12;fn();const h=y-y0+10;dry=was;
    if(!dry){x.fillStyle=C.sf;rr(10,y0,W-20,h,12);x.fill();x.strokeStyle=C.bd;x.lineWidth=1;x.stroke();}
    y=y0+12;fn();y=y0+h+10;};
  const NMG={pp:['#ffb3cf','#e5578c'],pc:['#a6e3fa','#3aa6d8'],pi:['#ffe98a','#f0b429'],po:['#9be39b','#3fae4d'],pn:['#c3cccc','#8a9898'],tot:['#8fa0a0','#5c6b6b']};
  const PG={hit:['#ff9a7a','#e0483e'],bb:['#8fdc8a','#3fa84a'],out:['#7cc8f5','#2f8fd0']};
  const pw=T=>{
    const N=M.N,lw=M.lw,cw=T.mx.map(m=>44*m),nat=lw+cw.reduce((a,b)=>a+b,0)+8*32,k=Math.min(1,IW/nat),HH=20,RH=30;
    const rows=T.rows.length+(T.tot?1:0),hh=(HH+rows*RH)*k;
    if(!dry){
      x.save();x.translate(X0,y);x.scale(k,k);
      const cells=(yy,h)=>{let px=lw;cw.forEach((w,i)=>{x.fillStyle=C.b[i%2];x.fillRect(px,yy,w,h);px+=w;});return px;};
      let px=cells(0,HH);
      let cx=lw;cw.forEach((w,i)=>{const mx2=cx+w/2;x.fillStyle=grad(1,17,'#59b3f0','#2c78c8');x.beginPath();x.moveTo(mx2-12,1);x.lineTo(mx2+12,1);x.lineTo(mx2+12,12);x.lineTo(mx2,18);x.lineTo(mx2-12,12);x.closePath();x.fill();
        txt(i+1,mx2,7.5,{s:11,w:800,c:'#fff',a:'center'});cx+=w;});
      STL.forEach((l,i)=>txt(l,px+32*i+16,HH/2,{s:9,w:700,c:C.mu,a:'center'}));
      const line=yy=>{x.fillStyle=C.bd;x.fillRect(0,yy-1,nat,1);};line(HH);
      const bw=r=>r.pos?Math.max(22,[...r.pos].length*9+6):22;
      const plate=(r,yy,g2,ind)=>{const nx=ind+14+3+(r.pos!==undefined?bw(r)+3:0),nw=lw-4-nx;
        x.fillStyle=grad(yy+5,20,g2[0],g2[1]);rr(nx,yy+5,nw,20,7);x.fill();x.strokeStyle='#fff';x.lineWidth=1.5;x.stroke();
        txt(r.name,nx+nw/2,yy+15.5,{s:11,w:800,c:g2===NMG.pi?'#4a3a00':'#fff',a:'center',max:nw-6});};
      T.rows.forEach((r,ri)=>{const yy=HH+ri*RH,ind=r.sub?8:0;
        const ex=cells(yy,RH);
        if(!r.sub)txt(r.order,ind+7,yy+RH/2,{s:15,w:800,c:'#2a6fb8',a:'center'});
        if(r.pos){const w=bw(r);x.fillStyle='#b3202a';rr(ind+17,yy+8,w,14,5);x.fill();txt(r.pos,ind+17+w/2,yy+15.5,{s:10,w:800,c:'#fff',a:'center'});}
        plate(r,yy,NMG[r.cls]||NMG.pn,ind);
        let cx2=lw;cw.forEach((w,i)=>{r.pas.filter(p=>p.inn===i+1).forEach((p,j)=>{const bx=cx2+2+43*j,by=yy+6,g2=PG[PCLS[p.type]||'out'];
          if(p.hr){x.fillStyle='#ffd54a';rr(bx-2,by-2,44,22,10);x.fill();}
          x.fillStyle=grad(by,18,g2[0],g2[1]);rr(bx,by,40,18,8);x.fill();x.strokeStyle='#fff';x.lineWidth=1.5;x.stroke();
          txt(p.lbl,bx+20,by+9.5,{s:p.hr?12:11,w:800,c:'#fff',a:'center',max:38});
          if(p.run)txt('●',bx-1,by-1,{s:9,c:C.tx,a:'center'});
          if(p.rbi>0){x.fillStyle='#7a4fd0';rr(bx+31,by-6,14,13,4);x.fill();x.strokeStyle='#fff';x.lineWidth=1;x.stroke();txt(p.rbi,bx+38,by+1,{s:10,w:800,c:'#fff',a:'center'});}});cx2+=w;});
        r.stat.forEach((v,i)=>txt(v,ex+32*i+16,yy+RH/2,{s:11,w:(r.hot&&i===1)?800:400,c:(r.hot&&i===1)?'#e0483e':C.tx,a:'center'}));
        line(yy+RH);});
      if(T.tot){const yy=HH+T.rows.length*RH,ex=cells(yy,RH);plate({name:ut('stat.teamTotal')},yy,NMG.tot,0);
        T.tot.forEach((v,i)=>txt(v,ex+32*i+16,yy+RH/2,{s:11,a:'center'}));line(yy+RH);}
      x.restore();
    }
    y+=hh+8;};
  if(!dry){x.fillStyle=C.bg;x.fillRect(0,0,W,1e5);}
  card(()=>{h2(M.title);para(M.meta,{s:13});});
  card(()=>{h2(ut('img.board'));
    table([''].concat(Array.from({length:M.N},(_,i)=>i+1),['R','H','E']),[0,1].map(t=>{const r=[S.teams[t]].concat(Array.from({length:M.N},(_,i)=>M.cell(t,i)),[S.R[t],S.H[t],S.E[t]]);r.bold=M.N+1;return r;}),[120].concat(Array(M.N+3).fill(28)),13);
    para(M.rs,{s:15,w:700,c:C.tx});if(M.dec)para(M.dec,{s:13});});
  M.teams.forEach(T=>{card(()=>{
    h2(ut('img.batting',{label:T.label,team:T.name}));
    if(!T.rows.length)para(ut('stat.noPa'));else{pw(T);para(LEGEND);}
    if(T.plays.length){h2(ut('stat.plays'),1);T.plays.forEach(p=>{const y1=y;txt(ut('img.bullet'),X0,y1+9.5,{s:13});para(p,{s:13,c:C.tx,ind:14});});y+=2;}
    h2(ut('stat.pitching'),1);
    if(!T.pit.length)para(ut('stat.noPitch'));else{table(PTH,T.pit,[92,40,40,32,32,32,32,32,32,32,42,42],11);para(M.pnote);
      if(T.pc){y+=4;para(ut('stat.byInn'));table([''].concat(T.pc.inn.map((_,i)=>tf(ET.innNo,{n:i+1}))),[[ut('stat.innCount')].concat(T.pc.inn),[ut('stat.cum')].concat(T.pc.cum)],[92].concat(T.pc.inn.map(()=>40)),11);para(PCN);};}
  });});
  y+=10;
  return y;
}
/* 共有する画像の下に「アプリ名・URL・QRコード」の帯を付ける（FormNote の withCredit・qrMatrix と同じ作り） */
// 共有画像の帯のURLとQRコードの飛び先：その言語の入口（I18N.md 決定4）
const APP_URL='https://yatti3g-byte.github.io/TapScore/'+(LANG_ENTRY.segment||''),APP_HINT=ut('img.appHint');
/* QRコード生成（外部ライブラリなし）。バイトモード・誤り訂正L・バージョン1〜4（URL 78文字まで）。収まらない場合は null */
function qrMatrix(text){
  const data=Array.from(new TextEncoder().encode(text));
  const CAP={1:[19,7],2:[34,10],3:[55,15],4:[80,20]};
  let ver=0;
  for(const v of [1,2,3,4]){if(data.length<=CAP[v][0]-2){ver=v;break}}
  if(!ver)return null;
  const dcw=CAP[ver][0],ecn=CAP[ver][1],bits=[];
  const put=(v,n)=>{for(let i=n-1;i>=0;i--)bits.push((v>>i)&1)};
  put(4,4);put(data.length,8);data.forEach(b=>put(b,8));
  put(0,Math.min(4,dcw*8-bits.length));
  while(bits.length%8)bits.push(0);
  for(let p=0;bits.length<dcw*8;p++)put(p%2?0x11:0xEC,8);
  const cw=[];
  for(let i=0;i<bits.length;i+=8){let b=0;for(let j=0;j<8;j++)b=(b<<1)|bits[i+j];cw.push(b)}
  const exp=new Array(512),log=new Array(256);
  let xv=1;
  for(let i=0;i<255;i++){exp[i]=xv;log[xv]=i;xv<<=1;if(xv&256)xv^=0x11D}
  for(let i=255;i<512;i++)exp[i]=exp[i-255];
  const mul=(a,b)=>a&&b?exp[log[a]+log[b]]:0;
  let g=[1];
  for(let i=0;i<ecn;i++){const ng=new Array(g.length+1).fill(0);for(let j=0;j<g.length;j++){ng[j]^=g[j];ng[j+1]^=mul(g[j],exp[i])}g=ng}
  const ec=new Array(ecn).fill(0);
  for(const d of cw){const f=d^ec[0];ec.shift();ec.push(0);for(let j=0;j<ecn;j++)ec[j]^=mul(g[j+1],f)}
  const all=cw.concat(ec);
  const N=17+4*ver,M=[],F=[];
  for(let i=0;i<N;i++){M.push(new Array(N).fill(false));F.push(new Array(N).fill(false))}
  const set=(r,c,v)=>{M[r][c]=v;F[r][c]=true};
  const finder=(r,c)=>{for(let i=-1;i<=7;i++)for(let j=-1;j<=7;j++){
    const rr=r+i,cc=c+j;if(rr<0||cc<0||rr>=N||cc>=N)continue;
    set(rr,cc,(i>=0&&i<=6&&(j===0||j===6))||(j>=0&&j<=6&&(i===0||i===6))||(i>=2&&i<=4&&j>=2&&j<=4))}};
  finder(0,0);finder(0,N-7);finder(N-7,0);
  for(let i=8;i<N-8;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
  if(ver>=2){const p=4*ver+10;for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)set(p+i,p+j,Math.max(Math.abs(i),Math.abs(j))!==1)}
  for(let i=0;i<9;i++){if(i!==6){F[8][i]=true;F[i][8]=true}}
  for(let i=0;i<8;i++){F[8][N-1-i]=true;F[N-1-i][8]=true}
  set(N-8,8,true);
  const maskFn=[(r,c)=>(r+c)%2===0,(r,c)=>r%2===0,(r,c)=>c%3===0,(r,c)=>(r+c)%3===0,
    (r,c)=>(Math.floor(r/2)+Math.floor(c/3))%2===0,(r,c)=>(r*c)%2+(r*c)%3===0,
    (r,c)=>((r*c)%2+(r*c)%3)%2===0,(r,c)=>((r*c)%3+(r+c)%2)%2===0];
  const build=m=>{
    const Q=M.map(r=>r.slice());
    let inc=-1,row=N-1,bi=7,by=0;
    for(let col=N-1;col>0;col-=2){
      if(col===6)col--;
      for(;;){
        for(let c=0;c<2;c++){
          if(!F[row][col-c]){
            let d=by<all.length?((all[by]>>bi)&1)===1:false;
            if(maskFn[m](row,col-c))d=!d;
            Q[row][col-c]=d;bi--;if(bi<0){by++;bi=7}
          }
        }
        row+=inc;
        if(row<0||row>=N){row-=inc;inc=-inc;break}
      }
    }
    const d5=(1<<3)|m;let r=d5<<10;
    for(let i=14;i>=10;i--)if((r>>i)&1)r^=0x537<<(i-10);
    const fb=(((d5<<10)|r)^0x5412);
    for(let i=0;i<15;i++){
      const v=((fb>>i)&1)===1;
      if(i<6)Q[i][8]=v;else if(i<8)Q[i+1][8]=v;else Q[N-15+i][8]=v;
      if(i<8)Q[8][N-i-1]=v;else if(i<9)Q[8][15-i]=v;else Q[8][15-i-1]=v;
    }
    Q[N-8][8]=true;
    return Q;
  };
  const penalty=Q=>{
    let p=0;
    for(let t=0;t<2;t++){
      for(let a=0;a<N;a++){
        let run=1;
        for(let b=1;b<N;b++){
          const cur=t?Q[b][a]:Q[a][b],prev=t?Q[b-1][a]:Q[a][b-1];
          if(cur===prev){run++;if(run===5)p+=3;else if(run>5)p++}else run=1;
        }
      }
    }
    for(let r=0;r<N-1;r++)for(let c=0;c<N-1;c++){const v=Q[r][c];if(v===Q[r][c+1]&&v===Q[r+1][c]&&v===Q[r+1][c+1])p+=3}
    const pat=[true,false,true,true,true,false,true];
    for(let r=0;r<N;r++)for(let c=0;c<N-6;c++){
      for(let t=0;t<2;t++){
        let ok=true;
        for(let k=0;k<7&&ok;k++){const v=t?Q[c+k][r]:Q[r][c+k];if(v!==pat[k])ok=false}
        if(ok)p+=40;
      }
    }
    let dark=0;for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(Q[r][c])dark++;
    p+=Math.floor(Math.abs(dark*100/(N*N)-50)/5)*10;
    return p;
  };
  let best=null,bp=1e9;
  for(let m=0;m<8;m++){const Q=build(m),p=penalty(Q);if(p<bp){bp=p;best=Q}}
  return best;
}
function withCredit(o){
  const bh=Math.round(Math.max(200,o.width*0.2)),c=document.createElement('canvas');
  c.width=o.width;c.height=o.height+bh;
  const x=c.getContext('2d');x.drawImage(o,0,0);
  x.fillStyle='#14201c';x.fillRect(0,o.height,c.width,bh);
  const full=APP_URL,u=full.replace(/^https?:\/\//,''),pad=Math.round(bh*0.16),font='"Hiragino Sans","Noto Sans JP",system-ui,sans-serif';
  let textMax=o.width-pad*2;
  const q=(window.DTQR&&typeof window.DTQR.matrix==='function')?window.DTQR.matrix(full):qrMatrix(full); // shared/qr.v1.js が読み込めないときは今の qrMatrix（予備）
  if(q){
    const n=q.length,m=Math.max(2,Math.floor(bh*0.9/(n+6))),side=m*(n+6);
    const qx=o.width-pad-side,qy=o.height+Math.round((bh-side)/2);
    x.fillStyle='#ffffff';x.fillRect(qx,qy,side,side);
    x.fillStyle='#000000';
    for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(q[r][k])x.fillRect(qx+(k+3)*m,qy+(r+3)*m,m,m);
    textMax=qx-pad*2;
  }
  const fit=(t,size,weight)=>{x.font=weight+' '+size+'px '+font;while(x.measureText(t).width>textMax&&size>10){size--;x.font=weight+' '+size+'px '+font}return size};
  x.textBaseline='middle';x.textAlign='left';
  fit('TapScore',Math.round(bh*0.24),'bold');
  x.fillStyle='#ffffff';x.fillText('TapScore',pad,o.height+(q?bh*0.28:bh*0.36));
  fit(u,Math.round(bh*0.15),'normal');x.fillStyle='#ffd23f';x.fillText(u,pad,o.height+(q?bh*0.55:bh*0.68));
  if(q){fit(APP_HINT,Math.round(bh*0.12),'normal');x.fillStyle='#b9cbc1';x.fillText(APP_HINT,pad,o.height+bh*0.84)}
  return c;
}
async function buildImage(){
  const g=games[ui.gid],S=replay(g),M=resultModel(g,S),K=2;
  const m=document.createElement('canvas').getContext('2d');const H=Math.ceil(drawResult(m,M,true));
  const c0=document.createElement('canvas');c0.width=540*K;c0.height=H*K;const x=c0.getContext('2d');x.scale(K,K);drawResult(x,M,false);
  const c=withCredit(c0);   // 画像の下に「アプリ名・URL・QRコード」の帯（文字のURLは付けないので、LINEにリンクのプレビューは出ない）
  const blob=await new Promise(r=>c.toBlob(r,'image/png'));
  if(!blob)throw new Error('toBlob');
  if(ui.img&&ui.img.url)try{URL.revokeObjectURL(ui.img.url);}catch(e){}
  const name='tapscore-'+(g.date||today())+'.png';let file=null;try{file=new File([blob],name,{type:'image/png'});}catch(e){}
  ui.img={url:URL.createObjectURL(blob),name,file,w:c.width,h:c.height};
}
// 同じチーム（名簿が同じ、または同じチーム名）の、いちばん新しい試合のスタメン
// 打順で名簿と違う背番号を付けた選手がいれば、1回だけ「名簿を今の背番号に合わせますか？」と聞く（大会で番号が変わったとき）
function numberOffer(rows){if(!ui.canWrite)return;const D=[];
  (rows||[]).forEach(r=>{if(!r.pid||!digits(r.no))return;const f=findPlayer(rp(r.pid));if(f&&digits(f.p.number)!==digits(r.no))D.push({pid:f.p.id,name:f.p.name,from:digits(f.p.number),to:digits(r.no)});});
  if(!D.length)return;
  ui.conf={msg:ut('num.ask',{n:D.length,list:D.slice(0,4).map(x=>ut('num.item',{name:x.name,from:x.from||ut('sheet.none'),to:x.to})).join(ET.listSep),more:D.length>4?ut('num.more'):''}),
    yes:ut('num.yes'),no:ut('num.no'),fn(){applyNumbers(D);},nofn(){}};openSheet('confirm');}
function applyNumbers(D){const L=normClubs({clubs:clubsOut(CLUBS)}),ids=new Set(D.map(x=>x.pid));let cleared=0;
  D.forEach(x=>{for(const c of L)for(const t of c.teams){const p=t.players.find(q=>q.id===x.pid);if(!p)continue;p.number=x.to;c.numAt=Date.now();
    // 同じ番号を持っていたほかの選手（今回の打順にいない）は、番号を空ける
    t.players.forEach(q=>{if(!ids.has(q.id)&&digits(q.number)===x.to&&(q.sq||'')===(p.sq||'')){q.number='';cleared++;}});}});
  if(!saveRoster(L)){toast(ut('num.saveFail'));return;}
  toast(ut('num.done',{n:D.length,cleared:cleared?ut('num.cleared',{n:cleared}):''}));render();}
function prevLineup(g,t,rt){
  // 同じクラブ（名簿）で、同じチームの区分の試合を優先。なければ同じクラブ、名簿がなければ同じチーム名
  const name=((g.teams||[])[t]||'').trim(),pr=poolOf(rt),sq=squadOf(g,t);let best=null;
  for(const id in games){const pg=games[id];if(!pg||pg===g||!pg.lu)continue;
    for(const x of [0,1]){const L=pg.lu[x];if(!L||!L.some(p=>p&&p.n))continue;
      const same=pr?poolOf((pg.rt||[])[x])===pr:(name&&(pg.teams||[])[x]===name);if(!same)continue;
      const k=(pr&&squadOf(pg,x)===sq?'1':'0')+(pg.date||'')+'|'+String(pg.created||0).padStart(15,'0');if(!best||k>best.k)best={k,g:pg,x};}}
  return best;
}
// 名簿の候補（まだ打順に入っていない選手）。入力のたびに入れ直す
function luChips(d,rt){const tr=rTeam(rt);if(!tr)return '';const used=new Set(d.rows.map(r=>String(r.n||'').trim()));
  const left=tr.players.filter(p=>p.name&&!p.left&&!used.has(p.name));if(!left.length)return '';
  const at=d.rows.findIndex(r=>!String(r.n||'').trim());
  return '<h4 class="lh">'+ut('lu.chipsTitle',{n:(at<0?d.rows.length:at)+1})+'</h4><div class="chips">'+left.map(p=>'<button class="chip" data-act="lu-pick" data-v="'+esc(p.name)+'">'+(digits(p.number)?'<b>'+digits(p.number)+'</b> ':'')+esc(p.name)+'</button>').join('')+'</div>';}
// 同じ背番号・同じ名前が2人いたら、その場で赤くする
function luMarks(){const d=ui.luDraft;if(!d||ui.tab!=='lineup')return;const g=games[ui.gid];
  const box=$('#lu-chips');if(box)box.innerHTML=luChips(d,((g&&g.rt)||[])[d.t]||'');
  const cnt=(k,f)=>{const m={};d.rows.forEach(r=>{const v=f(r);if(v)m[v]=(m[v]||0)+1;});return m;};
  const cn=cnt('n',r=>String(r.n||'').trim()),cno=cnt('no',r=>digits(r.no));
  d.rows.forEach((r,i)=>{const a=$('#lu-n-'+i),b=$('#lu-no-'+i);
    if(a)a.classList.toggle('dup',cn[String(r.n||'').trim()]>1);if(b)b.classList.toggle('dup',cno[digits(r.no)]>1);});}
function draft(g,S){
  const t=ui.luTeam;
  const fix=!!ui.luFix&&(g.ev||[]).length>0;
  if(!ui.luDraft||ui.luDraft.t!==t||ui.luDraft.gid!==ui.gid||ui.luDraft.fix!==fix){
    const src=fix?((g.lu&&g.lu[t]&&g.lu[t].length)?g.lu[t]:defaultLineup()):S.lu[t];
    const sp=fix?String((g.sp&&g.sp[t])||''):(S.lu[t].some(p=>p.p===1)?'':(S.pit[t]===ET.starter?'':S.pit[t]));
    ui.luDraft={t,gid:ui.gid,fix,name:S.teams[t],base:src.length,sp,rows:src.map(p=>({n:String(p.n||''),p:p.p|0,no:String(p.no||''),pid:String(p.pid||'')}))};}
  return ui.luDraft;
}
function lineupTab(g,S){
  const t=ui.luTeam,live=(g.ev||[]).length>0&&!S.ended;
  let h=(ui.ins!=null?'<div class="insbar"><span><b>'+ut('rec.insTitle')+'</b>'+ut('lu.insert',{inning:ET.inning(S.inn,S.half)})+'</span></div>':'')+'<div class="seg">'+[0,1].map(x=>'<button data-act="lu-team" data-t="'+x+'" aria-pressed="'+(t===x)+'">'+esc(S.teams[x])+(live?'<small>'+(x===S.half?ut('lu.attacking'):ut('lu.fielding'))+'</small>':'<small>'+sideName(g,x)+'</small>')+'</button>').join('')+'</div>';
  if(ui.canWrite&&(g.ev||[]).length)h+='<div class="seg">'+[[false,ut('lu.modeSub')],[true,ut('lu.modeFix')]].map(x=>'<button data-act="lu-fix" data-v="'+(x[0]?1:0)+'" aria-pressed="'+(!!ui.luFix===x[0])+'">'+x[1]+'</button>').join('')+'</div>'+
    '<p class="hint">'+(ui.luFix?ut('lu.fixHint'):ut('lu.subHint'))+'</p>';
  if(!ui.canWrite){
    h+='<ol class="lu">'+S.lu[t].map((p,i)=>'<li><span class="ord">'+(i+1)+'</span><span class="ro">'+esc(p.no||'')+'</span><span class="ro">'+esc(pname(p,i))+'</span><span class="ro">'+(POS[p.p]||'—')+'</span></li>').join('')+'</ol>';
    return h;
  }
  const d=draft(g,S);const started=(g.ev||[]).length>0&&!d.fix,rt=(g.rt||[])[t]||'';
  if(teamCount()){const pr=poolOf(rt),cl=CLUBS.filter(c=>c.teams[0]),sel=cl.find(c=>c.teams[0].id===pr),sq=squadOf(g,t);
    h+='<h4 class="lh">'+ut('lu.roster')+'</h4><div class="chips">'+[{id:'',l:ut('lu.rosterNone')}].concat(cl.map(c=>({id:c.teams[0].id,l:(c.clubName||ut('lu.clubNoName'))+(c.sample?ut('lu.sample'):'')}))).map(o=>'<button class="chip'+(pr===o.id?' on':'')+'" data-act="lu-rt" data-v="'+esc(o.id)+'">'+esc(o.l)+'</button>').join('')+'</div>';
    if(sel&&(sel.squads.length||sq))h+='<h4 class="lh">'+ut('lu.squad')+'</h4><div class="chips">'+[''].concat(sel.squads.indexOf(sq)<0&&sq?[sq]:[],sel.squads).map(q=>'<button class="chip'+(sq===q?' on':'')+'" data-act="lu-sq" data-v="'+esc(q)+'">'+(q?esc(q):ut('lu.squadNone'))+'</button>').join('')+'</div>';}
  if(!started&&!d.fix&&d.rows.every(r=>!String(r.n||'').trim())){const pv=prevLineup(g,t,rt);
    if(pv)h+='<button class="btn wide" data-act="lu-prev">'+ut('lu.prev',{date:esc(fmtDate(pv.g.date)),opp:esc(pv.g.teams[1-pv.x]||'')})+'</button>';}
  h+='<div id="lu-chips">'+luChips(d,rt)+'</div>';
  h+=rosterList('dl-lu',rt)+'<div class="luhead"><span></span><span>'+ut('lu.headNo')+'</span><span>'+ut('lu.headName')+'</span><span>'+ut('lu.headPos')+'</span></div><ol class="lu">';
  d.rows.forEach((r,i)=>{
    h+='<li><span class="ord">'+(i+1)+'</span><input id="lu-no-'+i+'" data-lu="no" data-i="'+i+'" inputmode="numeric" maxlength="3" aria-label="'+ut('lu.noLabel',{n:i+1})+'" value="'+esc(r.no||'')+'"><input id="lu-n-'+i+'" data-lu="n" data-i="'+i+'" list="dl-lu" maxlength="20" aria-label="'+ut('lu.nameLabel',{n:i+1})+'" placeholder="'+ut('lu.nameLabel',{n:i+1})+'" value="'+esc(r.n)+'">'+
      '<select id="lu-p-'+i+'" data-lu="p" data-i="'+i+'" aria-label="'+ut('lu.posLabel',{n:i+1})+'"><option value="0"'+(r.p?'':' selected')+'>'+ut('edit.noPos')+'</option>';
    for(let p=1;p<=10;p++)h+='<option value="'+p+'"'+(r.p===p?' selected':'')+'>'+(p===10?ut('edit.dh'):POS[p])+'</option>';
    h+='</select></li>';
  });
  h+='</ol>';
  const dh=!d.rows.some(r=>r.p===1),canDel=d.rows.length>1;
  if(dh)h+='<label class="fld" for="lu-sp"><span>'+(d.fix?ut('lu.spFix'):ut('lu.sp'))+'</span><input id="lu-sp" data-lu="sp" list="dl-lu" maxlength="20" placeholder="'+ut('lu.spPh')+'" value="'+esc(d.sp)+'"></label>';
  h+='<div class="row"><button class="btn" data-act="lu-add"'+(d.rows.length>=25?' disabled':'')+'>'+ut('lu.add',{n:d.rows.length+1})+'</button><button class="btn" data-act="lu-del"'+(canDel?'':' disabled')+'>'+ut('lu.del')+'</button></div>';
  h+='<div class="row">'+(ui.luFrom==='score'?'<button class="btn" data-act="lu-back">'+ut('sheet.cancel')+'</button>':'')+'<button class="btn primary" data-act="lu-save">'+(d.fix?ut('lu.saveFix'):started?ut('lu.saveSub'):ut('lu.save'))+'</button></div><p class="hint">'+(d.fix?ut('lu.noteFix'):started?ut('lu.noteLive'):(g.tbd?ut('lu.noteTbd'):'')+ut('lu.note'))+'</p>'+
    '';
  return h;
}
function viewGame(){
  if(ui.ins!=null&&ui.tab!=='score'&&!(ui.tab==='lineup'&&ui.luFrom==='score'))endInsert();
  const g0=games[ui.gid],g=ui.ins!=null?Object.assign({},g0,{ev:(g0.ev||[]).slice(0,ui.ins)}):g0;const S=replay(g);ui.S=S;
  const rec=ui.tab==='score',at=t=>(!S.ended&&S.half===t)?' class="atb"':'';
  let h=rec?'<nav class="top"><button class="back" data-act="home" aria-label="'+esc(ut('game.backTo',{where:navLabel()}))+'">‹</button><div class="mini" aria-label="'+esc(ut('game.miniScore',{away:S.teams[0],r0:S.R[0],r1:S.R[1],home:S.teams[1]}))+'"><span'+at(0)+'>'+esc(S.teams[0])+'</span><b>'+S.R[0]+'</b><i>–</i><b>'+S.R[1]+'</b><span'+at(1)+'>'+esc(S.teams[1])+'</span></div><button class="linebtn'+(SHARE_MODE==='line'?'':' native')+'" data-act="line">'+(SHARE_MODE==='line'?ut('game.lineNews'):ut('game.shareNews'))+'</button></nav>'+banners()
    :'<nav class="top"><button class="back" data-act="home">‹ '+esc(navLabel())+'</button><div class="gset"><span class="gmeta">'+esc(fmtDate(g.date))+(gameMemo(g)?'　'+esc(gameMemo(g)):'')+'</span><span class="gsub"><button class="savest" data-act="save-retry"></button><button class="linebtn'+(SHARE_MODE==='line'?'':' native')+'" data-act="line">'+(SHARE_MODE==='line'?ut('game.lineNews'):ut('game.shareNews'))+'</button><button class="gbtn" data-act="gset"'+(ui.canWrite?'':' disabled')+'>'+ut('game.innings',{n:regInn(g)})+(ui.canWrite?'　<b>'+ut('game.settings')+'</b>':'')+'</button></span></div></nav>'+banners()+boardHTML(g,S);
  const tabs=[['score',ui.canWrite?TABN.score:ut('tab.live')],['log',TABN.log],['stats',TABN.stats],['lineup',TABN.lineup]];
  h+='<div class="tabs" role="tablist">'+tabs.map(t=>'<button role="tab" data-act="tab" data-tab="'+t[0]+'" aria-selected="'+(ui.tab===t[0])+'">'+t[1]+'</button>').join('')+'</div>';
  h+=ui.tab==='log'?logTab(g,S):ui.tab==='stats'?statsTab(g,S):ui.tab==='lineup'?lineupTab(g,S):scoreTab(g,S);
  return h;
}

/* ---------- 戻る：画面とタブの移動をアプリの中の履歴に残す ----------
   ブラウザの戻る（Androidの戻るボタン・iPhoneのスワイプ）は、直前のタブ→直前の画面→試合一覧の順にさかのぼる。
   左上の戻るボタンは「来た画面」へ（同じ試合のタブはとばす）。1球ごとの入力は履歴に入れない。 */
const NAV={ready:false,on:false,hi:0,list:[],key:'',skip:false};
const TABN={score:ut('tab.record'),log:ut('tab.log'),stats:ut('tab.stats'),lineup:ut('tab.lineup')};
function routeOf(){if(ui.gid)return {gid:ui.gid,tab:ui.tab||'score'};const pv=ui.pv||{};
  return ui.view==='players'?{view:'players',pid:pv.pid||null,team:pv.team||'',sq:pv.sq||''}:{view:ui.view||''};}
function routeKey(r){return r.gid?'g:'+r.gid+':'+r.tab:r.view==='players'?'p:'+(r.pid||''):'v:'+(r.view||'');}
function screenKey(r){return r.gid?'g:'+r.gid:routeKey(r);}
function navInit(){NAV.ready=true;const r=routeOf();NAV.key=routeKey(r);
  try{const st=history.state,i=st&&st.ts>=0?st.ts:0;NAV.hi=i;NAV.list=[];NAV.list[i]=r;history.replaceState({ts:i,r},'');NAV.on=true;}catch(e){NAV.on=false;NAV.hi=0;NAV.list=[r];}
  window.addEventListener('popstate',navPop);}
// render のたびに呼ぶ。画面かタブが変わったときだけ履歴を1つ足す（絞り込みの変更などは、今の項目を書きかえるだけ）
function navTrack(){if(!NAV.ready)return;const r=routeOf(),k=routeKey(r);
  if(k===NAV.key||NAV.skip||ui.tour!=null){NAV.skip=false;NAV.key=k;NAV.list[NAV.hi]=Object.assign(NAV.list[NAV.hi]||{},r);return;}
  const n=window.DTPopup?DTPopup.release():0;if(n===null){setTimeout(navTrack,30);return;}
  if(NAV.list[NAV.hi])NAV.list[NAV.hi].y=window.scrollY;
  NAV.hi++;NAV.list.length=NAV.hi;NAV.list[NAV.hi]=r;NAV.key=k;
  // 閉じたばかりの選択画面の分の履歴が残っていれば、足さずにそれを使う
  if(NAV.on)try{history[n?'replaceState':'pushState']({ts:NAV.hi,r},'');}catch(e){NAV.on=false;}}
// 左上の戻るボタンの行き先：同じ試合のタブはとばして、ひとつ前の画面
function navTarget(){const cur=screenKey(routeOf());
  for(let j=NAV.hi-1;j>=0;j--){const r=NAV.list[j];if(!r)return null;if(r.gid&&!games[r.gid])continue;if(screenKey(r)!==cur)return j;}return null;}
function navParent(){const r=routeOf();return r.view==='players'&&r.pid?{view:'players',pid:null,team:r.team,sq:r.sq}:{view:''};}
function routeLabel(r){if(r.gid)return ut('nav.game',{tab:r.tab==='score'&&!ui.canWrite?ut('tab.live'):TABN[r.tab]||TABN.score});
  if(r.view==='players')return r.pid?ut('nav.karte'):ut('nav.players');return r.view==='roster'?ut('nav.roster'):ut('nav.games');}
function navLabel(){const j=navTarget();return routeLabel(j!=null?NAV.list[j]:navParent());}
// 履歴の項目 r の画面にする。i があれば履歴をさかのぼった（足さない）、なければ新しく進む
function navApply(r,i){ui.mode='idle';ui.pend=null;ui.luDraft=null;ui.luFrom='';ui.luFix=false;ui.cq=null;ui.ret=null;closeSheet();
  if(ui.view==='roster'&&!(r&&r.view==='roster')){ui.rd=null;ui.rdDirty=false;}
  if(r&&r.gid&&games[r.gid]){if(ui.gid&&ui.gid!==r.gid)endInsert();if(ui.gid!==r.gid)ui.redo=[];ui.gid=r.gid;ui.tab=r.tab||'score';ui.view='';}
  else{if(ui.gid)endInsert();ui.gid=null;const v=r&&!r.gid?r.view||'':'';ui.view=v;
    if(v==='players')ui.pv={team:r.team||'',sq:r.sq||'',pid:r.pid&&findPlayer(r.pid)?r.pid:null,edit:false};if(v==='roster')ui.rd=null;}
  const y=i!=null&&NAV.list[i]?NAV.list[i].y||0:0;
  if(i!=null){NAV.hi=i;NAV.skip=true;}
  render();window.scrollTo(0,y);}
function navBack(){const j=navTarget();
  if(j==null){navApply(navParent());return;}
  if(NAV.on){const n=window.DTPopup?DTPopup.release():0;if(n===null){setTimeout(navBack,30);return;}try{history.go(j-NAV.hi-n);return;}catch(e){NAV.on=false;}}
  navApply(NAV.list[j],j);}
// さかのぼる操作をやめて、今の画面にとどまる（ブラウザ側は i まで戻っているので、今の画面を足し直す）
function navStay(i){NAV.hi=i;NAV.list.length=i+1;const r=routeOf();NAV.hi++;NAV.list[NAV.hi]=r;NAV.key=routeKey(r);
  if(NAV.on)try{history.pushState({ts:NAV.hi,r},'');}catch(e){NAV.on=false;}}
function navPop(e){const st=e.state;if(!st||!(st.ts>=0))return;const i=st.ts,r=NAV.list[i]||st.r;
  // 選択画面・案内の分の履歴を戻っただけ（画面は同じ）。閉じる処理の中で画面が進んだときも、さかのぼらない
  if(window.DTPopup&&(i===NAV.hi||!history.state||history.state.ts!==i))return;
  if(ui.tour!=null){navStay(i);tourEnd();return;}
  if(ui.sheet){navStay(i);closeSheet();return;}   // 開いている選択画面を閉じるだけ
  if(ui.view==='roster'&&ui.rdDirty){navStay(i);ui.conf={msg:ut('rs.leaveAsk'),yes:ut('rs.leaveYes'),fn(){ui.rdDirty=false;navBack();}};openSheet('confirm');return;}
  navApply(r,i);}
function render(){
  ui.needRender=false;
  const m=$('#main');
  if(ui.gid&&!games[ui.gid]){
    if(ui.loading){m.innerHTML='<p class="empty">'+ut('home.loading')+'</p>';return;}
    ui.gid=null;ui.mode='idle';ui.pend=null;closeSheet();
  }
  navTrack();
  {const ab=document.getElementById('about');if(ab)ab.hidden=!!(ui.gid||ui.view)||ui.local===false;}   // claude.aiの中（チームで共有）では出さない
  {const ds=document.getElementById('dt-series');if(ds)ds.hidden=!!(ui.gid||ui.view);}   // シリーズ一覧とフッターは、ページの最後（紹介の下）。ホームだけに出す
  m.innerHTML=ui.gid?viewGame():ui.view==='roster'?viewRoster():ui.view==='players'?viewPlayers():viewHome();
  m.className=(ui.gid&&ui.tab==='score')?'rec':'';paintSave();
  bindField();fitAll();keepAwake();luMarks();
}
function softRender(){
  const a=document.activeElement;
  if(ui.drag||ui.mode==='place'||(a&&/^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName)&&a.closest('#main'))){ui.needRender=true;return;}
  render();
}

/* ---------- sheets ---------- */
function openSheet(name){ui.sheet=name;ui.sheetAt=Date.now();renderSheet();}
function closeSheet(){ui.sheet=null;ui.conf=null;const s=$('#sheet');s.hidden=true;s.innerHTML='';}
function resBtn(code,S,cls,label){
  const hasRun=[1,2,3].some(k=>S.bases[k]);let dis=false;
  if((code==='DP'||code==='SAC'||code==='FC')&&!hasRun)dis=true;
  // 2アウトの併殺打・犠打はない（犠打は0・1アウトだけ。規則9.08(a)）
  if((code==='DP'||code==='SAC')&&S.outs>=2)dis=true;
  if(code==='SF'&&(!S.bases[3]||S.outs>=2))dis=true;
  return '<button class="btn '+(cls||'')+'" data-act="res" data-res="'+code+'"'+(dis?' disabled':'')+'>'+(label||RES[code].l)+'</button>';
}
const DL=[ut('dest.out'),ut('dest.1'),ut('dest.2'),ut('dest.3'),ut('dest.home')];
function destBlock(o,B,lu,half,cur){
  const chips=(who,opts,val,stay)=>'<div class="chips">'+opts.map(v=>'<button class="chip'+(v===0?' out':'')+(val===v?' on':'')+'" data-act="dest" data-who="'+who+'" data-v="'+v+'">'+(v===stay?ut('dest.stay'):DL[v])+'</button>').join('')+'</div>';
  let h='<h4>'+ut('dest.batter',{n:cur.i+1,who:esc(cur.n)})+'</h4>'+chips('b',[1,2,3,4,0],o.b,-1);
  [1,2,3].forEach(k=>{const rn=B[k];if(!rn)return;const opts=[k];for(let v=k+1;v<=4;v++)opts.push(v);opts.push(0);
    h+='<h4>'+ut('dest.runner',{base:k,n:rn.i+1,who:esc(pname(lu[half][rn.i],rn.i))})+'</h4>'+chips(k,opts,o.r[k],k);});
  return h;
}
// 見る・選ぶ画面の見出し：右上に ✕。✕ のある画面だけ、外側を押しても閉じる（DUGOUTTOOLS.md §4「ポップアップ」）
const sheadX=title=>'<div class="shead"><h3>'+title+'</h3><button class="xclose" data-act="sheet-close" aria-label="'+ut('sheet.close')+'">✕</button></div>';
function renderSheet(){
  const s=$('#sheet'),S=ui.S;let h='<div class="panel" role="dialog" aria-modal="true">';
  if(ui.sheet==='res'){
    // 回数の少ない結果は上の小さいボタン、よく使う結果は下の大きいボタン（親指に近い）
    h+='<h3>'+(ui.pend&&ui.pend.pre?ut('res.toward',{pos:esc(POSK[ui.pend.f])}):ut('res.title'))+'</h3>'+
      '<div class="grid4 rare">'+resBtn('2B',S,'hitb')+resBtn('3B',S,'hitb')+resBtn('HR',S,'hitb')+resBtn('FC',S)+resBtn('SAC',S)+resBtn('SF',S,'',ut('res.SF'))+resBtn('DP',S,'',ut('res.DP'))+'</div>'+
      '<div class="grid2 mid">'+resBtn('LO',S)+resBtn('E',S)+'</div>'+
      '<div class="grid3 big">'+resBtn('1B',S,'hitb')+resBtn('GO',S)+resBtn('FO',S)+'</div><button class="btn" data-act="sheet-close">'+ut('sheet.cancel')+'</button>';
  }else if(ui.sheet==='plim'){const cur=+(games[ui.gid]||{}).plim||0;
    h+=sheadX(ut('plim.title'))+'<div class="chips">'+[0,50,60,70,80,100].map(v=>'<button class="chip'+(cur===v?' on':'')+'" data-act="pl-set" data-v="'+v+'">'+(v?ut('plim.value',{n:v}):ut('sheet.none'))+'</button>').join('')+'</div>'+
      '<p class="sum">'+ut('plim.note',{link:PITCHCOUNT_LINK})+'</p>';
  }else if(ui.sheet==='tours'){
    h+=sheadX(ut('tour.sheetTitle'))+'<p class="sum">'+ut('tour.sheetSum')+'</p>'+tourList();
  }else if(ui.sheet==='dpk'){
    h+='<h3>'+ut('dpk.title')+'</h3><div class="grid3 big">'+[['DP',ut('dpk.DP')],['LO',ut('dpk.LO')],['FO',ut('dpk.FO')]].map(x=>'<button class="btn" data-act="dpk" data-v="'+x[0]+'">'+x[1]+'</button>').join('')+'</div>'+
      '<p class="sum">'+ut('dpk.note')+'</p><button class="btn" data-act="sheet-close">'+ut('sheet.cancel')+'</button>';
  }else if(ui.sheet==='adv'){
    const p=ui.pend,bt=S.half;
    // タッチアップの場面：外野手（7〜9）が捕ったら、生還で自動で犠牲フライ。内野手を選んだときや、野手を選んでいないときは、犠牲フライにするかを選ぶ（既定はしない）
    const tag=(p.res==='FO'||p.res==='LO')&&S.bases[3]&&S.outs<2,ofc=p.f>=7&&p.f<=9;
    const sfAsk=tag&&!ofc?'<p class="sum">'+ut('adv.sfAsk')+'</p><div class="chips">'+[[true,ut('adv.sfYes')],[false,ut('adv.sfNo')]].map(x=>'<button class="chip'+(!!p.sf===x[0]?' on':'')+'" data-act="adv-sf" data-v="'+(x[0]?1:0)+'" aria-pressed="'+(!!p.sf===x[0])+'">'+x[1]+'</button>').join('')+'</div>':'';
    h+='<h3>'+ut('adv.title',{what:esc(pendLabel(p))})+'</h3>'+(p.dp&&p.res!=='DP'?'<p class="sum">'+ut('adv.dpOut')+'</p>':'')+(tag&&ofc?'<p class="sum">'+ut('adv.tagUp')+'</p>':'')+sfAsk+destBlock(p,S.bases,S.lu,bt,S.cur);
    const ds=[p.b].concat(Object.keys(p.r).map(k=>p.r[k]));const bad=destConflict(p.b,p.r);
    h+='<p class="sum">'+ut('adv.sum',{outs:ds.filter(v=>v===0).length,runs:ds.filter(v=>v>=4).length})+'</p>';
    if(bad)h+='<p class="warn">'+ut('adv.conflict')+'</p>';
    h+='<div class="row"><button class="btn" data-act="adv-cancel">'+ut('sheet.cancel')+'</button><button class="btn primary" data-act="adv-ok"'+(bad?' disabled':'')+'>'+ut('adv.ok')+'</button></div>';
  }else if(ui.sheet==='run'){
    const r=ui.rs,bt=S.half,occ=[1,2,3].filter(k=>S.bases[k]),opts=runOpts(S,r.from);
    h+='<h3>'+ut('run.title')+'</h3>';
    if(occ.length>1)h+='<h4>'+ut('run.which')+'</h4><div class="chips">'+occ.map(k=>'<button class="chip'+(r.from===k?' on':'')+'" data-act="rs-from" data-v="'+k+'">'+ut('run.base',{base:k,who:esc(pname(S.lu[bt][S.bases[k].i],S.bases[k].i))})+'</button>').join('')+'</div>';
    else h+='<h4>'+ut('run.runner',{base:r.from,who:esc(pname(S.lu[bt][S.bases[r.from].i],S.bases[r.from].i))})+'</h4>';
    h+='<h4>'+ut('run.what')+'</h4><div class="chips">'+opts.map(v=>'<button class="chip'+(r.to===v?' on':'')+'" data-act="rs-to" data-v="'+v+'">'+runTo(v)+'</button>').join('')+'</div>'+
      (r.why?'<p class="warnli">'+esc(r.why)+'</p>':'')+
      '<h4>'+ut('run.reason')+'</h4><div class="grid3">'+(r.to===0?['CS','PO']:['SB','WP','PB','BK','ADV']).map(k=>'<button class="btn" data-act="rs-go" data-v="'+k+'"'+(r.to===-1?' disabled':'')+'>'+(k==='ADV'?ut('run.other'):RUNK[k])+'</button>').join('')+'</div>'+
      '<button class="btn" data-act="sheet-close">'+ut('sheet.cancel')+'</button>';
  }else if(ui.sheet==='new'){
    // 作るときに聞くのはチーム名だけ。日付・回数・入力のしかた・先攻後攻・メモは、前回の設定（日付は今日）で始め、あとから変えられる。
    const ng=ui.ng||{team:''},pf=prefs(),opts=ownOptions(),rteams=opts.map(o=>o.v);
    h+='<h3>'+ut('new.title')+'</h3>';
    if(opts.length>1)h+='<h4>'+ut('new.own')+'</h4><div class="chips">'+opts.map(o=>'<button class="chip'+(ng.team===o.v?' on':'')+'" data-act="ng-team" data-v="'+esc(o.v)+'">'+esc(o.l)+'</button>').join('')+'</div>';
    const tl=ownName(ng.team),opp='<datalist id="dl-opp">'+oppNames().map(o=>'<option value="'+esc(o)+'"></option>').join('')+'</datalist>';
    h+=opp+(ng.team&&rteams.length?'':'<label class="fld" for="ng-own"><span>'+ut('new.own')+'</span><input id="ng-own" maxlength="20" placeholder="'+ut('new.ownPh')+'" value="'+esc(ng.own!=null?ng.own:pf.own)+'"></label>')+
      '<label class="fld" for="ng-opp"><span>'+ut('new.opp')+'</span><input id="ng-opp" list="dl-opp" maxlength="20" placeholder="'+ut('new.oppPh')+'" value="'+esc(ng.opp||'')+'"></label>'+
      '<p class="sum">'+ut('new.sum',{date:esc(fmtDate(today())),inn:pf.inn,how:pf.mode==='pa'?ut('rec.modePa'):ut('rec.modePitch')})+'</p>'+
      '<div class="row"><button class="btn" data-act="sheet-close">'+ut('sheet.cancel')+'</button><button class="btn primary" data-act="new-ok">'+ut('new.ok')+'</button></div>';
  }else if(ui.sheet==='img'){
    const can=ui.img.file&&navigator.canShare&&navigator.canShare({files:[ui.img.file]});
    h+=sheadX(ut('img.title'))+'<div class="imgwrap"><img src="'+esc(ui.img.url)+'" alt="'+ut('img.alt')+'"></div>'+
      '<p class="sum">'+ut('img.note')+'</p><div class="row">'+
      (can?'<button class="btn" data-act="img-save">'+ut('img.save')+'</button><button class="btn primary" data-act="img-share">'+ut('img.share')+'</button>':'<button class="btn primary" data-act="img-save">'+ut('img.save')+'</button>')+'</div>';
  }else if(ui.sheet==='imp'){
    const w=ui.impWarn||[];
    h+=sheadX(ut('imp.title'))+'<p class="sum">'+ut('imp.sum')+'</p>'+
      '<h4>'+ut('imp.limits')+'</h4><ul class="notes"><li>'+ut('imp.noPitch')+'</li><li>'+ut('imp.runners')+'</li>'+
      w.slice(0,12).map(x=>'<li class="warnli">'+esc(x)+'</li>').join('')+(w.length>12?'<li>'+ut('imp.more',{n:w.length-12})+'</li>':'')+'</ul>'+
      '<button class="btn primary" data-act="sheet-close">'+ut('imp.ok')+'</button>';
  }else if(ui.sheet==='dec'){
    const d=ui.dec,w=S.win,names=t=>t<0?[]:[...S.pst[t].keys()];
    const pick=(key,t,label)=>'<h4>'+label+'</h4><div class="chips">'+['',...names(t)].map(n=>'<button class="chip'+((d[key]||'')===n?' on':'')+'" data-act="dec-pick" data-k="'+key+'" data-v="'+esc(n)+'">'+(n?esc(n):ut('sheet.none'))+'</button>').join('')+'</div>';
    h+='<h3>'+ut('dec.title')+'</h3>';
    if(w>=0)h+=pick('W',w,ut('dec.W',{team:esc(S.teams[w])}))+pick('L',1-w,ut('dec.L',{team:esc(S.teams[1-w])}))+pick('S',w,ut('dec.S',{team:esc(S.teams[w])}));
    else h+='<p class="sum">'+ut('dec.draw')+'</p>';
    h+='<h4>'+ut('dec.H')+'</h4><div class="chips">'+[0,1].map(t=>[...S.pst[t].values()].filter(r=>!r.starter).map(r=>{const k=t+'|'+r.n;return '<button class="chip'+(d.H.indexOf(k)>=0?' on':'')+'" data-act="dec-h" data-v="'+esc(k)+'">'+ut('dec.hold',{who:esc(r.n),team:esc(S.teams[t])})+'</button>';}).join('')).join('')+'</div>'+
      '<p class="sum">'+ut('dec.note')+'</p>'+
      '<div class="row"><button class="btn" data-act="sheet-close">'+ut('sheet.cancel')+'</button><button class="btn primary" data-act="dec-ok">'+ut('sheet.save')+'</button></div><button class="link" data-act="dec-auto">'+ut('dec.auto')+'</button>';
  }else if(ui.sheet==='end'){
    const mid=S.outs>0||S.b+S.s>0;
    h+='<h3>'+ut('end.title')+'</h3><p class="sum">'+ut('end.now',{inning:ET.inning(S.inn,S.half),outs:S.outs?ut('end.outs',{n:S.outs}):'',away:esc(S.teams[0]),r0:S.R[0],r1:S.R[1],home:esc(S.teams[1])})+'</p><h4>'+ut('end.why')+'</h4><div class="chips">'+
      ['reg','time','cold','rain','other'].map(k=>'<button class="chip'+(ui.endWhy===k?' on':'')+'" data-act="end-why" data-v="'+k+'">'+(WHY[k]||ut('end.reg'))+'</button>').join('')+'</div>'+
      '<p class="sum">'+ut('end.note',{mid:mid?ut('end.mid'):''})+'</p>'+
      '<div class="row"><button class="btn" data-act="sheet-close">'+ut('sheet.cancel')+'</button><button class="btn primary" data-act="end-ok">'+ut('end.ok')+'</button></div>';
  }else if(ui.sheet==='gset'){
    const d=ui.gs;
    h+='<h3>'+ut('gset.title')+'</h3><h4>'+ut('gset.inn')+'</h4><div class="chips">'+[5,6,7,9].map(v=>'<button class="chip'+(d.inn===v?' on':'')+'" data-act="gs-inn" data-v="'+v+'">'+ut('gset.innValue',{n:v})+'</button>').join('')+'</div>'+
      '<p class="sum">'+ut('gset.innNote')+'</p>'+
      '<h4>'+ut('gset.mode')+'</h4><div class="chips">'+[['pitch',ut('rec.modePitch')],['pa',ut('rec.modePa')]].map(x=>'<button class="chip'+(d.mode===x[0]?' on':'')+'" data-act="gs-mode" data-v="'+x[0]+'">'+x[1]+'</button>').join('')+'</div>'+
      '<p class="sum">'+ut('gset.modeNote')+'</p>'+
      '<h4>'+ut('plim.title')+'</h4><div class="chips">'+[0,50,60,70,80,100].map(v=>'<button class="chip'+(d.plim===v?' on':'')+'" data-act="gs-plim" data-v="'+v+'">'+(v?ut('plim.value',{n:v}):ut('sheet.none'))+'</button>').join('')+'</div>'+
      '<p class="sum">'+ut('gset.plimNote',{link:PITCHCOUNT_LINK})+'</p>'+
      '<label class="fld" for="gs-away"><span>'+(games[ui.gid].tbd?ut('gset.ownTbd'):ut('gset.away'))+'</span><input id="gs-away" maxlength="20" value="'+esc(d.t0)+'"></label>'+
      '<label class="fld" for="gs-home"><span>'+(games[ui.gid].tbd?ut('gset.opp'):ut('gset.home'))+'</span><input id="gs-home" maxlength="20" value="'+esc(d.t1)+'"></label>'+
      (!(games[ui.gid].ev||[]).length?'<button class="btn" data-act="gs-swap">'+ut('gset.swap')+'</button>':'')+
      '<label class="fld" for="gs-date"><span>'+ut('gset.date')+'</span><input id="gs-date" type="date" value="'+esc(d.date)+'"></label>'+
      '<label class="fld" for="gs-name"><span>'+ut('gset.name')+'</span><input id="gs-name" maxlength="30" value="'+esc(d.name)+'"></label>'+
      '<div class="row"><button class="btn" data-act="sheet-close">'+ut('sheet.cancel')+'</button><button class="btn primary" data-act="gs-ok">'+ut('sheet.save')+'</button></div>';
  }else if(ui.sheet==='more'){
    const tbOk=!S.ended&&!S.outs&&!S.act&&![1,2,3].some(k=>S.bases[k]);
    h+=sheadX(ut('more.title'))+
      (ui.redo.length?'<button class="btn" data-act="more-redo">'+ut('more.redo')+'</button>':'')+
      (ui.local?'<button class="btn" data-act="share">'+ut('rec.share')+'</button>':'')+
      '<button class="btn" data-act="mode-flip">'+(quickMode(games[ui.gid])?ut('more.toPitch'):ut('more.toPa'))+'</button>'+
      '<button class="btn" data-act="gset">'+ut('more.gset')+'</button>'+
      (tbOk?'<div class="row"><button class="btn" data-act="tb" data-v="2">'+ut('more.tb2')+'</button><button class="btn" data-act="tb" data-v="3">'+ut('more.tb3')+'</button></div>':'')+
      '<div class="row sep"><button class="btn danger" data-act="end">'+ut('end.ok')+'</button></div>';
  }else if(ui.sheet==='edit'){
    const d=ui.ed,e=d.e,P=d.pre,bt=P.half;
    h+='<h3>'+ut('edit.title')+'</h3>';
    if(e.t==='bip'){
      h+='<p class="sum">'+ut('edit.at',{inning:ET.inning(P.inn,bt),n:P.cur.i+1,who:esc(P.cur.n)})+'</p><h4>'+ut('edit.result')+'</h4><div class="chips">'+
        Object.keys(RES).map(c=>'<button class="chip'+(e.res===c?' on':'')+'" data-act="ed-res" data-v="'+c+'"'+((c==='SAC'&&!sacOk(P))||(c==='SF'&&!sfOk(P))?' disabled':'')+'>'+RES[c].l+'</button>').join('')+'</div>'+
        '<h4>'+ut('edit.fielder')+'</h4><div class="chips">'+[0,1,2,3,4,5,6,7,8,9].map(f=>'<button class="chip'+((e.f|0)===f?' on':'')+'" data-act="ed-f" data-v="'+f+'">'+(f?POS[f]:ut('sheet.none'))+'</button>').join('')+'</div>'+
        destBlock(e,P.bases,P.lu,bt,P.cur);
      h+='<h4>'+ut('edit.rbi')+'</h4><div class="chips">'+[-1,0,1,2,3,4].map(v=>'<button class="chip'+((e.rbi==null?-1:e.rbi)===v?' on':'')+'" data-act="ed-rbi" data-v="'+v+'">'+(v<0?ut('edit.rbiAuto'):v)+'</button>').join('')+'</div>';
      if(destConflict(e.b,e.r))h+='<p class="warn">'+ut('adv.conflict')+'</p>';
      if(bipEditWhy(d))h+='<p class="warn">'+ut(bipEditWhy(d))+'</p>';
    }else if(e.t==='run'){
      const rn=P.bases[e.from];
      h+='<p class="sum">'+ut('edit.runnerAt',{inning:ET.inning(P.inn,bt),base:e.from,who:rn?esc(pname(P.lu[bt][rn.i],rn.i)):''})+'</p><h4>'+ut('run.what')+'</h4><div class="chips">'+
        runOpts(P,e.from).map(v=>'<button class="chip'+(e.to===v?' on':'')+'" data-act="ed-to" data-v="'+v+'">'+runTo(v)+'</button>').join('')+'</div>'+
        '<h4>'+ut('edit.reason')+'</h4><div class="chips">'+(e.to===0?['CS','PO']:['SB','WP','PB','BK','ADV']).map(k=>'<button class="chip'+(e.k===k?' on':'')+'" data-act="ed-k" data-v="'+k+'">'+(k==='ADV'?ut('edit.otherAdv'):RUNK[k])+'</button>').join('')+'</div>';
    }else if(e.t==='pa'){
      h+='<p class="sum">'+ut('edit.at',{inning:ET.inning(P.inn,bt),n:P.cur.i+1,who:esc(P.cur.n)})+'</p><div class="chips">'+
        [['BB',ut('edit.BB')],['HBP',ut('edit.HBP')],['K',ut('edit.K')],['KD',ut('edit.KD')]].map(x=>'<button class="chip'+(e.k===x[0]||(x[0]==='K'&&/^K[LS]?$/.test(e.k))?' on':'')+'" data-act="ed-pa" data-v="'+x[0]+'"'+(x[0]==='KD'&&!kdOk(P)?' disabled':'')+'>'+x[1]+'</button>').join('')+'</div>'+kdEditNote(P,e)+
        '<p class="sum">'+ut('edit.paNote')+'</p>';
    }else if(e.t==='p'||e.t==='hbp'){
      const curK=e.t==='hbp'?'D':e.k;
      h+='<p class="sum">'+ut('edit.lastPitch',{inning:ET.inning(P.inn,bt),n:P.cur.i+1,who:esc(P.cur.n)})+'</p><div class="chips">'+
        [['B',ut('edit.pB')],['C',ut('edit.pC')],['S',ut('edit.pS')],['F',ut('edit.pF')],['D',ut('edit.pD')],['KD',ut('edit.pKD')]].map(x=>'<button class="chip'+(curK===x[0]?' on':'')+'" data-act="ed-pk" data-v="'+x[0]+'"'+(x[0]==='KD'&&!kdOk(P)?' disabled':'')+'>'+x[1]+'</button>').join('')+'</div>'+kdEditNote(P,e);
    }else if(e.t==='sub'||e.t==='add'){
      h+='<p class="sum">'+ut('edit.subAt',{team:esc(P.teams[e.tm]),who:e.t==='add'?ut('edit.added'):ut('edit.subbed',{n:e.i+1})})+'</p>'+
        '<label class="fld" for="ed-n"><span>'+ut('edit.name')+'</span><input id="ed-n" maxlength="20" value="'+esc(e.n||'')+'"></label>'+
        '<label class="fld" for="ed-no"><span>'+ut('edit.number')+'</span><input id="ed-no" inputmode="numeric" maxlength="3" value="'+esc(e.no||'')+'"></label>'+
        '<label class="fld" for="ed-p"><span>'+ut('edit.pos')+'</span><select id="ed-p"><option value="0">'+ut('edit.noPos')+'</option>'+[1,2,3,4,5,6,7,8,9,10].map(v=>'<option value="'+v+'"'+((e.p|0)===v?' selected':'')+'>'+(v===10?ut('edit.dh'):POS[v])+'</option>').join('')+'</select></label>';
    }else if(e.t==='pc'&&e.i==null){
      h+='<p class="sum">'+ut('edit.newPitcher',{team:esc(P.teams[e.tm])})+'</p><label class="fld" for="ed-n"><span>'+ut('edit.name')+'</span><input id="ed-n" maxlength="20" value="'+esc(e.n||'')+'"></label>';
    }else h+='<p class="sum">'+ut('edit.deleteOnly')+'</p>';
    h+='<p class="sum">'+ut('edit.note')+'</p><div class="row">'+
      '<button class="btn" data-act="sheet-close">'+ut('sheet.cancel')+'</button>'+((e.t==='pc'&&e.i!=null)||e.t==='tb'||e.t==='bat'||e.t==='cut'?'':'<button class="btn primary" data-act="ed-save"'+((e.t==='bip'&&destConflict(e.b,e.r))||kdEditBad(d)||bipEditWhy(d)?' disabled':'')+'>'+ut('edit.save')+'</button>')+
      '</div><button class="btn" data-act="ins-here">'+ut('edit.insertHere')+'</button><button class="link danger" data-act="ed-del">'+ut('edit.delete')+'</button>';
  }else if(ui.sheet==='share'){
    h+=sheadX(ut('share.title'))+'<p class="sum">'+ut('share.body')+'</p>'+
      '<label class="fld" for="sh-url"><span>'+ut('share.link')+'</span><textarea id="sh-url" rows="3" readonly>'+esc(ui.shareUrl||'')+'</textarea></label>'+
      '<div class="row"><button class="btn'+(navigator.share?'':' primary')+'" data-act="share-copy">'+ut('share.copy')+'</button>'+(navigator.share?'<button class="btn primary" data-act="share-send">'+ut('share.send')+'</button>':'')+'</div>';
  }else if(ui.sheet==='confirm'&&ui.conf){
    h+='<h3>'+esc(ui.conf.msg)+'</h3>'+(ui.conf.alt?'<button class="btn wide" data-act="conf-alt">'+esc(ui.conf.alt)+'</button>':'')+'<div class="row"><button class="btn" data-act="'+(ui.conf.nofn?'conf-no':'sheet-close')+'">'+esc(ui.conf.no||ut('sheet.cancel'))+'</button><button class="btn primary" data-act="conf-ok">'+esc(ui.conf.yes)+'</button></div>';
  }else{s.hidden=true;s.innerHTML='';return;}
  s.innerHTML=h+'</div>';s.hidden=false;
  const f=s.querySelector('input,button');if(f&&ui.sheet==='new')f.focus();
}
// ランナーの行き先のボタンの文字（0＝アウト、4＝生還、ほかは塁）
function runTo(v){return v===0?ut('run.out'):v===4?ut('run.home'):ut('run.to',{base:v});}
const PITCHCOUNT_LINK='<a href="'+esc(LANG_ENTRY.pitchcount||'https://yatti3g-byte.github.io/PitchCount/')+'" target="_blank" rel="noopener">PitchCount</a>';
function runOpts(S,from){const o=[];let k=from+1;for(;k<=3;k++){if(S.bases[k])break;o.push(k);}if(k>3)o.push(4);o.push(0);return o;}
function fixRs(){const r=ui.rs,o=runOpts(ui.S,r.from);if(r.to===-1&&r.why)return;if(!o.includes(r.to))r.to=o[0];
  const outK=r.k==='CS'||r.k==='PO';if(r.to===0&&!outK)r.k='CS';if(r.to!==0&&outK)r.k='SB';}
function openRun(from,to){
  const S=ui.S;if(!canInput())return;const occ=[1,2,3].filter(k=>S.bases[k]);if(!occ.length)return;
  if(!from||!S.bases[from])from=occ[occ.length-1];
  ui.rs={from,to:to==null?-1:to,k:'SB'};
  // ドラッグした先へ進めないとき（前の塁にランナーがいる）は、別の塁やアウトに置きかえず、未選択にして理由を出す
  if(to!=null&&!runOpts(S,from).includes(to)){const blk=[1,2,3].find(k=>k>from&&k<to&&S.bases[k]);ui.rs.to=-1;
    ui.rs.why=ut('run.cannot',{to:to>=4?ut('run.cannotHome'):ut('run.cannotBase',{n:to}),blocked:blk?ut('run.blocked',{n:blk}):''});}
  fixRs();openSheet('run');
}
// ランナーの行き先が場面によって変わりやすいときだけ確認する（それ以外は標準の進塁で確定し、「直す」で訂正できる）
function askRunners(res,B,outs){
  const b1=!!B[1],b23=!!(B[2]||B[3]);
  if(res==='E')return true;
  if(!b1&&!b23)return false;
  if(res==='1B'||res==='2B')return true;              // ヒットではランナーが2つ以上進むことがある
  if(res==='GO'||res==='FC'||res==='DP')return b23;
  if((res==='FO'||res==='LO')&&outs<2)return b23;     // タッチアップ（生還なら犠牲フライ）
  return false;
}
function pendLabel(p){return p.dp?({DP:ut('pend.DP'),LO:ut('pend.LO'),FO:ut('pend.FO')}[p.res]||ut('pend.dp')):RES[p.res].l;}
function afterPlace(){
  const S=ui.S,d=defaults(ui.pend.res,S.bases);ui.pend.b=d.b;ui.pend.r=d.r;ui.mode='idle';
  // ライナー・フライのゲッツー：戻れなかったランナーをアウトにする（ランナーが2人以上なら確認画面で選び直せる）
  if(ui.pend.dp&&ui.pend.res!=='DP'){const occ=[1,2,3].filter(k=>S.bases[k]);if(occ.length)ui.pend.r[occ[occ.length-1]]=0;
    if(occ.length>1){render();openSheet('adv');}else commitBip();return;}
  if(askRunners(ui.pend.res,S.bases,S.outs)){render();openSheet('adv');}else commitBip();
}
function commitBip(){
  const p=ui.pend;if(!p)return;
  // フライ・ライナーで三塁ランナーがタッチアップして生還したら犠牲フライにする（規則9.08(d)）。
  // 自動で変えるのは、外野手（7〜9）を選んだときだけ。内野手や、野手を選んでいないときは、ランナーの確認で「犠牲フライにする」を選んだときだけ
  if((p.res==='FO'||p.res==='LO')&&p.b===0&&p.r&&p.r[3]===4&&ui.S.outs<2&&((p.f>=7&&p.f<=9)||p.sf===true))p.res='SF';
  const e={t:'bip',res:p.res,b:p.b};if(p.q)e.q=1;
  if(p.f)e.f=p.f;if(p.x!=null){e.x=Math.round(p.x);e.y=Math.round(p.y);}
  if(p.r&&Object.keys(p.r).length)e.r=p.r;
  ui.pend=null;ui.mode='idle';closeSheet();pushEv(e);
}
function saveLineup(){
  const g=games[ui.gid],d=ui.luDraft;if(!g||!d)return;const t=d.t,used={};
  for(const r of d.rows){if(r.p>=1&&r.p<=10){if(used[r.p]){toast(ut('lu.dupPos',{pos:POS[r.p]}));return;}used[r.p]=1;}}
  const seenN={},seenNo={};for(const r of d.rows){const n=String(r.n||'').trim(),no=digits(r.no);
    if(n){if(seenN[n]){toast(ut('lu.dupName',{name:n}));return;}seenN[n]=1;}if(no){if(seenNo[no]){toast(ut('lu.dupNo',{no}));return;}seenNo[no]=1;}}
  const sp=String(d.sp||'').trim().slice(0,20),dh=!d.rows.some(r=>r.p===1);
  const rows=d.rows.map(r=>{const o={n:String(r.n||'').trim().slice(0,20),p:r.p|0,no:digits(r.no).slice(0,3)};if(r.pid&&o.n)o.pid=String(r.pid);return o;});
  g.teams=[ui.S.teams[0],ui.S.teams[1]];g.teams[t]=(String(d.name||'').trim()||g.teams[t]).slice(0,20);
  if(d.fix){
    const L=[0,1].map(x=>((g.lu&&g.lu[x]&&g.lu[x].length)?g.lu[x]:defaultLineup()).map(p=>{const o={n:String(p.n||''),p:p.p|0,no:String(p.no||'')};if(p.pid)o.pid=String(p.pid);return o;}));
    L[t]=rows;g.lu=L;g.sp=[(g.sp&&g.sp[0])||'',(g.sp&&g.sp[1])||''];g.sp[t]=dh?sp:'';
    g.upd=Date.now();ui.luDraft=null;toast(save(ui.gid)?ut('lu.fixSaved'):ut('save.notSavedRetry'));render();numberOffer(rows);return;
  }
  if(!(g.ev||[]).length){g.lu=[ui.S.lu[0],ui.S.lu[1]];g.lu[t]=rows;g.sp=[(g.sp&&g.sp[0])||'',(g.sp&&g.sp[1])||''];g.sp[t]=dh?sp:'';}
  else{const cur=ui.S.lu[t],subs=[];for(let i=cur.length;i>rows.length;i--)subs.push({t:'drop',tm:t,i:i-1});const wp=o=>{if(o.pid)o.pid=String(o.pid);else delete o.pid;return o;};
    rows.forEach((r,i)=>{if(!cur[i])subs.push(wp({t:'add',tm:t,n:r.n,p:r.p,no:r.no,pid:r.pid}));else if(cur[i].n!==r.n||cur[i].p!==r.p||(cur[i].no||'')!==r.no||(cur[i].pid||'')!==(r.pid||''))subs.push(wp({t:'sub',tm:t,i,n:r.n,p:r.p,no:r.no,pid:r.pid}));});
    if(dh&&sp&&sp!==ui.S.pit[t])subs.push({t:'pc',tm:t,n:sp});
    if(ui.ins!=null){g.ev=g.ev.slice();g.ev.splice(ui.ins,0,...subs);ui.ins+=subs.length;ui.insN=(ui.insN||0)+subs.length;}else g.ev=g.ev.concat(subs);}
  const live=(g.ev||[]).length>0;g.upd=Date.now();ui.luDraft=null;ui.redo=[];const ok=save(ui.gid);
  if(live&&ui.luFrom==='score'){ui.luFrom='';ui.tab='score';}
  toast(!ok?ut('save.notSavedRetry'):live?ut('lu.subSaved'):ut('lu.saved'));render();numberOffer(rows);
}

/* ---------- events ---------- */
const acts={
  new(){const ts=ownOptions().map(o=>o.v),last=prefs().team;
    // 前回の選択（以前の版は名簿のチームID）を引き継ぐ。区分が消えていれば同じクラブの最初の区分
    const f=ts.indexOf(last)>=0?last:(ts.find(v=>v.split('|')[0]===poolOf(String(last).split('|')[0]))||ts[0]||'');ui.ng={team:f};openSheet('new');},
  'ng-team'(el){keepNg();ui.ng.team=el.dataset.v;renderSheet();},
  gset(){const g=games[ui.gid];if(!g||!ui.canWrite)return;const t=g.teams||[];
    ui.gs={mode:quickMode(g)?'pa':'pitch',inn:regInn(g),plim:+g.plim||0,t0:t[0]||'',t1:t[1]||'',date:g.date||today(),name:g.name||''};openSheet('gset');},
  'gs-mode'(el){ui.gs.mode=el.dataset.v;document.querySelectorAll('[data-act="gs-mode"]').forEach(b=>b.classList.toggle('on',b===el));},
  'gs-swap'(){const g=games[ui.gid];if(!g||(g.ev||[]).length)return;const a=$('#gs-away').value,b=$('#gs-home').value;swapSides(g);delete g.tbd;save(ui.gid);ui.gs.t0=b;ui.gs.t1=a;renderSheet();render();renderSheet();
    toast(ut('gset.swapped',{away:b||ET.away,home:a||ET.home}));},
  'gs-plim'(el){ui.gs.plim=+el.dataset.v;document.querySelectorAll('[data-act="gs-plim"]').forEach(b=>b.classList.toggle('on',b===el));},
  'gs-inn'(el){ui.gs.inn=+el.dataset.v;document.querySelectorAll('[data-act="gs-inn"]').forEach(b=>b.classList.toggle('on',b===el));},
  'gs-ok'(){const g=games[ui.gid];if(!g)return;const v=id=>$(id).value.trim();
    g.inn=ui.gs.inn;g.mode=ui.gs.mode;g.plim=ui.gs.plim||undefined;setPrefs({inn:g.inn,mode:g.mode,plim:ui.gs.plim||0});g.teams=[(v('#gs-away')||ET.away).slice(0,20),(v('#gs-home')||ET.home).slice(0,20)];
    g.date=v('#gs-date')||g.date;g.name=v('#gs-name').slice(0,30);g.upd=Date.now();
    ui.luDraft=null;closeSheet();toast(save(ui.gid)?ut('gset.saved'):ut('save.notSavedRetry'));render();},
  'new-ok'(){
    const ng=ui.ng||{},oe=$('#ng-own'),own=((oe?oe.value:ownName(ng.team))||'').trim().slice(0,20)||ut('new.ownDefault'),opp=$('#ng-opp').value.trim().slice(0,20)||ut('new.oppDefault'),pf=prefs();
    if(ng.team)setPrefs({team:ng.team});else if(oe&&oe.value.trim())setPrefs({own:own});
    const [pool,sq]=String(ng.team||'').split('|');
    closeSheet();createGame(own,opp,today(),'',pf.inn,[pool||'',''],pf.mode,true);if(sq&&games[ui.gid]){games[ui.gid].sq=[sq,''];save(ui.gid);}render();
  },
  open(el){if(el.dataset.from==='p'&&ui.pv)ui.ret={view:'players',pv:Object.assign({},ui.pv)};else if(!el.dataset.from)ui.ret=null;ui.gid=el.dataset.id;ui.tab=el.dataset.from==='p'?'stats':'score';ui.redo=[];ui.luDraft=null;ui.mode='idle';render();window.scrollTo(0,0);},
  home(){navBack();},
  tab(el){ui.tab=el.dataset.tab;ui.mode='idle';ui.pend=null;ui.luDraft=null;ui.luFrom='';ui.luFix=false;render();},
  subs(){const S=ui.S;ui.luTeam=S&&!S.ended?1-S.half:ui.luTeam;ui.luFix=false;ui.luDraft=null;ui.luFrom='score';ui.tab='lineup';ui.mode='idle';render();window.scrollTo(0,0);},
  pitch(el){if(canInput())pushEv({t:'p',k:el.dataset.k});},
  hbp(){if(canInput())pushEv({t:'hbp'});},
  undo(){undo();},redo(){redo();},
  bip(){if(canInput())openSheet('res');},
  qres(el){if(!canInput())return;const r=el.dataset.res;if(r==='BB'||r==='HBP'||r==='K'){pushEv({t:'pa',k:r});return;}
    if(r==='DP'){ui.dpq=1;openSheet('dpk');return;}
    ui.pend={res:r,q:1,f:0,x:null,y:null,b:0,r:{}};ui.mode='place';render();const f=$('#field');if(f&&f.scrollIntoView)f.scrollIntoView({block:'nearest'});},
  res(el){if(el.dataset.res==='DP'){ui.dpq=0;openSheet('dpk');return;}
    if(ui.pend&&ui.pend.pre){ui.pend.res=el.dataset.res;delete ui.pend.pre;closeSheet();afterPlace();return;}
    ui.pend={res:el.dataset.res,f:0,x:null,y:null,b:0,r:{}};closeSheet();ui.mode='place';render();
    const f=$('#field');if(f&&f.scrollIntoView)f.scrollIntoView({block:'nearest'});},
  dpk(el){const v=el.dataset.v;
    if(ui.pend&&ui.pend.pre){ui.pend.res=v;ui.pend.dp=1;delete ui.pend.pre;closeSheet();afterPlace();return;}
    ui.pend={res:v,dp:1,f:0,x:null,y:null,b:0,r:{}};if(ui.dpq)ui.pend.q=1;ui.dpq=0;closeSheet();ui.mode='place';render();
    const f=$('#field');if(f&&f.scrollIntoView)f.scrollIntoView({block:'nearest'});},
  'place-f'(el){const f=+el.dataset.f;ui.pend.f=f;ui.pend.x=FP[f][0];ui.pend.y=FP[f][1];afterPlace();},
  'place-skip'(){afterPlace();},
  'place-cancel'(){ui.pend=null;ui.mode='idle';render();},
  dest(el){const v=+el.dataset.v,tg=ui.sheet==='edit'?ui.ed.e:ui.pend;if(el.dataset.who==='b')tg.b=v;else tg.r[el.dataset.who]=v;renderSheet();},
  'adv-ok'(){if(!destConflict(ui.pend.b,ui.pend.r))commitBip();},
  'adv-sf'(el){ui.pend.sf=el.dataset.v==='1';renderSheet();},
  'adv-cancel'(){ui.pend=null;closeSheet();render();},
  runner(){openRun();},
  'rs-from'(el){ui.rs.from=+el.dataset.v;ui.rs.to=-1;ui.rs.why='';fixRs();renderSheet();},
  'rs-to'(el){ui.rs.to=+el.dataset.v;ui.rs.why='';fixRs();renderSheet();},
  'rs-k'(el){ui.rs.k=el.dataset.v;renderSheet();},
  'rs-go'(el){const r=ui.rs;if(r.to===-1)return;closeSheet();pushEv({t:'run',k:el.dataset.v,from:r.from,to:r.to});},
  async share(){const g=games[ui.gid];if(!g)return;
    const code=await pack({id:ui.gid,g:{tbd:g.tbd,name:g.name,date:g.date,inn:g.inn,mode:g.mode,rt:g.rt,sp:g.sp,teams:g.teams,lu:g.lu,ev:g.ev,created:g.created,upd:g.upd}});
    ui.shareUrl=location.href.split('#')[0]+'#g='+code;openSheet('share');},
  line(){const g=games[ui.gid];if(!g)return;const t=lineText(g,ui.S||replay(g));
    if(SHARE_MODE!=='line'){shareNews(t);return;}
    // コピーを先に始め（待たない）、LINEの「送信先を選ぶ」画面もすぐ開く
    // （スマホのLINEアプリ。文が入った状態で開く）。知らせはコピーの結果で分ける
    const cp=(window.DTShare&&typeof window.DTShare.copy==='function')?window.DTShare.copy(t):copyText(t);
    const w=window.open('https://line.me/R/share?text='+encodeURIComponent(t),'_blank');if(w){try{w.opener=null;}catch(e){}}
    cp.then(ok=>toast(ok
      ?(w?ut('line.opened'):ut('line.copied'))
      :(w?ut('line.openedNoCopy')
         :ut('line.copyFail'))));},
  'share-send'(){const S=ui.S;const data={title:ut('share.sendTitle',{away:S.teams[0],r0:S.R[0],r1:S.R[1],home:S.teams[1]}),url:ui.shareUrl};
    const failed=()=>toast((window.DTShare&&typeof window.DTShare.message==='function')
      ?window.DTShare.message('shareFailed',UI_LANG):ut('share.failed'));
    if(window.DTShare&&typeof window.DTShare.share==='function'){
      window.DTShare.share(data).then(r=>{if(r==='failed'||r==='unsupported')failed();});
    }else{try{navigator.share(data).catch(e=>{if(!(e&&e.name==='AbortError'))failed();});}catch(e){failed();}}},
  'share-copy'(){const t=$('#sh-url');const done=()=>toast(ut('share.copied'));
    if(window.DTShare&&typeof window.DTShare.copy==='function'){
      // コピーできなかったときは、リンクの欄を選んだまま残す（長押しでコピーできるように）
      window.DTShare.copy(ui.shareUrl,{fallbackElement:t}).then(ok=>ok?done():toast(ut('share.copyHold')));
    }else{
      try{navigator.clipboard.writeText(ui.shareUrl).then(done,()=>{t.focus();t.select();toast(ut('share.copyHold'));});}
      catch(e){t.focus();t.select();toast(ut('share.copyHold'));}}},
  async backup(){const r=await saveBackup();if(r)render();},
  async 'backup-legacy'(){await saveLegacyBackup();},
  'save-retry'(){if(ui.save==='ok'){toast(ut('save.ok'));return;}retryN=0;if(ui.local)saveLocal();else Object.keys(games).forEach(id=>{if(dirty[id]&&!busy[id])flush(id);});toast(ui.save==='ok'?ut('save.done'):ut('save.still'));},
  async 'save-html'(){const g=games[ui.gid];if(!g)return;
    const blob=new Blob([resultDocHTML(ui.gid,g)],{type:'text/html'});
    const name='tapscore-'+(g.date||today())+'-'+ui.gid.slice(-5)+'.html';
    saveToast(await saveFile(blob,name),ut('doc.saved'),ut('doc.failed'));},
  async img(){toast(ut('img.making'));try{await buildImage();openSheet('img');}catch(e){toast(ut('img.fail'));}},
  async 'img-save'(){const r=await saveFile(ui.img.file,ui.img.name);if(r===false)toast(ut('img.hold'));},
  'img-share'(){const data={files:[ui.img.file],title:'TapScore'};
    const failed=()=>toast((window.DTShare&&typeof window.DTShare.message==='function')
      ?window.DTShare.message('shareFailed',UI_LANG):ut('share.failed'));
    if(window.DTShare&&typeof window.DTShare.share==='function'){
      window.DTShare.share(data).then(r=>{if(r==='failed'||r==='unsupported')failed();});
    }else{try{navigator.share(data).catch(e=>{if(!(e&&e.name==='AbortError'))failed();});}catch(e){failed();}}},
  kd(){if(!canInput()||!kdOk(ui.S))return;const q=quickMode(games[ui.gid])&&!(ui.S.b+ui.S.s);pushEv(q?{t:'pa',k:'KD'}:{t:'pa',k:'KD',pk:'S'});},
  more(){openSheet('more');},
  'side-set'(el){const g=games[ui.gid];if(!g||(g.ev||[]).length)return;if(el.dataset.v==='1')swapSides(g);delete g.tbd;g.upd=Date.now();save(ui.gid);
    toast(ut('gset.sideSet',{away:g.teams[0],home:g.teams[1]}));render();},
  'mode-flip'(){const g=games[ui.gid];if(!g||!ui.canWrite)return;g.mode=quickMode(g)?'pitch':'pa';setPrefs({mode:g.mode});g.upd=Date.now();closeSheet();save(ui.gid);toast(quickMode(g)?ut('mode.pa'):ut('mode.pitch'));render();},
  tb(el){closeSheet();pushEv({t:'tb',n:+el.dataset.v});},
  'more-redo'(){closeSheet();redo();},
  demo(){const pid=ensureStory();if(!pid){toast(ut('sample.demoFail'));return;}endInsert();ui.gid=null;ui.view='players';ui.pv={team:sampleTeam(),pid,edit:false,sq:''};
    ui.cq={scope:'player',key:pid,q:'grow',free:'',feel:'',hide:true};ui.trB='obp';render();window.scrollTo(0,0);tourStart('demo');},
  'sample-del'(){const ids=Object.keys(games).filter(id=>games[id]&&games[id].sample);
    ui.conf={msg:ut('sample.delAsk',{n:ids.length}),yes:ut('sample.delYes'),fn(){
      const L=normClubs({clubs:clubsOut(CLUBS)}).filter(c=>!c.sample);if(!saveRoster(L)){toast(ut('sample.rosterFail'));return;}
      ids.forEach(id=>{delete games[id];});if(ui.local){if(!saveLocal()){toast(ut('sample.gamesFail'));return;}}else ids.forEach(id=>removeGame(id));
      toast(ut('sample.deleted'));render();}};openSheet('confirm');},
  tours(){openSheet('tours');},
  'all-games'(){ui.allGames=true;render();},
  'save-unsaved'(){const id=ui.unsavedGid;if(!games[id])return;const keep=ui.gid;ui.gid=id;acts['save-html']();ui.gid=keep;},
  'del-mode'(){ui.delMode=!ui.delMode;render();},
  plim(){if(!ui.canWrite)return;openSheet('plim');},
  'pl-set'(el){const g=games[ui.gid];if(!g)return;const v=+el.dataset.v;g.plim=v||undefined;g.upd=Date.now();setPrefs({plim:v});closeSheet();
    toast(save(ui.gid)?(v?ut('plim.saved',{n:v}):ut('plim.cleared')):ut('save.notSaved'));render();},
  'tour-go'(el){if(el.dataset.v==='demo'){closeSheet();acts.demo();return;}tourStart(el.dataset.v);},
  'sample-go'(el){closeSheet();makeSample(el.dataset.v==='1');render();window.scrollTo(0,0);},
  edit(el){if(!ui.canWrite)return;const g=games[ui.gid],ei=+el.dataset.ei,e=g&&g.ev&&g.ev[ei];if(!e||e.t==='end')return;
    const pre=replay(Object.assign({},g,{ev:g.ev.slice(0,ei)})),c=JSON.parse(JSON.stringify(e));
    if(c.t==='bip'){c.b=c.b|0;c.r=c.r||{};[1,2,3].forEach(k=>{if(pre.bases[k]){if(c.r[k]==null)c.r[k]=k;}else delete c.r[k];});}
    ui.ed={ei,e:c,pre};openSheet('edit');},
  'ed-res'(el){if((el.dataset.v==='SAC'&&!sacOk(ui.ed.pre))||(el.dataset.v==='SF'&&!sfOk(ui.ed.pre)))return;const e=ui.ed.e,d=defaults(el.dataset.v,ui.ed.pre.bases);e.res=el.dataset.v;e.b=d.b;e.r=d.r;delete e.rbi;renderSheet();},
  'ed-f'(el){const e=ui.ed.e,f=+el.dataset.v;if(f){e.f=f;e.x=FP[f][0];e.y=FP[f][1];}else{delete e.f;delete e.x;delete e.y;}renderSheet();},
  'ed-rbi'(el){const v=+el.dataset.v;if(v<0)delete ui.ed.e.rbi;else ui.ed.e.rbi=v;renderSheet();},
  'ed-to'(el){const e=ui.ed.e;e.to=+el.dataset.v;const outK=e.k==='CS'||e.k==='PO';if(e.to===0&&!outK)e.k='CS';if(e.to!==0&&outK)e.k='SB';renderSheet();},
  'ed-k'(el){ui.ed.e.k=el.dataset.v;renderSheet();},
  'ed-pa'(el){if(el.dataset.v==='KD'&&!kdOk(ui.ed.pre))return;const pk=ui.ed.e.pk;ui.ed.e={t:'pa',k:el.dataset.v};if(pk)ui.ed.e.pk=pk;renderSheet();},
  'ed-pk'(el){if(el.dataset.v==='KD'){if(!kdOk(ui.ed.pre))return;ui.ed.e={t:'pa',k:'KD',pk:'S'};renderSheet();return;}const v=el.dataset.v;ui.ed.e=v==='D'?{t:'hbp'}:{t:'p',k:v};renderSheet();},
  'ed-save'(){const g=games[ui.gid],d=ui.ed,e=d.e;
    if(e.t==='sub'||e.t==='add'||e.t==='pc'){const n=$('#ed-n');if(n&&n.value.trim()!==String(e.n||'')){e.n=n.value.trim().slice(0,20);const gg=games[ui.gid],pl=gg&&e.tm!=null?rosterFind((gg.rt||[])[e.tm],e.n):null;if(pl)e.pid=pl.id;else delete e.pid;}const no=$('#ed-no');if(no)e.no=digits(no.value).slice(0,3);const ps=$('#ed-p');if(ps)e.p=+ps.value;}
    if(e.t==='bip'){if(destConflict(e.b,e.r))return;if(!Object.keys(e.r).length)delete e.r;}
    if(kdEditBad(d)){toast(ut('edit.kdBad'));return;}
    if(bipEditWhy(d)){toast(ut(bipEditWhy(d)));return;}
    applyEdit(g.ev.slice(0,d.ei).concat([e],g.ev.slice(d.ei+1)),ut('edit.saved'));},
  'ins-here'(){const d=ui.ed;if(!d)return;ui.ins=d.ei;ui.insN=0;ui.redo=[];closeSheet();ui.tab='score';ui.mode='idle';ui.pend=null;render();window.scrollTo(0,0);
    toast(ut('edit.insertStart'));},
  'ins-done'(){endInsert();ui.tab='log';render();},
  'ed-del'(){const g=games[ui.gid],d=ui.ed;applyEdit(g.ev.slice(0,d.ei).concat(g.ev.slice(d.ei+1)),ut('edit.deleted'));},
  'ed-undo'(){const b=ui.editBackup,g=games[ui.gid];if(!b||!g||b.gid!==ui.gid)return;g.ev=b.ev;g.upd=Date.now();ui.editBackup=null;ui.redo=[];save(ui.gid);toast(ut('edit.undone'));render();},
  end(){ui.endWhy=regInn(games[ui.gid])>ui.S.inn?'time':'reg';openSheet('end');},
  dec(){const S=ui.S,d=S.dec||{W:null,L:null,S:null,H:[]};ui.dec={W:d.W||'',L:d.L||'',S:d.S||'',H:d.H.slice()};openSheet('dec');},
  'dec-pick'(el){ui.dec[el.dataset.k]=el.dataset.v;renderSheet();},
  'dec-h'(el){const k=el.dataset.v,a=ui.dec.H,i=a.indexOf(k);if(i>=0)a.splice(i,1);else a.push(k);renderSheet();},
  'dec-ok'(){const g=games[ui.gid];if(!g)return;const d=ui.dec;if(d.W&&d.W===d.S){toast(ut('dec.sameWS'));return;}
    g.decFix={W:d.W||null,L:d.L||null,S:d.S||null,H:d.H.slice()};g.upd=Date.now();closeSheet();save(ui.gid);toast(ut('dec.saved'));render();},
  'dec-auto'(){const g=games[ui.gid];if(!g)return;delete g.decFix;g.upd=Date.now();closeSheet();save(ui.gid);toast(ut('dec.autoDone'));render();},
  'end-why'(el){ui.endWhy=el.dataset.v;document.querySelectorAll('[data-act="end-why"]').forEach(b=>b.classList.toggle('on',b===el));},
  'end-ok'(){closeSheet();pushEv({t:'end',why:ui.endWhy||'reg'});},
  del(el){const id=el.dataset.id,g=games[id];if(!g||!ui.canWrite)return;const t=g.teams||[];
    ui.conf={msg:ut('game.deleteAsk',{date:fmtDate(g.date),away:t[0]||ET.away,home:t[1]||ET.home}),yes:ut('game.deleteYes'),fn(){removeGame(id);render();}};openSheet('confirm');},
  'conf-alt'(){const fn=ui.conf&&ui.conf.altfn;closeSheet();if(fn)fn();},
  'conf-no'(){const fn=ui.conf&&ui.conf.nofn;closeSheet();if(fn)fn();},
  'conf-ok'(){const fn=ui.conf&&ui.conf.fn;closeSheet();if(fn)fn();},
  'sheet-close'(){if(ui.pend&&ui.pend.pre)ui.pend=null;closeSheet();if(ui.needRender)render();},
  'stat-team'(el){ui.statTeam=+el.dataset.t;render();},
  'lu-team'(el){ui.luTeam=+el.dataset.t;ui.luDraft=null;render();},
  roster(){ui.gid=null;ui.view='roster';ui.rd=null;render();window.scrollTo(0,0);},
  players(){ui.view='players';ui.pv={team:'',pid:null,edit:false};render();window.scrollTo(0,0);},
  'p-home'(){navBack();},
  'p-team'(el){ui.pv.team=el.dataset.v;ui.pv.sq='';render();},
  'p-sq'(el){ui.pv.sq=el.dataset.v;ui.trBi=ui.trPi=null;render();},
  cq(el){const f=$('#cq-free');if(f)ui.cq.free=f.value;ui.cq.q=el.dataset.v;ui.cq.edited=null;ui.cqMsg='';render();if(el.dataset.v==='free'){const t=$('#cq-free');if(t)t.focus();}},
  'cq-send'(){const f=$('#cq-free');if(f){ui.cq.free=f.value;if(ui.cqBuild&&ui.cq.edited==null)ui.cqText=ui.cqBuild();}if(ui.cq.q==='free'&&!String(ui.cq.free||'').trim()){toast(ut('cq.needFree'));return;}
    const ta=$('#cq-text'),t=ta?ta.value:(ui.cqText||''),cp=(window.DTShare&&typeof window.DTShare.copy==='function')?window.DTShare.copy(t):copyText(t),say=m=>{ui.cqMsg=m;const e=$('.consult .aimsg');if(e)e.textContent=m;};
    const canSend=!!navigator.share&&!(window.claude&&window.claude.use)&&matchMedia('(pointer:coarse)').matches;
    if(canSend){
      // 共有はボタンを押したその流れの中で始める（コピーの完了を待たない）
      if(window.DTShare&&typeof window.DTShare.share==='function'){window.DTShare.share({text:t}).then(async r=>{
        if(r==='shared')say((await cp)?ut('cq.sentCopied'):'');
        else if(r==='cancelled')say((await cp)?ut('cq.copied'):'');
        else say((await cp)?ut('cq.copiedPaste'):ut('cq.hold'));});return;}
      // shared/share.v1.js が読み込めないときの予備（今までの共有処理）
      navigator.share({text:t}).then(async()=>say((await cp)?ut('cq.sentCopied'):''),
        async e=>{if(e&&e.name==='AbortError'){say((await cp)?ut('cq.copied'):'');return;}say((await cp)?ut('cq.copiedPaste'):ut('cq.hold'));});return;}
    // パソコン：文章が入った状態でChatGPTを開く（長い文章も渡せる「#?q=」の形）
    const w=window.open('https://chatgpt.com/#?q='+encodeURIComponent(t),'_blank');if(w){try{w.opener=null;}catch(e){}}
    cp.then(ok=>say(w?ut('cq.gptOpened'):ok?ut('cq.copiedPaste'):ut('cq.select')));},
  'tr-m'(el){const k=el.dataset.kind==='bat'?'trB':'trP';ui[k]=el.dataset.v;ui[k+'i']=null;render();},
  'tr-pt'(el){const k=el.dataset.kind==='bat'?'trB':'trP';ui[k+'i']=+el.dataset.i;const y=window.scrollY;render();window.scrollTo(0,y);},
  'p-open'(el){ui.cq=null;ui.trBi=ui.trPi=null;ui.pv.pid=el.dataset.pid;ui.pv.edit=false;ui.pv.draft=null;render();window.scrollTo(0,0);},
  'p-back'(){navBack();},
  'p-goal-edit'(){ui.pv.edit=true;ui.pv.draft=null;render();const t=$('#p-goal');if(t)t.focus();},
  'p-goal-cancel'(){ui.pv.edit=false;ui.pv.draft=null;render();},
  'p-goal-save'(){const v=($('#p-goal').value||'').trim().slice(0,200),pid=ui.pv.pid,f=findPlayer(pid);if(!f)return;
    const L=normClubs({clubs:clubsOut(CLUBS)}),q=L.flatMap(c=>c.teams).flatMap(t=>t.players).find(x=>x.id===pid);
    if(v===q.goal){ui.pv.edit=false;ui.pv.draft=null;render();return;}
    // 前の課題は、取り組んだ期間といっしょに履歴に残す（書き直しても消えない）
    const now=Date.now();if(q.goal)(q.goalLog=q.goalLog||[]).push({text:q.goal,from:q.gupd||now,to:now});q.goal=v;q.gupd=v?now:0;
    if(!saveRoster(L)){ui.pv.draft=v;toast(ut('karte.goalSaveFail'));render();return;}   // 失敗：名簿は元のまま、入力は残す
    ui.pv.edit=false;ui.pv.draft=null;toast(v?ut('karte.goalSaved')+(q.goalLog&&q.goalLog.length?ut('karte.goalSavedLog'):''):ut('karte.goalDone'));render();},
  'k-open'(el){ui.cq=null;ui.ret={gid:ui.gid,tab:ui.tab};ui.gid=null;ui.view='players';const f=findPlayer(el.dataset.pid);ui.pv={team:f?f.t.id:'',pid:el.dataset.pid,edit:false};render();window.scrollTo(0,0);},
  'k-setrt'(){const g=games[ui.gid];const own=g&&CLUBS.length?[0,1].find(t=>allTeams().some(x=>gameName(x.t.id)===(g.teams||[])[t])):undefined;
    ui.luTeam=own!=null?own:0;ui.luDraft=null;ui.luFix=false;ui.tab='lineup';render();window.scrollTo(0,0);toast(ut('review.setRt'));},
  'rs-back'(){if(ui.rdDirty){ui.conf={msg:ut('rs.leaveAsk'),yes:ut('rs.leaveYes'),fn(){ui.rdDirty=false;navBack();}};openSheet('confirm');return;}navBack();},
  'rs-club'(el){ui.rdClub=el.dataset.v;const c=ui.rd.find(x=>x.id===ui.rdClub);ui.rdTeam=c&&c.teams[0]?c.teams[0].id:'';render();window.scrollTo(0,0);},
  'rs-addclub'(){const c=normClub({teams:[{id:uid('t'),name:'',players:[{number:'',name:'',nick:''}]}]},uid('c'));ui.rd.push(c);ui.rdClub=c.id;ui.rdTeam=c.teams[0].id;ui.rdDirty=true;render();const f=$('#rs-club');if(f)f.focus();},
  'rs-delclub'(){const c=ui.rd.find(x=>x.id===ui.rdClub);if(!c)return;
    if(c.teams.some(t=>t.players.some(p=>p.id&&ui.rdUsed&&ui.rdUsed.has(p.id)))){toast(ut('rs.clubUsed'));return;}
    ui.conf={msg:ut('rs.delClubAsk',{club:c.clubName||ut('rf.noClub'),teams:c.teams.length,n:clubPlayers(c)}),yes:ut('rs.delYes'),fn(){ui.rd=ui.rd.filter(x=>x!==c);const f=ui.rd[0];ui.rdClub=f?f.id:'';ui.rdTeam=f&&f.teams[0]?f.teams[0].id:'';ui.rdDirty=true;render();}};openSheet('confirm');},
  'rs-team'(el){ui.rdTeam=el.dataset.v;render();},
  'rs-addteam'(){const c=ui.rd.find(x=>x.id===ui.rdClub);if(!c)return;const id=uid('t');c.teams.push({id,name:'',players:[{number:'',name:'',nick:''}]});ui.rdTeam=id;ui.rdDirty=true;render();const f=$('#rs-tname');if(f)f.focus();},
  'rs-delteam'(){const c=ui.rd.find(x=>x.id===ui.rdClub),t=c&&c.teams.find(x=>x.id===ui.rdTeam);if(!t)return;
    if(t.players.some(p=>p.id&&ui.rdUsed&&ui.rdUsed.has(p.id))){toast(ut('rs.teamUsed'));return;}ui.conf={msg:ut('rs.delTeamAsk',{team:t.name||ut('rs.noTeamName'),n:t.players.filter(p=>p.name).length}),yes:ut('rs.delYes'),fn(){c.teams=c.teams.filter(x=>x!==t);ui.rdTeam=c.teams[0]?c.teams[0].id:'';ui.rdDirty=true;render();}};openSheet('confirm');},
  'rs-addrow'(){const c=ui.rd.find(x=>x.id===ui.rdClub),t=c&&c.teams.find(x=>x.id===ui.rdTeam);if(!t)return;t.players.push({number:'',name:'',nick:''});ui.rdDirty=true;render();const f=document.querySelector('[data-rs="number"][data-i="'+(t.players.length-1)+'"]');if(f)f.focus();},
  'rs-delrow'(el){const c=ui.rd.find(x=>x.id===ui.rdClub),t=c&&c.teams.find(x=>x.id===ui.rdTeam);if(!t)return;const p=t.players[+el.dataset.i];
    if(p&&p.id&&ui.rdUsed&&ui.rdUsed.has(p.id)){toast(ut('rs.rowUsed'));return;}t.players.splice(+el.dataset.i,1);ui.rdDirty=true;render();},
  'rs-sq-add'(){const c=ui.rd.find(x=>x.id===ui.rdClub),i=$('#rs-sq');if(!c||!i)return;const v=i.value.trim().slice(0,12);if(!v)return;
    if(c.squads.indexOf(v)<0)c.squads.push(v);ui.rdDirty=true;render();const j=$('#rs-sq');if(j)j.focus();},
  'rs-sq-del'(el){const c=ui.rd.find(x=>x.id===ui.rdClub);if(!c)return;c.squads.splice(+el.dataset.i,1);ui.rdDirty=true;render();toast(ut('rs.sqDeleted'));},
  'rs-merge'(el){const c=ui.rd.find(x=>x.id===ui.rdClub),t=c&&c.teams[0];if(!t)return;const a=t.players.find(x=>x.id===el.dataset.a),b=t.players.find(x=>x.id===el.dataset.b);if(!a||!b)return;
    ui.conf={msg:ut('rs.mergeAsk',{name:a.name,no:digits(a.number)||digits(b.number)||ut('sheet.none')}),yes:ut('rs.mergeYes'),fn(){
      if(!digits(a.number))a.number=b.number;if(!a.nick)a.nick=b.nick;if(!a.goal&&b.goal){a.goal=b.goal;a.gupd=b.gupd;}if(b.goalLog&&b.goalLog.length)a.goalLog=(a.goalLog||[]).concat(b.goalLog);
      a.left=a.left&&b.left;if(b.id)c.pidAlias[b.id]=a.id;t.players.splice(t.players.indexOf(b),1);ui.rdDirty=true;render();toast(ut('rs.merged'));}};openSheet('confirm');},
  'rs-leave'(el){const c=ui.rd.find(x=>x.id===ui.rdClub),t=c&&c.teams.find(x=>x.id===ui.rdTeam);if(!t)return;const p=t.players[+el.dataset.i];if(!p)return;
    p.left=!p.left;ui.rdDirty=true;render();toast(p.left?ut('rs.leftDone',{name:p.name||ut('rs.thisPlayer')}):ut('rs.backDone',{name:p.name||ut('rs.thisPlayer')}));},
  'rs-save'(){const D=ui.rd.filter(c=>c.clubName.trim()||clubPlayers(c)||c.teams.some(t=>t.players.some(p=>p.id&&ui.rdUsed&&ui.rdUsed.has(p.id)))),names={};
    // 記録がある選手の名前は空にさせない（名前が空の行は保存で落ちるので、実質の削除になる）
    for(const c of ui.rd)for(const t of c.teams)for(const p of t.players){if(p.id&&ui.rdUsed&&ui.rdUsed.has(p.id)&&!String(p.name||'').trim()){const o=findPlayer(p.id);
      toast(ut('rs.nameRequired',{who:o?ut('rs.namedPlayer',{name:o.p.name}):ut('rs.numberedPlayer',{no:p.number||ut('sheet.none')})}));return;}}
    for(const c of D){const nm=c.clubName.trim();if(nm){if(names[nm]){toast(ut('rs.dupClub',{name:nm}));return;}names[nm]=1;}
      for(const t of c.teams){const nums={};for(const p of t.players){const n=digits(p.number);if(n&&p.name.trim()){if(nums[n]){toast(ut('rs.dupNo',{where:(c.clubName||'')+(t.name?' '+t.name:''),no:n,a:nums[n],b:p.name.trim()}));return;}nums[n]=p.name.trim();}}}}
    // 名前を直す前に、古い試合（pidなし）を今の名前で選手につないでおく
    const st=stampAll();if(st.length){if(ui.local){if(!saveLocal()){toast(ut('rs.gamesSaveFail'));return;}}else st.forEach(save);}
    D.forEach(c=>{const o=CLUBS.find(x=>x.id===c.id);if(!o)return;const before={};o.teams.forEach(t=>t.players.forEach(p=>{before[p.id]=digits(p.number);}));
      if(c.teams.some(t=>t.players.some(p=>p.id&&before[p.id]!=null&&before[p.id]!==digits(p.number))))c.numAt=Date.now();});
    if(!saveRoster(D)){toast(ut('rs.saveFail'));return;}
    ui.rd=null;ui.rdDirty=false;toast(ut('rs.saved',{clubs:CLUBS.length,teams:teamCount(),n:rosterCount()}));render();},
  async 'rs-export'(){const c=ui.rd.find(x=>x.id===ui.rdClub);if(!c)return;saveToast(await saveFile(new Blob([rosterCSV(rosterOut(c))],{type:'text/csv;charset=utf-8'}),rosterFileName(c)),ut('rs.exported',{club:c.clubName||ut('rs.exportClub')}),ut('rs.exportFail'));},
  'lu-rt'(el){const g=games[ui.gid];if(!g||!ui.canWrite)return;g.rt=[(g.rt||[])[0]||'',(g.rt||[])[1]||''];g.rt[ui.luTeam]=el.dataset.v;stampGame(g);g.upd=Date.now();ui.luDraft=null;save(ui.gid);render();},
  // 試合の区分（Aチームなど）。チーム名が自動で付けた名前のままなら、区分に合わせて直す
  'lu-sq'(el){const g=games[ui.gid];if(!g||!ui.canWrite)return;const t=ui.luTeam,old=squadOf(g,t),v=el.dataset.v,base=gameName(g.rt[t]);
    g.sq=[(g.sq||[])[0]||'',(g.sq||[])[1]||''];g.sq[t]=v;if(base&&g.teams&&(g.teams[t]===base+(old?' '+old:'')||g.teams[t]===base))g.teams[t]=(base+(v?' '+v:'')).slice(0,20);
    g.upd=Date.now();ui.luDraft=null;save(ui.gid);render();},
  'lu-pick'(el){const d=ui.luDraft,g=games[ui.gid];if(!d||!g)return;const rt=(g.rt||[])[d.t]||'',pl=rosterFind(rt,el.dataset.v);if(!pl)return;
    let i=d.rows.findIndex(r=>!String(r.n||'').trim());if(i<0){if(d.rows.length>=25)return;d.rows.push({n:'',p:0,no:''});i=d.rows.length-1;}
    d.rows[i].n=pl.name;d.rows[i].no=digits(pl.number);d.rows[i].pid=pl.id;d.rows[i].autoN=false;d.rows[i].autoNo=true;render();},   // 候補から選んだ名前は、背番号を打ち直しても消さない（大会で番号が変わったとき）
  'lu-prev'(){const d=ui.luDraft,g=games[ui.gid];if(!d||!g)return;const pv=prevLineup(g,d.t,(g.rt||[])[d.t]||'');if(!pv)return;
    d.rows=pv.g.lu[pv.x].map(p=>{const pid=rp(String(p.pid||'')),f=findPlayer(pid);
      // 前回の打順は、名簿の今の背番号で入れる（大会で番号が変わっていても名簿に合わせる）
      return {n:String(p.n||''),p:p.p|0,no:f&&digits(f.p.number)!==''?digits(f.p.number):String(p.no||''),pid};});
    if(!d.rows.some(r=>r.p===1))d.sp=String((pv.g.sp&&pv.g.sp[pv.x])||'');
    toast(ut('lu.prevDone'));render();},
  'lu-add'(){if(ui.luDraft.rows.length<25)ui.luDraft.rows.push({n:'',p:0});render();},
  'lu-del'(){const d=ui.luDraft;if(!d||d.rows.length<=1)return;const i=d.rows.length-1,r=d.rows[i];
    const batted=(d.fix||(games[ui.gid].ev||[]).length)&&ui.S&&[...ui.S.bst[d.t].values()].some(x=>x.i===i&&x.pa>0);
    const go=()=>{d.rows.pop();render();};
    if(batted&&i<d.base){ui.conf={msg:ut('lu.delAsk',{n:i+1,name:r.n||'',how:d.fix?ut('lu.delFix'):ut('lu.delLive')}),yes:ut('lu.delYes'),fn:go};openSheet('confirm');}else go();},
  'lu-save'(){saveLineup();},
  'lu-fix'(el){ui.luFix=el.dataset.v==='1';ui.luDraft=null;render();},
  'lu-back'(){ui.luDraft=null;ui.luFrom='';ui.tab='score';render();}
};
document.addEventListener('click',ev=>{
  const el=ev.target.closest('[data-act]');
  if(!el)return;   // 外側を押したときは shared/popup.v1.js が決める
  if(el.disabled)return;const a=el.dataset.act;
  if(a==='pitch'||a==='hbp'||a==='undo'||a==='bip'||a==='qres'||a==='kd'){const now=Date.now();if(now-(ui.tapAt||0)<300)return;ui.tapAt=now;}
  const fn=acts[a];if(fn)fn(el);
});
document.addEventListener('change',ev=>{const el=ev.target;if(el&&el.id==='cq-hide'&&ui.cq){ui.cq.hide=el.checked;ui.cq.edited=null;const f=$('#cq-free');if(f)ui.cq.free=f.value;render();return;}if(el&&el.id==='rsin'){const f=el.files&&el.files[0];el.value='';readRosterFile(f);return;}if(el&&el.id==='bkin'){const f=el.files&&el.files[0];el.value='';restoreBackup(f);return;}if(el&&el.id==='imp'){const f=el.files&&el.files[0];el.value='';importReaderFile(f);return;}if(el&&el.id==='fin'){const f=el.files&&el.files[0];el.value='';openAnyFile(f);}});
document.addEventListener('input',ev=>{
  const el=ev.target;
  if(el.dataset&&el.dataset.rs&&ui.rd){const k=el.dataset.rs,R=ui.rd.find(c=>c.id===ui.rdClub);if(!R)return;const t=R.teams.find(x=>x.id===ui.rdTeam);ui.rdDirty=true;
    if(k==='club'){R.clubName=el.value;const ch=document.querySelector('[data-act="rs-club"][data-v="'+R.id+'"]');if(ch)ch.textContent=el.value||ut('roster.noClubName');}else if(k==='alias')R.aliases=el.value.split(/[、,，]/).map(x=>x.trim()).filter(Boolean);
    else if(k==='opp')R.opponents=el.value.split('\n').map(x=>x.trim()).filter(Boolean);else if(k==='tname'&&t)t.name=el.value;
    else if(t&&t.players[+el.dataset.i])t.players[+el.dataset.i][k]=k==='number'?digits(el.value):el.value;
    return;}
  if((el.id==='cq-free'||el.id==='cq-feel')&&ui.cq){if(el.id==='cq-free')ui.cq.free=el.value;else ui.cq.feel=el.value;
    if(ui.cqBuild){ui.cqText=ui.cqBuild();const ta=$('#cq-text');if(ta&&ui.cq.edited==null)ta.value=ui.cqText;}return;}
  if(el.id==='cq-text'&&ui.cq){ui.cq.edited=el.value;return;}   // 質問文を自分で直したら、その文章を送る
  if(!el.dataset||!el.dataset.lu||!ui.luDraft)return;
  if(el.dataset.lu==='team')ui.luDraft.name=el.value;
  else if(el.dataset.lu==='sp')ui.luDraft.sp=el.value;
  else{const r=ui.luDraft.rows[+el.dataset.i];if(!r)return;const i=+el.dataset.i,rt=((games[ui.gid]||{}).rt||[])[ui.luDraft.t]||'';
    // 名簿から自動で入れた値（autoN：背番号から入れた名前、autoNo：名前から入れた背番号）は、打ち直すたびに入れ直す。
    // 自分で打った名前・背番号は上書きしない。2桁の背番号も1桁目で決めつけない。
    if(el.dataset.lu==='n'){r.n=el.value;r.autoN=false;const pl=rosterFind(rt,el.value),ne=$('#lu-no-'+i);r.pid=pl?pl.id:'';
      if(pl){if(pl.name!==el.value){r.n=pl.name;el.value=pl.name;}if(digits(pl.number)&&(!r.no||r.autoNo||r.no===digits(pl.number))){r.no=digits(pl.number);r.autoNo=true;if(ne)ne.value=r.no;}}
      else if(r.autoNo){r.no='';r.autoNo=false;if(ne)ne.value='';}}
    else if(el.dataset.lu==='no'){r.no=digits(el.value);r.autoNo=false;
      if(!String(r.n||'').trim()||r.autoN){const gg=games[ui.gid],pl=r.no?rosterFind(rt,'',r.no,squadOf(gg,ui.luDraft.t)):null,ne=$('#lu-n-'+i);
        if(pl){r.n=pl.name;r.autoN=true;r.pid=pl.id;}else{if(r.autoN){r.n='';r.autoN=false;r.pid='';}if(r.no&&sameNoCount(rt,r.no)>1)toast(ut('lu.sameNo',{no:r.no}));}
        if(ne)ne.value=r.n;}}
    else{const old=r.p,v=+el.value;r.p=v;const o=v?ui.luDraft.rows.find(x=>x!==r&&x.p===v):null;if(o){o.p=old;toast(ut('lu.swapped',{name:o.n||ut('lu.thatPlayer'),pos:POS[old]?POS[old]:ut('edit.noPos')}));}render();}}
    luMarks();
});
const sheetCancel=()=>{if(ui.sheet==='adv')acts['adv-cancel']();else acts['sheet-close']();};
if(window.DTPopup){
  // 案内は作り直すことがあるので、開閉は tourStart・tourEnd から知らせる
  DTPopup.watch(document.createElement('div'),{isOpen:()=>ui.tour!=null,close:()=>tourEnd(),outside:false});
  // 開いた直後のタップ（グラウンドを押した指など）では閉じない
  DTPopup.watch($('#sheet'),{close:sheetCancel,outside:()=>!!$('#sheet .xclose')&&Date.now()-(ui.sheetAt||0)>400});
}
document.addEventListener('pointerover',ev=>{if(ev.pointerType!=='mouse')return;const el=ev.target.closest&&ev.target.closest('.hit[data-act="tr-pt"]');if(!el)return;
  const k=el.dataset.kind==='bat'?'trB':'trP';if(ui[k+'i']===+el.dataset.i)return;acts['tr-pt'](el);});
document.addEventListener('focusout',()=>{if(ui.needRender)setTimeout(()=>{if(ui.needRender&&!ui.sheet)softRender();},50);});





// 課題の期間（古い順）：これまでの課題＋今の課題。日付は YYYY-MM-DD（試合の日付と比べる）
const ymd=ms=>localYmd(new Date(ms));
const md=s=>{const m=/^\d{4}-(\d{2})-(\d{2})$/.exec(s||'');return m?tf(ET.dateShort,{m:+m[1],d:+m[2]}):'';};
function goalPeriods(p){const L=(p.goalLog||[]).slice().sort((a,b)=>a.from-b.from).map(x=>({text:x.text,from:ymd(x.from),to:ymd(x.to),cur:false}));
  if(p.goal)L.push({text:p.goal,from:ymd(p.gupd||Date.now()),to:'',cur:true});return L.map((x,i)=>Object.assign(x,{n:i+1}));}
const CIRC='①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳';
const gmark=n=>CIRC[n-1]||('('+n+')');

/* ---------- 成長の推移：試合ごとの「過程」の数字（少ない打席でも安定しやすいもの中心） ---------- */
// 直近3試合の線は、率の平均ではなく、3試合分の分子・分母を足して出す
const TRB=[
  {k:'obp',l:ut('tr.obp'),f:'r3',num:g=>g.h+g.bb,den:g=>g.ab+g.bb+g.sf,unit:ut('tr.uPa'),n:g=>g.pa,d:ut('tr.obpD')},
  {k:'kr',l:ut('tr.kr'),f:'pct',num:g=>g.k,den:g=>g.pa,unit:ut('tr.uPa'),n:g=>g.pa,d:ut('tr.krD'),low:true},
  {k:'whiff',l:ut('tr.whiff'),f:'pct',num:g=>g.whiffs,den:g=>g.swings,unit:ut('tr.uSwing'),n:g=>g.swings,d:ut('tr.whiffD'),low:true,pitch:true},
  {k:'ppp',l:ut('tr.ppp'),f:'n1',num:g=>g.pitches,den:g=>g.ppa,unit:ut('tr.uPa'),n:g=>g.ppa,d:ut('tr.pppD'),pitch:true},
  {k:'avg',l:ut('tr.avg'),f:'r3',num:g=>g.h,den:g=>g.ab,unit:ut('tr.uAb'),n:g=>g.ab,d:ut('tr.avgD')}];
const TRP=[
  {k:'fps',l:ut('tr.fps'),f:'pct',num:g=>g.fps,den:g=>g.fn,unit:ut('tr.uBf'),n:g=>g.fn,d:ut('tr.fpsD'),pitch:true},
  {k:'bbr',l:ut('tr.bbr'),f:'pct',num:g=>g.bb,den:g=>g.bf,unit:ut('tr.uBf'),n:g=>g.bf,d:ut('tr.bbrD'),low:true},
  {k:'b3',l:ut('tr.b3'),f:'pct',num:g=>g.b3,den:g=>g.fn,unit:ut('tr.uBf'),n:g=>g.fn,d:ut('tr.b3D'),low:true,pitch:true}];
// 経過の文から打席の種類を見分ける正規表現（言葉の表 ET.kindText から作る）
const KIND_RE=Object.fromEntries(Object.entries(ET.kindText).map(([k,v])=>[k,new RegExp(v)]));
// 打席の種類。ヒット・エラー・野選は、文ではなく記録のコード（hit・res）で見分ける
// （エラーの文は「〜のエラーで出塁」、外野への単打は「〜前ヒット」で、「エラー」「ヒット」の字を含まないため）
const isROE=a=>a.res==='E'||a.res==='FC';
const paKindOf=a=>KIND_RE.k.test(a.text)?'K':a.hit?'H':KIND_RE.bb.test(a.text)?'BB':KIND_RE.sac.test(a.text)?'SAC':isROE(a)?'ROE':'OUT';
// 出塁（ヒット・四死球・エラー）。野選は入れない
const reached=a=>!!a.hit||KIND_RE.bb.test(a.text)||a.res==='E';
const fmtV=(v,f)=>!isFinite(v)?'-':f==='pct'?Math.round(v*100)+'%':f==='n1'?v.toFixed(1):v.toFixed(3).replace(/^0/,'');
function batSeries(pid){const by=new Map();
  playerPAs(pid).slice().reverse().forEach(a=>{let g=by.get(a.gid);if(!g){g={gid:a.gid,date:a.date,opp:a.opp,pa:0,ab:0,h:0,bb:0,sf:0,k:0,ppa:0,pitches:0,swings:0,whiffs:0};by.set(a.gid,g);}
    g.pa++;if(a.kind!=='BB'&&a.kind!=='SAC')g.ab++;if(a.kind==='H')g.h++;if(a.kind==='BB')g.bb++;if(a.sf)g.sf++;if(a.kind==='K')g.k++;
    if(a.pitched){g.ppa++;g.pitches+=a.pitches;g.swings+=a.swings;g.whiffs+=a.whiffs;}});
  return [...by.values()].sort((x,y)=>String(x.date).localeCompare(String(y.date)));}
function pitSeries(pid){const by=new Map();
  pitcherData(pid).faced.forEach(a=>{let g=by.get(a.gid);if(!g){g={gid:a.gid,date:a.date,opp:a.opp,bf:0,bb:0,fn:0,fps:0,b3:0};by.set(a.gid,g);}
    g.bf++;if(KIND_RE.bb.test(a.text))g.bb++;if(a.n>0){g.fn++;if(/[CSFX]/.test(a.first))g.fps++;if(a.b>=3||KIND_RE.walk.test(a.text))g.b3++;}});
  return [...by.values()].sort((x,y)=>String(x.date).localeCompare(String(y.date)));}
// 各試合の値と、直近3試合（その試合を含む）の値
function trendPoints(G,m){return G.map((g,i)=>{const w=G.slice(Math.max(0,i-2),i+1),dn=m.den(g),wn=w.reduce((a,x)=>a+m.den(x),0);
  return {g,v:dn?m.num(g)/dn:NaN,n:m.n(g),r:wn?w.reduce((a,x)=>a+m.num(x),0)/wn:NaN,rn:w.reduce((a,x)=>a+m.n(x),0),rg:w.length};}).filter(x=>m.pitch?x.n>0:true);}
function trendHTML(kind,pid,goals){
  const defs=kind==='bat'?TRB:TRP,G=kind==='bat'?batSeries(pid):pitSeries(pid),key=kind==='bat'?'trB':'trP';
  const avail=defs.filter(m=>trendPoints(G,m).filter(x=>isFinite(x.v)).length>=1);if(!avail.length)return '';
  if(!avail.some(m=>m.k===ui[key]))ui[key]=avail[0].k;const m=avail.find(x=>x.k===ui[key]),P=trendPoints(G,m);
  let h='<div class="trend" data-kind="'+kind+'"><div class="chips">'+avail.map(x=>'<button class="chip'+(x===m?' on':'')+'" data-act="tr-m" data-kind="'+kind+'" data-v="'+x.k+'" aria-pressed="'+(x===m)+'">'+x.l+'</button>').join('')+'</div>';
  if(P.length<2)return h+'<p class="hint">'+ut('tr.needTwo',{d:esc(m.d)})+'</p></div>';
  const W=340,H=170,l=40,r=14,t=18,b=24,iw=W-l-r,ih=H-t-b;
  const vals=P.flatMap(x=>[x.v,x.r]).filter(isFinite),top=m.f==='n1'?Math.max(4,Math.ceil(Math.max(...vals)+0.5)):Math.min(1,Math.max(0.5,Math.ceil(Math.max(...vals)*4+0.2)/4));
  const X=i=>l+(P.length===1?iw/2:i*iw/(P.length-1)),Y=v=>t+ih-(Math.max(0,Math.min(top,v))/top)*ih;
  let svg='<svg class="trsvg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(ut('tr.label',{name:m.l,n:P.length,last:fmtV(P[P.length-1].v,m.f),recent:fmtV(P[P.length-1].r,m.f)}))+'">';
  [0,top/2,top].forEach(v=>{svg+='<line class="grid" x1="'+l+'" x2="'+(W-r)+'" y1="'+Y(v)+'" y2="'+Y(v)+'"/><text class="ax" x="'+(l-6)+'" y="'+(Y(v)+4)+'" text-anchor="end">'+fmtV(v,m.f)+'</text>';});
  // 課題の開始日：その日以降の最初の試合の左に縦線
  (goals||[]).forEach(gp=>{const i=P.findIndex(x=>x.g.date>=gp.from);if(i<0)return;const x=i===0?l:(X(i-1)+X(i))/2;
    svg+='<line class="gline" x1="'+x+'" x2="'+x+'" y1="'+(t-6)+'" y2="'+(t+ih)+'"/><text class="glab" x="'+(x+3)+'" y="'+(t-6)+'">'+gmark(gp.n)+'</text>';});
  const step=Math.max(1,Math.ceil(P.length/6));P.forEach((x,i)=>{if(i%step===0||i===P.length-1)svg+='<text class="ax" x="'+X(i)+'" y="'+(H-6)+'" text-anchor="middle">'+md(x.g.date)+'</text>';});
  const pts=P.map((x,i)=>isFinite(x.r)?X(i).toFixed(1)+','+Y(x.r).toFixed(1):null).filter(Boolean);
  if(pts.length>1)svg+='<polyline class="rline" points="'+pts.join(' ')+'"/>';
  P.forEach((x,i)=>{if(isFinite(x.v))svg+='<circle class="gdot" cx="'+X(i)+'" cy="'+Y(x.v)+'" r="4"/>';});
  const sel=Math.min(ui[key+'i']!=null?ui[key+'i']:P.length-1,P.length-1);
  svg+='<line class="sel" x1="'+X(sel)+'" x2="'+X(sel)+'" y1="'+t+'" y2="'+(t+ih)+'"/>';
  P.forEach((x,i)=>{const w=P.length===1?iw:iw/(P.length-1);svg+='<rect class="hit" data-act="tr-pt" data-kind="'+kind+'" data-i="'+i+'" x="'+(X(i)-w/2)+'" y="0" width="'+w+'" height="'+H+'"/>';});
  svg+='</svg>';
  const s=P[sel];
  h+=svg+'<p class="trread">'+ut('tr.read',{date:md(s.g.date),opp:esc(s.g.opp),name:m.l,v:fmtV(s.v,m.f),n:s.n,unit:m.unit,rg:s.rg,r:fmtV(s.r,m.f),rn:s.rn})+'</p>'+
    '<p class="hint">'+ut('tr.legend',{goal:(goals||[]).length?ut('tr.legendGoal'):'',d:esc(m.d)})+'</p></div>';
  return h;
}
/* ---------- AIに相談：数字はアプリが計算し、AIはそれを読み解くだけ ---------- */
// 球の順番から、結果の球の前のカウントと、追い込まれたか・初球を振ったかを出す
function paCount(seq){let b=0,s=0,two=false;const q=String(seq||'').split('');
  q.slice(0,-1).forEach(c=>{if(c==='B')b++;else if(c==='C'||c==='S')s++;else if(c==='F'&&s<2)s++;if(s>=2)two=true;});
  const last=q[q.length-1];if((last==='C'||last==='S')&&s>=2)two=true;
  return {b,s,two,first:q[0]||'',n:q.length};}
const RUNNERS={'':ut('runners.none'),'1':ut('runners.1'),'2':ut('runners.2'),'3':ut('runners.3'),'12':ut('runners.12'),'13':ut('runners.13'),'23':ut('runners.23'),'123':ut('runners.123')};
// その選手の全打席（新しい試合から）
function playerPAs(pid){const out=[];
  Object.keys(games).forEach(id=>{const LL=gameLines(id);if(!LL)return;
    LL.filter(sqOK).forEach(L=>{const seenI={},tt={};L.pas.forEach(a=>{const lead=!seenI[a.inn];seenI[a.inn]=1;const kk=a.pit+'|'+a.pid;tt[kk]=(tt[kk]||0)+1;if(a.pid!==pid)return;const k=paCount(a.seq);
      const kind=paKindOf(a);
      out.push({gid:id,date:L.date,opp:L.opp,inn:a.inn,outs:a.o,runners:RUNNERS[a.on]||a.on,risp:/[23]/.test(a.on),seq:a.seq,pitched:L.hasPitch&&a.seq.length>0,
        count:k.b+'-'+k.s,two:k.two,first:k.first,pitches:k.n,result:a.text,kind,rbi:a.rbi,hr:a.res==='HR',xbh:['2B','3B','HR'].indexOf(a.res)>=0,
        sf:a.res==='SF',swings:(a.seq.match(/[SFX]/g)||[]).length,whiffs:(a.seq.match(/S/g)||[]).length,res:a.res,f:a.f,b:k.b,s:k.s,on:a.on,lead,tto:a.pit?tt[kk]:0});});});});
  out.sort((x,y)=>String(y.date).localeCompare(String(x.date))||y.inn-x.inn);return out;}
// 場面別の集計（打席数をかならず添える）
// 集計の名前（相談文で「名前＋値」と並べて出す。値を読み出すときもこの名前で引く）
const SPL={pa:ut('cq.s.pa'),ab:ut('cq.s.ab'),h:ut('cq.s.h'),avg:ut('cq.s.avg'),k:ut('cq.s.k'),bb:ut('cq.s.bb'),xbh:ut('cq.s.xbh'),rbi:ut('cq.s.rbi'),obp:ut('cq.s.obp')};
function splitLine(list){const ab=list.filter(a=>a.kind!=='BB'&&a.kind!=='SAC').length,h=list.filter(a=>a.kind==='H').length;
  return {[SPL.pa]:list.length,[SPL.ab]:ab,[SPL.h]:h,[SPL.avg]:ab?(h/ab).toFixed(3).replace(/^0/,''):null,[SPL.k]:list.filter(a=>a.kind==='K').length,[SPL.bb]:list.filter(a=>a.kind==='BB').length,[SPL.xbh]:list.filter(a=>a.xbh).length,[SPL.rbi]:list.reduce((x,a)=>x+a.rbi,0),
    [SPL.obp]:(()=>{const bb=list.filter(a=>a.kind==='BB').length,sf=list.filter(a=>a.sf).length,d=ab+bb+sf;return d?((h+bb)/d).toFixed(3).replace(/^0/,''):null;})()};}
function playerSplits(pid){const f=findPlayer(pid);if(!f)return null;const A=playerPAs(pid),P=A.filter(a=>a.pitched);
  const gs=f.p.goal&&f.p.gupd?ymd(f.p.gupd):'';
  const gids=[...new Set(A.map(a=>a.gid))],recent=new Set(gids.slice(0,5));
  const o={[ut('cq.sp.all')]:splitLine(A),
    [ut('cq.sp.recent')]:splitLine(A.filter(a=>recent.has(a.gid))),[ut('cq.sp.before')]:splitLine(A.filter(a=>!recent.has(a.gid))),
    [ut('cq.sp.risp')]:splitLine(A.filter(a=>a.risp)),[ut('cq.sp.none')]:splitLine(A.filter(a=>a.runners===RUNNERS[''])),
    [ut('cq.sp.early')]:splitLine(A.filter(a=>a.inn<=3)),[ut('cq.sp.late')]:splitLine(A.filter(a=>a.inn>=4)),
    [ut('cq.sp.pitched')]:P.length};
  if(P.length){o[ut('cq.sp.two')]=splitLine(P.filter(a=>a.two));o[ut('cq.sp.notTwo')]=splitLine(P.filter(a=>!a.two));
    o[ut('cq.sp.firstSwing')]=P.filter(a=>/[SFX]/.test(a.first)).length;o[ut('cq.sp.firstTake')]=P.filter(a=>/[BC]/.test(a.first)).length;
    o[ut('cq.sp.firstHit')]=splitLine(P.filter(a=>a.pitches===1&&a.first==='X'));
    o[ut('cq.sp.whiffs')]=P.reduce((x,a)=>x+(a.seq.match(/S/g)||[]).length,0);o[ut('cq.sp.called')]=P.reduce((x,a)=>x+(a.seq.match(/C/g)||[]).length,0);
    o[ut('cq.sp.ppa')]=+(P.reduce((x,a)=>x+a.pitches,0)/P.length).toFixed(1);}
  // 課題の前後は「課題の履歴と、その期間の打撃」に、過程の数字といっしょに出す（ここでは重ねない）
  return o;}
// ピッチャーとして：試合ごとの成績と、対戦したバッターの場面（そのピッチャーが投げた打席）
function pitcherData(pid){const games_=[],faced=[];
  Object.keys(games).forEach(id=>{const LL=gameLines(id);if(!LL)return;LL.filter(sqOK).forEach(L=>{
    const p=L.pit.filter(x=>x.pid===pid);if(!p.length)return;const names=new Set(p.map(x=>x.name)),pi=L.pitIn.filter(x=>x.pid===pid);
    games_.push({date:L.date,opp:L.opp,outs:p.reduce((a,x)=>a+x.outs,0),np:L.hasPitch?p.reduce((a,x)=>a+x.np,0):null,byInn:L.hasPitch?pi.reduce((a,x)=>Object.assign(a,x.byInn),{}):null,
      h:p.reduce((a,x)=>a+x.h,0),bb:p.reduce((a,x)=>a+x.bb,0),k:p.reduce((a,x)=>a+x.k,0),r:p.reduce((a,x)=>a+x.r,0),er:p.reduce((a,x)=>a+x.er,0),mark:p.map(x=>x.mark).join('')});
    const S=replayRO(games[id]),seenI={};let cum=0;S.log.filter(e=>e.k==='pa'&&e.half===1-L.t).forEach(e=>{const lead=!seenI[e.inn];seenI[e.inn]=1;if(!names.has(e.pit))return;
      const sq=(e.seq||[]).join(''),k=paCount(sq);faced.push({gid:id,opp:L.opp,date:L.date,inn:e.inn,b:k.b,first:k.first,n:k.n,text:e.text,hit:!!e.hit,res:e.res||'',seq:sq,lead,at:cum});cum+=k.n;});});});
  games_.sort((a,b)=>String(b.date).localeCompare(String(a.date)));
  const P=faced.filter(a=>a.n>0),cnt=f=>faced.filter(f).length;
  const sum={[ut('cq.ps.bf')]:faced.length,[ut('cq.ps.bb')]:cnt(a=>KIND_RE.bb.test(a.text)),[ut('cq.ps.k')]:cnt(a=>KIND_RE.k.test(a.text)),[ut('cq.ps.pitched')]:P.length,
    [ut('cq.ps.fps')]:P.filter(a=>/[CSFX]/.test(a.first)).length,[ut('cq.ps.b3')]:P.filter(a=>a.b>=3||KIND_RE.walk.test(a.text)).length};
  if(P.length){const all=P.map(a=>a.seq).join(''),st=(all.match(/[CSFX]/g)||[]).length,np=all.length;
    sum[ut('cq.ps.strike')]=np?ut('cq.ps.strikeV',{pct:Math.round(st/np*100),st,np}):'-';sum[ut('cq.ps.ppb')]=(np/P.length).toFixed(1);
    const two3=P.filter(a=>{let s=0;return String(a.seq).slice(0,3).split('').some(c=>{if(c==='C'||c==='S'||(c==='F'&&s<2))s++;return s>=2;});}).length;sum[ut('cq.ps.two3')]=two3;
    const tw=P.filter(a=>{let s=0;return String(a.seq).split('').some(c=>{if(c==='C'||c==='S'||(c==='F'&&s<2))s++;return s>=2;});});
    sum[ut('cq.ps.two')]=ut('cq.ps.twoV',{n:tw.length,k:tw.filter(a=>KIND_RE.k.test(a.text)).length,h:tw.filter(a=>a.hit).length,bb:tw.filter(a=>KIND_RE.bb.test(a.text)).length});}
  const ld=faced.filter(a=>a.lead);if(ld.length)sum[ut('cq.ps.lead')]=ut('cq.ps.leadV',{n:ld.length,on:ld.filter(reached).length});
  const band=[];[[0,30,ut('cq.pb.b1')],[30,50,ut('cq.pb.b2')],[50,999,ut('cq.pb.b3')]].forEach(([lo,hi,l])=>{const x=P.filter(a=>a.at>=lo&&a.at<hi);if(x.length)band.push(ut('cq.pb.line',{band:l,n:x.length,on:x.filter(reached).length,k:x.filter(a=>KIND_RE.k.test(a.text)).length}));});
  // 回ごとの対戦の名前（相談文の外では使わないので、読み出しは inn・bf・bb・k で行う）
  const byInn=[];for(let i=1;i<=12;i++){const x=faced.filter(a=>a.inn===i);if(x.length)byInn.push({inn:i,bf:x.length,bb:x.filter(a=>KIND_RE.bb.test(a.text)).length,k:x.filter(a=>KIND_RE.k.test(a.text)).length});}
  return {games:games_,sum,byInn,faced,band};}

/* ---------- 表示だけの画面で使う、試合の再生結果の使い回し ----------
   記録を変える処理は必ず g.ev を新しい配列にするので、配列が同じで設定（回数・チーム・打順など）も同じなら再生結果も同じ。
   記録画面の入力に使う ui.S は、これまでどおり毎回 replay() する（ここの結果は書きかえない画面だけで使う）。 */
const RC=new WeakMap();
function replayRO(g){if(!g||!Array.isArray(g.ev))return replay(g);
  const k=g.ev.length+'|'+(g.upd||0)+'|'+(g.inn||'')+'|'+(g.mode||'')+'|'+JSON.stringify([g.teams,g.lu,g.sp,g.rt,g.tbd]);
  const c=RC.get(g.ev);if(c&&c.k===k)return c.S;const S=replay(g);RC.set(g.ev,{k,S});return S;}
/* ---------- 選手カルテ：選手ごとの成績を、試合をまたいで集める ---------- */

// 過程の数字（少ない打席でも変化が見えやすいもの）。list は打席の配列（playerPAs の形）。母数をかならず付ける
function procLine(list){const n=list.length;if(!n)return ut('cq.proc.none');
  const ab=list.filter(a=>a.kind!=='BB'&&a.kind!=='SAC').length,h=list.filter(a=>a.kind==='H').length,bb=list.filter(a=>a.kind==='BB').length,sf=list.filter(a=>a.sf).length,k=list.filter(a=>a.kind==='K').length;
  const P=list.filter(a=>a.pitched),sw=P.reduce((x,a)=>x+a.swings,0),wh=P.reduce((x,a)=>x+a.whiffs,0),pc=P.reduce((x,a)=>x+a.pitches,0);
  let two=0,after=0;P.forEach(a=>{let s=0,on=false;String(a.seq).split('').forEach(c=>{if(on)after++;if(c==='C'||c==='S'||(c==='F'&&s<2))s++;if(s>=2&&!on){on=true;two++;}});});
  const r=(x,d)=>d?(x/d).toFixed(3).replace(/^0/,''):'-',pc_=(x,d)=>d?Math.round(x/d*100)+'%':'-';
  return ut('cq.proc.head',{n,obp:r(h+bb,ab+bb+sf),on:h+bb,d:ab+bb+sf,kr:pc_(k,n),k})+
    (P.length?ut('cq.proc.pitch',{wr:pc_(wh,sw),wh,sw,ppa:(pc/P.length).toFixed(1),p:P.length})+(two?ut('cq.proc.two',{v:(after/two).toFixed(1),n:two}):''):ut('cq.proc.noPitch'));}
// 掛け合わせの集計（AIに数え直させない）。list は打席の配列（playerPAs と同じ形）
function crossTabs(list){const L=[],P=list.filter(a=>a.pitched);
  const sl=(lab,x)=>{const v=splitLine(x);if(v[SPL.pa])L.push(ut('cq.x.line',{label:lab,list:Object.keys(v).map(k=>k+(v[k]==null?'-':v[k])).join(' ')}));};
  if(P.length){
    sl(ut('cq.x.firstSwing'),P.filter(a=>/[SFX]/.test(a.first)));sl(ut('cq.x.firstTake'),P.filter(a=>/[BC]/.test(a.first)));
    sl(ut('cq.x.ahead'),P.filter(a=>a.b>a.s));sl(ut('cq.x.even'),P.filter(a=>a.b===a.s));sl(ut('cq.x.behind'),P.filter(a=>a.s>a.b));
    // 追い込まれてからの粘り：2ストライクになってから投げられた球と、そのうちのファウル
    let two=0,after=0,foul=0;P.forEach(a=>{let s=0,on=false;String(a.seq).split('').forEach(c=>{if(on){after++;if(c==='F')foul++;}
      if(c==='C'||c==='S'||(c==='F'&&s<2))s++;if(s>=2&&!on){on=true;two++;}});});
    if(two)L.push(ut('cq.x.two',{n:two,after,foul,avg:(after/two).toFixed(1)}));
    // カウントの入り方（初球でストライクを取られたか）
    sl(ut('cq.x.first01'),P.filter(a=>/[CSF]/.test(a.first)));sl(ut('cq.x.first10'),P.filter(a=>a.first==='B'));
    // 見極め：見送った球のうちストライクだった割合、三振の中身
    const all=P.map(a=>String(a.seq)).join(''),tb=(all.match(/B/g)||[]).length,tc=(all.match(/C/g)||[]).length,fc=P.filter(a=>a.first==='C').length;
    if(tb+tc)L.push(ut('cq.x.takes',{n:tb+tc,c:tc,pct:Math.round(tc/(tb+tc)*100),fc,p:P.length}));
    const KK=P.filter(a=>a.kind==='K'),kl=KK.filter(a=>/C$/.test(a.seq)).length,ks=KK.filter(a=>/S$/.test(a.seq)).length;
    if(KK.length)L.push(ut('cq.x.ks',{n:KK.length,kl,ks,other:KK.length-kl-ks?ut('cq.x.ksOther',{n:KK.length-kl-ks}):''}));}
  // アウトカウント・先頭バッター・同じピッチャーとの対戦回数・三塁ランナー
  [ut('cq.x.outs0'),ut('cq.x.outs1'),ut('cq.x.outs2')].forEach((x,i)=>sl(ut('cq.x.outs',{x}),list.filter(a=>a.outs===i)));
  sl(ut('cq.x.lead'),list.filter(a=>a.lead));
  sl(ut('cq.x.tto1'),list.filter(a=>a.tto===1));sl(ut('cq.x.tto2'),list.filter(a=>a.tto>=2));
  const t3=list.filter(a=>/3/.test(a.on||'')&&a.outs<2);if(t3.length)L.push(ut('cq.x.third',{n:t3.length,rbi:t3.filter(a=>a.rbi>0).length,sf:t3.filter(a=>a.sf).length,k:t3.filter(a=>a.kind==='K').length}));
  const d1=list.filter(a=>/1/.test(a.on||'')&&a.outs<2);if(d1.length)L.push(ut('cq.x.first',{n:d1.length,dp:d1.filter(a=>a.res==='DP').length}));
  // 前に飛んだ打球（打席の結果だけの試合も含む）
  const bat=list.filter(a=>a.res&&a.res!=='');
  if(bat.length){const kind=r=>['GO','DP','FC','SAC'].indexOf(r)>=0?'go':['FO','SF'].indexOf(r)>=0?'fo':r==='LO'?'lo':['1B','2B','3B','HR'].indexOf(r)>=0?'hit':r==='E'?'e':'other';
    const ct={};bat.forEach(a=>{const k=kind(a.res);ct[k]=(ct[k]||0)+1;});
    L.push(ut('cq.x.bat',{n:bat.length,list:['go','fo','lo','hit','e','other'].filter(k=>ct[k]).map(k=>ut('cq.x.'+k)+ct[k]).join(' ')}));
    const side=f=>[5,6,7].indexOf(f)>=0?'left':[3,4,9].indexOf(f)>=0?'right':f?'center':'';
    const sd={};bat.forEach(a=>{const k=side(a.f);if(!k)return;const v=sd[k]||(sd[k]={n:0,h:0});v.n++;if(a.kind==='H')v.h++;});
    if(Object.keys(sd).length)L.push(ut('cq.x.dir',{list:Object.keys(sd).map(k=>ut('cq.x.dirItem',{side:ut('cq.x.'+k),n:sd[k].n,h:sd[k].h})).join(ut('cq.x.sep'))}));}
  return L;}
const CDEF=['',ut('cq.def.head'),ut('cq.def.seq'),ut('cq.def.count'),ut('cq.def.two'),ut('cq.def.first'),ut('cq.def.risp'),ut('cq.def.hand')];

// AIアプリ（ChatGPT・Claudeなど）に貼り付ける相談文：指示＋質問＋この選手の記録。数字はアプリが計算したものだけを渡す
const CQ=[
  {k:'goal',l:ut('cq.q.goal.l'),q:g=>ut('cq.q.goal.q',{goal:g}),how:[ut('cq.q.goal.h1'),ut('cq.q.goal.h2'),ut('cq.q.goal.h3')]},
  {k:'grow',l:ut('cq.q.grow.l'),how:[ut('cq.q.grow.h1'),ut('cq.q.grow.h2'),ut('cq.q.grow.h3'),ut('cq.q.grow.h4')],q:()=>ut('cq.q.grow.q')},
  {k:'strength',l:ut('cq.q.strength.l'),q:()=>ut('cq.q.strength.q')},
  {k:'hidden',l:ut('cq.q.hidden.l'),q:()=>ut('cq.q.hidden.q')},
  {k:'sign',l:ut('cq.q.sign.l'),q:()=>ut('cq.q.sign.q'),how:[ut('cq.q.sign.h1'),ut('cq.q.sign.h2'),ut('cq.q.sign.h3')]},
  {k:'next',l:ut('cq.q.next.l'),q:()=>ut('cq.q.next.q')},
  {k:'pitch',l:ut('cq.q.pitch.l'),q:()=>ut('cq.q.pitch.q')},
  {k:'free',l:ut('cq.q.free.l'),q:()=>''}];
function consultText(pid,o){
  const f=findPlayer(pid);if(!f)return '';const p=f.p,A=playerPAs(pid),sp=playerSplits(pid),pd=pitcherData(pid),rows=playerRows(pid),s=sumBat(rows.filter(r=>r.b).map(r=>r.b));
  const nm=o.hide?ut('cq.hidden'):ut('cq.named',{name:p.name,no:digits(p.number)!==''?ut('cq.no',{no:digits(p.number)}):''});
  const c=CQ.find(x=>x.k===o.q)||CQ[1],q=(o.q==='free'?String(o.free||'').trim():c.q(p.goal||''))||ut('cq.default');
  const dates=rows.map(r=>r.L.date).filter(Boolean).sort(),L=[];
  L.push(ut('cq.role'));
  L.push(...consultRules(ut('cq.where')));
  // 成長を見る質問では、時期の一致を原因と決めつけない・結果だけで伸び悩みとしない・比べられないものははっきり書く
  L.push(ut('cq.growRule1'),ut('cq.growRule2'));
  // ピッチャーの質問は体に関わる相談なので、痛み・違和感のある選手は投げさせない前提にする（§7）
  if(o.q==='pitch')L.push(ut('cq.armRule'));
  L.push('',ut('cq.hAsk'),q,...feelLine(o));
  if(o.q!=='free'&&c.how)L.push('',ut('cq.hHow'),...c.how);
  L.push(...CDEF);
  L.push('',ut('cq.hRecord'),ut('cq.hPlayer'),ut('cq.player',{name:nm,left:p.left?ut('cq.left'):''}),
    ut('cq.goal',{goal:p.goal?p.goal+(p.gupd?ut('cq.goalSince',{date:ymd(p.gupd)}):''):ut('cq.goalNone')}),
    ut('cq.range',{n:rows.length,dates:dates.length?ut('cq.rangeDates',{from:dates[0],to:dates[dates.length-1]}):''}));
  if(A.length){
    const r3=v=>isFinite(v)?v.toFixed(3).replace(/^0/,''):'-';
    L.push('',ut('cq.hBat'),ut('cq.bat',{pa:s.pa,ab:s.ab,h:s.h,d2:s.d2,d3:s.d3,hr:s.hr,rbi:s.rbi,k:s.k,bb:s.bb+s.hbp,sb:s.sb,avg:r3(s.avg),obp:r3(s.obp),ops:r3(s.ops)}));
    L.push('',ut('cq.hSplits'));
    Object.keys(sp).forEach(k=>{const v=sp[k];if(v&&typeof v==='object'&&!v[SPL.pa])return;if(v&&typeof v==='object')L.push(ut('cq.split',{k,v:Object.keys(v).map(x=>x+(v[x]==null?'-':v[x])).join(' ')}));else L.push(ut('cq.split',{k,v}));});
    const X=crossTabs(A);if(X.length)L.push('',ut('cq.hCross'),...X);
    // 課題ごとの期間（古い順）
    const GP=goalPeriods(p);
    if(!GP.length)L.push('',ut('cq.hGoals'),ut('cq.noGoals'));
    if(GP.length){L.push('',ut('cq.hGoalsCalc'));
      GP.forEach(x=>{const in_=a=>a.date>=x.from&&(!x.to||a.date<x.to),v=splitLine(A.filter(in_)),tw=splitLine(A.filter(a=>in_(a)&&a.pitched&&a.two));
        L.push(ut('cq.goalLine',{mark:gmark(x.n),text:x.text,from:x.from,to:x.to||ut('cq.goalNow'),v:v[SPL.pa]?Object.keys(v).map(k=>k+(v[k]==null?'-':v[k])).join(' '):ut('cq.goalNoPa'),two:tw[SPL.pa]?ut('cq.goalTwo',{pa:tw[SPL.pa],k:tw[SPL.k],h:tw[SPL.h]}):''}));
        if(v[SPL.pa])L.push(ut('cq.goalProc',{proc:procLine(A.filter(in_))}));});
      // いちばん古い課題を始める前
      const pre=A.filter(a=>a.date<GP[0].from);L.push(ut('cq.goalPre',{from:GP[0].from,v:pre.length?procLine(pre):ut('cq.proc.none')}));}
    // 以前と直近：直近3試合とそれより前（試合が4試合以上あるとき）
    const gids=[...new Set(A.map(a=>a.gid))];
    if(gids.length>=4){const rec=new Set(gids.slice(0,3)),R=A.filter(a=>rec.has(a.gid)),O=A.filter(a=>!rec.has(a.gid)),d=x=>{const ds=x.map(a=>a.date).sort();return ut('cq.range2',{from:ds[0],to:ds[ds.length-1]});};
      L.push('',ut('cq.hCompare'),ut('cq.compareOld',{n:gids.length-3,range:d(O),proc:procLine(O)}),ut('cq.compareNew',{range:d(R),proc:procLine(R)}));}
    else L.push('',ut('cq.hCompareNo'),ut('cq.compareNo',{n:gids.length}));
    // 試合ごとの推移（古い順）
    const G=batSeries(pid);
    if(G.length>=2){L.push('',ut('cq.hTrend'),
      ut('cq.trendHead'));
      const ob=trendPoints(G,TRB[0]);G.forEach((g,i)=>L.push([g.date,g.opp,g.pa,g.h,g.k,g.bb,ut('cq.trendObp',{v:fmtV(ob[i].v,'r3'),r:fmtV(ob[i].r,'r3')}),g.swings?g.whiffs+'/'+g.swings:'-',g.ppa?(g.pitches/g.ppa).toFixed(1):'-'].join(' | ')));}
    const N=80;L.push('',ut('cq.hPas',{which:A.length>N?ut('cq.pasLatest',{n:N}):ut('cq.pasAll',{n:A.length})}),
      ut('cq.pasHead'));
    A.slice(0,N).forEach(a=>L.push([a.date,a.opp,ut('cq.paInn',{n:a.inn}),ut('cq.paOuts',{n:a.outs}),a.runners,a.pitched?a.seq:'-',a.pitched?a.count:'-',a.result+(a.rbi?ut('cq.paRbi',{n:a.rbi}):'')].join(' | ')));
  }else L.push('',ut('cq.noPa'));
  if(pd.games.length){
    L.push('',ut('cq.hPit'),ut('cq.pitHead'));
    pd.games.forEach(x=>L.push([x.date,x.opp,fmtIP(x.outs),x.np==null?'-':x.np,x.byInn?Object.keys(x.byInn).map(i=>ut('cq.pitInn',{i,n:x.byInn[i]})).join(' '):'-',x.h,x.bb,x.k,x.r,x.er].join(' | ')+(x.mark?ut('cq.pitMark',{m:markText(x.mark)}):'')));
    L.push(ut('cq.pitSum',{list:Object.keys(pd.sum).map(k=>k+pd.sum[k]).join(' ')}));
    L.push(ut('cq.pitByInn',{list:pd.byInn.map(x=>ut('cq.pitByInnItem',{inn:x.inn,bf:x.bf,bb:x.bb,k:x.k})).join(' / ')}));
    if(pd.band&&pd.band.length)L.push(ut('cq.pitBand',{list:pd.band.join(' / ')}));
    const PG=pitSeries(pid);if(PG.length>=2){L.push(ut('cq.pitTrend'));
      PG.forEach(g=>L.push('  '+[g.date,g.bf,g.bb,g.fn?g.fps+'/'+g.fn:'-',g.fn?g.b3+'/'+g.fn:'-'].join(' | ')));}
  }
  return L.join('\n');
}
// 相談の入れもの（選手・試合・チームで共通）。qs：質問の候補、build(o)：渡す文章、note：渡す中身の説明
function consultBox(scope,key,qs,build,intro,note,ph){
  let o=ui.cq;if(!o||o.scope!==scope||o.key!==key||!qs.some(x=>x.k===o.q))o=ui.cq={scope,key,edited:null,q:qs[0].k,free:(o&&o.scope===scope&&o.key===key)?o.free:'',feel:(o&&o.scope===scope&&o.key===key)?o.feel:'',hide:o&&o.scope===scope?o.hide:true};
  // 渡す文章は、記録・名簿・質問・設定が同じなら作り直さない（グラフの切りかえなどで重くならないように）
  const sig=ROSTER_V+'|'+Object.keys(games).map(id=>{const g=games[id];return id+':'+((g&&g.ev)||[]).length+':'+((g&&g.upd)||0);}).join(',')+'|'+JSON.stringify(o)+'|'+((ui.pv&&ui.pv.sq)||'');
  ui.cqBuild=()=>build(ui.cq);let txt;if(ui.cqCache&&ui.cqCache.sig===sig)txt=ui.cqCache.txt;else{txt=ui.cqBuild();ui.cqCache={sig,txt};}ui.cqText=txt;
  // FormNote と同じ流れ：質問を選ぶ → 前提を書く → 質問文（見て直せる）→ 「質問文をコピーして、AIアプリに送る」→ 結果のひと言
  const shown=o.edited!=null?o.edited:txt;
  let h='<section class="consult"><h2>'+ut('cq.box',{who:{player:ut('cq.boxPlayer'),game:ut('cq.boxGame'),team:ut('cq.boxTeam')}[scope]||''})+'</h2>'+
    '<div class="chips">'+qs.map(x=>'<button class="chip'+(o.q===x.k?' on':'')+'" data-act="cq" data-v="'+x.k+'" aria-pressed="'+(o.q===x.k)+'">'+esc(x.l)+'</button>').join('')+'</div>';
  // ピッチャーの質問（体に関わる相談）には、§7 の注意を出す
  if(scope==='player'&&o.q==='pitch')h+='<p class="cqwarn" role="note">'+ut('cq.armWarn')+'</p>';
  if(o.q==='free')h+='<label class="fld" for="cq-free"><span>'+ut('cq.freeLabel')+'</span><textarea id="cq-free" rows="3" maxlength="300" placeholder="'+esc(ph||'')+'">'+esc(o.free)+'</textarea></label>';
  h+='<input id="cq-feel" class="cqin" maxlength="80" aria-label="'+ut('cq.feelLabel')+'" placeholder="'+ut('cq.feelPh')+'" value="'+esc(o.feel||'')+'">';
  h+='<label class="ck"><input type="checkbox" id="cq-hide"'+(o.hide?' checked':'')+'>'+ut('cq.hide')+'</label>'+
    '<textarea id="cq-text" class="cqtext" rows="6" aria-label="'+ut('cq.textLabel')+'">'+esc(shown)+'</textarea>'+
    '<button class="btn primary wide" data-act="cq-send">'+ut('cq.send')+'</button>'+
    '<p class="aimsg" role="status">'+esc(ui.cqMsg||'')+'</p>'+
    '<p class="hint">'+intro+ut('cq.note')+note+'</p></section>';
  return h;
}
function consultHTML(pid){
  const f=findPlayer(pid);if(!f)return '';const pitched=pitcherData(pid).games.length>0;
  const qs=CQ.filter(x=>(x.k!=='goal'||f.p.goal)&&(x.k!=='pitch'||pitched));
  return consultBox('player',pid,qs,o=>consultText(pid,o),ut('cq.pIntro'),
    ut('cq.pNote'),ut('cq.pPh'));
}
// AIへの共通の指示
function consultRules(what){return ['',ut('cq.rules'),ut('cq.r1'),ut('cq.r2'),ut('cq.r3'),ut('cq.r4'),ut('cq.r5',{what}),ut('cq.r6'),ut('cq.r7')];}
// 監督・コーチの印象（任意）：記録とのずれを答えてもらう
function feelLine(o){const v=String((o&&o.feel)||'').trim();return v?['',ut('cq.feel',{v})]:[];}
// 名前を伏せるときの置きかえ（自チーム：選手A, B…／相手：相手1, 2…）
function aliasMaker(on){const m=new Map();let a=0,b=0;
  const letter=n=>{let s='';n++;while(n>0){n--;s=String.fromCharCode(65+n%26)+s;n=Math.floor(n/26);}return s;};
  const fn=(name,mine)=>{name=String(name||'');if(!on||!name)return name;if(!m.has(name))m.set(name,mine?ut('cq.aliasMine',{x:letter(a++)}):ut('cq.aliasOpp',{n:++b}));return m.get(name);};
  fn.text=t=>{t=String(t||'');if(!on)return t;[...m.keys()].sort((x,y)=>y.length-x.length).forEach(k=>{if(k.length>=2)t=t.split(k).join(m.get(k));});return t;};
  return fn;}
const r3=v=>isFinite(v)?v.toFixed(3).replace(/^0/,''):'-';
const INNS=(a)=>a.map((v,i)=>ut('cq.innItem',{i:i+1,v:v==null?ut('cq.innNone'):v})).join(' ');

/* 試合の相談 */
// 試合の質問は、試合の結果（勝ち・負け・引き分け・途中）と、球数を記録したかで言い方を変える
const GQ=[
  {k:'turn',l:ut('cq.gq.turn.l'),q:c=>{const base=!c.ended?ut('cq.gq.turn.live'):c.tie?ut('cq.gq.turn.tie'):c.mine!=null?(c.win==='W'?ut('cq.gq.turn.win'):ut('cq.gq.turn.lose')):ut('cq.gq.turn.any');
    return ut('cq.gq.turn.q',{base});}},
  {k:'opp',l:ut('cq.gq.opp.l'),q:c=>ut(c.pitch?'cq.gq.opp.pitch':'cq.gq.opp.noPitch',{who:c.mine!=null?ut('cq.gq.mineSubj'):''})},
  {k:'pchg',l:ut('cq.gq.pchg.l'),q:c=>ut('cq.gq.pchg.q',{who:c.mine!=null?ut('cq.gq.pchg.mine'):ut('cq.gq.pchg.both'),how:c.pitch?ut('cq.gq.pchg.pitch'):ut('cq.gq.pchg.noPitch')})},
  {k:'free',l:ut('cq.q.free.l'),q:()=>''}];
// 打席の種類（経過の1行から）
const paKind=e=>KIND_RE.k.test(e.text)&&!KIND_RE.kd.test(e.text)?'K':e.hit?'H':KIND_RE.bb.test(e.text)?'BB':KIND_RE.sac.test(e.text)?'SAC':isROE(e)||KIND_RE.kd.test(e.text)?'ROE':'OUT';
const HOWJ={},ADVJ={};['hit','walk','hbp','error','fc','out','sac','strikeout','other'].forEach(k=>HOWJ[k]=ut('cq.how.'+k));['SB','WP','PB','BK','ADV','CS','PO'].forEach(k=>ADVJ[k]=ut('cq.adv.'+k));
// 得点・失点の構造（攻撃側 t から見た数。アプリで計算）
function runStructure(S,t,al){const f=1-t,L=[],P=[...S.pst[f].values()],r=P.reduce((a,x)=>a+x.r,0),er=P.reduce((a,x)=>a+x.er,0);
  const pas=S.log.filter(e=>e.k==='pa'&&e.half===t),B=[...S.bst[t].values()];
  const on={[ut('cq.rs.h')]:S.H[t],[ut('cq.rs.bb')]:B.reduce((a,x)=>a+x.bb+x.hbp,0),[ut('cq.rs.e')]:pas.filter(e=>e.res==='E').length,[ut('cq.rs.fc')]:pas.filter(e=>e.res==='FC').length,[ut('cq.rs.kd')]:pas.filter(e=>KIND_RE.kd.test(e.text)).length};
  L.push(ut('cq.rs.runs',{r:S.R[t],pr:r,er,unearned:r>er?ut('cq.rs.unearned',{n:r-er}):''}));
  L.push(ut('cq.rs.on',{list:Object.keys(on).filter(k=>on[k]).map(k=>k+on[k]).join(' '),pa:pas.length,lob:S.lob[t]?ut('cq.rs.lob',{n:S.lob[t]}):''}));
  const hw=S.how[t];if(Object.keys(hw).length)L.push(ut('cq.rs.how',{list:Object.keys(hw).map(k=>(HOWJ[k]||k)+hw[k]).join(' ')}));
  const ad=S.adv[t],sh=B.reduce((a,x)=>a+x.sh,0),sf=B.reduce((a,x)=>a+x.sf,0);const advs=Object.keys(ad).map(k=>(ADVJ[k]||k)+ad[k]);if(sh)advs.push(ut('cq.adv.sh')+sh);if(sf)advs.push(ut('cq.adv.sf')+sf);
  if(advs.length)L.push(ut('cq.rs.adv',{list:advs.join(' ')}));
  const sc=S.log.filter(e=>e.half===t&&e.runs>0);if(sc.length)L.push(ut('cq.rs.scored',{list:sc.map(e=>ut('cq.rs.scoredItem',{inn:ET.inning(e.inn,e.half),play:e.k==='pa'?ut('cq.orderN',{n:e.i+1})+' '+e.text:al.text(e.text),n:e.runs})).join(ut('cq.rs.sep'))}));
  const rs=pas.filter(e=>/[23]/.test(e.on||''));if(rs.length){const k=rs.map(paKind),ab=k.filter(x=>x!=='BB'&&x!=='SAC').length;
    L.push(ut('cq.rs.risp',{pa:rs.length,ab,h:k.filter(x=>x==='H').length,k:k.filter(x=>x==='K').length,bb:k.filter(x=>x==='BB').length,rbi:rs.reduce((a,e)=>a+(e.rbi|0),0)}));}
  // 先頭バッターの出塁と、その回の得点（ベンチの定番の見方）
  const inns=[...new Set(pas.map(e=>e.inn))],runIn=i=>S.log.filter(e=>e.half===t&&e.inn===i).reduce((a,e)=>a+(e.runs|0),0),reach=e=>['H','BB'].indexOf(paKind(e))>=0||e.res==='E'||e.res==='FC';
  if(inns.length){const on1=inns.filter(i=>reach(pas.find(e=>e.inn===i))),off1=inns.filter(i=>!on1.includes(i)),sc_=x=>x.filter(i=>runIn(i)>0).length,pt=x=>x.reduce((a,i)=>a+runIn(i),0);
    L.push(ut('cq.rs.lead',{on:on1.length,onS:sc_(on1),onR:pt(on1),off:off1.length,offS:sc_(off1),offR:pt(off1)}));}
  const two=S.log.filter(e=>e.half===t&&(e.o|0)===2).reduce((a,e)=>a+(e.runs|0),0);if(S.R[t])L.push(ut('cq.rs.two',{n:two,all:S.R[t]}));
  // 投げた側（この攻撃の相手ピッチャー）の制球：初球ストライク・ストライク率・3ボールまでいったバッター
  const byP={};pas.forEach(e=>{const sq=(e.seq||[]).join('');if(!sq||!e.pit)return;const x=byP[e.pit]||(byP[e.pit]={n:0,fs:0,st:0,np:0,b3:0});const k=paCount(sq);
    x.n++;if(/[CSFX]/.test(sq[0]))x.fs++;x.st+=(sq.match(/[CSFX]/g)||[]).length;x.np+=sq.length;if(k.b>=3||KIND_RE.walk.test(e.text))x.b3++;});
  const pk=Object.keys(byP);if(pk.length)L.push(ut('cq.rs.ctl',{list:pk.map(n=>{const x=byP[n];return ut('cq.rs.ctlItem',{name:al.text(n),n:x.n,fs:x.fs,pct:Math.round(x.st/x.np*100),b3:x.b3});}).join(ut('cq.rs.sep'))}));
  return L;}
function gameConsultText(gid,o){
  const g=games[gid];if(!g)return '';const S=replay(g),my=[0,1].filter(t=>(g.rt||[])[t]&&rTeam(g.rt[t]));const mine=my.length===1?my[0]:null;
  // 打席・登板のない控え（守備だけの交代など）の名前も、経過の文から漏れないように登録する
  const al=aliasMaker(o.hide),own=t=>t===mine||mine===null&&t===0;
  [0,1].forEach(t=>{[...S.bst[t].values()].forEach(r=>al(r.n,own(t)));[...S.pst[t].values()].forEach(r=>al(r.n,own(t)));
    ((g.lu||[])[t]||[]).forEach(p=>{if(p&&p.n)al(p.n,own(t));});S.lu[t].forEach(p=>{if(p&&p.n)al(p.n,own(t));});
    (g.sp||[])[t]&&al(g.sp[t],own(t));});
  (g.ev||[]).forEach(e=>{if(e&&e.n&&(e.t==='sub'||e.t==='add'||e.t==='pc'))al(e.n,own(e.tm));});
  const ctx={mine,ended:!!S.ended,tie:S.R[0]===S.R[1],win:mine!=null?(S.R[mine]>S.R[1-mine]?'W':S.R[mine]<S.R[1-mine]?'L':'D'):null,pitch:!!S.hasPitch};
  const c=GQ.find(x=>x.k===o.q)||GQ[0],q=(o.q==='free'?String(o.free||'').trim():c.q(ctx))||ut('cq.g.default');
  const side=t=>(t?ut('cq.second'):ut('cq.first'))+(t===mine?ut('cq.g.mine'):'');
  const L=[ut('cq.g.role')];
  L.push(...consultRules(ut('cq.g.where')),ut('cq.g.rule1'),ut('cq.g.rule2'));
  if(!S.hasPitch)L.push(ut('cq.g.noPitch'));
  L.push('',ut('cq.hAsk'),q,...feelLine(o));
  if(o.q==='turn')L.push('',ut('cq.hHow'),ut('cq.g.how1'),ut('cq.g.how2'),ut('cq.g.how3'),ut('cq.g.how4'));
  L.push(...CDEF,'',ut('cq.hRecord'),ut('cq.g.hGame'),
    ut('cq.g.game',{date:g.date||'',t0:S.teams[0],s0:side(0),r0:S.R[0],r1:S.R[1],t1:S.teams[1],s1:side(1),state:S.ended?endLabel(S):((g.ev||[]).length?ut('cq.g.mid',{inn:ET.inning(S.inn,S.half)}):ut('cq.g.before')),reg:regInn(g)}),
    // 実際に打席（またはプレー）があった回だけを数える（時間切れで始まっていない回の0は数えない）
    ut('cq.g.played',{list:[0,1].map(t=>ut('cq.g.playedItem',{team:S.teams[t],n:new Set(S.log.filter(e=>e.half===t&&(e.k==='pa'||e.k==='run')).map(e=>e.inn)).size})).join(ut('cq.rs.sep')),
      short:(()=>{const mx=Math.max(0,...S.log.filter(e=>e.k==='pa'||e.k==='run').map(e=>e.inn));return S.ended&&mx<regInn(g)?ut('cq.g.short',{reg:regInn(g),mx,end:endLabel(S)}):'';})()}),
    ut('cq.g.pitch',{how:S.hasPitch?ut('cq.g.pitchYes'):ut('cq.g.pitchNo'),hide:o.hide?ut('cq.g.hide',{how:mine!=null?ut('cq.g.hideMine'):ut('cq.g.hideBoth')}):''}));
  L.push('',ut('cq.g.hBoard'));[0,1].forEach(t=>L.push(ut('cq.g.board',{team:S.teams[t],inns:INNS(S.line[t]),r:S.R[t],h:S.H[t],e:S.E[t]})));
  [0,1].forEach(t=>{
    L.push('',ut('cq.g.hBat',{team:S.teams[t],side:side(t)}),ut('cq.g.batHead'));
    [...S.bst[t].values()].sort((a,b)=>a.i-b.i||a.seq-b.seq).forEach(r=>L.push([r.i+1,al(r.n),(S.ph[t][r.i+'|'+r.n]||[r.pos]).map(v=>v>0?POS[v]:v<0?ET.posPR:ET.posPH).join(ET.posSep)||'-',r.pa,r.ab,r.h,r.rbi,r.k,r.bb+r.hbp,r.sb,r.pas.map(x=>ut('cq.g.paItem',{i:x.inn,lbl:x.lbl})).join(ut('cq.rs.sep'))].join(' | ')));
    L.push('',ut('cq.g.hPit',{team:S.teams[t]}),ut('cq.g.pitHead'));
    [...S.pst[t].values()].forEach(r=>{const m=S.dec?(t===S.win&&S.dec.W===r.n?'W':t!==S.win&&S.win>=0&&S.dec.L===r.n?'L':t===S.win&&S.dec.S===r.n?'S':S.dec.H.indexOf(t+'|'+r.n)>=0?'H':''):'',mk=m?ut('cq.pitMark',{m:markText(m)}):'';
      L.push([al(r.n)+mk,tf(ET.innNo,{n:r.i0+(r.i1>r.i0?'-'+r.i1:'')}),fmtIP(r.outs),S.hasPitch?r.np:'-',S.hasPitch?Object.keys(r.byInn).map(i=>ut('cq.pitInn',{i,n:r.byInn[i]})).join(' '):'-',r.bf,r.h,r.bb+r.hbp,r.k,r.r,r.er].join(' | '));});});
  L.push('',ut('cq.g.hStruct'));
  [0,1].forEach(t=>{L.push(ut('cq.g.struct',{team:S.teams[t],side:side(t),def:S.teams[1-t]}),...runStructure(S,t,al));});
  L.push('',ut('cq.g.hLog'),ut('cq.g.logNote'),
    ut('cq.g.logHead'));
  S.log.forEach(e=>{const io=ET.inning(e.inn,e.half);
    if(e.k==='pa')L.push([io,ut('cq.orderN',{n:e.i+1})+' '+al(e.who),ut('cq.g.outs',{n:e.o|0}),RUNNERS[e.on||'']||'',(e.seq||[]).join('')||'-',e.text+(e.sub?ut('cq.g.sub',{v:al.text(e.sub)}):''),e.runs?ut('cq.g.runs',{n:e.runs,sc:e.sc}):'',al(e.pit||'')].join(' | '));
    else L.push(io+' | '+al.text((e.who?e.who+' ':'')+e.text)+(e.runs?ut('cq.g.runsCol',{n:e.runs,sc:e.sc}):''));});
  return L.join('\n');
}
function gameConsultHTML(gid){const g=games[gid];if(!g||!(g.ev||[]).length)return '';
  return consultBox('game',gid,GQ,o=>gameConsultText(gid,o),ut('cq.g.intro'),ut('cq.g.note'),ut('cq.g.ph'));}

/* チームの相談 */
const TQ=['wl','order','runs','prac'].map(k=>({k,l:ut('cq.tq.'+k+'.l'),q:()=>ut('cq.tq.'+k+'.q')})).concat([{k:'free',l:ut('cq.q.free.l'),q:()=>''}]);
function teamLines(teamId){const out=[];Object.keys(games).forEach(id=>{(gameLines(id)||[]).forEach(L=>{if(L.team===teamId&&sqOK(L))out.push(L);});});
  return out.sort((a,b)=>String(a.date).localeCompare(String(b.date)));}
function teamConsultText(teamId,o){
  const team=rTeam(teamId);if(!team)return '';const TL=teamLines(teamId);
  const al=aliasMaker(o.hide);team.players.slice().sort((a,b)=>numKey(a)-numKey(b)).forEach(p=>al(p.name,true));
  const c=TQ.find(x=>x.k===o.q)||TQ[0],q=(o.q==='free'?String(o.free||'').trim():c.q())||ut('cq.t.default');
  const L=[ut('cq.role')];
  L.push(...consultRules(ut('cq.where')));
  const W=TL.filter(x=>x.win==='W').length,Ls=TL.filter(x=>x.win==='L').length,D=TL.filter(x=>x.win==='D').length;
  L.push('',ut('cq.hAsk'),q,...feelLine(o),...CDEF,'',ut('cq.hRecord'),ut('cq.t.hTeam'),
    ut('cq.t.team',{team:teamLabel(teamId),sq:ui.pv&&ui.pv.sq?ut('cq.t.sq',{v:ui.pv.sq}):'',n:TL.length,range:TL.length?ut('cq.t.range',{from:TL[0].date,to:TL[TL.length-1].date}):'',w:W,l:Ls,d:D?ut('cq.t.draw',{n:D}):'',live:TL.some(x=>x.win==null)?ut('cq.t.live'):''}),
    ut('cq.t.pitch',{n:TL.filter(x=>x.hasPitch).length,hide:o.hide?ut('cq.t.hide'):''}));
  if(!TL.length){L.push(ut('cq.t.none'));return L.join('\n');}
  L.push('',ut('cq.t.hGames'),ut('cq.t.gamesHead'));
  TL.forEach(x=>L.push([x.date,x.opp,x.t?ut('cq.second'):ut('cq.first'),x.R[x.t]+'-'+x.R[1-x.t],x.win==='W'||x.win==='L'||x.win==='D'?ut('cq.t.'+x.win):ut('cq.t.live2'),x.H[0]+'-'+x.H[1],x.E[0]+'-'+x.E[1],INNS(x.lineFor),INNS(x.lineAg)].join(' | ')));
  // 回ごとの得点・失点の合計
  const n=Math.max(...TL.map(x=>Math.max(x.lineFor.length,x.lineAg.length))),rf=[],ra=[];
  for(let i=0;i<n;i++){rf.push(TL.reduce((a,x)=>a+(+x.lineFor[i]||0),0));ra.push(TL.reduce((a,x)=>a+(+x.lineAg[i]||0),0));}
  L.push(ut('cq.t.rf',{v:INNS(rf)}),ut('cq.t.ra',{v:INNS(ra)}));
  // チームの打席（場面別）
  const A=[];TL.forEach(x=>{const seenI={},tt={};x.pas.forEach(a=>{const k=paCount(a.seq),lead=!seenI[a.inn];seenI[a.inn]=1;const kk=a.pit+'|'+a.pid;tt[kk]=(tt[kk]||0)+1;A.push({gid:x.id,date:x.date,win:x.win,inn:a.inn,runners:RUNNERS[a.on]||a.on,risp:/[23]/.test(a.on),seq:a.seq,pitched:x.hasPitch&&a.seq.length>0,two:k.two,first:k.first,pitches:k.n,outs:a.o,on:a.on,lead,tto:a.pit?tt[kk]:0,sf:a.res==='SF',
    kind:paKindOf(a),rbi:a.rbi,xbh:['2B','3B','HR'].indexOf(a.res)>=0,res:a.res,f:a.f,b:k.b,s:k.s});});});
  // 先頭バッターが出塁した回と、しなかった回の得点（全試合）
  let lo=[0,0,0],lf=[0,0,0];TL.forEach(x=>{const seen={};x.pas.forEach(a=>{if(seen[a.inn])return;seen[a.inn]=1;const r=(x.lineFor||[])[a.inn-1]|0,on=a.hit||KIND_RE.bb.test(a.text)||isROE(a),v=on?lo:lf;v[0]++;if(r>0)v[1]++;v[2]+=r;});});
  const P=A.filter(a=>a.pitched),sl=(lab,list)=>{const v=splitLine(list);if(v[SPL.pa])L.push(ut('cq.x.line',{label:lab,list:Object.keys(v).map(k=>k+(v[k]==null?'-':v[k])).join(' ')}));};
  L.push('',ut('cq.t.hBat'));
  sl(ut('cq.sp.all'),A);sl(ut('cq.t.win'),A.filter(a=>a.win==='W'));sl(ut('cq.t.lose'),A.filter(a=>a.win==='L'));sl(ut('cq.sp.risp'),A.filter(a=>a.risp));sl(ut('cq.sp.none'),A.filter(a=>a.runners===RUNNERS['']));
  sl(ut('cq.sp.early'),A.filter(a=>a.inn<=3));sl(ut('cq.sp.late'),A.filter(a=>a.inn>=4));
  if(P.length){sl(ut('cq.sp.two'),P.filter(a=>a.two));sl(ut('cq.sp.notTwo'),P.filter(a=>!a.two));
    L.push(ut('cq.t.first',{n:P.filter(a=>/[SFX]/.test(a.first)).length,p:P.length,avg:(P.reduce((x,a)=>x+a.pitches,0)/P.length).toFixed(1)}));}
  const X=crossTabs(A);if(lo[0]+lf[0])X.push(ut('cq.rs.lead',{on:lo[0],onS:lo[1],onR:lo[2],off:lf[0],offS:lf[1],offR:lf[2]}));if(X.length)L.push('',ut('cq.t.hCross'),...X);
  // 選手ごと
  const by={};TL.forEach(x=>x.bat.forEach(b=>{const k=b.pid||('n:'+b.name);(by[k]=by[k]||{name:b.name,pid:b.pid,rows:[],orders:{}}).rows.push(b);by[k].orders[b.order]=(by[k].orders[b.order]||0)+1;}));
  L.push('',ut('cq.t.hPlayers'),ut('cq.t.playersHead'));
  Object.values(by).map(v=>({v,s:sumBat(v.rows)})).sort((a,b)=>b.s.pa-a.s.pa).forEach(({v,s})=>{const f=v.pid&&findPlayer(v.pid);
    L.push([al(f?f.p.name:v.name,true)+(f?'':ut('cq.t.offRoster')),s.pa,s.ab,s.h,s.d2+s.d3+s.hr,r3(s.avg),r3(s.obp),r3(s.ops),s.k,s.bb+s.hbp,s.sb,s.rbi,ut('cq.orderN',{n:Object.keys(v.orders).sort((a,b)=>v.orders[b]-v.orders[a])[0]})].join(' | '));});
  // ピッチャーごと
  const pb={};TL.forEach(x=>x.pit.forEach(p=>{const k=p.pid||('n:'+p.name);(pb[k]=pb[k]||{name:p.name,pid:p.pid,rows:[]}).rows.push(Object.assign({inn:x.inn},p));}));
  if(Object.keys(pb).length){L.push('',ut('cq.t.hPit'),ut('cq.t.pitHead'));
    Object.values(pb).map(v=>({v,q:sumPit(v.rows)})).sort((a,b)=>b.q.outs-a.q.outs).forEach(({v,q})=>{const f=v.pid&&findPlayer(v.pid);
      L.push([al(f?f.p.name:v.name,true),q.g,fmtIP(q.outs),q.np||'-',q.h,q.bb,q.k,q.r,q.er,ut('cq.t.era',{v:f2(q.era),n:q.inn}),ut('cq.t.wl',{w:q.w,l:q.l})].join(' | '));});}
  // 勝ちと負けの平均
  const avg=(list,f)=>list.length?(list.reduce((a,x)=>a+f(x),0)/list.length).toFixed(1):'-',WL=[[ut('cq.t.win'),TL.filter(x=>x.win==='W')],[ut('cq.t.lose'),TL.filter(x=>x.win==='L')]];
  L.push('',ut('cq.t.hAvg'));
  WL.forEach(([lab,list])=>{if(list.length)L.push(ut('cq.t.avg',{label:lab,n:list.length,r:avg(list,x=>x.R[x.t]),ra:avg(list,x=>x.R[1-x.t]),h:avg(list,x=>x.H[0]),e:avg(list,x=>x.E[0]),bb:avg(list,x=>x.pit.reduce((a,p)=>a+p.bb,0)),k:avg(list,x=>x.bat.reduce((a,b)=>a+b.k,0))}));});
  return L.join('\n');
}
function teamConsultHTML(teamId){if(!teamLines(teamId).length)return '';
  return consultBox('team',teamId,TQ,o=>teamConsultText(teamId,o),ut('cq.t.intro'),ut('cq.t.note'),ut('cq.t.ph'));}
// shared/share.v1.js が読み込めないときの予備（今までのコピー処理）
async function copyText(t){
  try{if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(t);return true;}}catch(e){}
  try{const a=document.createElement('textarea');a.value=t;a.setAttribute('readonly','');a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();a.setSelectionRange(0,t.length);
    const ok=document.execCommand('copy');a.remove();return ok;}catch(e){return false;}}

// 集めるのは、名簿のチームを選んでいる側（自チーム）だけ。1試合・1チーム分を1行にする。
const LC={};
function gameLines(id){
  const g=games[id];if(!g||!Array.isArray(g.rt)||!(g.ev||[]).length)return null;
  const sides=[0,1].filter(t=>g.rt[t]&&rTeam(g.rt[t]));if(!sides.length)return null;
  const key=(g.upd||0)+'|'+(g.ev||[]).length+'|'+g.rt.join(',')+'|'+((g.sq||[]).join(','))+'|'+ROSTER_V;
  if(LC[id]&&LC[id].key===key)return LC[id].v;
  const S=replayRO(g),v=sides.map(t=>{const team=rTeam(g.rt[t]);
    const bat=[...S.bst[t].values()].filter(r=>r.pa>0||r.sb||r.r).map(r=>({pid:rp(r.pid)||pidByName(team,r.n),name:r.n,order:r.i+1,
      pa:r.pa,ab:r.ab,h:r.h,d2:r.d2,d3:r.d3,hr:r.hr,rbi:r.rbi,r:r.r,bb:r.bb,hbp:r.hbp,k:r.k,sb:r.sb,sf:r.sf,res:r.pas.map(x=>x.lbl)}));
    const pit=[...S.pst[t].values()].map(q=>({pid:rp(q.pid)||pidByName(team,q.n),name:q.n,outs:q.outs,np:S.hasPitch?q.np:0,h:q.h,bb:q.bb+q.hbp,k:q.k,r:q.r,er:q.er,
      mark:S.dec?(t===S.win&&S.dec.W===q.n?'W':t!==S.win&&S.win>=0&&S.dec.L===q.n?'L':t===S.win&&S.dec.S===q.n?'S':S.dec.H.indexOf(t+'|'+q.n)>=0?'H':''):''}));
    const spray=S.spray[t].map(d=>({x:d.x,y:d.y,hit:d.hit,pid:rp(d.pid)||pidByName(team,d.n)}));
    const pas=S.log.filter(e=>e.k==='pa'&&e.half===t).map(e=>({pid:rp(e.pid)||pidByName(team,e.who),inn:e.inn,o:e.o|0,on:e.on||'',seq:(e.seq||[]).join(''),text:e.text,res:e.res||'',f:e.f|0,hit:!!e.hit,rbi:e.rbi|0,pit:e.pit||''}));
    const pitIn=[...S.pst[t].values()].map(q=>({pid:rp(q.pid)||pidByName(team,q.n),byInn:q.byInn,i0:q.i0,i1:q.i1}));
    return {id,t,team:poolOf(g.rt[t]),sq:squadOf(g,t),date:g.date||'',opp:S.teams[1-t],ended:S.ended,R:S.R,inn:regInn(g),sample:!!g.sample,pas,pitIn,hasPitch:!!S.hasPitch,
      lineFor:S.line[t].slice(),lineAg:S.line[1-t].slice(),H:[S.H[t],S.H[1-t]],E:[S.E[t],S.E[1-t]],
      win:!S.ended?null:(S.R[t]>S.R[1-t]?'W':S.R[t]<S.R[1-t]?'L':'D'),bat,pit,spray};});
  LC[id]={key,v};return v;
}
const BATK=['pa','ab','h','d2','d3','hr','rbi','r','bb','hbp','k','sb','sf'];
function sumBat(list){
  const s={g:list.length};BATK.forEach(k=>{s[k]=list.reduce((a,b)=>a+(+b[k]||0),0);});
  const bb=s.bb+s.hbp;s.avg=s.ab?s.h/s.ab:NaN;const den=s.ab+bb+s.sf;s.obp=den?(s.h+bb)/den:NaN;
  s.slg=s.ab?(s.h+s.d2+2*s.d3+3*s.hr)/s.ab:NaN;s.ops=(isFinite(s.obp)||isFinite(s.slg))?(isFinite(s.obp)?s.obp:0)+(isFinite(s.slg)?s.slg:0):NaN;
  s.kr=s.pa?s.k/s.pa:NaN;return s;}
function sumPit(list){const s={g:list.length};['outs','np','h','bb','k','r','er'].forEach(k=>{s[k]=list.reduce((a,b)=>a+(+b[k]||0),0);});
  const cnt={};list.forEach(p=>{cnt[p.inn]=(cnt[p.inn]||0)+1;});s.inn=+Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]||b-a)[0]||7;
  s.era=s.outs?s.er*s.inn*3/s.outs:NaN;s.kr=s.outs?s.k*s.inn*3/s.outs:NaN;s.w=list.filter(p=>p.mark==='W').length;s.l=list.filter(p=>p.mark==='L').length;return s;}
// その選手の試合ごとの行（新しい順）。1試合で打順の枠が変わっても1試合に合算する
// 全選手の試合ごとの行を1回でまとめ、記録・名簿が変わるまで使い回す（選手一覧で選手の数だけ全試合を見直さない）
let PRC=null;
// 選手カルテで「Aチームだけ」などに絞っているとき、その区分の試合だけを数える
const sqOK=L=>!(ui.pv&&ui.pv.sq)||L.sq===ui.pv.sq;
function playerRows(pid){return playerRowsAll(pid).filter(r=>sqOK(r.L));}
function appearGames(pid){const out=new Set();
  Object.keys(games).forEach(id=>{const g=games[id],LL=gameLines(id);if(!g||!LL)return;LL.forEach(L=>{if(!sqOK(L))return;
    const ids=((g.lu||[])[L.t]||[]).map(x=>x&&x.pid).concat((g.ev||[]).filter(e=>(e.t==='sub'||e.t==='add')&&e.tm===L.t).map(e=>e.pid));
    if(ids.filter(Boolean).some(q=>rp(q)===pid))out.add(id);});});
  return out.size;}
function playerRowsAll(pid){
  const sig=ROSTER_V+'|'+Object.keys(games).map(id=>{const g=games[id];return id+':'+((g&&g.ev)||[]).length+':'+((g&&g.upd)||0);}).join(',');
  if(!PRC||PRC.sig!==sig){const m=new Map();
    Object.keys(games).forEach(id=>{const LL=gameLines(id);if(!LL)return;LL.forEach(L=>{
      new Set(L.bat.map(x=>x.pid).concat(L.pit.map(x=>x.pid)).filter(Boolean)).forEach(q=>{(m.get(q)||m.set(q,[]).get(q)).push({id,L});});});});
    PRC={sig,m,out:new Map()};}
  if(PRC.out.has(pid))return PRC.out.get(pid);
  const rows=[];
  (PRC.m.get(pid)||[]).forEach(({id,L})=>{
    {const b=L.bat.filter(x=>x.pid===pid),p=L.pit.filter(x=>x.pid===pid);if(!b.length&&!p.length)return;
      let bb=null;if(b.length){bb={res:[]};BATK.forEach(k=>{bb[k]=b.reduce((a,x)=>a+(+x[k]||0),0);});bb.res=b.flatMap(x=>x.res);bb.order=b[0].order;}
      let pp=null;if(p.length){pp={inn:L.inn,mark:p.map(x=>x.mark).filter(Boolean).join('')};['outs','np','h','bb','k','r','er'].forEach(k=>{pp[k]=p.reduce((a,x)=>a+(+x[k]||0),0);});}
      rows.push({id,L,b:bb,p:pp,spray:L.spray.filter(d=>d.pid===pid)});}});
  rows.sort((a,b)=>String(b.L.date).localeCompare(String(a.L.date))||((games[b.id]||{}).created||0)-((games[a.id]||{}).created||0));
  PRC.out.set(pid,rows);return rows;
}
// 勝敗の印のコード（W・L・S・H。1試合で複数のときは続けた文字）を、表示の文字にする
const markText=m=>String(m||'').split('').map(c=>ET.mark[c]||c).join('');
const fmtIP=o=>Math.floor(o/3)+(o%3?' '+(o%3)+'/3':'');
const f2=v=>isFinite(v)?v.toFixed(2):'-';
const pct=v=>isFinite(v)?Math.round(v*100)+'%':'-';
const numKey=p=>{const d=digits(p.number);return d===''?1e9:+d;};   // 背番号0は0番として先頭。番号なしは最後
function tile(v,l){return '<div class="tile"><b>'+v+'</b><small>'+l+'</small></div>';}
function karteTeams(){return allTeams().filter(x=>x.t.players.some(p=>p.name));}
// 「すべて／Aチーム／Bチーム…」：名簿の区分と、実際の試合にある区分
function sqFilter(teamId){const f=findTeam(teamId);if(!f)return '';const set=new Set(f.c.squads);
  Object.keys(games).forEach(id=>{(gameLines(id)||[]).forEach(L=>{if(L.team===teamId&&L.sq)set.add(L.sq);});});
  if(!set.size)return '';const cur=(ui.pv&&ui.pv.sq)||'';
  return '<div class="chips sqf" role="group" aria-label="'+ut('karte.sqLabel')+'">'+[''].concat([...set]).map(q=>'<button class="chip'+(cur===q?' on':'')+'" data-act="p-sq" data-v="'+esc(q)+'" aria-pressed="'+(cur===q)+'">'+(q?esc(q):ut('karte.sqAll'))+'</button>').join('')+'</div>';}
function viewPlayers(){
  const PV=ui.pv||(ui.pv={team:'',pid:null,edit:false});
  if(PV.pid&&findPlayer(PV.pid))return playerDetail(PV.pid);
  PV.pid=null;
  let h='<nav class="top"><button class="back" data-act="p-home">‹ '+esc(navLabel())+'</button></nav><header class="mast"><h1>'+ut('karte.title')+'</h1><p>'+ut('karte.tagline')+'</p></header>'+banners();
  const ts=karteTeams();
  if(!ts.length)return h+'<p class="empty">'+ut('karte.noRoster')+'</p><button class="btn primary wide" data-act="roster">'+ut('karte.addRoster')+'</button>';
  if(!ts.some(x=>x.t.id===PV.team))PV.team=(ts.find(x=>!x.c.sample)||ts[0]).t.id;
  if(ts.length>1)h+='<div class="chips">'+ts.map(x=>'<button class="chip'+(x.t.id===PV.team?' on':'')+'" data-act="p-team" data-v="'+esc(x.t.id)+'">'+esc(teamLabel(x.t.id))+(x.c.sample?ut('karte.sample'):'')+'</button>').join('')+'</div>';
  h+=sqFilter(PV.team);
  const team=rTeam(PV.team);
  const card=p=>{const rows=playerRows(p.id),bat=rows.filter(r=>r.b),s=sumBat(bat.map(r=>r.b));
    return '<button class="pcard'+(p.left?' gone':'')+'" data-act="p-open" data-pid="'+esc(p.id)+'"><span class="no">'+esc(digits(p.number)!==''?digits(p.number):'-')+'</span><span class="pn">'+esc(p.name)+'</span>'+
      '<small>'+(rows.length?ut('karte.games',{n:rows.length})+(bat.length?ut('karte.avg',{v:fr(s.avg)}):''):ut('karte.noGames'))+(p.goal?ut('karte.goalSep')+'<b>'+ut('karte.hasGoal')+'</b>':'')+'</small></button>';};
  const all=team.players.filter(p=>p.name).slice().sort((a,b)=>numKey(a)-numKey(b));
  const act=all.filter(p=>!p.left),gone=all.filter(p=>p.left);
  h+='<div class="pgrid">'+act.map(card).join('')+'</div>';
  if(gone.length)h+='<h2>'+ut('karte.left')+'</h2><div class="pgrid">'+gone.map(card).join('')+'</div>';
  const n=Object.keys(games).filter(id=>(gameLines(id)||[]).some(L=>L.team===PV.team&&sqOK(L))).length,
    miss=Object.keys(games).filter(id=>{const g=games[id];return g&&(g.ev||[]).length&&!gameLines(id)&&!g.sample;}).length;
  h+=teamConsultHTML(PV.team);
  h+='<p class="foot">'+ut('karte.foot',{n})+(miss?'<br><b>'+ut('karte.missTitle',{n:miss})+'</b>'+ut('karte.missBody'):'')+'</p>';
  return h;
}
function playerDetail(pid){
  const PV=ui.pv,{p,t,c}=findPlayer(pid),rows=playerRows(pid),bat=rows.filter(r=>r.b),pit=rows.filter(r=>r.p&&(r.p.outs||r.p.np||r.p.h||r.p.bb||r.p.r));
  const s=sumBat(bat.map(r=>r.b)),recent=sumBat(bat.slice(0,5).map(r=>r.b));
  let h='<nav class="top"><button class="back" data-act="p-back">‹ '+esc(navLabel())+'</button><div class="gtitle">'+esc(teamLabel(t.id))+(PV.sq?ut('karte.squadSep')+esc(PV.sq):'')+'</div></nav>';
  h+=sqFilter(t.id);
  const nh=numberHistory(pid);
  h+='<div class="phead"><span class="no">'+esc(digits(p.number)!==''?digits(p.number):'-')+'</span><div><h1>'+esc(p.name)+'</h1><p>'+(p.nick?esc(p.nick)+ut('karte.nickSep'):'')+(p.left?ut('karte.leftMark'):'')+(()=>{const ap=Math.max(appearGames(pid),new Set(rows.map(r=>r.id)).size),bg=rows.filter(r=>r.b&&r.b.pa).length,pg=rows.filter(r=>r.p&&(r.p.outs||r.p.np||r.p.h||r.p.bb||r.p.r)).length;
      // 出場試合（スタメン・途中出場）と、打席があった試合・登板した試合を分けて出す（守備だけの出場もある）
      return ut('karte.appear',{n:ap})+(ap>bg||pg?ut('karte.appearSplit',{bat:bg,pit:pg?ut('karte.appearPit',{n:pg}):''}):'');})()+'</p>'+
    (nh.length>1?'<p class="nhist">'+ut('karte.numbers',{list:nh.map(x=>ut('karte.numberRange',{no:esc(x.no),from:md(x.from),to:x.to!==x.from?ut('karte.numberTo',{to:md(x.to)}):''})).join(' → ')})+'</p>':'')+'</div></div>';
  const story=c.sample&&pid===storyPid()&&hasStory(),ins=story?storyInsight(pid):'';
  // 今の課題
  h+='<section class="goal"><b>'+ut('karte.goal')+'</b>';
  if(PV.edit&&ui.canWrite)h+='<textarea id="p-goal" maxlength="200" rows="3" placeholder="'+ut('karte.goalPh')+'">'+esc(PV.draft!=null?PV.draft:p.goal)+'</textarea>'+
    (p.goal?'<p class="hint">'+ut('karte.goalEditNote')+'</p>':'')+
    '<div class="row"><button class="btn" data-act="p-goal-cancel">'+ut('sheet.cancel')+'</button><button class="btn primary" data-act="p-goal-save">'+ut('sheet.save')+'</button></div>';
  else h+='<p>'+(p.goal?esc(p.goal):'<span class="hint">'+ut('karte.goalNone')+'</span>')+'</p>'+
    (p.gupd?'<span class="hint">'+ut('karte.goalSince',{date:esc(ET.dateDay(new Date(p.gupd)))})+'</span>':'')+(ui.canWrite?'<button class="btn sm" data-act="p-goal-edit">'+(p.goal?ut('karte.goalChange'):ut('karte.goalWrite'))+'</button>':'');
  const gp=goalPeriods(p).filter(x=>!x.cur);
  if(gp.length)h+='<details class="glog"><summary>'+ut('karte.goalLog',{n:gp.length})+'</summary><ol>'+gp.slice().reverse().map(x=>'<li><b>'+gmark(x.n)+'</b> '+esc(x.text)+'<small>'+ut('karte.goalRange',{from:md(x.from),to:md(x.to)})+'</small></li>').join('')+'</ol></details>';
  h+='</section>';
  const fu=prefs().formUrl;
  if(!c.sample)h+='<a class="btn wide formlink" href="'+esc(fu||ut('karte.formNoteUrl'))+'" target="_blank" rel="noopener">'+ut('karte.formNote')+'</a>';
  h+='<h2>'+ut('karte.batTotal')+'</h2>';
  if(!bat.length)h+='<p class="empty">'+ut('karte.noBat')+'</p>';
  else{const up=bat.length>5&&isFinite(recent.avg)&&isFinite(s.avg)&&recent.avg>s.avg;
    h+='<div class="tiles">'+tile(fr(s.avg),ut('karte.tAvg'))+tile(fr(s.obp),ut('karte.tObp'))+tile(fr(s.ops),ut('karte.tOps'))+tile(s.h,ut('karte.tH'))+tile(s.rbi,ut('karte.tRbi'))+tile(s.bb+s.hbp,ut('karte.tBb'))+tile(s.sb,ut('karte.tSb'))+tile(pct(s.kr),ut('karte.tKr'))+'</div>'+
      '<p class="hint">'+ut('karte.batNote',{g:s.g,pa:s.pa,ab:s.ab,n:Math.min(5,bat.length),avg:fr(recent.avg),rab:recent.ab,up:up?ut('karte.batUp'):''})+'</p>';
    h+='<h2>'+ut('karte.batTrend')+'</h2>'+trendHTML('bat',pid,goalPeriods(p));}
  if(pit.length){const q=sumPit(pit.map(r=>r.p));
    h+='<h2>'+ut('karte.pitTotal')+'</h2><div class="tiles">'+tile(fmtIP(q.outs),ut('karte.tIp'))+tile(q.np||'-',ut('karte.tNp'))+tile(f2(q.era),ut('karte.tEra'))+tile(f2(q.kr),ut('karte.tKr9'))+'</div>'+
      '<p class="hint">'+ut('karte.pitNote',{g:q.g,wl:q.w||q.l?ut('karte.pitWl',{w:q.w,l:q.l}):'',inn:q.inn,pa:pit.some(r=>!r.p.np)?ut('karte.pitPaNote'):''})+'</p>';
    const tp=trendHTML('pit',pid,goalPeriods(p));if(tp)h+='<h2>'+ut('karte.pitTrend')+'</h2>'+tp;}
  h+=consultHTML(pid);
  if(story&&ui.canWrite)h+='<section class="demo next"><button class="btn primary wide" data-act="new">'+ut('karte.startOwn')+'</button><small>'+ut('karte.sampleNote')+'</small></section>';
  if(rows.length){
    h+='<h2>'+ut('karte.byGame')+'</h2><div class="tscroll"><table class="stats krows"><thead><tr><th>'+ut('karte.hDate')+'</th><th>'+ut('karte.hOpp')+'</th><th>'+ut('karte.hLine')+'</th><th>'+ut('karte.hRes')+'</th></tr></thead><tbody>';
    rows.forEach(r=>{const b=r.b,line=b?ut('karte.line',{ab:b.ab,h:b.h})+(b.rbi?ut('karte.lineRbi',{n:b.rbi}):''):'',pl=r.p?ut('karte.ip',{ip:fmtIP(r.p.outs)})+(r.p.k?ut('karte.ipK',{n:r.p.k}):'')+(r.p.mark?ut('karte.ipMark',{m:markText(r.p.mark)}):''):'';
      const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(r.L.date);
      h+='<tr class="click" data-act="open" data-id="'+esc(r.id)+'" data-from="p" tabindex="0"><td>'+(m?(+m[2])+'/'+(+m[3]):'-')+'</td><td>'+esc(r.L.opp)+(r.L.win?' <b class="wl '+r.L.win+'">'+(r.L.win==='W'?ut('karte.win'):r.L.win==='L'?ut('karte.loss'):ut('karte.draw'))+'</b>':'')+'</td><td>'+esc([line,pl].filter(Boolean).join(ut('karte.lineSep')))+'</td><td class="res">'+esc(b?b.res.join(ut('karte.resSep')):'')+'</td></tr>';});
    h+='</tbody></table></div><p class="hint">'+ut('karte.byGameNote')+'</p>';}
  const sp=rows.flatMap(r=>r.spray);
  if(sp.length)h+='<h2>'+ut('karte.sprayAll')+'</h2><svg class="field" viewBox="0 0 300 286" role="img" aria-label="'+esc(ut('karte.sprayLabel',{name:p.name}))+'">'+fieldBase()+sp.map(q=>'<circle class="dot '+(q.hit?'hit':'out')+'" cx="'+(+q.x||0)+'" cy="'+(+q.y||0)+'" r="6"/>').join('')+'</svg><p class="hint">'+ut('karte.sprayNote')+'</p>';
  return h;
}
// 試合後のふりかえり：自チームの選手ごとに今日の成績。名簿のチームが決まっていない試合は設定を促す
function reviewHTML(g,S){
  const LL=gameLines(ui.gid);
  if(!LL){if(!(g.ev||[]).length||!teamCount()||g.sample)return '';
    return '<div class="kprompt"><b>'+ut('review.promptTitle')+'</b><p>'+ut('review.promptBody')+'</p><button class="btn" data-act="k-setrt">'+ut('review.promptBtn')+'</button></div>';}
  if(!S.ended)return '';
  return LL.map(L=>{const by={};L.bat.forEach(b=>{const k=b.pid||('n:'+b.name);(by[k]=by[k]||[]).push(b);});
    const keys=Object.keys(by).sort((x,y)=>by[x][0].order-by[y][0].order);if(!keys.length)return '';
    return '<h2>'+ut('review.title',{team:esc(S.teams[L.t])})+'</h2><div class="card"><ul class="review">'+keys.map(k=>{const a=by[k],b=sumBat(a),pid=a[0].pid,res=a.flatMap(x=>x.res);
      return '<li><span class="rv-n">'+a[0].order+' '+esc(shortName(a[0].name))+'</span><span class="rv-s">'+ut('review.line',{ab:b.ab,h:b.h})+(b.rbi?ut('review.rbi',{n:b.rbi}):'')+(b.sb?ut('review.sb',{n:b.sb}):'')+'<small>'+esc(res.join(ut('karte.resSep')))+'</small></span>'+
        (pid&&findPlayer(pid)?'<button class="btn sm" data-act="k-open" data-pid="'+esc(pid)+'">'+ut('review.karte')+'</button>':'<span class="hint">'+ut('review.notInRoster')+'</span>')+'</li>';}).join('')+'</ul></div>';}).join('');
}

/* ---------- はじめての人向けツアー：どこを見れば何がわかるか ---------- */
// 目的別のチュートリアル。サンプルの試合・名簿を使い、画面をまたいで「どこを見れば何がわかるか」を案内する。
// go：{v:'home'|'roster'|'players'|'game', g:'live'|'done', tab, pid:true}
const G=(g,tab)=>({v:'game',g,tab});
const TOURS={
 view:{t:ut('tour.view.t'),d:ut('tour.view.d'),m:1,steps:[
  {go:G('live','score'),el:()=>$('.mini'),t:ut('tour.view.1.t'),b:ut('tour.view.1.b')},
  {go:G('live','score'),el:()=>$('.tabs'),t:ut('tour.view.2.t'),b:ut('tour.view.2.b')},
  {go:G('live','score'),el:()=>$('#field'),t:ut('tour.view.3.t'),b:ut('tour.view.3.b')},
  {go:G('live','score'),el:()=>$('.status'),t:ut('tour.view.4.t'),b:ut('tour.view.4.b')},
  {go:G('live','score'),el:()=>$('.lastrow'),t:ut('tour.view.5.t'),b:ut('tour.view.5.b')},
  {go:G('live','score'),el:()=>[...document.querySelectorAll('.dock .pad,.dock .qpad')],t:ut('tour.view.6.t'),b:ut('tour.view.6.b')},
  {go:G('live','log'),el:()=>$('.log'),t:ut('tour.view.7.t'),b:ut('tour.view.7.b')},
  {go:G('live','stats'),el:()=>$('.board'),t:ut('tour.view.8.t'),b:ut('tour.view.8.b')},
  {go:G('live','stats'),el:()=>{const h=[...document.querySelectorAll('.rv h2')].find(x=>x.textContent===ut('stat.batting'));return h?[h,h.nextElementSibling]:null;},t:ut('tour.view.9.t'),b:ut('tour.view.9.b')},
  {go:G('live','lineup'),el:()=>$('ol.lu'),t:ut('tour.view.10.t'),b:ut('tour.view.10.b')},
  {go:G('live','score'),el:()=>null,t:ut('tour.view.11.t'),b:ut('tour.view.11.b')}]},
 prep:{t:ut('tour.prep.t'),d:ut('tour.prep.d'),m:1,steps:[
  {go:{v:'home'},el:()=>$('[data-act="roster"]'),t:ut('tour.prep.1.t'),b:ut('tour.prep.1.b')},
  {go:{v:'roster'},el:()=>$('.rtab'),t:ut('tour.prep.2.t'),b:ut('tour.prep.2.b')},
  {go:{v:'home'},el:()=>$('[data-act="new"]'),t:ut('tour.prep.3.t'),b:ut('tour.prep.3.b')},
  {go:G('live','lineup'),el:()=>{const b=$('[data-act="lu-rt"]');return b?[b.parentElement.previousElementSibling,b.parentElement]:null;},t:ut('tour.prep.4.t'),b:ut('tour.prep.4.b')},
  {go:G('live','lineup'),el:()=>[$('#lu-chips'),$('ol.lu')].filter(Boolean),t:ut('tour.prep.5.t'),b:ut('tour.prep.5.b')},
  {go:G('live','score'),el:()=>null,t:ut('tour.prep.6.t'),b:ut('tour.prep.6.b')}]},
 karte:{t:ut('tour.karte.t'),d:ut('tour.karte.d'),m:1,steps:[
  {go:{v:'home'},el:()=>$('[data-act="players"]'),t:ut('tour.karte.1.t'),b:ut('tour.karte.1.b')},
  {go:{v:'players'},el:()=>$('.pgrid'),t:ut('tour.karte.2.t'),b:ut('tour.karte.2.b')},
  {go:{v:'players',pid:true},el:()=>[$('.phead'),$('.tiles')].filter(Boolean),t:ut('tour.karte.3.t'),b:ut('tour.karte.3.b')},
  {go:{v:'players',pid:true},el:()=>$('.trend'),t:ut('tour.karte.4.t'),b:ut('tour.karte.4.b')},
  {go:{v:'players',pid:true},el:()=>$('.goal'),t:ut('tour.karte.5.t'),b:ut('tour.karte.5.b')},
  {go:{v:'players',pid:true},el:()=>$('.krows'),t:ut('tour.karte.6.t'),b:ut('tour.karte.6.b')},
  {go:G('done','stats'),el:()=>{const h=[...document.querySelectorAll('#main h2')].find(x=>{const S=games[ui.gid]&&replayRO(games[ui.gid]);return !!S&&S.teams.some(n=>x.textContent===ut('review.title',{team:n}));});return h?[h,h.nextElementSibling]:null;},t:ut('tour.karte.7.t'),b:ut('tour.karte.7.b')},
  {go:{v:'home'},el:()=>null,t:ut('tour.karte.8.t'),b:ut('tour.karte.8.b')}]},
 ai:{t:ut('tour.ai.t'),d:ut('tour.ai.d'),m:1,steps:[
  {go:{v:'players',pid:true},el:()=>{const c=$('.consult');return c?[c.querySelector('h2'),c.querySelector('.chips')]:null;},t:ut('tour.ai.1.t'),b:ut('tour.ai.1.b')},
  {go:{v:'players',pid:true},el:()=>$('#cq-text'),t:ut('tour.ai.2.t'),b:ut('tour.ai.2.b')},
  {go:{v:'players',pid:true},el:()=>[$('.consult .ck'),$('[data-act="cq-send"]')].filter(Boolean),t:ut('tour.ai.3.t'),b:ut('tour.ai.3.b')},
  {go:G('done','stats'),el:()=>$('.consult'),t:ut('tour.ai.4.t'),b:ut('tour.ai.4.b')},
  {go:{v:'players'},el:()=>$('.consult'),t:ut('tour.ai.5.t'),b:ut('tour.ai.5.b')},
  {go:{v:'home'},el:()=>null,t:ut('tour.ai.6.t'),b:ut('tour.ai.6.b')}]}
};
TOURS.demo={t:ut('tour.demo.t'),d:ut('tour.demo.d'),m:1,steps:[
  {go:{v:'players',pid:true},el:()=>$('.tiles'),t:ut('tour.demo.1.t'),b:ut('tour.demo.1.b')},
  {go:{v:'players',pid:true},el:()=>$('.trend'),t:ut('tour.demo.2.t'),b:ut('tour.demo.2.b')},
  {go:{v:'players',pid:true},el:()=>$('.consult .chips'),t:ut('tour.demo.3.t'),b:ut('tour.demo.3.b')},
  {go:{v:'players',pid:true},el:()=>$('[data-act="cq-send"]'),t:ut('tour.demo.4.t'),b:ut('tour.demo.4.b'),act:()=>'cq-send',al:()=>ut('tour.demo.4.al')}]};

// 記録の入力：サンプルの試合で、実際に押しながら覚える（「やってみる」の手順は、押すと次へ進む）
const evN=()=>{const g=games[ui.gid];return g?g.ev.length:0;},bipN=()=>{const g=games[ui.gid];return g?g.ev.filter(e=>e.t==='bip').length:0;};
TOURS.input={t:ut('tour.input.t'),d:ut('tour.input.d'),m:2,steps:[
  {go:G('live','score'),el:()=>$('[data-act="pitch"][data-k="B"]'),t:ut('tour.input.1.t'),b:ut('tour.input.1.b'),do:1,done:b=>evN()>b.n},
  {go:G('live','score'),el:()=>[...document.querySelectorAll('[data-act="pitch"][data-k="C"],[data-act="pitch"][data-k="S"],[data-act="pitch"][data-k="F"]')],t:ut('tour.input.2.t'),b:ut('tour.input.2.b'),do:1,done:b=>evN()>b.n},
  {go:G('live','score'),el:()=>$('[data-act="bip"]'),t:ut('tour.input.3.t'),b:ut('tour.input.3.b'),do:1,done:b=>ui.sheet==='res'||ui.mode==='place'||bipN()>b.bip},
  {go:G('live','score'),el:()=>$('#sheet .panel'),t:ut('tour.input.4.t'),b:ut('tour.input.4.b'),do:1,done:b=>ui.mode==='place'||bipN()>b.bip},
  {go:G('live','score'),el:()=>ui.sheet?$('#sheet .panel'):$('.place .fgrid'),t:ut('tour.input.5.t'),b:ut('tour.input.5.b'),do:1,done:b=>bipN()>b.bip&&!ui.sheet},
  {go:G('live','score'),el:()=>$('.lastrow'),t:ut('tour.input.6.t'),b:ut('tour.input.6.b')},
  {go:G('live','score'),el:()=>[$('#field'),$('[data-act="runner"]')].filter(Boolean),t:ut('tour.input.7.t'),b:ut('tour.input.7.b')},
  {go:G('live','score'),el:()=>$('[data-act="more"]'),t:ut('tour.input.8.t'),b:ut('tour.input.8.b')},
  {go:G('live','score'),el:()=>null,t:ut('tour.input.9.t'),b:ut('tour.input.9.b')}]};
// 「やってみる」の手順：画面を押せるようにし、押したら次へ。画面が変わったら光る場所を合わせ直す
function tourTick(){if(ui.tour==null||!$('#tour'))return;const st=TOURS[ui.tourKey]&&TOURS[ui.tourKey].steps[ui.tour];if(!st||!st.do)return;
  if(st.done(ui.tourBase||{})){if(!ui.tourNext){ui.tourNext=setTimeout(()=>{ui.tourNext=0;if(ui.tour!=null){ui.tour++;tourShow();}},450);}return;}
  requestAnimationFrame(()=>{let els=st.el();if(els&&!Array.isArray(els))els=[els];tourPlace((els||[]).filter(Boolean));});}
{const r0=render,s0=renderSheet;render=function(){r0();tourTick();};renderSheet=function(){s0();tourTick();};}
TOURS.subs={t:ut('tour.subs.t'),d:ut('tour.subs.d'),m:1,steps:[
  {go:G('live','score'),el:()=>$('[data-act="subs"]'),t:ut('tour.subs.1.t'),b:ut('tour.subs.1.b')},
  {go:{v:'game',g:'live',tab:'lineup',subs:1},el:()=>[...document.querySelectorAll('[data-act="lu-team"]')],t:ut('tour.subs.2.t'),b:ut('tour.subs.2.b')},
  {go:{v:'game',g:'live',tab:'lineup',subs:1},el:()=>$('ol.lu'),t:ut('tour.subs.3.t'),b:ut('tour.subs.3.b')},
  {go:{v:'game',g:'live',tab:'lineup',subs:1},el:()=>{const s=[...document.querySelectorAll('ol.lu select')].find(x=>x.value==='1'||(x.options[x.selectedIndex]&&x.options[x.selectedIndex].text||'').includes(POS[1]));return s?s.closest('li'):null;},t:ut('tour.subs.4.t'),b:ut('tour.subs.4.b')},
  {go:{v:'game',g:'live',tab:'lineup',subs:1},el:()=>$('[data-act="lu-save"]'),t:ut('tour.subs.5.t'),b:ut('tour.subs.5.b')},
  {go:G('live','score'),el:()=>null,t:ut('tour.subs.6.t'),b:ut('tour.subs.6.b')}]};
TOURS.after={t:ut('tour.after.t'),d:ut('tour.after.d'),m:1,steps:[
  {go:G('live','score'),el:()=>$('[data-act="more"]'),t:ut('tour.after.1.t'),b:ut('tour.after.1.b')},
  {go:G('done','stats'),el:()=>$('nav.top .linebtn'),t:ut('tour.after.2.t'),b:ut('tour.after.2.b')},
  {go:G('done','stats'),el:()=>$('.imgbtn'),t:ut('tour.after.3.t'),b:ut('tour.after.3.b')},
  {go:G('done','stats'),el:()=>{const c=$('.consult');return c?[c.querySelector('h2'),c.querySelector('.chips')]:null;},t:ut('tour.after.4.t'),b:ut('tour.after.4.b')},
  {go:{v:'home'},el:()=>$('[data-act="backup"]'),t:ut('tour.after.5.t'),b:ut('tour.after.5.b')},
  {go:{v:'home'},el:()=>null,t:ut('tour.after.6.t'),b:ut('tour.after.6.b')}]};
const TOUR_KEYS=['demo','view','input','subs','after','prep','karte','ai'];
function toursSeen(){const result=readStoredJson(KEYS.toursSeen);return result.ok&&result.value?result.value:{};}
function tourList(){const seen=toursSeen();
  return '<ul class="tours">'+TOUR_KEYS.map(k=>{const T=TOURS[k];return '<li><button class="tourbtn" data-act="tour-go" data-v="'+k+'"><b>'+esc(T.t)+(seen[k]?'<span class="seen">'+ut('tour.seen')+'</span>':'')+'</b><small>'+esc(T.d)+ut('tour.min',{n:T.m})+'</small></button></li>';}).join('')+'</ul>';}
// サンプルの試合（途中・終了）と名簿を用意する。ない分だけ作る
function tourCtx(){
  const keep={gid:ui.gid,tab:ui.tab};const find=done=>Object.keys(games).find(id=>{const g=games[id];return g&&g.sample&&!!replay(g).ended===done;});
  if(!find(false))makeSample(false);if(!find(true))makeSample(true);
  ui.gid=keep.gid;ui.tab=keep.tab;
  const tid=sampleTeam(),team=rTeam(tid);let pid='',best=-1;
  if(team)team.players.forEach(p=>{const n=playerRows(p.id).filter(r=>r.b).reduce((a,r)=>a+r.b.pa,0);if(n>best){best=n;pid=p.id;}});
  return {live:find(false),done:find(true),tid,pid};}
function tourStart(key){closeSheet();const T=TOURS[key||'view'];if(!T)return;ui.tourKey=key||'view';ui.tourCtx=key==='demo'?{tid:sampleTeam(),pid:ensureStory()}:tourCtx();ui.tourAt='';ui.tour=0;tourShow();if(window.DTPopup)DTPopup.sync();}
function tourEnd(){const key=ui.tourKey;ui.tour=null;const o=$('#tour');if(o)o.remove();
  if(writeStoredJson(KEYS.tourSeen,1)){const s=toursSeen();s[key]=1;writeStoredJson(KEYS.toursSeen,s);}
  if(key==='demo'){ui.ret=null;render();if(window.DTPopup)DTPopup.sync();return;}   // 体験のあとは、そのままカルテ（送るボタンの所）に
  if(key==='view'||key==='input'||key==='subs'){ui.view='';if(ui.tourCtx&&games[ui.tourCtx.live]){ui.gid=ui.tourCtx.live;ui.tab='score';}}else{ui.gid=null;ui.view='';}
  ui.ret=null;render();window.scrollTo(0,0);if(window.DTPopup)DTPopup.sync();}
function tourGo(go){const c=ui.tourCtx,k=JSON.stringify(go);if(ui.tourAt===k)return;ui.tourAt=k;
  ui.mode='idle';ui.pend=null;ui.luDraft=null;ui.luFrom='';ui.luFix=false;ui.ret=null;ui.cq=null;
  if(go.v==='game'){ui.view='';ui.gid=go.g==='done'?c.done:c.live;ui.tab=go.tab||'score';if(go.tab==='lineup'){const g=games[ui.gid];ui.luTeam=g&&(g.rt||[])[1]&&!(g.rt||[])[0]?1:0;}
    if(go.subs){const S=replayRO(games[ui.gid]);ui.luTeam=S&&!S.ended?1-S.half:ui.luTeam;ui.luFix=false;ui.luDraft=null;ui.luFrom='score';}}
  else{ui.gid=null;ui.view=go.v==='home'?'':go.v;
    if(go.v==='players')ui.pv={team:c.tid,pid:go.pid?c.pid:null,edit:false};
    if(ui.tourKey==='demo'&&go.pid){ui.cq={scope:'player',key:c.pid,q:'grow',free:'',feel:'',hide:true};ui.trB='obp';}
    if(go.v==='roster'){ui.rd=null;}}
  render();
  if(go.v==='roster'){const sc=ui.rd&&ui.rd.find(x=>x.sample);if(sc){ui.rdClub=sc.id;ui.rdTeam=(sc.teams[0]||{}).id||'';render();}}
  window.scrollTo(0,0);}
function tourShow(){
  const T=TOURS[ui.tourKey],st=T&&T.steps[ui.tour];if(!st)return tourEnd();
  ui.tourBase={n:typeof evN==='function'?evN():0,bip:typeof bipN==='function'?bipN():0};
  tourGo(st.go);
  let o=$('#tour');
  if(!o){o=document.createElement('div');o.id='tour';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
    o.innerHTML='<div class="tmask"></div><div class="tspot"></div><div class="tcard"></div>';document.body.appendChild(o);}
  o.setAttribute('aria-label',T.t);o.classList.toggle('do',!!st.do);
  const last=ui.tour===T.steps.length-1;
  o.querySelector('.tcard').innerHTML='<span class="tn">'+ut('tour.step',{title:esc(T.t),i:ui.tour+1,n:T.steps.length})+'</span><h3>'+esc(st.t)+'</h3><p>'+esc(st.b)+'</p>'+
    '<div class="tbar">'+(last?(st.act?'<button class="link" data-tour="end">'+ut('tour.close')+'</button>':''):'<button class="link" data-tour="end">'+ut('tour.end')+'</button>')+(ui.tour?'<button class="btn" data-tour="prev">'+ut('tour.prev')+'</button>':'')+
    (last&&st.act?'<button class="btn primary" data-tour="act">'+esc(st.al())+'</button>':st.do?'<button class="btn" data-tour="next">'+ut('tour.skip')+'</button>':'<button class="btn primary" data-tour="next">'+(last?ut('tour.close'):ut('tour.next'))+'</button>')+'</div>';
  // 対象が見えるところまでスクロールしてから、明るく抜く
  let els=st.el();if(els&&!Array.isArray(els))els=[els];els=(els||[]).filter(Boolean);
  if(els.length){const r0=els[0].getBoundingClientRect();if(r0.top<8||r0.top>innerHeight*0.45)window.scrollBy(0,r0.top-(st.go.v==='game'&&st.go.tab==='score'?8:72));}
  requestAnimationFrame(()=>tourPlace(els));
  const nb=o.querySelector('[data-tour="next"]');if(nb)nb.focus({preventScroll:true});
}
function tourPlace(els){
  const o=$('#tour');if(!o)return;const sp=o.querySelector('.tspot'),cd=o.querySelector('.tcard'),H=innerHeight,ch=cd.offsetHeight+16;
  cd.classList.remove('up','down');
  if(!els||!els.length){sp.style.cssText='left:50%;top:40%;width:0;height:0';cd.style.top=Math.max(16,(H-ch)/2)+'px';cd.style.bottom='';return;}
  let L=1e9,T=1e9,R=-1e9,B=-1e9;els.forEach(e=>{const r=e.getBoundingClientRect();L=Math.min(L,r.left);T=Math.min(T,r.top);R=Math.max(R,r.right);B=Math.max(B,r.bottom);});
  L-=6;T-=6;R+=6;B+=6;T=Math.max(T,4);
  let top;
  if(H-B>=ch)top=B+10;            // 下に出す
  else if(T>=ch)top=T-ch+6;       // 上に出す
  else{B=Math.min(B,H-ch-6);top=B+10;} // 長いもの（経過など）は見えている部分だけ抜いて、下に出す
  sp.style.cssText='left:'+L+'px;top:'+T+'px;width:'+Math.max(0,R-L)+'px;height:'+Math.max(0,B-T)+'px';
  cd.style.top=top+'px';cd.style.bottom='';
  // 光っている所を指す三角（カードが下なら上向き、上なら下向き）
  const cr=cd.getBoundingClientRect(),ax=Math.max(24,Math.min(cr.width-24,(L+R)/2-cr.left));
  cd.style.setProperty('--ax',ax+'px');cd.classList.add(top>T?'up':'down');
}
document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('[data-tour]');if(!b)return;ev.stopPropagation();ev.preventDefault();
  const k=b.dataset.tour;if(k==='end')return tourEnd();
  if(k==='act'){const st=TOURS[ui.tourKey].steps[ui.tour],a=st&&st.act&&st.act();tourEnd();if(a&&acts[a])acts[a]($('[data-act="'+a+'"]'));return;}ui.tour+=k==='prev'?-1:1;if(ui.tour>=TOURS[ui.tourKey].steps.length)return tourEnd();tourShow();},true);
addEventListener('resize',()=>{if(ui.tour!=null)tourShow();});
document.addEventListener('keydown',ev=>{if(ui.tour==null)return;if(ev.key==='Escape'){ev.stopImmediatePropagation();tourEnd();}
  else if(ev.key==='ArrowRight'){ui.tour++;ui.tour<TOURS[ui.tourKey].steps.length?tourShow():tourEnd();}else if(ev.key==='ArrowLeft'&&ui.tour>0){ui.tour--;tourShow();}},true);
/* ---------- field pointer handling ---------- */
function svgPt(svg,ev){
  const m=svg.getScreenCTM();if(!m)return {x:150,y:140};
  const p=svg.createSVGPoint();p.x=ev.clientX;p.y=ev.clientY;const q=p.matrixTransform(m.inverse());
  return {x:Math.max(8,Math.min(292,q.x)),y:Math.max(8,Math.min(278,q.y))};
}
function moveTok(g,pt){g.setAttribute('transform','translate('+pt.x.toFixed(1)+','+pt.y.toFixed(1)+')');}
function bindField(){
  const svg=$('#field');if(!svg)return;
  svg.addEventListener('pointerdown',ev=>{
    const tok=ev.target.closest('[data-f],[data-rn]');const pt=svgPt(svg,ev);
    if(ui.mode==='place'){
      let f=tok&&tok.dataset.f?+tok.dataset.f:0;
      if(!f){let best=1e9;for(let p=1;p<=9;p++){const d=Math.hypot(FP[p][0]-pt.x,FP[p][1]-pt.y);if(d<best){best=d;f=p;}}}
      const g=svg.querySelector('[data-f="'+f+'"]');
      ui.drag={type:'f',f,g,pt};moveTok(g,pt);
      try{svg.setPointerCapture(ev.pointerId);}catch(e){}
      ev.preventDefault();
    }else if(tok&&tok.dataset.f&&canInput()&&ui.mode==='idle'&&!(quickMode(games[ui.gid])&&false)){
      ui.drag={type:'ft',f:+tok.dataset.f,start:pt,pt,moved:false};
      try{svg.setPointerCapture(ev.pointerId);}catch(e){}
      ev.preventDefault();
    }else if(tok&&tok.dataset.rn&&canInput()){
      ui.drag={type:'r',from:+tok.dataset.rn,g:tok,start:pt,pt,moved:false};
      try{svg.setPointerCapture(ev.pointerId);}catch(e){}
      ev.preventDefault();
    }
  });
  svg.addEventListener('pointermove',ev=>{
    const d=ui.drag;if(!d)return;const pt=svgPt(svg,ev);d.pt=pt;
    if(d.type==='ft'){if(Math.hypot(pt.x-d.start.x,pt.y-d.start.y)>12)d.moved=true;return;}
    if(d.type==='r'){if(Math.hypot(pt.x-d.start.x,pt.y-d.start.y)>12)d.moved=true;if(!d.moved)return;}
    moveTok(d.g,pt);
  });
  svg.addEventListener('pointerup',()=>{
    const d=ui.drag;if(!d)return;ui.drag=null;
    if(d.type==='f'){ui.pend.f=d.f;ui.pend.x=d.pt.x;ui.pend.y=d.pt.y;afterPlace();return;}
    if(d.type==='ft'){if(!d.moved){ui.pend={pre:1,res:null,q:quickMode(games[ui.gid])?1:0,f:d.f,x:FP[d.f][0],y:FP[d.f][1],b:0,r:{}};openSheet('res');}return;}
    let to=null;
    if(d.moved){let best=44;[2,3,4].forEach(k=>{if(k<=d.from)return;const q=Math.hypot(BP[k][0]-d.pt.x,BP[k][1]-d.pt.y);if(q<best){best=q;to=k;}});}
    render();openRun(d.from,to);
  });
  svg.addEventListener('pointercancel',()=>{if(ui.drag){ui.drag=null;render();}});
}

/* ---------- start ---------- */
const hot=window.claude&&window.claude.hot;
if(hot&&hot.snapshot)hot.snapshot(()=>({gid:ui.gid,tab:ui.tab}));
function start(d){if(d&&d.gid){ui.gid=d.gid;ui.tab=d.tab||'score';}boot();}
if(hot&&hot.ready)hot.ready(start);else start((hot&&hot.data)||{});
