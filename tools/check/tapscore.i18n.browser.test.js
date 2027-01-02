// TapScore の多言語化（TapScore/I18N.md）の各段階で、日本語版の画面が変わらないことを確かめる（Brief #135）。
// main（変更の前）の版の TapScore と、今の TapScore を、同じ時刻・同じ乱数で開き、
// ホーム・見本（「体験をはじめる」）の選手のカルテ・見本の試合の各タブ・名簿の画面と、書き出した試合のHTMLの本文を並べ比べる。
// main の版のサーバーは、TapScore/ の中のファイルをすべて main の版から出す（入口が今の版の app.js を読まないように）。
// 試合の記録の計算（replay）が作る文も、決まった乱数で作った多くの試合で比べる（段階2）。
// あわせて、書き出した試合のHTMLを通信なしで単独で開いたときに、色の変数（shared/tokens.v1.css）が効いていることを確かめる。
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import http from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";
import { tapscoreTerms } from "./tapscore-terms.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const NOW = new Date("2026-05-03T03:00:00Z"); // 日本時間 2026-05-03（日）12:00
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "application/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg"
};

// 意図して変えた所（見た目が変わる直し）。比べる元の版にまだこの直しがないときだけ、元の版の app.js に同じ直しを当ててから比べる。
// こうすると、ほかの所が変わっていないことを確かめられる。元の版に直しが入ったあとは、当てる所がなくなり何もしない。
// 失策・野選・外野への単打の見分け（PR：失策で出塁した打席をアウトに数えていたのを直す）。打席の種類を文ではなく記録のコードで見分ける
const BASE_FIXES = [
// ホームの一番下に、言語の切りかえを足した。main の版にも同じ直しを当てて比べる
[
"'home.help':'使い方・Q&A',",
"'home.help':'使い方・Q&A','home.lang':'言語',"
],
[
"  h+='<p class=\"foot\">'+(ui.local?ut('home.footLocal'):ut('home.footShared'))+'</p>';\n  return h;",
"  // 言語の切りかえ（言語が2つ以上あるときだけ）。記録が言語ごとに分かれることは、使い方ページに書く（I18N.md 決定10）\n  if(ui.local&&LANGS.length>1)h+='<nav class=\"langs\" aria-label=\"'+ut('home.lang')+'\"><span>'+ut('home.lang')+'</span>'+LANGS.map(x=>x.code===LANG_ENTRY.code?'<strong lang=\"'+esc(x.code)+'\" aria-current=\"true\">'+esc(x.label)+'</strong>':'<a lang=\"'+esc(x.code)+'\" hreflang=\"'+esc(x.code)+'\" href=\"/TapScore/'+esc(x.segment||'')+'\">'+esc(x.label)+'</a>').join('')+'</nav>';\n  h+='<p class=\"foot\">'+(ui.local?ut('home.footLocal'):ut('home.footShared'))+'</p>';\n  return h;"
],
// 投手の質問の相談文と画面に、肩・ひじの安全の文（DUGOUTTOOLS.md §7）を足した。main の版にも同じ文を足して比べる
[
"  L.push(ut('cq.growRule1'),ut('cq.growRule2'));\n  L.push('',ut('cq.hAsk'),q,...feelLine(o));",
"  L.push(ut('cq.growRule1'),ut('cq.growRule2'));\n  if(o.q==='pitch')L.push('- 肩やひじに痛み・違和感がある選手は、投げさせない前提で考えてください。');\n  L.push('',ut('cq.hAsk'),q,...feelLine(o));"
],
[
"'+esc(x.l)+'</button>').join('')+'</div>';\n  if(o.q==='free')h+=",
"'+esc(x.l)+'</button>').join('')+'</div>';\n  if(scope==='player'&&o.q==='pitch')h+='<p class=\"cqwarn\" role=\"note\">肩やひじに痛み・違和感がある選手は、AIに相談せず、投げさせないでください。</p>';\n  if(o.q==='free')h+="
],
// 共有の文の最後の行（I18N.md 論点4の決定。日本語版にも足した）。main の版にも同じ行を足して比べる
[
"text:last.text}));}\n  return L.join('\\n');}\nfunction lineCell",
"text:last.text}));}\n  L.push('','（TapScoreで記録 · DugoutTools）');\n  return L.join('\\n');}\nfunction lineCell"
],
[
"    kindText:{k:'三振',bb:'四球|死球',walk:'四球',sac:'犠',roe:'失策|野選'},",
"    kindText:{k:'三振',bb:'四球|死球',walk:'四球',sac:'犠',kd:'振り逃げ'},"
],
[
"// 経過の文から打席の種類を見分ける正規表現（言葉の表 ET.kindText から作る）\nconst KIND_RE=Object.fromEntries(Object.entries(ET.kindText).map(([k,v])=>[k,new RegExp(v)]));",
"// 経過の文から打席の種類を見分ける正規表現（言葉の表 ET.kindText から作る）\nconst KIND_RE=Object.fromEntries(Object.entries(ET.kindText).map(([k,v])=>[k,new RegExp(v)]));\n// 打席の種類。安打・失策・野選は、文ではなく記録のコード（hit・res）で見分ける\n// （失策の文は「〜のエラーで出塁」、外野への単打は「〜前ヒット」で、「失策」「安打」の字を含まないため）\nconst isROE=a=>a.res==='E'||a.res==='FC';\nconst paKindOf=a=>KIND_RE.k.test(a.text)?'K':a.hit?'H':KIND_RE.bb.test(a.text)?'BB':KIND_RE.sac.test(a.text)?'SAC':isROE(a)?'ROE':'OUT';\n// 出塁（安打・四死球・失策）。野選は入れない\nconst reached=a=>!!a.hit||KIND_RE.bb.test(a.text)||a.res==='E';"
],
[
"      const kind=KIND_RE.k.test(a.text)?'K':a.hit?'H':KIND_RE.bb.test(a.text)?'BB':KIND_RE.sac.test(a.text)?'SAC':KIND_RE.roe.test(a.text)?'ROE':'OUT';",
"      const kind=paKindOf(a);"
],
[
"    kind:/三振/.test(a.text)?'K':a.hit?'H':/四球|死球/.test(a.text)?'BB':/犠/.test(a.text)?'SAC':/失策|野選/.test(a.text)?'ROE':'OUT',rbi:a.rbi,",
"    kind:paKindOf(a),rbi:a.rbi,"
],
[
"on=a.hit||/四球|死球|失策|野選/.test(a.text),v=on?lo:lf;",
"on=a.hit||KIND_RE.bb.test(a.text)||isROE(a),v=on?lo:lf;"
],
[
"const paKind=e=>/三振/.test(e.text)&&!/振り逃げ/.test(e.text)?'K':e.hit?'H':/四球|死球/.test(e.text)?'BB':/犠/.test(e.text)?'SAC':/失策|野選|振り逃げ/.test(e.text)?'ROE':'OUT';",
"const paKind=e=>KIND_RE.k.test(e.text)&&!KIND_RE.kd.test(e.text)?'K':e.hit?'H':KIND_RE.bb.test(e.text)?'BB':KIND_RE.sac.test(e.text)?'SAC':isROE(e)||KIND_RE.kd.test(e.text)?'ROE':'OUT';"
],
[
"faced.push({gid:id,opp:L.opp,date:L.date,inn:e.inn,b:k.b,first:k.first,n:k.n,text:e.text,seq:sq,lead,at:cum});",
"faced.push({gid:id,opp:L.opp,date:L.date,inn:e.inn,b:k.b,first:k.first,n:k.n,text:e.text,hit:!!e.hit,res:e.res||'',seq:sq,lead,at:cum});"
],
[
"  const sum={対戦打者:faced.length,四死球:cnt(a=>/四球|死球/.test(a.text)),三振:cnt(a=>/三振/.test(a.text)),投球の記録がある打者:P.length,\n    初球ストライク:P.filter(a=>/[CSFX]/.test(a.first)).length,'3ボールまでいった打者':P.filter(a=>a.b>=3||/四球/.test(a.text)).length};",
"  const sum={対戦打者:faced.length,四死球:cnt(a=>KIND_RE.bb.test(a.text)),三振:cnt(a=>KIND_RE.k.test(a.text)),投球の記録がある打者:P.length,\n    初球ストライク:P.filter(a=>/[CSFX]/.test(a.first)).length,'3ボールまでいった打者':P.filter(a=>a.b>=3||KIND_RE.walk.test(a.text)).length};"
],
[
"tw.filter(a=>/三振/.test(a.text)).length+'・安打'+tw.filter(a=>/安打|二塁打|三塁打|本塁打/.test(a.text)).length+'・四死球'+tw.filter(a=>/四球|死球/.test(a.text)).length+'）';}",
"tw.filter(a=>KIND_RE.k.test(a.text)).length+'・安打'+tw.filter(a=>a.hit).length+'・四死球'+tw.filter(a=>KIND_RE.bb.test(a.text)).length+'）';}"
],
[
"ld.filter(a=>/安打|二塁打|三塁打|本塁打|四球|死球|失策/.test(a.text)).length+'）';",
"ld.filter(reached).length+'）';"
],
[
"' 出塁'+x.filter(a=>/安打|二塁打|三塁打|本塁打|四球|死球|失策/.test(a.text)).length+' 三振'+x.filter(a=>/三振/.test(a.text)).length);});",
"' 出塁'+x.filter(reached).length+' 三振'+x.filter(a=>KIND_RE.k.test(a.text)).length);});"
],
[
"四死球:x.filter(a=>/四球|死球/.test(a.text)).length,三振:x.filter(a=>/三振/.test(a.text)).length});}",
"四死球:x.filter(a=>KIND_RE.bb.test(a.text)).length,三振:x.filter(a=>KIND_RE.k.test(a.text)).length});}"
],
[
"振り逃げ:pas.filter(e=>/振り逃げ/.test(e.text)).length",
"振り逃げ:pas.filter(e=>KIND_RE.kd.test(e.text)).length"
],
[
"if(k.b>=3||/四球/.test(e.text))x.b3++;",
"if(k.b>=3||KIND_RE.walk.test(e.text))x.b3++;"
],
// 横断点検（Issue #235 PR2）：犠牲フライ（外野手なら自動・ほかは走者の確認で選ぶ。訂正の画面の歯止め）、犠打（0・1アウトで走者がいるときだけ。訂正の画面の歯止め）、NPB のホールドの条件、5回未満の勝利投手の注記。main の版にも同じ直しを当てて比べる（main との差分から作った）
["    winShort:'（5回未満の試合は、守備回数より1回少ない回数を条件にしています）',",
"    winShort:'（規則には5回未満の試合の決まりがないため、このアプリでは守備回数より1回少ない回数を条件にしています。大会の決まりがあれば直してください）',"],
["      const saveSit=r.lead>0&&(r.lead<=3||r.lead<=r.on+2)&&!r.lost&&r.leave>0;",
"      // NPB のホールド：リードの場面で出て（3点差以内なら1回以上、同点の走者が塁・打席・次打者にいる、または3回以上）、リードを保って降板\n      const saveSit=r.lead>0&&((r.lead<=3&&r.outs>=3)||r.lead<=r.on+2||r.outs>=9)&&!r.lost&&r.leave>0;"],
["    'adv.tagUp':'三塁走者がタッチアップで還ったら「生還」を選んでください。犠牲フライとして記録します。',",
"    'adv.tagUp':'三塁走者がタッチアップで還ったら「生還」を選んでください。外野手が捕ったので、犠牲フライとして記録します。',\n    'adv.sfAsk':'三塁走者がタッチアップで還ったら「生還」を選び、犠牲フライにするかを選んでください。内野手が外野まで下がって捕ったときは犠牲フライです。','adv.sfYes':'犠牲フライにする','adv.sfNo':'犠牲フライにしない',"],
["    'edit.kdBad':'この場面では振り逃げにできません。一塁が空いているか、2アウトのときだけです','edit.saved':'訂正しました。後ろの記録も計算し直しました',",
"    'edit.kdBad':'この場面では振り逃げにできません。一塁が空いているか、2アウトのときだけです',\n    'edit.sacBad':'この場面では犠打にできません。犠打は、0・1アウトで走者がいるときだけです。ほかの結果を選んでください',\n    'edit.sacLead':'先の走者がアウトになって打者が出塁したときは、犠打になりません。「野選」を選んでください（打数に入ります）',\n    'edit.sacDP':'打者も走者もアウトになったときは、犠打になりません。「併殺打」を選んでください',\n    'edit.sacNone':'走者が1人も進んでいないときは、犠打になりません。走者の行き先を直すか、「ゴロ」などを選んでください',\n    'edit.sfBad':'この場面では犠牲フライにできません。犠牲フライは、0・1アウトで三塁に走者がいるときだけです。ほかの結果を選んでください',\n    'edit.sfShape':'犠牲フライは、打者がアウトで、三塁走者が生還したときだけです。行き先を直すか、ほかの結果を選んでください','edit.saved':'訂正しました。後ろの記録も計算し直しました',"],
["      if((code==='DP'||code==='SAC'||code==='FC')&&!hasRun)dis=true;if(code==='DP'&&S.outs>=2)dis=true;if(code==='SF'&&(!S.bases[3]||S.outs>=2))dis=true;",
"      if((code==='DP'||code==='SAC'||code==='FC')&&!hasRun)dis=true;if((code==='DP'||code==='SAC')&&S.outs>=2)dis=true;if(code==='SF'&&(!S.bases[3]||S.outs>=2))dis=true;"],
["function kdEditBad(d){return !!d&&d.e.t==='pa'&&d.e.k==='KD'&&!kdOk(d.pre);}\nfunction kdEditNote(P,e){if(kdOk(P))return '';",
"function kdEditBad(d){return !!d&&d.e.t==='pa'&&d.e.k==='KD'&&!kdOk(d.pre);}\n// 犠打は0・1アウトで走者がいるときだけ（規則9.08(a)）。先の走者がアウトで打者が出塁したら犠打ではなく野選（9.08(c)）。全員セーフの犠打（9.08(b)）は残す\nfunction sacOk(P){return P.outs<2&&[1,2,3].some(k=>P.bases[k]);}\n// 犠打として残せるのは、走者がだれもアウトにならず、1人以上進んだ形（打者アウト、または全員セーフ）だけ\nfunction sacEditWhy(d){if(!d||d.e.t!=='bip'||d.e.res!=='SAC')return '';const P=d.pre,e=d.e;if(!sacOk(P))return 'edit.sacBad';\n  const on=[1,2,3].filter(k=>P.bases[k]),to=k=>e.r&&e.r[k]!=null?e.r[k]:k;\n  if(on.some(k=>to(k)===0))return (e.b|0)>=1?'edit.sacLead':'edit.sacDP';\n  return on.some(k=>to(k)>k)?'':'edit.sacNone';}\n// 犠牲フライは0・1アウトで三塁に走者がいるときだけ。打者がアウトで、三塁走者が生還した形だけを残す（規則9.08(d)）\nfunction sfOk(P){return P.outs<2&&!!P.bases[3];}\nfunction sfEditWhy(d){if(!d||d.e.t!=='bip'||d.e.res!=='SF')return '';if(!sfOk(d.pre))return 'edit.sfBad';\n  return (d.e.b|0)===0&&d.e.r&&d.e.r[3]===4?'':'edit.sfShape';}\nfunction bipEditWhy(d){return sacEditWhy(d)||sfEditWhy(d);}\nfunction kdEditNote(P,e){if(kdOk(P))return '';"],
["  if(code==='DP'&&S.outs>=2)dis=true;",
"  // 2アウトの併殺打・犠打はない（犠打は0・1アウトだけ。規則9.08(a)）\n  if((code==='DP'||code==='SAC')&&S.outs>=2)dis=true;"],
["    const tag=(p.res==='FO'||p.res==='LO')&&S.bases[3]&&S.outs<2;\n    h+='<h3>'+ut('adv.title',{what:esc(pendLabel(p))})+'</h3>'+(p.dp&&p.res!=='DP'?'<p class=\"sum\">'+ut('adv.dpOut')+'</p>':'')+(tag?'<p class=\"sum\">'+ut('adv.tagUp')+'</p>':'')+destBlock(p,S.bases,S.lu,bt,S.cur);",
"    // タッチアップの場面：外野手（7〜9）が捕ったら、生還で自動で犠牲フライ。内野手を選んだときや、野手を選んでいないときは、犠牲フライにするかを選ぶ（既定はしない）\n    const tag=(p.res==='FO'||p.res==='LO')&&S.bases[3]&&S.outs<2,ofc=p.f>=7&&p.f<=9;\n    const sfAsk=tag&&!ofc?'<p class=\"sum\">'+ut('adv.sfAsk')+'</p><div class=\"chips\">'+[[true,ut('adv.sfYes')],[false,ut('adv.sfNo')]].map(x=>'<button class=\"chip'+(!!p.sf===x[0]?' on':'')+'\" data-act=\"adv-sf\" data-v=\"'+(x[0]?1:0)+'\" aria-pressed=\"'+(!!p.sf===x[0])+'\">'+x[1]+'</button>').join('')+'</div>':'';\n    h+='<h3>'+ut('adv.title',{what:esc(pendLabel(p))})+'</h3>'+(p.dp&&p.res!=='DP'?'<p class=\"sum\">'+ut('adv.dpOut')+'</p>':'')+(tag&&ofc?'<p class=\"sum\">'+ut('adv.tagUp')+'</p>':'')+sfAsk+destBlock(p,S.bases,S.lu,bt,S.cur);"],
["        Object.keys(RES).map(c=>'<button class=\"chip'+(e.res===c?' on':'')+'\" data-act=\"ed-res\" data-v=\"'+c+'\">'+RES[c].l+'</button>').join('')+'</div>'+",
"        Object.keys(RES).map(c=>'<button class=\"chip'+(e.res===c?' on':'')+'\" data-act=\"ed-res\" data-v=\"'+c+'\"'+((c==='SAC'&&!sacOk(P))||(c==='SF'&&!sfOk(P))?' disabled':'')+'>'+RES[c].l+'</button>').join('')+'</div>'+"],
["      if(destConflict(e.b,e.r))h+='<p class=\"warn\">'+ut('adv.conflict')+'</p>';\n    }else if(e.t==='run'){",
"      if(destConflict(e.b,e.r))h+='<p class=\"warn\">'+ut('adv.conflict')+'</p>';\n      if(bipEditWhy(d))h+='<p class=\"warn\">'+ut(bipEditWhy(d))+'</p>';\n    }else if(e.t==='run'){"],
["      '<button class=\"btn\" data-act=\"sheet-close\">'+ut('sheet.cancel')+'</button>'+((e.t==='pc'&&e.i!=null)||e.t==='tb'||e.t==='bat'||e.t==='cut'?'':'<button class=\"btn primary\" data-act=\"ed-save\"'+((e.t==='bip'&&destConflict(e.b,e.r))||kdEditBad(d)?' disabled':'')+'>'+ut('edit.save')+'</button>')+",
"      '<button class=\"btn\" data-act=\"sheet-close\">'+ut('sheet.cancel')+'</button>'+((e.t==='pc'&&e.i!=null)||e.t==='tb'||e.t==='bat'||e.t==='cut'?'':'<button class=\"btn primary\" data-act=\"ed-save\"'+((e.t==='bip'&&destConflict(e.b,e.r))||kdEditBad(d)||bipEditWhy(d)?' disabled':'')+'>'+ut('edit.save')+'</button>')+"],
["  // フライ・ライナーで三塁走者がタッチアップして生還したら犠牲フライにする\n  if((p.res==='FO'||p.res==='LO')&&p.b===0&&p.r&&p.r[3]===4&&ui.S.outs<2)p.res='SF';",
"  // フライ・ライナーで三塁走者がタッチアップして生還したら犠牲フライにする（規則9.08(d)）。\n  // 自動で変えるのは、外野手（7〜9）を選んだときだけ。内野手や、野手を選んでいないときは、走者の確認で「犠牲フライにする」を選んだときだけ\n  if((p.res==='FO'||p.res==='LO')&&p.b===0&&p.r&&p.r[3]===4&&ui.S.outs<2&&((p.f>=7&&p.f<=9)||p.sf===true))p.res='SF';"],
["  'adv-ok'(){if(!destConflict(ui.pend.b,ui.pend.r))commitBip();},\n  'adv-cancel'(){ui.pend=null;closeSheet();render();},",
"  'adv-ok'(){if(!destConflict(ui.pend.b,ui.pend.r))commitBip();},\n  'adv-sf'(el){ui.pend.sf=el.dataset.v==='1';renderSheet();},\n  'adv-cancel'(){ui.pend=null;closeSheet();render();},"],
["  'ed-res'(el){const e=ui.ed.e,d=defaults(el.dataset.v,ui.ed.pre.bases);e.res=el.dataset.v;e.b=d.b;e.r=d.r;delete e.rbi;renderSheet();},",
"  'ed-res'(el){if((el.dataset.v==='SAC'&&!sacOk(ui.ed.pre))||(el.dataset.v==='SF'&&!sfOk(ui.ed.pre)))return;const e=ui.ed.e,d=defaults(el.dataset.v,ui.ed.pre.bases);e.res=el.dataset.v;e.b=d.b;e.r=d.r;delete e.rbi;renderSheet();},"],
["    if(kdEditBad(d)){toast(ut('edit.kdBad'));return;}\n    applyEdit(g.ev.slice(0,d.ei).concat([e],g.ev.slice(d.ei+1)),ut('edit.saved'));},",
"    if(kdEditBad(d)){toast(ut('edit.kdBad'));return;}\n    if(bipEditWhy(d)){toast(ut(bipEditWhy(d)));return;}\n    applyEdit(g.ev.slice(0,d.ei).concat([e],g.ev.slice(d.ei+1)),ut('edit.saved'));},"],
// 使い方ページの呼び名を「使い方」にそろえた（横断点検 X-04）
["'home.help':'使い方・Q&A','home.lang'","'home.help':'使い方','home.lang'"]
];
function patchBase(text) {
  let t = text;
  // 直しの後の文がもう入っているときは当てない（直しの後の文が前の文を含む組では、2回当たってしまうため）
  // 用語をカタカナにした（PR8）あとの main では、直しの後の文もカタカナになっている。カタカナにした形でも入っていれば当てない
  for (const [from, to] of BASE_FIXES) if (!t.includes(to) && !t.includes(tapscoreTerms(to)) && t.includes(from)) t = t.replace(from, to);
  return t;
}

// main の版の TapScore/ の中のファイルを返す。main の版にないファイルは null（404 にする）
function baselineFile(baseRef, pathname) {
  let rel = decodeURIComponent(pathname.slice(1));
  if (rel.endsWith("/")) rel += "index.html";
  try {
    return execFileSync("git", ["show", `${baseRef}:${rel}`], { cwd: ROOT, maxBuffer: 64 * 1024 * 1024 });
  } catch {
    return null;
  }
}

// 乱数を固定する（見本のデータの id や並びを、2つの版でそろえる）
const SEED_RANDOM = () => {
  let seed = 20260503;
  Math.random = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
};

async function capture(page, url) {
  const out = {};
  await page.goto(url);
  await page.waitForSelector("#main *");
  out.homeEmpty = await page.locator("#main").innerHTML();
  // 見本を入れる（選手のカルテが開く）
  await page.locator('#main [data-act="demo"]').click();
  await page.waitForTimeout(200);
  out.karte = await page.locator("#main").innerHTML();
  out.karteText = await page.locator("body").innerText();
  // ホーム（見本の試合が並ぶ）
  await page.goto(url);
  await page.waitForSelector("#main *");
  out.home = await page.locator("#main").innerHTML();
  // 見本の試合ごとに、4つのタブ
  const ids = await page.locator('#main [data-act="open"]').evaluateAll(list => [...new Set(list.map(b => b.dataset.id))]);
  out.games = {};
  for (const id of ids) {
    await page.goto(url);
    await page.waitForSelector("#main *");
    await page.locator(`#main [data-act="open"][data-id="${id}"]`).first().click();
    await page.waitForSelector('#main [role="tab"][data-act="tab"]');
    out.games[id] = {};
    for (const tab of ["score", "log", "stats", "lineup"]) {
      await page.locator(`#main [role="tab"][data-act="tab"][data-tab="${tab}"]`).click();
      out.games[id][tab] = await page.locator("#main").innerHTML();
    }
  }
  // 名簿
  await page.goto(url);
  await page.waitForSelector("#main *");
  if (await page.locator('#main [data-act="roster"]').count()) {
    await page.locator('#main [data-act="roster"]').first().click();
    out.roster = await page.locator("#main").innerHTML();
  }
  // 書き出した試合のHTML：本文（<style> のあと）を比べる。CSS の集め方は段階1で変えた（下の別のテストで確かめる）
  out.exports = await page.evaluate(() => Object.keys(games).sort().map(id => {
    const html = resultDocHTML(id, games[id]);
    return html.slice(html.indexOf("</style>"));
  }));
  out.ids = ids;
  out.record = await page.evaluate(RECORD);
  out.sheets = await page.evaluate(SHEETS);
  out.lineup = await page.evaluate(LINEUP);
  out.karte = await page.evaluate(KARTE);
  out.files = await page.evaluate(FILES);
  out.share = await page.evaluate(SHARE);
  out.consult = await page.evaluate(CONSULT);
  out.consultGame = await page.evaluate(CONSULT_GAME);
  out.states = await page.evaluate(STATES);
  out.tours = await page.evaluate(TOURS_CAP);
  out.uiMissing = await page.evaluate(() => window.TS_UI_MISSING_STRINGS ? window.TS_UI_MISSING_STRINGS.slice() : []);
  out.engine = await page.evaluate(ENGINE_FUZZ);
  out.texts = await page.evaluate(TEXTS);
  // 起動したときの知らせ（段階3-6）：保存データがない・壊れているときに、自動の控えから戻した知らせ。開き直す前に保存データを書きかえる
  out.boot = [];
  await page.addInitScript(() => { const v = sessionStorage.getItem("tsBootTest"); if (!v) return; sessionStorage.removeItem("tsBootTest");
    const o = JSON.parse(v); if (o.mode === "missing") localStorage.removeItem(o.ls); else localStorage.setItem(o.ls, "{broken"); localStorage.setItem(o.bak, o.backup); });
  for (const mode of ["missing", "broken"]) {
    await page.evaluate(m => sessionStorage.setItem("tsBootTest", JSON.stringify({ mode: m, ls: LS, bak: BAK, backup: JSON.stringify({ at: 1, games }) })), mode);
    await page.reload(); await page.waitForSelector("#main *"); await page.waitForTimeout(300);
    out.boot.push(await page.evaluate(() => [document.getElementById("toast").textContent, ui.local ? "local" : "db", JSON.stringify(window.TS_UI_MISSING_STRINGS || [])].join("\n")));
  }
  return out;
}

// 画面をめぐるだけでは出てこない文（段階2b）：LINE速報の文、AI相談の文（試合・チーム・選手）、共有画像に描く文字、日付の表示。
// 共有画像は、canvas に書いた文字（fillText）を順に集めて比べる
const TEXTS = () => {
  const out = { line: {}, game: {}, image: {}, team: {}, player: {}, dates: [] };
  for (const id of Object.keys(games).sort()) {
    const g = games[id], S = replay(g);
    out.line[id] = lineText(g, S);
    out.game[id] = [gameConsultText(id, { hide: true }), gameConsultText(id, { hide: false })];
    const drawn = [], c = document.createElement("canvas").getContext("2d"), fill = c.fillText.bind(c);
    c.fillText = (t, ...rest) => { drawn.push(String(t)); return fill(t, ...rest); };
    drawResult(c, resultModel(g, S), false);
    out.image[id] = drawn;
  }
  for (const club of CLUBS) for (const team of club.teams) {
    out.team[team.id] = [teamConsultText(team.id, { hide: true }), teamConsultText(team.id, { hide: false })];
    for (const pl of team.players) out.player[pl.id] = CQ.map(q => consultText(pl.id, { q: q.k, hide: false, free: "自由" }));
  }
  for (const d of ["2026-05-03", "2026-12-31", "1999-01-09", "", "x"]) out.dates.push(fmtDate(d), md(d));
  // 自動保存の予備から戻したときの知らせ（保存した日時を出す）
  const keep = [ui.recovered, ui.recoveredWhy];
  for (const why of ["missing", "broken"]) { ui.recovered = Date.UTC(2026, 4, 3, 1, 2, 3); ui.recoveredWhy = why; out.dates.push(banners()); }
  [ui.recovered, ui.recoveredWhy] = keep;
  return out;
};

// チュートリアル（段階3-6）：チュートリアルの一覧の画面と、どのチュートリアルも最初から最後まで「次へ」でめくり、
// カードの文・光らせる場所（どの要素か）・そのときの画面の文字を集めて比べる。1分体験ではサンプルの8試合と課題の一言も出る。
// サンプルを作るので、いちばん最後に行う
const TOURS_CAP = async () => {
  const out = { sheet: [], steps: [], list: [] };
  const desc = e => e ? e.tagName + "." + String(e.className || "").split(" ").sort().join(".") + ":" + String(e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40) : "-";
  const realToast = toast; toast = m => out.steps.push("toast:" + m);
  try {
    acts.tours(); out.sheet.push(document.getElementById("sheet").innerHTML); closeSheet();
    for (const key of TOUR_KEYS) {
      if (key === "demo") acts.demo(); else tourStart(key);
      const T = TOURS[key];
      for (let i = 0; i < T.steps.length && ui.tour != null; i++) {
        const o = document.getElementById("tour"), st = T.steps[ui.tour];
        let els = st.el(); if (els && !Array.isArray(els)) els = [els]; els = (els || []).filter(Boolean);
        out.steps.push([key, ui.tour, o.getAttribute("aria-label"), o.querySelector(".tcard").innerHTML, els.map(desc).join(" + "),
          (document.getElementById("main").textContent || "").replace(/\s+/g, " ")].join("\n"));
        if (ui.tour === T.steps.length - 1) { tourEnd(); break; }
        ui.tour++; tourShow();
      }
      if (ui.tour != null) tourEnd();
    }
    acts.tours(); out.sheet.push(document.getElementById("sheet").innerHTML); closeSheet();
    out.list.push(tourList());
    // 「サンプルの試合を入れる」（途中・終了）
    acts["sample-go"]({ dataset: { v: "0" } }); acts["sample-go"]({ dataset: { v: "1" } }); ui.gid = null; render();
    // サンプルの試合と名簿の中身（保存される字）と、課題の前と後の一言（今は画面に出していない）
    const strip = (k, v) => k === "created" || k === "upd" || k === "at" || k === "gupd" || k === "id" || k === "pid" || k === "rt" ? 0 : v;
    out.list.push(Object.values(games).filter(g => g && g.sample).map(g => JSON.stringify(g, strip)).sort().join("\n"));
    out.list.push(JSON.stringify(CLUBS.filter(c => c.sample).map(c => ({ n: c.clubName || c.name, t: c.teams.map(t => t.players.map(p => [p.number, p.name, p.goal || ""])) }))));
    out.list.push(storyInsight(storyPid()));
    // 打率が同じ・ほぼ同じ・違うときの言い方（打席の一覧を小さく作って差しかえる）
    { const realPAs = playerPAs, gp = findPlayer(storyPid()), from = ymd(gp.p.gupd);
      const mk = (date, n, h) => Array.from({ length: n }, (_, i) => ({ date, kind: i < h ? "H" : i === n - 1 ? "K" : "OUT", two: i % 2 === 0, pitches: 3 + i % 3 }));
      try { for (const [n, h] of [[8, 2], [9, 2], [8, 4]]) { playerPAs = () => mk("2000-01-01", 8, 2).concat(mk(from, n, h)); out.list.push(storyInsight(storyPid())); } }
      finally { playerPAs = realPAs; } }
    const realEnsure = ensureStory; ensureStory = () => ""; try { acts.demo(); } finally { ensureStory = realEnsure; }
  } finally { toast = realToast; }
  return out;
};

// 試合とチームのAI相談（段階3-5c）：試合すべて × 質問すべて × 名前を伏せる／伏せない × 前提あり・なし × 自分で書く質問が空、
// 自チームの印がない試合、試合とチームの相談の入れもの（画面）。見本の試合にない場面（引き分け・野選や振り逃げでの出塁・暴投などの進塁・
// 規定の回の前に終わった試合・打席以外の得点・回の「x」・名簿外の選手・試合のないチーム）は、replay と gameLines の結果を
// テストの中だけ書き足して作る（main の版にも同じ書き足しをするので、並べ比べられる）
const CONSULT_GAME = async () => {
  const out = { game: [], team: [], boxes: [] };
  const real = { replay, gameLines }, keepGames = JSON.stringify(games), keepPv = ui.pv, keepCq = ui.cq;
  let tweakS = null, tweakL = null;
  replay = function (g) { const S = real.replay.apply(this, arguments); return tweakS ? tweakS(structuredClone(S), g) : S; };
  gameLines = function (id) { const v = real.gameLines.apply(this, arguments); return v && tweakL ? tweakL(structuredClone(v), id) : v; };
  const opts = [{ hide: true, feel: "" }, { hide: false, feel: "ベンチの印象" }];
  try {
    const ids = Object.keys(games).sort().filter(id => (games[id].ev || []).length);
    const all = id => { for (const q of GQ.map(x => x.k)) for (const o of opts) out.game.push(gameConsultText(id, Object.assign({ q, free: "" }, o))); };
    ids.forEach(all);
    // 自チームの印がない試合
    const nid = "zkcg1"; games[nid] = Object.assign(JSON.parse(JSON.stringify(games[ids[0]])), { rt: [], sample: false }); all(nid);
    // 見本にない場面を書き足す
    tweakS = (S, g) => {
      S.R[1] = S.R[0]; S.hasPitch = false; S.ended = true; S.line[1].push(null);
      [0, 1].forEach(t => {
        Object.assign(S.how[t], { hit: 1, walk: 1, hbp: 1, error: 1, fc: 1, out: 1, sac: 1, strikeout: 1, other: 1, zz: 1 });
        Object.assign(S.adv[t], { SB: 1, WP: 1, PB: 1, BK: 1, ADV: 1, CS: 1, PO: 1 });
        const b = [...S.bst[t].values()][0]; if (b) { b.sh = 1; b.sf = 1; }
        const pa = S.log.find(e => e.k === "pa" && e.half === t);
        if (pa) S.log.push(Object.assign({}, pa, { res: "FC", runs: 0 }), Object.assign({}, pa, { res: "", text: ET.kindText.kd, runs: 0 }), { k: "run", half: t, inn: pa.inn, who: "", text: "テスト", runs: 1, sc: "1-0" });
      });
      return S; };
    for (const id of ids.slice(0, 2).concat([nid])) for (const q of GQ.map(x => x.k)) for (const o of opts) {
      const g = games[id], keepInn = g.inn; g.inn = 12; out.game.push(gameConsultText(id, Object.assign({ q, free: "" }, o))); g.inn = keepInn; }
    tweakS = null; delete games[nid];
    // チーム：質問すべて、区分つき、引き分け・途中・名簿外の選手、試合のないチーム
    const teams = []; CLUBS.forEach(c => c.teams.forEach(t => teams.push(t)));
    const teamAll = () => { for (const team of teams) for (const q of TQ.map(x => x.k)) for (const o of opts) out.team.push(teamConsultText(team.id, Object.assign({ q, free: "" }, o))); };
    ui.pv = Object.assign({}, keepPv || {}, { sq: "" }); teamAll();
    ui.pv = Object.assign({}, keepPv || {}, { sq: "A" }); for (const team of teams) out.team.push(teamConsultText(team.id, { q: "wl", hide: true }));
    ui.pv = Object.assign({}, keepPv || {}, { sq: "" });
    let n = 0; tweakL = v => { v.forEach(L => { const k = n++ % 3; if (k === 0) L.win = "D"; else if (k === 1) L.win = null; (L.bat || []).slice(0, 1).forEach(b => { b.pid = ""; b.name = "名簿にない人"; }); }); return v; };
    teamAll();
    tweakL = () => []; for (const team of teams) out.team.push(teamConsultText(team.id, { q: "wl", hide: true }));
    tweakL = null;
    // 相談の入れもの（画面）
    for (const id of ids.slice(0, 2)) for (const q of ["free", "turn"]) { ui.cq = { scope: "game", key: id, q, free: "", feel: "", hide: true, edited: null }; ui.cqCache = null; out.boxes.push(gameConsultHTML(id)); }
    for (const team of teams) { ui.cq = { scope: "team", key: team.id, q: "free", free: "", feel: "", hide: false, edited: null }; ui.cqCache = null; out.boxes.push(teamConsultHTML(team.id)); }
  } finally {
    replay = real.replay; gameLines = real.gameLines;
    Object.keys(games).forEach(k => delete games[k]); Object.assign(games, JSON.parse(keepGames));
    ui.pv = keepPv; ui.cq = keepCq; ui.cqCache = null; if (typeof LC === "object") Object.keys(LC).forEach(k => delete LC[k]);
  }
  return out;
};

// 選手のAI相談（段階3-5b）：相談文（選手全員 × 名前を伏せる × 前提あり × 自分で書く質問が空）、掛け合わせの端の場面、相談の入れもの（画面）、
// 「質問文をコピーして、AIアプリに送る」の流れ（スマホの共有・共有の部品がないとき・パソコン）。コピー・共有・ChatGPTを開く呼び出しの順も記録して比べる
const CONSULT = async () => {
  const out = { texts: [], misc: [], boxes: [], calls: [], msgs: [] };
  const keep = Object.assign({}, ui);
  const restore = () => { Object.keys(ui).forEach(k => { if (!(k in keep)) delete ui[k]; else ui[k] = keep[k]; }); };
  const wait = ms => new Promise(r => setTimeout(r, ms || 30));
  const real = { toast, open: window.open, copy: window.DTShare && window.DTShare.copy, share: window.DTShare && window.DTShare.share, nshare: navigator.share, mm: window.matchMedia };
  toast = m => { out.msgs.push("toast:" + m); };
  const log = (k, v) => out.calls.push(k + ":" + String(v).slice(0, 40));
  try {
    const pids = []; CLUBS.forEach(c => c.teams.forEach(t => t.players.forEach(p => { if (p.name) pids.push(p.id); })));
    for (const pid of pids) out.texts.push(consultText(pid, { q: "free", free: "", hide: true, feel: "ベンチの印象" }), consultText(pid, { q: "grow", hide: true, feel: "" }));
    // 掛け合わせの端：球の順番がない打席だけ、見逃しでも空振りでもない三振、どれにも入らない打球の結果
    const A = playerPAs(pids[0]);
    out.misc.push(procLine(A.map(a => Object.assign({}, a, { pitched: false }))));
    out.misc.push(crossTabs(A.concat([Object.assign({}, A[0], { pitched: true, kind: "K", seq: "B", first: "B", res: "" }), Object.assign({}, A[0], { res: "ZZ", kind: "OUT" })])));
    // 相談の入れもの（画面）：自分で書く質問・名前を伏せない・書きかけの文・投手の質問（肩・ひじの注意が出る）
    ui.gid = null; ui.view = "players";
    for (const cq of [{ q: "free", free: "", feel: "", hide: true }, { q: "grow", free: "", feel: "印象", hide: false }, { q: "free", free: "打順について", feel: "", hide: true }, { q: "pitch", free: "", feel: "", hide: true }]) {
      ui.pv = { team: "", pid: pids[0], edit: false, sq: "" }; ui.cq = Object.assign({ scope: "player", key: pids[0], edited: null }, cq); ui.cqMsg = "";
      out.boxes.push(consultHTML(pids[0])); }
    // 送る流れ：画面に描いてからボタンの処理を呼ぶ
    const setup = (q, free) => { ui.gid = null; ui.view = "players"; ui.pv = { team: findPlayer(pids[0]).t.id, pid: pids[0], edit: false, sq: "" };
      ui.cq = { scope: "player", key: pids[0], edited: null, q, free: free || "", feel: "", hide: true }; ui.cqMsg = ""; render(); };
    setup("free", ""); acts["cq-send"](); await wait();
    const phone = on => { window.matchMedia = q => ({ matches: on && /coarse/.test(q), addEventListener() {}, removeEventListener() {} }); navigator.share = on ? (d => { log("nshare", d.text); return Promise.resolve(); }) : undefined; };
    // スマホ：共有の部品で送る（送れた・やめた・送れない）× コピーできた・できない
    for (const r of ["shared", "cancelled", "failed"]) for (const ok of [true, false]) {
      setup("grow"); phone(true);
      window.DTShare.copy = t => { log("copy", t); return Promise.resolve(ok); }; window.DTShare.share = d => { log("share", d.text); return Promise.resolve(r); };
      acts["cq-send"](); await wait(); out.msgs.push("msg:" + ui.cqMsg); }
    // スマホ：共有の部品がないとき（端末の共有：送れた・やめた・送れない）
    window.DTShare.share = undefined;
    for (const e of [null, "AbortError", "Other"]) for (const ok of [true, false]) {
      setup("grow"); phone(true);
      navigator.share = d => { log("nshare", d.text); return e ? Promise.reject(Object.assign(new Error("x"), { name: e })) : Promise.resolve(); };
      window.DTShare.copy = t => { log("copy", t); return Promise.resolve(ok); };
      acts["cq-send"](); await wait(); out.msgs.push("msg:" + ui.cqMsg); }
    window.DTShare.share = real.share;
    // パソコン：ChatGPT が開いた・開かない × コピーできた・できない
    for (const opened of [true, false]) for (const ok of [true, false]) {
      setup("grow"); phone(false);
      window.DTShare.copy = t => { log("copy", t); return Promise.resolve(ok); };
      window.open = u => { log("open", u.slice(0, 30)); return opened ? {} : null; };
      acts["cq-send"](); await wait(); out.msgs.push("msg:" + ui.cqMsg); }
  } finally {
    toast = real.toast; window.open = real.open; window.matchMedia = real.mm; navigator.share = real.nshare;
    if (window.DTShare) { window.DTShare.copy = real.copy; window.DTShare.share = real.share; }
    restore(); ui.cq = null; ui.cqMsg = "";
  }
  return out;
};

// 共有（段階3-5a）：LINE速報の文（試合中・引き分け・自チームが決まっていない）、LINEを開く操作、記録係の交代のリンク（コピー・送る）、
// 書き出したHTMLの題、成績の画像の画面と操作、画像の帯の文字、送られてきた試合の受け取り。
// コピー・共有・LINEを開く呼び出しは差しかえて、呼んだ順と渡した中身を記録し、main の版と同じ順であることも比べる
const SHARE = async () => {
  const out = { calls: [], toasts: [], sheets: [], lines: [], misc: [] };
  const keep = Object.assign({}, ui), keepGames = JSON.stringify(games);
  const restore = () => { Object.keys(ui).forEach(k => { if (!(k in keep)) delete ui[k]; else ui[k] = keep[k]; }); };
  const wait = ms => new Promise(r => setTimeout(r, ms || 30));
  const real = { toast, saveFile, buildImage, open: window.open, copy: window.DTShare && window.DTShare.copy, share: window.DTShare && window.DTShare.share,
    canShare: navigator.canShare, nshare: navigator.share, clip: navigator.clipboard && navigator.clipboard.writeText };
  toast = m => { out.toasts.push(String(m)); };
  // 2つの版はテスト用のサーバーの番号（ポート）が違うので、ページの頭の部分は伏せる
  const log = (k, v) => out.calls.push(k + ":" + String(v).split(location.origin).join("ORIGIN").slice(0, 60));
  try {
    const ids = Object.keys(games).sort(), id0 = ids[0], g0 = games[id0];
    // LINE速報の文：自チームが決まっていない試合中、引き分けで終わった試合、各見本の試合の途中
    { const g = Object.assign(JSON.parse(JSON.stringify(g0)), { rt: ["", ""], ev: g0.ev.slice(0, 25) }); out.lines.push(lineText(g, replay(g))); }
    for (let n = 10; n < g0.ev.length; n++) { const S = replay(Object.assign({}, g0, { ev: g0.ev.slice(0, n) }));
      if (S.R[0] === S.R[1] && S.R[0] > 0 && S.outs === 0) { const g = Object.assign({}, g0, { ev: g0.ev.slice(0, n).concat([{ t: "end", why: "time" }]) }); out.lines.push(lineText(g, replay(g))); break; } }
    for (const id of ids) for (const n of [5, 30, 60]) { const g = Object.assign({}, games[id], { ev: games[id].ev.slice(0, n) }); out.lines.push(lineText(g, replay(g))); }
    // LINEを開く：コピーできた／できない × LINEが開いた／開かない
    ui.gid = id0; ui.S = replay(g0);
    for (const ok of [true, false]) for (const opened of [true, false]) {
      window.DTShare.copy = t => { log("copy", t); return Promise.resolve(ok); };
      window.open = (u, tg) => { log("open", u.slice(0, 30) + "|" + tg); return opened ? {} : null; };
      acts.line(); await wait(); }
    window.DTShare.copy = real.copy; window.open = real.open;
    // 記録係の交代：リンクを作って画面を出す。コピー（できた・できない・DTShare がないとき）、送る（送れない）
    await acts.share(); out.sheets.push(document.getElementById("sheet").innerHTML.replace(/#g=[A-Za-z0-9_-]+/g, "#g=…").split(location.origin).join("ORIGIN"));
    // 端末の共有がある端末では「LINEなどで送る」も出る
    navigator.share = () => Promise.resolve(); renderSheet(); out.sheets.push(document.getElementById("sheet").innerHTML.replace(/#g=[A-Za-z0-9_-]+/g, "#g=…").split(location.origin).join("ORIGIN")); navigator.share = real.nshare;
    for (const ok of [true, false]) { window.DTShare.copy = (t, o) => { log("copy", t.replace(/#g=.*/, "#g=…") + "|" + !!(o && o.fallbackElement)); return Promise.resolve(ok); }; acts["share-copy"](); await wait(); }
    window.DTShare.copy = undefined;
    for (const ok of [true, false]) { try { navigator.clipboard.writeText = t => { log("clip", t.replace(/#g=.*/, "#g=…")); return ok ? Promise.resolve() : Promise.reject(new Error("x")); }; } catch (e) {} acts["share-copy"](); await wait(); }
    window.DTShare.copy = real.copy; try { navigator.clipboard.writeText = real.clip; } catch (e) {}
    for (const r of ["failed", "shared"]) { window.DTShare.share = d => { log("share", d.title + "|" + String(d.url).replace(/#g=.*/, "#g=…")); return Promise.resolve(r); }; acts["share-send"](); await wait(); }
    // 共有の部品の知らせの文がないとき（アプリの中の文を出す）
    { const msg = window.DTShare.message; window.DTShare.message = undefined; window.DTShare.share = () => Promise.resolve("failed"); acts["share-send"](); await wait(); window.DTShare.message = msg; }
    window.DTShare.share = real.share; closeSheet();
    // 書き出したHTML：題と保存の知らせ
    out.misc.push((resultDocHTML(id0, g0).match(/<title>[^<]*<\/title>/) || [""])[0]);
    for (const ok of [true, false]) { saveFile = async (b, name) => { log("save", name); return ok; }; await acts["save-html"](); }
    saveFile = real.saveFile;
    // 成績の画像：作れない、作れた（画面）、保存できない、送れない、送れない端末の画面
    buildImage = async () => { throw new Error("x"); }; await acts.img();
    const file = new File(["x"], "a.png", { type: "image/png" });
    buildImage = async () => { ui.img = { url: "blob:test", file, name: "a.png" }; }; 
    for (const can of [true, false]) { navigator.canShare = () => can; await acts.img(); out.sheets.push(document.getElementById("sheet").innerHTML); closeSheet(); }
    navigator.canShare = real.canShare; buildImage = real.buildImage;
    ui.img = { url: "blob:test", file, name: "a.png" };
    saveFile = async () => false; await acts["img-save"](); saveFile = real.saveFile;
    window.DTShare.share = d => { log("share", d.title + "|" + (d.files || []).length); return Promise.resolve("failed"); }; acts["img-share"](); await wait(); window.DTShare.share = real.share;
    // 画像の帯の文字（canvas に書いた文字を集める）
    { const c = document.createElement("canvas"); c.width = 540; c.height = 100; const drawn = [], ctx = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function () { const x = ctx.apply(this, arguments); if (x && !x.__rec) { const f = x.fillText.bind(x); x.fillText = (t, ...r) => { drawn.push(String(t)); return f(t, ...r); }; x.__rec = 1; } return x; };
      try { withCredit(c); } finally { HTMLCanvasElement.prototype.getContext = ctx; } out.misc.push(drawn); }
    // 送られてきた試合の受け取り：新しい試合、続き、この端末の方が先、別々に進んだ（確認・両方残す）
    restore();
    const clean = g => ({ id: "zzrecv", g: JSON.parse(JSON.stringify(g)) });
    receiveGame(clean(Object.assign({}, g0, { ev: g0.ev.slice(0, 20) })));
    receiveGame(clean(Object.assign({}, g0, { ev: g0.ev.slice(0, 30) })));
    receiveGame(clean(Object.assign({}, g0, { ev: g0.ev.slice(0, 10) })));
    receiveGame(clean(Object.assign({}, g0, { ev: g0.ev.slice(0, 25).concat([{ t: "cut" }]) })));
    if (ui.conf) { out.toasts.push("確認:" + ui.conf.msg + "|" + ui.conf.yes + "|" + ui.conf.no + "|" + ui.conf.alt); ui.conf.altfn(); } closeSheet();
    // リンクから受け取る：読めないリンク、中身が正しくないリンク
    for (const h of ["#g=abc", "#g=" + await pack({ x: 1 })]) { history.replaceState(history.state, "", location.pathname + h); await importFromHash(); }
  } finally {
    toast = real.toast; saveFile = real.saveFile; buildImage = real.buildImage; window.open = real.open;
    if (window.DTShare) { window.DTShare.copy = real.copy; window.DTShare.share = real.share; }
    navigator.canShare = real.canShare; navigator.share = real.nshare; try { navigator.clipboard.writeText = real.clip; } catch (e) {}
    Object.keys(games).forEach(k => delete games[k]); Object.assign(games, JSON.parse(keepGames)); restore(); closeSheet();
    history.replaceState(history.state, "", location.pathname);
  }
  return out;
};

// 名簿・控え・取り込み（段階3-4）：保存の状態の表示、控えファイルを作る・送る（送れた・やめた・保存できた・できない）、以前の記録の控え、
// 「ファイルを開く」の見分け、控えファイルを戻す（追加・更新・別々に進んだ・名簿の追加・すべて入っていた・書けないときの戻し）、
// 読み取りの結果のHTMLの取り込み（警告つき）、名簿の画面（同じ名前の選手・退団・クラブ名なし）、名簿のCSVの読み込み、名簿の操作の知らせと確認
const FILES = async () => {
  const out = { paint: [], toasts: [], sheets: [], roster: [], csv: [] };
  const keep = Object.assign({}, ui), keepClubs = JSON.stringify(CLUBS), keepGames = JSON.stringify(games), keepLS = {};
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); keepLS[k] = localStorage.getItem(k); }
  const restore = () => { Object.keys(ui).forEach(k => { if (!(k in keep)) delete ui[k]; else ui[k] = keep[k]; }); };
  const wait = ms => new Promise(r => setTimeout(r, ms || 60));
  const real = { toast, saveFile, writeStoredJson, writeRawKey, saveRoster, saveLocal, getItem: Storage.prototype.getItem, share: window.DTShare && window.DTShare.share, canShare: navigator.canShare };
  toast = m => { out.toasts.push(String(m)); };
  const file = (text, name, type) => new File([text], name || "x.json", { type: type || "application/json" });
  const conf = () => { if (ui.conf) out.toasts.push("確認:" + ui.conf.msg + "|" + ui.conf.yes + "|" + (ui.conf.no || "") + "|" + (ui.conf.alt || "")); };
  try {
    // 保存の状態（試合の画面の上）
    render(); document.body.insertAdjacentHTML("beforeend", '<span class="savest" id="zzsavest"></span>');
    for (const st of ["ok", "saving", "error"]) { ui.save = st; paintSave(); out.paint.push([...document.querySelectorAll(".savest")].map(e => e.textContent).join("|")); }
    ui.save = "ok"; paintSave(); document.getElementById("zzsavest").remove();
    // 控えファイルを作る：送れた・やめた・送れない端末でファイル保存できた・できなかった
    if (window.DTShare) for (const r of ["shared", "cancelled", "unsupported"]) { window.DTShare.share = async o => { out.toasts.push("title:" + o.title); return r; };
      saveFile = async () => r === "unsupported" ? false : true; await saveBackup(); }
    window.DTShare.share = real.share; saveFile = async () => true; await saveBackup(); saveFile = real.saveFile;
    // 以前の記録の控え：読めない・形が違う・送れた・保存できた・できなかった
    for (const v of ["{bad", "[1]"]) { localStorage.setItem(LEGACY_LS, v); await saveLegacyBackup(); }
    localStorage.setItem(LEGACY_LS, JSON.stringify({ a: { teams: ["A", "B"], ev: [] } }));
    window.DTShare.share = async o => { out.toasts.push("title:" + o.title); return "shared"; }; await saveLegacyBackup();
    window.DTShare.share = async () => "unsupported";
    for (const ok of [true, false]) { saveFile = async () => ok; await saveLegacyBackup(); }
    window.DTShare.share = real.share; saveFile = real.saveFile; localStorage.removeItem(LEGACY_LS);
    // 「ファイルを開く」：読めない・TapScoreでないJSON
    await openAnyFile({ text: () => Promise.reject(new Error("x")) });
    await openAnyFile(file(JSON.stringify({ app: "Other" })));
    // 控えファイルを戻す
    const restoreFile = async (d, name) => { restoreBackup(file(typeof d === "string" ? d : JSON.stringify(d), name)); await wait(80); };
    await restoreFile("{bad");
    await restoreFile({ app: "TapScore", kind: "backup", v: 2, games: JSON.parse(keepGames), roster: { v: 1, clubs: clubsOut(CLUBS) } });
    const ids = Object.keys(games).sort(), g0 = JSON.parse(JSON.stringify(games[ids[0]]));
    // この端末の方が新しい試合がある（控えの方が記録が短い）
    { const d = {}; d[ids[0]] = Object.assign({}, g0, { ev: g0.ev.slice(0, 5), upd: 1 }); await restoreFile({ app: "TapScore", games: d }); }
    // 追加・更新・別々に進んだ・名簿の追加
    { const d = {}, cur = games[ids[1]], gx = JSON.parse(JSON.stringify(cur));
      games[ids[1]] = Object.assign({}, cur, { ev: cur.ev.slice(0, 10) });
      const g2 = JSON.parse(JSON.stringify(games[ids[2]])); games[ids[2]] = Object.assign({}, g2, { ev: g2.ev.slice(0, 20).concat([{ t: "cut" }, { t: "cut" }]), upd: 1 });
      const g3 = JSON.parse(JSON.stringify(games[ids[3]]));
      d["zznew"] = Object.assign({}, g0, { sample: false }); d[ids[1]] = gx; d[ids[2]] = Object.assign({}, g2, { upd: Date.now() + 5000 }); d[ids[3]] = Object.assign({}, g3, { ev: g3.ev.slice(0, 3), upd: 1 });
      const club = JSON.parse(JSON.stringify(CLUBS[0])); club.teams[0].players.push({ id: "zzp", name: "新しい選手", number: "77" });
      await restoreFile({ app: "TapScore", games: d, roster: { v: 1, clubs: [club] } });
      const before0 = JSON.parse(keepGames); out.toasts.push(JSON.stringify(Object.keys(games).filter(id => !(id in before0)).map(id => games[id].name).sort())); }
    // 書き込めないとき（戻せた・戻せなかった）、変更前を確かめられないとき、チームで共有していて名簿を戻せないとき
    { const d = { zzw: Object.assign({}, g0, { sample: false }) };
      writeStoredJson = () => false; await restoreFile({ app: "TapScore", games: d });
      writeRawKey = () => false; await restoreFile({ app: "TapScore", games: d }); writeRawKey = real.writeRawKey;
      writeStoredJson = real.writeStoredJson;
      // 変更前の記録を読めないとき（保存の読み出しが失敗する）
      Storage.prototype.getItem = function (k) { if (k === LS) throw new Error("x"); return real.getItem.call(this, k); };
      await restoreFile({ app: "TapScore", games: d }); Storage.prototype.getItem = real.getItem;
      const club = JSON.parse(JSON.stringify(CLUBS[0])); club.teams[0].players.push({ id: "zzq", name: "もう一人", number: "78" });
      ui.local = false; saveRoster = () => false; await restoreFile({ app: "TapScore", games: d, roster: { v: 1, clubs: [club] } }); saveRoster = real.saveRoster; restore(); }
    // チームで共有しているときの試合の削除に失敗
    { const realDb = store.db; store.db = { doc: () => ({ delete: () => Promise.reject(new Error("x")) }) }; ui.local = false; games.zzdel = Object.assign({}, g0);
      await removeGame("zzdel"); store.db = realDb; restore(); }
    // 読み取りの結果のHTMLの取り込み
    importReaderFile({ size: 5e6 });
    importReaderFile(file('<html><script type="application/json" id="tapscore-game">{bad</script></html>', "g.html", "text/html")); await wait();
    importReaderFile(file("<html><body>なにか</body></html>", "x.html", "text/html")); await wait();
    const pill = (cls, t, extra) => '<span class="pill ' + cls + '">' + t + (extra || "") + "</span>";
    const row = (od, pos, nm, cells) => '<div class="pwrow"><span class="od">' + od + '</span><span class="ps">' + pos + '</span><span class="nm">' + nm + "</span>" + cells.map(c => '<div class="pwc">' + c + "</div>").join("") + "</div>";
    const card = (name, rows) => '<div class="card tb"><h2>' + name + 'の打撃成績</h2><div class="pw">' + rows.join("") + '</div><table class="pt"><tr><th>投手</th><th>回</th></tr><tr><td>投手' + name + '</td><td>1回から</td></tr></table></div>';
    const A = [row(1, "遊", "一番", [pill("out", "遊ゴ"), pill("hit", "中安", '<i class="rb">1</i>')]), row(2, "二", "二番", [pill("out", "三振"), pill("bb", "四球")]), row(3, "中", "三番", [pill("out", "右飛"), pill("out", "二ゴ")]),
      row(4, "一", "四番", [pill("hit", "左2", '<i class="rn"></i>'), pill("out", "遊併")])];
    const B = [row(1, "左", "相手一番", [pill("out", "三振")]), row(2, "右", "相手二番", [pill("out", "投ゴ")]), row(3, "投", "相手三番", [pill("out", "捕飛")])];
    const sb1 = '<table id="sb"><tr><th></th><th>1</th><th>計</th><th>安</th><th>失</th></tr><tr><td>Aチーム</td><td>3</td><td>3</td><td>2</td><td>0</td></tr></table>';
    const sb = '<table id="sb"><tr><th></th><th>1</th><th>2</th><th>計</th><th>安</th><th>失</th></tr><tr><td>Aチーム</td><td>3</td><td>0</td><td>3</td><td>2</td><td>0</td></tr><tr><td>Bチーム</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td></tr></table>';
    const html = (cards, table) => '<html><body><h1 id="ttl">試合</h1><p id="meta">2026年5月3日 ／ 春季大会 ／ 時間：90分</p>' + (table || sb) + cards + "</body></html>";
    for (const [cards, table] of [[card("Aチーム", A) + card("Bチーム", B)], [card("Aチーム", A)], [card("", A)], [card("Aチーム", A), sb1]]) {
      importReaderFile(file(html(cards, table), "r.html", "text/html")); await wait(120);
      if (ui.sheet === "imp") { out.sheets.push(document.getElementById("sheet").innerHTML); out.toasts.push(JSON.stringify(games[ui.gid].teams)); } closeSheet(); }
    { const many = []; for (let i = 0; i < 15; i++) many.push("警告" + i); ui.impWarn = many; ui.sheet = "imp"; renderSheet(); out.sheets.push(document.getElementById("sheet").innerHTML); closeSheet(); }
    // 名簿の画面：同じ名前の選手・退団・クラブ名なし・クラブ名あり
    restore(); CLUBS.length = 0; CLUBS.push(...JSON.parse(keepClubs)); ROSTER_V++;
    ui.gid = null; ui.view = "roster"; ui.rd = null; out.roster.push(viewRoster());
    // ここからは見本のクラブ（選手がいる）で確かめる
    { const c = ui.rd.find(x => x.sample) || ui.rd[0], t = c.teams[0]; ui.rdClub = c.id; ui.rdTeam = t.id;
      t.players.push({ id: "zzd1", name: "同じ", number: "", sq: "A" }, { id: "zzd2", name: "同じ", number: "12", sq: "" }); t.players.push({ number: "", name: "", nick: "" });
      t.players[0].left = true; ui.rdUsed = new Set([t.players[0].id, t.players[1].id]); c.squads = ["Aチーム"];
      out.roster.push(viewRoster());
      c.aliases = ["別名一", "別名二"]; out.roster.push(viewRoster()); c.aliases = [];
      c.clubName = ""; out.roster.push(viewRoster());
      // 名簿の操作の知らせと確認
      ui.rdDirty = true; acts["rs-back"](); conf(); closeSheet(); ui.rdDirty = false;
      acts["rs-delclub"](); acts["rs-delteam"]();
      acts["rs-delrow"]({ dataset: { i: "0" } });
      acts["rs-sq-del"]({ dataset: { i: "0" } });
      acts["rs-merge"]({ dataset: { a: "zzd1", b: "zzd2" } }); conf(); ui.conf.fn && ui.conf.fn(); closeSheet();
      acts["rs-leave"]({ dataset: { i: "0" } }); acts["rs-leave"]({ dataset: { i: "0" } });
      { const nm0 = t.players[0].name; t.players[0].name = ""; acts["rs-leave"]({ dataset: { i: "0" } }); acts["rs-leave"]({ dataset: { i: "0" } }); t.players[0].name = nm0; }
      const p1 = t.players[1], nm = p1.name; p1.name = ""; acts["rs-save"](); p1.name = nm;
      const n2 = t.players[2].number; t.players[2].name = ""; t.players[2].number = "5"; t.players[2].id = "zzu"; ui.rdUsed.add("zzu"); acts["rs-save"](); ui.rdUsed.delete("zzu"); t.players[2].name = "三人目"; t.players[2].number = n2;
      // 背番号が2人いると、そのあとの確かめに進まないので、見本の背番号を一度空ける
      const nums = t.players.map(p => p.number); t.players.forEach(p => { p.number = ""; });
      const dupC = JSON.parse(JSON.stringify(c)); dupC.id = "zzc2"; c.clubName = "同じクラブ"; dupC.clubName = "同じクラブ"; ui.rd.push(dupC); acts["rs-save"](); ui.rd.pop();
      c.clubName = "クラブ"; t.players[2].number = t.players[3].number = "44"; t.players[3].name = t.players[3].name || "四人目"; acts["rs-save"](); t.players[2].number = ""; t.players[3].number = "";
      saveRoster = () => false; acts["rs-save"](); saveRoster = real.saveRoster;
      saveLocal = () => false; const realStamp = stampAll; stampAll = () => ["x"]; acts["rs-save"](); stampAll = realStamp; saveLocal = real.saveLocal;
      t.players.forEach((p, i) => { p.number = nums[i] || ""; });
      saveFile = async () => true; await acts["rs-export"](); saveFile = async () => false; await acts["rs-export"](); c.clubName = ""; saveFile = async () => true; await acts["rs-export"](); saveFile = real.saveFile;
      ui.rdUsed = new Set(); acts["rs-delclub"](); conf(); closeSheet(); acts["rs-delteam"](); conf(); closeSheet();
      t.name = "Aチーム"; acts["rs-delteam"](); conf(); closeSheet();
      t.players.forEach(p => { p.number = ""; }); acts["rs-save"](); }
    // 名簿のCSVの読み込み
    { const readCSV = async (text, name) => { ui.gid = null; ui.view = "roster"; ui.rd = null; viewRoster(); readRosterFile(file(text, name, "text/csv")); await wait(80); conf(); closeSheet(); out.csv.push(JSON.stringify((ui.rd || CLUBS).map(c => [c.clubName, c.teams[0] && c.teams[0].players.length]))); };
      await readCSV("x,y\n", "a.csv");
      await readCSV("チーム,背番号,名前（姓）,別名\n,10,山田,太郎\n【相手チーム】,,相手A,\n", "名簿_新クラブ_20260503.csv");
      await readCSV("チーム,背番号,名前（姓）,別名\n,10,山田,太郎\n", "roster.csv");
      // ファイル名からクラブがわからず、表示中のクラブに名前か選手がある：入れるか聞く
      { ui.gid = null; ui.view = "roster"; ui.rd = null; viewRoster(); const sc = ui.rd.find(x => x.clubName || clubPlayers(x)); if (sc) ui.rdClub = sc.id;
        readRosterFile(file("チーム,背番号,名前（姓）,別名\nA,10,山田,太郎\n【相手チーム】,,相手A,\n", "roster.csv", "text/csv")); await wait(80); conf();
        if (ui.conf && ui.conf.nofn) ui.conf.nofn(); closeSheet(); }
      const C0 = CLUBS.find(c => c.clubName) || CLUBS[0];
      await readCSV("チーム,背番号,名前（姓）,別名\n,99,新人,\n", "名簿_" + C0.clubName + "_20260503.csv");
      await readCSV(JSON.stringify({ clubs: clubsOut(CLUBS) }), "r.json");
      const extra = JSON.parse(JSON.stringify(clubsOut(CLUBS))); extra[0].teams[0].players.push({ id: "zzn", name: "増えた人", number: "66" });
      await readCSV(JSON.stringify({ clubs: extra }), "r.json");
      out.csv.push(rosterCSV(rosterOut(CLUBS[0])), rosterFileName({ clubName: "" }), rosterFileName({ clubName: "クラブ" })); }
    // サンプルを消す（確認と、保存できないとき）
    restore(); acts["sample-del"](); conf(); saveRoster = () => false; ui.conf.fn(); saveRoster = real.saveRoster; closeSheet();
    acts["sample-del"](); saveLocal = () => false; ui.conf.fn(); saveLocal = real.saveLocal; closeSheet();
    games[Object.keys(games).find(id => !games[id].sample) || ""] && 0; acts["sample-del"](); ui.conf.fn(); closeSheet();
    out.toasts.push(teamLabel("nope"), gameName("nope"), JSON.stringify(ownOptions()));
  } finally {
    toast = real.toast; saveFile = real.saveFile; writeStoredJson = real.writeStoredJson; writeRawKey = real.writeRawKey; Storage.prototype.getItem = real.getItem;
    saveRoster = real.saveRoster; saveLocal = real.saveLocal; if (window.DTShare) window.DTShare.share = real.share;
    localStorage.clear(); Object.keys(keepLS).forEach(k => localStorage.setItem(k, keepLS[k]));
    Object.keys(games).forEach(k => delete games[k]); Object.assign(games, JSON.parse(keepGames));
    CLUBS.length = 0; CLUBS.push(...JSON.parse(keepClubs)); ROSTER_V++; restore(); closeSheet(); ui.rd = null; ui.view = keep.view; ui.gid = keep.gid;
  }
  return out;
};

// 成績のタブと選手カルテ（段階3-3）：成績のタブの端の場面（打席・投球がまだない、勝敗を手で直した、試合のあとの控えの知らせ、
// 名簿のチームを選んでいない試合、名簿にない名前）、選手一覧（クラブが複数・チームの区分・退団・課題あり・名簿なし・チームを選んでいない試合）、
// 選手ひとりの画面（全員 × 推移の指標のすべて、課題の書きかけ・これまでの課題・背番号の移り変わり・呼び名・退団・閲覧だけ・区分で絞る）と、課題の保存の知らせ
const KARTE = () => {
  const out = { stats: [], list: [], detail: [], toasts: [] };
  const keep = Object.assign({}, ui), keepClubs = JSON.stringify(CLUBS), before = new Set(Object.keys(games));
  const restore = () => { Object.keys(ui).forEach(k => { if (!(k in keep)) delete ui[k]; else ui[k] = keep[k]; }); };
  const resetClubs = () => { CLUBS.length = 0; CLUBS.push(...JSON.parse(keepClubs)); ROSTER_V++; };
  const realToast = toast, realSaveRoster = saveRoster;
  toast = m => { out.toasts.push(String(m)); };
  const ids = Object.keys(games).sort().filter(id => games[id].sample && (games[id].ev || []).length), src = games[ids[0]];
  const team = (CLUBS.find(c => c.teams[0] && c.teams[0].id === ((src.rt || [])[0] || "")) || CLUBS[0]).teams[0];
  const stat = (g, t) => { ui.gid = g.__id; ui.tab = "stats"; ui.statTeam = t || 0; const S = replay(g); ui.S = S; return statsTab(g, S); };
  const add = (id, extra) => { games[id] = Object.assign(JSON.parse(JSON.stringify(src)), extra || {}); games[id].__id = id; return games[id]; };
  const list = () => { ui.gid = null; ui.view = "players"; ui.pv = Object.assign({ team: team.id, pid: null, edit: false, sq: "" }, ui.pvx || {}); return viewPlayers(); };
  const detail = (pid, extra) => { ui.gid = null; ui.view = "players"; ui.pv = Object.assign({ team: team.id, pid, edit: false, sq: "" }, extra || {}); return viewPlayers(); };
  try {
    // 成績のタブ
    for (const id of ids) for (const t of [0, 1]) { games[id].__id = id; out.stats.push(stat(games[id], t)); delete games[id].__id; }
    out.stats.push(stat(add("zk0", { ev: [], sample: false })));
    { const g = add("zk1", { sample: false, upd: Date.now() + 1000 }); ui.local = true; out.stats.push(stat(g)); restore(); }
    { const g = add("zk2", { sample: false, decFix: { W: "", L: "", S: "", H: [] } }); out.stats.push(stat(g)); }
    { const g = add("zk3", { sample: false, rt: ["", ""] }); out.stats.push(stat(g)); }
    { const g = add("zk4", { sample: false }); g.lu[0][0].n = "名簿にない人"; delete g.lu[0][0].pid; out.stats.push(stat(g)); }
    ui.gid = "zk3"; acts["k-setrt"](); restore();
    Object.keys(games).forEach(id => { if (!before.has(id)) delete games[id]; });
    // 選手一覧
    out.list.push(list());
    { const c = CLUBS.find(c => c.teams[0] === team) || CLUBS[0];
      c.squads = ["Aチーム", "Bチーム"]; c.teams[0].players[1].left = true; c.teams[0].players[2].goal = "課題"; ROSTER_V++;
      const own = JSON.parse(JSON.stringify(c)); own.sample = false; own.id = "zkc"; own.clubName = "自分のクラブ"; own.teams[0].id = "zkt"; CLUBS.push(own); ROSTER_V++;
      out.list.push(list());
      ui.pvx = { sq: "Aチーム" }; out.list.push(list()); ui.pvx = null;
      add("zk5", { sample: false, rt: ["", ""] }); out.list.push(list()); delete games.zk5;
      ui.pvx = { team: "zkt" }; out.list.push(list()); ui.pvx = null;
      resetClubs(); }
    CLUBS.length = 0; ROSTER_V++; out.list.push(list()); resetClubs(); restore();
    // 選手ひとり：全員 × 推移の指標
    const TRBK = TRB.map(m => m.k), TRPK = TRP.map(m => m.k);
    team.players.filter(p => p.name).forEach((p, n) => {
      for (let i = 0; i < Math.max(TRBK.length, TRPK.length); i++) { ui.trB = TRBK[i % TRBK.length]; ui.trP = TRPK[i % TRPK.length]; ui.trBi = ui.trPi = null; out.detail.push(detail(p.id)); }
      ui.trBi = 0; ui.trPi = 0; out.detail.push(detail(p.id)); restore();
    });
    // 課題（書きかけ・これまで・取り組み中）、呼び名・退団、背番号の移り変わり、閲覧だけ、区分で絞る
    { const c = CLUBS.find(c => c.teams[0] === team) || CLUBS[0], P = c.teams[0].players.filter(p => p.name);
      // 見本の試合の打順にいる選手（背番号の移り変わりを作れるように）
      const inLu = new Set([].concat(...(src.lu || []).map(L => (L || []).map(r => r && rp(r.pid))))), q = P.find(x => inLu.has(x.id)) || P[0];
      q.goal = "いまの課題"; q.gupd = 1778000000000; q.goalLog = [{ text: "前の課題", from: 1770000000000, to: 1775000000000 }]; q.nick = "呼び名"; q.left = true; ROSTER_V++;
      out.detail.push(detail(q.id), detail(q.id, { edit: true }), detail(q.id, { edit: true, draft: "書きかけ" }));
      ui.canWrite = false; out.detail.push(detail(q.id)); restore();
      q.goal = ""; q.goalLog = []; q.gupd = 0; ROSTER_V++; out.detail.push(detail(q.id), detail(q.id, { edit: true }));
      c.squads = ["Aチーム"]; ROSTER_V++; out.detail.push(detail(q.id, { sq: "Aチーム" }));
      // 自分のクラブ（サンプルでない）なら、FormNote へのリンクが出る
      c.sample = false; ROSTER_V++; out.detail.push(detail(q.id)); c.sample = true; ROSTER_V++;
      // 背番号の移り変わり（後の日付の試合で番号を変える）
      // 7番だった時期（1試合）と、99番になった時期（2試合）
      [["zk6a", "2098-01-01", "7"], ["zk6b", "2099-01-01", "99"], ["zk6c", "2099-06-01", "99"]].forEach(([id, date, no]) => {
        const g = add(id, { sample: false, date }); delete g.__id; [0, 1].forEach(x => (g.lu[x] || []).forEach(r => { if (r && rp(r.pid) === q.id) r.no = no; })); });
      PRC = null; out.detail.push(detail(q.id)); ["zk6a", "zk6b", "zk6c"].forEach(id => delete games[id]); PRC = null;
      // 試合が1つだけの選手（推移は2試合から）：ほかの試合を一時的に外す
      const saved = {}; ids.slice(1).forEach(id => { saved[id] = games[id]; delete games[id]; }); PRC = null;
      P.forEach(x => out.detail.push(detail(x.id))); Object.assign(games, saved); PRC = null;
      // 打席の結果だけの試合（球数がない）・勝敗の印
      const h = add("zk7", { sample: false, mode: "pa", date: "2099-02-01" }); delete h.__id;
      h.ev = h.ev.filter(e => e.t !== "p" && e.t !== "hbp").map(e => { const o = Object.assign({}, e); if (o.t === "bip") o.q = 1; delete o.pk; return o; }); PRC = null;
      P.forEach(x => out.detail.push(detail(x.id))); delete games.zk7; PRC = null;
      // 引き分けの試合（同点の所で打ち切る）
      for (let n = 10; n < src.ev.length; n++) { const S = replay(Object.assign({}, src, { ev: src.ev.slice(0, n) }));
        if (S.R[0] === S.R[1] && S.R[0] > 0 && S.outs === 0) { const d = add("zk8", { sample: false, date: "2099-03-01", ev: src.ev.slice(0, n).concat([{ t: "end", why: "time" }]) }); delete d.__id; break; } }
      PRC = null; P.forEach(x => out.detail.push(detail(x.id))); delete games.zk8; PRC = null;
      resetClubs(); restore(); }
    // 課題の保存（新しく・書きかえ・終える・保存できない）
    { const c = CLUBS.find(c => c.teams[0] === team) || CLUBS[0], q = c.teams[0].players.filter(p => p.name)[3];
      const save = v => { ui.gid = null; ui.view = "players"; ui.pv = { team: team.id, pid: q.id, edit: true, sq: "" }; render(); const t = document.getElementById("p-goal"); t.value = v; acts["p-goal-save"](); };
      save("一つ目"); save("二つ目"); save("");
      saveRoster = () => false; save("保存できない"); saveRoster = realSaveRoster;
      resetClubs(); restore(); }
  } finally {
    toast = realToast; saveRoster = realSaveRoster; Object.keys(games).forEach(id => { if (!before.has(id)) delete games[id]; else delete games[id].__id; });
    resetClubs(); restore(); PRC = null; ui.pv = keep.pv; ui.view = keep.view; ui.gid = keep.gid;
  }
  return out;
};

// 打順の画面（段階3-2c）：試合前・試合中・スタメンを直す・閲覧だけ・途中に追加・DH・名簿あり／なし・チームの区分・前回の打順、
// 保存の確かめ（守備位置・名前・背番号が2人）と保存の知らせ、背番号を名簿に合わせる確認、入力したときの知らせ
const LINEUP = async () => {
  const out = { tabs: [], toasts: [] };
  const keep = Object.assign({}, ui);
  const restore = () => { Object.keys(ui).forEach(k => { if (!(k in keep)) delete ui[k]; else ui[k] = keep[k]; }); };
  const realToast = toast, realSave = save, realSaveRoster = saveRoster, keepClubs = JSON.stringify(CLUBS);
  toast = m => { out.toasts.push(String(m)); };
  // 見本の試合（名簿のクラブとつながっている）を元にする
  const id0 = Object.keys(games).sort().find(id => games[id].sample && (games[id].ev || []).length), src = games[id0];
  const gid = "zzlu", gid2 = "zzlu2";
  const make = (n, extra) => { games[gid] = Object.assign(JSON.parse(JSON.stringify(src)), { sample: false, ev: src.ev.slice(0, n) }, extra || {}); ui.gid = gid; ui.tab = "lineup"; ui.luDraft = null; ui.S = replay(games[gid]); return games[gid]; };
  const tab = () => { const g = games[ui.gid], S = replay(g); ui.S = S; return lineupTab(g, S); };
  const el = (dataset, value) => ({ dataset, value, classList: { toggle() {} } });
  try {
    for (const cw of [true, false]) for (const n of [0, 10, src.ev.length]) for (const fix of [false, true]) for (const t of [0, 1]) {
      make(n); ui.canWrite = cw; ui.luFix = fix; ui.luTeam = t; out.tabs.push(tab()); restore(); }
    // 先攻後攻が未定、途中に追加、記録の画面から来たとき、名簿を使わない、DH（投手が打順にいない）
    make(0, { tbd: true }); ui.luTeam = 0; out.tabs.push(tab()); restore();
    make(10); ui.ins = 6; ui.luTeam = 0; out.tabs.push(tab()); restore();
    make(10); ui.luFrom = "score"; ui.luTeam = 1; out.tabs.push(tab()); restore();
    make(0, { rt: ["", ""] }); ui.luTeam = 0; out.tabs.push(tab()); restore();
    for (const fix of [false, true]) { make(fix ? 10 : 0); ui.luFix = fix; ui.luTeam = 0; tab(); ui.luDraft.rows.forEach(r => { if (r.p === 1) r.p = 10; }); ui.luDraft.sp = "投手"; out.tabs.push(tab()); restore(); }
    // クラブ名のないクラブ・呼び名のある選手（名前の候補の一覧に出る）
    { const c = CLUBS.find(c => c.teams[0] && c.teams[0].id === ((src.rt || [])[0] || "")) || CLUBS[0];
      c.clubName = ""; c.teams[0].players[0].nick = "ニック"; make(0); ui.luTeam = 0; out.tabs.push(tab()); CLUBS.length = 0; CLUBS.push(...JSON.parse(keepClubs)); restore(); }
    // 名簿のない状態（クラブなし）
    CLUBS.length = 0; make(0); ui.luTeam = 0; out.tabs.push(tab()); restore(); CLUBS.splice(0, 0, ...JSON.parse(keepClubs));
    // チームの区分があるクラブ
    { const c = CLUBS.find(c => c.teams[0] && c.teams[0].id === ((src.rt || [])[0] || "")) || CLUBS[0];
      const sq0 = c.squads; c.squads = ["Aチーム", "Bチーム"]; make(0, { sq: ["Aチーム", ""] }); ui.luTeam = 0; out.tabs.push(tab()); c.squads = sq0; restore(); }
    // 前回の打順（同じ名簿の、空の打順の試合）
    { const g = make(src.ev.length); games[gid2] = Object.assign(JSON.parse(JSON.stringify(src)), { sample: false, ev: [], created: Date.now(), date: "2027-01-01",
        lu: [src.lu[0].map(() => ({ n: "", p: 0 })), src.lu[1].map(() => ({ n: "", p: 0 }))] });
      ui.gid = gid2; ui.luTeam = 0; ui.luDraft = null; out.tabs.push(tab()); acts["lu-prev"](); out.tabs.push(tab()); restore(); delete games[gid2]; }
    // 名簿の候補が多いとき（25人まで打順を足して候補を出す）
    make(0); ui.luTeam = 0; tab(); while (ui.luDraft.rows.length < 25) acts["lu-add"](); out.tabs.push(tab()); restore();
    // 保存の確かめ
    const prep = (n, fix, f) => { make(n); ui.luFix = fix; ui.luTeam = 0; tab(); f(ui.luDraft.rows); saveLineup(); restore(); };
    prep(0, false, rows => { rows[1].p = rows[0].p; });
    prep(0, false, rows => { rows[1].n = rows[0].n = "同じ名前"; });
    prep(0, false, rows => { rows[1].no = rows[0].no = "7"; });
    prep(0, false, () => {}); prep(10, false, rows => { rows[0].n = "代打"; rows[0].pid = ""; }); prep(10, true, () => {});
    save = () => false; prep(0, false, () => {}); prep(10, true, () => {}); save = realSave;
    // 背番号を名簿に合わせる確認と、その保存（ほかの選手の番号を空けるとき・保存できないとき）
    { const c = CLUBS.find(c => c.teams[0] && c.teams[0].players.length >= 3) || CLUBS[0], ps = c.teams[0].players;
      make(0); ui.canWrite = true;
      const rows = ps.slice(0, 6).map((p, i) => ({ n: p.name, p: 0, no: String(90 + i), pid: p.id }));
      ui.conf = null; numberOffer(rows.slice(0, 2)); out.toasts.push(ui.conf && ui.conf.msg, ui.conf && ui.conf.yes, ui.conf && ui.conf.no); closeSheet();
      ui.conf = null; numberOffer(rows); out.toasts.push(ui.conf && ui.conf.msg); closeSheet();
      ps[2].number = "91"; applyNumbers([{ pid: ps[0].id, name: ps[0].name, from: "", to: "91" }]);
      saveRoster = () => false; applyNumbers([{ pid: ps[0].id, name: ps[0].name, from: "", to: "92" }]); saveRoster = realSaveRoster;
      CLUBS.length = 0; CLUBS.push(...JSON.parse(keepClubs)); restore(); }
    // 最後の打者を消す確認（打席がある打者）
    for (const fix of [false, true]) { make(src.ev.length); ui.luFix = fix; ui.luTeam = 0; tab();
      while (ui.luDraft.rows.length > 9) ui.luDraft.rows.pop(); ui.luDraft.base = 9; ui.conf = null; acts["lu-del"](); out.toasts.push(ui.conf && ui.conf.msg, ui.conf && ui.conf.yes); closeSheet(); restore(); }
    // 入力したときの知らせ（同じ背番号が何人か・守備位置の入れかえ）。画面に描いて、入力の出来事を起こす
    { make(0); ui.luTeam = 0; ui.view = ""; render();
      const c = CLUBS.find(c => c.teams[0] && c.teams[0].id === ((games[gid].rt || [])[0] || ""));
      if (c) { const ps = c.teams[0].players.filter(p => p.name && !p.left); ps[0].number = ps[1].number = "55"; }
      const fire = (id, v) => { const e = document.getElementById(id); if (!e) { out.toasts.push("no " + id); return; } e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); };
      ui.luDraft.rows[0].n = ""; fire("lu-no-0", "55");
      fire("lu-p-1", String(ui.luDraft.rows[0].p || 1));
      ui.luDraft.rows[2].n = ""; ui.luDraft.rows[3].p = 4; ui.luDraft.rows[2].p = 0; render(); fire("lu-p-2", "4");
      out.tabs.push(document.getElementById("main").innerHTML);
      CLUBS.length = 0; CLUBS.push(...JSON.parse(keepClubs)); restore(); }
    out.tabs.push(sideName({ tbd: true }, 0), sideName({ tbd: true }, 1), sideName({}, 0), sideName({}, 1));
  } finally {
    toast = realToast; save = realSave; saveRoster = realSaveRoster; delete games[gid]; delete games[gid2];
    CLUBS.length = 0; CLUBS.push(...JSON.parse(keepClubs)); restore(); closeSheet(); ui.luDraft = null;
  }
  return out;
};

// 入力の選択画面と、記録の操作の知らせ・確認の文（段階3-2b）。選択画面は状態を作って renderSheet() で描き、
// 知らせ（toast）は toast を差しかえて集める。操作はボタンの処理（acts）を直接呼ぶ
const SHEETS = async () => {
  const out = { sheets: [], toasts: [] };
  const keep = Object.assign({}, ui);
  const restore = () => { Object.keys(ui).forEach(k => { if (!(k in keep)) delete ui[k]; else ui[k] = keep[k]; }); };
  const realToast = toast, before = new Set(Object.keys(games));
  toast = m => { out.toasts.push(String(m)); };
  const sheet = () => { renderSheet(); const h = document.getElementById("sheet").innerHTML; return h; };
  const id0 = Object.keys(games).sort()[0], src = games[id0];
  const gid = "zzsheet";
  const make = (n, extra) => { games[gid] = Object.assign(JSON.parse(JSON.stringify(src)), { sample: false, ev: src.ev.slice(0, n) }, extra || {}); ui.gid = gid; ui.tab = "score"; ui.S = replay(games[gid]); return games[gid]; };
  const el = (dataset, value) => ({ dataset, value, classList: { toggle() {} } });
  try {
    // 打球の結果・併殺の打球・投球数の上限・試合の終了・その他
    for (const n of [3, 20, 60]) {
      make(n);
      ui.pend = null; ui.sheet = "res"; out.sheets.push(sheet());
      ui.pend = { pre: 1, f: 6, res: "GO" }; out.sheets.push(sheet());
      ui.sheet = "dpk"; out.sheets.push(sheet());
      for (const plim of [undefined, 70]) { games[gid].plim = plim; ui.sheet = "plim"; out.sheets.push(sheet()); }
      for (const w of ["reg", "time", "rain"]) { ui.endWhy = w; ui.sheet = "end"; out.sheets.push(sheet()); }
      for (const redo of [[], [1]]) for (const local of [true, false]) for (const mode of ["pitch", "pa"]) {
        games[gid].mode = mode; ui.redo = redo; ui.local = local; ui.sheet = "more"; out.sheets.push(sheet()); }
      restore();
    }
    make(0); ui.sheet = "more"; ui.redo = []; out.sheets.push(sheet()); restore();
    // 打球のあとの走者の確認（併殺・タッチアップ・同じ塁に2人）
    for (const n of [2, 5, 9, 14, 30]) {
      const g = make(n), S = ui.S;
      for (const res of ["GO", "FO", "LO", "1B", "DP"]) {
        const d = defaults(res, S.bases);
        ui.pend = { res, f: 6, b: d.b, r: d.r }; ui.sheet = "adv"; out.sheets.push(sheet());
        ui.pend = { res, f: 6, b: d.b, r: d.r, dp: 1 }; out.sheets.push(sheet());
        ui.pend = { res, f: 6, b: 1, r: { 1: 1, 2: 2, 3: 3 } }; out.sheets.push(sheet());
      }
      // 走者の動き（進めない所へのドラッグの説明も）
      for (const [from, to] of [[0, null], [1, null], [1, 4], [2, 3], [3, 4], [1, 3]]) { ui.rs = null; ui.sheet = null; openRun(from, to); if (ui.sheet === "run") out.sheets.push(sheet()); }
      restore();
    }
    // 三塁に走者がいて2アウト未満の場面のフライ（タッチアップの説明）
    for (let n = 0, found = 0; n < src.ev.length && found < 2; n++) {
      make(n); const S = ui.S; if (!S.bases[3] || S.outs >= 2) continue; found++;
      const d = defaults("FO", S.bases); ui.pend = { res: "FO", f: 8, b: d.b, r: d.r }; ui.sheet = "adv"; out.sheets.push(sheet()); restore();
    }
    // 新しい試合
    for (const ng of [{ team: "" }, { team: "", own: "自分", opp: "相手" }]) { ui.ng = ng; ui.sheet = "new"; out.sheets.push(sheet()); restore(); }
    // 勝敗・セーブ・ホールド（勝ちがある試合と、引き分けの試合）
    for (const id of Object.keys(games).sort().slice(0, 4)) {
      ui.gid = id; ui.S = replay(games[id]); ui.dec = { W: "", L: "", S: "", H: [] }; ui.sheet = "dec"; out.sheets.push(sheet()); restore(); }
    make(0); ui.S = Object.assign(replay(games[gid]), { win: -1 }); ui.dec = { W: "", L: "", S: "", H: [] }; ui.sheet = "dec"; out.sheets.push(sheet()); restore();
    // 試合の設定（先攻後攻が未定・記録があるとき）
    for (const [n, tbd] of [[0, false], [0, true], [10, false]]) {
      const g = make(n, tbd ? { tbd: true } : {});
      ui.gs = { mode: "pitch", inn: 7, plim: 70, t0: g.teams[0], t1: g.teams[1], date: "2026-05-03", name: "大会" }; ui.sheet = "gset"; out.sheets.push(sheet()); restore(); }
    // 記録の訂正：見本の試合のすべての記録と、ほかの種類の記録
    const g = make(src.ev.length);
    g.ev.push({ t: "pa", k: "BB" }, { t: "pa", k: "K" }, { t: "sub", tm: 0, i: 2, n: "代打", p: 0 }, { t: "add", tm: 0, n: "追加", p: 7 }, { t: "pc", tm: 1, n: "新投手" }, { t: "pc", tm: 1, i: 3 }, { t: "tb", n: 2 }, { t: "bat", tm: 0, i: 2 });
    ui.S = replay(g); ui.canWrite = true;
    for (let ei = 0; ei < g.ev.length; ei++) { ui.sheet = null; ui.ed = null; acts.edit(el({ ei: String(ei) })); if (ui.sheet === "edit") out.sheets.push(sheet()); }
    restore();
    // 確認の画面の枠
    for (const conf of [{ msg: "確認", yes: "はい" }, { msg: "確認", yes: "はい", no: "いいえ", alt: "別" }]) { ui.conf = conf; ui.sheet = "confirm"; out.sheets.push(sheet()); }
    restore();
    // 知らせ（toast）と確認の文
    make(0, { tbd: true });
    acts["side-set"](el({ v: "1" }));
    make(0); ui.gs = { mode: "pa", inn: 6, plim: 0, t0: "", t1: "", date: "2026-05-03", name: "" }; ui.sheet = "gset"; renderSheet();
    acts["gs-swap"]();
    document.getElementById("gs-away").value = ""; document.getElementById("gs-home").value = ""; acts["gs-ok"]();
    out.toasts.push(JSON.stringify(games[gid].teams));
    for (const v of ["70", "0"]) acts["pl-set"](el({ v }));
    acts["mode-flip"](); acts["mode-flip"]();
    ui.save = "ok"; acts["save-retry"]();
    // 保存できないとき（save と saveLocal を一時的に差しかえる）
    { const realSave = save, realLocal = saveLocal;
      try {
        save = () => false; acts["pl-set"](el({ v: "70" }));
        make(0); ui.gs = { mode: "pa", inn: 6, plim: 0, t0: "", t1: "", date: "2026-05-03", name: "" }; ui.sheet = "gset"; renderSheet(); acts["gs-ok"]();
        save = realSave;
        for (const ok of [true, false]) { saveLocal = () => { ui.save = ok ? "ok" : "error"; return ok; }; ui.save = "error"; ui.local = true; acts["save-retry"](); }
      } finally { save = realSave; saveLocal = realLocal; }
      // チームで共有していて、閲覧のみの設定になったとき
      const realDb = store.db;
      try {
        store.db = { doc: () => ({ set: () => Promise.reject({ code: "invalid_argument" }) }) };
        make(1); ui.local = false; dirty[gid] = true; await flush(gid);
      } finally { store.db = realDb; restore(); }
    }
    const g2 = make(30); ui.canWrite = true;
    acts.edit(el({ ei: "10" })); acts["ed-save"](); acts["ed-undo"]();
    acts.edit(el({ ei: "12" })); acts["ins-here"](); endInsert();
    ui.ins = 5; ui.insN = 2; endInsert();
    acts.edit(el({ ei: "12" })); acts["ed-del"]();
    // 振り逃げにできない場面での訂正
    const g3 = make(0); g3.ev.push({ t: "pa", k: "BB" }, { t: "pa", k: "KD" }); ui.S = replay(g3); acts.edit(el({ ei: "1" })); acts["ed-save"]();
    for (const id of Object.keys(games).sort().slice(0, 3)) { ui.gid = id; ui.S = replay(games[id]); const w = ui.S.win, names = w < 0 ? [] : [...ui.S.pst[w].keys()];
      ui.dec = { W: names[0] || "", L: "", S: names[0] || "", H: [] }; acts["dec-ok"](); ui.dec = { W: "", L: "", S: "", H: [] }; acts["dec-ok"](); acts["dec-auto"](); }
    restore();
    // 試合の削除の確認
    make(10); ui.canWrite = true; acts.del(el({ id: gid })); out.toasts.push(ui.conf && ui.conf.msg, ui.conf && ui.conf.yes); closeSheet();
    games[gid].teams = []; acts.del(el({ id: gid })); out.toasts.push(ui.conf && ui.conf.msg); closeSheet();
    // 新しい試合を作る（打順の案内）
    ui.ng = { team: "" }; ui.sheet = "new"; renderSheet(); acts["new-ok"](); out.toasts.push(JSON.stringify((games[ui.gid] || {}).teams));
    // 先攻・後攻を決めて作る試合（いまの画面からは作らないが、関数には残っている）
    createGame("A", "B", "2026-05-03", "", 7, ["", ""], "pitch", false);
    // サヨナラ・回の終わりの確認（作った場面で）
    make(0); ui.tab = "score"; ui.ins = null;
    const sc = (half, inn, R, outs) => ({ half, inn, R, outs: outs || 0, log: [], ended: false });
    for (const [b, a] of [[sc(1, 7, [3, 3]), sc(1, 7, [3, 4])], [sc(0, 7, [1, 2]), sc(1, 7, [1, 2])], [sc(1, 7, [2, 1]), sc(0, 8, [2, 1])]]) {
      ui.conf = null; feedback(b, a); if (ui.conf) out.toasts.push(ui.conf.msg, ui.conf.yes); closeSheet(); }
    // 打球のあとの知らせ（チェンジ・アウト・得点）と、試合終了の確認
    for (const id of Object.keys(games).sort().slice(0, 3)) {
      const G = games[id];
      for (let n = 1; n < G.ev.length; n++) {
        const b = replay(Object.assign({}, G, { ev: G.ev.slice(0, n - 1) })), a = replay(Object.assign({}, G, { ev: G.ev.slice(0, n) }));
        ui.gid = id; ui.tab = "score"; ui.ins = null; ui.conf = null; feedback(b, a); if (ui.conf) out.toasts.push(ui.conf.msg, ui.conf.yes); closeSheet();
      }
    }
  } finally {
    toast = realToast; Object.keys(games).forEach(id => { if (!before.has(id)) delete games[id]; }); restore(); closeSheet();
  }
  return out;
};

// 記録の画面の各状態（段階3-2）：1球ごと・打席の結果だけの入力の画面を、試合の途中のいろいろな所で作る。
// 投球数の上限（近い・ちょうど・超えた）、野手を選ぶ画面、途中に追加している所、先攻・後攻の選択、閲覧だけのとき、経過のタブ、戻るボタンの行き先の名前
const RECORD = () => {
  const out = [];
  const keep = Object.assign({}, ui), restore = () => { Object.keys(ui).forEach(k => { if (!(k in keep)) delete ui[k]; else ui[k] = keep[k]; }); Object.assign(ui, keep); };
  const id0 = Object.keys(games).sort()[0], src = games[id0];
  const game = (mode, n, extra) => Object.assign(JSON.parse(JSON.stringify(src)), { mode, ev: src.ev.slice(0, n) }, extra || {});
  const view = g => { const S = replay(g); return [scoreTab(g, S), lastText(g, S), logTab(g, S), fixBtn(g)]; };
  for (const mode of ["", "pa"]) {
    for (const n of [0, 1, 2, 3, 7, 15, 40, 80, src.ev.length]) {
      const g = game(mode, n), S = replay(g);
      out.push(view(g));
      for (const lim of [S.np + 20, S.np + 5, S.np, Math.max(1, S.np - 3)]) out.push(view(Object.assign({}, g, { plim: lim })));
    }
  }
  // 直前の記録の1行は、どの見本の試合も最初から最後まで1つずつ
  for (const id of Object.keys(games).sort()) { const g0 = games[id]; for (let n = 0; n <= g0.ev.length; n++) { const g = Object.assign({}, g0, { ev: g0.ev.slice(0, n) }); out.push(lastText(g, replay(g))); } }
  // 経過に残らない記録が最後のとき（誰もいない塁からの進塁、知らない種類の記録）
  for (const e of [{ t: "run", from: 3, to: 4, k: "SB" }, { t: "zz" }]) { const g = game("", 0); g.ev.push(e); out.push(lastText(g, replay(g))); }
  ui.gid = id0;
  // 野手を選ぶ画面・途中に追加している所・先攻後攻の選択・閲覧だけ
  ui.mode = "place"; ui.pend = { res: "GO", f: 0, b: 0, r: {} }; out.push(view(game("", 10))); restore();
  ui.gid = id0; ui.ins = 5; ui.insN = 2; out.push(view(game("", 5))); restore();
  out.push(view(game("", 0, { tbd: true })), view(game("pa", 0, { tbd: true })));
  ui.canWrite = false; out.push(view(game("", 20))); restore();
  ui.gid = id0; ui.editBackup = { gid: id0 }; out.push(logTab(src, replay(src))); restore();
  // 振り逃げが選べない場面の説明
  const P = { bases: { 1: { i: 0 } }, outs: 1 };
  out.push(kdEditNote(P, { t: "pa", k: "KD" }), kdEditNote(P, { t: "pa", k: "K" }));
  // 試合の画面（上の帯・タブ）。閲覧だけのとき・記録のタブ以外
  for (const f of [{}, { canWrite: false }]) for (const tab of ["score", "log"]) { Object.assign(ui, f, { gid: id0, tab, view: "" }); out.push(viewGame()); restore(); }
  for (const r of [{ gid: id0, tab: "score" }, { gid: id0, tab: "stats" }, { view: "players", pid: "x" }, { view: "players" }, { view: "roster" }, { view: "" }])
    for (const cw of [true, false]) { ui.canWrite = cw; out.push(routeLabel(r)); restore(); }
  return out;
};

// 画面をめぐるだけでは出ない状態（段階3）：知らせ（バナー）の各状態、控えファイルの知らせ、トップ画面の削除の画面・「ほかの試合も見る」・
// チームで共有しているとき・閲覧だけのとき。最後に呼ぶ（試合を足し、保存の値も変える）
const STATES = () => {
  const out = { banners: [], backup: [], home: [] };
  const keep = Object.assign({}, ui);
  const flags = [
    { legacyConflict: true }, { save: "error", local: false, unsavedGid: "x" }, { save: "error", local: true },
    { recovered: 1778000000000, recoveredWhy: "missing" }, { recovered: 1778000000000, recoveredWhy: "broken" }, { recovered: -1 },
    { keepBroken: true }, { migrationFailed: true }, { noStore: true }, { failed: true }, { stale: true }, { canWrite: false }
  ];
  for (const f of flags) { Object.assign(ui, f); out.banners.push(banners()); Object.keys(ui).forEach(k => { ui[k] = keep[k]; }); Object.keys(f).forEach(k => { if (!(k in keep)) delete ui[k]; }); }
  // 控えファイルの知らせ：サンプルでない試合を足し、控えをとった日を変える
  const src = games[Object.keys(games)[0]];
  for (let i = 0; i < 14; i++) games["zz" + i] = Object.assign(JSON.parse(JSON.stringify(src)), { sample: false, upd: Date.now() - i, created: i + 1 });
  // 記録中の試合（いちばん上の大きなカード）・試合前の試合・先攻後攻が未定の試合
  games.zzlive = Object.assign(JSON.parse(JSON.stringify(src)), { sample: false, created: 100, ev: src.ev.slice(0, 12) });
  games.zznew = Object.assign(JSON.parse(JSON.stringify(src)), { sample: false, created: 50, ev: [] });
  games.zztbd = Object.assign(JSON.parse(JSON.stringify(src)), { sample: false, created: 51, ev: [], tbd: true });
  // 自チームの名簿（サンプルでないクラブを2つ）
  CLUBS.push(Object.assign(JSON.parse(JSON.stringify(CLUBS[0])), { sample: false, id: "zc1" }), Object.assign(JSON.parse(JSON.stringify(CLUBS[0])), { sample: false, id: "zc2" }));
  out.backup.push(backupNote());
  for (const ago of [0, 3]) { localStorage.setItem("tapscore-lastbak", JSON.stringify(Date.now() - ago * 86400000 - 1000)); out.backup.push(backupNote()); }
  localStorage.setItem("tapscore-lastbak", JSON.stringify(Date.now() + 1000)); out.backup.push(backupNote());
  // トップ画面
  for (const f of [{}, { delMode: true }, { allGames: true }, { local: false }, { canWrite: false }, { loading: true }]) {
    Object.assign(ui, f); out.home.push(viewHome()); Object.keys(ui).forEach(k => { ui[k] = keep[k]; }); Object.keys(f).forEach(k => { if (!(k in keep)) delete ui[k]; });
  }
  return out;
};

// 試合の記録の計算（replay）が作る文を、決まった乱数で作った多くの試合で並べ比べる（段階2：表示の言葉を言語の表へ移す）。
// 見本の試合に出てこない場面（交代・タイブレーク・打ち切り・勝利投手の注記・名前のない打者など）も通るように、出来事を混ぜて作る
const ENGINE_FUZZ = () => {
  let seed = 7;
  const rnd = n => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 2147483648 * n); };
  const pick = a => a[rnd(a.length)];
  const RESS = ["1B", "2B", "3B", "HR", "GO", "FO", "LO", "DP", "SAC", "SF", "E", "FC"];
  // 投手が打順にいない（DH）並びも混ぜる（既定の投手名の文を通す）
  const lineup = () => [8, 6, 4, 3, 5, 7, 9, 2, rnd(4) ? 1 : 10].map((p, i) => ({ n: rnd(4) ? "選手" + i : "", p }));
  const event = () => {
    const k = rnd(100);
    if (k < 40) return { t: "p", k: pick(["B", "B", "C", "S", "F"]) };
    if (k < 47) return { t: "pa", k: pick(["BB", "HBP", "K", "KL", "KS", "KD"]), pk: rnd(2) ? pick(["B", "C", "S"]) : undefined };
    if (k < 50) return { t: "hbp" };
    if (k < 72) return { t: "bip", res: pick(RESS), f: rnd(10), b: rnd(5), r: { 1: rnd(5), 2: rnd(5), 3: rnd(5) }, q: rnd(4) === 0, rbi: rnd(5) ? undefined : rnd(3) };
    if (k < 82) { const from = 1 + rnd(3); return { t: "run", from, to: pick([0, 0, 4, from + 1, 3]), k: pick(["SB", "WP", "PB", "BK", "ADV", "CS", "PO", undefined]) }; }
    if (k < 85) return { t: "sub", tm: rnd(2), i: rnd(9), n: rnd(3) ? "代" + rnd(99) : "", p: rnd(3) ? rnd(11) : 0 }; // p:0 は代打・代走
    if (k < 89) return rnd(2) ? { t: "pc", tm: rnd(2), i: rnd(9) } : { t: "pc", tm: rnd(2), n: rnd(2) ? "救" + rnd(9) : "", keep: rnd(3) === 0 };
    if (k < 91) return { t: "bat", tm: rnd(2), i: rnd(9) };
    if (k < 93) return rnd(2) ? { t: "drop", tm: rnd(2) } : { t: "add", tm: rnd(2), n: rnd(2) ? "追" + rnd(9) : "", p: rnd(11) };
    if (k < 96) return { t: "tb", n: pick([2, 3]) };
    return { t: "cut" };
  };
  const out = { games: [], resText: [], names: [], models: [] };
  for (let n = 0; n < 400; n++) {
    const ev = [];
    const len = 20 + rnd(260);
    for (let i = 0; i < len; i++) ev.push(event());
    if (rnd(5)) ev.push({ t: "end", why: pick(["reg", "time", "cold", "rain", "other", "xx"]) });
    const g = { lu: [lineup(), lineup()], teams: rnd(3) ? ["A", "B"] : [], sp: rnd(2) ? ["", "先発X"] : undefined, ev };
    const S = replay(g);
    out.games.push({
      log: S.log, end: endLabel(S), dec: S.dec, note: S.decNote, pit: S.pit, teams: S.teams,
      pas: [0, 1].map(t => [...S.bst[t].values()].map(r => r.n + ":" + r.pas.map(x => x.lbl).join(","))),
      pst: [0, 1].map(t => [...S.pst[t].keys()])
    });
    // 成績表と書き出しの元になる表（守備の表記の「走」「打」、回の表示、見出し）
    { const M = resultModel(g, S); delete M.S; out.models.push(JSON.stringify(M)); }
  }
  for (const r of RESS) for (let f = 0; f <= 10; f++) out.resText.push(resText(r, f));
  for (let i = 0; i < 12; i++) out.names.push(pname({ n: "" }, i), shortName(pname({ n: "" }, i)), shortName("名前不明（x番）"));
  out.missing = window.TS_ENGINE_MISSING ? window.TS_ENGINE_MISSING.slice() : [];
  return out;
};

// 意図した変更（ポップアップの閉じ方。DUGOUTTOOLS.md §4）：見る・選ぶ画面だけ、見出しの右に ✕ を付け、下の「閉じる」をなくした。
// 比べる元がまだ前の形なら、その画面だけを新しい形に直してから比べる。ほかの違いは今までどおり捕まえる
const VIEW_SHEETS = ["投球数の上限（1人の投手）", "成績の画像", "読み込みました", "その他", "記録係を交代する・途中経過を送る", "チュートリアル"];
const PANEL = '<div class="panel" role="dialog" aria-modal="true">';
const OLD_CLOSE = '<button class="btn" data-act="sheet-close">閉じる</button>';
function newClose(value) {
  if (Array.isArray(value)) return value.map(newClose);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, newClose(v)]));
  if (typeof value !== "string") return value;
  // shared/popup.v1.js が、開いた画面へフォーカスを移すために付ける属性
  const html = value.replace(PANEL.slice(0, -1) + ' tabindex="-1" style="outline: none;">', PANEL);
  const title = VIEW_SHEETS.find(x => html.startsWith(`${PANEL}<h3>${x}</h3>`));
  if (!title) return html;
  return html.replace(`<h3>${title}</h3>`, `<div class="shead"><h3>${title}</h3><button class="xclose" data-act="sheet-close" aria-label="閉じる">✕</button></div>`).replace(OLD_CLOSE, "");
}
function baseRefOf() {
  return process.env.GITHUB_REF === "refs/heads/main" ? "HEAD^" : `origin/${process.env.GITHUB_BASE_REF || "main"}`;
}

test("TapScore の日本語版の画面と書き出しの本文が、main の版と同じ", { timeout: 6 * 60 * 1000 }, async () => {
  const baseRef = baseRefOf();
  const currentServer = await startServer(ROOT);
  const currentOrigin = `http://127.0.0.1:${currentServer.address().port}`;
  // TapScore/ の中は main の版から出し、そのほか（shared/ など）は今の版から出す
  const baselineServer = http.createServer(async (req, res) => {
    try {
      const pathname = new URL(req.url, "http://localhost").pathname;
      if (pathname.startsWith("/TapScore/")) {
        let body = baselineFile(baseRef, pathname);
        if (!body) { res.writeHead(404, { "cache-control": "no-store" }); res.end("not in base"); return; }
        if (pathname === "/TapScore/app.js") body = patchBase(body.toString("utf8"));
        // 用語をカタカナにそろえた（横断点検 PR8）。main の版にも同じ置きかえを当てて比べる
        if (pathname === "/TapScore/app.js" || pathname === "/TapScore/" || pathname === "/TapScore/index.html") body = tapscoreTerms(body.toString("utf8"));
        const ext = pathname.endsWith("/") ? ".html" : pathname.slice(pathname.lastIndexOf("."));
        res.writeHead(200, { "content-type": TYPES[ext] || "application/octet-stream", "cache-control": "no-store" });
        res.end(body);
        return;
      }
      const upstream = await fetch(currentOrigin + req.url);
      res.writeHead(upstream.status, { "content-type": upstream.headers.get("content-type") || "application/octet-stream", "cache-control": "no-store" });
      res.end(Buffer.from(await upstream.arrayBuffer()));
    } catch (error) {
      res.writeHead(500); res.end(String(error));
    }
  });
  await new Promise(resolve => baselineServer.listen(0, "127.0.0.1", resolve));
  const browser = await chromium.launch();
  try {
    const errors = [];
    const results = [];
    for (const [name, url] of [["base", `http://127.0.0.1:${baselineServer.address().port}/TapScore/`], ["current", `${currentOrigin}/TapScore/`]]) {
      const context = await browser.newContext({ timezoneId: "Asia/Tokyo", viewport: { width: 375, height: 844 }, serviceWorkers: "block" });
      await context.addInitScript(SEED_RANDOM);
      const page = await context.newPage();
      page.on("pageerror", error => errors.push(`${name}: ${error.message}`));
      await page.clock.setFixedTime(NOW); // 時刻を止める（見本の id に時刻が入るため、2つの版でそろえる）
      results.push(await capture(page, url));
      await context.close();
    }
    const [expected, actual] = results;
    assert.ok(expected.ids.length > 0, "見本の試合が見つからない（テストの前提が崩れた）");
    // 段階3-2で直した誤字：投球数の上限にちょうど届いたときの「上限80球をに到達」→「上限80球に到達」（見た目の変化はこれだけ）
    Object.assign(expected, JSON.parse(JSON.stringify(expected).replaceAll("球をに到達", "球に到達")));
    // main の版には言葉の表がないので、表に足りない項目の記録は今の版だけで確かめる（空であること）
    assert.deepEqual(actual.engine.missing, [], "日本語の言葉の表に足りない項目がある");
    actual.engine.missing = expected.engine.missing;
    // 画面の文言の表（段階3）も同じ：表にない key を使っていない
    assert.deepEqual(actual.uiMissing, [], "画面の文言の表に足りない key がある");
    actual.uiMissing = expected.uiMissing;
    assert.deepEqual(newClose(actual), newClose(expected), "TapScore の画面か書き出しの本文が、main の版と違う");
    assert.deepEqual(errors, [], "ブラウザのエラー");
  } finally {
    await browser.close();
    await new Promise(resolve => baselineServer.close(resolve));
    await new Promise(resolve => currentServer.close(resolve));
  }
});

test("TapScore の書き出した試合のHTMLを、通信なしで単独で開いても色の変数が効く", { timeout: 3 * 60 * 1000 }, async () => {
  const server = await startServer(ROOT);
  const url = `http://127.0.0.1:${server.address().port}/TapScore/`;
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ timezoneId: "Asia/Tokyo", viewport: { width: 375, height: 844 }, serviceWorkers: "block", colorScheme: "light" });
    const page = await context.newPage();
    await page.clock.install({ time: NOW });
    await page.goto(url);
    await page.waitForSelector("#main *");
    await page.locator('#main [data-act="demo"]').click();
    await page.waitForTimeout(200);
    const docs = await page.evaluate(() => Object.keys(games).map(id => resultDocHTML(id, games[id])));
    assert.ok(docs.length > 0);
    // アプリの画面の色（比べる元）
    const appColors = await page.evaluate(() => ({ paper: getComputedStyle(document.body).backgroundColor, ink: getComputedStyle(document.body).color }));
    const dir = mkdtempSync(join(tmpdir(), "tapscore-export-"));
    const file = join(dir, "game.html");
    writeFileSync(file, docs[0]);
    // 書き出したファイルを、通信をすべて止めて開く
    const offline = await browser.newContext({ colorScheme: "light", offline: true });
    const doc = await offline.newPage();
    const requests = [];
    doc.on("request", r => { if (!r.url().startsWith("file:")) requests.push(r.url()); });
    await doc.goto(pathToFileURL(file).href);
    const colors = await doc.evaluate(() => ({
      paper: getComputedStyle(document.body).backgroundColor,
      ink: getComputedStyle(document.body).color,
      token: getComputedStyle(document.documentElement).getPropertyValue("--paper").trim()
    }));
    assert.equal(colors.token, "#f6f5f0", "書き出したファイルに shared/tokens.v1.css の色の変数（--paper）が入っていない");
    assert.equal(colors.paper, appColors.paper, "書き出したファイルの地の色が、アプリの画面と違う");
    assert.equal(colors.ink, appColors.ink, "書き出したファイルの文字の色が、アプリの画面と違う");
    assert.equal(colors.paper, "rgb(246, 245, 240)");
    assert.deepEqual(requests, [], "書き出したファイルが外のファイルを読みに行った");
    await offline.close();
    await context.close();
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
});

// オフラインの控え（sw.js）：通信できないときは TapScore の控えの中だけから探す（§8）。
// 同じドメインのほかのアプリのキャッシュに同じ URL があっても、それを出さない。入口・app.css・app.js を控えに持つ
test("TapScore の sw.js は、通信できないとき自分の控えだけから出す", { timeout: 3 * 60 * 1000 }, async () => {
  const server = await startServer(ROOT);
  // service worker は安全な場所（localhost）でだけ動く。TapScore も localhost のときだけ登録する
  const origin = `http://localhost:${server.address().port}`;
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(origin + "/TapScore/");
    await page.waitForSelector("#main *");
    const ready = await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.ready;
      return { scope: reg.scope, script: (reg.active || reg.waiting || reg.installing).scriptURL };
    });
    assert.equal(ready.scope, origin + "/TapScore/");
    assert.equal(ready.script, origin + "/TapScore/sw.js");
    const cached = await page.evaluate(async () => {
      const keys = await caches.keys();
      const mine = keys.filter(k => k.startsWith("tapscore-"));
      const c = await caches.open(mine[0]);
      return { mine, urls: (await c.keys()).map(r => new URL(r.url).pathname) };
    });
    assert.equal(cached.mine.length, 1, "TapScore の控えが1つでない");
    for (const p of ["/TapScore/", "/TapScore/index.html", "/TapScore/app.css", "/TapScore/app.js"]) {
      assert.ok(cached.urls.includes(p), `控えに ${p} がない`);
    }
    // ほかのアプリのキャッシュに、TapScore の控えにない URL を入れておく
    await page.evaluate(async () => {
      const other = await caches.open("formnote-test");
      await other.put("/TapScore/not-in-tapscore.txt", new Response("from another app", { headers: { "content-type": "text/plain" } }));
    });
    // ページが service worker の管理下になるまで開き直す
    await page.reload();
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    await context.setOffline(true);
    const res = await page.evaluate(async () => {
      const r = await fetch("/TapScore/not-in-tapscore.txt");
      return { status: r.status, text: (await r.text()).slice(0, 200) };
    });
    assert.notEqual(res.text, "from another app", "通信できないときに、ほかのアプリのキャッシュから出した");
    assert.match(res.text, /<!DOCTYPE html>/i, "通信できないときの予備（TapScore の入口）が出ない");
    // 入口も控えから開ける
    await page.reload();
    await page.waitForSelector("#main *");
    await context.close();
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
});

// 打席の種類の見分け：失策で出塁した打席を「アウト」に、外野への単打（「〜前ヒット」）を出塁に数えない誤りを直した。
// 文ではなく記録のコード（hit・res）で見分けることを、今の版で確かめる
test("TapScore は、失策・野選・外野への単打の打席を、記録のコードで見分ける", { timeout: 2 * 60 * 1000 }, async () => {
  const server = await startServer(ROOT);
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.goto(`http://127.0.0.1:${server.address().port}/TapScore/`);
    await page.waitForSelector("#main *");
    const r = await page.evaluate(() => {
      const pa = (res, f, hit) => ({ text: resText(res, f), res, hit: !!hit });
      const e = pa("E", 6), fc = pa("FC", 6), single = pa("1B", 7, true), inf = pa("1B", 6, true), go = pa("GO", 6), bb = { text: ET.bb, res: "", hit: false }, kd = { text: ET.kdText, res: "", hit: false };
      return {
        texts: [e.text, single.text],
        kind: [paKindOf(e), paKindOf(fc), paKindOf(single), paKindOf(go), paKindOf(bb)],
        gameKind: [paKind(e), paKind(fc), paKind(kd), paKind(single)],
        reached: [reached(e), reached(fc), reached(single), reached(inf), reached(go), reached(bb)]
      };
    });
    // 失策の文に「失策」、外野への単打の文に「安打」の字がない（文で見分けると誤る）ことの確かめ
    assert.ok(!/失策/.test(r.texts[0]) && !/安打/.test(r.texts[1]), "前提：失策・外野への単打の文の形が変わった");
    assert.deepEqual(r.kind, ["ROE", "ROE", "H", "OUT", "BB"]);
    assert.deepEqual(r.gameKind, ["ROE", "ROE", "ROE", "H"]);
    assert.deepEqual(r.reached, [true, false, true, true, false, true], "出塁は安打・四死球・失策（野選は入れない）");
  } finally {
    await browser.close();
    server.close();
  }
});
