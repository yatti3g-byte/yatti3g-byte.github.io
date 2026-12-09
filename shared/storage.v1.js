(function (root) {
  "use strict";

  var messages = {
    ja: {
      saveFailed: "保存できませんでした。端末の空き容量か、プライベートブラウズでないかを確かめてください。",
      removeFailed: "削除できませんでした。端末の保存状態を確かめてください。",
      broken: "保存したデータを読めませんでした。データは消さずに残しています。",
      unavailable: "端末内の保存を利用できません。ブラウザの設定を確かめてください。",
      migrateFailed: "保存先を移せませんでした。以前の保存先のデータは残しています。",
      conflict: "以前の保存先に、別の記録が残っています。消さずに残しています。"
    },
    en: {
      saveFailed: "Could not save. Check the device's available storage and whether private browsing is enabled.",
      removeFailed: "Could not remove the data. Check the device's storage.",
      broken: "Saved data could not be read. It has been kept without changes.",
      unavailable: "Device storage is unavailable. Check your browser settings.",
      migrateFailed: "Could not move the saved data. The previous copy has been kept.",
      conflict: "Different data remains in the previous location. Both copies have been kept."
    },
    es: {
      saveFailed: "No se pudo guardar. Comprueba el espacio disponible y si la navegación privada está activada.",
      removeFailed: "No se pudieron eliminar los datos. Comprueba el almacenamiento del dispositivo.",
      broken: "No se pudieron leer los datos guardados. Se conservaron sin cambios.",
      unavailable: "El almacenamiento del dispositivo no está disponible. Comprueba la configuración del navegador.",
      migrateFailed: "No se pudieron mover los datos. Se conservó la copia anterior.",
      conflict: "Hay datos distintos en la ubicación anterior. Se conservaron ambas copias."
    }
  };

  function report(message) {
    try {
      if (root.console && typeof root.console.error === "function") root.console.error(message);
    } catch (e) {}
  }

  function scope(prefix) {
    var validPrefix = typeof prefix === "string" && prefix.length > 0;
    if (!validPrefix) report("DTStorage.scope: prefix must be a non-empty string");

    function validKey(key) {
      if (validPrefix && typeof key === "string" && key.indexOf(prefix) === 0) return true;
      report("DTStorage: key must start with the app prefix");
      return false;
    }

    function getStorage() {
      try {
        return root.localStorage || null;
      } catch (e) {
        return null;
      }
    }

    function readRaw(key) {
      var storage = getStorage();
      if (!storage) return { ok: false, raw: null };
      try {
        return { ok: true, raw: storage.getItem(key) };
      } catch (e) {
        return { ok: false, raw: null };
      }
    }

    function read(key, options) {
      if (!validKey(key)) return { ok: false, reason: "unavailable", raw: null };
      var result = readRaw(key);
      if (!result.ok) return { ok: false, reason: "unavailable", raw: result.raw };
      if (result.raw === null) return { ok: false, reason: "missing", raw: null };
      try {
        var value = JSON.parse(result.raw);
        if (options && typeof options.validate === "function" && !options.validate(value)) {
          return { ok: false, reason: "broken", raw: result.raw };
        }
        return { ok: true, value: value };
      } catch (e) {
        return { ok: false, reason: "broken", raw: result.raw };
      }
    }

    function write(key, value) {
      if (!validKey(key)) return false;
      var text;
      try {
        text = JSON.stringify(value);
        if (typeof text !== "string") return false;
        var storage = getStorage();
        if (!storage) return false;
        storage.setItem(key, text);
        return storage.getItem(key) === text;
      } catch (e) {
        return false;
      }
    }

    function remove(key) {
      if (!validKey(key)) return false;
      var storage = getStorage();
      if (!storage) return false;
      try {
        storage.removeItem(key);
        return storage.getItem(key) === null;
      } catch (e) {
        return false;
      }
    }

    function migrate(oldKey, newKey) {
      if (typeof oldKey !== "string" || oldKey.length === 0 || !validKey(newKey)) return "failed";
      if (oldKey === newKey) return "moved";
      var storage = getStorage();
      if (!storage) return "failed";
      var oldRaw, newRaw;
      try {
        oldRaw = storage.getItem(oldKey);
        if (oldRaw === null) return "none";
        newRaw = storage.getItem(newKey);
      } catch (e) {
        return "failed";
      }
      if (newRaw !== null) {
        if (oldRaw !== newRaw) return "conflict";
      } else {
        try {
          storage.setItem(newKey, oldRaw);
          if (storage.getItem(newKey) !== oldRaw) return "failed";
        } catch (e) {
          return "failed";
        }
      }
      try {
        storage.removeItem(oldKey);
        if (storage.getItem(oldKey) !== null) return "failed";
      } catch (e) {
        return "failed";
      }
      return "moved";
    }

    return { read: read, write: write, remove: remove, migrate: migrate };
  }

  function message(kind, lang) {
    var language = typeof lang === "string" && Object.prototype.hasOwnProperty.call(messages, lang) ? lang : "ja";
    var text = typeof kind === "string" ? messages[language][kind] : null;
    return typeof text === "string" ? text : messages.ja.unavailable;
  }

  root.DTStorage = { scope: scope, message: message };
})(typeof window !== "undefined" ? window : globalThis);
