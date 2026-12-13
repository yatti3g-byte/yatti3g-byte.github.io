/* knowledge terms v1 / 打者 — サンプル1件（API検証用）。54語の正本は BaseballDecode 接続時に投入 */
(function (w) {
  w.DTKnowledgeTerms = (w.DTKnowledgeTerms || []).concat([
    {
      id: "bat-001",
      layer: "L3",
      category: "打者",
      roles: ["打者・走者・コーチャー"],
      title: "体がひらく",
      symptoms: ["差し込まれる", "引っ掛けゴロが多い", "外角が届かない"],
      translation:
        "踏み出した前足（投手側の足）が地面に着く「前」に、おへそと胸の正面がピッチャーの方を向いてしまうこと。",
      drill: {
        name: "前足クローズ・ステップ素振り",
        steps: [
          "普段の構えから、ピッチャー側の足（前足）だけを「靴1足分」ホームベース寄り（内側）へ踏み出して構える。",
          "おへそが三塁側（左打者なら一塁側）を向いたままの状態から、その場で10回フルスイングする。",
          "慣れてきたら元のスタンスに戻し、今と同じ「おへそが残る感覚」で5回振る。"
        ],
        reps: "クローズ10回 ＋ 通常5回 × 2セット",
        goal: "振り終わったあと、後ろ足のつま先がピッチャー方向へ自然に回転し、バランスよく立てていればOK。"
      },
      relatedIds: ["bat-002", "bat-003", "bat-006"],
      diagramType: "bat-open"
    }
  ]);
})(typeof window !== "undefined" ? window : this);
