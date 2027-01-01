// TapScore スペイン語版：試合のデータ（コード）から表示の文を作るときの言葉（app.js の ENGINE_TEXT.ja と同じ項目）。
// TapScore/I18N.md 決定1・段階5a。訳語は BaseballDecode/GLOSSARY.md（中南米 es-419）にそろえる。表にない言葉は I18N.md の段階5の表に書く。
// - 成績表のマスは英語版と同じ番号式（G6・F8・L4・1B7・DP6・SAC1・SF9・E6・FC）。空振り三振 K、見逃し三振 ꓘ、振り逃げ K-D3、四球 BB、死球 HBP
// - 守備位置は P・C・1B・2B・3B・SS・LF・CF・RF、指名打者は BD（bateador designado）。代打 BE・代走 CE（emergente）
// - 経過の文は言葉で書く（「Rodado al campocorto」「Sencillo al jardín izquierdo」）
// - スペイン語はネイティブの確認がまだ（GLOSSARY.md と同じ）
// {name} は値を入れる所。関数の項目は、語順が違うので関数ごと持つ。
window.TS_ENGINE_TEXT_ES = {
  pos: ['', 'P', 'C', '1B', '2B', '3B', 'SS', 'LF', 'CF', 'RF', 'BD'],
  // 守備位置の名前（打球の向きの見出しなどに使う）
  posk: ['', 'lanzador', 'receptor', 'primera base', 'segunda base', 'tercera base', 'campocorto', 'jardinero izquierdo', 'jardinero central', 'jardinero derecho'],
  why: { reg: '', time: 'límite de tiempo', cold: 'regla de nocaut', rain: 'lluvia', other: 'suspendido' },
  ended: 'Final', endWhy: ' ({why})',
  res: { '1B': 'Sencillo', '2B': 'Doble', '3B': 'Triple', HR: 'Jonrón', GO: 'Rodado', FO: 'Elevado', LO: 'Línea', DP: 'Doble play', SAC: 'Toque de sacrificio', SF: 'Elevado de sacrificio', E: 'Error', FC: 'Jugada de selección' },
  pl: { '1B': '1B', '2B': '2B', '3B': '3B', HR: 'HR', GO: 'G', FO: 'F', LO: 'L', DP: 'DP', SAC: 'SAC', SF: 'SF', E: 'E', FC: 'FC' },
  nl: { '1B': '1B', '2B': '2B', '3B': '3B', HR: 'HR', GO: 'G', FO: 'F', LO: 'L', DP: 'DP', SAC: 'SAC', SF: 'SF', E: 'E', FC: 'FC' },
  runk: { SB: 'Base robada', WP: 'Wild pitch', PB: 'Passed ball', BK: 'Balk', ADV: 'Otro avance', CS: 'Out robando', PO: 'Pickoff / out en las bases' },
  // 打球の結果の文。安打・凡打は打球の向き（al jardín izquierdo・al campocorto など）、失策は守った人（del campocorto など）で書く
  resText(res, f) {
    const to = ['', 'al lanzador', 'al receptor', 'a primera', 'a segunda', 'a tercera', 'al campocorto', 'al jardín izquierdo', 'al jardín central', 'al jardín derecho'][f] || '';
    const of = ['', 'del lanzador', 'del receptor', 'del primera base', 'del segunda base', 'del tercera base', 'del campocorto', 'del jardinero izquierdo', 'del jardinero central', 'del jardinero derecho'][f] || '';
    const inf = f >= 1 && f <= 6;
    const w = (a, b) => b ? a + ' ' + b : a;
    switch (res) {
      case '1B': return !to ? 'Sencillo' : inf ? 'Hit de cuadro ' + to : 'Sencillo ' + to;
      case '2B': return w('Doble', to);
      case '3B': return w('Triple', to);
      case 'HR': return w('Jonrón', to);
      case 'GO': return w('Rodado', to);
      case 'FO': return w('Elevado', to);
      case 'LO': return w('Línea', to);
      case 'DP': return to ? 'Rodado ' + to + ' para doble play' : 'Rodado para doble play';
      case 'SAC': return w('Toque de sacrificio', to);
      case 'SF': return w('Elevado de sacrificio', to);
      case 'E': return of ? 'Se embasa por error ' + of : 'Se embasa por error';
      case 'FC': return w('Jugada de selección', to);
    }
    return w('Rodado', to);
  },
  // 成績表のマス：番号式（G6・1B7）。守備位置がないときは記号だけ。野選は位置を付けない（英語版と同じ）
  paLabel(res, f, pos, pl, nl) { return res === 'FC' ? pl.FC : f >= 1 && f <= 9 ? pl[res] + f : nl[res]; },
  unknownName: 'Sin nombre (turno {n})', unknownShort: 'Sin nombre',
  away: 'Visitante', home: 'Local', starter: 'Abridor', reliever: 'Relevista {n}',
  k: 'Ponche', kLabel: 'K', kLabelL: 'ꓘ', bbLabel: 'BB', hbpLabel: 'HBP', kd: 'K-D3', kdText: 'Tercer strike no atrapado (llega a primera)',
  kLooking: 'Ponche cantado', kSwinging: 'Ponche abanicando', bb: 'Base por bolas', hbp: 'Pelotazo',
  triplePlay: ' (triple play)', doublePlay: ' (doble play)',
  bases: ['', 'primera', 'segunda', 'tercera', 'home'],
  runnerOut: '{who} ({base}) out', runnerHome: '{who} ({base}) anota', runnerTo: '{who} ({base}) a {to}',
  batterOutTrying: 'bateador out al intentar avanzar', batterOut: 'bateador out', batterHome: 'bateador anota', batterTo: 'bateador a {to}',
  lostRuns: 'el tercer out fue forzado (o fue out el bateador), así que {n} carrera(s) no cuentan',
  listSep: ', ',
  runWho: '{n}. {who}', runAdv: 'Avance', runOut: '{lab}: out del corredor de {from}B', runHome: '{lab}: anota', runTo: '{lab}: a {to}B',
  sub: '{team}, turno {n}: {change} ({pos})', subChange: '{old} → {new}', noPos: 'sin posición',
  pc: '{team}, cambio de lanzador: {old} → {new}',
  bat: '{team}: el siguiente bateador es el turno {n}',
  drop: '{team}: {who} (turno {n}) sale del orden al bate',
  add: '{team}: {who} entra en el turno {n}', addPos: ' ({pos})',
  tb: 'Desempate: sin outs, {bases} ({list})', tbFull: 'bases llenas', tbTwo: 'corredores en primera y segunda', tbRunner: '{k}B {who}',
  cut: 'Se cierra la entrada sin registro (outs: {outs})',
  endAt: ' — terminó en la {half} de la entrada {inn}{outs}', top: 'parte alta', bottom: 'parte baja', endOuts: ', {n} out(s)',
  winRelief: 'El relevista {w} lanzó menos de 1 entrada y permitió carreras en la entrada en que entró, así que el lanzador ganador es el siguiente relevista, {next}.',
  winStarter: 'El abridor {st} salió antes de completar {inn} entradas, así que el lanzador ganador{who}{short}', winIs: ' es el relevista {w}.', winNone: ': ninguno.',
  winShort: ' (Las reglas no cubren juegos de menos de 5 entradas, así que esta app pide una entrada menos que las entradas jugadas a la defensiva. Cámbialo si tu torneo tiene su propia regla.)',
  winClose: 'Las entradas lanzadas por los relevistas difieren en menos de 1 entrada, así que normalmente lo decide el anotador oficial. Aquí se le da la victoria al relevista con más entradas lanzadas.',
  // 回の表示（「Alta del 5」「Baja del 5」）と、回の番号だけの表示
  inning(inn, half) { return (half ? 'Baja del ' : 'Alta del ') + inn; },
  innNo: '{n}',
  // 打順・守備の表記で、守備に就かなかった選手（代走 CE・代打 BE）。守備が変わったときは「BE-SS」のようにつなぐ
  posPR: 'CE', posPH: 'BE', posSep: '-',
  // 成績表の見出しと注記（中南米で使われる略し方。VB＝veces al bate、CI＝carreras impulsadas、CA＝carreras anotadas、PRO＝promedio）
  statHead: ['VB', 'H', 'CI', 'K', 'BB/HBP', 'CA', 'PRO', 'OPS'],
  pitchHead: ['Lanzador', 'Entr.', 'EL', 'Lanz.', 'BF', 'H', 'K', 'BB/HBP', 'C', 'CL', 'EFE', 'Tasa K'],
  extraHead: ['Bateador', 'AP', '2B', '3B', 'HR', 'TB', 'BR', 'OR', 'TS', 'ES', 'BB', 'HBP', 'RDP', 'SLG', 'OBP', '% BR', 'PRO EPA'],
  pitchCountNote: 'Los totales acumulados son por lanzador. En una entrada con cambio de lanzador, el conteo muestra “total del lanzador anterior → lanzamientos del nuevo”, y los lanzamientos muestran “total (antes + después)”.',
  legend: 'Resultados: rojo = hit (el jonrón tiene borde dorado) / azul = out / verde = base por bolas, pelotazo o sacrificio. Color del nombre = primera posición defensiva (rosa = lanzador, celeste = receptor, amarillo = cuadro, verde = jardines). Número morado = carreras impulsadas, ● = anotó.',
  erNote: 'Las carreras limpias son aproximadas (no cuentan los corredores que se embasaron por error, las carreras por error o passed ball, ni las carreras después de cuando la entrada habría terminado sin el error).',
  rateNote: 'La efectividad (EFE) y la tasa de ponches son por {reg} entradas.',
  // 日付：「3 de mayo de 2026」「3/5」（日/月）
  dateLong(y, m, d) { return d + ' de ' + ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'][m - 1] + ' de ' + y; },
  dateShort: '{d}/{m}',
  dateTime(d) { return d.toLocaleString('es-419'); },
  // 勝・敗・セーブ・ホールドの印（G＝ganado、P＝perdido、S＝salvado、H＝hold）
  mark: { W: 'G', L: 'P', S: 'S', H: 'H' },
  // 経過の文から打席の種類を見分けるときの文字（正規表現）。上の文と合わせる
  kindText: { k: 'Ponche', bb: 'Base por bolas|Pelotazo', walk: 'Base por bolas', sac: 'sacrificio', kd: 'Tercer strike no atrapado' },
  dateDay(d) { return d.toLocaleDateString('es-419'); }
};
