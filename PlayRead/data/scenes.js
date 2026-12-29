/* PlayRead の場面データ。画面のプログラムは app.js。
 *
 * 決まり（Issue #185）
 * - 場面の id（def-001 など）と選択肢の id は、公開したら変えない・消さない（端末の記録に使うため）
 * - 得点の目安の数字を、文の中に手で書かない。after（終わったあとの形）から app.js が計算する
 * - 作った確率を書かない。書けるのは、表から計算した「何回成功すれば得か」の境目だけ（even）
 * - 配球は、まっすぐの高さとコースだけで作る（学童野球では変化球が禁止のため）
 *
 * 形
 *   kind    'clear'＝はっきり決まる場面／'depends'＝場面で変わる場面
 *   start   はじまりの形。outs＝アウト、bases＝走者のいる塁（1・2・3）。count＝[ボール, ストライク]
 *   use     得点の目安：'full'＝使う／'part'＝runs のある選択肢だけ使う／'none'＝使わない（why に理由）
 *   choices[].rate  best＝おすすめ／ok＝これもあり／risk＝危険が大きい／illegal＝ルール上できない
 *   choices[].ends  起こること。先頭がこの場面の結果、あとは起こりうる別の結果
 *     after：{outs, bases, runs}（終わったあとの形）か 'over'（その回が終わる。runs は入った点）
 *   you     あなた：守る人の記号（P・S・3 など）か、走者（r1・r3）。move＝いつもとちがう所に立つ人
 *     lines：図の線 [種類, から, まで]。種類は throw＝送球／run＝走る／ball＝打球／mark＝踏む塁。場所の名前は app.js の PT
 *   even    境目の計算に使う選択肢：{stay, go}。go の ends[0]＝成功、ends[1]＝失敗
 */
(function (root) {
  'use strict';
  var CHECKED = '2026-12-29';
  var OBR = 'https://content.mlb.com/documents/2/2/4/305750224/2019_Official_Baseball_Rules_FINAL_.pdf';
  function rule(no, use) { return { type: 'ルール', name: '野球規則 ' + no, url: OBR, use: use }; }
  function re(use) { return { type: '得点の目安', name: 'FanGraphs「RE24」の得点期待値の表（英語）', url: 'https://library.fangraphs.com/misc/re24/', use: use }; }

  // 得点期待値の表（FanGraphs。1試合平均4.15点のとき）。[0アウト, 1アウト, 2アウト]
  var RUNS = {
    '': [0.461, 0.243, 0.095], '1': [0.831, 0.489, 0.214], '2': [1.068, 0.644, 0.305], '12': [1.373, 0.908, 0.343],
    '3': [1.426, 0.865, 0.413], '13': [1.798, 1.140, 0.471], '23': [1.920, 1.352, 0.570], '123': [2.282, 1.520, 0.736]
  };

  var CATEGORIES = [
    { id: 'def', name: '守備', lead: '打球を捕ったら、どこへ投げる？' },
    { id: 'run', name: '走塁', lead: '次の塁へ進む？ それとも止まる？' },
    { id: 'pit', name: '配球', lead: '次の1球を、どこへ投げる？' }
  ];

  var SCENES = [
    {
      id: 'def-001', cat: 'def', kind: 'clear', title: 'ショート正面のゴロ',
      start: { outs: 0, bases: [1] }, you: 'S',
      text: 'あなたはショートです。強めのゴロが正面に来ました。一塁走者は二塁へ走り、打者は一塁へ走っています。',
      ask: 'どこへ投げますか？',
      lines: [['ball', 'H', 'S'], ['run', '1', '2'], ['run', 'H', '1']],
      words: [['ダブルプレー', '1つの打球で、アウトを2つとること。'], ['フォースアウト', '次の塁へ進まなければならない走者を、その塁を踏むだけでアウトにすること。タッチはいりません。']],
      choices: [
        { id: 'double', label: '二塁へ投げて、二塁から一塁へ', rate: 'best', legal: true,
          ends: [
            { name: 'ダブルプレー', text: '二塁で1つ、一塁でもう1つ。アウトが2つとれて、走者がいなくなりました。', after: { outs: 2, bases: [], runs: 0 }, lines: [['throw', 'S', '2'], ['throw', '2', '1']] },
            { name: '一塁が間に合わない', text: '二塁だけアウト。打者が一塁に残ります。', after: { outs: 1, bases: [1], runs: 0 }, lines: [['throw', 'S', '2'], ['throw', '2', '1']] },
            { name: '送球がそれる', text: 'だれもアウトにできず、走者が2人になりました。', after: { outs: 0, bases: [1, 2], runs: 0 }, lines: [['throw', 'S', '2']] }
          ],
          good: '相手の攻撃を、いちばん小さくできます。', bad: 'あわてて投げると、1つもアウトをとれないことがあります。まず二塁で確実に1つとります。' },
        { id: 'second', label: '二塁へ投げて、アウト1つで止める', rate: 'ok', legal: true,
          ends: [{ name: '二塁でアウト', text: '前の走者をアウトにしました。打者は一塁に残ります。', after: { outs: 1, bases: [1], runs: 0 }, lines: [['throw', 'S', '2']] }],
          good: '走者を得点しやすい二塁へ進ませません。打者の足が速いときや、体勢がくずれたときは良い判断です。', bad: '一塁でもアウトにできる打球なら、もったいない選び方です。' },
        { id: 'first', label: '一塁へ投げて、打者をアウトにする', rate: 'ok', legal: true,
          ends: [{ name: '一塁でアウト', text: '打者はアウト。でも、走者は二塁へ進みました。', after: { outs: 1, bases: [2], runs: 0 }, lines: [['throw', 'S', '1']] }],
          good: '二塁が間に合わないときは、確実に1つアウトをとれます。', bad: '走者が二塁へ進むので、次のヒットで点が入りやすくなります。' }
      ],
      rule: '打者がゴロを打つと、一塁走者は二塁へ進まなければなりません。だから、二塁を踏むだけでアウトにできます。',
      tactic: '正面の強いゴロは、アウトを2つとるチャンスです。順番は「前の走者から」。先に二塁、そのあと一塁です。',
      use: 'full',
      sources: [rule('5.09(b)(6)', 'フォースアウト'), rule('5.09(a)(10)', '一塁でのアウト'), re('終わったあとの形をくらべるため')]
    },
    {
      id: 'def-002', cat: 'def', kind: 'clear', title: '三塁ベースのすぐ横のゴロ',
      start: { outs: 2, bases: [1, 2] }, you: '3', move: { '3': '3F' },
      text: 'あなたはサードです。三塁ベースのすぐ横で、ゴロを捕りました。走者は2人とも、次の塁へ走っています。',
      ask: 'どうやって3つ目のアウトをとりますか？',
      lines: [['ball', 'H', '3F'], ['run', '2', '3'], ['run', '1', '2'], ['run', 'H', '1']],
      words: [['フォースアウト', '次の塁へ進まなければならない走者を、その塁を踏むだけでアウトにすること。タッチはいりません。']],
      choices: [
        { id: 'third', label: '自分で三塁ベースを踏む', rate: 'best', legal: true,
          ends: [{ name: '三塁でアウト', text: 'ベースを踏んで3アウト。投げずに、この回を終わらせました。', after: 'over', runs: 0, lines: [['mark', '3']] }],
          good: 'いちばん近く、投げるミスが起こりません。', bad: '走者より先に踏まないとアウトになりません。走者が先に着きそうなら、一塁へ投げます。' },
        { id: 'first', label: '一塁へ投げる', rate: 'ok', legal: true,
          ends: [
            { name: '一塁でアウト', text: '長い送球が決まって3アウトになりました。', after: 'over', runs: 0, lines: [['throw', '3F', '1']] },
            { name: '送球がそれる', text: 'アウトがとれず、二塁走者がホームへかえることがあります。', after: null, lines: [['throw', '3F', '1']] }
          ],
          good: 'ベースから遠い打球なら、ふつうはこの選び方です。', bad: 'いちばん長い送球なので、ミスが起こりやすくなります。' },
        { id: 'second', label: '二塁へ投げる', rate: 'ok', legal: true,
          ends: [
            { name: '二塁でアウト', text: '一塁走者が二塁でアウト。3アウトになりました。', after: 'over', runs: 0, lines: [['throw', '3F', '2']] },
            { name: '送球がそれる', text: 'アウトがとれず、二塁走者がホームへかえることがあります。', after: null, lines: [['throw', '3F', '2']] }
          ],
          good: '二塁に味方が入っていれば、アウトにできます。', bad: 'すぐ横にベースがあるのに、投げる分だけミスの心配がふえます。' }
      ],
      rule: '一塁と二塁に走者がいてゴロになると、2人とも次の塁へ進まなければなりません。だから、三塁を踏むだけでアウトにできます。3つ目がフォースアウトなら、その間にホームを踏んでいても点は入りません。',
      tactic: 'あと1つでこの回が終わります。どこでアウトをとっても同じなので、「いちばん近くて、いちばん確実な所」を選びます。',
      use: 'none', why: 'どの選び方でも、アウトをとれればこの回は終わります。くらべるのは点の入りやすさではなく、確実さです。',
      sources: [rule('5.09(b)(6)', 'フォースアウト'), rule('5.08(a)', '3つ目のアウトと得点')]
    },
    {
      id: 'def-003', cat: 'def', kind: 'depends', title: '前進守備で、走者がホームへ',
      start: { outs: 1, bases: [3] }, you: 'S', move: { S: 'SF', '1': '1F', '2': '2F', '3': '3I' },
      text: 'あなたは前に出て守っているショートです。ゴロを捕ると、三塁走者がホームへ走りだしました。',
      ask: 'どこへ投げますか？',
      lines: [['ball', 'H', 'SF'], ['run', '3', 'H'], ['run', 'H', '1']],
      words: [['前進守備', '点をとられないように、内野手がふだんより前で守ること。'], ['タッチプレー', 'ボールを持って走者の体にさわり、アウトにすること。']],
      choices: [
        { id: 'home', label: 'ホームへ投げる', rate: 'ok', legal: true,
          ends: [
            { name: 'ホームでアウト', text: '捕手がタッチしてアウト。点を防ぎました。打者は一塁に残ります。', after: { outs: 2, bases: [1], runs: 0 }, lines: [['throw', 'SF', 'H']] },
            { name: 'ホームがセーフ', text: '1点入り、アウトもとれませんでした。', after: { outs: 1, bases: [1], runs: 1 }, lines: [['throw', 'SF', 'H']] }
          ],
          good: '1点もやれないとき（同点の終わりの回など）は、ここで勝負します。', bad: 'セーフになると、1点とられたうえに、アウトもふえません。' },
        { id: 'first', label: '一塁へ投げる', rate: 'ok', legal: true,
          ends: [{ name: '一塁でアウト', text: '1点入りましたが、アウトが1つふえて走者がいなくなりました。', after: { outs: 2, bases: [], runs: 1 }, lines: [['throw', 'SF', '1']] }],
          good: '点差に余裕があるときは、アウトを確実にとって大量点を防げます。', bad: '1点は入ります。同点や1点差の終わりの回には、向かないことがあります。' }
      ],
      even: { stay: 'first', go: 'home', text: 'ホームでアウトにできそうな割合' },
      rule: '一塁と二塁に走者がいないので、三塁走者は進まなくてもかまいません。だから、ホームでは走者にタッチしないとアウトになりません。',
      tactic: '打つ前に「点差」と「何回か」を見て、どこへ投げるかを決めておきます。迷ってから投げると、どちらも間に合わなくなります。',
      use: 'full', why: 'この目安には、点差や何回かが入っていません。最後の回の同点なら、目安よりも「1点を防ぐこと」が大切です。',
      sources: [rule('5.09(b)(6)', 'フォースにならない走者'), re('境目を計算するため')]
    },
    {
      id: 'run-001', cat: 'run', kind: 'clear', title: '2アウトで、外野へのフライ',
      start: { outs: 2, bases: [1] }, you: 'r1',
      text: 'あなたは一塁走者です。打者が外野へ高いフライを打ちました。外野手が落ちてくる所へ走っています。',
      ask: 'どうしますか？',
      lines: [['ball', 'H', 'CF']],
      words: [['フライ', '高く上がった打球。地面に落ちる前に捕られると、打者はアウトです。']],
      choices: [
        { id: 'go', label: 'すぐに全力で走る', rate: 'best', legal: true,
          ends: [
            { name: '捕られた', text: '3アウトでこの回は終わり。走っていても、損はありません。', after: 'over', runs: 0, lines: [['run', '1', '2'], ['run', '2', '3']] },
            { name: '落とした', text: 'もう二塁を回っています。三塁や、ホームまでねらえます。', after: null, lines: [['run', '1', '2'], ['run', '2', '3']] }
          ],
          good: '落としたときに、いちばん先の塁まで行けます。', bad: '前の走者を追いこさないように、前を見て走ります。' },
        { id: 'half', label: '途中まで進んで、止まって見る', rate: 'risk', legal: true,
          ends: [
            { name: '捕られた', text: '3アウトでこの回は終わり。結果は、走ったときと同じです。', after: 'over', runs: 0, lines: [['run', '1', '12']] },
            { name: '落とした', text: '止まっていた分だけおくれて、二塁までしか行けないことがあります。', after: null, lines: [['run', '1', '2']] }
          ],
          good: '0アウトや1アウトなら、よく使う正しい動きです。', bad: '2アウトでは、止まっても得がありません。' },
        { id: 'back', label: '一塁にもどる', rate: 'risk', legal: true,
          ends: [
            { name: '捕られた', text: '3アウトでこの回は終わり。結果は、走ったときと同じです。', after: 'over', runs: 0, lines: [] },
            { name: '落とした', text: '走りだすのがおそくなり、二塁でアウトにされることがあります。', after: null, lines: [['run', '1', '2']] }
          ],
          good: '0アウトや1アウトなら、捕られたあとにもどる必要があります。', bad: '2アウトでは、捕られた時点で終わりなので、もどる意味がありません。' }
      ],
      rule: 'フライを捕られると打者はアウトです。2アウトなら、それで3アウトになって回が終わるので、走者がもどる必要はありません。',
      tactic: '塁に出たら、まずアウトの数をたしかめます。「2アウトは、打ったら走る」と覚えておきましょう。',
      use: 'none', why: '捕られたときの結果は、どれを選んでも同じです。ちがいが出るのは落としたときだけなので、数字を使わなくても決められます。',
      sources: [rule('5.09(a)(1)', 'フライを捕られた打者のアウト'), rule('5.09(b)(6)', '落としたときのフォースアウト')]
    },
    {
      id: 'run-002', cat: 'run', kind: 'depends', title: '浅めの外野フライで、ホームへ？',
      start: { outs: 1, bases: [3] }, you: 'r3', move: { L: 'LS' },
      text: 'あなたは三塁走者です。外野の少し浅い所へフライが上がりました。外野手が捕れそうです。',
      ask: '捕ったあと、ホームへ走りますか？',
      lines: [['ball', 'H', 'LS']],
      words: [['タッチアップ', 'フライを野手が捕ったあとに、塁から走りだして次の塁へ進むこと。']],
      choices: [
        { id: 'go', label: 'タッチアップして、ホームへ走る', rate: 'ok', legal: true,
          ends: [
            { name: 'ホームがセーフ', text: '1点入りました。アウトは2つになり、走者はいません。', after: { outs: 2, bases: [], runs: 1 }, lines: [['run', '3', 'H'], ['throw', 'LS', 'H']] },
            { name: 'ホームでアウト', text: '3アウトになり、点が入らないまま回が終わりました。', after: 'over', runs: 0, lines: [['run', '3', 'H'], ['throw', 'LS', 'H']] }
          ],
          good: '2アウトになると、次の打者がアウトになった時点で終わりです。だから、思いきって走る価値があります。', bad: '外野手の肩が強いときや、とても浅いフライでは、アウトになりやすくなります。' },
        { id: 'stay', label: '走らないで、三塁に残る', rate: 'ok', legal: true,
          ends: [{ name: '三塁に残る', text: '2アウト三塁。次の打者にまかせます。', after: { outs: 2, bases: [3], runs: 0 }, lines: [] }],
          good: '間に合わないと思ったときは、残るのが良い判断です。', bad: '次の打者がアウトになると、点が入りません。' }
      ],
      even: { stay: 'stay', go: 'go', text: 'ホームでセーフになれそうな割合' },
      rule: 'フライを捕られたら、走者は元の塁にいなければなりません。野手が捕るまで塁に足をつけておき、捕ってから走ります。早く離れると、守備側のアピールでアウトになります。',
      tactic: 'フライの深さ、外野手の体の向き、肩の強さを見ます。三塁コーチの声もたよりにします。',
      use: 'full', why: 'この目安には、点差や次の打者のことが入っていません。',
      sources: [rule('5.09(b)(5)・5.09(c)(1)', 'フライを捕られたあとの、塁のふみ直し'), re('境目を計算するため')]
    },
    {
      id: 'run-003', cat: 'run', kind: 'depends', title: '二塁への盗塁',
      start: { outs: 0, bases: [1] }, you: 'r1',
      text: 'あなたは一塁走者です。まだ0アウト。二塁へ盗塁するか、考えています。',
      ask: '走りますか？',
      lines: [],
      words: [['盗塁', '打者が打つのを待たずに、投手が投げる間に次の塁へ進むこと。']],
      choices: [
        { id: 'go', label: '盗塁する', rate: 'ok', legal: true,
          ends: [
            { name: '二塁がセーフ', text: '0アウト二塁。ヒット1本で点が入る形になりました。', after: { outs: 0, bases: [2], runs: 0 }, lines: [['run', '1', '2'], ['throw', 'H', '2']] },
            { name: '二塁でアウト', text: 'アウトが1つふえて、走者もいなくなりました。', after: { outs: 1, bases: [], runs: 0 }, lines: [['run', '1', '2'], ['throw', 'H', '2']] }
          ],
          good: '足に自信があり、投手の動きや捕手の肩を見て、かなり高い割合で成功しそうなら得です。', bad: '失敗すると、アウトと走者の両方で損をします。' },
        { id: 'stay', label: '走らないで、打者にまかせる', rate: 'ok', legal: true,
          ends: [{ name: '一塁に残る', text: '0アウト一塁のまま。打者が打つのを待ちます。', after: { outs: 0, bases: [1], runs: 0 }, lines: [] }],
          good: '0アウトなら、この回の攻撃はまだたくさん残っています。', bad: 'ゴロを打つと、ダブルプレーになることがあります。' }
      ],
      even: { stay: 'stay', go: 'go', text: '盗塁が成功しそうな割合' },
      rule: '盗塁はルールで認められた進み方です。ただし、塁を離れてよい時や盗塁のきまりは、団体や年代でちがうことがあります。自分の大会のルールをたしかめてください。',
      tactic: '進む得よりも、アウトになる損のほうが大きいプレーです。「行けそう」だけでなく、「ほとんど成功する」と思えるときに走ります。',
      use: 'full', why: 'この目安には、点差や打者の力が入っていません。最後の回でどうしても1点ほしいときは、考え方が変わります。',
      sources: [
        { type: 'ルール', name: 'リトルリーグの規則 7.13（英語。投球が打者に届くまで塁を離れられない年代がある例）', url: 'https://baseballrulesacademy.com/official-rule/ll/7-13-base-runner/', use: '塁を離れてよい時が、団体や年代でちがうこと' },
        re('境目を計算するため')
      ]
    },
    {
      id: 'pit-001', cat: 'pit', kind: 'clear', title: '満塁で、3ボール1ストライク',
      start: { outs: 2, bases: [1, 2, 3], count: [3, 1] }, you: 'P',
      text: 'あなたは投手です。2アウト満塁。あと1球ボールになると、四球です。',
      ask: '次の1球を、どうしますか？',
      lines: [],
      words: [['四球', 'ボールが4つになり、打者が一塁へ進むこと。フォアボール。'], ['押し出し', '満塁で四球などになり、三塁走者がホームへ進んで1点入ること。']],
      choices: [
        { id: 'zone', label: 'ストライクゾーンの中で勝負する', rate: 'best', legal: true, zone: ['mm', 'lm'],
          ends: [
            { name: '打たせてアウト', text: '打球を味方が捕って3アウト。点をやらずに終わりました。', after: 'over', runs: 0, lines: [] },
            { name: 'ヒットになる', text: '打たれて点が入ることもあります。それでも、味方が守ってくれる可能性があります。', after: null, lines: [] }
          ],
          good: '打たれても、野手がアウトにしてくれるかもしれません。', bad: 'ど真ん中ばかりねらうと、強く打たれやすくなります。' },
        { id: 'edge', label: '端のぎりぎりをねらう', rate: 'risk', legal: true, zone: ['me', 'le'],
          ends: [
            { name: 'はずれてボール', text: '四球で押し出し。1点入り、まだ満塁です。', after: { outs: 2, bases: [1, 2, 3], runs: 1 }, lines: [] },
            { name: 'ぎりぎりでストライク', text: '3ボール2ストライク。もう1球勝負できます。', after: null, lines: [] }
          ],
          good: '決まれば、打者は打ちにくい球です。', bad: '少しはずれただけで1点です。この場面では、はずれたときの損が大きすぎます。' },
        { id: 'walk', label: '勝負しないで、歩かせる', rate: 'risk', legal: true, zone: ['out'],
          ends: [{ name: '押し出し', text: '1点入り、まだ満塁です。', after: { outs: 2, bases: [1, 2, 3], runs: 1 }, lines: [] }],
          good: 'よほど特別なとき（大差で、とても強い打者のときなど）だけの作戦です。', bad: '必ず1点入ります。アウトもふえません。' }
      ],
      rule: 'ボールが4つになると、打者は一塁へ進みます。満塁なら走者が1人ずつ押し出されて、三塁走者がホームへかえります。',
      tactic: '「四球なら必ず1点」「打たれても、アウトになるかもしれない」。この2つをくらべて、ストライクで勝負します。',
      use: 'part', why: '四球のあとの形だけは、ルールで決まるので目安を出せます。打たれたあとの形は決まらないので、数字は出しません。',
      sources: [rule('5.05(b)(1)・5.06(b)(3)', '四球と、押し出される走者'), re('押し出しのあとの形を見るため')]
    },
    {
      id: 'pit-002', cat: 'pit', kind: 'depends', title: '0ボール2ストライクから',
      start: { outs: 1, bases: [], count: [0, 2] }, you: 'P',
      text: 'あなたは投手です。走者はいません。2ストライクまで追いこみました。',
      ask: '次の1球を、どこへ投げますか？',
      lines: [],
      words: [['追いこむ', '2ストライクにすること。次にストライクなら三振です。']],
      choices: [
        { id: 'zone', label: 'ストライクゾーンで勝負する', rate: 'ok', legal: true, zone: ['ll', 'lm'],
          ends: [
            { name: '三振', text: 'ストライクが決まって三振。1球で終わりました。', after: null, lines: [] },
            { name: 'ヒットになる', text: '打てる所に来たので、ヒットにされることもあります。', after: null, lines: [] }
          ],
          good: '少ない球数で終わらせられます。', bad: '真ん中に入ると、打たれやすくなります。' },
        { id: 'away', label: '外へはずす', rate: 'ok', legal: true, zone: ['outl'],
          ends: [
            { name: '見送ってボール', text: '1ボール2ストライク。まだ投手が有利です。', after: null, lines: [] },
            { name: '空振りで三振', text: '遠い球に手を出して、三振しました。', after: null, lines: [] }
          ],
          good: 'ボールになっても、まだ余裕があります。', bad: '球数が1つふえます。1日に投げられる球数が決まっている年代では、大切なことです。' },
        { id: 'high', label: '高めにはずす', rate: 'ok', legal: true, zone: ['outh'],
          ends: [
            { name: '空振りで三振', text: '目の高さに近い球に手を出して、三振しました。', after: null, lines: [] },
            { name: '見送ってボール', text: '1ボール2ストライク。まだ投手が有利です。', after: null, lines: [] }
          ],
          good: '高めの速い球は、空振りになりやすい球です。', bad: 'はずしきれずに高めのストライクになると、強く打たれることがあります。' }
      ],
      rule: 'ストライクゾーンの中でも外でも、投げるのは自由です。学童野球では変化球が禁止なので、ここではまっすぐの高さとコースだけで考えます。',
      tactic: '大リーグの集計では、ゾーンの中で勝負しても外へはずしても、結果のちがいはごくわずかでした。わずかに良かったのは、はずしたほうです。いつも同じにすると読まれるので、使い分けます。',
      use: 'none', why: '得点の目安は、アウトと走者の形をくらべる数字です。1球ごとの投げる場所はくらべられないので、使いません。',
      sources: [
        { type: '配球の統計', name: 'Bill James Online「0-2のカウントで1球はずすのは得か」（英語。2010年の大リーグ）', url: 'https://www.billjamesonline.com/stats288/pg-5-F_All-y/', use: '勝負したときと、はずしたときの差' },
        { type: '配球の統計', name: 'FanGraphs「High Fastballs and Hidden Strikeouts」（英語。2015〜2019年の大リーグ）', url: 'https://blogs.fangraphs.com/high-fastballs-and-hidden-strikeouts', use: '高めの速い球と空振り' },
        { type: 'ルール', name: 'First-Pitch「学童野球で順守されない「変化球禁止」」（2026年5月の記事）', url: 'https://first-pitch.jp/article/coaching-methods/20260512/16290/', use: '学童野球の変化球の禁止' },
        { type: 'ルール', name: '全日本軟式野球連盟「学童野球に関する投球数制限のガイドライン」', url: 'https://jsbb.or.jp/uploads/6b2771c3abc34142f10f2d769d38633c.pdf', use: '1日に投げられる球数の決まり' }
      ]
    },
    {
      id: 'pit-003', cat: 'pit', kind: 'depends', title: 'ゴロを打たせたい',
      start: { outs: 1, bases: [1], count: [0, 0] }, you: 'P',
      text: 'あなたは投手です。ゴロを打たせてダブルプレーをとれば、この回を終わらせられます。',
      ask: 'どの高さへ投げますか？',
      lines: [],
      words: [['ダブルプレー', '1つの打球で、アウトを2つとること。']],
      choices: [
        { id: 'low', label: '低めへ投げる', rate: 'best', legal: true, zone: ['ll', 'lm', 'lr'],
          ends: [
            { name: 'ゴロでダブルプレー', text: 'ねらいどおりのゴロ。アウトを2つとって、この回が終わりました。', after: 'over', runs: 0, lines: [] },
            { name: 'ゴロが抜けてヒット', text: '走者が2人になりました。ゴロでも、野手の間を抜けることがあります。', after: { outs: 1, bases: [1, 2], runs: 0 }, lines: [] }
          ],
          good: '低い球ほど、ゴロになりやすい傾向があります。', bad: '低すぎるとボールになります。必ずゴロになるわけではありません。' },
        { id: 'mid', label: '真ん中の高さへ投げる', rate: 'risk', legal: true, zone: ['ml', 'mm', 'mr'],
          ends: [
            { name: '強く打たれる', text: '打ちやすい高さなので、外野まで運ばれました。', after: null, lines: [] },
            { name: '打ちそこねのゴロ', text: '運よくゴロになることもあります。', after: null, lines: [] }
          ],
          good: 'ストライクはとりやすい高さです。', bad: 'フライやライナーになりやすく、ゴロのねらいには合いません。' },
        { id: 'high', label: '高めへ投げる', rate: 'ok', legal: true, zone: ['hl', 'hm', 'hr'],
          ends: [
            { name: 'フライでアウト', text: 'フライになって2アウト。走者は一塁のままです。', after: { outs: 2, bases: [1], runs: 0 }, lines: [] },
            { name: '強いフライを打たれる', text: '遠くへ運ばれることもあります。', after: null, lines: [] }
          ],
          good: '三振やフライアウトをねらうなら、選んでよい高さです。', bad: 'ゴロにはなりにくいので、ダブルプレーのねらいには合いません。' }
      ],
      rule: '高めでも低めでも、ストライクゾーンを通ればストライクです。学童野球では変化球が禁止なので、ここではまっすぐの高さだけで考えます。',
      tactic: '「何を打たせたいか」を先に決めてから、高さを選びます。ただし、ゴロになりやすいかどうかは投手によってもちがいます。',
      use: 'part', why: '終わったあとの形が決まる結果だけに、目安を出しています。高さを選ぶ理由は、大リーグの打球の傾向です。',
      sources: [
        { type: '配球の統計', name: 'FanGraphs「Pitch Location & Groundballs」（英語。2006年、大リーグ）', url: 'https://blogs.fangraphs.com/pitch-location-and-groundballs', use: '低い球とゴロの傾向' },
        { type: '配球の統計', name: 'The Hardball Times「Why do sinking fastballs cause groundballs?」（英語。2007年、大リーグの12投手）', url: 'https://tht.fangraphs.com/why-do-sinking-fastballs-cause-groundballs/', use: '真ん中・高めの球とフライの傾向' },
        { type: 'ルール', name: 'First-Pitch「学童野球で順守されない「変化球禁止」」（2026年5月の記事）', url: 'https://first-pitch.jp/article/coaching-methods/20260512/16290/', use: '学童野球の変化球の禁止' },
        re('終わったあとの形をくらべるため')
      ]
    }
  ];

  root.PR_DATA = { checked: CHECKED, runs: RUNS, categories: CATEGORIES, scenes: SCENES };
})(typeof window !== 'undefined' ? window : globalThis);
