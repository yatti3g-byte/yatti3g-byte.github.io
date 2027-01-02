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
"              }\n            }\n          }\n        }",
"              }\n            }\n          },\n          catch_ball_basics: {\n            name: 'キャッチボールの基本（握り・ステップ・胸へ投げる）',\n            skillFocus: '縫い目に指をかけた握りと、足を踏み出して相手の胸へ投げること',\n            steps: {\n              1: {\n                label: '段階1 基本：近い距離で、縫い目に指をかけて胸へ',\n                coachFocus: '10mほどの近い距離で、縫い目に人差し指と中指をかけて握り、相手の胸へ投げる。1人20球までにし、肩やひじが痛い子は投げない',\n                coachNg: '握りを見ずに投げる／手だけで投げて、胸から大きくそれる',\n                buddyWatch: 'ペアの子は「胸に来たか」を見て、胸に来たら「ナイス！」と言う',\n                buddyVoice: '「胸に来た！」「握りOK！」'\n              },\n              2: {\n                label: '段階2 テンポ：捕ったら足を踏み出して、すぐ投げる',\n                coachFocus: '捕ったらグラブから手へすぐ持ちかえ、投げる方向へ足を踏み出して投げる。距離は少しずつ広げるが、全力では投げない（1人20球まで）',\n                coachNg: '足を止めたまま、腕だけで投げる',\n                buddyWatch: '待っている子は「投げる方へ足を踏み出したか」を見る',\n                buddyVoice: '「ステップ！」「持ちかえ早い！」'\n              },\n              3: {\n                label: '段階3 実戦形式：相手が動いた先へ投げる',\n                coachFocus: '捕る子が左右に2〜3歩動き、投げる子は動いた先の胸へ投げる。投げる量は1人20球まで。終わったら肩を回してクールダウン',\n                coachNg: '相手が動いても、元の場所へ投げる',\n                buddyWatch: '捕る子が「ここ！」と手を上げ、投げる子に場所を知らせる',\n                buddyVoice: '「ここ！」「ナイス送球！」'\n              }\n            }\n          },\n          cover_backup: {\n            name: 'カバーとバックアップ（打球ごとに、だれがどこへ）',\n            skillFocus: 'ボールに関係ない人も、打球が飛んだらすぐに自分の行き先へ走ること',\n            steps: {\n              1: {\n                label: '段階1 基本：打球を言ったら、全員が行き先へ走る',\n                coachFocus: 'コーチが「ショートゴロ」「レフト前」などと打球を言い、ボールは使わずに全員が自分の行き先（ベースに入る・うしろへ回る）へ走る',\n                coachNg: 'ボールに関係ないと思って、その場で止まる',\n                buddyWatch: 'ペアの子は「打球を言ったらすぐ動いたか」を見る',\n                buddyVoice: '「ベース入った！」「うしろ回った！」'\n              },\n              2: {\n                label: '段階2 テンポ：ボールを使って、送球のうしろへ回る',\n                coachFocus: 'ノックの打球を捕って送球し、送球先のうしろ（一塁ならライト、ホームならピッチャー）へ回る人が、送球より早く着く。送球は1人5本までで交代する',\n                coachNg: '送球がそれてから走り出す',\n                buddyWatch: '待っている子は「送球より先に、うしろに着いたか」を見る',\n                buddyVoice: '「先に着いた！」「バックアップOK！」'\n              },\n              3: {\n                label: '段階3 実戦形式：ランナーありで、どこへ行くか声を出す',\n                coachFocus: '【高学年向け】ランナーを置いてノックし、全員が「ベース！」「カバー！」「うしろ！」と行き先を声に出して走る。送球は1人5本までで交代する',\n                coachNg: '声を出さずに、二人が同じ所へ行く',\n                buddyWatch: '待っている子が行き先を紙に書いた打球カードを読み上げる',\n                buddyVoice: '「ベース！」「うしろ！」'\n              }\n            }\n          },\n          tagup_advance: {\n            name: 'タッチアップと進塁の判断',\n            skillFocus: 'フライとゴロで、戻るか進むかを打った瞬間に決めること',\n            steps: {\n              1: {\n                label: '段階1 基本：コーチの声で、戻るか進むかを決める',\n                coachFocus: 'ランナーが塁に立ち、コーチが「ゴロ」「フライ」「ライナー」と言う。ゴロは次の塁へ、フライとライナーは塁に戻る',\n                coachNg: '声を聞いてから考えて、スタートが遅れる',\n                buddyWatch: 'ペアの子は「声のあと、すぐ動けたか」を見る',\n                buddyVoice: '「ゴロゴー！」「戻った！」'\n              },\n              2: {\n                label: '段階2 テンポ：フライが捕られたら、塁を踏んでスタート',\n                coachFocus: '三塁ランナーが塁に足をつけて待ち、外野役がフライを捕った瞬間に走る。コーチは捕る前に離れていないかを見る',\n                coachNg: '捕る前に塁から足が離れる',\n                buddyWatch: '待っている子が「捕った！」と声を出し、スタートの合図にする',\n                buddyVoice: '「捕った！」「ナイススタート！」'\n              },\n              3: {\n                label: '段階3 実戦形式：アウトの数で走り方を変える',\n                coachFocus: '【高学年向け】コーチがアウトの数を言ってからフライを上げる。2アウトは打った瞬間に走り、0・1アウトは捕れるかを見てから動く',\n                coachNg: 'アウトの数を確かめずに、いつも同じ走り方をする',\n                buddyWatch: '待っている子が、打つ前に「何アウト？」と聞いて答えさせる',\n                buddyVoice: '「2アウト、すぐゴー！」「見てから！」'\n              }\n            }\n          },\n          pitcher_cover_first: {\n            name: 'ピッチャーの一塁ベースカバー',\n            skillFocus: '一塁側のゴロで、ピッチャーがすぐ一塁へ走り、ベースの手前で受けて踏むこと',\n            steps: {\n              1: {\n                label: '段階1 基本：一塁側のゴロで、すぐ一塁へ走る',\n                coachFocus: 'コーチが一塁側へゴロを転がしたら、ピッチャーは投げ終わりの形からすぐに一塁へ走る。ボールは使わず、道筋（一塁線の手前から、線と平行に）を覚える',\n                coachNg: 'ゴロを見てから走り出す／まっすぐベースへ突っ込む',\n                buddyWatch: 'ペアの子は「打球が転がった瞬間に走り出したか」を見る',\n                buddyVoice: '「すぐ走った！」「道筋OK！」'\n              },\n              2: {\n                label: '段階2 テンポ：ファーストからの送球を受けて踏む',\n                coachFocus: 'ファーストがゴロを捕って、走ってくるピッチャーへ下から軽くトスする。ピッチャーは捕ってからベースの角を踏み、ファウル側へ抜ける。ピッチャーもファーストも、1人10本までで交代する',\n                coachNg: 'ベースの上で止まる／ランナーの走る道に立つ',\n                buddyWatch: '待っている子は「踏んだあと、ファウル側へ抜けたか」を見る',\n                buddyVoice: '「踏んだ！」「抜けた！」'\n              },\n              3: {\n                label: '段階3 実戦形式：ランナー役ありで、声をかけ合う',\n                coachFocus: '【高学年向け】ランナー役が一塁へ走る。ファーストが「カバー！」と言い、ピッチャーが「来い！」と答えてから受ける。ピッチャーもファーストも1人10本までで交代する。投球の練習をした日は、投げた球数と合わせて疲れを見る',\n                coachNg: '声を出さずに、ファーストとピッチャーが二人とも捕りに行く',\n                buddyWatch: '待っている子がランナー役になり、ピッチャーの声が聞こえたかを言う',\n                buddyVoice: '「カバー！」「来い！」'\n              }\n            }\n          }\n        }"
],
[
"        'BD_TERM_LINKS.25': '1塁コーチャーの判断基準（駆け抜けか二塁狙いか）',\n        'bdTermLinksHtml.1': 'ポイントをBaseballDecodeで見る：',",
"        'BD_TERM_LINKS.25': '1塁コーチャーの判断基準（駆け抜けか二塁狙いか）',\n        'BD_TERM_LINKS.26': '縫い目に指をかけろ（まっすぐ投げる握り）',\n        'BD_TERM_LINKS.27': 'ハンドリング（捕ってから投げる手へ渡す動き）',\n        'BD_TERM_LINKS.28': 'アウトカウント・ランナー有無で変わるバックアップの原則',\n        'BD_TERM_LINKS.29': '内野手の連動（カバー・バックアップ・ゲッツーピボット）',\n        'BD_TERM_LINKS.30': '打球判断とタッチアップの基準',\n        'BD_TERM_LINKS.31': 'リタッチとフォース（戻るか、進むか）',\n        'BD_TERM_LINKS.32': 'ピッチャーの一塁ベースカバー（右側のゴロで走る道筋）',\n        'bdTermLinksHtml.1': 'ポイントをBaseballDecodeで見る：',"
],
[
"      { id: 'first_base_run', cat: 'running', fits: ['all'], armLoad: 0, staminaLoad: 3 }",
"      { id: 'first_base_run', cat: 'running', fits: ['all'], armLoad: 0, staminaLoad: 3 },\n      { id: 'catch_ball_basics', cat: 'throwing', fits: ['all'], armLoad: 2, staminaLoad: 1 },\n      { id: 'cover_backup', cat: 'fielding', fits: ['infield', 'outfield'], armLoad: 1, staminaLoad: 2 },\n      { id: 'tagup_advance', cat: 'running', fits: ['all'], armLoad: 0, staminaLoad: 2 },\n      { id: 'pitcher_cover_first', cat: 'battery', fits: ['battery', 'infield'], armLoad: 1, staminaLoad: 2, pitcherWarn: true }"
],
[
"      first_base_run: [['run-007', ut('BD_TERM_LINKS.25'), 'BD_TERM_LINKS.25']],\n    };",
"      first_base_run: [['run-007', ut('BD_TERM_LINKS.25'), 'BD_TERM_LINKS.25']],\n      catch_ball_basics: [['fld-022', ut('BD_TERM_LINKS.26'), 'BD_TERM_LINKS.26'], ['fld-016', ut('BD_TERM_LINKS.27'), 'BD_TERM_LINKS.27']],\n      cover_backup: [['pos-007', ut('BD_TERM_LINKS.28'), 'BD_TERM_LINKS.28'], ['fld-008', ut('BD_TERM_LINKS.29'), 'BD_TERM_LINKS.29']],\n      tagup_advance: [['run-004', ut('BD_TERM_LINKS.30'), 'BD_TERM_LINKS.30'], ['run-011', ut('BD_TERM_LINKS.31'), 'BD_TERM_LINKS.31']],\n      pitcher_cover_first: [['pos-017', ut('BD_TERM_LINKS.32'), 'BD_TERM_LINKS.32']],\n    };"
]
],
"/CoachSync/index.html": [
[
"    <div id=\"dt-series\" data-version=\"1.14\" data-updated=\"2027-01-02\"></div>",
"    <div id=\"dt-series\" data-version=\"1.15\" data-updated=\"2027-01-02\"></div>"
]
],
"/CoachSync/data/en/text.js": [
[
"        }\n      }\n    }\n  }",
"        }\n      }\n    },\n    catch_ball_basics: {\n      name: 'Catch basics: grip, step, throw to the chest',\n      skillFocus: 'Gripping across the seams and stepping toward your partner to throw to their chest',\n      steps: {\n        1: {\n          label: 'Step 1 Basics: close range, grip across the seams, hit the chest',\n          coachFocus: 'At about 10 m, grip with the index and middle fingers across the seams and throw to your partner’s chest. Up to 20 throws each. Kids with shoulder or elbow pain do not throw',\n          coachNg: 'Throwing without checking the grip / throwing with the arm only and missing the chest by a lot',\n          buddyWatch: 'The partner watches: \"Did it come to my chest?\" and says \"Nice!\" when it does',\n          buddyVoice: '\"Right to the chest!\" \"Good grip!\"'\n        },\n        2: {\n          label: 'Step 2 Tempo: catch, step, and throw right away',\n          coachFocus: 'After catching, move the ball from glove to hand quickly, step toward the target, and throw. Widen the distance a little at a time, but do not throw all out (up to 20 throws each)',\n          coachNg: 'Throwing with the arm only, feet not moving',\n          buddyWatch: 'Waiting kids watch: \"Did they step toward the target?\"',\n          buddyVoice: '\"Step!\" \"Quick transfer!\"'\n        },\n        3: {\n          label: 'Step 3 Game-like: throw to where your partner moves',\n          coachFocus: 'The catcher moves 2–3 steps left or right, and the thrower throws to their chest where they moved. Up to 20 throws each. Finish with arm circles to cool down',\n          coachNg: 'Throwing to the old spot after the partner moves',\n          buddyWatch: 'The catching kid raises a hand and calls \"Here!\" to show the spot',\n          buddyVoice: '\"Here!\" \"Nice throw!\"'\n        }\n      }\n    },\n    cover_backup: {\n      name: 'Covering and backing up: who goes where on each ball',\n      skillFocus: 'Players not near the ball still run to their spot as soon as it is hit',\n      steps: {\n        1: {\n          label: 'Step 1 Basics: on the call, everyone runs to their spot',\n          coachFocus: 'The coach calls a ball such as \"grounder to short\" or \"single to left\", and without a ball everyone runs to their spot (cover a base or back up behind)',\n          coachNg: 'Stopping because the ball is not yours',\n          buddyWatch: 'The partner watches: \"Did they move right after the call?\"',\n          buddyVoice: '\"Covered the base!\" \"Got behind!\"'\n        },\n        2: {\n          label: 'Step 2 Tempo: with a ball, get behind the throw',\n          coachFocus: 'Field a fungo, throw it, and the backup player (right fielder behind first, pitcher behind home) gets there before the throw. Each player makes up to 5 throws, then switch',\n          coachNg: 'Starting to run only after the throw goes wild',\n          buddyWatch: 'Waiting kids watch: \"Did they get behind before the throw?\"',\n          buddyVoice: '\"Beat the throw!\" \"Backup OK!\"'\n        },\n        3: {\n          label: 'Step 3 Game-like: with runners, call out where you are going',\n          coachFocus: '[Ages 9+] Hit fungoes with runners on, and everyone calls \"Base!\", \"Cover!\", or \"Behind!\" as they run. Each player makes up to 5 throws, then switch',\n          coachNg: 'Two players going to the same spot without talking',\n          buddyWatch: 'Waiting kids read out ball cards that list where each player goes',\n          buddyVoice: '\"Base!\" \"Behind!\"'\n        }\n      }\n    },\n    tagup_advance: {\n      name: 'Tagging up and deciding to run',\n      skillFocus: 'Deciding at the crack of the bat whether to go back or go ahead on fly balls and grounders',\n      steps: {\n        1: {\n          label: 'Step 1 Basics: go back or go ahead on the coach’s call',\n          coachFocus: 'Runners stand on a base, and the coach calls \"Grounder\", \"Fly\", or \"Liner\". On a grounder go to the next base; on a fly or liner go back to the base',\n          coachNg: 'Thinking after the call and starting late',\n          buddyWatch: 'The partner watches: \"Did they move right after the call?\"',\n          buddyVoice: '\"Grounder, go!\" \"Got back!\"'\n        },\n        2: {\n          label: 'Step 2 Tempo: on a caught fly, touch the base and go',\n          coachFocus: 'A runner on third keeps a foot on the base, and runs the moment the outfield player catches the fly. The coach watches that the foot does not leave before the catch',\n          coachNg: 'Leaving the base before the catch',\n          buddyWatch: 'Waiting kids call \"Caught!\" as the start signal',\n          buddyVoice: '\"Caught!\" \"Nice start!\"'\n        },\n        3: {\n          label: 'Step 3 Game-like: change how you run with the outs',\n          coachFocus: '[Ages 9+] The coach says the number of outs, then tosses a fly. With two outs, run at contact; with no one or one out, watch whether it is caught first',\n          coachNg: 'Running the same way without checking the outs',\n          buddyWatch: 'Waiting kids ask \"How many outs?\" before each ball and have the runner answer',\n          buddyVoice: '\"Two outs, go now!\" \"Watch first!\"'\n        }\n      }\n    },\n    pitcher_cover_first: {\n      name: 'Pitcher covering first base',\n      skillFocus: 'On a grounder to the right side, the pitcher runs to first at once, takes the throw before the bag, and steps on it',\n      steps: {\n        1: {\n          label: 'Step 1 Basics: on a grounder to the right side, run to first at once',\n          coachFocus: 'When the coach rolls a grounder to the right side, the pitcher runs to first from the follow-through. Without a ball, learn the path (to a spot in front of the line, then parallel to it)',\n          coachNg: 'Starting only after watching the ball / running straight at the bag',\n          buddyWatch: 'The partner watches: \"Did they start the moment the ball was hit?\"',\n          buddyVoice: '\"Off right away!\" \"Good path!\"'\n        },\n        2: {\n          label: 'Step 2 Tempo: take the first baseman’s throw and step on the bag',\n          coachFocus: 'The first baseman fields the grounder and gives the running pitcher a light underhand toss. The pitcher catches it, steps on the corner of the bag, and runs on into foul territory. Pitchers and first basemen each do up to 10 reps, then switch',\n          coachNg: 'Stopping on the bag / standing in the runner’s path',\n          buddyWatch: 'Waiting kids watch: \"Did they run on into foul territory after stepping on it?\"',\n          buddyVoice: '\"Stepped on it!\" \"Got out of the way!\"'\n        },\n        3: {\n          label: 'Step 3 Game-like: with a runner, talk to each other',\n          coachFocus: '[Ages 9+] A runner runs to first. The first baseman calls \"Cover!\", the pitcher answers \"Here!\", then takes the throw. Pitchers and first basemen each do up to 10 reps, then switch. On days with pitching practice, check for fatigue together with the pitch count',\n          coachNg: 'Not talking, so both the first baseman and the pitcher go for the ball',\n          buddyWatch: 'A waiting kid is the runner and says whether they heard the pitcher’s call',\n          buddyVoice: '\"Cover!\" \"Here!\"'\n        }\n      }\n    }\n  }"
]
],
"/CoachSync/data/en/ui.js": [
[
"  'BD_TERM_LINKS.25': 'The first-base coach call: run through or go for second',\n  'bdTermLinksHtml.1': 'See the key points in BaseballDecode: ',",
"  'BD_TERM_LINKS.25': 'The first-base coach call: run through or go for second',\n  'BD_TERM_LINKS.26': 'Grip across the seams',\n  'BD_TERM_LINKS.27': 'The transfer: glove to throwing hand',\n  'BD_TERM_LINKS.28': 'Backup changes with outs and runners',\n  'BD_TERM_LINKS.29': 'Infielders moving together',\n  'BD_TERM_LINKS.30': 'Reading the ball and tagging up',\n  'BD_TERM_LINKS.31': 'Retouch and force: go back or go ahead',\n  'BD_TERM_LINKS.32': 'Pitcher covering first base',\n  'bdTermLinksHtml.1': 'See the key points in BaseballDecode: ',"
]
],
"/CoachSync/data/es/text.js": [
[
"        }\n      }\n    }\n  }",
"        }\n      }\n    },\n    catch_ball_basics: {\n      name: 'Lo básico de la pelota: agarre, paso y tiro al pecho',\n      skillFocus: 'Agarrar la bola por las costuras y dar el paso hacia el compañero para tirar a su pecho',\n      steps: {\n        1: {\n          label: 'Paso 1 Base: a corta distancia, agarre por las costuras y al pecho',\n          coachFocus: 'A unos 10 m, agarra con el índice y el medio por las costuras y tira al pecho del compañero. Hasta 20 tiros cada uno. Quien tenga dolor en el hombro o el codo no tira',\n          coachNg: 'Tirar sin revisar el agarre / tirar solo con el brazo y errar mucho el pecho',\n          buddyWatch: 'El compañero mira: “¿Llegó a mi pecho?” y dice “¡Bien!” cuando llega',\n          buddyVoice: '“¡Al pecho!” “¡Buen agarre!”'\n        },\n        2: {\n          label: 'Paso 2 Ritmo: atrapa, da el paso y tira enseguida',\n          coachFocus: 'Después de atrapar, pasa rápido la bola del guante a la mano, da el paso hacia el objetivo y tira. Alarga la distancia poco a poco, pero no tires con toda la fuerza (hasta 20 tiros cada uno)',\n          coachNg: 'Tirar solo con el brazo, sin mover los pies',\n          buddyWatch: 'Quienes esperan miran: “¿Dio el paso hacia el objetivo?”',\n          buddyVoice: '“¡Paso!” “¡Cambio rápido!”'\n        },\n        3: {\n          label: 'Paso 3 Juego real: tira a donde se movió tu compañero',\n          coachFocus: 'Quien atrapa se mueve 2–3 pasos a la izquierda o a la derecha, y quien tira lanza a su pecho donde se movió. Hasta 20 tiros cada uno. Al final, gira los brazos para enfriar',\n          coachNg: 'Tirar al lugar de antes cuando el compañero ya se movió',\n          buddyWatch: 'Quien atrapa levanta la mano y dice “¡Aquí!” para mostrar el lugar',\n          buddyVoice: '“¡Aquí!” “¡Buen tiro!”'\n        }\n      }\n    },\n    cover_backup: {\n      name: 'Cubrir y respaldar: quién va a dónde en cada batazo',\n      skillFocus: 'Aunque la pelota no vaya hacia ti, corre a tu lugar en cuanto batean',\n      steps: {\n        1: {\n          label: 'Paso 1 Base: con la voz, todos corren a su lugar',\n          coachFocus: 'El entrenador dice un batazo como “rodado al campocorto” o “sencillo al izquierdo”, y sin pelota todos corren a su lugar (cubrir una base o respaldar detrás)',\n          coachNg: 'Quedarse quieto porque la pelota no es tuya',\n          buddyWatch: 'El compañero mira: “¿Se movió justo después de la voz?”',\n          buddyVoice: '“¡Base cubierta!” “¡Detrás!”'\n        },\n        2: {\n          label: 'Paso 2 Ritmo: con pelota, ponte detrás del tiro',\n          coachFocus: 'Se fildea un rodado de práctica y se tira, y quien respalda (el derecho detrás de primera, el lanzador detrás de home) llega antes que el tiro. Cada jugador hace hasta 5 tiros y se cambia',\n          coachNg: 'Empezar a correr solo después de que el tiro se desvía',\n          buddyWatch: 'Quienes esperan miran: “¿Llegó detrás antes que el tiro?”',\n          buddyVoice: '“¡Llegaste antes!” “¡Respaldo bien!”'\n        },\n        3: {\n          label: 'Paso 3 Juego real: con corredores, di a dónde vas',\n          coachFocus: '[9 años o más] Se batea con corredores en base, y todos dicen “¡Base!”, “¡Cubro!” o “¡Detrás!” mientras corren. Cada jugador hace hasta 5 tiros y se cambia',\n          coachNg: 'Dos jugadores van al mismo lugar sin hablar',\n          buddyWatch: 'Quienes esperan leen en voz alta tarjetas de batazos que dicen a dónde va cada uno',\n          buddyVoice: '“¡Base!” “¡Detrás!”'\n        }\n      }\n    },\n    tagup_advance: {\n      name: 'Pisa y corre y decidir si avanzar',\n      skillFocus: 'Decidir al batazo si volver o avanzar en elevados y rodados',\n      steps: {\n        1: {\n          label: 'Paso 1 Base: volver o avanzar con la voz del entrenador',\n          coachFocus: 'Los corredores están en una base, y el entrenador dice “Rodado”, “Elevado” o “Línea”. Con rodado van a la siguiente base; con elevado o línea vuelven a la base',\n          coachNg: 'Pensar después de la voz y salir tarde',\n          buddyWatch: 'El compañero mira: “¿Se movió justo después de la voz?”',\n          buddyVoice: '“¡Rodado, corre!” “¡Volvió!”'\n        },\n        2: {\n          label: 'Paso 2 Ritmo: con elevado atrapado, pisa la base y sal',\n          coachFocus: 'El corredor de tercera tiene un pie en la base y sale en el momento en que el jardinero atrapa el elevado. El entrenador mira que el pie no se separe antes de la atrapada',\n          coachNg: 'Separarse de la base antes de la atrapada',\n          buddyWatch: 'Quienes esperan dicen “¡Atrapó!” como señal de salida',\n          buddyVoice: '“¡Atrapó!” “¡Buena salida!”'\n        },\n        3: {\n          label: 'Paso 3 Juego real: corre distinto según los outs',\n          coachFocus: '[9 años o más] El entrenador dice los outs y luego lanza un elevado. Con dos outs, corre al batazo; con cero o un out, mira primero si lo atrapan',\n          coachNg: 'Correr siempre igual sin revisar los outs',\n          buddyWatch: 'Quienes esperan preguntan “¿Cuántos outs?” antes de cada pelota y el corredor responde',\n          buddyVoice: '“¡Dos outs, ya!” “¡Mira primero!”'\n        }\n      }\n    },\n    pitcher_cover_first: {\n      name: 'El lanzador cubre la primera base',\n      skillFocus: 'Con un rodado al lado derecho, el lanzador corre enseguida a primera, recibe antes de la base y la pisa',\n      steps: {\n        1: {\n          label: 'Paso 1 Base: con un rodado al lado derecho, corre a primera enseguida',\n          coachFocus: 'Cuando el entrenador rueda un rodado al lado derecho, el lanzador corre a primera desde el final del lanzamiento. Sin pelota, aprende el camino (hasta un punto antes de la línea y luego paralelo a ella)',\n          coachNg: 'Salir solo después de mirar la pelota / correr directo a la base',\n          buddyWatch: 'El compañero mira: “¿Salió en el momento del batazo?”',\n          buddyVoice: '“¡Saliste enseguida!” “¡Buen camino!”'\n        },\n        2: {\n          label: 'Paso 2 Ritmo: recibe el tiro del de primera y pisa la base',\n          coachFocus: 'El de primera fildea el rodado y le da al lanzador que corre un pase suave por abajo. El lanzador atrapa, pisa la esquina de la base y sigue hacia el terreno de foul. El lanzador y el de primera hacen hasta 10 repeticiones cada uno y se cambian',\n          coachNg: 'Pararse sobre la base / quedarse en el camino del corredor',\n          buddyWatch: 'Quienes esperan miran: “¿Siguió hacia el terreno de foul después de pisar?”',\n          buddyVoice: '“¡La pisó!” “¡Se quitó del camino!”'\n        },\n        3: {\n          label: 'Paso 3 Juego real: con corredor, hablen entre ustedes',\n          coachFocus: '[9 años o más] Un corredor va a primera. El de primera dice “¡Cubre!”, el lanzador responde “¡Aquí!” y luego recibe. El lanzador y el de primera hacen hasta 10 repeticiones cada uno y se cambian. Los días con práctica de pitcheo, revisen el cansancio junto con el número de lanzamientos',\n          coachNg: 'No hablar, y tanto el de primera como el lanzador van por la pelota',\n          buddyWatch: 'Quien espera hace de corredor y dice si oyó la voz del lanzador',\n          buddyVoice: '“¡Cubre!” “¡Aquí!”'\n        }\n      }\n    }\n  }"
]
],
"/CoachSync/data/es/ui.js": [
[
"  'BD_TERM_LINKS.25': 'La decisión del coach de primera: pasar corriendo o buscar segunda',\n  'bdTermLinksHtml.1': 'Mira los puntos clave en BaseballDecode: ',",
"  'BD_TERM_LINKS.25': 'La decisión del coach de primera: pasar corriendo o buscar segunda',\n  'BD_TERM_LINKS.26': 'Agarra la bola por las costuras',\n  'BD_TERM_LINKS.27': 'La transferencia: del guante a la mano de tirar',\n  'BD_TERM_LINKS.28': 'El respaldo cambia con los outs y los corredores',\n  'BD_TERM_LINKS.29': 'Los jugadores de cuadro se mueven a la vez',\n  'BD_TERM_LINKS.30': 'Leer el batazo y el pisa y corre',\n  'BD_TERM_LINKS.31': 'Retocar y jugada forzada: volver o avanzar',\n  'BD_TERM_LINKS.32': 'El lanzador cubre la primera base',\n  'bdTermLinksHtml.1': 'Mira los puntos clave en BaseballDecode: ',"
]
],
"/CoachSync/en/index.html": [
[
"    <div id=\"dt-series\" data-version=\"1.14\" data-updated=\"2027-01-02\"></div>",
"    <div id=\"dt-series\" data-version=\"1.15\" data-updated=\"2027-01-02\"></div>"
]
],
"/CoachSync/es/index.html": [
[
"    <div id=\"dt-series\" data-version=\"1.14\" data-updated=\"2027-01-02\"></div>",
"    <div id=\"dt-series\" data-version=\"1.15\" data-updated=\"2027-01-02\"></div>"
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
    assert.equal(r.drills, 22, "ドリル図鑑は22種類（#250 で4つ足した）");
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
