    // 用語データは data/terms-*.js（部門ごと）から読みこむ。語の足し方は README.md。
    // 並びは今までの WORDS_DATA と同じ（部門の順に、id の番号順）。
    const BD_TERM_PREFIXES = ['bat', 'pit', 'fld', 'run', 'pos', 'tac'];
    // 言語は入口ページの <html lang> で決める。使える言語の一覧は langs.js
    // （読みこめないときは、日本語と英語の最低限の一覧で今までどおり動く）
    const BD_LANGS = (Array.isArray(window.BD_LANGS) && window.BD_LANGS.length)
      ? window.BD_LANGS
      : [
        { code: 'ja', label: '日本語', segment: '', storagePrefix: 'baseballdecode-', formNote: '/form-note/', coachSync: '/CoachSync/', globals: {} },
        { code: 'en', label: 'English', segment: 'en/', storagePrefix: 'baseballdecode-en-', formNote: '/form-note-en/', coachSync: '/CoachSync/en/', globals: { terms: 'BD_TERMS_EN', ui: 'BD_UI_STRINGS_EN', diagramLabels: 'BD_DIAGRAM_LABELS_EN' } }
      ];
    const UI_LANG_ENTRY = BD_LANGS.find(lang =>
      lang.code === String(document.documentElement.lang || 'ja').slice(0, 2))
      || BD_LANGS.find(lang => lang.code === 'ja') || BD_LANGS[0];
    const UI_LANG = UI_LANG_ENTRY.code;
    const RAW_WORDS = (window.BD_TERMS || []).slice().sort((a, b) => {
      const pa = BD_TERM_PREFIXES.indexOf(String(a.id).split('-')[0]);
      const pb = BD_TERM_PREFIXES.indexOf(String(b.id).split('-')[0]);
      const ra = pa === -1 ? BD_TERM_PREFIXES.length : pa;
      const rb = pb === -1 ? BD_TERM_PREFIXES.length : pb;
      if (ra !== rb) return ra - rb;
      return String(a.id).localeCompare(String(b.id), 'en', { numeric: true });
    });
    // 日本語以外のページでは、訳がある語だけを出す。訳した項目だけを日本語の語に重ねる
    // （id・部門・役割・layer・図の種類・added は日本語のデータを使う）
    const TRANSLATED_TERMS = UI_LANG === 'ja'
      ? null : window[(UI_LANG_ENTRY.globals || {}).terms];
    const WORDS_DATA = UI_LANG === 'ja'
      ? RAW_WORDS
      : RAW_WORDS
        .filter(w => TRANSLATED_TERMS && TRANSLATED_TERMS[w.id])
        .map(w => Object.assign({}, w, TRANSLATED_TERMS[w.id]));
    // 部門のファイルが1つでも読めていないと一覧が欠けるため、そのときは知らせを出す
    const BD_DATA_OK = BD_TERM_PREFIXES.every(pref =>
      RAW_WORDS.some(w => String(w.id).startsWith(pref + '-')))
      && (UI_LANG === 'ja' || WORDS_DATA.length > 0);

    // 画面の文言は対応表から取る（多言語化の土台。DUGOUTTOOLS.md §13）。
    // 言語は入口ページの <html lang> で決める（langs.js の一覧にある言語）。
    // 日本語の文言はここに置き、ほかの言語は data/<言語>/ui.js に置く。静的なHTMLの文言は data-i18n（aria-label は
    // data-i18n-aria、placeholder は data-i18n-placeholder）で指定し、
    // 起動時に表の値で上書きする。HTMLには日本語を残すので、
    // JavaScriptが動かなくても日本語の文言は消えない。
    // {count} のような部分は、呼ぶ側で値を入れる
    const UI_STRINGS = {
      ja: {
        'common.all': 'すべて',
        'common.closeAria': '閉じる',
        'common.safety': '肩やひじに痛み・違和感がある選手は、フォームの練習をせず、投げるのをやめて医療機関で診てもらってください。',
        'common.pitchCountLink': '投球数を記録する（PitchCount）',
        'common.quotedTitle': '「{title}」',
        'header.progressAria': '収録の予定を見る',
        'header.wordUnit': '語',
        'header.help': '使い方',
        'header.lead': '指導の言葉を、体の動きと練習に訳す',
        'tabs.navAria': '表示の切り替え',
        'tabs.all': '言葉から探す',
        'tabs.symptom': '悩みから探す',
        'tabs.pinned': '見返す',
        'search.placeholder': '言葉で検索（例：腰を落とせ、バックアップ）',
        'search.aria': '言葉で検索',
        'search.clear': 'クリア',
        'filter.categoryAria': '分野',
        'category.bat': '打撃',
        'category.pit': '投球',
        'category.fld': '守備',
        'category.run': '走塁',
        'category.pos': '守備位置',
        'category.tac': '戦術',
        'filter.toggle': '絞り込み',
        'filter.sortAria': '並び順',
        'filter.sortNew': '新しい順',
        'filter.sortCategory': '分野順',
        'filter.roleLabel': '自分のポジション',
        'filter.commonRole': '打撃・走塁の語も出す',
        'filter.commonRoleOffChip': '打撃・走塁の語なし',
        'role.pitcher': 'ピッチャー',
        'role.catcher': 'キャッチャー',
        'role.first': 'ファースト',
        'role.second': 'セカンド',
        'role.third': 'サード',
        'role.short': 'ショート',
        'role.left': 'レフト',
        'role.center': 'センター',
        'role.right': 'ライト',
        'filter.layerLabel': '話の大きさ',
        'layer.L1': '原理・原則',
        'layer.L2': '場面・戦術',
        'layer.L3': '個別の技術',
        'filter.theoryOnly': '昔と今の考え方の比較があるカードだけ',
        'filter.theoryCount': '{count}語',
        'filter.theoryChip': '昔と今の比較あり',
        'filter.removeAria': '{label}の絞り込みを外す',
        'symptom.heading': '困っていること・試合の場面を選ぶ',
        'symptom.reset': '選択解除',
        'symptom.lead': '選ぶと、関係するカードが下に出ます。ここでは「言葉から探す」の絞り込みはかかりません。',
        'symptom.toggleOpen': 'すべての悩み・場面を見る',
        'symptom.toggleOpenCount': 'すべての悩み・場面を見る（{count}件）',
        'symptom.toggleClose': '悩み・場面を閉じる',
        'pinned.heading': '見返すカード',
        'pinned.lead': '「見返す」で入れたカードです。この端末に保存されます。',
        'pinned.resetChecks': '今日の確認をすべて外す',
        'pinned.coachSync': '見返すカードのドリルを練習メニューに入れる',
        'loadError': '用語のデータを読みこめませんでした。通信のよい所でページを読み直してください。',
        'empty.title': '該当するカードが見つかりませんでした',
        'empty.desc': '別の言葉で検索するか、分野と絞り込みを「すべて」に戻してください。',
        'empty.showAll': 'すべての用語を表示する',
        'empty.pinnedTitle': '見返すカードはまだありません',
        'empty.pinnedDesc': 'カードの「見返す」を押すと、ここに入ります。',
        'status.pinned': '見返すカード：{count} 語',
        'status.symptomSelected': '「{symptom}」に関係する語：{count} 語',
        'status.symptomAll': 'すべての悩み・場面に対応：{count} 語',
        'status.showing': '{count} 語を表示中',
        'card.new': '新',
        'card.checkAria': '今日の確認',
        'card.openAria': '「{title}」の詳細を開く',
        'card.checkedBadge': '今日確認済み',
        'card.unpinTitle': '見返すカードから外す',
        'card.saved': '入れ済み',
        'card.pin': '見返す',
        'card.unpinAria': '見返すカードから外す',
        'card.pinAria': '見返すカードに入れる',
        'card.drillSummary': '{reps} ｜ {goal}',
        'toast.saved': '保存しました',
        'toast.storageBroken': '保存した内容を読めなかったため、初めの状態で表示しています。元の内容は消さずに残しています。',
        'toast.storageUnavailable': 'この端末では保存できません。閉じると見返すカードは消えます。',
        'toast.storageSaveFailed': 'この端末に保存できませんでした。閉じると見返すカードは消えます。',
        'toast.checkDone': '今日の確認をつけました',
        'toast.checksReset': '今日の確認をすべて外しました',
        'toast.pinned': '見返すカードに入れました',
        'toast.unpinned': '見返すカードから外しました',
        'toast.coachSyncEmpty': '見返すカードがありません。カードを開いて「見返す」を押してください',
        'toast.coachSyncFirst6': '先頭の6件を入れます',
        'modal.theoryBadge': '昔と今の比較あり',
        'modal.translationHeading': 'ひとことで',
        'modal.diagramHeading': '図で見る',
        'modal.whyHeading': 'なぜ大事か',
        'modal.theoryHeading': '昔と今の考え方',
        'modal.theoryTraditional': '昔の指導',
        'modal.theoryModern': '今の考え方',
        'modal.theoryVerdictLabel': 'まとめ：',
        'modal.misconceptionHeading': 'よくある勘違い',
        'modal.drillHeading': '今日やる練習',
        'modal.drillStepsHeading': 'やり方',
        'modal.drillRepsLabel': '回数',
        'modal.drillGoalLabel': 'できたかの目安',
        'modal.coachSyncButton': '練習メニューに入れる（CoachSync）',
        'modal.shareButton': 'このカードを送る',
        'modal.shareUrlAria': 'このカードのURL',
        'modal.formNoteLink': 'フォームを撮って比べる（FormNote）',
        'modal.relatedHeading': 'あわせて読む',
        'modal.symptomsHeading': 'この語につながる悩み・場面',
        'modal.tapScorebookPrefix': 'スコアの書き方（TapScorebook）：',
        'modal.pinSavedButton': '見返すカードに入っています',
        'modal.pinSaveButton': '見返すカードに入れる',
        'modal.checkDoneButton': '今日は確認済み',
        'modal.checkButton': '今日の確認をつける',
        'play.sacrificeBunt': '送りバント（犠打）',
        'play.sacrificeFly': '犠牲フライ',
        'play.doublePlay': 'ダブルプレー（併殺）',
        'play.stolenBase': '盗塁',
        'play.wpVsPb': 'ワイルドピッチ（WP）・パスボール（PB）',
        'play.runnerOutOnBase': '牽制アウト・盗塁失敗',
        'play.rundownOut': '挟殺（ランダウン）',
        'play.squeeze': 'スクイズ',
        'play.balk': 'ボーク',
        'play.infieldFly': 'インフィールドフライ',
        'play.droppedThirdStrike': '振り逃げ',
        'play.forceTagOut': 'フォースアウト・タッチアウト',
        'play.battingInterference': '打撃妨害',
        'play.runnerInterference': '守備妨害',
        'play.obstruction': '走塁妨害',
        'share.headline': 'BaseballDecode：「{title}」の意味と練習',
        'share.copied': 'リンクをコピーしました',
        'share.copyFailed': 'リンクをコピーできませんでした。URLを長押ししてコピーしてください',
        'progress.aria': '収録の予定',
        'progress.heading': '収録の予定（部門ごとの目標）',
        'progress.lead': 'BaseballDecodeは、打撃・投球・守備・走塁・守備位置・戦術の6つの分野に分けています。「絞り込み」で、自分のポジションと話の大きさ（原理・原則／場面・戦術／個別の技術）でも絞れます。',
        'progress.note': '※ 絞り込み（ポジション・話の大きさ）と「見返すカード」「今日の確認の印」は、この端末のブラウザに保存し、外部のサーバーへは送りません。',
        'progress.posTac': '守備位置・戦術',
        'progress.count': '{count} / {target}語',
        'footer.dataNote': '※見返すカード・今日の確認の印・絞り込みは、この端末のブラウザに保存し、外部のサーバーへは送りません。保存できなかったときは、画面でお知らせします。'
      }
    };
    // 日本語以外の文言は data/<言語>/ui.js から読む。読みこめないときは空の表にし、
    // t() が欠けとして記録して日本語の文を出す（今までと同じ動き）
    if (UI_LANG !== 'ja') {
      UI_STRINGS[UI_LANG] = window[(UI_LANG_ENTRY.globals || {}).ui] || {};
    }
    // 対応表にない key を使ったら記録する（図の BD_DIAGRAM_MISSING_LABELS と
    // 同じ考え方。テストで空であることを確かめる）。画面には key をそのまま出す
    window.BD_UI_MISSING_STRINGS = [];
    window.BD_UI_STRINGS = UI_STRINGS;
    function t(key, vars) {
      const table = UI_STRINGS[UI_LANG] || UI_STRINGS.ja;
      let text = table[key];
      if (typeof text !== 'string') {
        if (!window.BD_UI_MISSING_STRINGS.includes(key)) {
          window.BD_UI_MISSING_STRINGS.push(key);
        }
        // その言語の表にない key は、日本語の文を出す（記号のまま出さない）
        text = UI_STRINGS.ja[key];
        if (typeof text !== 'string') return key;
      }
      if (vars) {
        for (const name of Object.keys(vars)) {
          text = text.split('{' + name + '}').join(String(vars[name]));
        }
      }
      return text;
    }
    // 静的なHTMLの文言を対応表の値で上書きする（日本語ページでは同じ文字になる）
    function applyStaticStrings() {
      document.querySelectorAll('[data-i18n]').forEach(el => {
        el.textContent = t(el.getAttribute('data-i18n'));
      });
      document.querySelectorAll('[data-i18n-aria]').forEach(el => {
        el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria')));
      });
      document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder')));
      });
    }

    /**
     * =========================================================================
     * アプリ状態管理 (LocalStorage連携・粒度レイヤー＆全9ポジション対応)
     * =========================================================================
     */
    // 日本語版の保存キーは今のまま。ほかの言語は baseballdecode-en- のように言語を入れ、
    // 見返すカードなどは言語ごとに別に持つ（DUGOUTTOOLS.md §13）。接頭辞は langs.js の一覧から取る
    const STORAGE_PREFIX = UI_LANG_ENTRY.storagePrefix;
    const STORAGE_KEYS = {
      PINNED: STORAGE_PREFIX + 'pinned',
      CHECKED: STORAGE_PREFIX + 'checked',
      ROLE: STORAGE_PREFIX + 'role',
      COMMON_ROLE: STORAGE_PREFIX + 'common-role',
      LAYER: STORAGE_PREFIX + 'layer',
      SORT: STORAGE_PREFIX + 'sort'
    };

    let state = {
      activeTab: 'all',          // 'all' | 'symptom' | 'pinned'
      selectedCategory: 'all',    // 'all' | 'bat' | 'pit' | 'fld' | 'run' | 'pos' | 'tac'（部門のコード）
      selectedLayer: 'all',      // 'all' | 'L1' | 'L2' | 'L3'
      selectedRole: 'all',        // 'all' | 'pitcher' | 'catcher' | 'first' | 'second' | 'third' | 'short' | 'left' | 'center' | 'right'（役割のコード）
      showCommonRole: true,       // 打撃・走塁の語（roles の 'batter'）も出すか（保存は 'on' / 'off'）
      searchQuery: '',
      sortOrder: 'new',          // 'new'（新しい順） | 'category'（分野順）
      onlyTheoryCompare: false,
      selectedSymptom: null,
      symptomChipsExpanded: false,
      pinnedIds: [],
      checkedIds: [],
      checkedDate: '',
      currentModalWordId: null
    };

    function initApp() {
      applyStaticStrings();
      if (!UI_LANG_ENTRY.coachSync) {
        // CoachSync の同じ言語の版がない言語では、ドリルを渡すボタンを出さない（langs.js の coachSync）
        document.getElementById('pinned-coachsync-btn').classList.add('hidden');
        document.getElementById('modal-coachsync-btn').classList.add('hidden');
      }
      if (UI_LANG !== 'ja') {
        // TapScorebook は日本語だけのアプリのため、日本語以外のページでは出さない
        document.getElementById('modal-tapscorebook-links').classList.add('hidden');
        const formNoteAnchor = document.querySelector('#modal-formnote-link a');
        if (formNoteAnchor && UI_LANG_ENTRY.formNote) formNoteAnchor.setAttribute('href', UI_LANG_ENTRY.formNote);
      }
      if (!BD_DATA_OK) {
        // 語が0件、または部門のファイルが読めていないときは、空の一覧を出さず知らせを出す
        document.getElementById('bd-load-error').classList.remove('hidden');
        document.getElementById('cards-container').classList.add('hidden');
        document.getElementById('empty-state').classList.add('hidden');
        return;
      }
      loadFromStorage();
      syncLayerUI();
      syncRoleUI();
      syncSortUI();
      setCategory(state.selectedCategory);
      updateCounters();
      renderSymptomChips();
      renderCards();
      openDetailFromHash();
    }

    // 保存：/shared/storage.v1.js（DUGOUTTOOLS.md §6）。部品が読み込めないときは
    // localStorage を直接使う予備処理で、今までどおり保存できるようにする
    function fallbackStorage() {
      const ls = () => { try { return window.localStorage || null; } catch (e) { return null; } };
      return {
        read(key, options) {
          const store = ls();
          if (!store) return { ok: false, reason: 'unavailable', raw: null };
          let raw;
          try { raw = store.getItem(key); } catch (e) { return { ok: false, reason: 'unavailable', raw: null }; }
          if (raw === null) return { ok: false, reason: 'missing', raw: null };
          try {
            const value = JSON.parse(raw);
            if (options && typeof options.validate === 'function' && !options.validate(value)) {
              return { ok: false, reason: 'broken', raw };
            }
            return { ok: true, value };
          } catch (e) { return { ok: false, reason: 'broken', raw }; }
        },
        write(key, value) {
          const store = ls();
          if (!store) return false;
          try {
            const text = JSON.stringify(value);
            if (typeof text !== 'string') return false;
            store.setItem(key, text);
            return store.getItem(key) === text;
          } catch (e) { return false; }
        }
      };
    }
    const storage = (window.DTStorage && typeof window.DTStorage.scope === 'function')
      ? window.DTStorage.scope(STORAGE_PREFIX) : fallbackStorage();
    // category・roles は多言語化の土台としてコードで持つ（表示名は文言の対応表から取る）。
    // 絞り込みの「すべて」もコード（'all'）で持つ（部門・役割・レイヤーとも）
    const ALL = 'all';
    const ROLES = [ALL, 'pitcher', 'catcher', 'first', 'second', 'third', 'short', 'left', 'center', 'right'];
    // 'batter' は、その選手が自分で打つ・走る・コーチャーをするときに使う語。
    // 全員が打者・走者になるため、切りかえがオンのときはどのポジションで
    // 絞っても出す。オフのときは、選んだポジションの語だけを出す。
    // 絞り込みの選択肢からは外したが、語の roles の値としては残る
    const COMMON_ROLE = 'batter';
    const COMMON_ROLE_VALUES = ['on', 'off'];
    const LAYERS = [ALL, 'L1', 'L2', 'L3'];
    const SORT_ORDERS = ['new', 'category'];
    // 画面に出す名前は文言の対応表から取る。保存や語のデータにはコードを使う
    const CATEGORY_LABELS = { bat: t('category.bat'), pit: t('category.pit'), fld: t('category.fld'), run: t('category.run'), pos: t('category.pos'), tac: t('category.tac') };
    const ROLE_LABELS = { pitcher: t('role.pitcher'), catcher: t('role.catcher'), first: t('role.first'), second: t('role.second'), third: t('role.third'), short: t('role.short'), left: t('role.left'), center: t('role.center'), right: t('role.right') };
    // コード化の前の日本語名。検索で今までどおり日本語で当てるためと、
    // CoachSyncへ渡す cat（あちらの表示名）を今までどおりにするために使う
    const CATEGORY_NAMES = { bat: '打者', pit: '投手', fld: '守備', run: '走塁', pos: '守備位置', tac: '実戦戦術' };
    const ROLE_NAMES = { pitcher: '投手', catcher: '捕手', first: '一塁手', second: '二塁手', third: '三塁手', short: '遊撃手', left: '左翼手', center: '中堅手', right: '右翼手', batter: '打者・走者・コーチャー' };
    // コード化の前の版で保存された役割（日本語）の読みかえ。
    // 「打者・走者・コーチャー」は絞り込みの選択肢にないため「すべて」に戻す
    const LEGACY_ROLE_VALUES = { 'すべて': ALL, '投手': 'pitcher', '捕手': 'catcher', '一塁手': 'first', '二塁手': 'second', '三塁手': 'third', '遊撃手': 'short', '左翼手': 'left', '中堅手': 'center', '右翼手': 'right', '打者・走者・コーチャー': ALL };
    const LAYER_LABELS = { L1: t('layer.L1'), L2: t('layer.L2'), L3: t('layer.L3') };
    // コード化の前の版で保存されたレイヤーの「すべて」の読みかえ
    const LEGACY_LAYER_VALUES = { 'すべて': ALL };
    const categoryLabel = c => CATEGORY_LABELS[c] || c;
    const isIdList = v => Array.isArray(v) && v.every(x => typeof x === 'string');
    const isDailyCheckRecord = v => Boolean(v && typeof v === 'object' && !Array.isArray(v)
      && typeof v.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v.date) && isIdList(v.ids));
    function getTodayLocal() {
      const dateTime = window.DTDateTime;
      if (dateTime && typeof dateTime.todayLocal === 'function') {
        const today = dateTime.todayLocal();
        if (today) return today;
      }
      // 部品が読み込めないときの予備：端末の現地日付（YYYY-MM-DD）
      const now = new Date();
      const pad = n => String(n).padStart(2, '0');
      return now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
    }
    let saveWarned = false;

    function loadFromStorage() {
      const read = (key, validate, fallback) => {
        const r = storage.read(key, { validate });
        if (r.ok) return r.value;
        if (r.reason === 'broken') {
          // 読めなかった保存内容は消さず、別のキーに残してから初めの状態で表示する
          if (typeof r.raw === 'string') {
            const kept = storage.read(key + '-broken', {});
            if (!kept.ok) storage.write(key + '-broken', r.raw);
          }
          showToast(t('toast.storageBroken'));
        }
        if (r.reason === 'unavailable') showToast(t('toast.storageUnavailable'));
        return fallback;
      };
      const known = id => WORDS_DATA.some(w => w.id === id);
      state.pinnedIds = read(STORAGE_KEYS.PINNED, isIdList, []).filter(known);
      const savedChecks = read(STORAGE_KEYS.CHECKED, v => isIdList(v) || isDailyCheckRecord(v), null);
      state.checkedDate = getTodayLocal();
      state.checkedIds = isDailyCheckRecord(savedChecks) && state.checkedDate && savedChecks.date === state.checkedDate
        ? savedChecks.ids.filter(known) : [];
      // コード化の前の版で保存された日本語の役割名は、コードへ読みかえる
      // （読めない保存内容として扱わず、ほかの保存内容にも触らない）
      const savedRole = read(STORAGE_KEYS.ROLE,
        v => ROLES.includes(v)
          || Object.prototype.hasOwnProperty.call(LEGACY_ROLE_VALUES, v), ALL);
      state.selectedRole = LEGACY_ROLE_VALUES[savedRole] || savedRole;
      const savedLayer = read(STORAGE_KEYS.LAYER,
        v => LAYERS.includes(v)
          || Object.prototype.hasOwnProperty.call(LEGACY_LAYER_VALUES, v), ALL);
      state.selectedLayer = LEGACY_LAYER_VALUES[savedLayer] || savedLayer;
      // 読めない値はオンに戻す（ほかの保存内容には触らない）
      state.showCommonRole = read(STORAGE_KEYS.COMMON_ROLE,
        v => COMMON_ROLE_VALUES.includes(v), 'on') === 'on';
      // 読めない並び順は「新しい順」に戻す（ほかの保存内容には触らない）
      state.sortOrder = read(STORAGE_KEYS.SORT, v => SORT_ORDERS.includes(v), 'new');
    }

    function saveToStorage() {
      const ok = storage.write(STORAGE_KEYS.PINNED, state.pinnedIds)
        & (state.checkedDate ? storage.write(STORAGE_KEYS.CHECKED, { date: state.checkedDate, ids: state.checkedIds }) : true)
        & storage.write(STORAGE_KEYS.ROLE, state.selectedRole)
        & storage.write(STORAGE_KEYS.COMMON_ROLE, state.showCommonRole ? 'on' : 'off')
        & storage.write(STORAGE_KEYS.LAYER, state.selectedLayer)
        & storage.write(STORAGE_KEYS.SORT, state.sortOrder);
      if (!ok && !saveWarned) {
        saveWarned = true;
        showToast(t('toast.storageSaveFailed'));
      }
      if (ok) saveWarned = false; // 直ったら、次に失敗したときまた知らせる
    }

    /**
     * =========================================================================
     * 粒度レイヤー（L1 / L2 / L3）＆ ポジション絞り込み制御
     * =========================================================================
     */
    function setLayerFilter(layer) {
      state.selectedLayer = layer;
      saveToStorage();
      syncLayerUI();
      syncRoleUI();
      renderCards();
    }

    function syncLayerUI() {
      document.querySelectorAll('.layer-pill').forEach(btn => {
        btn.setAttribute('aria-pressed', String(btn.dataset.layer === state.selectedLayer));
      });
    }

    function setRoleFilter(role) {
      state.selectedRole = role;
      saveToStorage();
      syncRoleUI();
      renderCards();
    }

    // 「言葉から探す」の絞り込み（ポジション・話の大きさ・昔と今）を、
    // 絞り込みボタンの数字と、外せるチップの列に出す
    function syncRoleUI() {
      document.querySelectorAll('.role-pill').forEach(btn => {
        btn.setAttribute('aria-pressed', String(btn.dataset.role === state.selectedRole));
      });
      // 「打撃・走塁の語も出す」は、ポジションを選んでいるときだけ出す
      const commonRow = document.getElementById('common-role-row');
      if (commonRow) commonRow.classList.toggle('hidden', state.selectedRole === ALL);
      const commonChk = document.getElementById('common-role-checkbox');
      if (commonChk) commonChk.checked = state.showCommonRole;
      renderActiveFilters();
    }

    function toggleCommonRoleFilter(checked) {
      state.showCommonRole = Boolean(checked);
      saveToStorage();
      syncRoleUI();
      renderCards();
    }

    function clearCommonRoleFilter() {
      toggleCommonRoleFilter(true);
    }

    function activeFilterItems() {
      const items = [];
      if (state.selectedRole !== ALL) {
        items.push({ label: ROLE_LABELS[state.selectedRole] || state.selectedRole, clear: "setRoleFilter('all')" });
        if (!state.showCommonRole) {
          items.push({ label: t('filter.commonRoleOffChip'), clear: 'clearCommonRoleFilter()' });
        }
      }
      if (state.selectedLayer !== ALL) {
        items.push({ label: LAYER_LABELS[state.selectedLayer], clear: "setLayerFilter('all')" });
      }
      if (state.onlyTheoryCompare) {
        items.push({ label: t('filter.theoryChip'), clear: 'clearTheoryFilter()' });
      }
      return items;
    }

    function renderActiveFilters() {
      const items = activeFilterItems();
      const box = document.getElementById('active-filters');
      const badge = document.getElementById('filter-active-count');
      if (badge) {
        badge.textContent = String(items.length);
        badge.classList.toggle('hidden', items.length === 0);
      }
      if (!box) return;
      box.innerHTML = items.map(item =>
        `<button type="button" class="bd-active-chip" onclick="${item.clear}" aria-label="${t('filter.removeAria', { label: item.label })}">${item.label}<span aria-hidden="true">×</span></button>`
      ).join('');
    }

    function toggleFilterPanel(open) {
      const panel = document.getElementById('filter-panel');
      const btn = document.getElementById('filter-toggle-btn');
      const willOpen = typeof open === 'boolean' ? open : panel.classList.contains('hidden');
      panel.classList.toggle('hidden', !willOpen);
      btn.setAttribute('aria-expanded', String(willOpen));
    }

    function clearTheoryFilter() {
      const chk = document.getElementById('theory-only-checkbox');
      if (chk) chk.checked = false;
      toggleTheoryFilter(false);
    }

    /**
     * =========================================================================
     * タブ・検索・フィルター制御
     * =========================================================================
     */
    function switchTab(tabName) {
      state.activeTab = tabName;

      ['all', 'symptom', 'pinned'].forEach(t => {
        const tabBtn = document.getElementById(`tab-${t}`);
        const panel = document.getElementById(`panel-${t}`);
        tabBtn.setAttribute('aria-selected', String(t === tabName));
        panel.classList.toggle('hidden', t !== tabName);
      });

      syncRoleUI();
      renderCards();
    }

    function setCategory(cat) {
      state.selectedCategory = cat;
      document.querySelectorAll('.cat-pill').forEach(btn => {
        btn.setAttribute('aria-pressed', String(btn.dataset.cat === cat));
      });
      renderCards();
    }

    // 一覧の並び順（「言葉から探す」だけ。悩みから探す・見返すは今のまま）
    function setSortOrder(order) {
      if (!SORT_ORDERS.includes(order)) return;
      state.sortOrder = order;
      saveToStorage();
      syncSortUI();
      renderCards();
    }

    function syncSortUI() {
      document.querySelectorAll('.sort-pill').forEach(btn => {
        btn.setAttribute('aria-pressed', String(btn.dataset.sort === state.sortOrder));
      });
    }

    function toggleTheoryFilter(checked) {
      state.onlyTheoryCompare = checked;
      renderActiveFilters();
      renderCards();
    }

    function handleSearch(val) {
      state.searchQuery = val.trim();
      const clearBtn = document.getElementById('clear-search-btn');
      if (state.searchQuery.length > 0) {
        clearBtn.classList.remove('hidden');
      } else {
        clearBtn.classList.add('hidden');
      }
      renderCards();
    }

    function clearSearch() {
      const input = document.getElementById('search-input');
      input.value = '';
      handleSearch('');
      input.focus();
    }

    function selectSymptom(symptom) {
      const willSelect = Boolean(symptom) && state.selectedSymptom !== symptom;
      state.selectedSymptom = willSelect ? symptom : null;
      renderSymptomChips();
      renderCards();
      // 選んだときだけ、絞られたカード一覧の先頭へ移動する（解除では動かさない）
      if (willSelect) scrollToCards();
    }

    function toggleSymptomChips() {
      state.symptomChipsExpanded = !state.symptomChipsExpanded;
      renderSymptomChips();
    }

    // カード一覧の先頭（件数の行）が、固定のタブバーの下に隠れない位置へ移る
    function scrollToCards() {
      const target = document.getElementById('result-status-bar');
      if (!target) return;
      const nav = document.querySelector('.bd-tabs');
      const navHeight = nav ? nav.getBoundingClientRect().height : 0;
      const top = target.getBoundingClientRect().top + window.scrollY - navHeight - 8;
      window.scrollTo({ top: Math.max(0, top), behavior: 'instant' });
    }

    function resetAllFilters() {
      state.selectedCategory = ALL;
      state.selectedRole = ALL;
      state.showCommonRole = true;
      state.selectedLayer = ALL;
      state.searchQuery = '';
      state.onlyTheoryCompare = false;
      state.selectedSymptom = null;
      state.symptomChipsExpanded = false;
      saveToStorage();
      syncLayerUI();
      syncRoleUI();
      const input = document.getElementById('search-input');
      if (input) input.value = '';
      const chk = document.getElementById('theory-only-checkbox');
      if (chk) chk.checked = false;
      document.getElementById('clear-search-btn').classList.add('hidden');
      setCategory(ALL);
      renderSymptomChips();
      if (state.activeTab === 'pinned') {
        switchTab('all');
      } else {
        renderCards();
      }
    }

    /**
     * =========================================================================
     * 悩み・場面チップの自動抽出と描画
     * =========================================================================
     */
    // 折りたたんだときに先に出す悩みの数
    const SYMPTOM_CHIP_PREVIEW_COUNT = 12;
    const SYMPTOM_CATEGORIES = ['bat', 'pit', 'fld', 'run', 'pos', 'tac'];

    // 代表の悩みは、部門の順（打撃→投球→守備→走塁→守備位置→戦術）に
    // 1件ずつ巡回し、各部門の語の並び順で重複しないものを先頭から取る
    // （今は各部門2件ずつの計12件。語が増えても同じ決まりで決まる）
    function previewSymptoms() {
      const queues = SYMPTOM_CATEGORIES.map(category => {
        const seen = new Set();
        const queue = [];
        WORDS_DATA.forEach(item => {
          if (item.category !== category) return;
          item.symptoms.forEach(sym => {
            if (!seen.has(sym)) { seen.add(sym); queue.push(sym); }
          });
        });
        return queue;
      });
      const picked = [];
      const positions = queues.map(() => 0);
      while (picked.length < SYMPTOM_CHIP_PREVIEW_COUNT) {
        let progressed = false;
        queues.forEach((queue, i) => {
          if (picked.length >= SYMPTOM_CHIP_PREVIEW_COUNT) return;
          while (positions[i] < queue.length && picked.includes(queue[positions[i]])) {
            positions[i] += 1;
          }
          if (positions[i] < queue.length) {
            picked.push(queue[positions[i]]);
            positions[i] += 1;
            progressed = true;
          }
        });
        if (!progressed) break;
      }
      return picked;
    }

    function renderSymptomChips() {
      const container = document.getElementById('symptom-chips-container');
      const resetBtn = document.getElementById('reset-symptom-btn');
      const toggleBtn = document.getElementById('symptom-toggle-btn');

      const symptomSet = new Set();
      WORDS_DATA.forEach(item => {
        item.symptoms.forEach(s => symptomSet.add(s));
      });
      const symptoms = Array.from(symptomSet);

      if (state.selectedSymptom) {
        resetBtn.classList.remove('hidden');
      } else {
        resetBtn.classList.add('hidden');
      }

      // 折りたたんでいるときは代表だけ出し、選択中の悩みは末尾に足して常に見せる
      let visible = symptoms;
      if (!state.symptomChipsExpanded && symptoms.length > SYMPTOM_CHIP_PREVIEW_COUNT) {
        visible = previewSymptoms();
        if (state.selectedSymptom && !visible.includes(state.selectedSymptom)) {
          visible = visible.concat(state.selectedSymptom);
        }
      }
      if (toggleBtn) {
        if (symptoms.length <= SYMPTOM_CHIP_PREVIEW_COUNT) {
          toggleBtn.classList.add('hidden');
        } else {
          toggleBtn.classList.remove('hidden');
          toggleBtn.setAttribute('aria-expanded', String(state.symptomChipsExpanded));
          toggleBtn.textContent = state.symptomChipsExpanded
            ? t('symptom.toggleClose')
            : t('symptom.toggleOpenCount', { count: symptoms.length });
        }
      }

      container.innerHTML = visible.map(sym => {
        const isSelected = state.selectedSymptom === sym;
        const baseClass = isSelected
          ? 'bg-ground text-white border-ground shadow-sm font-bold'
          : 'bg-dirt/70 text-ink border-dirt-dark hover:border-ground font-medium';
        return `
          <button onclick="selectSymptom('${sym}')" aria-pressed="${isSelected}" class="symptom-chip px-3 py-1.5 rounded-lg text-xs border transition active:scale-95 ${baseClass}">
            ${sym}
          </button>
        `;
      }).join('');
    }

    /**
     * =========================================================================
     * カード一覧のフィルタリングとレンダリング
     * =========================================================================
     */
    function matchesLayerAndRole(word) {
      // 粒度レイヤーフィルター（L1 / L2 / L3）
      if (state.selectedLayer && state.selectedLayer !== ALL) {
        if (word.layer !== state.selectedLayer) return false;
      }

      // 自分のポジションのフィルター。全員が打者・走者になるため、
      // 切りかえがオンのときは打者・走者・コーチャーの語も出す。
      // オフのときは、選んだポジションが roles にある語だけを出す
      if (state.selectedRole && state.selectedRole !== ALL) {
        const wordRoles = word.roles || [];
        if (!wordRoles.includes(state.selectedRole)
          && !(state.showCommonRole && wordRoles.includes(COMMON_ROLE))) return false;
      }
      return true;
    }

    // 検索の対象は、題名・翻訳・悩み・部門（日本語名と画面の表示名）・役割（日本語名）に加えて、カード本文の文字
    // （理由・よくある勘違い・理論比較・ドリルの手順と目安・図の説明・出典）。
    // 関連する語の題名や id など、その語自身の本文でないものは対象にしない
    function searchText(word) {
      const theory = word.theoryCompare || {};
      const drill = word.drill || {};
      return [
        word.title, word.translation,
        UI_LANG !== 'ja' ? categoryLabel(word.category) : CATEGORY_NAMES[word.category],
        categoryLabel(word.category),
        ...(word.symptoms || []),
        ...(word.roles || []).map(role => UI_LANG !== 'ja'
          ? (role === 'batter' ? 'batter runner coach' : t('role.' + role))
          : (ROLE_NAMES[role] || role)),
        ...(word.why || []), word.misconception,
        theory.traditional, theory.modern, theory.verdict,
        drill.name, ...(drill.steps || []), drill.reps, drill.goal,
        word.diagramCaption, word.source
      ].filter(text => typeof text === 'string').join('\n').toLowerCase();
    }

    // 本文はカタカナの言い方（ピッチャー・ランナーなど）にそろえたので、漢字の言い方（投手・走者など）で
    // 検索しても見つかるように、検索の言葉をカタカナの言い方にも読みかえる（日本語版だけ）
    const JA_TERM_FORMS = [['打者走者', 'バッターランナー'], ['本塁打', 'ホームラン'], ['打者', 'バッター'], ['走者', 'ランナー'],
      ['投手', 'ピッチャー'], ['本塁', 'ホーム'], ['捕手', 'キャッチャー'], ['遊撃手', 'ショート'], ['一塁手', 'ファースト'],
      ['二塁手', 'セカンド'], ['三塁手', 'サード'], ['左翼手', 'レフト'], ['中堅手', 'センター'], ['右翼手', 'ライト'],
      ['安打', 'ヒット'], ['失策', 'エラー'], ['併殺', 'ゲッツー'], ['暴投', 'ワイルドピッチ'], ['捕逸', 'パスボール'],
      ['四球', 'フォアボール'], ['死球', 'デッドボール']];
    function queryForms(query) {
      const q = query.toLowerCase();
      if (UI_LANG !== 'ja') return [q];
      const k = JA_TERM_FORMS.reduce((s, [a, b]) => s.split(a).join(b), q);
      return k === q ? [q] : [q, k];
    }

    function matchesSearch(word) {
      if (!state.searchQuery) return true;
      const text = searchText(word);
      return queryForms(state.searchQuery).some(q => text.includes(q));
    }

    // 検索で題名か悩みに当たった語を先に、本文だけに当たった語を後に並べる
    function searchRank(word) {
      const queries = queryForms(state.searchQuery);
      const hit = [word.title, ...(word.symptoms || [])]
        .some(text => typeof text === 'string' && queries.some(q => text.toLowerCase().includes(q)));
      return hit ? 0 : 1;
    }

    // 分野順は WORDS_DATA の並び（部門の順に id の番号順）。
    // 新しい順は added の新しい順で、同じ日は分野順のままにする
    const CATEGORY_ORDER = new Map(WORDS_DATA.map((word, index) => [word.id, index]));
    function sortWords(words) {
      return words.slice().sort((a, b) => {
        if (state.searchQuery) {
          const rank = searchRank(a) - searchRank(b);
          if (rank !== 0) return rank;
        }
        if (state.sortOrder === 'new') {
          const addedA = typeof a.added === 'string' ? a.added : '';
          const addedB = typeof b.added === 'string' ? b.added : '';
          if (addedA !== addedB) return addedA < addedB ? 1 : -1;
        }
        return CATEGORY_ORDER.get(a.id) - CATEGORY_ORDER.get(b.id);
      });
    }

    // 足してから14日以内の語に「新」を出す。日付の計算は DTDateTime を使い、
    // 部品が読み込めないときは印を出さない
    function isNewWord(word) {
      // 「新」の印は日本語版だけ（足した日は日本語版の日付のため）
      if (UI_LANG !== 'ja') return false;
      const dateTime = window.DTDateTime;
      if (!dateTime || typeof dateTime.daysBetween !== 'function'
        || typeof dateTime.todayLocal !== 'function') return false;
      const days = dateTime.daysBetween(word.added, dateTime.todayLocal());
      return days !== null && days >= 0 && days <= 14;
    }

    // 辞書タブの絞り込み。部門・理論の候補数を出すときは、数える対象の
    // 絞り込みだけを外して「その条件を選ぶと何語出るか」を数える
    function matchesDictionaryFilters(word, options) {
      const opts = options || {};
      if (!matchesLayerAndRole(word)) return false;
      if (opts.includeCategory !== false
        && state.selectedCategory !== ALL && word.category !== state.selectedCategory) {
        return false;
      }
      if (opts.includeTheory !== false && state.onlyTheoryCompare && !word.theoryCompare) {
        return false;
      }
      return matchesSearch(word);
    }

    function getFilteredWords() {
      const filtered = WORDS_DATA.filter(word => {
        if (state.activeTab === 'pinned') {
          // 見返すタブでは、保存したカードが絞り込みで隠れないよう
          // レイヤー・ポジションの絞り込みはかけない
          return state.pinnedIds.includes(word.id);
        }
        if (state.activeTab === 'symptom') {
          // 悩みから探すときは、言葉から探す側の絞り込みをかけない
          // （悩みの一覧は全語から作るので、どの悩みを選んでも1語以上出る）
          return !state.selectedSymptom || word.symptoms.includes(state.selectedSymptom);
        }
        if (!matchesLayerAndRole(word)) return false;
        return matchesDictionaryFilters(word);
      });
      // 並び順の切りかえと検索の優先は「言葉から探す」だけ。
      // 悩みから探す・見返すは今までの並び（分野順）のまま
      return state.activeTab === 'all' ? sortWords(filtered) : filtered;
    }

    function syncTodayChecks() {
      const today = getTodayLocal();
      if (!today || today === state.checkedDate) return false;
      state.checkedDate = today;
      state.checkedIds = [];
      return true;
    }

    function renderCards() {
      if (syncTodayChecks()) saveToStorage();
      updateCounters();
      const container = document.getElementById('cards-container');
      const emptyState = document.getElementById('empty-state');
      const statusText = document.getElementById('result-status-text');
      const resetChecksBtn = document.getElementById('reset-checks-btn');

      const filtered = getFilteredWords();

      if (state.activeTab === 'pinned') {
        statusText.textContent = t('status.pinned', { count: filtered.length });
        if (state.checkedIds.length > 0 && filtered.length > 0) {
          resetChecksBtn.classList.remove('hidden');
        } else {
          resetChecksBtn.classList.add('hidden');
        }
      } else if (state.activeTab === 'symptom') {
        statusText.textContent = state.selectedSymptom
          ? t('status.symptomSelected', { symptom: state.selectedSymptom, count: filtered.length })
          : t('status.symptomAll', { count: filtered.length });
      } else {
        statusText.textContent = t('status.showing', { count: filtered.length });
      }

      if (filtered.length === 0) {
        container.innerHTML = '';
        emptyState.classList.remove('hidden');
        if (state.activeTab === 'pinned') {
          document.getElementById('empty-state-title').textContent = t('empty.pinnedTitle');
          document.getElementById('empty-state-desc').textContent = t('empty.pinnedDesc');
        } else {
          document.getElementById('empty-state-title').textContent = t('empty.title');
          document.getElementById('empty-state-desc').textContent = t('empty.desc');
        }
        return;
      }

      emptyState.classList.add('hidden');

      container.innerHTML = filtered.map(word => {
        const isPinned = state.pinnedIds.includes(word.id);
        const isChecked = state.checkedIds.includes(word.id);
        const layerInfo = getLayerBadgeInfo(word.layer);
        const hasTheory = Boolean(word.theoryCompare);
        // カードの小さな情報の行：分野・話の大きさ・新・昔と今（ポジションは出さない）
        const metaHtml = [categoryLabel(word.category), layerInfo.short]
          .concat(isNewWord(word) ? [t('card.new')] : [])
          .concat(hasTheory ? [t('filter.theoryChip')] : [])
          .map(text => text === t('card.new') ? `<span class="bd-new">${text}</span>` : `<span>${text}</span>`).join('');

        if (state.activeTab === 'pinned') {
          return `
            <div class="bg-white rounded-xl border ${isChecked ? 'border-ground/40 bg-ground-light/30' : 'border-dirt-dark'} shadow-sm overflow-hidden transition">
              <div class="p-4 flex items-start gap-3">
                <button
                  onclick="toggleCheck('${word.id}', event)"
                  aria-label="${t('card.checkAria')}"
                  class="mt-0.5 shrink-0 w-7 h-7 rounded-lg border-2 flex items-center justify-center transition ${isChecked ? 'bg-ground border-ground text-white' : 'border-dirt-dark bg-white hover:border-ground'}"
                >
                  ${isChecked ? '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"/></svg>' : ''}
                </button>
                <div class="flex-1 min-w-0 cursor-pointer" tabindex="0" role="button" aria-label="${t('card.openAria', { title: word.title })}" onclick="openDetailModal('${word.id}')" onkeydown="cardKeydown(event, '${word.id}')">
                  <div class="flex items-center gap-1.5 mb-1 flex-wrap">
                    <span class="text-xs font-bold text-ink-sub">${t('common.quotedTitle', { title: word.title })}</span>
                    ${isChecked ? '<span class="text-[10px] font-bold text-ground bg-ground-light px-1.5 py-0.5 rounded">' + t('card.checkedBadge') + '</span>' : ''}
                  </div>
                  <h3 class="text-base font-bold text-ink ${isChecked ? 'line-through text-ink-muted' : ''}">${word.drill.name}</h3>
                  <p class="text-xs text-ink-sub mt-1 line-clamp-2">${t('card.drillSummary', { reps: word.drill.reps, goal: word.drill.goal })}</p>
                </div>
                <button
                  onclick="togglePin('${word.id}', event)"
                  title="${t('card.unpinTitle')}"
                  class="shrink-0 px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-ground bg-ground-light hover:bg-ground/20 transition flex items-center gap-1"
                >
                  <svg class="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M16 12V4h1V2H7v2h1v8l-2 2v2h5.2v6h1.6v-6H18v-2l-2-2z"/></svg>
                  <span>${t('card.saved')}</span>
                </button>
              </div>
            </div>
          `;
        }

        return `
          <article tabindex="0" aria-label="${t('card.openAria', { title: word.title })}" onclick="openDetailModal('${word.id}')" onkeydown="cardKeydown(event, '${word.id}')" class="bd-card">
            <div class="bd-card-top">
              <h3 class="bd-card-title">${t('common.quotedTitle', { title: word.title })}</h3>
              <button
                onclick="togglePin('${word.id}', event)"
                aria-label="${isPinned ? t('card.unpinAria') : t('card.pinAria')}"
                aria-pressed="${isPinned}"
                class="bd-pin"
              >
                <svg class="w-4 h-4 ${isPinned ? 'fill-current' : 'fill-none stroke-current'}" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M16 12V4h1V2H7v2h1v8l-2 2v2h5.2v6h1.6v-6H18v-2l-2-2z"/>
                </svg>
                <span>${isPinned ? t('card.saved') : t('card.pin')}</span>
              </button>
            </div>
            <p class="bd-card-tr">${word.translation}</p>
            <div class="bd-card-meta">${metaHtml}</div>
          </article>
        `;
      }).join('');
    }

    // カードはキーボードでも開ける（Enter / Space）。中のボタン操作は邪魔しない
    function cardKeydown(event, wordId) {
      if (event.target !== event.currentTarget) return;
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openDetailModal(wordId);
      }
    }

    function getLayerBadgeInfo(layer) {
      switch (layer) {
        case 'L1':
          return { short: LAYER_LABELS.L1, style: 'bg-amber-100 text-amber-900 border border-amber-300' };
        case 'L2':
          return { short: LAYER_LABELS.L2, style: 'bg-sky-100 text-sky-900 border border-sky-300' };
        case 'L3':
        default:
          return { short: LAYER_LABELS.L3, style: 'bg-stone-100 text-stone-700 border border-stone-300' };
      }
    }

    function toggleCheck(id, event) {
      if (event) event.stopPropagation();
      syncTodayChecks();
      const idx = state.checkedIds.indexOf(id);
      if (idx === -1) {
        state.checkedIds.push(id);
        showToast(t('toast.checkDone'));
      } else {
        state.checkedIds.splice(idx, 1);
      }
      saveToStorage();
      renderCards();
      if (state.currentModalWordId === id) {
        updateModalActionButtons(id);
      }
    }

    function resetTodayChecks() {
      syncTodayChecks();
      state.checkedIds = [];
      saveToStorage();
      renderCards();
      showToast(t('toast.checksReset'));
    }

    function togglePin(id, event) {
      if (event) event.stopPropagation();
      const idx = state.pinnedIds.indexOf(id);
      if (idx === -1) {
        state.pinnedIds.push(id);
        showToast(t('toast.pinned'));
      } else {
        state.pinnedIds.splice(idx, 1);
        showToast(t('toast.unpinned'));
      }
      saveToStorage();
      updateCounters();
      renderCards();
      if (state.currentModalWordId === id) {
        updateModalActionButtons(id);
      }
    }

    function updateCounters() {
      const total = WORDS_DATA.length;
      document.getElementById('total-count-badge').textContent = total;
      document.getElementById('pin-count-badge').textContent = state.pinnedIds.length;
      // 部門ボタンの数字は、部門以外の絞り込み（レイヤー・ポジション・
      // 検索・理論トグル）をかけた状態で、その部門を選ぶと何語出るか。
      // 部門を押してもほかの部門の候補数は変わらない
      const categoryBase = WORDS_DATA.filter(w =>
        matchesDictionaryFilters(w, { includeCategory: false }));
      document.getElementById('cat-count-all').textContent = categoryBase.length;
      document.getElementById('cat-count-bat').textContent = categoryBase.filter(w => w.category === 'bat').length;
      document.getElementById('cat-count-pit').textContent = categoryBase.filter(w => w.category === 'pit').length;
      document.getElementById('cat-count-fld').textContent = categoryBase.filter(w => w.category === 'fld').length;
      document.getElementById('cat-count-run').textContent = categoryBase.filter(w => w.category === 'run').length;
      document.getElementById('cat-count-pos').textContent = categoryBase.filter(w => w.category === 'pos').length;
      document.getElementById('cat-count-tac').textContent = categoryBase.filter(w => w.category === 'tac').length;
      // 理論トグルの数字も同じ考えで、理論以外の絞り込みを反映した候補数
      const theoryCount = WORDS_DATA.filter(w =>
        matchesDictionaryFilters(w, { includeTheory: false }) && Boolean(w.theoryCompare)).length;
      document.getElementById('theory-count-label').textContent = t('filter.theoryCount', { count: theoryCount });
    }

    let toastTimer = null;
    function showToast(msg) {
      const toast = document.getElementById('toast');
      const toastMsg = document.getElementById('toast-message');
      toastMsg.textContent = msg;
      toast.classList.remove('opacity-0');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toast.classList.add('opacity-0');
      }, 2000);
    }

    /**
     * =========================================================================
     * 詳細「腹落ち」モーダル制御
     * =========================================================================
     */
    let lastFocusedElement = null;
    function rememberFocus() {
      if (document.activeElement && document.activeElement !== document.body) {
        lastFocusedElement = document.activeElement;
      }
    }
    function restoreFocus() {
      if (lastFocusedElement && document.contains(lastFocusedElement)) lastFocusedElement.focus();
      lastFocusedElement = null;
    }

    // TapScorebook のプレー名（TapScorebook の詳細の見出しと同じ文）
    const TAP_SCOREBOOK_PLAY_NAMES = {
          "sacrifice-bunt": t('play.sacrificeBunt'),
          "sacrifice-fly": t('play.sacrificeFly'),
          "double-play": t('play.doublePlay'),
          "stolen-base": t('play.stolenBase'),
          "wp-vs-pb": t('play.wpVsPb'),
          "runner-out-on-base": t('play.runnerOutOnBase'),
          "rundown-out": t('play.rundownOut'),
          "squeeze": t('play.squeeze'),
          "balk": t('play.balk'),
          "infield-fly": t('play.infieldFly'),
          "dropped-third-strike": t('play.droppedThirdStrike'),
          "force-tag-out": t('play.forceTagOut'),
          "batting-interference": t('play.battingInterference'),
          "runner-interference": t('play.runnerInterference'),
          "obstruction": t('play.obstruction')
    };

    function openDetailModal(wordId, options) {
      const word = WORDS_DATA.find(w => w.id === wordId);
      if (!word) return;
      const modalWasHidden = document.getElementById('detail-modal').classList.contains('hidden');
      if (modalWasHidden) rememberFocus();

      // カードを開く・関連語へ移るときは履歴を1つ積み、ブラウザの「戻る」で
      // 前の画面・前のカードに戻れるようにする。履歴の移動（戻る・進む）や
      // #<id> の直接表示で開くときは積まない（options.history === 'none'）
      if ((!options || options.history !== 'none')
        && (modalWasHidden || state.currentModalWordId !== wordId)) {
        pushDetailHistory(wordId);
      }

      state.currentModalWordId = wordId;
      hideShareNote();

      const layerInfo = getLayerBadgeInfo(word.layer);
      document.getElementById('modal-layer').textContent = layerInfo.short;
      document.getElementById('modal-category').textContent = categoryLabel(word.category);
      document.getElementById('modal-id-badge').textContent = `#${word.id.toUpperCase()}`;
      document.getElementById('modal-title').textContent = t('common.quotedTitle', { title: word.title });
      document.getElementById('modal-translation').textContent = word.translation;

      // 昔 vs 現代バッジ＆セクション制御
      const theoryBadge = document.getElementById('modal-theory-badge');
      const theorySection = document.getElementById('modal-theory-section');

      if (word.theoryCompare) {
        theoryBadge.classList.remove('hidden');
        theorySection.classList.remove('hidden');
        document.getElementById('modal-theory-trad').textContent = word.theoryCompare.traditional;
        document.getElementById('modal-theory-mod').textContent = word.theoryCompare.modern;
        document.getElementById('modal-theory-verdict').textContent = word.theoryCompare.verdict;

      } else {
        theoryBadge.classList.add('hidden');
        theorySection.classList.add('hidden');

      }

      document.getElementById('modal-symptoms').innerHTML = word.symptoms.map(s =>
        `<span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-dirt text-ink-sub">${s}</span>`
      ).join('');
      const noteEl = document.getElementById('modal-note');
      noteEl.textContent = word.note || '';
      noteEl.classList.toggle('hidden', !word.note);

      // 図がない語・描けない種類・図の処理が読めないときは、図の欄を丸ごと出さない
      const canDraw = typeof generateDiagramSVG === 'function'
        && Array.isArray(window.BD_DIAGRAM_TYPES)
        && window.BD_DIAGRAM_TYPES.includes(word.diagramType);
      document.getElementById('modal-diagram-section').classList.toggle('hidden', !canDraw);
      const diagramEl = document.getElementById('modal-diagram');
      diagramEl.innerHTML = canDraw ? generateDiagramSVG(word.diagramType) : '';
      // 守備位置の番号（1〜9）が出る図では、図の下（説明の上）に凡例を出す
      const legendEl = document.getElementById('modal-diagram-legend');
      const legendLabels = window.BD_DIAGRAM_LABELS
        && (window.BD_DIAGRAM_LABELS[UI_LANG] || window.BD_DIAGRAM_LABELS.ja);
      const legendText = (legendLabels && legendLabels['legend.positions']) || '';
      const hasPositionNumber = canDraw && [...diagramEl.querySelectorAll('text')]
        .some(el => /^[1-9]$/.test(el.textContent));
      legendEl.textContent = hasPositionNumber ? legendText : '';
      legendEl.classList.toggle('hidden', !hasPositionNumber || !legendText);
      document.getElementById('modal-diagram-caption').textContent = canDraw ? (word.diagramCaption || '') : '';

      document.getElementById('modal-why').innerHTML = word.why.map(line => `<p>${line}</p>`).join('');
      document.getElementById('modal-misconception').textContent = word.misconception;
      renderPositioning(word.id);
      const showSafety = word.category === 'pit' && word.layer !== 'L2';
      document.getElementById('modal-safety').classList.toggle('hidden', !showSafety);
      document.getElementById('modal-pitchcount-link').classList.toggle('hidden', !showSafety);
      // TapScorebook は日本語だけのアプリなので、日本語以外のページではリンクを出さない
      const tsbIds = (UI_LANG === 'ja' && word.links && Array.isArray(word.links.tapscorebook)) ? word.links.tapscorebook : [];
      const tsbEl = document.getElementById('modal-tapscorebook-links');
      tsbEl.innerHTML = tsbIds.length
        ? t('modal.tapScorebookPrefix') + tsbIds.map(id => `<a href="/TapScorebook/#${id}">${TAP_SCOREBOOK_PLAY_NAMES[id] || id}</a>`).join('')
        : '';
      tsbEl.classList.toggle('hidden', !tsbIds.length);
      const showFormNote = (word.category === 'bat' || word.category === 'pit') && word.layer === 'L3';
      document.getElementById('modal-formnote-link').classList.toggle('hidden', !showFormNote);
      document.getElementById('modal-cross-links').classList.toggle('hidden', !tsbIds.length && !showFormNote);
      const sourceEl = document.getElementById('modal-source');
      sourceEl.textContent = word.source || '';
      sourceEl.classList.toggle('hidden', !word.source);

      document.getElementById('modal-drill-name').textContent = word.drill.name;
      document.getElementById('modal-drill-steps').innerHTML = word.drill.steps.map(step => `<li>${step}</li>`).join('');
      document.getElementById('modal-drill-reps').textContent = word.drill.reps;
      document.getElementById('modal-drill-goal').textContent = word.drill.goal;

      updateModalActionButtons(wordId);

      const relatedContainer = document.getElementById('modal-related');
      relatedContainer.innerHTML = word.relatedIds.map(relId => {
        const relWord = WORDS_DATA.find(w => w.id === relId);
        if (!relWord) return '';
        return `
          <button onclick="openDetailModal('${relWord.id}')" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-dirt hover:bg-ground-light text-xs font-bold text-ink border border-dirt-dark transition">
            <span class="text-[10px] text-ground">${categoryLabel(relWord.category)}</span>
            <span>${t('common.quotedTitle', { title: relWord.title })}</span>
            <span class="text-ink-muted">→</span>
          </button>
        `;
      }).join('');

      const modal = document.getElementById('detail-modal');
      modal.classList.remove('hidden');
      modal.scrollTop = 0;
      document.body.style.overflow = 'hidden';
      document.getElementById('detail-close-btn').focus();
    }

    // 判断の表（data/positioning.js）のうち、この語を根拠にしている行を「条件ごとの立ち位置」として出す。
    // 表は日本語だけなので、ほかの言語・表が読めないときは欄を出さない（DUGOUTTOOLS.md §13）
    const PP_BASES = { B1: '一塁', B2: '二塁', B3: '三塁' };
    function positioningCondition(row) {
      const runners = row.runners.length ? 'ランナー ' + row.runners.map(b => PP_BASES[b] || b).join('・') : 'ランナーなし';
      const outs = row.outs.length === 3 ? '' : row.outs.join('・') + 'アウト';
      const late = row.late === null ? '' : (row.late ? '終盤で同点・1点差' : '序盤・点差あり');
      return [runners, outs, late].filter(Boolean).join('／');
    }
    function renderPositioning(wordId) {
      let section = document.getElementById('modal-positioning-section');
      const table = window.BD_POSITIONING;
      const rows = (UI_LANG === 'ja' && table && Array.isArray(table.rows))
        ? table.rows.filter(r => Array.isArray(r.terms) && r.terms.includes(wordId))
        : [];
      if (!rows.length) {
        if (section) section.classList.add('hidden');
        return;
      }
      if (!section) {
        const anchorSection = document.getElementById('modal-why').closest('section');
        section = document.createElement('section');
        section.id = 'modal-positioning-section';
        section.className = 'bd-pp';
        anchorSection.after(section);
      }
      section.classList.remove('hidden');
      section.textContent = '';
      const h = document.createElement('h3');
      h.textContent = '条件ごとの立ち位置（打つ前）';
      const lead = document.createElement('p');
      lead.className = 'bd-pp-lead';
      lead.textContent = 'この用語を根拠にした、立ち位置の判断の表です。バッターの強さやチームの決まりで変わるときは、チームの決まりを優先してください。二塁だけ・一三塁の条件は、まだ表にありません。';
      section.append(h, lead);
      for (const row of rows) {
        const d = document.createElement('details');
        const sum = document.createElement('summary');
        const cond = document.createElement('span');
        cond.className = 'bd-pp-cond';
        cond.textContent = positioningCondition(row);
        const name = document.createElement('b');
        name.textContent = row.name;
        sum.append(cond, name);
        const shape = document.createElement('p');
        shape.className = 'bd-pp-shape';
        shape.textContent = `内野：${table.shapes.inf[row.inf]}　外野：${table.shapes.of[row.of]}　#${row.id.toUpperCase()}`;
        d.append(sum, shape, ...row.why.map(line => { const p = document.createElement('p'); p.textContent = line; return p; }));
        section.append(d);
      }
    }

    function updateModalActionButtons(wordId) {
      const isPinned = state.pinnedIds.includes(wordId);
      const isChecked = state.checkedIds.includes(wordId);

      const pinBtn = document.getElementById('modal-pin-btn');
      if (isPinned) {
        pinBtn.className = 'flex-1 py-3 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition shadow-sm border bg-ground text-white border-ground';
        pinBtn.innerHTML = `<svg class="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M16 12V4h1V2H7v2h1v8l-2 2v2h5.2v6h1.6v-6H18v-2l-2-2z"/></svg> ${t('modal.pinSavedButton')}`;
      } else {
        pinBtn.className = 'flex-1 py-3 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition shadow-sm border bg-white text-ground border-ground hover:bg-ground-light';
        pinBtn.innerHTML = `<svg class="w-4 h-4 fill-none stroke-current" stroke-width="2" viewBox="0 0 24 24"><path d="M16 12V4h1V2H7v2h1v8l-2 2v2h5.2v6h1.6v-6H18v-2l-2-2z"/></svg> ${t('modal.pinSaveButton')}`;
      }

      const checkBtn = document.getElementById('modal-check-btn');
      if (isChecked) {
        checkBtn.className = 'py-3 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-1.5 transition border bg-ground-light text-ground border-ground/40';
        checkBtn.innerHTML = `<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"/></svg> ${t('modal.checkDoneButton')}`;
      } else {
        checkBtn.className = 'py-3 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-1.5 transition border bg-dirt text-ink-sub border-dirt-dark hover:text-ink';
        checkBtn.innerHTML = t('modal.checkButton');
      }
    }

    function togglePinFromModal() {
      if (state.currentModalWordId) togglePin(state.currentModalWordId);
    }

    function toggleCheckFromModal() {
      if (state.currentModalWordId) toggleCheck(state.currentModalWordId);
    }

    // 詳細だけを閉じる（URLと履歴は触らない）
    function hideDetailModal() {
      document.getElementById('detail-modal').classList.add('hidden');
      document.body.style.overflow = '';
      state.currentModalWordId = null;
      hideShareNote();
      restoreFocus();
    }

    function closeDetailModal(options) {
      // hashchange で知らない id になったときは、その # をそのまま残して閉じる
      if (options && options.keepHash) {
        hideDetailModal();
        return;
      }
      if (detailHistoryDepth > 0) {
        // 開くときに積んだ履歴の分だけ戻って閉じる。閉じたあとの「戻る」で
        // 詳細が開き直したり、開閉のたびに履歴がたまったりしない。
        // 画面が閉じるのは、戻り先で popstate を受けたとき
        detailClosePending = true;
        try {
          history.go(-detailHistoryDepth);
          // 戻れなかったとき（履歴が打ち切られている等）は、その場で閉じる予備
          setTimeout(function () {
            if (!detailClosePending) return;
            detailClosePending = false;
            detailHistoryDepth = 0;
            hideDetailModal();
            replaceDetailHistory(null, 0, location.pathname + location.search);
          }, 500);
          return;
        } catch (e) {
          detailClosePending = false;
        }
      }
      // #<id> で直接開いたカードなど、積んだ履歴がないときは # を消して閉じる。
      // このあとの「戻る」は前のページへ戻る
      hideDetailModal();
      detailHistoryDepth = 0;
      replaceDetailHistory(null, 0, location.pathname + location.search);
    }

    // 語を直接開くURL（/BaseballDecode/#bat-001）と、ブラウザの「戻る」。
    // カードを開く・関連語へ移るときは history.pushState で履歴を1つ積み、
    // 「戻る」で前の画面・前のカードへ、「進む」で開き直す。
    // 履歴の各項目には、開いた画面から何段積んだか（depth）を付けておき、
    // 閉じるボタン・Esc・背景タップでは積んだ分だけ戻って閉じる
    let detailHistoryDepth = 0;
    let detailClosePending = false;
    let detailTraversalHref = null;
    function detailHistoryState(wordId, depth) {
      return { bdDetail: true, id: wordId || null, depth: depth };
    }
    function replaceDetailHistory(wordId, depth, url) {
      try { history.replaceState(detailHistoryState(wordId, depth), '', url); } catch (e) {}
    }
    // ブラウザの履歴には上限（50件ほど）があり、積みすぎると閉じるときに
    // 戻り先が範囲外になる。40段まで積み、それ以上は今の項目を付けかえる
    const DETAIL_HISTORY_MAX_DEPTH = 40;
    function pushDetailHistory(wordId) {
      if (detailHistoryDepth >= DETAIL_HISTORY_MAX_DEPTH) {
        replaceDetailHistory(wordId, detailHistoryDepth, '#' + wordId);
        return;
      }
      try {
        history.pushState(detailHistoryState(wordId, detailHistoryDepth + 1), '', '#' + wordId);
        detailHistoryDepth += 1;
      } catch (e) {
        // 履歴を積めない環境では、今までどおり URL の # だけを付けかえる
        replaceDetailHistory(wordId, detailHistoryDepth, '#' + wordId);
      }
    }
    function wordIdFromHash() {
      try {
        const id = decodeURIComponent(location.hash.replace(/^#/, ''));
        return WORDS_DATA.some(w => w.id === id) ? id : null;
      } catch (e) { return null; }
    }
    function openDetailFromHash() {
      const id = wordIdFromHash();
      // 最初の画面（#<id> の直接表示を含む）は depth 0。
      // 直接表示で「戻る」を押すと、前のページへ戻る今までの挙動のまま
      detailHistoryDepth = 0;
      replaceDetailHistory(id, 0, location.pathname + location.search + location.hash);
      if (id && id !== state.currentModalWordId) openDetailModal(id, { history: 'none' });
    }
    // 履歴の移動（戻る・進む）と、手で # を付けかえたときに、URLに合わせて開閉する
    function syncDetailFromHistory(isTraversal, eventState) {
      const id = wordIdFromHash();
      if (detailClosePending) {
        // 閉じる操作で積んだ分だけ戻ったところ。直接表示の #<id> に戻った
        // ときは # を消し、このあとの「戻る」が前のページへ戻るようにする
        detailClosePending = false;
        detailHistoryDepth = 0;
        if (id) replaceDetailHistory(null, 0, location.pathname + location.search);
        hideDetailModal();
        return;
      }
      if (isTraversal) {
        detailHistoryDepth = (eventState && eventState.bdDetail)
          ? (eventState.depth || 0)
          : (id ? Math.max(detailHistoryDepth, 1) : 0);
      } else {
        // 手で # を付けかえると履歴が1つ増えるので、段数を付けておく
        detailHistoryDepth = id
          ? Math.min(detailHistoryDepth + 1, DETAIL_HISTORY_MAX_DEPTH) : 0;
        replaceDetailHistory(id, detailHistoryDepth,
          location.pathname + location.search + location.hash);
      }
      if (id) {
        if (id !== state.currentModalWordId
          || document.getElementById('detail-modal').classList.contains('hidden')) {
          openDetailModal(id, { history: 'none' });
        }
      } else if (state.currentModalWordId) {
        // # が消えた・知らない id になったら詳細を閉じて一覧を出す
        hideDetailModal();
      }
    }
    window.addEventListener('popstate', function (event) {
      detailTraversalHref = location.href;
      syncDetailFromHistory(true, event.state);
    });
    window.addEventListener('hashchange', function () {
      // 履歴の移動では popstate のあとに hashchange も来るので、二重に処理しない
      if (detailTraversalHref === location.href) {
        detailTraversalHref = null;
        return;
      }
      detailTraversalHref = null;
      syncDetailFromHistory(false, null);
    });

    // CoachSyncへドリルを渡す（#のうしろに載せるのでサーバーへ送られない。§6）
    // 渡すのは用語id・ドリル名・カテゴリ・goal・向いている組・肩ひじの負担だけ。保存内容は入れない
    function coachSyncFit(word) {
      const groups = { pitcher: 'battery', catcher: 'battery',
        first: 'infield', second: 'infield', third: 'infield', short: 'infield',
        left: 'outfield', center: 'outfield', right: 'outfield' };
      const fits = new Set();
      for (const role of (Array.isArray(word.roles) ? word.roles : [])) {
        // batter など、組に当てはまらない役割が混ざるものは全員向け
        if (!groups[role]) return 'all';
        fits.add(groups[role]);
      }
      return fits.size === 1 ? [...fits][0] : 'all';
    }
    function coachSyncArm(word) {
      const roles = Array.isArray(word.roles) ? word.roles : [];
      if (roles.includes('pitcher') || roles.includes('catcher')) return 2;
      const text = [word.drill.name].concat(Array.isArray(word.drill.steps) ? word.drill.steps : []).join('\n');
      return /送球|スロー|投げ|牽制/.test(text) ? 2 : 1;
    }
    // CoachSync が受け取るドリル名は60字まで。日本語は前と同じく60字で切る。
    // ほかの言語は語の途中で切らず、60字に入る最後の空白の前で切って「…」を付ける
    function coachSyncName(name) {
      if (UI_LANG === 'ja' || name.length <= 60) return name.slice(0, 60);
      const cut = name.slice(0, 59);
      const sp = cut.lastIndexOf(' ');
      return (sp > 30 ? cut.slice(0, sp) : cut).replace(/[\s,:;]+$/, '') + '…';
    }
    function coachSyncItem(word) {
      // 向く組と肩ひじの負担は、言語によらず日本語の語のデータ（役割とドリルの文）から決める。
      // ほかの言語のページでも同じ語なら同じ値になる（ドリル名・カテゴリ・goal はその言語の文）
      const base = UI_LANG === 'ja' ? word : (RAW_WORDS.find(w => w.id === word.id && w.drill) || word);
      return {
        id: word.id,
        name: coachSyncName(String(word.drill.name || '')),
        cat: UI_LANG === 'ja' ? (CATEGORY_NAMES[word.category] || String(word.category || '')) : (CATEGORY_LABELS[word.category] || ''),
        goal: String(word.drill.goal || '').slice(0, 300),
        fit: coachSyncFit(base),
        arm: coachSyncArm(base)
      };
    }
    function openCoachSyncWithDrills(words) {
      if (!UI_LANG_ENTRY.coachSync) return;
      const data = { v: 1, items: words.slice(0, 6).map(coachSyncItem) };
      location.href = UI_LANG_ENTRY.coachSync + '#bd=' + encodeURIComponent(JSON.stringify(data));
    }
    function sendDrillToCoachSync() {
      const word = WORDS_DATA.find(w => w.id === state.currentModalWordId);
      if (!word || !word.drill) return;
      openCoachSyncWithDrills([word]);
    }
    function sendPinnedToCoachSync() {
      // 表示の順（見返すタブで並んでいる順）に、ドリルのあるカードを最大6件
      const words = (state.activeTab === 'pinned' ? getFilteredWords() : WORDS_DATA.filter(w => state.pinnedIds.includes(w.id)))
        .filter(w => w.drill && w.drill.name);
      if (!words.length) {
        showToast(t('toast.coachSyncEmpty'));
        return;
      }
      if (words.length > 6) {
        showToast(t('toast.coachSyncFirst6'));
        setTimeout(() => openCoachSyncWithDrills(words), 900);
        return;
      }
      openCoachSyncWithDrills(words);
    }

    // このカードを送る（§7：利用者の保存内容は入れない）。
    // コピーを先に始めてから、待たずに共有する（AI相談と同じ順）
    function hideShareNote() {
      const note = document.getElementById('modal-share-note');
      if (note) note.classList.add('hidden');
      const urlBox = document.getElementById('modal-share-url');
      if (urlBox) urlBox.classList.add('hidden');
    }
    function showShareNote(message, url) {
      const note = document.getElementById('modal-share-note');
      const msg = document.getElementById('modal-share-msg');
      const urlBox = document.getElementById('modal-share-url');
      msg.textContent = message;
      if (url) {
        urlBox.value = url;
        urlBox.classList.remove('hidden');
      } else {
        urlBox.classList.add('hidden');
      }
      note.classList.remove('hidden');
      if (url) {
        // 長押しでコピーできるよう、URL を選んだままにする
        try { urlBox.focus(); urlBox.select(); } catch (e) {}
      }
    }
    // shared/share.v1.js が読み込めないときの予備（今までのコピー処理）。
    // 呼ばれたその場で書きこみを始める（共有より先になるように）
    function copyPlain(text) {
      try {
        if (navigator.clipboard && window.isSecureContext) {
          return navigator.clipboard.writeText(text).then(() => true, () => copyWithTextarea(text));
        }
      } catch (e) {}
      return Promise.resolve(copyWithTextarea(text));
    }
    function copyWithTextarea(text) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      return ok;
    }
    async function shareCurrentCard() {
      const word = WORDS_DATA.find(w => w.id === state.currentModalWordId);
      if (!word) return;
      const url = 'https://yatti3g-byte.github.io/BaseballDecode/' + (UI_LANG_ENTRY.segment || '') + '#' + word.id;
      const headline = t('share.headline', { title: word.title });
      const text = headline + '\n' + url;
      hideShareNote();
      const copiedPromise = (window.DTShare && typeof window.DTShare.copy === 'function')
        ? window.DTShare.copy(text)
        : copyPlain(text);
      let sharePromise;
      if (window.DTShare && typeof window.DTShare.share === 'function') {
        // 共有の画面で URL が2回入らないよう、text には URL を入れない
        sharePromise = window.DTShare.share({ title: 'BaseballDecode', text: headline, url });
      } else if (navigator.share) {
        // shared/share.v1.js が読み込めないときの予備（今までの共有処理）
        try {
          sharePromise = navigator.share({ title: 'BaseballDecode', text: headline, url })
            .then(() => 'shared', (e) => (e && e.name === 'AbortError' ? 'cancelled' : 'failed'));
        } catch (e) {
          sharePromise = Promise.resolve(e && e.name === 'AbortError' ? 'cancelled' : 'failed');
        }
      } else {
        sharePromise = Promise.resolve('unsupported');
      }
      const result = await sharePromise;
      if (result === 'shared' || result === 'cancelled') return;
      // 共有がない端末・送れなかったときは、コピーの結果で知らせる
      const copied = await copiedPromise;
      if (copied) {
        showShareNote(t('share.copied'));
      } else {
        showShareNote(t('share.copyFailed'), url);
      }
    }

    function closeDetailModalOnBackdrop(event) {
      if (event.target === event.currentTarget) closeDetailModal();
    }

    /**
     * =========================================================================
     * 400語ロードマップ進捗モーダル
     * =========================================================================
     */
    function openProgressModal() {
      const categories = [
        { name: categoryLabel('bat'), key: 'bat', target: 100 },
        { name: categoryLabel('pit'), key: 'pit', target: 100 },
        { name: categoryLabel('fld'), key: 'fld', target: 80 },
        { name: categoryLabel('run'), key: 'run', target: 60 },
        { name: t('progress.posTac'), keys: ['pos', 'tac'], target: 60 }
      ];
      const container = document.getElementById('progress-bars-container');
      container.innerHTML = categories.map(cat => {
        const count = cat.keys
          ? WORDS_DATA.filter(w => cat.keys.includes(w.category)).length
          : WORDS_DATA.filter(w => w.category === cat.key).length;
        const pct = Math.min(100, Math.round((count / cat.target) * 100));
        return `
          <div>
            <div class="flex justify-between text-xs font-bold mb-1">
              <span class="text-ink">${cat.name}</span>
              <span class="text-ground tabular-nums">${t('progress.count', { count: count, target: cat.target })}</span>
            </div>
            <div class="w-full h-2.5 bg-dirt rounded-full overflow-hidden">
              <div class="h-full bg-ground rounded-full" style="width: ${Math.max(5, pct)}%"></div>
            </div>
          </div>
        `;
      }).join('');

      rememberFocus();
      document.getElementById('progress-modal').classList.remove('hidden');
      document.getElementById('progress-close-btn').focus();
    }

    function closeProgressModal() {
      document.getElementById('progress-modal').classList.add('hidden');
      restoreFocus();
    }

    // 戻る・外側・Esc で「収録の予定」を閉じる（カードの詳細は、カードごとのアドレスがあるので上の履歴の処理を使う）
    if (window.DTPopup) DTPopup.watch(document.getElementById('progress-modal'), { close: closeProgressModal });

    // Esc でモーダルを閉じる
    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape') return;
      if (!document.getElementById('progress-modal').classList.contains('hidden')) {
        closeProgressModal();
      } else if (!document.getElementById('detail-modal').classList.contains('hidden')) {
        closeDetailModal();
      }
    });

    // 日付が変わった後にタブへ戻ったときも、当日分の確認状態へ切り替える。
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && syncTodayChecks()) {
        saveToStorage();
        renderCards();
        if (state.currentModalWordId) updateModalActionButtons(state.currentModalWordId);
      }
    });

    // アプリ起動
    window.addEventListener('DOMContentLoaded', initApp);
