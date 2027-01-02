{
const $=(s,r)=>(r||document).querySelector(s);
/* ---------- 画面の文言（言語ごとの表。日本語はここ、ほかの言語は言語別のデータから読む） ---------- */
// 言語の一覧は langs.js（PC_LANGS）。読みこめないときは日本語だけで動く
const LANGS=Array.isArray(window.PC_LANGS)&&window.PC_LANGS.length?window.PC_LANGS:[{code:'ja'}];
const UI_LANG=(()=>{const l=String(document.documentElement.lang||'ja').toLowerCase().split('-')[0];return LANGS.some(x=>x.code===l)?l:'ja';})();
// この言語の一覧の行（なければ日本語の決まり）
const LANG_ENTRY=LANGS.find(x=>x.code===UI_LANG)||{code:'ja'};
// 保存キー：言語の一覧の storageKey から決める（日本語は今のまま pitchcount-v1。ほかの言語は pitchcount-<言語>-v1）。
// 接頭辞 pitchcount- で始まらない値は使わない（§6。ほかのアプリの保存を読み書きしない）
const KEY=(()=>{const k=LANG_ENTRY.storageKey;if(typeof k==='string'&&/^pitchcount-[a-z0-9-]+$/.test(k))return k;return UI_LANG==='ja'?'pitchcount-v1':'pitchcount-'+UI_LANG+'-v1';})();
// 共有の仕方：'line'＝LINEで送るボタン（日本語版）、ほかは端末の共有（使えない端末はコピー）
const SHARE_MODE=(LANG_ENTRY.share||(UI_LANG==='ja'?'line':'native'))==='line'?'line':'native';
const UI_STRINGS={
  ja:{
    'date.weekdays':'日,月,火,水,木,金,土',
    'date.md':'{m}/{d}({w})',
    'save.fail':'この画面では保存できません。閉じると記録が消えます',
    'player.deleted':'（削除した選手）',
    'limit.day':'今日',
    'limit.two':'連続2日',
    'limit.week':'7日間',
    'limit.three':'3連投',
    'ban.fourth':'前の3日間続けて投げているので、4連投になる{date}は投げられません',
    'ban.consec3':'前の2日間続けて投げているので、3日続けて投げることになる{date}は投げられません',
    'ban.third':'前の2日間で{n}球（80球超）投げているので、3日目の{date}は投げられません',
    'why.rest':'{n}球投げた（{d}）ので休養日が必要。{from}から投げられます',
    'why.nextFrom':'。次は{d}から',
    'why.reached':'{k}の上限{l}球に達しています',
    'why.nextFromMax':'。次は{d}から（{max}）',
    'why.limit':'上限に達しています',
    'rem.none':'制限なし',
    'rem.max':'最大{n}球',
    'rem.left':'あと{n}球',
    'tab.board':'登板可否',
    'tab.count':'数える',
    'tab.history':'履歴',
    'tab.settings':'設定',
    'nav.help':'使い方',
    'banner.noStore':'この画面では記録を保存できません。閉じると消えます。',
    'banner.littleAge':'リトルリーグの区分を、部門（メジャー・マイナー・インターメディエート）から、規定どおりのリトル年齢に変えました。今までと同じ上限になる区分に置きかえています（メジャー→11〜12歳、マイナー→9〜10歳、インターメディエート→13〜14歳）。投手ごとに区分を確かめてください。たとえばメジャーでもリトル年齢10歳なら1日75球、8歳以下なら50球です。',
    'banner.broken1':'保存していた記録を読めなかったため、新しく始めました。読めなかった記録は消さずに、この端末に別に残してあります。',
    'banner.broken2':'保存していた記録を読めませんでした。記録を消さないよう、この画面では保存しません。閉じると、ここで入力した内容は消えます。',
    'sample.bar':'見本のデータが入っています',
    'sample.del':'見本を消す',
    'setup.title':'はじめに：どの団体のルールで数えますか？',
    'setup.lead':'選ぶと、1日・1週間の上限が自動で入ります。あとから「設定」で変えられます。選んだあと、見本のデータで1分の体験ができます。',
    'rules.note':'団体の基本ルールで計算します。大会・地域・カテゴリーで違うことがあるので、大会要項を優先してください。',
    'day.prev':'前の日',
    'day.today':'今日',
    'day.backToday':'今日に戻る',
    'day.next':'次の日',
    'start.title':'はじめての方へ',
    'start.tourLead':'見本の投手3人で、数え方と画面の見方を1分で体験できます。見本はあとでまとめて消せます。',
    'start.tourBtn':'見本で体験する（1分）',
    'start.addTitle':'投手を登録しましょう',
    'start.addLead':'名前と背番号だけで始められます。',
    'state.blocked':'投げられない',
    'board.canThrow':'球まで投げられる',
    'board.dayUsed':'この日 {n}球',
    'board.dayNone':'この日の登板なし',
    'board.backToCount':'試合のカウントに戻る',
    'board.startCount':'試合で数える',
    'board.shareLine':'LINEで共有',
    'board.editPlayers':'投手を追加・編集する',
    'board.limitNote':'残りの球数は、大会ルールの上限までの数で、安全に投げられる量ではありません。練習で投げた球や、痛み・疲れは入っていません。痛みのある選手は投げさせないでください。',
    'player.class':'区分',
    'player.no':'背番号',
    'player.name':'名前',
    'player.add':'投手を追加',
    'player.edit':'編集',
    'player.editTitle':'投手を編集',
    'player.delete':'この投手を削除',
    'count.needPlayer':'先に投手を登録してください',
    'count.startTitle':'試合を始める',
    'field.date':'日付',
    'field.opp':'相手・メモ',
    'count.oppPlaceholder':'例：〇〇少年野球',
    'count.starter':'先発投手',
    'count.startBtn':'カウントを始める',
    'count.notCounted':'けん制や野手への送球は数えません。',
    'count.balkYes':'ボークでも投げた球は数えます（全軟連の運用）。',
    'count.balkCheck':'ボークの球を数えるかは、大会要項で確かめてください。',
    'game.vs':'vs {opp}',
    'count.finish':'試合終了',
    'count.pitchersAria':'投手',
    'count.pickPitcher':'投げている投手を選んでください',
    'count.restDay':'休養日の投手です（{from}から投げられます）',
    'count.over':'{k}の上限{l}球に達し、{over}球超えています',
    'count.reached':'{k}の上限{l}球に達しました',
    'count.finishRule':'。規定では、その打者との対戦が終わるまで続投が認められています',
    'count.bindNote':'（{k}の上限{l}球）',
    'count.tapAria':'1球数える',
    'count.tapHint':'タップで ＋1球',
    'count.undo':'1球取り消す',
    'count.adjust':'球数を修正',
    'count.dayTotal':'この日の合計 {n}球（ほかの試合を含む）',
    'count.thisGame':'この試合',
    'unit.pitches':'{n}球',
    'chip.blocked':'不可',
    'chip.left':'あと{n}',
    'toast.warn':'上限の8割です：{rem}',
    'toast.over':'上限に達しました',
    'toast.undo':'1球取り消しました（{who} {n}球）',
    'history.add':'登板を手で追加',
    'history.lead':'練習試合や数え忘れた登板もここで入れると、7日間の合計に入ります。',
    'history.empty':'まだ登板の記録はありません',
    'settings.rules':'球数ルール',
    'rules.sourcesTitle':'ルールの出典（{checked}に確認）',
    'custom.blank':'空欄は「制限なし」です。',
    'custom.day':'1日',
    'custom.two':'連続2日',
    'custom.week':'1週間',
    'common.save':'保存',
    'settings.data':'データ',
    'settings.dataLeadHtml':'記録はこのスマホのブラウザに保存します。LINEで共有したとき、AI相談の文をAIアプリに渡したとき、控えファイルを送ったときは、自分が選んだ相手に内容が渡ります。機種変更やもしもの時のために、控えをとっておけます。<a href="help.html#data" target="_blank" rel="noopener" style="color:var(--accent)">データの扱いをくわしく</a>',
    'data.export':'控えを作る',
    'data.import':'控えで置き換える',
    'data.wipe':'すべての記録を消す',
    'lang.title':'言語',
    'lang.note':'記録は言語ごとに別に保存します。ほかの言語の画面では、この記録は出ません。',
    'settings.help':'使い方',
    'settings.helpPage':'使い方ページ',
    'settings.tour':'チュートリアル',
    'sample.delData':'見本のデータを消す',
    'cq.plan.label':'予定の試合の起用を組みたい',
    'cq.plan.q':'下の「予定」の試合を、全員が球数ルールの範囲に収まるように戦うには、どの投手を、どの試合に、何球くらいをめやすに投げさせればよいですか？起用案を2つ示してください。',
    'cq.ace.label':'大事な試合に投手を残したい',
    'cq.ace.q':'いちばん大事な試合（予定のメモと「条件」を見てください）で、中心の投手が十分な球数を投げられる状態に残しつつ、それまでの試合をどう回すか、起用案を示してください。',
    'cq.share.label':'登板機会をかたよらせたくない',
    'cq.share.q':'登板がかたよらないように、予定の試合で投手を回す案を示してください。直近の登板が少ない投手にも、無理のない範囲で機会をつくってください。',
    'cq.free.label':'自分で書く',
    'cq.how1':'1. 起用案（試合ごとに、先発と継投の順番、各投手の球数のめやす）',
    'cq.how2':'2. ルールの確認表（投手ごと・日ごとの予定球数と、1日・連続2日・1週間の上限までの残り）',
    'cq.how3':'3. 予定がくずれたとき（先発が早く崩れた、試合が長引いた）の代わりの手',
    'cq.how4':'4. 気をつけること（1つ）',
    'cq.rule.org':'- 団体：{name}',
    'cq.rule.custom':'- 上限：1日{day}、連続2日{two}、1週間{week}',
    'cq.none':'なし',
    'cq.rule.window':'- 1日はその日の合計（1日2試合なら2試合の合計）。連続2日は前日とその日の合計。1週間は、アプリの計算ではその日を含む直近7日間の合計。大会の数え方が違う場合は、大会要項を優先する。',
    'cq.rule.finish':'- 試合中に上限に達したら、その打者の打撃が終わるまでは投げられる。',
    'cq.anon':'投手{x}',
    'cq.defaultQ':'下の予定と記録から、投手の起用について気づくことを教えてください。',
    'cq.memoSep':'・',
    'cq.intro':'あなたは少年野球・高校野球のチームの監督・コーチの、投手起用の参謀です。下の「記録」は、球数カウントアプリ PitchCount が記録した登板と、団体の球数ルールから計算したものです。',
    'cq.h.rules':'# 守ってほしいこと',
    'cq.r1':'- 球数の上限と休養日は、下の「ルール」と「投手ごとの状況」の数字を使ってください。予定日に投げられる最大球数はアプリが計算済みです。案の中で前の試合に投げさせた分を差し引くときだけ、ルールに従って計算し、確認表に式を残してください。',
    'cq.r2':'- 上限ぎりぎりまで投げさせる案ではなく、余裕を残した案にしてください（上限の8割をめやすに）。',
    'cq.r3':'- 肩・ひじの痛みや疲れの判断はしないでください。体調に不安がある選手は、監督・コーチが起用から外す前提です。',
    'cq.r4':'- 「今回は起用しない」投手は、案に入れないでください。',
    'cq.r5':'- 記録にないこと（投手の実力・相手の強さ・天気など）は推測しないでください。必要なら、何がわかれば案が変わるかを書いてください。',
    'cq.r6':'- 選手は成長期の子ども・生徒です。日本語で、全体で500〜700字に。',
    'cq.h.ask':'# 相談したいこと',
    'cq.feel':'（監督・コーチからの条件・悩み）「{feel}」',
    'cq.h.how':'# 答え方',
    'cq.h.record':'# 記録',
    'cq.h.rule':'## ルール',
    'cq.h.plan':'## 予定（今日は{today}）',
    'cq.game':'- {d}：{n}試合',
    'cq.paren':'（{x}）',
    'cq.sameDay':'。同じ日の試合の球数は合計して1日の上限に数える',
    'cq.noPlan':'- 予定の入力なし',
    'cq.h.status':'## 投手ごとの状況（アプリで計算）',
    'cq.statusNote':'「予定日に投げられる最大球数」は、それまでに投げなかった場合の、その日の試合を合計した最大の球数です。',
    'cq.hidden':'選手の名前は伏せています。',
    'cq.excluded':'：今回は起用しない',
    'cq.listSep':'、',
    'cq.recent':'：直近の登板 {rec}',
    'cq.total':'（計{n}球）',
    'cq.maxLine':'  予定日に投げられる最大球数：{list}',
    'cq.blocked':'投げられない（{why}）',
    'cq.limitWord':'上限',
    'cq.threeDay':'（3連投の日）',
    'cq.title':'AIに起用を相談',
    'cq.freeLabel':'相談したいこと',
    'cq.freePlaceholder':'例：土曜に2試合あるとき、誰を2試合目に残せばいい？',
    'cq.schedLabel':'予定の試合',
    'cq.dayAria':'試合の日',
    'cq.countAria':'試合数',
    'cq.games':'{n}試合',
    'cq.memoPlaceholder':'メモ（例：準決勝）',
    'cq.memoAria':'メモ',
    'cq.delAria':'この予定を消す',
    'cq.addDay':'＋ 試合の日を追加',
    'cq.exLabel':'今回は投げさせない投手（タップで外す）',
    'cq.feelAria':'条件・悩み',
    'cq.feelPlaceholder':'条件・悩み（例：日曜の決勝は田中を先発にしたい）',
    'cq.hide':'選手の名前を伏せる（「投手A」などとして渡す）',
    'cq.textAria':'AIへの質問文',
    'cq.send':'質問文をコピーして、AIアプリに送る',
    'cq.noteHtml':'質問と、投手ごとの直近の登板・予定日に投げられる最大球数・団体のルールをまとめた相談用の文章を作ります。上限や休養日はこのアプリが計算した数字を渡します。AIの案は、起用する前にこの画面で確かめてください。<b>肩やひじに痛み・違和感がある選手は、AIに相談せず、投げさせないでください。</b>',
    'cq.needFree':'相談したいことを書いてください',
    'cq.needGames':'予定の試合を入れてください',
    'cq.msg.sharedCopied':'質問文はコピー済みです。AIアプリに文章が入っていないときは、貼り付けてください。',
    'cq.msg.copied':'質問文をコピーしました。',
    'cq.msg.copiedPaste':'質問文をコピーしました。AIアプリに貼り付けてください。',
    'cq.msg.holdCopy':'質問文を長押しでコピーして、AIアプリに貼り付けてください。',
    'cq.msg.copiedApps':'質問文をコピーしました。AIアプリ（ChatGPT・Claudeなど）に貼り付けてください。',
    'cq.msg.selectCopy':'質問文を選んでコピーし、AIアプリに貼り付けてください。',
    'sample.p1':'見本 大西',
    'sample.p2':'見本 森田',
    'sample.p3':'見本 川村',
    'sample.game':'見本の試合',
    'sample.deleted':'見本を消しました',
    'tour.1.t':'登板可否ボード',
    'tour.1.b':'投手ごとに、この日あと何球投げられるかが大きく出ます。下のメーターは、1日・1週間などの上限に対して、今どこまで投げたかです。',
    'tour.2.t':'投げられない投手',
    'tour.2.b':'上限に達した投手や休養日の投手は赤くなり、理由と「次は何日から」が出ます。',
    'tour.3.t':'先の日も確かめられる',
    'tour.3.b':'◀ ▶ で日付を送ると、明日や週末に誰が何球投げられるかがわかります。',
    'tour.4.t':'1球ずつタップ',
    'tour.4.b':'試合中は、投げるたびにこのボタンをタップします。何回か押してみてください。上限の8割で黄色、上限で赤になり、振動でも知らせます。',
    'tour.5.t':'まちがえたとき',
    'tour.5.b':'押しすぎたら「1球取り消す」。まとめて直すときは「球数を修正」。',
    'tour.6.t':'投手交代',
    'tour.6.b':'次の投手の名前をタップするだけです。投手ごとの球数は別々に数えます。',
    'tour.7.t':'今日と1週間の残り',
    'tour.7.b':'この投手が今日・1週間であと何球投げられるかを、メーターで確かめられます。',
    'tour.8.t':'試合終了',
    'tour.8.b':'試合が終わったら押します。投手ごとの球数と次に投げられる日をまとめた文章ができ、LINEで送れます。',
    'tour.9.t':'AIに起用を相談',
    'tour.9.b':'週末の連戦の前に。予定の試合と投げられる球数をまとめた相談文を作り、ChatGPTなどのAIに渡せます。',
    'tour.10.t':'体験はここまでです',
    'tour.10.b':'見本のデータを消して、自分のチームの投手を登録しましょう。使い方は、画面上の「使い方」からいつでも見られます。',
    'tour.needRule':'先に団体のルールを選んでください',
    'tour.keep':'見本を残して見る',
    'tour.clearStart':'見本を消して始める',
    'common.cancel':'やめる',
    'tour.back':'戻る',
    'tour.end':'おわり',
    'tour.next':'次へ',
    'share.title':'共有する',
    'share.line':'LINEで送る',
    'share.native':'ほかのアプリで送る',
    'share.copy':'コピー',
    'common.close':'閉じる',
    'share.boardHead':'【登板可否】{d}',
    'share.item':'{who}：{state}',
    'share.from':'（{d}から）',
    'share.boardFoot':'（{rule}のルール · PitchCountで記録 · DugoutTools）',
    'share.footCustom':'（自分で決めた上限 · PitchCountで記録 · DugoutTools）',
    'share.footNone':'（PitchCountで記録 · DugoutTools）',
    'share.gameHead':'【球数】{d}',
    'share.next':'（次は{d}から{max}）',
    'share.nextNone':'（次は{d}から）',
    'toast.ruleSet':'{name}のルールにしました',
    'toast.pickBlocked':'{who}はこの日は投げられません：{why}',
    'toast.cur':'{who}：この日{n}球・{state}',
    'confirm.curBlocked':'{who}は投げられない状態です（{why}）。記録を直すときなどに限って、投手にしますか？',
    'confirm.curYes':'投手にする',
    'confirm.sampleDel':'見本の投手と記録を消しますか？自分で入れた記録は消えません。',
    'adj.title':'{who}の球数を直す',
    'adj.field':'この試合の球数',
    'adj.ok':'直す',
    'toast.adjusted':'球数を{n}球にしました',
    'confirm.finish':'試合終了にしますか？（記録は履歴に残ります）',
    'toast.copied':'コピーしました',
    'toast.selected':'文字を選びました。長押しでコピーしてください',
    'toast.needName':'名前を入れてください',
    'confirm.delPlayer':'{who}を削除しますか？登板の記録も消えます。',
    'common.delete':'削除する',
    'outing.addTitle':'登板を追加',
    'field.pitches':'球数',
    'field.pitcher':'投手',
    'common.add':'追加',
    'toast.needDateN':'日付と球数を入れてください',
    'toast.added':'追加しました',
    'outing.delete':'この登板を削除',
    'confirm.delOuting':'この登板を削除しますか？',
    'export.title':'PitchCountの控え',
    'export.sent':'控えのファイルを送りました。ドライブやLINEのKeepなどに保存しておいてください',
    'export.failed':'送れませんでした。もう一度お試しください',
    'export.sheetTitle':'控え',
    'export.saved':'ファイルを保存しました。保存されないときは、下の文字をコピーしてメモなどに残してください。',
    'export.copyText':'下の文字をコピーして、メモなどに残してください。',
    'confirm.wipe':'すべての投手と記録を消しますか？元に戻せません。',
    'confirm.wipeYes':'すべて消す',
    'toast.playerAdded':'{name}を追加しました',
    'confirm.startBlocked':'{who}は{d}に投げられない状態です（{why}）。このまま先発にしますか？',
    'confirm.startYes':'先発にする',
    'toast.customSaved':'上限を保存しました',
    'toast.futureDay':'今日より後の日を選んでください',
    'import.notBackup':'PitchCountの控えではないようです',
    'import.confirm':'控え（投手{p}人・登板{o}件）に置き換えますか？',
    'import.skip':'（読めない記録{n}件は入れません）',
    'import.yes':'置き換える',
    'import.keepFail':'いまの記録を残せなかったので、控えからは戻していません。端末の空き容量を確かめてください',
    'import.ruleReset':'控えから戻しました。控えのルールはこの画面では使えないため、ルールを未選択にしました。ルールと投手の区分を選び直してください',
    'import.done':'控えから戻しました',
    'cls.sep':'・',
    'sep.space':'　'
  }
};
{const e=LANGS.find(x=>x.code===UI_LANG);if(UI_LANG!=='ja')UI_STRINGS[UI_LANG]=(e&&e.ui&&window[e.ui])||{};}
// 表にない key を使ったら記録する（テストで空であることを確かめる）。表示は日本語に倒す
window.PC_UI_MISSING_STRINGS=[];
window.PC_UI_STRINGS=UI_STRINGS;
function t(key,vars){
  let text=(UI_STRINGS[UI_LANG]||UI_STRINGS.ja)[key];
  if(typeof text!=='string'){
    if(window.PC_UI_MISSING_STRINGS.indexOf(key)<0)window.PC_UI_MISSING_STRINGS.push(key);
    text=UI_STRINGS.ja[key];if(typeof text!=='string')return key;}
  // {name} を1回だけ置きかえる（入れた値の中の { } はそのまま残す）
  return vars?text.replace(/\{(\w+)\}/g,(m,k)=>Object.prototype.hasOwnProperty.call(vars,k)?String(vars[k]):m):text;
}

const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const DT=window.DTDateTime;
const ymd=d=>{const value=DT&&DT.toLocalDateString&&DT.toLocalDateString(d);return value||d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());};
const localDate=s=>{const shared=DT&&DT.parseLocalDate&&DT.parseLocalDate(s);if(shared)return shared;const d=new Date(s+'T00:00:00');return !isNaN(d)&&ymd(d)===s?d:null;};
const today=()=>DT&&DT.todayLocal&&DT.todayLocal()||ymd(new Date());
const addDays=(s,n)=>DT&&DT.addDays&&DT.addDays(s,n)||(()=>{const d=localDate(s);if(!d)return '';d.setDate(d.getDate()+n);return ymd(d);})();
const md=s=>{const d=localDate(s);return d?t('date.md',{m:d.getMonth()+1,d:d.getDate(),w:t('date.weekdays').split(',')[d.getDay()]}):'';};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);

/* ---------- 団体ごとの球数ルール：上限の計算（言語に共通。表示の文は下の RULE_TEXT） ---------- */
// classes は区分のコード（保存データの p.cls）。区分の名前は RULE_TEXT の classes から取る
// 休養日の日数：1日に投げた球数から。a 球以上で1日、b 球以上で2日、c 球以上で3日、d 球以上で4日
const RESTBY=(a,b,c,d)=>n=>n>=d?4:n>=c?3:n>=b?2:n>=a?1:0;
const LLREST=RESTBY(21,36,51,66);     // リトルリーグ（14歳以下）・Pitch Smart（14歳以下）
const REST16=RESTBY(31,46,61,76);     // Little League・Pitch Smart の15〜16歳
const REST18=RESTBY(31,46,61,81);     // Pitch Smart の17〜18歳
// 年齢の区分（英語版の Little League・Pitch Smart）。1日の上限は区分で決まる。知らない区分は先頭の区分として扱う
const AGE_DAY={u8:50,u10:75,u12:85,u14:95,u16:95,u18:105};
// 日本語版のリトルリーグ：リトル年齢で上限（世界リトルリーグの規定を日本リトルリーグ野球協会も使う）。
// 並びは、前の部門（メジャー・マイナー・インターメディエート）と同じく、よく使う区分を先にする（知らない区分と新しい投手は先頭の11〜12歳）
const LLJP_CLS=['u12','u10','u8','u14'];
// 前の部門のコードを、同じ上限になるリトル年齢の区分に読みかえる（メジャー85球→11〜12歳、マイナー75球→9〜10歳、インターメディエート95球→13〜14歳）
const LITTLE_OLD={major:'u12',minor:'u10',inter:'u14'};
const ageCls=(p,classes)=>classes.indexOf(p.cls)>=0?p.cls:classes[0];
const LLUS_CLS=['u8','u10','u12','u14','u16'],PS_CLS=['u8','u10','u12','u14','u16','u18'];
const RULES={
  gakudo:{finish:true,balk:true,classes:['','low'],lim:p=>p.cls==='low'?{day:60,week:180}:{day:70,week:210}},
  chu:{finish:true,balk:true,lim:()=>({day:100,week:350})},
  koko:{finish:true,lim:()=>({week:500})},
  boys:{lim:()=>({day:80,two:120,boys:true})},
  // リトルリーグ（日本）：リトル年齢で上限。休養日は14歳以下の数え方。3日続けて投げない
  little:{finish:true,classes:LLJP_CLS,lim:p=>({day:AGE_DAY[ageCls(p,LLJP_CLS)],rest:LLREST,no3:true})},
  // 英語版：Little League Baseball Regulation VI（リーグ年齢で上限。15〜16歳は休養日の数え方が違う。3日続けて投げない）
  llus:{finish:true,classes:LLUS_CLS,lim:p=>{const c=ageCls(p,LLUS_CLS);return {day:AGE_DAY[c],rest:c==='u16'?REST16:LLREST,no3:true};}},
  // 英語版：Pitch Smart（MLB・USA Baseball の目安。17〜18歳まで。3日続けて投げない）
  pitchsmart:{classes:PS_CLS,lim:p=>{const c=ageCls(p,PS_CLS);return {day:AGE_DAY[c],rest:c==='u18'?REST18:c==='u16'?REST16:LLREST,no3:true};}},
  custom:{lim:()=>({day:+D.custom.day||0,two:+D.custom.two||0,week:+D.custom.week||0})}
};
/* ---------- ルールの表示の文（言語ごとの表。数字は出典で確かめ、出典と確認日を設定の画面に出す） ---------- */
// order：その言語で出すルールの id と順番（英語版・スペイン語版は各言語圏のルールだけを出す。I18N.md「決定済み」の1）
// rules：名前（name）・短い名前（short。見出しと共有の文）・説明（desc）・区分名（classes）・AI相談に渡す上限の行（lines）
// sources：出典の一覧（HTML）。checked：確認日
const RULE_TEXT={
  ja:{
    checked:'2027年1月2日',
    order:['gakudo','chu','koko','boys','little','custom'],
    rules:{
      gakudo:{name:'学童（全日本軟式野球連盟）',short:'学童',desc:'1日70球・1週間210球（4年生以下は60球・180球）',
        classes:{'':'5・6年生',low:'4年生以下'},
        lines:['- 上限：1日70球・1週間210球。4年生以下は1日60球・1週間180球']},
      chu:{name:'中学軟式（全日本軟式野球連盟 少年部）',short:'中学軟式',desc:'1日100球・1週間350球',
        lines:['- 上限：1日100球・1週間350球']},
      koko:{name:'高校（日本高等学校野球連盟）',short:'高校',desc:'1週間500球（対象は公式大会。アプリは直近7日間で計算）',
        lines:['- 上限：1週間500球（対象は公式大会。アプリは直近7日間で計算）']},
      boys:{name:'ボーイズリーグ 中学生の部（日本少年野球連盟）',short:'ボーイズ中学生',desc:'1日80球・連続2日で120球。連続2日で80球を超えたら3日目は投げられない。3連投は1日40球まで、4連投は禁止。小学生の部は「自分で決める」で',
        lines:['- 上限：1日80球、連続する2日間で120球','- 連続する2日間で80球を超えたら、3日目は投げられない。3日続けて投げる日は、その日40球まで。4日続けて投げることはできない',
          '- 打席の途中で上限に達したら、その打者の打席が終わるまで投げられ、超えた分は数えない。アプリは投げた球をすべて数えるので、残りが少なめに出る',
          '- ボークの球は数えない。同じ日に2試合で投げたら、連続2日投げたとみなす（アプリは1日として計算する）。練習試合も対象',
          '- 連続する2日間で80球を超えた投手と、3日続けて投げた投手は、登板した最後の日と翌日は、キャッチャーとしても出場できない（アプリではキャッチャーは数えない）',
          '- 小学生の部は、1日70球・連続2日で105球、3日続けては投げられない。「自分で決める」で1日70球・連続2日105球を入れる（3日続けて投げることは、アプリでは止めない）',
          '- キッズの部（4年生以下）は、1日50球まで、2日続けて投げることはできない。「自分で決める」で1日50球を入れる（2日続けて投げることは、アプリでは止めない）']},
      little:{name:'リトルリーグ',short:'リトルリーグ',desc:'リトル年齢で1日50〜95球（11〜12歳は85球）と休養日。3日続けては投げられない。投げるのは1日1試合まで',
        classes:{u12:'リトル年齢11〜12歳',u10:'リトル年齢9〜10歳',u8:'リトル年齢8歳以下',u14:'リトル年齢13〜14歳'},
        lines:['- 1日の上限（リトル年齢）：8歳以下50球、9〜10歳75球、11〜12歳85球、13〜14歳95球','- 休養日：1日に21〜35球で1日、36〜50球で2日、51〜65球で3日、66球以上で4日（20球以下は休養日なし）。たとえば土曜に40球なら、日・月が休みで火曜から投げられる','- 3日続けて投げることはできない（20球以下の日も数える）',
          '- 打席の途中で上限に達したら、その打者が塁に出るかアウトになるまでは投げられる。休養日は、その打者への1球目の時点の球数で決まる。アプリは投げた球の合計で決めるので、境目をまたいだ日は休養日が1日多く出ることがある',
          '- 投げられるのは1日1試合まで（メジャー・マイナー・インターメディエート）。41球以上投げると、その日はキャッチャーができない。ただし、打者の途中で40球に達し、その打者を終わらせて次の打者へ投げる前にマウンドを離れた場合は、合計が41球以上でもキャッチャーができる。キャッチャーを4イニング以上した日は投げられない（アプリではキャッチャーは数えない）']},
      custom:{name:'自分で決める',short:'自分で決める',desc:'1日・連続2日・1週間の上限を入力（大会ルールやチームの約束）'}
    },
    sources:[
      '学童・中学軟式：全日本軟式野球連盟「2026年 競技者必携改訂について（訂正版）」（2026年2月6日）。学童部は1週間210球以内（4年生以下180球）が新設、少年部は1週間350球以内を追加（少年部の1週間は、試合で実際に投げた球の合計）。タイムが宣告されたあとに投げた球も数える。 <a href="https://jsbb.or.jp/docs/6db2086a4c72666b829666071660a780284aa5ed.pdf">PDF</a>（2027年1月2日に確認）',
      '高校：日本高野連は「1週間500球」を2025年度から正式な高校野球特別規則にしました。規定では、登板中に500球に達したら、その打者との対戦が終わるまで投げられ、降板した投手は再登板できません。アプリは500球に達した投手を「投げられない」と表示し、選ぶときに確認を出しますが、再登板を止めはしません。対象は公式大会で、1週間は大会の日程で数えます（アプリは直近7日間の参考値）。 日本高等学校野球連盟「高校野球特別規則」28（2025年）。 <a href="https://www.jhbf.or.jp/memberschool/umpire/specialrule_2025_1.pdf">PDF</a>（2026年11月26日に確認）',
      'ボーイズ：日本少年野球連盟のガイドライン（2022年、中学生の部）。1日80球、連続する2日間で120球以内。連続2日間で80球を超えたら3日目は投球禁止、3連投は1日40球以内、4連投は禁止。連続2日間で80球を超えた投手と3連投した投手は、登板最終日と翌日は捕手としても出場できない（大会規定で「翌日」だけのこともあるので、大会要項を優先する）。小学生の部は「小学生投手の投球制限統一ガイドライン」で1日70球・連続2日105球・3連投禁止。キッズの部（4年生以下）は1日50球・連投禁止（日本少年野球連盟「小学生投手の投球制限ガイドライン 2022年版」の補足・キッズの部）。打席の途中で上限に達したらその打席の終わりまで投げられ超過分は数えない、ボークは数えない、ダブルヘッダーで2試合投げたら連続2日とみなす（日本少年野球連盟「中学生投手の投球制限ガイドライン 2022年版」「小学生投手の投球制限ガイドライン 2022年版」、中日本ブロックの大会資料、愛知県東支部予選の大会規定。2027年1月2日に確認）。 <a href="https://boysleague-jp.org/wp-content/uploads/2023/03/tamakazugaido_4.pdf">ガイドライン</a>・<a href="https://boys-nakanihon.com/data/upload/ubMGPnxs.pdf">大会資料</a>',
      'リトルリーグ：日本リトルリーグ野球協会は、世界リトルリーグの公認規定・競技規則を使っています（協会「リトルリーグ内規（2024年）」）。1日の上限はリトル年齢で決まり、8歳以下50球・9〜10歳75球・11〜12歳85球・13〜14歳95球。休養日は21〜35球で1日、36〜50球で2日、51〜65球で3日、66球以上で4日。どんな場合も3日続けて投げることはできません。打席の途中で上限に達したらその打者が終わるまで投げられ、休養日はその打者への1球目の時点の球数で決まる。投げるのは1日1試合まで。41球以上投げた日はキャッチャー不可（打者の途中で40球に達し、その打者で降りた場合を除く）、キャッチャーを4イニング以上した日は投手不可（世界リトルリーグ Regulation VI、リトルリーグ信越連盟「2024年度 大会規則」。2027年1月2日に確認）。 <a href="https://www.littleleague.org/playing-rules/pitch-count/">Regulation VI</a>',
      '「1週間」は、どの団体もアプリでは、その日を含む直近7日間で計算しています。大会によって数え方や上限が違うことがあるので、大会要項を確かめてください。'
    ]
  }
};
{const e=LANGS.find(x=>x.code===UI_LANG);if(UI_LANG!=='ja')RULE_TEXT[UI_LANG]=(e&&e.rules&&window[e.rules])||null;}
// その言語の表がない・ルールの文が欠けているときは記録する（テストで空であることを確かめる）。表示は日本語に倒す
window.PC_RULE_MISSING_TEXT=[];
window.PC_RULE_TEXT=RULE_TEXT;window.PC_RULES=RULES;
const missRule=k=>{if(window.PC_RULE_MISSING_TEXT.indexOf(k)<0)window.PC_RULE_MISSING_TEXT.push(k);};
const isObj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
// 空白だけの文も欠けとして扱う
const okText=x=>typeof x==='string'&&x.trim()!=='';
const okList=x=>Array.isArray(x)&&x.length>0&&x.every(okText);
// その言語の表を項目ごとに確かめる。表が丸ごとない（オブジェクトでない）ときと、項目が欠けている・空のときは、
// 記録して日本語の項目に倒す（「（undefinedに確認）」や空の出典一覧、出すルール0件にしない）
const RT=(()=>{const J=RULE_TEXT.ja,raw=RULE_TEXT[UI_LANG],whole=isObj(raw);if(!whole)missRule(UI_LANG);const x=whole?raw:{};
  const pick=(f,ok)=>{if(ok(x[f]))return x[f];if(whole)missRule(UI_LANG+':'+f);return J[f];};
  return {checked:pick('checked',okText),sources:pick('sources',okList),order:pick('order',okList),rules:pick('rules',isObj)};})();
// この言語で出すルールの id（計算のないものは出さない。同じ id を2回書いても1回だけ出す）
// RULES に自分で持っている id だけを「計算がある」とする（constructor・toString などの継承した値を拾わない）。
// 計算のない id は記録して落とす
const hasRule=id=>Object.prototype.hasOwnProperty.call(RULES,id);
const uniqIds=(o,lang)=>o.filter((id,i)=>{if(!hasRule(id)){if(lang)missRule(lang+':order:'+id);return false;}return o.indexOf(id)===i;});
// 計算のあるルールが1つもない order は、記録して日本語の順番に倒す
const RULE_IDS=uniqIds(RT.order,UI_LANG).length?uniqIds(RT.order):(missRule(UI_LANG+':order'),uniqIds(RULE_TEXT.ja.order));
// ルールごとの文も項目ごとに確かめ、欠けた項目は記録して日本語に倒す（日本語にもないルールは id を名前にする）
const RT_CACHE={};
function rText(id){if(RT_CACHE[id])return RT_CACHE[id];
  const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);const J=own(RULE_TEXT.ja.rules,id)?RULE_TEXT.ja.rules[id]:{},has=own(RT.rules,id)&&isObj(RT.rules[id]),x=has?RT.rules[id]:{};if(!has)missRule(UI_LANG+':'+id);
  const pick=(f,ok,fb)=>{if(ok(x[f]))return x[f];if(has)missRule(UI_LANG+':'+id+':'+f);return ok(J[f])?J[f]:fb;};
  const out={name:pick('name',okText,id),short:pick('short',okText,id),desc:pick('desc',okText,''),classes:isObj(x.classes)?x.classes:null};
  // 「自分で決める」の上限の行は入力から作るので、lines は要らない
  out.lines=id==='custom'?[]:pick('lines',okList,[]);
  return RT_CACHE[id]=out;}
// 区分のコードから区分名（空の名前も欠けとして扱う）
function clsText(id,code){const c=rText(id).classes;if(c&&okText(c[code]))return c[code];missRule(UI_LANG+':'+id+':'+code);const j=RULE_TEXT.ja.rules[id];return j&&j.classes&&okText(j.classes[code])?j.classes[code]:code;}

let D={v:1,rule:'',custom:{day:'',two:'',week:''},players:[],outings:[],live:null};
let noStore=false,broken=0,clsMoved=false;   // broken：1＝読めない保存データを別のキーに残した／2＝残せなかったので、上書きしないよう保存を止めている
// clsMoved：リトルリーグの区分を部門からリトル年齢に読みかえた。起動時の読み込みと、控えで実際に置き換えたときだけ立てる（cleanData は立てない）
// 保存データ・控えファイルの中身を確かめて、使える形だけを取り出す（壊れた行は捨てる）
// 投手の区分：リトルリーグの前の部門のコードは、リトル年齢の区分に読みかえる（読みかえたら知らせる）
function clsNow(c){if(typeof c!=='string')return '';return Object.prototype.hasOwnProperty.call(LITTLE_OLD,c)?LITTLE_OLD[c]:c;}
// 元のデータに、読みかえる前の部門のコードを持つ投手がいるか（読みかえの知らせを出すかどうか）
const hasOldCls=d=>!!d&&Array.isArray(d.players)&&d.players.some(p=>p&&typeof p.cls==='string'&&Object.prototype.hasOwnProperty.call(LITTLE_OLD,p.cls));
function cleanData(d){
  if(!d||typeof d!=='object'||!Array.isArray(d.players))return null;
  const okId=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,40}$/.test(x),seen=new Set();
  const realDay=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&!!localDate(x);
  const players=d.players.filter(p=>p&&okId(p.id)&&!seen.has(p.id)&&seen.add(p.id)&&typeof p.name==='string'&&p.name.trim())
    .map(p=>({id:p.id.slice(0,40),name:p.name.trim().slice(0,16),no:String(p.no==null?'':p.no).slice(0,4),cls:clsNow(p.cls),...(p.sample?{sample:true}:{})}));
  const ids=new Set(players.map(p=>p.id));
  const outings=(Array.isArray(d.outings)?d.outings:[]).filter(o=>o&&ids.has(o.pid)&&realDay(o.date)&&Number.isInteger(o.n)&&o.n>0&&o.n<=300)
    .map(o=>{const x={id:okId(o.id)?o.id:uid(),pid:o.pid,date:o.date,n:o.n,opp:String(o.opp||'').slice(0,20)};if(okId(o.sid))x.sid=o.sid;if(o.sample)x.sample=true;return x;});
  const num=v=>{const n=parseInt(v,10);return n>0?String(Math.min(999,n)):'';},c=d.custom||{};
  const L=d.live,live=L&&okId(L.id)&&realDay(L.date)?{id:L.id,date:L.date,opp:String(L.opp||'').slice(0,20),cur:ids.has(L.cur)?L.cur:null,hist:(Array.isArray(L.hist)?L.hist:[]).filter(x=>ids.has(x)),...(L.sample?{sample:true}:{})}:null;
  const out={v:1,rule:RULE_IDS.indexOf(d.rule)>=0?d.rule:'',custom:{day:num(c.day),two:num(c.two),week:num(c.week)},players,outings,live};
  if(d.cq&&Array.isArray(d.cq.games))out.cq={q:String(d.cq.q||'plan'),games:d.cq.games.filter(g=>g&&realDay(g.d)).map(g=>({d:g.d,n:[1,2,3].indexOf(+g.n)>=0?+g.n:1,m:String(g.m||'').slice(0,12)})),
    feel:String(d.cq.feel||'').slice(0,80),free:String(d.cq.free||'').slice(0,300),hide:d.cq.hide!==false,ex:(Array.isArray(d.cq.ex)?d.cq.ex:[]).filter(x=>ids.has(x))};
  return out;
}
/* ---------- 保存の読み書き：shared/storage.v1.js（DTStorage）を使う。読みこめないときは今までどおり localStorage を直接使う ---------- */
const store=window.DTStorage&&typeof window.DTStorage.scope==='function'?window.DTStorage.scope('pitchcount-'):null;
// 読む：{ok:true,value} か {ok:false,reason:'missing'|'broken'|'unavailable',raw}（DTStorage と同じ形）
function readData(key,validate){
  if(store)return store.read(key,{validate});
  let raw=null;try{raw=localStorage.getItem(key);}catch(e){return {ok:false,reason:'unavailable',raw:null};}
  if(raw===null)return {ok:false,reason:'missing',raw:null};
  try{const value=JSON.parse(raw);return validate&&!validate(value)?{ok:false,reason:'broken',raw}:{ok:true,value};}catch(e){return {ok:false,reason:'broken',raw};}
}
// 書く：JSON にして保存し、読み直して同じなら true
function writeData(key,value){
  if(store)return store.write(key,value);
  try{const text=JSON.stringify(value);localStorage.setItem(key,text);return localStorage.getItem(key)===text;}catch(e){return false;}
}
// 読めなかった保存データは、元の文字のまま残す（JSON に包まない。TapScore の BRK と同じ）
function writeRaw(key,raw){try{localStorage.setItem(key,raw);return localStorage.getItem(key)===raw;}catch(e){return false;}}
// 保存データが読めないとき（壊れている・形が違う）は、消さずに KEY+'.broken' へ残してから新しく始める。残せないときは保存を止める（黙って上書きしない）
{const r=readData(KEY,x=>!!cleanData(x));
  if(r.ok){D=cleanData(r.value);clsMoved=hasOldCls(r.value);}
  else if(r.reason==='unavailable')noStore=true;
  else if(r.reason==='broken')broken=writeRaw(KEY+'.broken',r.raw)?1:2;}
function save(){if(broken===2)return;if(writeData(KEY,D)){if(noStore){noStore=false;render();}}else{noStore=true;toast(t('save.fail'));}}
// 区分を読みかえたら、すぐ保存する（次に開いたときは知らせない）
if(clsMoved&&!noStore)save();
const ui={view:D.live?'count':'board',date:today(),sheet:null};

function toast(m){const el=$('#toast');el.textContent=m;el.classList.add('show');clearTimeout(toast.h);toast.h=setTimeout(()=>el.classList.remove('show'),2800);}
function vib(p){try{navigator.vibrate&&navigator.vibrate(p);}catch(e){}}
const rule=()=>RULE_IDS.indexOf(D.rule)>=0?RULES[D.rule]:null;
const pl=id=>D.players.find(p=>p.id===id);
const label=p=>p?(p.no?'#'+p.no+' ':'')+p.name:t('player.deleted');

/* ---------- 計算 ---------- */
function lim(p){const R=rule();if(!R)return {day:0,two:0,week:0,rest:null};const L=R.lim(p);return {day:L.day||0,two:L.two||0,week:L.week||0,rest:L.rest||null,boys:!!L.boys,no3:!!L.no3};}
function used(pid,a,b){let s=0;for(const o of D.outings)if(o.pid===pid&&o.date>=a&&o.date<=b)s+=o.n;return s;}
function stat(p,date){
  const L=lim(p),items=[];
  if(L.day)items.push({k:t('limit.day'),u:used(p.id,date,date),l:L.day});
  if(L.two)items.push({k:t('limit.two'),u:used(p.id,addDays(date,-1),date),l:L.two});
  if(L.week)items.push({k:t('limit.week'),u:used(p.id,addDays(date,-6),date),l:L.week});
  let bind=null;items.forEach(i=>{i.r=i.l-i.u;if(!bind||i.r<bind.r)bind=i;});
  let rest=null;
  if(L.rest){const by={};D.outings.forEach(o=>{if(o.pid===p.id&&o.date<date)by[o.date]=(by[o.date]||0)+o.n;});
    Object.keys(by).forEach(d0=>{const rd=L.rest(by[d0]),from=addDays(d0,rd+1);if(rd&&from>date&&(!rest||from>rest.from))rest={from,n:by[d0],d:d0,rd};});}
  // ボーイズ：連続2日で80球を超えたら3日目は禁止、3連投は1日40球まで、4連投は禁止
  let ban=null;
  if(L.boys){const u=k=>used(p.id,addDays(date,-k),addDays(date,-k)),d1=u(1),d2=u(2),d3=u(3);
    if(d1&&d2&&d3)ban={key:'ban.fourth'};
    else if(d1&&d2&&d1+d2>80)ban={key:'ban.third',n:d1+d2};
    else if(d1&&d2){const x={k:t('limit.three'),u:used(p.id,date,date),l:40};x.r=x.l-x.u;items.push(x);if(!bind||x.r<bind.r)bind=x;}}
  // Little League・Pitch Smart：前の2日間続けて投げていたら、3日続けて投げることになるので投げられない（球数に関係なく）
  if(L.no3&&!ban&&used(p.id,addDays(date,-1),addDays(date,-1))&&used(p.id,addDays(date,-2),addDays(date,-2)))ban={key:'ban.consec3'};
  const rem=bind?Math.max(0,bind.r):Infinity;
  return {items,bind,rem,rest,ban,blocked:!!rest||!!ban||rem<=0,dayU:used(p.id,date,date)};
}
function level(s){if(s.blocked)return 'over';return s.bind&&s.bind.u/s.bind.l>=0.8?'warn':'ok';}
function next(p,date){for(let i=1;i<=21;i++){const d=addDays(date,i),s=stat(p,d);if(!s.blocked)return {d,rem:s.rem};}return null;}
function why(p,s,date){
  if(s.rest)return t('why.rest',{n:s.rest.n,d:md(s.rest.d),from:md(s.rest.from)});
  if(s.ban){const n=next(p,date);return banWhy(s.ban,date)+(n?t('why.nextFrom',{d:md(n.d)}):'');}
  if(s.rem<=0){const n=next(p,date);return t('why.reached',{k:s.bind.k,l:s.bind.l})+(n?t('why.nextFromMax',{d:md(n.d),max:maxText(n.rem)}):'');}
  return '';
}
const remText=s=>s.rem===Infinity?t('rem.none'):t('rem.left',{n:s.rem});
// 休養日の次に投げられる最大の球数（「最大40球」「制限なし」）
const maxText=n=>n===Infinity?t('rem.none'):t('rem.max',{n});
// ボーイズの連投の禁止の理由（date の日について）
const banWhy=(b,date)=>t(b.key,{n:b.n,date:md(date)});

/* ---------- 画面 ---------- */
function render(){
  const tabs=[['board',t('tab.board')],['count',t('tab.count')],['history',t('tab.history')],['settings',t('tab.settings')]];
  let h='<header class="mast"><div class="apphead"><svg class="applogo" width="32" height="32" viewBox="0 0 64 64" aria-hidden="true"><rect class="lh" x="25" y="7" width="14" height="14" rx="3" transform="rotate(45 32 14)"/><rect class="lb" x="7" y="25" width="14" height="14" rx="3" transform="rotate(45 14 32)"/><rect class="lb" x="43" y="25" width="14" height="14" rx="3" transform="rotate(45 50 32)"/><path class="lp" d="M24.5 44 H39.5 V51 L32 58 L24.5 51 Z"/></svg><h1>PitchCount<span class="series-tag">DugoutTools</span></h1></div><small>'+(rule()?esc(shortRule())+t('sep.space'):'')+'<a class="helpl" href="help.html" target="_blank" rel="noopener">'+t('nav.help')+'</a></small></header>'+
    '<nav class="tabs" role="tablist">'+tabs.map(tb=>'<button role="tab" data-act="tab" data-v="'+tb[0]+'" aria-selected="'+(ui.view===tb[0])+'">'+tb[1]+(tb[0]==='count'&&D.live?' ●':'')+'</button>').join('')+'</nav>';
  if(noStore)h+='<p class="banner">'+t('banner.noStore')+'</p>';
  if(broken===1)h+='<p class="banner">'+t('banner.broken1')+'</p>';
  // ルールによらず出す（読みかえと保存し直しはルールによらず行うので、そのときに知らせる）
  if(clsMoved)h+='<p class="banner">'+t('banner.littleAge')+'</p>';
  if(broken===2)h+='<p class="banner">'+t('banner.broken2')+'</p>';
  if(D.players.some(p=>p.sample)&&!ui.tour)h+='<div class="samplebar"><span>'+t('sample.bar')+'</span><button class="btn sm" data-act="sdel">'+t('sample.del')+'</button></div>';
  if(!D.rule&&ui.view!=='settings')h+=setupRule();
  else if(ui.view==='board')h+=board();
  else if(ui.view==='count')h+=count();
  else if(ui.view==='history')h+=history();
  else h+=settings();
  $('#main').innerHTML=h;document.body.dataset.view=ui.view;document.body.classList.toggle('touring',!!ui.tour);
  if(ui.tour)requestAnimationFrame(tourPlace);
  if(ui.view==='count'&&D.live)keepAwake();else releaseWake();
}
function shortRule(){return rule()?rText(D.rule).short:'';}

function setupRule(){
  return '<section class="card"><h2>'+t('setup.title')+'</h2><p class="muted">'+t('setup.lead')+'</p></section>'+ruleList();
}
function ruleList(){
  return '<p class="muted">'+t('rules.note')+'</p><div class="rules">'+RULE_IDS.map(k=>'<button class="rule'+(D.rule===k?' on':'')+'" data-act="rule" data-v="'+k+'"><b>'+esc(rText(k).name)+'</b><small>'+esc(rText(k).desc)+'</small></button>').join('')+'</div>';
}

function board(){
  const d=ui.date,isT=d===today();
  let h='<div class="dbar"><button data-act="day" data-v="-1" aria-label="'+t('day.prev')+'">◀</button><div class="d">'+md(d)+'<small>'+(isT?t('day.today'):'<button class="btn sm" data-act="day" data-v="0">'+t('day.backToday')+'</button>')+'</small></div><button data-act="day" data-v="1" aria-label="'+t('day.next')+'">▶</button></div>';
  if(!D.players.length)return h+'<section class="card" style="display:flex;flex-direction:column;gap:8px"><h2>'+t('start.title')+'</h2><p class="muted">'+t('start.tourLead')+'</p><button class="btn primary" data-act="tour">'+t('start.tourBtn')+'</button></section><section class="card"><h2>'+t('start.addTitle')+'</h2><p class="muted">'+t('start.addLead')+'</p></section>'+playerForm()+'';
  h+='<ul class="plist">'+D.players.map(p=>{
    const s=stat(p,d),lv=level(s),w=why(p,s,d);
    return '<li class="pc '+lv+'"><span class="no">'+esc(p.no||'–')+'</span><span class="nm">'+esc(p.name)+'</span>'+
      '<span class="rem">'+(s.blocked?'<b>'+t('state.blocked')+'</b>':'<b>'+(s.rem===Infinity?'—':s.rem)+'</b><small>'+(s.rem===Infinity?t('rem.none'):t('board.canThrow'))+'</small>')+'</span>'+
      '<span class="sub">'+(s.dayU?t('board.dayUsed',{n:s.dayU}):t('board.dayNone'))+clsName(p)+'</span>'+
      (s.items.length?'<div class="meters">'+s.items.map(meter).join('')+'</div>':'')+
      (w?'<p class="why">'+esc(w)+'</p>':'')+'</li>';}).join('')+'</ul>';
  h+='<p class="muted">'+t('board.limitNote')+'</p>';
  h+='<div class="row"><button class="btn primary" data-act="tab" data-v="count">'+(D.live?t('board.backToCount'):t('board.startCount'))+'</button><button class="btn" data-act="shareBoard">'+t('board.shareLine')+'</button></div>';
  h+=consultHTML();
  h+='<details><summary>'+t('board.editPlayers')+'</summary>'+playerForm()+playerList()+'</details>';
  return h;
}
function meter(i){const r=Math.min(1,i.u/i.l),lv=i.u>=i.l?'over':r>=.8?'warn':'ok';
  return '<div class="mt '+lv+'"><span>'+i.k+'</span><i><span style="width:'+(r*100).toFixed(0)+'%"></span></i><b>'+i.u+' / '+i.l+'</b></div>';}
function clsLabel(p){const R=rule();if(!R||!R.classes)return '';const code=R.classes.indexOf(p.cls||'')>=0?(p.cls||''):R.classes[0];return clsText(D.rule,code);}
function clsName(p){const c=clsLabel(p);return c?t('cls.sep')+c:'';}
function clsSelect(v,id){const R=rule();if(!R||!R.classes)return '';
  return '<label class="fld">'+t('player.class')+'<select id="'+id+'">'+R.classes.map(c=>'<option value="'+c+'"'+(c===(v||R.classes[0])?' selected':'')+'>'+clsText(D.rule,c)+'</option>').join('')+'</select></label>';}
function playerForm(){
  return '<form class="card" data-form="addp" style="display:flex;flex-direction:column;gap:8px"><div class="grid2" style="grid-template-columns:5.5em minmax(0,1fr)"><label class="fld">'+t('player.no')+'<input id="np-no" inputmode="numeric" maxlength="4"></label><label class="fld">'+t('player.name')+'<input id="np-name" maxlength="16" required></label></div>'+clsSelect('','np-cls')+'<button class="btn primary">'+t('player.add')+'</button></form>';
}
function playerList(){
  if(!D.players.length)return '';
  return '<div class="hlist" style="margin-top:8px">'+D.players.map(p=>'<button class="hrow" data-act="editp" data-id="'+esc(p.id)+'"><span>'+esc(label(p))+'<small>'+esc(clsLabel(p))+'</small></span><span class="muted">'+t('player.edit')+'</span></button>').join('')+'</div>';
}

function count(){
  if(!D.players.length)return '<section class="card"><h2>'+t('count.needPlayer')+'</h2></section>'+playerForm();
  const L=D.live;
  if(!L){
    return '<form class="card" data-form="start" style="display:flex;flex-direction:column;gap:10px"><h2>'+t('count.startTitle')+'</h2>'+
      '<div class="grid2"><label class="fld">'+t('field.date')+'<input type="date" id="st-date" value="'+today()+'"></label><label class="fld">'+t('field.opp')+'<input id="st-opp" maxlength="20" placeholder="'+t('count.oppPlaceholder')+'"></label></div>'+
      '<div class="fld">'+t('count.starter')+'</div><div class="chips" id="st-chips">'+pitcherChips(ui.pick,today(),'pick')+'</div>'+
      '<button class="btn primary">'+t('count.startBtn')+'</button></form><p class="muted">'+t('count.notCounted')+(rule().balk?t('count.balkYes'):t('count.balkCheck'))+'</p>';
  }
  const p=pl(L.cur);let h='<div class="live"><div class="lhead"><b>'+md(L.date)+(L.opp?' '+t('game.vs',{opp:esc(L.opp)}):'')+'</b><button class="btn sm" data-act="finish">'+t('count.finish')+'</button></div>';
  h+='<div class="chips" aria-label="'+t('count.pitchersAria')+'">'+pitcherChips(L.cur,L.date,'cur')+'</div>';
  if(!p){h+='<p class="empty">'+t('count.pickPitcher')+'</p></div>';return h;}
  const s=stat(p,L.date),lv=level(s),n=sessN(p.id);
  let st='';
  if(s.rest)st=t('count.restDay',{from:md(s.rest.from)});
  else if(s.ban)st=banWhy(s.ban,L.date);
  else if(s.rem<=0){const over=s.bind.u-s.bind.l;st=(over>0?t('count.over',{k:s.bind.k,l:s.bind.l,over}):t('count.reached',{k:s.bind.k,l:s.bind.l}))+(rule().finish?t('count.finishRule'):'');}
  else st=remText(s)+(s.bind?t('count.bindNote',{k:s.bind.k,l:s.bind.l}):'');
  h+='<button class="tap '+lv+'" data-act="plus" aria-label="'+t('count.tapAria')+'"><span class="who">'+esc(label(p))+'</span><span class="n">'+n+'</span><span class="plus">'+t('count.tapHint')+'</span></button>';
  h+='<p class="state '+lv+'">'+esc(st)+'</p>';
  h+='<div class="row"><button class="btn" data-act="minus"'+(L.hist.length?'':' disabled')+'>'+t('count.undo')+'</button><button class="btn" data-act="adj">'+t('count.adjust')+'</button></div>';
  if(s.items.length||s.dayU!==n)h+='<section class="card cmeters"><div class="meters" style="margin:0">'+s.items.map(meter).join('')+'</div>'+(s.dayU!==n?'<p class="muted" style="margin-top:6px">'+t('count.dayTotal',{n:s.dayU})+'</p>':'')+'</section>';
  const ids=sessIds();
  if(ids.length)h+='<section class="card"><h2>'+t('count.thisGame')+'</h2><ul class="sess">'+ids.map(id=>'<li><span>'+esc(label(pl(id)))+'</span><b>'+t('unit.pitches',{n:sessN(id)})+'</b></li>').join('')+'</ul></section>';
  return h+'</div>';
}
function pitcherChips(cur,date,act){
  return D.players.map(p=>{const s=stat(p,date),n=D.live?sessN(p.id):0;
    return '<button type="button" class="chip'+(p.id===cur?' on':'')+(s.blocked&&p.id!==cur?' no':'')+'" data-act="'+act+'" data-id="'+esc(p.id)+'">'+esc(label(p))+'<small>'+(n?t('unit.pitches',{n}):s.blocked?t('chip.blocked'):s.rem===Infinity?'':t('chip.left',{n:s.rem}))+'</small></button>';}).join('');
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
  const now=Date.now();if(now-(ui.tapAt||0)<400)return;ui.tapAt=now;   // 指が2回当たったときの二重加算を防ぐ
  const b=level(stat(p,L.date));addPitch(p.id,1);L.hist.push(p.id);save();
  const s=stat(p,L.date),a=level(s);
  if(a!==b&&a==='warn'){vib([80]);toast(t('toast.warn',{rem:remText(s)}));}
  else if(a!==b&&a==='over'){vib([250,120,250]);toast(t('toast.over')+(rule().finish?t('count.finishRule'):''));}
  else vib(15);
  render();
}
function minus(){const L=D.live;const pid=L.hist.pop();if(!pid)return;addPitch(pid,-1);L.cur=pid;save();vib([30,60,30]);toast(t('toast.undo',{who:label(pl(pid)),n:sessN(pid)}));render();}

function history(){
  let h='<div class="row"><button class="btn primary" data-act="addo">'+t('history.add')+'</button></div><p class="muted">'+t('history.lead')+'</p>';
  const os=D.outings.slice().sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:0);
  if(!os.length)return h+'<p class="empty">'+t('history.empty')+'</p>';
  let last='';h+='<div class="hlist">';
  os.forEach(o=>{if(o.date!==last){last=o.date;h+='<p class="hday">'+md(o.date)+'</p>';}
    h+='<button class="hrow" data-act="edito" data-id="'+esc(o.id)+'"><span>'+esc(label(pl(o.pid)))+(o.opp?'<small>'+t('game.vs',{opp:esc(o.opp)})+'</small>':'')+'</span><b>'+t('unit.pitches',{n:o.n})+'</b></button>';});
  return h+'</div>';
}

function settings(){
  let h='<h2>'+t('settings.rules')+'</h2>'+ruleList();
  if(D.rule==='custom')h+='<form class="card" data-form="custom" style="display:flex;flex-direction:column;gap:8px"><p class="muted">'+t('custom.blank')+'</p><div class="grid2" style="grid-template-columns:repeat(3,minmax(0,1fr))"><label class="fld">'+t('custom.day')+'<input id="cu-day" inputmode="numeric" value="'+esc(D.custom.day)+'"></label><label class="fld">'+t('custom.two')+'<input id="cu-two" inputmode="numeric" value="'+esc(D.custom.two)+'"></label><label class="fld">'+t('custom.week')+'<input id="cu-week" inputmode="numeric" value="'+esc(D.custom.week)+'"></label></div><button class="btn primary">'+t('common.save')+'</button></form>';
  h+='<section class="card"><h2>'+t('rules.sourcesTitle',{checked:RT.checked})+'</h2><ul class="src">'+(RT.sources||[]).map(x=>'<li>'+x+'</li>').join('')+'</ul></section>';
  h+='<section class="card" style="display:flex;flex-direction:column;gap:8px"><h2>'+t('settings.data')+'</h2><p class="muted">'+t('settings.dataLeadHtml')+'</p>'+
    '<div class="row"><button class="btn" data-act="export">'+t('data.export')+'</button><label class="btn" style="display:flex;align-items:center;justify-content:center">'+t('data.import')+'<input type="file" accept="application/json,.json" id="imp" hidden></label></div>'+
    '<button class="btn danger" data-act="wipe">'+t('data.wipe')+'</button></section>';
  h+='<section class="card" style="display:flex;flex-direction:column;gap:8px"><h2>'+t('settings.help')+'</h2><div class="row"><a class="btn" href="help.html" target="_blank" rel="noopener" style="display:flex;align-items:center;justify-content:center;text-decoration:none;color:var(--ink)">'+t('settings.helpPage')+'</a><button class="btn" data-act="tour">'+t('settings.tour')+'</button></div>'+(D.players.some(p=>p.sample)?'<button class="btn" data-act="sdel">'+t('sample.delData')+'</button>':'')+'</section>';
  // 言語の切りかえ（言語が2つ以上あるときだけ）。記録は言語ごとに別に保存する（I18N.md「決定済み」の10）
  const others=LANGS.filter(x=>x.code!==UI_LANG&&typeof x.label==='string');
  if(others.length)h+='<section class="card" style="display:flex;flex-direction:column;gap:8px"><h2>'+t('lang.title')+'</h2><div class="row">'+
    others.map(x=>'<a class="btn" lang="'+esc(x.code)+'" hreflang="'+esc(x.code)+'" href="/PitchCount/'+esc(String(x.segment||''))+'" style="display:flex;align-items:center;justify-content:center;text-decoration:none;color:var(--ink)">'+esc(x.label)+'</a>').join('')+
    '</div><p class="muted">'+t('lang.note')+'</p></section>';
  return h;
}

/* ---------- AIに起用を相談：上限や休養日はアプリが計算し、AIはその範囲で起用を組み立てるだけ ---------- */
const CQ=[
  {k:'plan',l:t('cq.plan.label'),q:()=>t('cq.plan.q')},
  {k:'ace',l:t('cq.ace.label'),q:()=>t('cq.ace.q')},
  {k:'share',l:t('cq.share.label'),q:()=>t('cq.share.q')},
  {k:'free',l:t('cq.free.label'),q:()=>''}];
const HOW=[t('cq.how1'),t('cq.how2'),t('cq.how3'),t('cq.how4')];
// 月〜金：その週の土日／土：今日と明日／日：次の週の土日
function nextWeekend(){const d=localDate(today()),w=d?d.getDay():new Date().getDay(),sat=addDays(today(),(6-w+7)%7);return [{d:sat,n:1,m:''},{d:addDays(sat,1),n:1,m:''}];}
function cq(){if(!D.cq||!Array.isArray(D.cq.games))D.cq={q:'plan',games:nextWeekend(),feel:'',free:'',hide:true,ex:[]};
  // 過ぎた予定は消し、空になったら次の週末を入れる
  D.cq.games=D.cq.games.filter(g=>g&&g.d&&g.d>=today());if(!D.cq.games.length)D.cq.games=nextWeekend();return D.cq;}
const letter=i=>{let s='';i++;while(i>0){i--;s=String.fromCharCode(65+i%26)+s;i=Math.floor(i/26);}return s;};
function ruleLines(){const R=rule(),L=[];if(!R)return L;
  L.push(t('cq.rule.org',{name:rText(D.rule).name}));
  if(D.rule==='custom'){const c=D.custom;const cv=v=>v?t('unit.pitches',{n:v}):t('cq.none');L.push(t('cq.rule.custom',{day:cv(c.day),two:cv(c.two),week:cv(c.week)}));}
  else L.push(...(rText(D.rule).lines||[]));
  L.push(t('cq.rule.window'));
  if(R.finish)L.push(t('cq.rule.finish'));
  return L;}
function cqText(){
  const o=cq(),c=CQ.find(x=>x.k===o.q)||CQ[0],now=today();
  const name=(p,i)=>o.hide?t('cq.anon',{x:letter(i)}):label(p);
  const mask=x0=>{let s0=String(x0||'');if(!o.hide)return s0;D.players.map((p,i)=>[p.name,t('cq.anon',{x:letter(i)})]).filter(x=>x[0].length>=2).sort((a,b)=>b[0].length-a[0].length).forEach(x=>{s0=s0.split(x[0]).join(x[1]);});return s0;};
  const q=(o.q==='free'?mask(o.free.trim()):c.q())||t('cq.defaultQ');
  // 同じ日の予定は1行にまとめる（1日の上限は、その日の試合の合計にかかるため）
  const G=[];o.games.slice().sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0).forEach(g=>{const x=G.find(y=>y.d===g.d);if(x){x.n+=g.n;if(g.m)x.m=x.m?x.m+t('cq.memoSep')+g.m:g.m;}else G.push({d:g.d,n:g.n,m:g.m});});
  const L=[t('cq.intro'),'',t('cq.h.rules'),t('cq.r1'),t('cq.r2'),t('cq.r3'),t('cq.r4'),t('cq.r5'),t('cq.r6')];
  L.push('',t('cq.h.ask'),q);
  const feel=mask(String(o.feel||'').trim());if(feel)L.push('',t('cq.feel',{feel}));
  if(o.q!=='free')L.push('',t('cq.h.how'),...HOW);
  L.push('',t('cq.h.record'),t('cq.h.rule'),...ruleLines());
  L.push('',t('cq.h.plan',{today:md(now)}));
  if(G.length)G.forEach(g=>L.push(t('cq.game',{d:md(g.d),n:g.n})+(g.m?t('cq.paren',{x:mask(g.m)}):'')+(g.n>1?t('cq.sameDay'):'')));else L.push(t('cq.noPlan'));
  const from=addDays(G.length&&G[0].d<now?G[0].d:now,-6);   // 予定が先でも、直近7日間の登板は必ず入れる
  L.push('',t('cq.h.status'),t('cq.statusNote')+(o.hide?t('cq.hidden'):''));
  D.players.forEach((p,i)=>{const cls=clsLabel(p);
    if(o.ex.indexOf(p.id)>=0){L.push('- '+name(p,i)+(cls?t('cq.paren',{x:cls}):'')+t('cq.excluded'));return;}
    const os=D.outings.filter(x=>x.pid===p.id&&x.date>=from&&x.date<=now).sort((a,b)=>a.date<b.date?-1:1),by={};
    os.forEach(x=>{by[x.date]=(by[x.date]||0)+x.n;});
    const rec=Object.keys(by).map(d=>md(d)+' '+t('unit.pitches',{n:by[d]})).join(t('cq.listSep'));
    L.push('- '+name(p,i)+(cls?t('cq.paren',{x:cls}):'')+t('cq.recent',{rec:rec||t('cq.none')})+(rec?t('cq.total',{n:os.reduce((a,x)=>a+x.n,0)}):''));
    if(G.length)L.push(t('cq.maxLine',{list:G.map(g=>{const s=stat(p,g.d);return md(g.d)+' '+(s.blocked?t('cq.blocked',{why:mask(why(p,s,g.d)||t('cq.limitWord'))}):s.rem===Infinity?t('rem.none'):t('unit.pitches',{n:s.rem})+(s.bind&&s.bind.k===t('limit.three')?t('cq.threeDay'):''));}).join(t('cq.listSep'))}));});
  return L.join('\n');
}
function consultHTML(){
  if(!D.players.length||!rule())return '';
  const o=cq(),txt=ui.cqEdited!=null?ui.cqEdited:cqText();
  let h='<section class="consult"><h2>'+t('cq.title')+'</h2><div class="chips">'+CQ.map(x=>'<button class="chip'+(o.q===x.k?' on':'')+'" data-act="cq" data-v="'+x.k+'" aria-pressed="'+(o.q===x.k)+'">'+esc(x.l)+'</button>').join('')+'</div>';
  if(o.q==='free')h+='<label class="fld" for="cq-free">'+t('cq.freeLabel')+'<textarea id="cq-free" rows="3" maxlength="300" placeholder="'+t('cq.freePlaceholder')+'">'+esc(o.free)+'</textarea></label>';
  h+='<p class="lab">'+t('cq.schedLabel')+'</p><div class="sched">'+o.games.map((g,i)=>'<div class="sg"><input type="date" data-cg="d" data-i="'+i+'" value="'+esc(g.d)+'" min="'+today()+'" aria-label="'+t('cq.dayAria')+'"><select data-cg="n" data-i="'+i+'" aria-label="'+t('cq.countAria')+'"><option value="1"'+(g.n==1?' selected':'')+'>'+t('cq.games',{n:1})+'</option><option value="2"'+(g.n==2?' selected':'')+'>'+t('cq.games',{n:2})+'</option><option value="3"'+(g.n==3?' selected':'')+'>'+t('cq.games',{n:3})+'</option></select><input data-cg="m" data-i="'+i+'" maxlength="12" placeholder="'+t('cq.memoPlaceholder')+'" value="'+esc(g.m)+'" aria-label="'+t('cq.memoAria')+'"><button data-act="cqdel" data-i="'+i+'" aria-label="'+t('cq.delAria')+'">×</button></div>').join('')+'</div>'+
    (o.games.length<7?'<button class="btn sm" data-act="cqadd" style="align-self:flex-start">'+t('cq.addDay')+'</button>':'');
  h+='<p class="lab">'+t('cq.exLabel')+'</p><div class="chips">'+D.players.map(p=>'<button class="chip'+(o.ex.indexOf(p.id)>=0?' ex':'')+'" data-act="cqex" data-id="'+esc(p.id)+'" aria-pressed="'+(o.ex.indexOf(p.id)>=0)+'">'+esc(label(p))+'</button>').join('')+'</div>';
  h+='<input id="cq-feel" class="cqin" maxlength="80" aria-label="'+t('cq.feelAria')+'" placeholder="'+t('cq.feelPlaceholder')+'" value="'+esc(o.feel)+'">';
  h+='<label class="ck"><input type="checkbox" id="cq-hide"'+(o.hide?' checked':'')+'> '+t('cq.hide')+'</label>';
  h+='<textarea id="cq-text" class="cqtext" rows="6" aria-label="'+t('cq.textAria')+'">'+esc(txt)+'</textarea>'+
    '<button class="btn primary wide" data-act="cqsend">'+t('cq.send')+'</button><p class="aimsg" role="status">'+esc(ui.cqMsg||'')+'</p>'+
    '<p class="muted">'+t('cq.noteHtml')+'</p></section>';
  return h;
}
function cqRefresh(){save();if(ui.cqEdited==null){const ta=$('#cq-text');if(ta)ta.value=cqText();}}
// shared/share.v1.js が読み込めないときの予備（今までのコピー処理）
async function copyText(txt){
  try{if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(txt);return true;}}catch(e){}
  try{const a=document.createElement('textarea');a.value=txt;a.setAttribute('readonly','');a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();a.setSelectionRange(0,txt.length);
    const ok=document.execCommand('copy');a.remove();return ok;}catch(e){return false;}}
function cqSend(){
  const o=cq();if(o.q==='free'&&!String(o.free||'').trim()&&ui.cqEdited==null){toast(t('cq.needFree'));return;}
  if(o.q!=='free'&&!o.games.length){toast(t('cq.needGames'));return;}
  const ta=$('#cq-text'),txt=ta?ta.value:cqText(),cp=(window.DTShare&&typeof window.DTShare.copy==='function')?window.DTShare.copy(txt):copyText(txt),say=m=>{ui.cqMsg=m;const e=$('.consult .aimsg');if(e)e.textContent=m;};
  const inFrame=window.self!==window.top;
  // TapScore と同じ：共有画面（AIアプリを選ぶ）だけ。共有画面がない環境ではコピーして貼ってもらう
  // iframe の中では共有しない（今までどおり）。共有はボタンを押したその流れの中で始める
  if(!inFrame&&navigator.share){
    if(window.DTShare&&typeof window.DTShare.share==='function'){window.DTShare.share({text:txt}).then(async r=>{
      if(r==='shared')say((await cp)?t('cq.msg.sharedCopied'):'');
      else if(r==='cancelled')say((await cp)?t('cq.msg.copied'):'');
      else say((await cp)?t('cq.msg.copiedPaste'):t('cq.msg.holdCopy'));});return;}
    // shared/share.v1.js が読み込めないときの予備（今までの共有処理）
    navigator.share({text:txt}).then(async()=>say((await cp)?t('cq.msg.sharedCopied'):''),
      async e=>{if(e&&e.name==='AbortError'){say((await cp)?t('cq.msg.copied'):'');return;}say((await cp)?t('cq.msg.copiedPaste'):t('cq.msg.holdCopy'));});return;}
  cp.then(ok=>say(ok?t('cq.msg.copiedApps'):t('cq.msg.selectCopy')));
}

/* ---------- 見本データ（チュートリアル用。sample の印で、自分の記録と分けて消せる） ---------- */
function sampleAdd(){
  if(D.players.some(p=>p.sample))return;
  const cl=(rule()&&rule().classes)||null,mk=(name,no,c)=>({id:uid(),name,no,cls:c||'',sample:true});
  const a=mk(t('sample.p1'),'1',cl?cl[0]:''),b=mk(t('sample.p2'),'10',cl?cl[0]:''),c=mk(t('sample.p3'),'11',cl&&cl[1]?cl[1]:''),td=today(),L=lim(b);
  D.players.push(a,b,c);
  D.outings.push({id:uid(),pid:a.id,date:addDays(td,-3),n:50,opp:t('sample.game'),sample:true},{id:uid(),pid:a.id,date:addDays(td,-1),n:45,opp:t('sample.game'),sample:true},
    {id:uid(),pid:b.id,date:td,n:L.day||L.week||80,opp:t('sample.game'),sample:true},{id:uid(),pid:c.id,date:addDays(td,-2),n:35,opp:t('sample.game'),sample:true});
  save();
}
function sampleDel(){
  const ids=new Set(D.players.filter(p=>p.sample).map(p=>p.id));
  D.players=D.players.filter(p=>!p.sample);D.outings=D.outings.filter(o=>!o.sample&&!ids.has(o.pid));
  if(D.live&&(D.live.sample||ids.has(D.live.cur)))D.live=null;
  if(D.cq)D.cq.ex=D.cq.ex.filter(x=>!ids.has(x));
  save();toast(t('sample.deleted'));ui.view='board';render();
}

/* ---------- チュートリアル：画面の部分を光らせて、1つずつ案内する ---------- */
const TOUR=[
  {v:'board',sel:'.plist .pc',t:t('tour.1.t'),b:t('tour.1.b')},
  {v:'board',sel:'.plist .pc.over',t:t('tour.2.t'),b:t('tour.2.b')},
  {v:'board',sel:'.dbar',t:t('tour.3.t'),b:t('tour.3.b')},
  {v:'count',live:1,sel:'.tap',do:1,t:t('tour.4.t'),b:t('tour.4.b')},
  {v:'count',live:1,sel:'.live .row',t:t('tour.5.t'),b:t('tour.5.b')},
  {v:'count',live:1,sel:'.live .chips',t:t('tour.6.t'),b:t('tour.6.b')},
  {v:'count',live:1,sel:'.cmeters',t:t('tour.7.t'),b:t('tour.7.b')},
  {v:'count',live:1,sel:'button[data-act="finish"]',t:t('tour.8.t'),b:t('tour.8.b')},
  {v:'board',sel:'.consult .chips',t:t('tour.9.t'),b:t('tour.9.b')},
  {end:1,t:t('tour.10.t'),b:t('tour.10.b')}];
function tourStart(){
  if(!rule()){toast(t('tour.needRule'));return;}
  sampleAdd();closeSheet();
  // 自分の試合を数えている途中なら、カウント画面の案内は飛ばす（自分の記録に見本の球を入れない）
  const steps=TOUR.filter(x=>!x.live||!D.live||D.live.sample);
  ui.tour={steps,i:0,dir:1};tourShow();if(window.DTPopup)DTPopup.sync();
}
function tourShow(){
  const T=ui.tour;if(!T)return;const st=T.steps[T.i];
  if(st.live&&!D.live){const a=D.players.find(p=>p.sample)||D.players[0];D.live={id:uid(),date:today(),opp:t('sample.game'),cur:a.id,hist:[],sample:true};save();}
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
  ui.view='board';ui.date=today();render();scrollTo(0,0);if(window.DTPopup)DTPopup.sync();
}
function tourPlace(){
  const T=ui.tour;if(!T)return;const st=T.steps[T.i],el=st.sel?$(st.sel):null;
  let o=$('#tour');if(!o){o=document.createElement('div');o.id='tour';document.body.appendChild(o);}
  o.className=st.do?'do':'';
  const btns=st.end?'<button class="link" data-act="tend">'+t('tour.keep')+'</button><button class="btn primary" data-act="sdel">'+t('tour.clearStart')+'</button>'
    :'<button class="link" data-act="tend">'+t('common.cancel')+'</button>'+(T.i?'<button class="btn" data-act="tback">'+t('tour.back')+'</button>':'')+'<button class="btn primary" data-act="tnext">'+(T.i===T.steps.length-2?t('tour.end'):t('tour.next'))+'</button>';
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
// 見るだけの画面の右上に置く ✕（入力・確認の画面は、下の「やめる」で閉じる）
const X=()=>'<button class="xclose" data-act="close" aria-label="'+t('common.close')+'">✕</button>';
function closeSheet(){$('#sheet').hidden=true;$('#sheet').innerHTML='';ui.sheet=null;}
function confirmSheet(msg,yes,fn,danger){ui.sheet={fn};sheet('<h3>'+esc(msg)+'</h3><div class="row"><button class="btn" data-act="close">'+t('common.cancel')+'</button><button class="btn '+(danger?'danger':'primary')+'" data-act="yes">'+esc(yes)+'</button></div>');}
function shareSheet(text){
  ui.sheet={text};
  const send=SHARE_MODE==='line'?'<a class="btn linebtn" href="https://line.me/R/share?text='+encodeURIComponent(text)+'" target="_blank" rel="noopener">'+t('share.line')+'</a>'
    :'<button class="btn primary" data-act="nshare">'+t('share.native')+'</button>';
  sheet('<div class="shead"><h3>'+t('share.title')+'</h3>'+X()+'</div><textarea rows="8" readonly>'+esc(text)+'</textarea><div class="row">'+send+'<button class="btn" data-act="copy">'+t('share.copy')+'</button></div>');
}

function boardText(d){return t('share.boardHead',{d:md(d)})+'\n'+D.players.map(p=>{const s=stat(p,d);
  return t('share.item',{who:label(p),state:s.blocked?t('state.blocked')+(s.rest?t('share.from',{d:md(s.rest.from)}):(()=>{const n=next(p,d);return n?t('share.from',{d:md(n.d)}):'';})()):remText(s)});}).join('\n')+'\n'+shareFoot();}
function gameText(L){return t('share.gameHead',{d:md(L.date)})+(L.opp?' '+t('game.vs',{opp:L.opp}):'')+'\n'+D.outings.filter(o=>o.sid===L.id).map(o=>{const p=pl(o.pid),s=stat(p,L.date),n=next(p,L.date);
  return label(p)+' '+t('unit.pitches',{n:o.n})+(n?(n.rem===Infinity?t('share.nextNone',{d:md(n.d)}):t('share.next',{d:md(n.d),max:t('rem.max',{n:n.rem})})):'');}).join('\n')+'\n'+shareFoot();}
// 共有の文の最後の行（§7）：どのルールで数えたか＋「PitchCountで記録 · DugoutTools」。URL は入れない
function shareFoot(){if(!rule())return t('share.footNone');if(D.rule==='custom')return t('share.footCustom');return t('share.boardFoot',{rule:shortRule()});}

let wake=null;
async function keepAwake(){try{if(!navigator.wakeLock||wake||document.visibilityState!=='visible')return;wake=await navigator.wakeLock.request('screen');wake.addEventListener('release',()=>{wake=null;});}catch(e){}}
function releaseWake(){if(wake){const w=wake;wake=null;try{w.release().catch(()=>{});}catch(e){}}}
document.addEventListener('visibilitychange',()=>{if(D.live&&ui.view==='count')keepAwake();});

/* ---------- 操作 ---------- */
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act,id=b.dataset.id,v=b.dataset.v;
  if(a==='tab'){ui.view=v;render();scrollTo(0,0);}
  else if(a==='rule'){D.rule=v;save();if(ui.view!=='settings')ui.view='board';toast(t('toast.ruleSet',{name:rText(v).name}));render();}
  else if(a==='day'){ui.date=v==='0'?today():addDays(ui.date,+v);render();}
  else if(a==='pick'){document.querySelectorAll('[data-act="pick"]').forEach(x=>x.classList.toggle('on',x===b));ui.pick=id;
    const p=pl(id),dt=($('#st-date')||{}).value||today(),s=stat(p,dt);if(s.blocked)toast(t('toast.pickBlocked',{who:label(p),why:why(p,s,dt)||t('why.limit')}));}
  else if(a==='cur'){if(id===D.live.cur)return;const p=pl(id),s=stat(p,D.live.date);
    const go=()=>{D.live.cur=id;save();render();const st=stat(p,D.live.date);toast(t('toast.cur',{who:label(p),n:st.dayU,state:st.blocked?t('state.blocked'):remText(st)}));};
    if(s.blocked)confirmSheet(t('confirm.curBlocked',{who:label(p),why:why(p,s,D.live.date)||t('why.limit')}),t('confirm.curYes'),go);else go();}
  else if(a==='cq'){cq().q=v;ui.cqEdited=null;ui.cqMsg='';save();render();if(v==='free'){const ta=$('#cq-free');if(ta)ta.focus();}}
  else if(a==='cqex'){const o=cq(),i=o.ex.indexOf(id);if(i>=0)o.ex.splice(i,1);else o.ex.push(id);ui.cqEdited=null;save();render();}
  else if(a==='cqadd'){const o=cq(),last=o.games.length?o.games[o.games.length-1].d:today();o.games.push({d:addDays(last,1),n:1,m:''});ui.cqEdited=null;save();render();}
  else if(a==='cqdel'){cq().games.splice(+b.dataset.i,1);ui.cqEdited=null;save();render();}
  else if(a==='cqsend')cqSend();
  else if(a==='tour')tourStart();
  else if(a==='tnext')tourGo(1);
  else if(a==='tback')tourGo(-1);
  else if(a==='tend')tourEnd();
  else if(a==='sdel'){if(ui.tour){sampleDel();tourEnd();}else confirmSheet(t('confirm.sampleDel'),t('sample.del'),sampleDel,true);}
  else if(a==='plus')plus();
  else if(a==='minus')minus();
  else if(a==='adj'){const p=pl(D.live.cur);if(!p)return;ui.sheet={adj:p.id};
    sheet('<h3>'+t('adj.title',{who:esc(label(p))})+'</h3><label class="fld">'+t('adj.field')+'<input id="adj-n" type="number" inputmode="numeric" min="0" max="300" value="'+sessN(p.id)+'"></label><div class="row"><button class="btn" data-act="close">'+t('common.cancel')+'</button><button class="btn primary" data-act="adjok">'+t('adj.ok')+'</button></div>');}
  else if(a==='adjok'){const n=Math.max(0,Math.min(300,parseInt($('#adj-n').value,10)||0)),pid=ui.sheet.adj,cur=sessN(pid);addPitch(pid,n-cur);D.live.hist=D.live.hist.filter(x=>x!==pid);save();closeSheet();toast(t('toast.adjusted',{n}));render();}
  else if(a==='finish'){const L=D.live;
    confirmSheet(t('confirm.finish'),t('count.finish'),()=>{const txt=gameText(L);D.live=null;save();ui.view='board';ui.date=L.date;render();if(D.outings.some(o=>o.sid===L.id))shareSheet(txt);});}
  else if(a==='shareBoard')shareSheet(boardText(ui.date));
  else if(a==='copy'){const ta=$('#sheet textarea');
    if(window.DTShare&&typeof window.DTShare.copy==='function'){
      // コピーできなかったときは、シートの文字を選んだまま残す（長押しでコピーできるように）
      const ok=await window.DTShare.copy(ui.sheet.text,{fallbackElement:ta});
      toast(ok?t('toast.copied'):t('toast.selected'));
    }else{try{await navigator.clipboard.writeText(ui.sheet.text);toast(t('toast.copied'));}catch(_){ta.select();toast(t('toast.selected'));}}}
  // 端末の共有（英語版など）：共有できないときはコピーする
  else if(a==='nshare'){const text=ui.sheet&&ui.sheet.text;if(!text)return;
    if(window.DTShare&&typeof window.DTShare.share==='function'){const r=await window.DTShare.share({text});if(r==='shared'||r==='cancelled')return;}
    else if(navigator.share){try{await navigator.share({text});return;}catch(e2){if(e2&&e2.name==='AbortError')return;}}
    const ok=window.DTShare&&typeof window.DTShare.copy==='function'?await window.DTShare.copy(text,{fallbackElement:$('#sheet textarea')}):await copyText(text);
    toast(ok?t('toast.copied'):t('toast.selected'));}
  else if(a==='close')closeSheet();
  else if(a==='yes'){const f=ui.sheet&&ui.sheet.fn;closeSheet();f&&f();}
  else if(a==='editp'){const p=pl(id);ui.sheet={pid:id};
    sheet('<h3>'+t('player.editTitle')+'</h3><div class="grid2" style="grid-template-columns:5.5em minmax(0,1fr)"><label class="fld">'+t('player.no')+'<input id="ep-no" inputmode="numeric" maxlength="4" value="'+esc(p.no)+'"></label><label class="fld">'+t('player.name')+'<input id="ep-name" maxlength="16" value="'+esc(p.name)+'"></label></div>'+clsSelect(p.cls,'ep-cls')+
      '<div class="row"><button class="btn" data-act="close">'+t('common.cancel')+'</button><button class="btn primary" data-act="epok">'+t('common.save')+'</button></div><button class="btn danger" data-act="delp">'+t('player.delete')+'</button>');}
  else if(a==='epok'){const p=pl(ui.sheet.pid),nm=$('#ep-name').value.trim();if(!nm){toast(t('toast.needName'));return;}p.name=nm;p.no=$('#ep-no').value.trim();const c=$('#ep-cls');if(c)p.cls=c.value;save();closeSheet();render();}
  else if(a==='delp'){const p=pl(ui.sheet.pid);confirmSheet(t('confirm.delPlayer',{who:label(p)}),t('common.delete'),()=>{D.players=D.players.filter(x=>x!==p);D.outings=D.outings.filter(o=>o.pid!==p.id);if(D.live&&D.live.cur===p.id)D.live.cur=null;if(D.live)D.live.hist=D.live.hist.filter(x=>x!==p.id);save();render();},true);}
  else if(a==='addo'){if(!D.players.length){toast(t('count.needPlayer'));return;}ui.sheet={};
    sheet('<h3>'+t('outing.addTitle')+'</h3><div class="grid2"><label class="fld">'+t('field.date')+'<input type="date" id="ao-date" value="'+today()+'"></label><label class="fld">'+t('field.pitches')+'<input id="ao-n" type="number" inputmode="numeric" min="1" max="300"></label></div><label class="fld">'+t('field.pitcher')+'<select id="ao-p">'+D.players.map(p=>'<option value="'+esc(p.id)+'">'+esc(label(p))+'</option>').join('')+'</select></label><label class="fld">'+t('field.opp')+'<input id="ao-opp" maxlength="20"></label><div class="row"><button class="btn" data-act="close">'+t('common.cancel')+'</button><button class="btn primary" data-act="aook">'+t('common.add')+'</button></div>');}
  else if(a==='aook'){const n=parseInt($('#ao-n').value,10),d=$('#ao-date').value;if(!(n>0&&n<=300)||!d){toast(t('toast.needDateN'));return;}
    D.outings.push({id:uid(),pid:$('#ao-p').value,date:d,n,opp:$('#ao-opp').value.trim()});save();closeSheet();toast(t('toast.added'));render();}
  else if(a==='edito'){const o=D.outings.find(x=>x.id===id);if(!o)return;ui.sheet={oid:id};
    sheet('<h3>'+esc(label(pl(o.pid)))+t('sep.space')+md(o.date)+'</h3><div class="grid2"><label class="fld">'+t('field.date')+'<input type="date" id="eo-date" value="'+o.date+'"></label><label class="fld">'+t('field.pitches')+'<input id="eo-n" type="number" inputmode="numeric" min="1" max="300" value="'+o.n+'"></label></div><label class="fld">'+t('field.opp')+'<input id="eo-opp" maxlength="20" value="'+esc(o.opp||'')+'"></label><div class="row"><button class="btn" data-act="close">'+t('common.cancel')+'</button><button class="btn primary" data-act="eook">'+t('common.save')+'</button></div><button class="btn danger" data-act="delo">'+t('outing.delete')+'</button>');}
  else if(a==='eook'){const o=D.outings.find(x=>x.id===ui.sheet.oid),n=parseInt($('#eo-n').value,10),d=$('#eo-date').value;if(!(n>0&&n<=300)||!d){toast(t('toast.needDateN'));return;}
    o.n=n;o.opp=$('#eo-opp').value.trim();if(!(D.live&&o.sid===D.live.id))o.date=d;save();closeSheet();render();}
  else if(a==='delo'){const oid=ui.sheet.oid;confirmSheet(t('confirm.delOuting'),t('common.delete'),()=>{const o=D.outings.find(x=>x.id===oid);D.outings=D.outings.filter(x=>x.id!==oid);if(D.live&&o)D.live.hist=D.live.hist.filter(x=>x!==o.pid||o.sid!==D.live.id);save();render();},true);}
  else if(a==='export'){const txt=JSON.stringify({app:'PitchCount',kind:'backup',v:1,at:Date.now(),data:D}),name='pitchcount-'+today()+'.json';
    // スマホ：TapScore と同じく共有画面（Googleドライブ・iCloud・LINEのKeepなど）へ送る
    // iframe の中では共有しない・タッチ端末だけ共有（今までどおりの判定）
    if(window.self===window.top&&matchMedia('(pointer:coarse)').matches){const f=new File([txt],name,{type:'application/json'});
      if(window.DTShare&&typeof window.DTShare.share==='function'){
        const r=await window.DTShare.share({files:[f],title:t('export.title')});
        if(r==='shared'){toast(t('export.sent'));return;}
        if(r==='cancelled')return;
        if(r==='failed'){toast(t('export.failed'));return;}
        // unsupported（共有がない・canShare が false）は今までどおりファイル保存に進む
      }else if(navigator.canShare){try{
        if(navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:t('export.title')});toast(t('export.sent'));}
          catch(e2){if(!(e2&&e2.name==='AbortError'))toast(t('export.failed'));}return;}}catch(_){}}}
    let ok=false;try{const u=URL.createObjectURL(new Blob([txt],{type:'application/json'})),l=document.createElement('a');l.href=u;l.download=name;document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);ok=true;}catch(_){}
    ui.sheet={text:txt};sheet('<div class="shead"><h3>'+t('export.sheetTitle')+'</h3>'+X()+'</div><p class="muted">'+(ok?t('export.saved'):t('export.copyText'))+'</p><textarea rows="5" readonly>'+esc(txt)+'</textarea><div class="row"><button class="btn" data-act="copy">'+t('share.copy')+'</button></div>');}
  else if(a==='wipe')confirmSheet(t('confirm.wipe'),t('confirm.wipeYes'),()=>{D={v:1,rule:D.rule,custom:D.custom,players:[],outings:[],live:null};save();ui.view='board';render();},true);
});
document.addEventListener('submit',e=>{
  e.preventDefault();const f=e.target.dataset.form;
  if(f==='addp'){const nm=$('#np-name').value.trim();if(!nm)return;const c=$('#np-cls');D.players.push({id:uid(),name:nm,no:$('#np-no').value.trim(),cls:c?c.value:''});save();toast(t('toast.playerAdded',{name:nm}));render();const i=$('#np-name');if(i)i.focus();}
  else if(f==='start'){const pid=ui.pick||(D.players.length===1?D.players[0].id:null),date=$('#st-date').value||today(),opp=$('#st-opp').value.trim();
    const go=()=>{D.live={id:uid(),date,opp,cur:pid,hist:[]};ui.pick=null;save();render();},p=pl(pid),st=p&&stat(p,date);
    if(st&&st.blocked)confirmSheet(t('confirm.startBlocked',{who:label(p),d:md(date),why:why(p,st,date)||t('why.limit')}),t('confirm.startYes'),go);else go();}
  else if(f==='custom'){const g=id=>{const n=parseInt($(id).value,10);return n>0?String(Math.min(999,n)):'';};D.custom={day:g('#cu-day'),two:g('#cu-two'),week:g('#cu-week')};save();toast(t('toast.customSaved'));render();}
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
    if(el.dataset.cg==='d'){if(!el.value||el.value<today()){el.value=g.d;toast(t('toast.futureDay'));return;}g.d=el.value;}else g.n=+el.value;
    ui.cqEdited=null;cqRefresh();return;}
  if(e.target.id!=='imp'||!e.target.files[0])return;const fr=new FileReader();
  fr.onload=()=>{let d=null;try{d=JSON.parse(fr.result);}catch(_){}
    // §6 の控え：kind が 'backup' のもの。kind のない前の控えも読む
    const c=d&&d.app==='PitchCount'&&(d.kind==null||d.kind==='backup')?cleanData(d.data):null;
    if(!c){toast(t('import.notBackup'));return;}
    const skip=(d.data.players.length-c.players.length)+((d.data.outings||[]).length-c.outings.length);
    confirmSheet(t('import.confirm',{p:c.players.length,o:c.outings.length})+(skip?t('import.skip',{n:skip}):''),t('import.yes'),()=>{
      // 置き換える前の記録を1つだけ残しておく。残せないときは置き換えない（黙って消さない）
      if(!writeData(KEY+'.before-restore',D)){toast(t('import.keepFail'));return;}
      // 控えのルールがこの言語版で使えないとき（ほかの言語版の控えなど）は、ルールを未選択にしたことを知らせる
      const ruleReset=typeof d.data.rule==='string'&&d.data.rule!==''&&c.rule==='';
      D=c;if(hasOldCls(d.data))clsMoved=true;save();ui.view='board';toast(ruleReset?t('import.ruleReset'):t('import.done'));render();},true);};
  fr.readAsText(e.target.files[0]);e.target.value='';
});
// 閉じ方（戻る・Esc・外側）は shared/popup.v1.js。入力や確認の画面は、外側を押しても閉じない
if(window.DTPopup){
  // 案内は作り直すことがあるので、開閉は tourStart・tourEnd から知らせる
  DTPopup.watch(document.createElement('div'),{isOpen:()=>!!ui.tour,close:tourEnd,outside:false});
  DTPopup.watch($('#sheet'),{close:closeSheet,outside:()=>!!$('#sheet .xclose')});
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#sheet').hidden&&ui.tour)tourEnd();});
addEventListener('resize',()=>{if(ui.tour)tourPlace();});addEventListener('scroll',()=>{if(ui.tour)tourPlace();},{passive:true});
render();
// 一度開いたら、電波がない球場でも開き直せるように（https の公開ページだけ。claude.ai のプレビューでは使わない）
try{if('serviceWorker' in navigator&&location.protocol==='https:'&&window.self===window.top)navigator.serviceWorker.register('/PitchCount/sw.js',{scope:'/PitchCount/'}).catch(()=>{});}catch(e){}
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});}catch(e){}
}
