// BaseballDecode の用語データ・図を別ファイルに分けたあとも、main（分ける前）と
// 中身が変わっていないことの確認。
// - a. WORDS_DATA が main と完全に同じ（JSON の SHA-256 と id の順番）
// - b. すべての diagramType について generateDiagramSVG の出力が main と完全に同じ
// - c. 54語すべての詳細の画面の文字（innerText）が main と同じ
// - d. data/ のファイル・図のファイルを読めなくしたときの知らせと本文の表示
// CI では main の内容が手に入らないため、main（ec0fc0f）で測った期待値を固定している。
// 語や図を意図して変えるときは、この期待値も作り直すこと。
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const LOAD_ERROR = "用語のデータを読みこめませんでした。通信のよい所でページを読み直してください。";
const hash = (s) => crypto.createHash("sha256").update(s).digest("hex");

const EXPECTED = {
  "wordsHash": "b179c240a6d2b0497241042adc51821ce18ab9a1e8e42e288c5f64cd6ea3d5e2",
  "ids": [
    "bat-001",
    "bat-002",
    "bat-003",
    "bat-004",
    "bat-005",
    "bat-006",
    "bat-007",
    "bat-008",
    "pit-001",
    "pit-002",
    "pit-003",
    "pit-004",
    "pit-005",
    "pit-006",
    "pit-007",
    "pit-008",
    "pit-009",
    "pit-010",
    "fld-001",
    "fld-002",
    "fld-003",
    "fld-004",
    "fld-005",
    "fld-006",
    "fld-007",
    "fld-008",
    "fld-009",
    "fld-010",
    "run-001",
    "run-002",
    "run-003",
    "run-004",
    "run-005",
    "run-006",
    "run-007",
    "run-008",
    "pos-001",
    "pos-002",
    "pos-003",
    "pos-004",
    "pos-005",
    "pos-006",
    "pos-007",
    "tac-001",
    "tac-002",
    "tac-003",
    "tac-004",
    "tac-005",
    "tac-006",
    "tac-007",
    "tac-008",
    "tac-009",
    "tac-010",
    "tac-011"
  ],
  "diagramHashes": {
    "bat-open": "ace612f1aa5283ec12a91be9bf247fa0e6006112e5a8543c341530049e629fd3",
    "bat-lunge": "1c1585e07891baed69675a3a2b687f7b73e7cb4d18a28465d629e436111507a4",
    "bat-arms": "fd5b605bb469129cef4761b0f262412cfbbaf127a1ef0084d677b5cd3ef4d7b5",
    "bat-top": "b44a02d193a696ae43e81cd340b372d45b07da8898024595359ae4061a00577f",
    "bat-plane": "744deb2d371b3cd57fff5d0e41ca115ebfe615263caaf6b5648bdcb4b2aaee00",
    "bat-weightshift": "72185410c08dd82816cb37354c5678b3dd76fc04dab70a2df73a582bdc324e87",
    "bat-spray": "85a1af4387dae242a456b19d503dcab8e645bd8754a6c8312b8e8bd26ef0072a",
    "bat-barrel": "ad70f5d3a4b0ee3f7a47d13d43e52f1edafbdf24a23c67d21fcb3d28b71866b3",
    "pit-elbow": "5cf9872b5f93fe3c46e072a9587a303ba7d430bd2802e421afd4afb094ce0463",
    "pit-open": "62d830b95bec1439b299ab6db3e42d1e6f9989a5feb11cfd43be7aad20147cff",
    "pit-weight": "3e2860037dec57643d35b1a5553867315e98ad474ae9df8714505594bb53330e",
    "pit-armwhip": "ad6434bd8c4c35c2da8799e9a8c5c5c938c5b20caf383169f79869243b6214c0",
    "pit-hipfirst": "e32d6a15cef6ce801e677447efdaa1bb1da5acbc7a29af734d2fe3f7c558f4c5",
    "pit-quick": "cbb3725d68656b33e844b7b3af5876e0c7876728186c6d6ba62fa062840c6c79",
    "pit-balk": "13f9ed4eef9811d50a96efd064cb29fb27765e5680c305480b0d3a201a479977",
    "pit-shortarm": "f7c329ffe70e5bc1960cfac5c8969b46a4cc7049a476557e6ab8bfb8c4c72732",
    "pit-sweeper": "9d98d9573f201ac1772ccf74d9f79196c44efada5a2cf90105383a13b936a7bb",
    "pit-rotation-terms": "0e004ca6220fc837afe8ce4ff60b8f39620054c0d1253c80d11c639360a6927d",
    "fld-hiphinge": "9c081d75f95517aa2258f6764dc2f08f801debcdd7ebc1b9d64ee7b0eb7a4865",
    "fld-glove": "287d43080d9ab929c17563cd9709d4d488023ef9a913bab241cc9171c08e7054",
    "fld-footwork": "73dc8e881de4fad21aa59d5f401a68f1122fa53c1bae5526356eb5e33a964dba",
    "fld-backhand": "0b08cc45f13d484329f9db713c0ab9d0a27b022b93439c30edefb25ce177f39c",
    "fld-hop": "1890d5994c103bea56c93d12aab7ecc245a0198c5980d8c89905c0c3a220337a",
    "fld-cutoff": "edda29a467e5c91fdd37eb0b40a7ed0e4ebb2d3034b18f7ce524ed2093c60c40",
    "fld-catcher-block": "b63f6e3251e3e11400b5a3e25b236ddc0a6d409ba53001074f38a39cc1bbbb24",
    "fld-infield-link": "587f8ee62098ee3c58a29cac6c289b6260bb3e4816f73284cb272ed4e2bea830",
    "fld-wholebody": "1ab9e0bbef5cbbdca9775bcebcc5068ab1df02a8a8bbdc4b5421e61e9323dbfa",
    "fld-framing": "e842d23326b62544147ddf65a4aedb803d470955951a46942fe721d6a722a74d",
    "run-firststep": "071aa35ca0b59b4df7ee4bd8d740a6c63c664427ed9f749ed1ca4a1bee59d7db",
    "run-turn": "0e2a38e7ea3bb0c45c62fdab10a9a9dd72c88c0da2a8299f70bd0abac6d87799",
    "run-pickoff": "860aa63fca3ec97727050f03773f0cada52cbdbcff146921fd9ddb8ac1560396",
    "run-read": "29a48ac5eadb1567de2cc78d34ddf25c8c1e1dba526786b7d47d963f87f47d27",
    "run-coach": "0d78218688c29ee938c1c2f70b3561567c31dcd90f119e7b0fc5327e59936339",
    "run-1bcoach": "a02bf33b76f109bfd0727961c5f254b2ed516f598fd23040cba4fc1a74c66e82",
    "run-rundown": "9afcbee7b12cf35ce849796692e406d83c858abc06d1f499c3c9f25f1c02a094",
    "pos-base": "8db495d3534b79774d1549f16acacd16a0095dbc90adac873c5000c36d1971e9",
    "pos-halfway": "d9d29473fe750811669239036ae74abe9678ff118f43faeb58fe2db28e5eeb33",
    "pos-dp": "3438ae1d9ee3e726b0d584172d6d263f969765bd483d8ab58fe98d122eef25f9",
    "pos-outfield": "0bc38a4de739948f5809db6de8afdcecdcb8ae8224d889bf8b93a14fc5b8e2b0",
    "pos-catcher-forward": "10ffb7ad24eb9540ec79ccbae871df6cb6200e479c4db9f8d53ade86d1ee76b7",
    "pos-nohold": "477ed94377a1daa467fafcb4a87b63ee80a8baa373230232eaf6abe95d75c4a5",
    "pos-backup-matrix": "f22ae20c2a4e08018c18e7a26953097c7993e36fb00e755bf5c0a54d8bbbdb93",
    "tac-bunt": "675e449c23b80af8389ff774a16b97ee139057a2a15c14af22f6aaaccc2022ae",
    "tac-1st3rd": "2e0d0399449d37da298d31aab65d968ddd57fac2231b4170a09de3716136326f",
    "tac-hitandrun": "f759aa08c03ffec85d2e6cbc1855226cc1b8fce6cb82fe8423960882aa78a07e",
    "tac-count": "13e8c37bde89c235294d90edb4f43bd0c6d18139cbb71f061fce52d208552d3a",
    "tac-pickoff-play": "21f68bf90221602cbd0da2345bb43ff5d1ec1503b54c501893721e73ca8e7473",
    "tac-3bcoach": "fbf78ce4bd123eab527fcee687f32524d8c01279f1df5e89575d764ce886e008",
    "tac-relay": "0037406675729aefb1271d964c412977ee2b39b59486391ff921dc1c1c9a6efc",
    "tac-1st3rd-rundown": "95fa67d23b68f4b975b966c155a0101ff4226df170fb8f12869a28c8de7960a6",
    "tac-tunneling": "7379ef75c3e67c7ec9e48e26637d4681a8d4e5e4c7376b515217a95d0491910d"
  },
  "detailHashes": {
    "bat-001": "b1e6e0399f00b2da0a55467208bf0db62c3ef4d8e9ab5996ebdc612b6927ac32",
    "bat-002": "aba071fc68d589a8665f2ab7e09ae9a2d35acb77a1b7a419a0ada8e0f028de5a",
    "bat-003": "4090a90504a3d55a24c5098525de44d02464decd65fbb7f2de391dd4c6b62abd",
    "bat-004": "6ff6c4f27ed2483ae3783ef145066c503ac8dacab4061ba82474a29f5d8d05d1",
    "bat-005": "65563c448d47f0e29ef961aaf06ac00f2af0c81af78ca724eba3c3d32319d677",
    "bat-006": "3069193d72798f8a7fb5572662ed0303651251b261a4f7a6b717daee61ef6840",
    "bat-007": "05ea64acae97da3882eda305b82679b6858e42728b871f01ca970b64a50c2acb",
    "bat-008": "eb339519ca8df74a3de8e0d0c3f97c64034bdf2d2d18f611f643d7274634cf36",
    "pit-001": "c1ca32a0ba04a1b3f2ec97818a149b91a271f97b7eeefc84f6fa7cef004e7687",
    "pit-002": "f569c570517051239f0e5dcf13d4eb79a3e9039b6ad7d123ee91f98f9188f965",
    "pit-003": "f217cbd630374934349eaf394b5b012a5d436da0fa64becf0a77af280cfdbc6e",
    "pit-004": "c6f84ad0987305c6b758e4350deee12915bf01ceecf3717e86ea21a420f62a2a",
    "pit-005": "706dd25b16612cb67ea377a4d1543691ea2fdbc09552de610835bab01e52aec7",
    "pit-006": "ae3894cc8156421be2b53b6cbc334474c80fd034bf4619e491531c8c51e17374",
    "pit-007": "fe75a0179e85aa6482c83f99ea8fde039c3fbefe72f6464d2e009c5446c6fc99",
    "pit-008": "2dac9707f7a33b1e574581ed6d33f0f6648e0ed0748108ec89c1e85ea0e14b34",
    "pit-009": "063b1f538e98042890e90e24ff6320b4ccf7464499866a19d59fadab974df369",
    "pit-010": "1da858797d8be60630c83e1a9ab20bca16cc863ac2d5ffe46075ff3cc4baf580",
    "fld-001": "fb494af7f8ce1fa098a5dabd5a4973e32c8f5fcc92d838e8078d7979f4c5dda9",
    "fld-002": "c24d8eeed83047cceb67fb85532a2336acdc92ef44ca51d9a08a3a8506a8e84f",
    "fld-003": "8b53f177a3c6e6646c61811f4f6fc22d675447865b1aac1b9cee4d5ffa9ecfa4",
    "fld-004": "dbb527c6e1eca2c64938bb381efe8d958963ecbb8b67401b3576480bc50fc68d",
    "fld-005": "2ab9fa8f3fe2b6f5a98abbcf6dfb68edeb309173c71ad53825197c90748107a3",
    "fld-006": "46dbbf145aff615c81b08fad0087d36e5ae8113734d97504ebbf220d84f47aba",
    "fld-007": "6f3a91069457bfe85e63e7582ec1b86681a2b9c2160f2f5ddd1aef6cff7f8bbc",
    "fld-008": "d835348d9e002e3bea648f059c0c2a9818c238cd2117403601ad931c2c891638",
    "fld-009": "266bb7aff2d71cd37229082bb79155e324be86722cf9d6dbaf7c4c2673491b4d",
    "fld-010": "0f3b49617e956b11217b9ab6d2c57bde6846e7c6d681a1b4f5b8c854ca1a6819",
    "run-001": "63c01aef5bc05ce101046638056dbf8483f10612b98cb63d53463b089451b6a3",
    "run-002": "f09892158cffe4bfa492bdf628feb5e95549fc48b9aa1e0238cd2932259622e3",
    "run-003": "0f94510225208afd280c50945d829d0f024b784bbd9116a80d1f706747ca8781",
    "run-004": "66e5959ddde8a353a429af11fe66d99cbfa6f72b78a879885eb1188b708a4445",
    "run-005": "e9f256c51653fb09b78fcba63bd6db01a899c5aab1e2b626cad65330cc72a158",
    "run-006": "922bc51f4c71537d29f6076cd1f5e2d2d84a13247c0a4ae4bef4ea98c754f058",
    "run-007": "1efc31ae6a0b67a7d3e48776f4c4b620dcb255b79bf0c78634251d230e332101",
    "run-008": "ac017990ac53dc8a2365310960b8d249c14d98578c43977cac6e8a44d30f924b",
    "pos-001": "c0ab789910e2b0dc32b6328716d262d3673e24eaf37b9c2301bcfa0a26194d6c",
    "pos-002": "f7cd36a2ece9012d041e59a988dc7a5e775206f5442a9702bec3ff6687d8e68f",
    "pos-003": "6239afd306584ca9b144a9844928b003a20914e770d2195b7ff93e4273dc4737",
    "pos-004": "2e7e3c491cc5351595f77ea7cc5cf268ff339c8a91bee4e38878b069181e5287",
    "pos-005": "fed7bdb5fc730348ce85e5c453ce5eea9b6cc38c3f72fc4a0d1ff5842d4e1e85",
    "pos-006": "60a8ff825ab50183cd996a34b638db819811e520916b50a88365274c28e3ffe3",
    "pos-007": "d68a67bb56b818a165577d2237c84469d0e8af9b18fb5686c003c2c7e6d777c2",
    "tac-001": "96b7f7dc79ec168f7d60a1b4bda72e68d9f4e85b0713fb9bee0e2913136ff409",
    "tac-002": "d681fb3a04d46bf3003db707e07336fb3f31753e581f8caca62098a97283f43c",
    "tac-003": "a17a1c50a3720b65be26095f20991a4bb2405fb6a244dbea22e8d278c50b44cf",
    "tac-004": "a86d9162602a68beed64c712876bc4f25904c72f7953853bafd05cc9084d4fad",
    "tac-005": "6d4c8576d0a813e2caaf725dcb469eb8d47d5504221237e5aa70c633e531653f",
    "tac-006": "9917d58c78a09b37c06534c4164853712d256f6e9726d6ca137d40fbd41647b7",
    "tac-007": "f90be97036682217513fb9b4d4b40109ca36f4db79eb42e28e8b837a89cd6f32",
    "tac-008": "642ca407258953049efac83773a7cc133530e47bee78cc75ce9f1a0ed45f785a",
    "tac-009": "6004ebe90201d5cb1d772bd884fb392412143f6226672cf3be8edb3bbf70e33a",
    "tac-010": "10a39a6382d82b6acfe70ac6c6a1c99bf5d17136b08b45ba28fbfaff8550cfe4",
    "tac-011": "fa6c3f81cfc27b99a29f154ab802efaf75e754adf5f3f36ad33edc222071b7ed"
  }
};

async function openPage(browser, origin, options = {}) {
  const context = await browser.newContext({
    viewport: { width: 375, height: 812 },
    reducedMotion: "reduce",
    timezoneId: "Asia/Tokyo",
    colorScheme: options.colorScheme || "light"
  });
  const errors = [];
  context.on("page", (page) => page.on("pageerror", (e) => errors.push(e.message)));
  await context.route("**/*", async (route) => {
    const url = route.request().url();
    if (options.block && url.endsWith(options.block)) return route.abort();
    if (url.startsWith(origin) || url.startsWith("data:") || url.startsWith("blob:")) {
      return route.continue();
    }
    return route.abort();
  });
  const page = await context.newPage();
  return { context, page, errors };
}

test("BaseballDecode split files keep the same words, diagrams and detail text as main", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    const { context, page, errors } = await openPage(browser, origin);
    try {
      await page.goto(origin + "/BaseballDecode/");
      await page.waitForTimeout(300);
      const data = await page.evaluate(() => {
        const types = [...new Set(WORDS_DATA.map((w) => w.diagramType).filter(Boolean))];
        const diagrams = {};
        for (const t of types) diagrams[t] = generateDiagramSVG(t);
        const details = {};
        for (const w of WORDS_DATA) {
          openDetailModal(w.id);
          details[w.id] = document.getElementById("detail-modal").innerText;
        }
        closeDetailModal();
        return {
          wordsJson: JSON.stringify(WORDS_DATA),
          ids: WORDS_DATA.map((w) => w.id),
          diagrams, details
        };
      });
      // a. WORDS_DATA が main と完全に同じ（順番も）
      assert.deepEqual(data.ids, EXPECTED.ids, "語の並びが main と違います");
      assert.equal(hash(data.wordsJson), EXPECTED.wordsHash,
        "WORDS_DATA の中身が main と違います");
      // b. すべての diagramType の出力が main と完全に同じ
      assert.deepEqual(Object.keys(data.diagrams).sort(),
        Object.keys(EXPECTED.diagramHashes).sort(), "図の種類が main と違います");
      for (const [type, svg] of Object.entries(data.diagrams)) {
        assert.equal(hash(svg), EXPECTED.diagramHashes[type],
          "図 " + type + " の出力が main と違います");
      }
      // c. 54語すべての詳細の文字が main と同じ
      assert.deepEqual(Object.keys(data.details).sort(),
        Object.keys(EXPECTED.detailHashes).sort(), "詳細を開ける語が main と違います");
      for (const [id, text] of Object.entries(data.details)) {
        assert.equal(hash(text), EXPECTED.detailHashes[id],
          id + " の詳細の文字が main と違います");
      }
      assert.deepEqual(errors, []);
    } finally {
      await context.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
});

test("BaseballDecode shows a notice when a data file cannot be loaded", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    // d-1. data/ のファイルを1つ読めなくすると、知らせを出し空の一覧を出さない
    const { context, page, errors } = await openPage(browser, origin, {
      block: "/BaseballDecode/data/terms-pit.js"
    });
    try {
      await page.goto(origin + "/BaseballDecode/");
      await page.waitForTimeout(300);
      const notice = page.locator("#bd-load-error");
      assert.ok(await notice.isVisible(), "読みこめないときの知らせが見えていません");
      assert.ok((await notice.innerText()).includes(LOAD_ERROR),
        "知らせの文が違います");
      assert.equal(await page.locator("#cards-container article").count(), 0,
        "データが欠けているのに一覧が出ています");
      assert.deepEqual(errors, [], "データが読めないときにエラーで止まっています");
    } finally {
      await context.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
});

test("BaseballDecode shows the text without diagrams when diagrams.js cannot be loaded", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    // d-2. 図のファイルを読めなくすると、図の欄を出さず本文は出す
    const { context, page, errors } = await openPage(browser, origin, {
      block: "/BaseballDecode/diagrams.js"
    });
    try {
      await page.goto(origin + "/BaseballDecode/#bat-001");
      await page.waitForTimeout(300);
      assert.ok(await page.locator("#detail-modal").isVisible(),
        "図が読めないときに詳細が開きません");
      assert.equal(await page.locator("#modal-title").innerText(), "「体がひらく」");
      assert.ok((await page.locator("#modal-translation").innerText()).length > 0,
        "図が読めないときに本文が出ていません");
      assert.ok(!(await page.locator("#modal-diagram-section").isVisible()),
        "図が読めないのに図の欄が出ています");
      assert.ok(!(await page.locator("#bd-load-error").isVisible()),
        "図だけが読めないときに読みこみ失敗の知らせが出ています");
      assert.deepEqual(errors, [], "図が読めないときにエラーで止まっています");
    } finally {
      await context.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
});
