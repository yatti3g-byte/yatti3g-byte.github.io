/**
 * DugoutTools 共通ナレッジ API v1
 * 正本: shared/knowledge/terms-*.v1.js → window.DTKnowledgeTerms
 * アプリは説明文をコピーせず、id で参照する。
 */
(function (root) {
  "use strict";

  function list() {
    return Array.isArray(root.DTKnowledgeTerms) ? root.DTKnowledgeTerms : [];
  }

  function get(id) {
    if (id == null || id === "") return null;
    var i, t, arr = list();
    for (i = 0; i < arr.length; i++) {
      t = arr[i];
      if (t && t.id === id) return t;
    }
    return null;
  }

  function withDrill() {
    return list().filter(function (t) {
      return t && t.drill && t.drill.name;
    });
  }

  function byCategory(category) {
    return list().filter(function (t) {
      return t && t.category === category;
    });
  }

  function byLayer(layer) {
    return list().filter(function (t) {
      return t && t.layer === layer;
    });
  }

  /** CoachSync の preDrills 用（name + minutes）。本文の正本は触らない。 */
  function asMenuItem(term, minutes) {
    if (!term || !term.drill || !term.drill.name) return null;
    var m = typeof minutes === "number" ? minutes : 10;
    return {
      name: String(term.drill.name).slice(0, 40),
      minutes: m,
      termId: term.id
    };
  }

  root.DTKnowledge = {
    version: 1,
    terms: list,
    get: get,
    withDrill: withDrill,
    byCategory: byCategory,
    byLayer: byLayer,
    asMenuItem: asMenuItem
  };
})(typeof window !== "undefined" ? window : this);
