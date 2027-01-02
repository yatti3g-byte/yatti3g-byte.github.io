// PitchCount のスペイン語版のルールの表示の文と出典（RULE_TEXT.es）。計算は app.js の RULES（llus・custom）。
// langs.js の es の行の rules: 'PC_RULES_ES' から読む。数字は出典で確かめ、確かめた日を checked に書く。
// スペイン語版で出すルールは、2026-12-29 に持ち主が決めた（I18N.md「決定済み」の11）：Pequeñas Ligas（Little League）と自分で決める。
// 出典（2027-01-02 確認。打席の途中・1日1試合・キャッチャーの行を足した日）：
// - Little League Regulation VI https://www.littleleague.org/playing-rules/pitch-count/
window.PC_RULES_ES = {
  checked: '2 de enero de 2027',
  // スペイン語版で出すルール（各言語圏のルールだけ。日本のルールは出さない）
  order: ['llus', 'custom'],
  rules: {
    llus: {
      name: 'Pequeñas Ligas (Little League, Regulación VI)',
      short: 'Pequeñas Ligas',
      desc: 'Límite diario según la edad de liga (50-95 lanzamientos) y días de descanso obligatorios. No se puede lanzar 3 días seguidos',
      classes: { u8: 'Edad de liga 6-8', u10: 'Edad de liga 9-10', u12: 'Edad de liga 11-12', u14: 'Edad de liga 13-14', u16: 'Edad de liga 15-16' },
      lines: [
        '- Límite diario según la edad de liga: 6-8: 50, 9-10: 75, 11-12: 85, 13-16: 95',
        '- Días de descanso (edad de liga de 14 o menos): 1-20 lanzamientos: ninguno, 21-35: 1 día, 36-50: 2 días, 51-65: 3 días, 66 o más: 4 días',
        '- Días de descanso (edad de liga 15-16): 1-30 lanzamientos: ninguno, 31-45: 1 día, 46-60: 2 días, 61-75: 3 días, 76 o más: 4 días',
        '- Un jugador no puede lanzar 3 días seguidos',
        '- Si llega al límite durante un turno al bate, el lanzador puede terminar con ese bateador. Los días de descanso se cuentan con los lanzamientos que llevaba en el primer lanzamiento a ese bateador. Esta app usa el total lanzado, así que puede mostrar un día de descanso de más cuando se cruza un límite durante un turno',
        '- En Minors, Majors e Intermedia (50-70) solo se puede lanzar en un juego por día. Quien lanza 41 o más no puede ser receptor el resto del día, salvo si llegó a 40 durante un turno al bate y dejó el montículo al terminar con ese bateador, antes de lanzarle a otro. Y quien es receptor 4 entradas o más no puede lanzar ese día (esta app no cuenta el trabajo de receptor)'
      ]
    },
    custom: {
      name: 'Límites propios',
      short: 'Límites propios',
      desc: 'Ingresa tus propios límites por día, por 2 días seguidos y por semana (reglas del torneo o del equipo)'
    }
  },
  sources: [
    'Pequeñas Ligas: Regulación VI de Little League Baseball. Límite diario según la edad de liga: 6-8: 50, 9-10: 75, 11-12: 85, 13-16: 95. Días de descanso para edad de liga de 14 o menos: 21-35 lanzamientos 1 día, 36-50 2 días, 51-65 3 días, 66 o más 4 días. Para 15-16: 31-45 lanzamientos 1 día, 46-60 2 días, 61-75 3 días, 76 o más 4 días. Un jugador nunca puede lanzar 3 días seguidos. Un lanzador que llega al límite durante un turno al bate puede terminar con ese bateador. <a href="https://www.littleleague.org/playing-rules/pitch-count/" target="_blank" rel="noopener">littleleague.org</a> (en inglés) El lanzador puede terminar con el bateador al llegar al límite, y el descanso se cuenta con los lanzamientos al primer lanzamiento a ese bateador. Un juego por día en Minors, Majors e Intermedia. 41 lanzamientos o más: no puede ser receptor ese día (salvo si llegó a 40 durante un turno y salió al terminar con ese bateador). Receptor 4 entradas o más: no puede lanzar ese día.',
    '“1 semana” son los últimos 7 días contando ese día. Los torneos, las ligas locales y las federaciones de cada país pueden tener otras reglas, así que revisa primero las reglas de tu torneo. Si tu torneo usa otros números, elige “Límites propios”.'
  ]
};
