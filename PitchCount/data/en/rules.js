// PitchCount の英語版のルールの表示の文と出典（RULE_TEXT.en）。計算は app.js の RULES（llus・pitchsmart・custom）。
// langs.js の en の行の rules: 'PC_RULES_EN' から読む。数字は出典で確かめ、確かめた日を checked に書く。
// 出典（2027-01-02 確認）：
// - Little League Regulation VI https://www.littleleague.org/playing-rules/pitch-count/
// - Pitch Smart（MLB・USA Baseball）https://www.mlb.com/pitch-smart/pitching-guidelines
window.PC_RULES_EN = {
  checked: 'January 2, 2027',
  // 英語版で出すルール（各言語圏のルールだけ。日本のルールは出さない）
  order: ['llus', 'pitchsmart', 'custom'],
  rules: {
    llus: {
      name: 'Little League (Regulation VI)',
      short: 'Little League',
      desc: 'Daily limit by league age (50-95 pitches) and required rest days. No pitching on 3 days in a row',
      classes: { u8: 'League age 6-8', u10: 'League age 9-10', u12: 'League age 11-12', u14: 'League age 13-14', u16: 'League age 15-16' },
      lines: [
        '- Daily limit by league age: 6-8: 50, 9-10: 75, 11-12: 85, 13-16: 95',
        '- Rest days (league age 14 and under): 1-20 pitches: none, 21-35: 1 day, 36-50: 2 days, 51-65: 3 days, 66 or more: 4 days',
        '- Rest days (league age 15-16): 1-30 pitches: none, 31-45: 1 day, 46-60: 2 days, 61-75: 3 days, 76 or more: 4 days',
        '- A player may not pitch on 3 days in a row',
        '- If the limit is reached during an at-bat, the pitcher may finish that batter. Rest days are based on the count at the first pitch to that batter. This app uses the total pitches thrown, so it may show one extra rest day when a threshold is crossed during an at-bat',
        '- Minor, Major and Intermediate (50-70) players may pitch in only one game a day. A player who throws 41 or more pitches may not catch for the rest of that day, unless they reached 40 during an at-bat and left the mound after finishing that batter, before pitching to another one. And a player who catches 4 or more innings may not pitch that day (this app doesn’t track catching)'
      ]
    },
    pitchsmart: {
      name: 'Pitch Smart (MLB and USA Baseball guidelines)',
      short: 'Pitch Smart',
      desc: 'Recommended daily max by age (50-105 pitches) and rest days. These are guidelines, not league rules',
      classes: { u8: 'Ages 7-8', u10: 'Ages 9-10', u12: 'Ages 11-12', u14: 'Ages 13-14', u16: 'Ages 15-16', u18: 'Ages 17-18' },
      lines: [
        '- These are recommended guidelines from MLB and USA Baseball, not league rules',
        '- Daily max by age: 7-8: 50, 9-10: 75, 11-12: 85, 13-14: 95, 15-16: 95, 17-18: 105',
        '- Rest days (ages 14 and under): 1-20 pitches: none, 21-35: 1 day, 36-50: 2 days, 51-65: 3 days, 66 or more: 4 days',
        '- Rest days (ages 15-16): 1-30 pitches: none, 31-45: 1 day, 46-60: 2 days, 61-75: 3 days, 76 or more: 4 days',
        '- Rest days (ages 17-18): 1-30 pitches: none, 31-45: 1 day, 46-60: 2 days, 61-80: 3 days, 81 or more: 4 days',
        '- Do not pitch on 3 days in a row'
      ]
    },
    custom: {
      name: 'Custom limits',
      short: 'Custom',
      desc: 'Enter your own daily, 2-day and weekly limits (tournament rules or team policy)'
    }
  },
  sources: [
    'Little League: Little League Baseball Regulation VI. Daily limit by league age: 6-8: 50, 9-10: 75, 11-12: 85, 13-16: 95. Rest days for league age 14 and under: 21-35 pitches 1 day, 36-50 2 days, 51-65 3 days, 66 or more 4 days. For 15-16: 31-45 pitches 1 day, 46-60 2 days, 61-75 3 days, 76 or more 4 days. A player may never pitch on 3 consecutive days. A pitcher who reaches the limit during an at-bat may finish that batter. A pitcher may finish the batter when reaching the limit, and rest days are based on the count at the first pitch to that batter. One game a day for Minors, Majors and Intermediate. 41 or more pitches: no catching that day (except when 40 was reached during an at-bat and the pitcher left after that batter). Catching 4 or more innings: no pitching that day. <a href="https://www.littleleague.org/playing-rules/pitch-count/" target="_blank" rel="noopener">littleleague.org</a>',
    'Pitch Smart: guidelines from MLB and USA Baseball. They are recommendations, not league rules. Ages 14 and under use the same numbers as Little League. Ages 17-18: 105 pitches a day; rest days: 31-45 pitches 1 day, 46-60 2 days, 61-80 3 days, 81 or more 4 days. Do not pitch on 3 consecutive days at any age. <a href="https://www.mlb.com/pitch-smart/pitching-guidelines" target="_blank" rel="noopener">mlb.com/pitch-smart</a>',
    '"1 week" is counted as the last 7 days including that day. Tournaments and local leagues can have different rules, so check your tournament rules first.'
  ]
};
