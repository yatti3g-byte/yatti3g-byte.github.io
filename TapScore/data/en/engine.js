// TapScore 英語版：試合のデータ（コード）から表示の文を作るときの言葉（app.js の ENGINE_TEXT.ja と同じ項目）。
// 米国式の書き方（TapScore/I18N.md 決定1・段階4b）：
// - 成績表のマスは番号式（G6・F8・1B7・DP6・SAC1・SF9・E6・FC）。記録には打球が飛んだ守備位置が1つだけ入っているので、
//   6-3 のような送球の流れは書かない。空振り三振は K、見逃し三振は ꓘ（左右が逆のK）、振り逃げは K-D3、四球 BB、死球 HBP
// - 守備位置は P・C・1B・2B・3B・SS・LF・CF・RF・DH
// - 経過の文は言葉で書く（「Groundout to shortstop」）
// {name} は値を入れる所。関数の項目は、語順が違うので関数ごと持つ。
window.TS_ENGINE_TEXT_EN = {
  pos: ['', 'P', 'C', '1B', '2B', '3B', 'SS', 'LF', 'CF', 'RF', 'DH'],
  // 守備位置の名前（打球の向きの見出し「Ball to shortstop」などに使う）
  posk: ['', 'pitcher', 'catcher', 'first baseman', 'second baseman', 'third baseman', 'shortstop', 'left fielder', 'center fielder', 'right fielder'],
  why: { reg: '', time: 'time limit', cold: 'mercy rule', rain: 'rain', other: 'called' },
  ended: 'Final', endWhy: ' ({why})',
  res: { '1B': 'Single', '2B': 'Double', '3B': 'Triple', HR: 'Home run', GO: 'Groundout', FO: 'Flyout', LO: 'Lineout', DP: 'Double play', SAC: 'Sacrifice bunt', SF: 'Sacrifice fly', E: 'Error', FC: "Fielder's choice" },
  pl: { '1B': '1B', '2B': '2B', '3B': '3B', HR: 'HR', GO: 'G', FO: 'F', LO: 'L', DP: 'DP', SAC: 'SAC', SF: 'SF', E: 'E', FC: 'FC' },
  nl: { '1B': '1B', '2B': '2B', '3B': '3B', HR: 'HR', GO: 'G', FO: 'F', LO: 'L', DP: 'DP', SAC: 'SAC', SF: 'SF', E: 'E', FC: 'FC' },
  runk: { SB: 'Stolen base', WP: 'Wild pitch', PB: 'Passed ball', BK: 'Balk', ADV: 'Advance', CS: 'Caught stealing', PO: 'Picked off / out on the bases' },
  // 打球の結果の文。安打・凡打は打球の向き（left・shortstop など）、失策は守った人（shortstop・left fielder など）で書く
  resText(res, f) {
    const dir = ['', 'pitcher', 'catcher', 'first', 'second', 'third', 'shortstop', 'left', 'center', 'right'][f] || '';
    const who = ['', 'the pitcher', 'the catcher', 'the first baseman', 'the second baseman', 'the third baseman', 'the shortstop', 'the left fielder', 'the center fielder', 'the right fielder'][f] || '';
    const inf = f >= 1 && f <= 6;
    switch (res) {
      case '1B': return !dir ? 'Single' : inf ? 'Infield single to ' + dir : 'Single to ' + dir;
      case '2B': return dir ? 'Double to ' + dir : 'Double';
      case '3B': return dir ? 'Triple to ' + dir : 'Triple';
      case 'HR': return dir ? 'Home run to ' + dir : 'Home run';
      case 'GO': return dir ? 'Groundout to ' + dir : 'Groundout';
      case 'FO': return dir ? 'Flyout to ' + dir : 'Flyout';
      case 'LO': return dir ? 'Lineout to ' + dir : 'Lineout';
      case 'DP': return dir ? 'Grounded into double play to ' + dir : 'Grounded into double play';
      case 'SAC': return dir ? 'Sacrifice bunt to ' + dir : 'Sacrifice bunt';
      case 'SF': return dir ? 'Sacrifice fly to ' + dir : 'Sacrifice fly';
      case 'E': return who ? 'Reached on an error by ' + who : 'Reached on an error';
      case 'FC': return dir ? "Fielder's choice to " + dir : "Fielder's choice";
    }
    return dir ? 'Groundout to ' + dir : 'Groundout';
  },
  // 成績表のマス：番号式（G6・1B7）。守備位置がないときは記号だけ。野選は位置を付けない
  paLabel(res, f, pos, pl, nl) { return res === 'FC' ? pl.FC : f >= 1 && f <= 9 ? pl[res] + f : nl[res]; },
  unknownName: 'Unknown (batting {n})', unknownShort: 'Unknown',
  away: 'Visitors', home: 'Home', starter: 'Starting pitcher', reliever: 'Reliever {n}',
  k: 'Strikeout', kLabel: 'K', kLabelL: 'ꓘ', bbLabel: 'BB', hbpLabel: 'HBP', kd: 'K-D3', kdText: 'Dropped third strike (reached first)',
  kLooking: 'Called strikeout', kSwinging: 'Swinging strikeout', bb: 'Walk', hbp: 'Hit by pitch',
  triplePlay: ' (triple play)', doublePlay: ' (double play)',
  bases: ['', 'first', 'second', 'third', 'home'],
  runnerOut: '{who} ({base}) out', runnerHome: '{who} ({base}) scores', runnerTo: '{who} ({base}) to {to}',
  batterOutTrying: 'batter out trying to advance', batterOut: 'batter out', batterHome: 'batter scores', batterTo: 'batter to {to}',
  lostRuns: 'the third out was a force out (or the batter was out), so {n} run(s) crossing the plate do not count',
  listSep: ', ',
  runWho: '{n}. {who}', runAdv: 'Advance', runOut: '{lab}: runner from {from}B out', runHome: '{lab}: scores', runTo: '{lab}: to {to}B',
  sub: '{team}, batting {n}: {change} ({pos})', subChange: '{old} → {new}', noPos: 'no position',
  pc: '{team} pitching change: {old} → {new}',
  bat: '{team}: next batter set to batting {n}',
  drop: '{team}: {who} (batting {n}) removed from the lineup',
  add: '{team}: {who} added at batting {n}', addPos: ' ({pos})',
  tb: 'Tiebreaker: no outs, {bases} ({list})', tbFull: 'bases loaded', tbTwo: 'runners on first and second', tbRunner: '{k}B {who}',
  cut: 'Side retired without a record (outs: {outs})',
  endAt: ' — ended in the {half} of inning {inn}{outs}', top: 'top', bottom: 'bottom', endOuts: ', {n} out(s)',
  winRelief: 'Reliever {w} pitched less than 1 inning and allowed runs in the inning he entered, so the winning pitcher is the next reliever, {next}.',
  winStarter: 'Starter {st} left before completing {inn} innings, so the winning pitcher{who}{short}', winIs: ' is reliever {w}.', winNone: ': none.',
  winShort: ' (The rules don’t cover games shorter than 5 innings, so this app requires one inning less than the number of defensive innings. Change it if your tournament has its own rule.)',
  winClose: 'The relievers’ innings pitched differ by less than 1 inning, so this is normally the official scorer’s call. Here, the reliever with the most innings pitched gets the win.',
  // 回の表示（「Top 5」「Bot 5」）と、回の番号だけの表示
  inning(inn, half) { return (half ? 'Bot ' : 'Top ') + inn; },
  innNo: '{n}',
  // 打順・守備の表記で、守備に就かなかった選手（代走・代打）。守備が変わったときは「PH-SS」のようにつなぐ
  posPR: 'PR', posPH: 'PH', posSep: '-',
  // 成績表の見出しと注記
  statHead: ['AB', 'H', 'RBI', 'SO', 'BB/HBP', 'R', 'AVG', 'OPS'],
  pitchHead: ['Pitcher', 'Inn', 'IP', 'NP', 'BF', 'H', 'SO', 'BB/HBP', 'R', 'ER', 'ERA', 'K rate'],
  extraHead: ['Batter', 'PA', '2B', '3B', 'HR', 'TB', 'SB', 'CS', 'SAC', 'SF', 'BB', 'HBP', 'GIDP', 'SLG', 'OBP', 'SB%', 'RISP AVG'],
  pitchCountNote: 'Running totals are per pitcher. In an inning with a pitching change, the count shows “previous pitcher’s total → new pitcher’s pitches”, and the pitch count shows “total (before + after)”.',
  legend: 'Results: red = hit (home run has a gold border) / blue = out / green = walk, HBP, or sacrifice. Name color = first defensive position (pink = pitcher, light blue = catcher, yellow = infielder, green = outfielder). Purple number = RBI, ● = scored.',
  erNote: 'Earned runs are estimated (excluding runners who reached on errors, runs scored on errors or passed balls, and runs after the inning would have ended without an error).',
  rateNote: 'ERA and K rate are per {reg} innings.',
  // 日付：「May 3, 2026」「5/3」
  dateLong(y, m, d) { return ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m - 1] + ' ' + d + ', ' + y; },
  dateShort: '{m}/{d}',
  dateTime(d) { return d.toLocaleString('en-US'); },
  mark: { W: 'W', L: 'L', S: 'S', H: 'H' },
  // 経過の文から打席の種類を見分けるときの文字（正規表現）。上の文と合わせる
  kindText: { k: '[Ss]trikeout', bb: 'Walk|Hit by pitch', walk: 'Walk', sac: 'Sacrifice', kd: 'Dropped third strike' },
  dateDay(d) { return d.toLocaleDateString('en-US'); }
};
