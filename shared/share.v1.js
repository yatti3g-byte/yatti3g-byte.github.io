(function (root) {
  "use strict";

  // 共有・コピーの共通部品（DUGOUTTOOLS.md §6・§7）。
  // 利用者の文字やファイルを外へ送ったり保存したりしない。
  // どの関数も例外を投げない。結果は戻り値で知らせる。

  var messages = {
    ja: {
      copied: "コピーしました",
      copyFailed: "コピーできませんでした。文字を長押ししてコピーしてください。",
      shareFailed: "送れませんでした。もう一度お試しください。",
      unsupported: "この端末では共有できません。コピーして貼り付けてください。"
    },
    en: {
      copied: "Copied.",
      copyFailed: "Could not copy. Press and hold the text to copy it.",
      shareFailed: "Could not send. Please try again.",
      unsupported: "Sharing is not available on this device. Copy and paste it instead."
    },
    es: {
      copied: "Copiado.",
      copyFailed: "No se pudo copiar. Mantén pulsado el texto para copiarlo.",
      shareFailed: "No se pudo enviar. Inténtalo de nuevo.",
      unsupported: "Compartir no está disponible en este dispositivo. Cópialo y pégalo."
    }
  };

  function getNavigator() {
    try {
      return root.navigator || null;
    } catch (e) {
      return null;
    }
  }

  // fallbackElement を選んだまま残す（長押しでコピーできるように）
  function selectElement(element) {
    try {
      if (!element) return;
      if (typeof element.select === "function") {
        try { element.focus(); } catch (e) {}
        element.select();
        if (typeof element.setSelectionRange === "function" && typeof element.value === "string") {
          try { element.setSelectionRange(0, element.value.length); } catch (e) {}
        }
        return;
      }
      var doc = root.document;
      if (!doc || typeof doc.createRange !== "function") return;
      var selection = typeof root.getSelection === "function" ? root.getSelection() : null;
      if (!selection) return;
      var range = doc.createRange();
      range.selectNodeContents(element);
      selection.removeAllRanges();
      selection.addRange(range);
    } catch (e) {}
  }

  // 見えない textarea を使ったコピー。成功したら true
  function copyWithTextarea(text) {
    var ta = null;
    try {
      var doc = root.document;
      if (!doc || typeof doc.createElement !== "function" || !doc.body) return false;
      ta = doc.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.setAttribute("aria-hidden", "true");
      ta.style.position = "fixed";
      ta.style.top = "-1000px";
      ta.style.left = "0";
      ta.style.opacity = "0";
      doc.body.appendChild(ta);
      ta.select();
      if (typeof ta.setSelectionRange === "function") {
        try { ta.setSelectionRange(0, text.length); } catch (e) {}
      }
      return typeof doc.execCommand === "function" && doc.execCommand("copy") === true;
    } catch (e) {
      return false;
    } finally {
      try {
        if (ta && ta.parentNode) ta.parentNode.removeChild(ta);
      } catch (e) {}
    }
  }

  // 文字をコピーする。成功したら true、できなかったら false（例外は投げない）。
  // options.fallbackElement があるとき、失敗したらその要素を選んで残す。
  function copy(text, options) {
    var fallbackElement = null;
    var value;
    try {
      if (options) fallbackElement = options.fallbackElement || null;
      if (text === null || text === undefined) throw new Error("no text");
      value = typeof text === "string" ? text : String(text);
    } catch (e) {
      selectElement(fallbackElement);
      return Promise.resolve(false);
    }

    function finish(ok) {
      if (!ok) selectElement(fallbackElement);
      return ok;
    }

    try {
      var nav = getNavigator();
      var clipboard = nav && root.isSecureContext ? nav.clipboard : null;
      if (clipboard && typeof clipboard.writeText === "function") {
        // copy が呼ばれたその場で書きこみを始める（アプリが copy のすぐあとに
        // share を呼んだとき、書きこみが navigator.share より先に始まるように）
        var p;
        try { p = clipboard.writeText(value); } catch (e) { p = Promise.reject(e); }
        return Promise.resolve(p).then(
          function () { return finish(true); },
          function () { return finish(copyWithTextarea(value)); });
      }
    } catch (e) {
      // clipboard に触れない環境では textarea の方法へ進む
    }
    try {
      return Promise.resolve(finish(copyWithTextarea(value)));
    } catch (e) {
      return Promise.resolve(finish(false));
    }
  }

  function fileList(files) {
    try {
      if (!files || typeof files.length !== "number" || files.length === 0) return null;
      return files;
    } catch (e) {
      return null;
    }
  }

  // ファイルを共有できる端末かどうか（例外は投げない）
  function canShareFiles(files) {
    try {
      var list = fileList(files);
      if (!list) return false;
      var nav = getNavigator();
      if (!nav || typeof nav.canShare !== "function") return false;
      return nav.canShare({ files: list }) === true;
    } catch (e) {
      return false;
    }
  }

  // 共有する。戻り値: "shared" / "cancelled" / "unsupported" / "failed"
  // - navigator.share がない、files があって canShare が false → "unsupported"
  // - 利用者が閉じた（AbortError）→ "cancelled"
  // - それ以外の失敗（iframe の権限不足など）→ "failed"
  function share(data) {
    var payload = {};
    var files = null;
    try {
      if (!data || typeof data !== "object") return Promise.resolve("unsupported");
      if (data.title !== undefined) payload.title = data.title;
      if (data.text !== undefined) payload.text = data.text;
      if (data.url !== undefined) payload.url = data.url;
      files = fileList(data.files);
      if (files) payload.files = files;
    } catch (e) {
      return Promise.resolve("failed");
    }

    if (!files && payload.title === undefined && payload.text === undefined && payload.url === undefined) {
      return Promise.resolve("unsupported");
    }

    var nav = getNavigator();
    if (!nav || typeof nav.share !== "function") return Promise.resolve("unsupported");
    if (files && !canShareFiles(files)) return Promise.resolve("unsupported");

    try {
      return Promise.resolve(nav.share(payload)).then(
        function () { return "shared"; },
        function (error) {
          return error && error.name === "AbortError" ? "cancelled" : "failed";
        }
      );
    } catch (e) {
      return Promise.resolve(e && e.name === "AbortError" ? "cancelled" : "failed");
    }
  }

  function message(kind, lang) {
    var language = typeof lang === "string" && Object.prototype.hasOwnProperty.call(messages, lang) ? lang : "ja";
    var text = typeof kind === "string" ? messages[language][kind] : null;
    return typeof text === "string" ? text : messages[language].unsupported;
  }

  root.DTShare = { copy: copy, share: share, canShareFiles: canShareFiles, message: message };
})(typeof window !== "undefined" ? window : globalThis);
