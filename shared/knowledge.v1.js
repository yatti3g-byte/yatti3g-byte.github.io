/**
 * DugoutTools 共通ナレッジ（v1）
 * - terms: BaseballDecode の用語カード
 * - 他アプリは id で参照し、説明文をコピーしない
 * - ブリッジ: localStorage dugout-bridge-v1
 */
(function (root) {
  "use strict";

  const BRIDGE_KEY = "dugout-bridge-v1";
  const BRIDGE_TTL_MS = 30 * 60 * 1000; // 30分

  function terms() {
    const list = root.DTKnowledgeTerms;
    return Array.isArray(list) ? list : [];
  }

  function get(id) {
    if (!id) return null;
    return terms().find(function (t) { return t && t.id === id; }) || null;
  }

  function withDrill() {
    return terms().filter(function (t) { return t && t.drill && t.drill.name; });
  }

  /** CoachSync の preDrills / postDrills 用（name + minutes 推定） */
  function drillAsMenuItem(term, defaultMinutes) {
    if (!term || !term.drill) return null;
    const minutes = typeof defaultMinutes === "number" ? defaultMinutes : guessMinutes(term.drill);
    return {
      name: String(term.drill.name).slice(0, 40),
      minutes: minutes,
      source: "baseballdecode",
      termId: term.id
    };
  }

  function guessMinutes(drill) {
    const reps = drill && drill.reps ? String(drill.reps) : "";
    if (/15\s*回|2セット/.test(reps)) return 10;
    if (/10\s*回/.test(reps)) return 10;
    if (/20\s*回/.test(reps)) return 12;
    return 10;
  }

  function writeBridge(payload) {
    try {
      const body = Object.assign({ at: Date.now(), v: 1 }, payload);
      localStorage.setItem(BRIDGE_KEY, JSON.stringify(body));
      return true;
    } catch (e) {
      return false;
    }
  }

  function readBridge() {
    try {
      const raw = localStorage.getItem(BRIDGE_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (!data || typeof data !== "object") return null;
      if (typeof data.at !== "number" || Date.now() - data.at > BRIDGE_TTL_MS) {
        localStorage.removeItem(BRIDGE_KEY);
        return null;
      }
      return data;
    } catch (e) {
      try { localStorage.removeItem(BRIDGE_KEY); } catch (_) {}
      return null;
    }
  }

  function clearBridge() {
    try { localStorage.removeItem(BRIDGE_KEY); } catch (_) {}
  }

  function queueAddDrillsToCoachSync(ids) {
    const list = (ids || []).map(get).filter(Boolean);
    if (!list.length) return false;
    return writeBridge({
      type: "add-pre-drills",
      ids: list.map(function (t) { return t.id; })
    });
  }

  function consumePreDrillsBridge() {
    const data = readBridge();
    if (!data || data.type !== "add-pre-drills" || !Array.isArray(data.ids)) return [];
    clearBridge();
    return data.ids.map(get).filter(Boolean).map(function (t) {
      return drillAsMenuItem(t);
    }).filter(Boolean);
  }

  root.DTKnowledge = {
    version: 1,
    terms: terms,
    get: get,
    withDrill: withDrill,
    drillAsMenuItem: drillAsMenuItem,
    queueAddDrillsToCoachSync: queueAddDrillsToCoachSync,
    consumePreDrillsBridge: consumePreDrillsBridge,
    readBridge: readBridge,
    clearBridge: clearBridge,
    BRIDGE_KEY: BRIDGE_KEY
  };
})(window);
