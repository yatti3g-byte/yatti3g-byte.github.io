/* TapScorebook の画面のプログラム（index.html から分けた）。プレーのデータは data/plays.js */
    (function () {
      "use strict";

      let storage = null;
      let storageUnavailable = false;
      if (window.DTStorage && typeof window.DTStorage.scope === "function") {
        storage = window.DTStorage.scope("tapscorebook_");
      } else {
        storageUnavailable = true;
      }
      const memoryStore = Object.create(null);
      let storageBroken = false;

      function readSafeJson(key, validator, fallback) {
        if (!storage) return fallback;
        const result = storage.read(key, { validate: validator });
        if (result.ok) {
          memoryStore[key] = result.value;
          return result.value;
        }
        if (result.reason === "broken") storageBroken = true;
        if (result.reason !== "broken" && Object.prototype.hasOwnProperty.call(memoryStore, key)) {
          return memoryStore[key];
        }
        return fallback;
      }

      // 保存できたら true。できなかったら false（呼び出し側が画面で知らせる。§6）
      function writeSafeJson(key, value) {
        if (!storage) {
          memoryStore[key] = value;
          return true;
        }
        const saved = storage.write(key, value);
        if (saved) memoryStore[key] = value;
        return saved;
      }

      // プレーのデータは data/plays.js（window.TSB_DATA）
      const PLAYS = window.TSB_DATA.plays;

      // 一覧カードの「プレー名」と「状況（1行）」も data/plays.js
      const CARD_TEXT = window.TSB_DATA.cardText;
      PLAYS.forEach(function (p) {
        const t = CARD_TEXT[p.id] || [p.title, ""];
        p.name = t[0];
        p.line = t[1];
      });

      const DIFFS = window.TSB_DATA.diffs;
      function diffOf(id) {
        return DIFFS.find(function (d) { return d.ids.indexOf(id) !== -1; }) || null;
      }

      // 方式の短い説明（一覧と開いた画面の「早稲田式・慶應式とは？」）
      const STYLE_HELP = "スコアの書き方には、早稲田式と慶應式があります。一般に広く使われているのは早稲田式で、プロ野球の公式記録員は慶應式で書きます。迷ったら、チームのスコアブックやほかの記録係の書き方に合わせてください。";

      const VALID_PLAY_IDS = new Set(PLAYS.map(function (p) { return p.id; }));

      function isValidStyle(val) {
        return val === "waseda" || val === "keio";
      }

      function isValidFavorites(val) {
        return Array.isArray(val) && val.every(function (item) {
          return typeof item === "string" && VALID_PLAY_IDS.has(item);
        });
      }

      // 破損データが含まれていても有効なIDだけを抽出するサニタイズ読込
      function loadSanitizedFavorites(key) {
        const rawList = readSafeJson(
          key,
          function (v) { return Array.isArray(v); },
          []
        );
        const cleaned = [];
        for (let i = 0; i < rawList.length; i++) {
          const item = rawList[i];
          if (typeof item === "string" && VALID_PLAY_IDS.has(item) && cleaned.indexOf(item) === -1) {
            cleaned.push(item);
          }
        }
        if (cleaned.length !== rawList.length) {
          writeSafeJson(key, cleaned);
        }
        return cleaned;
      }

      let state = {
        style: readSafeJson("tapscorebook_style", isValidStyle, "waseda"),
        // 詳細の「くわしく」を開いておくか（初期は開く）
        detailOpen: readSafeJson("tapscorebook_detail_open", function (v) { return typeof v === "boolean"; }, true),
        favorites: loadSanitizedFavorites("tapscorebook_favs"),
        category: "all",
        query: "",
        activeModalId: null
      };

      const CATEGORIES = [
        { id: "all", label: "すべて" },
        { id: "fav", label: "★ お気に入り" },
        { id: "basic", label: "ヒット・アウトの基本" },
        { id: "batted", label: "バットで打った" },
        { id: "strikeout", label: "三振・フォアボール" },
        { id: "runner", label: "走者が動いた" },
        { id: "sub", label: "守備で起きたこと" }
      ];
      const STYLE_NAMES = { waseda: "早稲田式", keio: "慶應式" };

      const cardListEl = document.getElementById("cardList");
      const searchInputEl = document.getElementById("searchInput");
      const clearSearchBtnEl = document.getElementById("clearSearchBtn");
      const resultCountEl = document.getElementById("resultCount");
      const filterClearBtnEl = document.getElementById("filterClearBtn");
      const styleBtns = document.querySelectorAll(".style-btn");

      const filterBarBtnEl = document.getElementById("filterBarBtn");
      const filterBarLabelEl = document.getElementById("filterBarLabel");
      const posBarBtnEl = document.getElementById("posBarBtn");
      const filterSheetEl = document.getElementById("filterSheet");
      const filterGridEl = document.getElementById("filterGrid");
      const posSheetEl = document.getElementById("posSheet");

      const modalBackdropEl = document.getElementById("modalBackdrop");
      const closeModalBtnEl = document.getElementById("closeModalBtn");
      const modalCatEl = document.getElementById("modalCat");
      const modalTitleEl = document.getElementById("modalTitle");
      const modalStyleNameEl = document.getElementById("modalStyleName");
      const modalWhatHappenedEl = document.getElementById("modalWhatHappened");
      const modalSituationExampleEl = document.getElementById("modalSituationExample");
      const modalExampleLabelEl = document.getElementById("modalExampleLabel");
      const modalDiffBoxEl = document.getElementById("modalDiffBox");
      const modalDiffLabelEl = document.getElementById("modalDiffLabel");
      const modalDiffTextEl = document.getElementById("modalDiffText");
      const modalDiffLinkEl = document.getElementById("modalDiffLink");
      const styleHelpModalEl = document.getElementById("styleHelpModal");
      let diffOtherId = null;
      document.querySelectorAll(".style-help-body").forEach(function (el) { el.textContent = STYLE_HELP; });
      const modalSymbolEl = document.getElementById("modalSymbol");
      const modalHowEl = document.getElementById("modalHow");
      const modalConclusionTextEl = document.getElementById("modalConclusionText");
      const modalSymExampleEl = document.getElementById("modalSymExample");
      const modalExtraNoteEl = document.getElementById("modalExtraNote");
      const modalAltStyleEl = document.getElementById("modalAltStyle");
      const modalPositionEl = document.getElementById("modalPosition");
      const modalDiagramEl = document.getElementById("modalDiagram");
      const modalRunnerFollowupBoxEl = document.getElementById("modalRunnerFollowupBox");
      const modalRunnerFollowupLeadEl = document.getElementById("modalRunnerFollowupLead");
      const modalRunnerFollowupStepsEl = document.getElementById("modalRunnerFollowupSteps");
      const modalRelatedPlayBtnEl = document.getElementById("modalRelatedPlayBtn");
      let currentRelatedPlayId = null;
      const toggleReasonBtnEl = document.getElementById("toggleReasonBtn");
      const modalReasonWrapEl = document.getElementById("modalReasonWrap");
      const modalReasonEl = document.getElementById("modalReason");
      const modalGlossaryBoxEl = document.getElementById("modalGlossaryBox");
      const modalFavBtnEl = document.getElementById("modalFavBtn");
      const modalShareBtnEl = document.getElementById("modalShareBtn");
      const modalShareMsgEl = document.getElementById("modalShareMsg");
      const PAGE_URL = "https://yatti3g-byte.github.io/TapScorebook/";

      function esc(s) {
        return String(s).replace(/[&<>"']/g, function (c) {
          return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
        });
      }

      const toastEl = document.getElementById("toast");
      const toastTextEl = document.getElementById("toastText");
      let toastTimer = null;
      function showToast(msg) {
        toastTextEl.textContent = msg;
        toastEl.hidden = false;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { toastEl.hidden = true; }, 8000);
      }
      if (storageBroken) {
        showToast("保存した設定を読めなかったため、初めの状態で表示しています。");
      } else if (storageUnavailable) {
        showToast("この端末では設定を保存できません。");
      }
      document.getElementById("toastClose").addEventListener("click", function () {
        clearTimeout(toastTimer);
        toastEl.hidden = true;
      });

      const MSG_FAV_FAIL = "お気に入りを保存できませんでした。端末の空き容量か、プライベートブラウズでないかを確かめてください";
      const MSG_PREF_FAIL = "表示の設定を保存できませんでした。この画面では切りかわりますが、次に開いたときは元に戻ります。端末の空き容量か、プライベートブラウズでないかを確かめてください";
      let prefFailShown = false;
      // 表示設定（方式・くわしくの開閉）：失敗しても画面は切りかえ、知らせは1回だけ
      function savePref(key, value) {
        if (!writeSafeJson(key, value) && !prefFailShown) {
          prefFailShown = true;
          showToast(MSG_PREF_FAIL);
        }
      }

      function isFav(id) {
        return state.favorites.indexOf(id) !== -1;
      }

      function toggleFavorite(id) {
        if (!VALID_PLAY_IDS.has(id)) {
          return;
        }
        // 保存できたときだけ画面の状態を変える（画面と保存がずれないように）
        const next = state.favorites.slice();
        const idx = next.indexOf(id);
        if (idx === -1) {
          next.push(id);
        } else {
          next.splice(idx, 1);
        }
        if (writeSafeJson("tapscorebook_favs", next)) {
          state.favorites = next;
        } else {
          showToast(MSG_FAV_FAIL);
        }
        renderList();
        if (state.activeModalId === id) {
          updateModalFavButton(id);
        }
      }

      function symOf(play) {
        return play.sym[state.style];
      }
      // 早稲田式のフライの印。データでは「7⌒」と書き、画面では ⌒ を守備番号の「上」にのせて描く
      const FLY_ARC = /(\d)⌒/g;
      function symHtml(text) {
        return esc(text).replace(FLY_ARC, '<span class="sym-fly">$1<span class="sr-only">（上にフライの印）</span></span>');
      }
      // 読み上げ用。「7⌒」を「7、上にフライの印」と読む
      function symSpeech(text) {
        return String(text).replace(FLY_ARC, "$1（上にフライの印）");
      }

      // マス目の図。進んだ塁は「赤い太線＋大きい丸」で示す（色だけに頼らない）。small はカード用（文字なし）
      function buildDiamondSvg(diagram, small) {
        const bases = diagram && Array.isArray(diagram.bases) ? diagram.bases : [];
        const has1 = bases.indexOf(1) !== -1;
        const has2 = bases.indexOf(2) !== -1;
        const has3 = bases.indexOf(3) !== -1;
        const has4 = bases.indexOf(4) !== -1;
        // label は文字列か、方式ごとの { waseda, keio }（選んでいる方式の記号と合わせる）
        const rawLabel = diagram && diagram.label ? diagram.label : "";
        const label = typeof rawLabel === "string" ? rawLabel : (rawLabel[state.style] || "");
        const out = diagram && diagram.out ? diagram.out : "";
        const w = small ? 88 : 150;
        const h = small ? 70 : 120;
        const desc = "マス目の図：" + (has4 ? "本塁まで1周" : has3 ? "三塁まで進塁" : has2 ? "二塁まで進塁" : has1 ? "一塁まで進塁" : "進塁なし") + (out ? "、アウト" + out : "") + (label && !small ? "、記入「" + symSpeech(label) + "」" : "");
        // フライの印（1けたの番号＋⌒）は、番号の上に弧を描く
        const fly = /^(\d)⌒$/.exec(label);
        return `
          <svg width="${w}" height="${h}" viewBox="0 0 150 120" role="img" aria-label="${esc(desc)}">
            <rect class="dg-bg" x="4" y="4" width="142" height="112" rx="8" />
            <polygon class="dg-dia" points="60,16 104,60 60,104 16,60" />
            ${has1 ? '<line class="dg-run" x1="60" y1="104" x2="104" y2="60" />' : ""}
            ${has2 ? '<line class="dg-run" x1="104" y1="60" x2="60" y2="16" />' : ""}
            ${has3 ? '<line class="dg-run" x1="60" y1="16" x2="16" y2="60" />' : ""}
            ${has4 ? '<line class="dg-run" x1="16" y1="60" x2="60" y2="104" />' : ""}
            <circle class="dg-base" cx="60" cy="104" r="3" />
            <circle class="dg-base${has1 ? " on" : ""}" cx="104" cy="60" r="${has1 ? 6 : 3.5}" />
            <circle class="dg-base${has2 ? " on" : ""}" cx="60" cy="16" r="${has2 ? 6 : 3.5}" />
            <circle class="dg-base${has3 ? " on" : ""}" cx="16" cy="60" r="${has3 ? 6 : 3}" />
            ${out ? `<text class="dg-out${out === "●" ? " run" : ""}" x="60" y="65" text-anchor="middle">${out}</text>` : ""}
            ${label && !small && !fly ? `<text class="dg-label" x="112" y="106" text-anchor="end">${esc(label)}</text>` : ""}
            ${fly && !small ? `<text class="dg-label" x="112" y="106" text-anchor="end">${fly[1]}</text><path class="dg-arc" d="M104.5 95 Q108.5 89 112.5 95" />` : ""}
          </svg>
        `;
      }

      function categoryLabel(id) {
        const c = CATEGORIES.find(function (x) { return x.id === id; });
        return c ? c.label : "すべて";
      }

      function categoryCount(id) {
        if (id === "all") return PLAYS.length;
        if (id === "fav") return state.favorites.length;
        return PLAYS.filter(function (p) { return p.category === id; }).length;
      }

      // ===== 検索 =====
      // 「らいと」と「ライト」、全角と半角、スペースや「の・へ」の入った文（ライトへの二塁打）でも探せるようにする。
      // 一致の度合いが高い順に並べる（多くのプレーに出てくる言葉は軽く、珍しい言葉は重く数える）
      const DIR_WORDS = "レフト 左翼 左翼手 センター 中堅 中堅手 ライト 右翼 右翼手 ショート 遊撃 遊撃手 セカンド 二塁手 サード 三塁手 ファースト 一塁手 ピッチャー 投手 キャッチャー 捕手 外野 内野";
      // 漢字の言葉をひらがなで打っても見つかるように、読みを索引に足す
      const READINGS = {"振り逃げ":"ふりにげ","盗塁":"とうるい","野選":"やせん","野手選択":"やしゅせんたく","犠打":"ぎだ","犠飛":"ぎひ","犠牲フライ":"ぎせいふらい","併殺":"へいさつ","四球":"しきゅう","敬遠":"けいえん","挟殺":"きょうさつ","封殺":"ふうさつ","継投":"けいとう","残塁":"ざんるい","生還":"せいかん","降板":"こうばん","救援":"きゅうえん","死球":"しきゅう","失策":"しっさく","悪送球":"あくそうきゅう","落球":"らっきゅう","暴投":"ぼうとう","捕逸":"ほいつ","三振":"さんしん","空振り":"からぶり","見逃し":"みのがし","代打":"だいだ","代走":"だいそう","牽制":"けんせい","内野安打":"ないやあんだ","安打":"あんだ","単打":"たんだ","二塁打":"にるいだ","三塁打":"さんるいだ","本塁打":"ほんるいだ","打点":"だてん","得点":"とくてん","守備交代":"しゅびこうたい","無補殺":"むほさつ","内野ゴロ":"ないやごろ","外野":"がいや","内野":"ないや","送りバント":"おくりばんと","進塁":"しんるい","走塁":"そうるい","刺殺":"しさつ","補殺":"ほさつ"};
      // 質問の形に付くだけの言葉。検索では数えない（「三振 書き方」で別のカードが上に来ないように）
      const STOP_WORDS = ["書き方", "書きかた", "かきかた", "付け方", "つけ方", "つけかた", "どう書く", "どうかく", "どこに書く", "どこにかく", "書く場所", "記入方法", "記入", "記号", "やり方", "方法", "スコアブック", "スコア", "とは", "どうする", "教えて"];
      function normText(str) {
        return String(str || "")
          .normalize("NFKC")
          .toLowerCase()
          .replace(/[\u3041-\u3096]/g, function (ch) { return String.fromCharCode(ch.charCodeAt(0) + 0x60); })
          .replace(/[ー－―‐−]/g, "ー");
      }
      function splitWords(str) {
        return normText(str).split(/[\s、。，,．・\/／「」（）()]+/).filter(function (w) { return w.length > 0; });
      }
      function readingsOf(text) {
        return Object.keys(READINGS).filter(function (k) { return text.indexOf(k) !== -1; }).map(function (k) { return READINGS[k]; }).join(" ");
      }
      const SEARCH_INDEX = PLAYS.map(function (play) {
        const termsName = Array.isArray(play.terms) ? play.terms.map(function (t) { return t.term; }).join(" ") : "";
        const termsDesc = Array.isArray(play.terms) ? play.terms.map(function (t) { return t.desc; }).join(" ") : "";
        const mainRaw = [play.title, play.keywords, termsName, play.dirWords ? DIR_WORDS : ""].join(" ");
        const sub = normText([
          play.catLabel, play.plainSummary || "", play.situationExample || "", termsDesc,
          play.sym.waseda, play.sym.keio, play.symbols.waseda, play.symbols.keio, play.conclusionText, play.reason
        ].join(" "));
        // キーワードの先頭のほう（そのプレーを指す主な呼び名）と完全に一致したら上に出す
        const kws = splitWords(play.keywords + " " + readingsOf(play.keywords));
        return {
          kwHead: kws.slice(0, 4),
          kwAll: kws,
          title: normText(play.title + readingsOf(play.title)).replace(/\s+/g, ""),
          main: normText(mainRaw + " " + readingsOf(mainRaw)),
          sub: sub
        };
      });
      // 検索語の辞書（キーワードの言葉と読み）。区切りのない文の中からも言葉を拾う
      const SEARCH_VOCAB = (function () {
        const set = {};
        PLAYS.forEach(function (play) {
          splitWords(play.keywords + " " + (play.dirWords ? DIR_WORDS : "")).forEach(function (w) {
            if (w.length >= 2) set[w] = true;
          });
        });
        Object.keys(READINGS).forEach(function (k) { set[normText(k)] = true; set[normText(READINGS[k])] = true; });
        return Object.keys(set);
      })();
      function wordWeight(w) {
        let df = 0;
        SEARCH_INDEX.forEach(function (e) { if (e.main.indexOf(w) !== -1 || e.sub.indexOf(w) !== -1) df += 1; });
        return df === 0 ? 0 : Math.log(1 + SEARCH_INDEX.length / df);
      }
      const STOP_NORM = STOP_WORDS.map(normText).sort(function (a, b) { return b.length - a.length; });
      function stripStopWords(text) {
        let t = text;
        STOP_NORM.forEach(function (w) { t = t.split(w).join(" "); });
        return t;
      }
      function queryWords(query) {
        const cleaned = stripStopWords(normText(query));
        // 質問の言葉しかないとき（「書き方」だけ など）は、そのまま探す
        const base = cleaned.replace(/[\sのはをにでへがと？?]+/g, "") ? cleaned : normText(query);
        const compact = base.replace(/\s+/g, "").replace(/^[のはをにでへがと]+|[のはをにでへがと？?]+$/g, "");
        const found = {};
        splitWords(base).forEach(function (w) {
          const t = w.replace(/^[のはをにでへがと]+|[のはをにでへがと？?]+$/g, "");
          if (t) found[t] = true;
        });
        const fromVocab = {};
        SEARCH_VOCAB.forEach(function (v) {
          if (compact.indexOf(v) !== -1) { found[v] = true; fromVocab[v] = true; }
        });
        // 辞書から拾った言葉が、ほかに拾った長い言葉の一部なら数えない（「選手交代」の中の「交代」など）
        const vocabHits = Object.keys(fromVocab);
        const words = Object.keys(found).filter(function (w) {
          return !vocabHits.some(function (o) { return o !== w && o.length > w.length && o.indexOf(w) !== -1; });
        });
        const weights = {};
        words.forEach(function (w) { weights[w] = wordWeight(w); });
        return { whole: compact, words: words, weights: weights };
      }
      function scorePlay(entry, qw) {
        let score = 0;
        qw.words.forEach(function (w) {
          if (entry.main.indexOf(w) !== -1) score += 2 * qw.weights[w];
          else if (entry.sub.indexOf(w) !== -1) score += qw.weights[w];
        });
        if (qw.whole.length >= 2 && entry.main.replace(/\s+/g, "").indexOf(qw.whole) !== -1) score += 4;
        if (qw.whole.length >= 2 && entry.title.indexOf(qw.whole) !== -1) score += 4;
        qw.words.forEach(function (w) {
          if (entry.kwHead.indexOf(w) !== -1) score += 6;
          else if (entry.kwAll.indexOf(w) !== -1) score += 3;
        });
        return score;
      }

      function getFilteredPlays() {
        const q = state.query.trim();
        const base = PLAYS.filter(function (play) {
          if (state.category === "fav" && !isFav(play.id)) {
            return false;
          }
          if (state.category !== "all" && state.category !== "fav" && play.category !== state.category) {
            return false;
          }
          return true;
        });
        if (!q) {
          return base;
        }
        const qw = queryWords(q);
        const scored = base.map(function (play, idx) {
          return { play: play, score: scorePlay(SEARCH_INDEX[PLAYS.indexOf(play)], qw), idx: idx };
        }).filter(function (x) { return x.score > 0; });
        if (scored.length === 0) {
          return [];
        }
        const best = Math.max.apply(null, scored.map(function (x) { return x.score; }));
        return scored
          .filter(function (x) { return x.score >= best * 0.6; })
          .sort(function (a, b) { return b.score - a.score || a.idx - b.idx; })
          .map(function (x) { return x.play; });
      }

      function updateStyleUI() {
        styleBtns.forEach(function (btn) {
          btn.setAttribute("aria-pressed", btn.getAttribute("data-style") === state.style ? "true" : "false");
        });
      }

      function updateFilterUI() {
        const filtered = state.category !== "all";
        filterBarLabelEl.textContent = categoryLabel(state.category);
        filterBarBtnEl.classList.toggle("filtered", filtered);
        filterBarBtnEl.setAttribute("aria-label", "絞り込み（いま：" + categoryLabel(state.category) + "）");
        filterClearBtnEl.hidden = !filtered;
        filterGridEl.innerHTML = CATEGORIES.map(function (c) {
          const on = c.id === state.category;
          return `<button type="button" class="filter-btn" data-cat="${c.id}" aria-pressed="${on ? "true" : "false"}">${esc(c.label)}<small>${categoryCount(c.id)}件</small></button>`;
        }).join("");
      }

      function setCategory(cat) {
        state.category = CATEGORIES.some(function (c) { return c.id === cat; }) ? cat : "all";
        renderList();
      }

      function clearFilters() {
        state.query = "";
        state.category = "all";
        searchInputEl.value = "";
        clearSearchBtnEl.classList.remove("visible");
        renderList();
      }

      // 見つからなかったときに出す例（どれも1件以上出る言葉）
      const EMPTY_EXAMPLES = ["レフトフライ", "ショートゴロ", "ヒット", "二塁打", "ホームラン", "三振", "振り逃げ", "盗塁", "エラー", "バント"];

      function renderList() {
        updateFilterUI();
        const items = getFilteredPlays();
        resultCountEl.textContent = (state.category === "all" ? "" : categoryLabel(state.category) + "：") + items.length + "件";

        if (items.length === 0) {
          cardListEl.innerHTML = `
            <div class="empty-state">
              <div style="font-weight:700; color:var(--ink); margin-bottom:4px;">該当するプレーが見つかりませんでした</div>
              <div style="font-size:13px;">短い言葉で探すか、下の例を押してください。</div>
              <div class="empty-examples">${EMPTY_EXAMPLES.map(function (w) { return `<button type="button" class="ex-chip" data-q="${esc(w)}">${esc(w)}</button>`; }).join("")}</div>
              <button type="button" id="resetFilterBtn">すべて表示する</button>
            </div>
          `;
          cardListEl.querySelectorAll(".empty-examples [data-q]").forEach(function (chip) {
            chip.addEventListener("click", function () {
              state.category = "all";
              searchInputEl.value = chip.getAttribute("data-q");
              state.query = searchInputEl.value;
              clearSearchBtnEl.classList.add("visible");
              renderList();
            });
          });
          document.getElementById("resetFilterBtn").addEventListener("click", clearFilters);
          return;
        }

        cardListEl.innerHTML = items.map(function (play) {
          const favActive = isFav(play.id);
          return `
            <article class="play-card" data-id="${play.id}" tabindex="0" role="button" aria-label="${esc(play.name)}。${esc(play.line)}。記号 ${esc(symSpeech(symOf(play)))}。詳細を開く">
              <div class="card-head">
                <h3 class="card-name">${esc(play.name)}</h3>
                <span class="card-sym" title="記号">${symHtml(symOf(play))}</span>
                <button
                  type="button"
                  class="fav-btn ${favActive ? "active" : ""}"
                  data-fav-id="${play.id}"
                  aria-pressed="${favActive ? "true" : "false"}"
                  aria-label="${favActive ? "お気に入りから外す" : "お気に入りに追加"}"
                >${favActive ? "★" : "☆"}</button>
              </div>
              <p class="card-line">${esc(play.line)}</p>
            </article>
          `;
        }).join("");
      }

      function updateModalFavButton(id) {
        const fav = isFav(id);
        modalFavBtnEl.classList.toggle("active", fav);
        modalFavBtnEl.setAttribute("aria-pressed", fav ? "true" : "false");
        modalFavBtnEl.textContent = fav ? "★ お気に入り登録済み（解除する）" : "☆ お気に入りに追加";
      }

      function setReasonExpanded(expanded) {
        toggleReasonBtnEl.setAttribute("aria-expanded", expanded ? "true" : "false");
        toggleReasonBtnEl.textContent = expanded
          ? "判断の理由・用語の補足を見る ▲"
          : "判断の理由・用語の補足を見る ▼";
        modalReasonWrapEl.hidden = !expanded;
      }

      function fillModalSymbol(play) {
        const altStyle = state.style === "waseda" ? "keio" : "waseda";
        modalStyleNameEl.textContent = "書く記号（" + STYLE_NAMES[state.style] + "）";
        modalSymbolEl.innerHTML = symHtml(symOf(play));
        modalDiagramEl.innerHTML = buildDiamondSvg(play.diagram, false);
        modalHowEl.textContent = "書き方：" + play.symbols[state.style];
        modalConclusionTextEl.textContent = play.conclusionText;
        modalSymExampleEl.hidden = !play.symExample;
        modalSymExampleEl.textContent = play.symExample || "";
        modalExtraNoteEl.hidden = !play.extraNote;
        modalExtraNoteEl.textContent = play.extraNote || "";
        modalAltStyleEl.textContent = "別の目安（" + STYLE_NAMES[altStyle] + "）：" + play.symbols[altStyle];
      }

      const BD_TERM_LINKS = window.TSB_DATA.bdLinks;

      function openModal(id) {
        const play = PLAYS.find(function (p) { return p.id === id; });
        if (!play) return;
        const wasOpen = modalBackdropEl.classList.contains("open");

        state.activeModalId = id;
        modalCatEl.textContent = play.catLabel;
        modalTitleEl.textContent = play.name;
        const bdLinks = BD_TERM_LINKS[play.id] || [];
        document.getElementById("modalBdLinksBox").hidden = !bdLinks.length;
        document.getElementById("modalBdLinks").innerHTML = bdLinks.map(function (link) {
          return '<a href="/BaseballDecode/#' + link[0] + '">' + esc(link[1]) + "</a>";
        }).join("");
        // PlayRead の場面のうち、このプレーの書き方を案内している場面（PlayRead の data/scenes.js の tsb から引く。読めないときは出さない）
        const prScenes = window.PR_DATA && Array.isArray(window.PR_DATA.scenes)
          ? window.PR_DATA.scenes.filter(function (s) { return Array.isArray(s.tsb) && s.tsb.indexOf(play.id) !== -1; })
          : [];
        document.getElementById("modalPlayReadBox").hidden = !prScenes.length;
        document.getElementById("modalPlayReadLinks").innerHTML = prScenes.map(function (s) {
          return '<a href="/PlayRead/#coach/' + s.id + '">' + esc(s.title) + "</a>";
        }).join("");

        // 何が起きたか → 具体例
        modalWhatHappenedEl.textContent = play.plainSummary || play.title;
        const example = (play.situationExample || "").replace(/^例：/, "");
        modalExampleLabelEl.hidden = !example;
        modalSituationExampleEl.hidden = !example;
        modalSituationExampleEl.textContent = example;

        // 記号 → 記入する位置（図）
        updateStyleUI();
        fillModalSymbol(play);
        modalPositionEl.textContent = play.position;

        // 違い（混同しやすい組）
        const diff = diffOf(id);
        modalDiffBoxEl.hidden = !diff;
        modalDiffLabelEl.textContent = diff ? diff.label : "";
        modalDiffTextEl.textContent = diff ? diff.text : "";
        const otherId = diff ? diff.ids.find(function (x) { return x !== id; }) : null;
        const other = otherId && PLAYS.find(function (p) { return p.id === otherId; });
        diffOtherId = other ? other.id : null;
        modalDiffLinkEl.hidden = !other;
        modalDiffLinkEl.textContent = other ? "「" + other.name + "」を見る ▶" : "";
        styleHelpModalEl.open = false;

        // 続いて：ランナーはどう書く？（複雑パターン連動）
        if (play.runnerFollowup && Array.isArray(play.runnerFollowup.steps)) {
          modalRunnerFollowupBoxEl.hidden = false;
          modalRunnerFollowupLeadEl.innerHTML = play.runnerFollowup.lead.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
          modalRunnerFollowupStepsEl.innerHTML = play.runnerFollowup.steps.map(function (st) {
            return "<li>" + st + "</li>";
          }).join("");
          if (play.runnerFollowup.relatedId && play.runnerFollowup.relatedLabel) {
            currentRelatedPlayId = play.runnerFollowup.relatedId;
            modalRelatedPlayBtnEl.hidden = false;
            modalRelatedPlayBtnEl.textContent = play.runnerFollowup.relatedLabel;
          } else {
            currentRelatedPlayId = null;
            modalRelatedPlayBtnEl.hidden = true;
          }
        } else {
          modalRunnerFollowupBoxEl.hidden = true;
          modalRunnerFollowupLeadEl.innerHTML = "";
          modalRunnerFollowupStepsEl.innerHTML = "";
          currentRelatedPlayId = null;
          modalRelatedPlayBtnEl.hidden = true;
        }

        // なぜその記録になるか（段階表示）
        modalReasonEl.textContent = play.reason;
        if (Array.isArray(play.terms) && play.terms.length > 0) {
          modalGlossaryBoxEl.style.display = "block";
          modalGlossaryBoxEl.innerHTML = `<div style="font-weight:700; color:var(--ink);">ことばの短い説明</div>` +
            play.terms.map(function (item) {
              return `<div class="glossary-item"><strong>${item.term}：</strong>${item.desc}</div>`;
            }).join("");
        } else {
          modalGlossaryBoxEl.style.display = "none";
          modalGlossaryBoxEl.innerHTML = "";
        }
        setReasonExpanded(false);

        updateModalFavButton(id);
        modalShareMsgEl.textContent = "";
        // 履歴は「#なし（一覧）→ #id（カード）」の順にする。戻ると一覧になり、カードが開き直さない
        if (!wasOpen) setHash("");
        modalBackdropEl.classList.add("open");
        if (window.DTPopup) DTPopup.sync();
        setHash(id);
        document.getElementById("modalSheet").scrollTop = 0;
        if (!wasOpen) {
          lastFocus = document.activeElement;
          closeModalBtnEl.focus({ preventScroll: true });
        }
      }

      let lastFocus = null;

      function closeModal() {
        state.activeModalId = null;
        modalBackdropEl.classList.remove("open");
        setHash("");
        if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
        lastFocus = null;
      }

      // 下から出る画面（絞り込み・守備番号）。どの画面からでも開ける
      let sheetOpener = null;
      function openSheet(el, opener) {
        closeSheets(false);
        sheetOpener = opener || document.activeElement;
        el.classList.add("open");
        const c = el.querySelector("[data-close-sheet]");
        if (c) c.focus({ preventScroll: true });
      }

      function closeSheets(restoreFocus) {
        let was = false;
        [filterSheetEl, posSheetEl].forEach(function (el) {
          if (el.classList.contains("open")) was = true;
          el.classList.remove("open");
        });
        if (was && restoreFocus !== false && sheetOpener && document.contains(sheetOpener)) {
          sheetOpener.focus({ preventScroll: true });
        }
        if (restoreFocus !== false) sheetOpener = null;
        return was;
      }

      // URL の #id：開いているプレーを表す（履歴は増やさない）
      function setHash(id) {
        if (!window.history || !history.replaceState) return;
        const next = id ? "#" + id : "";
        if (location.hash === next) return;
        try {
          history.replaceState(history.state, "", location.pathname + location.search + next);
        } catch (e) { /* file:// などで使えないときは何もしない */ }
      }

      // #id で開いたとき：そのプレーを開く。検索や絞り込みで隠れていれば解除する。知らない id なら一覧のまま
      function openFromHash() {
        let id = "";
        try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) { id = ""; }
        if (!id || !VALID_PLAY_IDS.has(id)) return false;
        const visible = getFilteredPlays().some(function (p) { return p.id === id; });
        if (!visible) {
          clearFilters();
        }
        closeSheets(false);
        const card = cardListEl.querySelector('[data-id="' + id + '"]');
        if (card && card.scrollIntoView) card.scrollIntoView({ block: "center" });
        openModal(id);
        return true;
      }

      // shared/share.v1.js が読み込めないときの予備（今までのコピー処理）
      function copyText(text) {
        if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
          return navigator.clipboard.writeText(text);
        }
        return new Promise(function (resolve, reject) {
          const ta = document.createElement("textarea");
          ta.value = text;
          ta.setAttribute("readonly", "");
          ta.style.position = "fixed";
          ta.style.top = "-1000px";
          document.body.appendChild(ta);
          ta.select();
          let ok = false;
          try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
          document.body.removeChild(ta);
          if (ok) resolve(); else reject(new Error("copy"));
        });
      }

      // このプレーのリンクを送る：プレー名とURLだけ（お気に入りなどの保存データは入れない）
      function sharePlay(id) {
        const play = PLAYS.find(function (p) { return p.id === id; });
        if (!play) return;
        const url = PAGE_URL + "#" + play.id;
        const all = play.title + "\n" + url;
        modalShareMsgEl.textContent = "";
        const showCopied = function () {
          modalShareMsgEl.textContent = "リンクをコピーしました。LINEなどに貼り付けて送れます。";
        };
        const showCopyFailed = function (box) {
          modalShareMsgEl.textContent = "コピーできませんでした。下の文を長押ししてコピーしてください。";
          modalShareMsgEl.appendChild(box);
        };
        const fallback = function () {
          const box = document.createElement("span");
          box.className = "share-text";
          box.textContent = all;
          if (window.DTShare && typeof window.DTShare.copy === "function") {
            // 失敗したときに長押しでコピーできるよう、文の箱を先に置いて選ばせる
            // （成功するまでは見せない。成功・失敗の知らせは今までと同じ）
            box.style.display = "none";
            modalShareMsgEl.appendChild(box);
            window.DTShare.copy(all, { fallbackElement: box }).then(function (ok) {
              if (ok) {
                showCopied();
              } else {
                box.style.display = "";
                modalShareMsgEl.insertBefore(
                  document.createTextNode("コピーできませんでした。下の文を長押ししてコピーしてください。"), box);
              }
            }, function () {
              box.style.display = "";
              showCopyFailed(box);
            });
          } else {
            copyText(all).then(showCopied, function () { showCopyFailed(box); });
          }
        };
        if (window.DTShare && typeof window.DTShare.share === "function") {
          window.DTShare.share({ title: play.title, url: url }).then(function (result) {
            if (result === "shared" || result === "cancelled") return;
            fallback();
          }, fallback);
        } else if (navigator.share) {
          navigator.share({ title: play.title, url: url }).catch(function (e) {
            if (e && e.name === "AbortError") return;
            fallback();
          });
        } else {
          fallback();
        }
      }

      // 方式（早稲田式・慶應式）の切りかえ：一覧と開いた画面の両方にある
      styleBtns.forEach(function (btn) {
        btn.addEventListener("click", function () {
          const nextStyle = btn.getAttribute("data-style");
          if (!isValidStyle(nextStyle) || nextStyle === state.style) return;
          state.style = nextStyle;
          savePref("tapscorebook_style", state.style);
          updateStyleUI();
          renderList();
          const play = state.activeModalId && PLAYS.find(function (p) { return p.id === state.activeModalId; });
          if (play) fillModalSymbol(play);
        });
      });

      toggleReasonBtnEl.addEventListener("click", function () {
        const currentlyExpanded = toggleReasonBtnEl.getAttribute("aria-expanded") === "true";
        setReasonExpanded(!currentlyExpanded);
      });

      searchInputEl.addEventListener("input", function () {
        state.query = searchInputEl.value;
        clearSearchBtnEl.classList.toggle("visible", state.query.length > 0);
        renderList();
      });

      clearSearchBtnEl.addEventListener("click", function () {
        state.query = "";
        searchInputEl.value = "";
        clearSearchBtnEl.classList.remove("visible");
        searchInputEl.focus();
        renderList();
      });

      filterClearBtnEl.addEventListener("click", function () {
        setCategory("all");
      });

      cardListEl.addEventListener("click", function (e) {
        const favBtn = e.target.closest("[data-fav-id]");
        if (favBtn) {
          e.stopPropagation();
          toggleFavorite(favBtn.getAttribute("data-fav-id"));
          return;
        }
        const card = e.target.closest("[data-id]");
        if (card) {
          openModal(card.getAttribute("data-id"));
        }
      });

      cardListEl.addEventListener("keydown", function (e) {
        if (e.target.closest("[data-fav-id]")) return;
        if (e.key === "Enter" || e.key === " ") {
          const card = e.target.closest("[data-id]");
          if (card) {
            e.preventDefault();
            openModal(card.getAttribute("data-id"));
          }
        }
      });

      closeModalBtnEl.addEventListener("click", closeModal);

      // 下の固定バー
      filterBarBtnEl.addEventListener("click", function () {
        updateFilterUI();
        openSheet(filterSheetEl, filterBarBtnEl);
      });
      posBarBtnEl.addEventListener("click", function () {
        openSheet(posSheetEl, posBarBtnEl);
      });
      filterGridEl.addEventListener("click", function (e) {
        const b = e.target.closest("[data-cat]");
        if (!b) return;
        if (state.activeModalId) closeModal();
        setCategory(b.getAttribute("data-cat"));
        closeSheets();
        window.scrollTo(0, 0);
      });
      [filterSheetEl, posSheetEl].forEach(function (el) {
        el.addEventListener("click", function (e) {
          if (e.target.closest("[data-close-sheet]")) closeSheets();
        });
      });

      // 閉じ方（戻る・Esc・外側）は shared/popup.v1.js
      if (window.DTPopup) {
        [[modalBackdropEl, closeModal], [filterSheetEl, closeSheets], [posSheetEl, closeSheets]].forEach(function (x) {
          DTPopup.watch(x[0], { isOpen: function () { return x[0].classList.contains("open"); }, close: function () { x[1](); } });
        });
      }

      const moreToggleBtnEl = document.getElementById("moreToggleBtn");
      const moreToggleStateEl = document.getElementById("moreToggleState");
      function applyDetailOpen() {
        document.getElementById("modalSheet").classList.toggle("is-brief", !state.detailOpen);
        moreToggleBtnEl.setAttribute("aria-expanded", state.detailOpen ? "true" : "false");
        moreToggleStateEl.textContent = state.detailOpen ? "閉じる ▲" : "開く ▼";
      }
      moreToggleBtnEl.addEventListener("click", function () {
        state.detailOpen = !state.detailOpen;
        savePref("tapscorebook_detail_open", state.detailOpen);
        applyDetailOpen();
      });
      applyDetailOpen();

      modalDiffLinkEl.addEventListener("click", function () {
        if (diffOtherId) openModal(diffOtherId);
      });

      // 検索の例：押すと検索欄に入れて検索する
      document.getElementById("searchExamples").addEventListener("click", function (e) {
        const chip = e.target.closest("[data-q]");
        if (!chip) return;
        searchInputEl.value = chip.getAttribute("data-q");
        state.query = searchInputEl.value;
        clearSearchBtnEl.classList.add("visible");
        renderList();
      });

      modalRelatedPlayBtnEl.addEventListener("click", function () {
        if (currentRelatedPlayId) {
          openModal(currentRelatedPlayId);
        }
      });

      modalFavBtnEl.addEventListener("click", function () {
        if (state.activeModalId) {
          toggleFavorite(state.activeModalId);
        }
      });

      modalShareBtnEl.addEventListener("click", function () {
        if (state.activeModalId) {
          sharePlay(state.activeModalId);
        }
      });

      window.addEventListener("hashchange", openFromHash);

      updateStyleUI();
      renderList();
      openFromHash();
    })();

