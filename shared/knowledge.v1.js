(function (root) {
  "use strict";

  // 共通ナレッジ（DUGOUTTOOLS.md §6）。
  // BaseballDecode の用語・ドリルの正文は shared/knowledge/terms-*.v1.js に置き、
  // 各アプリは id で参照する（説明文をコピーしない）。使い方は shared/knowledge/README.md。
  // 外へ何も送らない。外部ライブラリを読みこまない。どの関数も例外を投げない。
  // ブリッジ（アプリ間の受け渡し）は共通接頭辞 dugout- のキー dugout-bridge-v1 に置き、30分で期限切れ。
  // 保存は shared/storage.v1.js（DTStorage）経由。部品が読み込めていないときは localStorage を直接使う予備で動く。
  // DTStorage の有無は呼ぶたびに確かめるので、storage.v1.js との読み込み順はどちらでもよい。

  var BRIDGE_KEY = "dugout-bridge-v1";
  var BRIDGE_PREFIX = "dugout-";
  var BRIDGE_TTL_MS = 30 * 60 * 1000; // 30分
  var MAX_PRE_DRILLS = 4; // CoachSync の preDrills の上限に合わせる

  function clone(value) {
    try {
      return JSON.parse(JSON.stringify(value));
    } catch (e) {
      return null;
    }
  }

  function rawTerms() {
    try {
      var list = root.DTKnowledgeTerms;
      return Array.isArray(list) ? list : [];
    } catch (e) {
      return [];
    }
  }

  // 受け手が書き換えても共通データが変わらないよう、複製を返す
  function terms() {
    try {
      var out = [];
      var list = rawTerms();
      for (var i = 0; i < list.length; i++) {
        var copy = clone(list[i]);
        if (copy !== null) out.push(copy);
      }
      return out;
    } catch (e) {
      return [];
    }
  }

  function get(id) {
    try {
      if (typeof id !== "string" || !id) return null;
      var list = rawTerms();
      for (var i = 0; i < list.length; i++) {
        if (list[i] && list[i].id === id) return clone(list[i]);
      }
      return null;
    } catch (e) {
      return null;
    }
  }

  function hasDrill(term) {
    return !!(term && typeof term.id === "string" && term.id &&
      term.drill && typeof term.drill.name === "string" && term.drill.name.trim());
  }

  function withDrill() {
    try {
      return terms().filter(hasDrill);
    } catch (e) {
      return [];
    }
  }

  function clampMinutes(value) {
    var n = Math.round(value);
    if (!isFinite(n)) return 10;
    if (n < 0) return 0;
    if (n > 120) return 120;
    return n;
  }

  // reps の書き方（例「10回 × 2セット」「20球 × 2セット」「5mダッシュ × 8本」）から分数を推定する。
  // 回・球・本の数を合計し、セット数を掛けた量で分ける。数が読めないものは10分。
  function guessMinutes(drill) {
    try {
      var reps = drill && drill.reps ? String(drill.reps) : "";
      var total = 0;
      var counts = reps.match(/\d+\s*(?:回|球|本)/g) || [];
      for (var i = 0; i < counts.length; i++) total += parseInt(counts[i], 10) || 0;
      if (!total) return 10;
      var sets = 1;
      var setMatches = reps.match(/\d+\s*セット/g) || [];
      for (var j = 0; j < setMatches.length; j++) {
        var s = parseInt(setMatches[j], 10) || 1;
        if (s > sets) sets = s;
      }
      var volume = total * sets;
      if (volume <= 8) return 5;
      if (volume <= 15) return 8;
      if (volume <= 25) return 10;
      if (volume <= 40) return 15;
      return 20;
    } catch (e) {
      return 10;
    }
  }

  // CoachSync の preDrills / postDrills 用（name + minutes）。
  // source / termId は、将来「どの用語から来たか」を画面に出すための控え（CoachSync 側では今は削られる）。
  function drillAsMenuItem(term, defaultMinutes) {
    try {
      if (!term || !term.drill || typeof term.drill.name !== "string" || !term.drill.name.trim()) return null;
      var minutes = (typeof defaultMinutes === "number" && isFinite(defaultMinutes))
        ? clampMinutes(defaultMinutes)
        : guessMinutes(term.drill);
      return {
        name: term.drill.name.trim().slice(0, 40),
        minutes: minutes,
        source: "baseballdecode",
        termId: typeof term.id === "string" ? term.id : null
      };
    } catch (e) {
      return null;
    }
  }

  // ---- ブリッジの保存（DTStorage 経由。部品がないときは localStorage 直接の予備） ----
  function storageScope() {
    try {
      if (root.DTStorage && typeof root.DTStorage.scope === "function") return root.DTStorage.scope(BRIDGE_PREFIX);
    } catch (e) {}
    return null;
  }

  function writeBridge(payload) {
    try {
      var body = { at: Date.now(), v: 1, type: payload.type, ids: payload.ids };
      var scope = storageScope();
      if (scope) return scope.write(BRIDGE_KEY, body) === true;
      root.localStorage.setItem(BRIDGE_KEY, JSON.stringify(body));
      return true;
    } catch (e) {
      return false;
    }
  }

  function clearBridge() {
    try {
      var scope = storageScope();
      if (scope) return scope.remove(BRIDGE_KEY) === true;
      root.localStorage.removeItem(BRIDGE_KEY);
      return true;
    } catch (e) {
      return false;
    }
  }

  // 読んで確かめる。期限切れ・未来の時刻・未知の版・壊れた形は、その場で消して null を返す
  function readBridge() {
    try {
      var data = null;
      var scope = storageScope();
      if (scope) {
        var result = scope.read(BRIDGE_KEY);
        if (!result || !result.ok) {
          if (result && result.reason === "broken") clearBridge();
          return null;
        }
        data = result.value;
      } else {
        var raw = root.localStorage.getItem(BRIDGE_KEY);
        if (!raw) return null;
        try {
          data = JSON.parse(raw);
        } catch (e) {
          clearBridge();
          return null;
        }
      }
      var now = Date.now();
      if (!data || typeof data !== "object" || data.v !== 1 ||
          typeof data.at !== "number" || !isFinite(data.at) ||
          data.at > now || now - data.at > BRIDGE_TTL_MS ||
          data.type !== "add-pre-drills" || !Array.isArray(data.ids)) {
        clearBridge();
        return null;
      }
      return data;
    } catch (e) {
      return null;
    }
  }

  // BaseballDecode など送り手から呼ぶ。重複を除き、先頭4件（CoachSync の上限）だけを送る。
  // 戻り値 { ok, count, dropped }：dropped は上限で送らなかった件数（呼び出し側で知らせるため）
  function queueAddDrillsToCoachSync(ids) {
    try {
      if (!Array.isArray(ids)) return { ok: false, count: 0, dropped: 0 };
      var seen = {};
      var picked = [];
      for (var i = 0; i < ids.length; i++) {
        var id = ids[i];
        if (typeof id !== "string" || !id || seen[id]) continue;
        seen[id] = true;
        var term = get(id);
        if (term && drillAsMenuItem(term)) picked.push(id);
      }
      if (!picked.length) return { ok: false, count: 0, dropped: 0 };
      var sent = picked.slice(0, MAX_PRE_DRILLS);
      var ok = writeBridge({ type: "add-pre-drills", ids: sent });
      return { ok: ok, count: ok ? sent.length : 0, dropped: picked.length - sent.length };
    } catch (e) {
      return { ok: false, count: 0, dropped: 0 };
    }
  }

  // CoachSync など受け手から呼ぶ。読むだけで消さない。
  // 実際に足せたときに clearBridge() で消すこと（足せなかった分を黙って消さないため）
  function peekPreDrillsBridge() {
    try {
      var data = readBridge();
      if (!data) return [];
      var seen = {};
      var items = [];
      for (var i = 0; i < data.ids.length && items.length < MAX_PRE_DRILLS; i++) {
        var id = data.ids[i];
        if (typeof id !== "string" || !id || seen[id]) continue;
        seen[id] = true;
        var item = drillAsMenuItem(get(id));
        if (item) items.push(item);
      }
      return items;
    } catch (e) {
      return [];
    }
  }

  // 読んで消す。受け手に足す余地があると分かっているときだけ使うこと。
  // 余地が分からないときは peekPreDrillsBridge() で読んで、足せてから clearBridge() する
  function consumePreDrillsBridge() {
    try {
      var items = peekPreDrillsBridge();
      if (items.length) clearBridge();
      return items;
    } catch (e) {
      return [];
    }
  }

  root.DTKnowledge = {
    version: 1,
    terms: terms,
    get: get,
    withDrill: withDrill,
    drillAsMenuItem: drillAsMenuItem,
    queueAddDrillsToCoachSync: queueAddDrillsToCoachSync,
    peekPreDrillsBridge: peekPreDrillsBridge,
    consumePreDrillsBridge: consumePreDrillsBridge,
    readBridge: readBridge,
    clearBridge: clearBridge,
    BRIDGE_KEY: BRIDGE_KEY,
    MAX_PRE_DRILLS: MAX_PRE_DRILLS
  };
})(typeof window !== "undefined" ? window : globalThis);
