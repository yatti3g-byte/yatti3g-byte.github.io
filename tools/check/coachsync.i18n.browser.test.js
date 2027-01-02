// CoachSync の多言語化（CoachSync/I18N.md）の各段階で、日本語版が変わらないことを確かめる。
// main（変更の前）の版の CoachSync と、今の CoachSync を同じ時刻・同じ乱数で開き、
// 見本6つ × 組み方（ローテーション・ポジション別・レベル別）の画面・A4シート・LINE用の文・AI相談の文と、
// 保存したプランの中身を並べ比べる。
// main の版のサーバーは、CoachSync/ の中のファイル（入口・app.css・app.js、のちの言語別データ）を
// すべて main の版から出す（今の版の app.js を読んでしまわないように）。
// 意図した変更：
// - 段階1で、練習の評価を固定の値（hit・good・again）で保存するようにした（前は表示の文）。保存の比べ方で読みかえる。
// - 段階2で、全体テーマの見本のボタンが、文ではなく key（speed・firstStep・attack）を渡すようにした。画面の比べ方で読みかえる。
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import http from "node:http";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";
import { dropUpdated } from "./updated-date.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const NOW = new Date("2026-05-03T03:00:00Z"); // 日本時間 2026-05-03（日）12:00
const KEY = "coachsync_saved_plans_v1";
const OLD_RATING = { "◎ 狙い通り達成": "hit", "○ 概ね良好": "good", "△ 要継続反復": "again" };
// main の版がもう固定の値（hit など）なら、そのまま比べる

const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "application/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg"
};

// 横断点検（Issue #235 PR5）で、わざと変えた文（負荷の診断の言い方・見本の説明・ドリルの安全とカバーの文・全体テーマ）。
// main の版にこの直しがないときは、main の版のファイルにも同じ直しを当ててから比べる（main との差分から作った）
const AUDIT_FIXES = {
"/CoachSync/app.js": [
[
"          attack: '失敗を恐れず「攻めの姿勢（前への一歩）」を徹底する',\n          lowgrade: '正しい形で、元気に声を出してやってみる',",
"          attack: '打球へ一歩目を早く出す。捕れない打球は体の前で止める（攻めの姿勢）',\n          lowgrade: '正しい形を1つ決めて、できたら声でほめ合う',"
],
[
"          lowgrade: { name: '低学年向け', desc: '段階1中心・1ローテ10分・肩ひじの負担が軽いメニュー' },\n          small: { name: '少人数チーム', desc: '2班で、守備と打撃を30分ずつ' },",
"          lowgrade: { name: '低学年向け', desc: '段階1中心・1ローテ10分・投げる量の少ないメニュー' },\n          small: { name: '少人数チーム', desc: '2班で、守備と打撃を30分ずつ。途中で水分補給の休憩を入れ、1人の本数（例：ゴロ10本・スイング10球）を決めて交代します' },"
],
[
"          defense: { name: '守備強化の日', desc: 'ポジション別（バッテリー・内野・外野）で守備だけ' },\n          batting: { name: '打撃強化の日', desc: 'ティー・バント中心。打球の向きに注意します' }",
"          defense: { name: '守備強化の日', desc: 'ポジション別（バッテリー・内野・外野）で守備だけ。投げるドリルの間に投げないドリルを挟み、1人の球数を先に決めます' },\n          batting: { name: '打撃強化の日', desc: 'ティー・バント中心。1人の本数（例：1セット10球）を決めて交代し、打球の向きに注意します' }"
],
[
"                label: '段階1 基本：両手を上げ、半身で待つ',\n                coachFocus: '中継役は、投げる子と送球先を結ぶ一直線上に入り、両手を頭の上に上げて半身で呼ぶ',\n                coachNg: '正面を向いて待つ（次の塁へ投げるのに時間がかかる）',",
"                label: '段階1 基本：両手を上げて呼び、捕る前に半身になる',\n                coachFocus: '中継役は、投げる子と送球先を結ぶ一直線上に入り、投げる子の方を向いて両手を頭の上に上げて呼ぶ。捕る直前に、グラブ側へ体を開いて半身になる',\n                coachNg: '捕る直前まで正面を向いたままで、半身にならない（次の塁へ投げるのに時間がかかる）',"
],
[
"                coachFocus: '打ったあともボールがあった場所（ティー）を1秒見続け、センターへ強いライナーを打つ',",
"                coachFocus: '打ったあともボールがあった場所（ティー）を1秒見続け、センターへ強いライナーを打つ。ネットに向けて打ち、ボールを置く役は置いたらバットの届かない所へ下がる。打球の飛ぶ範囲に人を置かない',"
],
[
"            name: '連続ティー（スイングの軌道と体力）',",
"            name: '連続トス打撃（スイングの軌道と体力）',"
],
[
"                coachFocus: '力まず7割の力で、フィニッシュまで振り切ってすぐ次の構えに戻る',",
"                coachFocus: '力まず7割の力で、フィニッシュまで振り切ってすぐ次の構えに戻る。トス役は打者の斜め前、防球ネットの後ろからトスし、打者はネットに向けて打つ',"
],
[
"                coachFocus: 'バットを目線の高さに構え、手ではなく「ひざの曲げ伸ばし」で高さを合わせる',",
"                coachFocus: 'バットを目線の高さに構え、手ではなく「ひざの曲げ伸ばし」で高さを合わせる。投げる役は防球ネットの後ろから軽く投げ、転がす方向に人を置かない',"
],
[
"                label: '段階3 実戦形式：10往復のタイムを計る',\n                coachFocus: 'ペアでノーバウンドの送球を10回続け、タイムを計る（エラーしたら最初から）',",
"                label: '段階3 実戦形式：10回の正確さとタイムを計る',\n                coachFocus: 'ペアで10回投げ合い、相手の胸に入った回数とタイムを数える（やり直しはしない。投げるのは1人15球まで）',"
],
[
"                coachFocus: '頭の高さを変えずにサイドステップ3歩でリードし、合図で頭または足から素早く帰塁する',",
"                coachFocus: '頭の高さを変えずにサイドステップ3歩（最初の目安）でリードし、合図で足から素早く帰塁する（頭から戻るのは、大会の決まりと指導者の確認があるときだけ）',"
],
[
"                label: '段階1 基本：3歩手前からふくらみ、左足で踏む',\n                coachFocus: 'ベースの3歩手前から外へふくらみ、ベースの「内側の角」を左足で踏んで最短距離を走る',",
"                label: '段階1 基本：手前からふくらみ、内側の角を踏む',\n                coachFocus: 'ベースの3歩ほど手前（目安。足の速さで変える）から外へふくらみ、ベースの「内側の角」を踏んで（左足で踏めるとよい）最短距離を走る',"
],
[
"                buddyWatch: '待っている子は「ベースの3歩手前からふくらめているか」を見る',",
"                buddyWatch: '待っている子は「ベースの手前からふくらめているか」を見る',"
],
[
"                coachFocus: '投げる前に1人の球数を決め（例：20球）、捕手が構えたミットへ同じフォームで投げる',",
"                coachFocus: '投げる前に、学年・前日までの投球・次の試合の予定を見て1人の球数を決め（例：高学年で20球。大会の上限を練習の目標にしない）、捕手が構えたミットへ同じフォームで投げる',"
],
[
"                coachFocus: '防具を着けて低く構え、近い距離から投げてもらったボールを、ミットを動かさずに捕る（捕ったら1秒止める）',",
"                coachFocus: '防具（マスク・ヘルメット・プロテクター・レガース・ファウルカップ）を着けて低く構え、近い距離から投げてもらったボールを、ミットを動かさずに捕る（捕ったら1秒止める）',"
],
[
"                coachFocus: '近い距離からのワンバウンドを、ひざを地面について体の正面で止め、前に落とす',",
"                coachFocus: '近い距離からの柔らかいボールのワンバウンドを、あごを引き、背中を丸め、ひざを地面について、ひざの間をミットでふさいで体の正面で止め、前に落とす',"
],
[
"                coachFocus: '【高学年向け】捕ったらその場でタッチの形（走者に触る動き）を入れてから次へ投げる。投げたあとは、次の塁のカバーへ走る',",
"                coachFocus: '【高学年向け】捕ったらその場でタッチの形（走者に触る動き）を入れてから次へ投げる。投げたあとは、送球がそれたときに備えて、投げた先の塁の後ろへ回る',"
],
[
"                coachFocus: '転がった向きを見て、捕る子が「オーライ！」、ほかの子が「一つ！」と送球先を声で伝える。一塁へは二塁手（いなければコーチ）がカバーに入る',",
"                coachFocus: '転がった向きを見て、捕る子が「オーライ！」、ほかの子が「一つ！」と送球先を声で伝える。一塁へは二塁手（いなければコーチ）がカバーに入る。三塁手が前に出たら三塁には遊撃手が、捕手が前に出たら本塁には投手（いなければコーチ）が入る',"
],
[
"                coachFocus: '【高学年向け】コーチが当てる場所と強さを毎回変え、打者走者役が二塁を狙って走る。走者より先に、中継を通して二塁へ返す',",
"                coachFocus: '【高学年向け】コーチが当てる場所と強さを毎回変え、打者走者役が二塁を狙って走る。走者より先に、中継を通して二塁へ返す（前の塁に走者を置くときは、中継役の声で返す塁を決める）',"
],
[
"                coachFocus: '【高学年向け】本塁から二塁へ投げる。一塁走者役がスタートし、二塁に入った子がタッチする。ワンバウンドでもよいので、低く強く投げる。1人の本数を決めておく（例：5本）',",
"                coachFocus: '【高学年向け】本塁から二塁へ投げる。一塁走者役がスタートし、二塁に入った子（ショートかセカンド。投げる前に決める）がタッチする。センター役は二塁の後ろへ回る。ワンバウンドでもよいので、低く強く投げる。1人の本数を決めておく（例：5本）',"
],
[
"        'rotBalanceResult.5': '✅ 最適バランス',\n        'rotBalanceResult.6': '運動・技術・肩肘負荷が分散されています。全ローテーションを通しても集中力とフォームの質を保てる構成です。',",
"        'rotBalanceResult.5': '✅ 重なりなし（目安）',\n        'rotBalanceResult.6': 'ドリルの目安では、運動・技術・肩肘の負荷が分かれています。実際の負担は、分数・回数・学年・前日までの投球で変わるので、選手の様子を見て決めてください。',"
],
[
"        'posBalanceResult.6': '✅ 最適バランス',\n        'posBalanceResult.7': 'どの組でも、肩肘の負荷が高いメニューが重なっていません。',",
"        'posBalanceResult.6': '✅ 重なりなし（目安）',\n        'posBalanceResult.7': 'ドリルの目安では、どの組でも肩肘の負荷が高いメニューが重なっていません。実際の負担は、分数・回数・学年・前日までの投球で変わります。',"
],
[
"        'renderPosBalance.6': '✅ 最適バランス：',\n        'renderPosBalance.7': 'どの組でも、肩肘の負荷が高いメニューが重なっていません。',",
"        'renderPosBalance.6': '✅ 重なりなし（目安）：',\n        'renderPosBalance.7': 'ドリルの目安では、どの組でも肩肘の負荷が高いメニューが重なっていません。実際の負担は、分数・回数・学年・前日までの投球で変わります。',"
],
[
"            drills: [createDrillEntry('catcher_blocking', 1, 20), createDrillEntry('pitcher_pickoff_fielding', 2, 20), createDrillEntry('bunt_defense', 1, 20)] },",
"            drills: [createDrillEntry('pitcher_pickoff_fielding', 2, 20), createDrillEntry('catcher_blocking', 1, 20), createDrillEntry('bunt_defense', 1, 20)] },"
],
[
"            drills: [createDrillEntry('fly_ball_dropstep', 2, 20), createDrillEntry('cushion_ball', 1, 20), createDrillEntry('relay_play', 1, 20)] }",
"            drills: [createDrillEntry('cushion_ball', 1, 20), createDrillEntry('fly_ball_dropstep', 2, 20), createDrillEntry('relay_play', 1, 20)] }"
]
],
"/CoachSync/index.html": [
[
"    <div id=\"dt-series\" data-version=\"1.12\" data-updated=\"2027-01-01\"></div>",
"    <div id=\"dt-series\" data-version=\"1.13\" data-updated=\"2027-01-02\"></div>"
]
],
"/CoachSync/data/en/text.js": [
[
"    attack: 'Play aggressive — don\\'t fear mistakes, always take the step forward',\n    lowgrade: 'Use good form and have fun calling out loud',",
"    attack: 'Get a quick first step to the ball, and block balls you can\\'t catch in front of you (play aggressive)',\n    lowgrade: 'Pick one good-form point, and cheer each other on when you get it',"
],
[
"    lowgrade: { name: 'Ages 6–8', desc: 'Mostly Step 1, 10 minutes per rotation, drills that are light on the arm' },\n    small: { name: 'Small team', desc: '2 groups, 30 minutes each of fielding and hitting' },",
"    lowgrade: { name: 'Ages 6–8', desc: 'Mostly Step 1, 10 minutes per rotation, drills with fewer throws' },\n    small: { name: 'Small team', desc: '2 groups, 30 minutes each of fielding and hitting. Take a water break partway, and set reps per player (e.g., 10 grounders, 10 swings) before switching' },"
],
[
"    defense: { name: 'Defense day', desc: 'Fielding only, by position (battery, infield, outfield)' },\n    batting: { name: 'Hitting day', desc: 'Mostly tee work and bunting. Watch where batted balls go' }",
"    defense: { name: 'Defense day', desc: 'Fielding only, by position (battery, infield, outfield). Put a non-throwing drill between throwing drills, and set each player\\'s throw count first' },\n    batting: { name: 'Hitting day', desc: 'Mostly tee work and bunting. Set reps per player (e.g., sets of 10) before switching, and watch where batted balls go' }"
],
[
"          label: 'Step 1 Basics: hands up, wait turned sideways',\n          coachFocus: 'The relay player lines up between the thrower and the target, raises both hands over the head, and calls for the ball turned sideways',\n          coachNg: 'Waiting while facing the thrower (the throw to the next base takes longer)',",
"          label: 'Step 1 Basics: call with hands up, turn sideways before the catch',\n          coachFocus: 'The relay player lines up between the thrower and the target, faces the thrower, and calls for the ball with both hands over the head. Just before the catch, open up toward the glove side and turn sideways',\n          coachNg: 'Still facing straight on right up to the catch, never turning sideways (the throw to the next base takes longer)',"
],
[
"          coachFocus: 'Keep looking at the tee for 1 second after contact, and drive a hard line drive up the middle',",
"          coachFocus: 'Keep looking at the tee for 1 second after contact, and drive a hard line drive up the middle. Hit into the net; whoever sets the ball steps back out of bat range after setting it. Keep everyone out of where batted balls go',"
],
[
"          coachFocus: 'Swing relaxed at 70% effort, finish all the way through, and get right back into the stance',",
"          coachFocus: 'Swing relaxed at 70% effort, finish all the way through, and get right back into the stance. The tosser stands diagonally in front, behind a protective screen, and the batter hits into the net',"
],
[
"          coachFocus: 'Hold the bat at eye level and adjust height by bending the knees, not by moving the hands',",
"          coachFocus: 'Hold the bat at eye level and adjust height by bending the knees, not by moving the hands. The pitcher tosses lightly from behind a protective screen, and keep everyone out of where the bunts roll',"
],
[
"          label: 'Step 3 Game-like: time 10 round trips',\n          coachFocus: 'Partners make 10 throws in a row with no bounce and time it (start over after an error)',",
"          label: 'Step 3 Game-like: 10 throws for accuracy and time',\n          coachFocus: 'Partners make 10 throws and count how many hit the chest, plus the time (no starting over; up to 15 throws per player)',"
],
[
"          coachFocus: 'Take a lead with 3 side shuffles without changing head height, and get back quickly on the signal, head-first or feet-first',",
"          coachFocus: 'Take a lead with 3 side shuffles (a starting guide) without changing head height, and get back quickly feet-first on the signal (head-first only if your league allows it and the coach has checked)',"
],
[
"          label: 'Step 1 Basics: start your curve 3 steps early, touch with the left foot',\n          coachFocus: 'Start curving out 3 steps before the base, touch the inside corner of the base with the left foot, and take the shortest path',",
"          label: 'Step 1 Basics: curve out early, touch the inside corner',\n          coachFocus: 'Start curving out about 3 steps before the base (a guide; adjust for speed), touch the inside corner of the base (the left foot if you can), and take the shortest path',"
],
[
"          buddyWatch: 'Waiting kids watch: \"Did they start the curve 3 steps before the base?\"',",
"          buddyWatch: 'Waiting kids watch: \"Did they start the curve before the base?\"',"
],
[
"          coachFocus: 'Set each pitcher\\'s count before starting (e.g., 20 pitches) and throw to the catcher\\'s glove with the same delivery',",
"          coachFocus: 'Set each pitcher\\'s count before starting, based on age, recent pitching, and the next game (e.g., 20 pitches for ages 9+; don\\'t make the game limit a practice target) and throw to the catcher\\'s glove with the same delivery',"
],
[
"          coachFocus: 'In full gear, set up low and catch balls tossed from close range without moving the glove (hold it 1 second after the catch)',",
"          coachFocus: 'In full gear (mask, helmet, chest protector, shin guards, cup), set up low and catch balls tossed from close range without moving the glove (hold it 1 second after the catch)',"
],
[
"          coachFocus: 'On bounced balls from close range, drop the knees to the ground, block in front of the body, and keep the ball in front',",
"          coachFocus: 'On soft bounced balls from close range, tuck the chin, round the back, drop the knees to the ground, close the gap between the knees with the glove, block in front of the body, and keep the ball in front',"
],
[
"          coachFocus: '[Ages 9+] After the catch, make a tag motion (as if touching a runner) before throwing to the next base. After throwing, run to cover the next base',",
"          coachFocus: '[Ages 9+] After the catch, make a tag motion (as if touching a runner) before throwing to the next base. After throwing, get behind the base you threw to, in case the throw gets away',"
],
[
"          coachFocus: 'Read where the ball is rolling: the fielder calls \"I got it!\" and the others call \"One!\" to give the base. The second baseman (or the coach if there isn\\'t one) covers first',",
"          coachFocus: 'Read where the ball is rolling: the fielder calls \"I got it!\" and the others call \"One!\" to give the base. The second baseman (or the coach if there isn\\'t one) covers first. If the third baseman charges, the shortstop covers third; if the catcher comes out, the pitcher (or the coach) covers home',"
],
[
"          coachFocus: '[Ages 9+] The coach changes where and how hard the ball hits the fence each time, and a batter-runner tries for second. Get the ball to second through the cutoff before the runner',",
"          coachFocus: '[Ages 9+] The coach changes where and how hard the ball hits the fence each time, and a batter-runner tries for second. Get the ball to second through the cutoff before the runner (when a runner is placed on an earlier base, the cutoff calls which base to throw to)',"
],
[
"          coachFocus: '[Ages 9+] Throw from home to second. A runner takes off from first, and the player covering second makes the tag. Throw low and hard — a one-hopper is fine. Set the number of reps per player in advance (e.g., 5)',",
"          coachFocus: '[Ages 9+] Throw from home to second. A runner takes off from first, and the player covering second (shortstop or second baseman, decided before the pitch) makes the tag. The center fielder gets behind second. Throw low and hard — a one-hopper is fine. Set the number of reps per player in advance (e.g., 5)',"
]
],
"/CoachSync/data/en/ui.js": [
[
"  'rotBalanceResult.5': '✅ Well balanced',\n  'rotBalanceResult.6': 'Activity, skills and arm load are spread out. Players can keep their focus and form through every rotation.',",
"  'rotBalanceResult.5': '✅ No overlap (guide)',\n  'rotBalanceResult.6': 'By the drill guides, activity, skills and arm load are spread out. Real load depends on minutes, reps, age and recent pitching, so watch your players and decide.',"
],
[
"  'posBalanceResult.6': '✅ Well balanced',\n  'posBalanceResult.7': 'No group has overlapping menus with a high arm load.',",
"  'posBalanceResult.6': '✅ No overlap (guide)',\n  'posBalanceResult.7': 'By the drill guides, no group has overlapping menus with a high arm load. Real load depends on minutes, reps, age and recent pitching.',"
],
[
"  'renderPosBalance.6': '✅ Well balanced:',\n  'renderPosBalance.7': 'No group has overlapping menus with a high arm load.',",
"  'renderPosBalance.6': '✅ No overlap (guide):',\n  'renderPosBalance.7': 'By the drill guides, no group has overlapping menus with a high arm load. Real load depends on minutes, reps, age and recent pitching.',"
]
],
"/CoachSync/data/es/text.js": [
[
"    attack: 'Juega con decisión: sin miedo a equivocarte, siempre un paso hacia adelante',\n    lowgrade: 'Buena técnica y diversión cantando en voz alta',",
"    attack: 'Primer paso rápido hacia la bola, y bloquea delante del cuerpo la que no puedas atrapar (juega con decisión)',\n    lowgrade: 'Elige un punto de buena técnica y anímense en voz alta cuando lo logren',"
],
[
"    lowgrade: { name: '6 a 8 años', desc: 'Sobre todo el Paso 1, 10 minutos por rotación, ejercicios con poca carga para el brazo' },\n    small: { name: 'Equipo pequeño', desc: '2 grupos, 30 minutos de defensa y 30 de bateo' },",
"    lowgrade: { name: '6 a 8 años', desc: 'Sobre todo el Paso 1, 10 minutos por rotación, ejercicios con pocos tiros' },\n    small: { name: 'Equipo pequeño', desc: '2 grupos, 30 minutos de defensa y 30 de bateo. Haz una pausa para tomar agua a mitad, y fija las repeticiones por jugador (por ejemplo, 10 rodados, 10 swings) antes de cambiar' },"
],
[
"    defense: { name: 'Día de defensa', desc: 'Solo defensa, por posición (batería, cuadro, jardines)' },\n    batting: { name: 'Día de bateo', desc: 'Sobre todo tee y toques de bola. Cuidado con hacia dónde van los batazos' }",
"    defense: { name: 'Día de defensa', desc: 'Solo defensa, por posición (batería, cuadro, jardines). Pon un ejercicio sin tiros entre los ejercicios con tiros, y fija antes cuántos tiros hace cada jugador' },\n    batting: { name: 'Día de bateo', desc: 'Sobre todo tee y toques de bola. Fija las repeticiones por jugador (por ejemplo, series de 10) antes de cambiar, y cuidado con hacia dónde van los batazos' }"
],
[
"          label: 'Paso 1 Base: manos arriba, espera de lado',\n          coachFocus: 'El cortador se pone en línea entre quien tira y el objetivo, sube las dos manos por encima de la cabeza y pide la bola de lado',\n          coachNg: 'Esperar de frente a quien tira (el tiro a la siguiente base tarda más)',",
"          label: 'Paso 1 Base: pide con las manos arriba y ponte de lado antes de atrapar',\n          coachFocus: 'El cortador se pone en línea entre quien tira y el objetivo, mira a quien tira y pide la bola con las dos manos por encima de la cabeza. Justo antes de atrapar, ábrete hacia el lado del guante y ponte de lado',\n          coachNg: 'Seguir de frente hasta atrapar, sin ponerse de lado (el tiro a la siguiente base tarda más)',"
],
[
"          coachFocus: 'Sigue mirando el tee 1 segundo después del contacto y conecta una línea fuerte hacia el centro',",
"          coachFocus: 'Sigue mirando el tee 1 segundo después del contacto y conecta una línea fuerte hacia el centro. Batea hacia la red; quien pone la bola se aleja fuera del alcance del bate después de ponerla. No pongas a nadie donde van los batazos',"
],
[
"          coachFocus: 'Haz el swing relajado al 70 %, termina completo y vuelve enseguida a la posición de bateo',",
"          coachFocus: 'Haz el swing relajado al 70 %, termina completo y vuelve enseguida a la posición de bateo. Quien lanza el toss se pone en diagonal adelante, detrás de una red de protección, y quien batea le pega hacia la red',"
],
[
"          coachFocus: 'Pon el bate a la altura de tus ojos y ajusta la altura doblando las rodillas, no moviendo las manos',",
"          coachFocus: 'Pon el bate a la altura de tus ojos y ajusta la altura doblando las rodillas, no moviendo las manos. Quien lanza tira suave desde detrás de una red de protección, y no pongas a nadie hacia donde rueda el toque',"
],
[
"          label: 'Paso 3 Juego: toma el tiempo de 10 idas y vueltas',\n          coachFocus: 'Los compañeros hacen 10 tiros seguidos sin bote y toman el tiempo (si hay un error, vuelven a empezar)',",
"          label: 'Paso 3 Juego: 10 tiros, precisión y tiempo',\n          coachFocus: 'Los compañeros hacen 10 tiros y cuentan cuántos llegan al pecho, y el tiempo (sin volver a empezar; hasta 15 tiros por jugador)',"
],
[
"          coachFocus: 'Despega con 3 pasos laterales sin cambiar la altura de la cabeza y, con la señal, regresa rápido a la base, de cabeza o de pie',",
"          coachFocus: 'Despega con 3 pasos laterales (una primera guía) sin cambiar la altura de la cabeza y, con la señal, regresa rápido a la base de pie (de cabeza solo si tu liga lo permite y el coach lo revisó)',"
],
[
"          label: 'Paso 1 Base: empieza la curva 3 pasos antes, pisa con el pie izquierdo',\n          coachFocus: 'Empieza a abrir la curva 3 pasos antes de la base, pisa la esquina de adentro con el pie izquierdo y toma el camino más corto',",
"          label: 'Paso 1 Base: abre la curva antes y pisa la esquina de adentro',\n          coachFocus: 'Empieza a abrir la curva unos 3 pasos antes de la base (una guía; cámbiala según tu velocidad), pisa la esquina de adentro (con el pie izquierdo si puedes) y toma el camino más corto',"
],
[
"          buddyWatch: 'Quienes esperan miran: “¿Empezó la curva 3 pasos antes de la base?”',",
"          buddyWatch: 'Quienes esperan miran: “¿Empezó la curva antes de la base?”',"
],
[
"          coachFocus: 'Fija el conteo de lanzamientos de cada lanzador antes de empezar (por ejemplo, 20 lanzamientos) y lanza al guante del receptor con la misma mecánica',",
"          coachFocus: 'Fija el conteo de lanzamientos de cada lanzador antes de empezar, según la edad, lo que lanzó los días anteriores y el próximo juego (por ejemplo, 20 lanzamientos para 9 años o más; no uses el límite del torneo como meta de práctica) y lanza al guante del receptor con la misma mecánica',"
],
[
"          coachFocus: 'Con todo el equipo puesto, ponte bajo y atrapa bolas lanzadas de cerca sin mover el guante (déjalo quieto 1 segundo después de atrapar)',",
"          coachFocus: 'Con todo el equipo puesto (careta, casco, peto, espinilleras y protector), ponte bajo y atrapa bolas lanzadas de cerca sin mover el guante (déjalo quieto 1 segundo después de atrapar)',"
],
[
"          coachFocus: 'Con bolas que botan, lanzadas de cerca, baja las rodillas al suelo, bloquea delante del cuerpo y deja la bola enfrente',",
"          coachFocus: 'Con bolas blandas que botan, lanzadas de cerca, mete la barbilla, curva la espalda, baja las rodillas al suelo, tapa con el guante el hueco entre las rodillas, bloquea delante del cuerpo y deja la bola enfrente',"
],
[
"          coachFocus: '[9 años o más] Después de atrapar, haz el movimiento de tocar (como si tocaras a un corredor) antes de tirar a la siguiente base. Después de tirar, corre a cubrir la siguiente base',",
"          coachFocus: '[9 años o más] Después de atrapar, haz el movimiento de tocar (como si tocaras a un corredor) antes de tirar a la siguiente base. Después de tirar, ponte detrás de la base a la que tiraste, por si el tiro se escapa',"
],
[
"          coachFocus: 'Lee hacia dónde rueda la bola: quien fildea canta “¡Mía!” y los demás cantan “¡Primera!” para indicar la base. La segunda base (o el coach si no hay) cubre primera',",
"          coachFocus: 'Lee hacia dónde rueda la bola: quien fildea canta “¡Mía!” y los demás cantan “¡Primera!” para indicar la base. La segunda base (o el coach si no hay) cubre primera. Si tercera base sale al frente, el campocorto cubre tercera; si el receptor sale, el lanzador (o el coach) cubre home',"
],
[
"          coachFocus: '[9 años o más] El coach cambia dónde y qué tan fuerte pega la bola en la barda cada vez, y un bateador-corredor intenta llegar a segunda. Lleva la bola a segunda, por el cortador, antes que el corredor',",
"          coachFocus: '[9 años o más] El coach cambia dónde y qué tan fuerte pega la bola en la barda cada vez, y un bateador-corredor intenta llegar a segunda. Lleva la bola a segunda, por el cortador, antes que el corredor (si pones un corredor en una base anterior, el cortador dice a qué base tirar)',"
],
[
"          coachFocus: '[9 años o más] Tira de home a segunda. Un corredor sale desde primera, y quien cubre segunda hace el toque. Tira bajo y fuerte: un bote está bien. Fija antes cuántas repeticiones hace cada jugador (por ejemplo, 5)',",
"          coachFocus: '[9 años o más] Tira de home a segunda. Un corredor sale desde primera, y quien cubre segunda (campocorto o segunda base, decidido antes del lanzamiento) hace el toque. El jardinero central se pone detrás de segunda. Tira bajo y fuerte: un bote está bien. Fija antes cuántas repeticiones hace cada jugador (por ejemplo, 5)',"
]
],
"/CoachSync/data/es/ui.js": [
[
"  'rotBalanceResult.5': '✅ Bien equilibrado',\n  'rotBalanceResult.6': 'La actividad, las habilidades y la carga del brazo están repartidas. Los jugadores pueden mantener la concentración y la técnica en todas las rotaciones.',",
"  'rotBalanceResult.5': '✅ Sin choques (guía)',\n  'rotBalanceResult.6': 'Según las guías de los ejercicios, la actividad, las habilidades y la carga del brazo están repartidas. La carga real depende de los minutos, las repeticiones, la edad y lo lanzado antes, así que mira a tus jugadores y decide.',"
],
[
"  'posBalanceResult.6': '✅ Bien equilibrado',\n  'posBalanceResult.7': 'Ningún grupo junta ejercicios con mucha carga del brazo.',",
"  'posBalanceResult.6': '✅ Sin choques (guía)',\n  'posBalanceResult.7': 'Según las guías de los ejercicios, ningún grupo junta ejercicios con mucha carga del brazo. La carga real depende de los minutos, las repeticiones, la edad y lo lanzado antes.',"
],
[
"  'renderPosBalance.6': '✅ Bien equilibrado:',\n  'renderPosBalance.7': 'Ningún grupo junta ejercicios con mucha carga del brazo.',",
"  'renderPosBalance.6': '✅ Sin choques (guía):',\n  'renderPosBalance.7': 'Según las guías de los ejercicios, ningún grupo junta ejercicios con mucha carga del brazo. La carga real depende de los minutos, las repeticiones, la edad y lo lanzado antes.',"
]
],
"/CoachSync/en/index.html": [
[
"    <div id=\"dt-series\" data-version=\"1.12\" data-updated=\"2027-01-01\"></div>",
"    <div id=\"dt-series\" data-version=\"1.13\" data-updated=\"2027-01-02\"></div>"
]
],
"/CoachSync/es/index.html": [
[
"    <div id=\"dt-series\" data-version=\"1.12\" data-updated=\"2027-01-01\"></div>",
"    <div id=\"dt-series\" data-version=\"1.13\" data-updated=\"2027-01-02\"></div>"
]
]
};
function patchBaseline(pathname, body) {
  const fixes = AUDIT_FIXES[pathname.endsWith("/") ? pathname + "index.html" : pathname];
  if (!body || !fixes) return body;
  let t = body.toString("utf8");
  for (const [from, to] of fixes) if (!t.includes(to) && t.includes(from)) t = t.replace(from, to);
  return Buffer.from(t, "utf8");
}

function baselineFile(baseRef, pathname) {
  let rel = decodeURIComponent(pathname.slice(1));
  if (rel.endsWith("/")) rel += "index.html";
  try {
    return execFileSync("git", ["show", `${baseRef}:${rel}`], { cwd: ROOT, maxBuffer: 64 * 1024 * 1024 });
  } catch {
    return null;
  }
}

// 同じ乱数・同じ時刻にする（ドリルの行の id などが乱数から作られるため）
async function newPage(browser) {
  const context = await browser.newContext({ timezoneId: "Asia/Tokyo", viewport: { width: 375, height: 844 }, serviceWorkers: "block" });
  await context.addInitScript(() => {
    let seed = 12345;
    Math.random = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
    localStorage.clear();
  });
  const page = await context.newPage();
  await page.clock.setFixedTime(NOW);
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  return { context, page, errors };
}

async function capture(page, url) {
  await page.goto(url);
  await page.waitForFunction(() => typeof applySample === "function" && document.querySelector("#station-cards, main"));
  return page.evaluate(async () => {
    const wait = () => new Promise(r => setTimeout(r, 30));
    // 画面の HTML（段階1で <script> と <style> を別のファイルに移したので、それらを外して比べる。
    // 知らせ（トースト）は消えるまでの時間で残ったり消えたりするので外す）
    // 段階4d で足した言語の切りかえ（#menu-langs）は比べない
    // 段階3a で付けた文の key の印（data-i18n・data-i18n-attr）も外して比べる
    const bodyHtml = () => { const c = document.body.cloneNode(true); c.querySelectorAll("script, style, #toast-container > *, #menu-langs").forEach(x => x.remove()); c.querySelectorAll("[data-i18n], [data-i18n-attr]").forEach(x => { x.removeAttribute("data-i18n"); x.removeAttribute("data-i18n-attr"); }); return c.innerHTML.replace(/ data-i18n(?:-attr)?="[^"]*"/g, "").replace(/\n\s*\n/g, "\n"); };
    const out = { start: document.body.innerText, cases: {} };
    let copied = null;
    window.copyTextFallback = text => { copied = text; };
    const ids = SAMPLES.map(x => x.id);
    for (const id of ids) {
      for (const layout of ["rotation", "position", "level"]) {
        applySample(id, true);
        await wait();
        if (layout !== "rotation") { setLayout(layout); await wait(); }
        // 標準の見本では、班・組を4つにした画面も見る（4つ目の班・組の名前とコーチ名）
        if (id === "standard") {
          const sel = document.getElementById(layout === "rotation" ? "station-count" : "group-count");
          sel.value = "4"; sel.dispatchEvent(new Event("change")); await wait();
        }
        const c = {};
        c.screen = bodyHtml();
        openBriefingModal(); await wait();
        c.sheet = document.getElementById("briefing-sheet").innerHTML;
        closeBriefingModal(); await wait();
        copied = null; copyLineText(); c.line = copied;
        openAiModal(); await wait();
        document.getElementById("ai-grade").value = "low";
        document.getElementById("ai-players").value = "14";
        document.getElementById("ai-ask").value = "待ち時間を減らしたい";
        refreshAiText();
        c.ai = document.getElementById("ai-text").value;
        document.getElementById("ai-mask").checked = false; refreshAiText();
        c.aiShown = document.getElementById("ai-text").value;
        document.getElementById("ai-mask").checked = true;
        closeAiModal(); await wait();
        out.cases[id + "/" + layout] = c;
      }
    }
    // 保存したプラン：評価を付けて保存し、一覧を開く
    applySample("standard", true); await wait();
    document.querySelector(".rating-btn").click(); await wait();
    out.ratingScreen = document.getElementById("rating-buttons").outerHTML;
    saveCurrentPlan(); await wait();
    openSavedPlansModal(); await wait();
    out.savedList = bodyHtml();
    out.saved = localStorage.getItem("coachsync_saved_plans_v1");
    // BaseballDecode から届いたドリル（段階3c）：確かめる画面と、足したあとの画面・A4シート・LINE用の文・AI相談の文
    const bdItems = [
      { id: "bat-001", name: "体の開きを抑えるティー", cat: "打撃", goal: "前の肩を残して打つ", fit: "all", arm: 1 },
      { id: "pit-003", name: "けん制の足の運び", cat: "投手", goal: "プレートを外す足を速く", fit: "battery", arm: 2 }
    ];
    for (const layout of ["rotation", "position", "level"]) {
      applySample("standard", true); await wait();
      if (layout !== "rotation") { setLayout(layout); await wait(); }
      openBdModal(bdItems); await wait();
      const bd = { modal: bodyHtml() };
      addBdDrills(); await wait();
      bd.screen = bodyHtml();
      openBriefingModal(); await wait();
      bd.sheet = document.getElementById("briefing-sheet").innerHTML;
      closeBriefingModal(); await wait();
      copied = null; copyLineText(); bd.line = copied;
      openAiModal(); await wait();
      document.getElementById("ai-mask").checked = false; refreshAiText();
      bd.ai = document.getElementById("ai-text").value;
      document.getElementById("ai-mask").checked = true;
      closeAiModal(); await wait();
      out.cases["bd/" + layout] = bd;
    }
    // 知らせ（トースト）・確認の画面・保存の知らせの帯の文（段階3b）。いろいろな操作をして、出た文を順に集める
    const msgs = [];
    window.showToast = (m, err) => msgs.push("toast" + (err ? "!" : "") + "：" + m);
    window.openConfirm = o => { msgs.push("confirm：" + [o.title, o.body, o.ok].join(" ｜ ")); if (o.onOk) o.onOk(); };
    const step = async (name, fn) => { msgs.push("# " + name); try { fn(); } catch (e) { msgs.push("例外：" + e.message); } await wait(); };
    await step("見本", () => SAMPLES.forEach(x => applySample(x.id)));
    for (const v of ["rotation", "position", "level"]) await step("組み方 " + v, () => { setLayout(v); applySample("standard"); });
    await step("テーマ", () => setThemePreset("speed"));
    await step("ローテのドリル", () => { setLayout("rotation"); changeStationDrill(0, "bunt_control"); changeStationStep(0, 3); });
    for (const v of ["position", "level"]) await step("組のドリル " + v, () => { setLayout(v); addGroupDrill(0); changeGroupDrill(0, 0, "rundown"); changeGroupStep(0, 0, 2); removeGroupDrill(0, 0); });
    await step("見本を開く（変更あり）", () => chooseSample("rain"));
    await step("保存", () => saveCurrentPlan());
    await step("同じ内容を保存", () => saveCurrentPlan());
    await step("保存したプランを開く", () => { setThemePreset("attack"); restoreSavedPlan(0); });
    await step("保存したプランを消す", () => deleteSavedPlan(0));
    await step("読めないデータ", () => { localStorage.setItem("coachsync_saved_plans_v1", "{壊れた"); updateStorageBanner(); msgs.push("帯：" + document.getElementById("storage-banner").innerText); saveCurrentPlan(); clearBrokenPlans(); updateStorageBanner(); });
    out.msgs = msgs;
    return out;
  });
}

test("CoachSync の日本語版が、main の版と同じ", { timeout: 5 * 60 * 1000 }, async () => {
  const baseRef = process.env.GITHUB_REF === "refs/heads/main" ? "HEAD^" : `origin/${process.env.GITHUB_BASE_REF || "main"}`;
  const currentServer = await startServer(ROOT);
  const current = `http://127.0.0.1:${currentServer.address().port}/CoachSync/`;
  const baselineServer = http.createServer((req, res) => {
    const pathname = new URL(req.url, "http://localhost").pathname;
    const body = pathname.startsWith("/CoachSync/") ? patchBaseline(pathname, baselineFile(baseRef, pathname)) : null;
    if (pathname.startsWith("/CoachSync/") && !body) { res.writeHead(404); res.end(); return; }
    if (body) {
      const ext = (pathname.endsWith("/") ? ".html" : pathname.slice(pathname.lastIndexOf("."))).toLowerCase();
      res.writeHead(200, { "content-type": TYPES[ext] || "application/octet-stream" });
      res.end(body);
      return;
    }
    // CoachSync の外（shared/ など）は今の版から出す
    http.get(`http://127.0.0.1:${currentServer.address().port}${req.url}`, r => { res.writeHead(r.statusCode, r.headers); r.pipe(res); });
  });
  await new Promise(r => baselineServer.listen(0, "127.0.0.1", r));
  const baseline = `http://127.0.0.1:${baselineServer.address().port}/CoachSync/`;
  const browser = await chromium.launch();
  try {
    const a = await newPage(browser), b = await newPage(browser);
    const before = await capture(a.page, baseline);
    const after = await capture(b.page, current);
    assert.deepEqual(b.errors, [], "今の版でブラウザのエラー");

    // 保存：評価だけ、前の版の表示の文を固定の値に読みかえて比べる
    const beforeSaved = JSON.parse(before.saved), afterSaved = JSON.parse(after.saved);
    assert.equal(afterSaved[0].rating, "hit", "評価は固定の値で保存する");
    // 段階4a：保存日時を時刻の数（savedAtMs）でも持つようにした。表示の文（savedAt）は前と同じ。数は保存した瞬間で変わるので比べない
    afterSaved.forEach(p => { assert.equal(typeof p.savedAtMs, "number", "savedAtMs は時刻の数"); delete p.savedAtMs; });
    beforeSaved.forEach(p => { delete p.savedAtMs; });
    beforeSaved.forEach(p => { if (p.rating) p.rating = OLD_RATING[p.rating] ?? p.rating; });
    assert.deepEqual(afterSaved, beforeSaved, "保存したプランの中身");
    // 評価のボタン：data-val と onclick の値だけが変わる
    // 段階2：全体テーマの見本のボタンは、文ではなく key（CS_TEXT の themes）を渡すようにした
    const THEME_KEY = { "スピードの中で正確に処理する（捕ってから1・2のリズム）": "speed", "一歩目の反応を早くし、仲間へ具体的な声を届ける": "firstStep", "失敗を恐れず「攻めの姿勢（前への一歩）」を徹底する": "attack" };
    const fixTheme = html => html.replace(/setThemePreset\('([^']*)'\)/g, (m, t) => `setThemePreset('${THEME_KEY[t] || t}')`);
    const fix = html => fixTheme(html).replace(/'◎ 狙い通り達成'|"◎ 狙い通り達成"|'○ 概ね良好'|"○ 概ね良好"|'△ 要継続反復'|"△ 要継続反復"/g, m => m[0] + OLD_RATING[m.slice(1, -1)] + m[0]).replace(/<!-- 評価：[^>]*-->/g, "").replace(/ data-i18n(?:-attr)?="[^"]*"/g, "");
    // ↑ 段階3a の文の key の印は、場所の図を写した A4シートなどにも入るので、どこでも外して比べる
    // Issue #232：ロゴの塁の点き方（三塁と本塁）を変えた。見出しと印刷の印のロゴ、その説明のコメントは比べない
    const dropLogo = html => html.replace(/<svg class="cs-(?:logo|credit-mark)"[\s\S]*?<\/svg>/g, "<svg-logo>").replace(/<!-- ロゴ（DUGOUTTOOLS\.md §3）[^>]*-->/g, "");
    const strip = o => typeof o === "string" ? dropLogo(fix(o)) : Array.isArray(o) ? o.map(strip) : o && typeof o === "object" ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, strip(v)])) : o;
    delete before.saved; delete after.saved;
    const b2 = dropUpdated(strip(before)), a2 = dropUpdated(strip(after)); // 更新日は、アプリを変えるたびに変わる
    assert.equal(a2.start, b2.start, "最初の画面の文");
    for (const k of Object.keys(b2.cases)) assert.deepEqual(a2.cases[k], b2.cases[k], k);
    assert.deepEqual(Object.keys(a2.cases), Object.keys(b2.cases));
    assert.equal(a2.ratingScreen, b2.ratingScreen, "評価のボタン");
    assert.equal(a2.savedList, b2.savedList, "保存したプランの一覧");
    assert.deepEqual(a2.msgs, b2.msgs, "知らせ・確認の画面・保存の知らせの帯の文");
    assert.ok(b2.msgs.filter(x => /^toast|^confirm/.test(x)).length > 15, "知らせ・確認の文をいくつも集めた");
    assert.deepEqual(a2.msgs.filter(x => x.startsWith("例外")), [], "操作で例外が出ない");
    await a.context.close(); await b.context.close();
  } finally {
    await browser.close();
    currentServer.close();
    baselineServer.close();
  }
});

test("CoachSync：前の版で保存したプラン（評価が表示の文）を読みこめる。保存は shared/storage.v1.js を使う", { timeout: 2 * 60 * 1000 }, async () => {
  const server = await startServer(ROOT);
  const url = `http://127.0.0.1:${server.address().port}/CoachSync/`;
  const browser = await chromium.launch();
  try {
    const { context, page, errors } = await newPage(browser);
    await page.goto(url);
    await page.waitForFunction(() => typeof applySample === "function");
    const r = await page.evaluate(async () => {
      const wait = () => new Promise(r => setTimeout(r, 30));
      applySample("standard", true); await wait();
      saveCurrentPlan(); await wait();
      const plans = JSON.parse(localStorage.getItem("coachsync_saved_plans_v1"));
      const out = {};
      for (const [old, code] of [["◎ 狙い通り達成", "hit"], ["○ 概ね良好", "good"], ["△ 要継続反復", "again"], ["読めない値", ""]]) {
        plans[0].rating = old;
        localStorage.setItem("coachsync_saved_plans_v1", JSON.stringify(plans));
        openSavedPlansModal(); await wait();
        const label = (document.querySelector("#saved-plans-list, body").innerText.match(/\[[^\]]*\]/) || [""])[0];
        doRestoreSavedPlan(0); await wait();
        out[old] = { rating: appState.rating, pressed: [...document.querySelectorAll(".rating-btn")].filter(x => x.getAttribute("aria-pressed") === "true").map(x => x.dataset.val), label };
      }
      // shared/storage.v1.js を使っている（壊れたデータは消さずに「読めない」として扱う）
      localStorage.setItem("coachsync_saved_plans_v1", "{壊れた");
      out.broken = readSavedPlans();
      out.dt = !!window.DTStorage && typeof STORE === "object" && STORE !== null;
      return out;
    });
    assert.deepEqual(r["◎ 狙い通り達成"], { rating: "hit", pressed: ["hit"], label: "[◎ 狙い通り]" });
    assert.deepEqual(r["○ 概ね良好"], { rating: "good", pressed: ["good"], label: "[○ おおむね良好]" });
    assert.deepEqual(r["△ 要継続反復"], { rating: "again", pressed: ["again"], label: "[△ 次回も継続]" });
    assert.equal(r["読めない値"].rating, "");
    assert.deepEqual(r["読めない値"].pressed, []);
    assert.deepEqual(r.broken, { ok: false, reason: "broken" });
    assert.equal(r.dt, true, "DTStorage で読み書きする");
    assert.deepEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    server.close();
  }
});

// 段階2：ドリル図鑑・練習場所・見本の文が、言語別の表（CS_TEXT）から出る
test("CoachSync：ドリル図鑑と見本の文が表（CS_TEXT）からそろって出る", { timeout: 2 * 60 * 1000 }, async () => {
  const server = await startServer(ROOT);
  const url = `http://127.0.0.1:${server.address().port}/CoachSync/`;
  const browser = await chromium.launch();
  try {
    const { context, page, errors } = await newPage(browser);
    await page.goto(url);
    await page.waitForFunction(() => typeof applySample === "function");
    const r = await page.evaluate(() => {
      const out = [], t = CS_TEXT.ja;
      const stepKeys = "label,coachFocus,coachNg,buddyWatch,buddyVoice";
      for (const d of DRILL_CODE) {
        const x = t.drills[d.id];
        if (!x) { out.push("ドリルの文がない：" + d.id); continue; }
        if (!x.name || !x.skillFocus) out.push("名前・ねらいがない：" + d.id);
        for (const n of [1, 2, 3]) if (!x.steps[n] || Object.keys(x.steps[n]).join(",") !== stepKeys || Object.values(x.steps[n]).some(v => !v)) out.push("段階の文が欠けた：" + d.id + " " + n);
        if (!CATEGORY_KEYS.includes(d.cat)) out.push("カテゴリのコードが違う：" + d.id);
      }
      if (Object.keys(t.drills).length !== DRILL_CODE.length) out.push("表にない id のドリルの文がある");
      for (const k of CATEGORY_KEYS) if (!t.categories[k]) out.push("カテゴリの名前がない：" + k);
      for (const a of FIELD_AREAS) if (!t.areas[a.id] || a.name !== t.areas[a.id]) out.push("練習場所の名前：" + a.id);
      for (const id of SAMPLE_IDS) if (!t.samples[id] || !t.samples[id].name || !t.samples[id].desc) out.push("見本の名前・説明：" + id);
      // 全体テーマの見本のボタン（key を渡す）
      const themes = [];
      for (const b of document.querySelectorAll('[onclick^="setThemePreset("]')) {
        b.click();
        themes.push(document.getElementById("overall-theme").value);
      }
      return { out, themes, drills: DRILL_LIBRARY.length, cats: DRILL_CATEGORIES };
    });
    assert.deepEqual(r.out, []);
    assert.equal(r.drills, 18, "ドリル図鑑は18種類");
    assert.deepEqual(r.cats, ["守備", "打撃", "送球・捕球", "走塁・反応", "バッテリー"]);
    assert.deepEqual(r.themes, ["スピードの中で正確に処理する（捕ってから1・2のリズム）", "一歩目の反応を早くし、仲間へ具体的な声を届ける", "打球へ一歩目を早く出す。捕れない打球は体の前で止める（攻めの姿勢）"]);
    assert.deepEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    server.close();
  }
});

// 段階3a：入口の HTML の日本語の文と属性に、すべて表の key が付いている。表の欠けがない
test("CoachSync：入口の HTML の文がすべて表（UI_STRINGS）から出る", { timeout: 2 * 60 * 1000 }, async () => {
  const server = await startServer(ROOT);
  const url = `http://127.0.0.1:${server.address().port}/CoachSync/`;
  const browser = await chromium.launch();
  try {
    const { context, page, errors } = await newPage(browser);
    await page.goto(url);
    await page.waitForFunction(() => typeof applySample === "function");
    const r = await page.evaluate(async () => {
      const JP = /[\u3040-\u30ff\u3400-\u9fff]/, out = [];
      const src = await (await fetch(location.pathname)).text();
      const doc = new DOMParser().parseFromString(src, "text/html");
      doc.querySelectorAll("script, style, title").forEach(x => x.remove());
      // 文：日本語の文の数と、data-i18n の key の数が合う
      const walk = doc.createTreeWalker(doc.body, NodeFilter.SHOW_ELEMENT);
      for (let el = walk.currentNode; el; el = walk.nextNode()) {
        const n = [...el.childNodes].filter(x => x.nodeType === 3 && JP.test(x.nodeValue)).length;
        const keys = (el.getAttribute("data-i18n") || "").split(" ").filter(Boolean);
        if (n !== keys.length) out.push(`文の key の数が合わない：<${el.tagName.toLowerCase()} id=${el.id}> 文${n}・key${keys.length}`);
        keys.forEach(k => { if (!(k in UI_STRINGS.ja)) out.push("表にない key：" + k); });
        const ak = new Map((el.getAttribute("data-i18n-attr") || "").split(";").filter(Boolean).map(x => [x.slice(0, x.indexOf(":")), x.slice(x.indexOf(":") + 1)]));
        for (const a of el.attributes) {
          if (/^on|^data-i18n/.test(a.name) || !JP.test(a.value)) continue;
          if (!ak.has(a.name)) out.push(`属性に key がない：<${el.tagName.toLowerCase()} id=${el.id}> ${a.name}`);
          else if (UI_STRINGS.ja[ak.get(a.name)] !== a.value) out.push(`属性の文が表と違う：${a.name}`);
        }
      }
      return { out, missing: window.CS_UI_MISSING_STRINGS.slice(), keys: Object.keys(UI_STRINGS.ja).length };
    });
    assert.deepEqual(r.out, []);
    assert.deepEqual(r.missing, [], "表にない key を使った");
    assert.ok(r.keys > 150, "表の項目の数");
    assert.deepEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    server.close();
  }
});

// 段階3b・3c：app.js の中で、日本語の文が残ってよいのは、言語別の表（CS_TEXT・UI_STRINGS）・前の版の評価の読みかえ（RATINGS）と、
// 利用者が入れた日本語の文を読み分ける正規表現（班分けメンバー・名前を伏せる・BaseballDecode のカテゴリ）だけ。コメントは除く。
// 読み分ける正規表現は、段階4で言語ごとの決まりにする（CoachSync/I18N.md）
test("CoachSync：app.js の日本語の文は、表と読み分けの正規表現のほかにない", async () => {
  const fs = await import("node:fs");
  const lines = fs.readFileSync(new URL("../../CoachSync/app.js", import.meta.url), "utf8").split("\n");
  const PARSERS = new Set(["bdFitForCat", "bdArmLoad", "splitMemberNames", "memberCounts", "personNames", "buildAiPlanText", "MEMBER_PARSE"]);
  const TABLES = new Set(["CS_TEXT", "UI_STRINGS", "RATINGS", "CS_LANG_LIST"]);
  // 段階4a から、記号（、・：〜【】（）全角の空白など）も表の外に残さない
  const JP = /[\u3000-\u303f\u3040-\u30ff\u3400-\u9fff\uff00-\uffef]/;
  let top = "", left = [];
  lines.forEach((l, i) => {
    const m = l.match(/^    (?:async\s+)?(?:function\s+(\w+)|const\s+(\w+)|let\s+(\w+))/);
    if (m) top = m[1] || m[2] || m[3];
    const code = l.replace(/^\s*\/\/.*$/, "").replace(/\s\/\/ .*$/, "").replace(/\/\*.*?\*\//g, "").replace(/<!--.*?-->/g, "");
    // 読み分けの関数では、正規表現（/…/）の中の日本語だけを許す
    const rest = PARSERS.has(top) ? code.replace(/\/(?:\\.|\[[^\]]*\]|[^/\n])+\/[gimsuy]*/g, "") : code;
    if (JP.test(rest) && !TABLES.has(top)) left.push(`${i + 1}行目（${top}）：${l.trim().slice(0, 60)}`);
  });
  assert.deepEqual(left, []);
});
