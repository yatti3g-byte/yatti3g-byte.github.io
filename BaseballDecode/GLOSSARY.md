# BaseballDecode 対訳用語集（日本語・英語・スペイン語）

訳すときは、この表の言い方にそろえます。表にない言葉を新しく決めたら、同じPRでこの表に足します。
英語は data/en/terms.js で使っている言い方です。スペイン語は下書きで、ネイティブの確認はまだです（「要確認」の行は特に）。
スペイン語版は日本語版の全語（127語）そろいましたが、ネイティブの確認はまだです。

## スペイン語版の決まり

- 対象：中南米（`es-419`）。メキシコ・カリブ・ベネズエラなどの少年野球で広く通じる言い方を基本にする。国で言い方が分かれる言葉は、本文の最初に1回だけ（ ）で別の言い方を添える（例：campocorto (torpedero)）。
- 呼びかけは `tú`（FormNote のスペイン語版と同じ）。命令形も tú の形（Empuja la cadera hacia atrás.）。
- 男女どちらにも読める書き方にする。人を指すときは役割の名前（el lanzador など）を使ってよいが、「彼／彼女」（él / ella）で受けず、文を言いかえる。英語版の they/their と同じ考え方。
- 野球の英語がそのまま使われている言葉（slider、balk、bullpen など）は、英語のまま書き、最初に1回だけ短い説明を添える。
- 題名は「スペイン語の題名 (ローマ字)」。ローマ字は英語版と同じ決まり（：や（ ）の前の名前だけ、長音は重ねない、「を」は o）。
- 引用符は “ ” を使う（まっすぐな " と ' は使わない）。疑問文・感嘆文は ¿ ? ¡ ! を使う。
- 数字・単位は日本語版と同じ（km/h、m、秒）。小数点は日本語版・英語版と同じ「.」にする。
- 規則の出典は、公認野球規則と Official Baseball Rules (OBR) で番号・内容が同じと確かめられたときだけ「Reglas Oficiales del Béisbol (OBR) 5.08(a)、確認日 2026-12-XX」の形にする。確かめられないときは日本の公認野球規則の形で書く。確認日は例の「2026-12-XX」ではなく、実際に確認した日を入れる。
- 安全の文（痛み・違和感があれば投げない、年齢に合わない重さを使わない、指導者や医師に相談する、など）は省かない。日本の少年野球・大会に固有の決まりは、日本のものだと分かる書き方にする（例：En el béisbol juvenil de Japón, …）。

## 守備位置・人

| 日本語 | English | Español | メモ |
|---|---|---|---|
| 投手 | pitcher | lanzador (pícher) | |
| 捕手 | catcher | receptor (cácher) | |
| 一塁手 | first baseman | primera base | inicialista とも |
| 二塁手 | second baseman | segunda base | camarero とも（要確認） |
| 三塁手 | third baseman | tercera base | antesalista とも |
| 遊撃手 | shortstop | campocorto (torpedero) | |
| 左翼手・中堅手・右翼手 | left / center / right fielder | jardinero izquierdo / central / derecho | |
| 外野手・内野手 | outfielder / infielder | jardinero / jugador de cuadro (infielder) | |
| 打者 | hitter / batter | bateador | |
| 走者 | runner | corredor | |
| 打者走者 | batter-runner | bateador-corredor | |
| 一塁・三塁コーチャー | first-base / third-base coach | coach de primera / coach de tercera | |
| 指導者 | coach | entrenador | 人を指すとき。コーチャーは coach |
| ベンチ | bench / dugout | banca / dugout | |
| ブルペン | bullpen | bullpen | |

## 守備・連携

| 日本語 | English | Español | メモ |
|---|---|---|---|
| カットマン（中継に入る人） | cutoff player | cortador | 「中継に入る」= cortar el tiro |
| 中継（外野からの送球をつなぐ） | relay | relevo | 要確認（救援投手とも読める。tiro de relevo の形が安全） |
| ベースカバー | cover (the base) | cubrir la base | |
| バックアップ | back up | respaldar (dar respaldo) | |
| 前進守備 | infield in | cuadro adentro | 要確認 |
| 中間守備 | halfway | a media distancia | 要確認 |
| 定位置 | normal depth | posición normal | |
| ゲッツーシフト | double-play depth | profundidad de doble play | |
| 併殺 | double play | doble play (doble matanza) | |
| フォースアウト | force out | out forzado | |
| タッチアウト | tag out | out por toque (tocar al corredor) | |
| 挟殺（ランダウン） | rundown | corredor atrapado entre bases (correcorre) | correcorre は国で差あり。要確認 |
| 牽制 | pickoff (throw) | tiro de pickoff (tiro a la base) | 要確認 |
| ボーク | balk | balk | |
| ゴロ | grounder | rodado (roletazo) | |
| フライ | fly ball | elevado (fly) | |
| ライナー | line drive | línea (lineazo) | |
| 内野フライ | infield fly | elevado al cuadro | |
| 右中間・左中間 | gap | callejón | |
| 長打 | extra-base hit | extrabase | |
| 構え（守備の準備姿勢） | ready position | posición de listo | |
| 一歩目 | first step | primer paso | |
| 逆シングル | backhand | revés | |
| ショートバウンド | short hop | bote corto | |
| クロウホップ | crow hop | crow hop (salto antes de tirar) | |
| ランニングスロー | running throw | tiro en carrera | |
| クイックリリース | quick release | soltar rápido (quick release) | 要確認 |
| ブロッキング | blocking | bloquear (bloqueo) | |
| フレーミング | framing | enmarcar (framing) | |
| 送球の速さ（二塁まで） | pop time | pop time | 英語データにない言葉（捕手の送球の速さの語自体がない）。使うときは新語として足す |

## 走塁・攻撃

| 日本語 | English | Español | メモ |
|---|---|---|---|
| リード | lead | despegue | |
| 第二リード | secondary lead | segundo despegue | |
| 帰塁 | get back (to the base) | regresar a la base | |
| タッチアップ | tag up | pisa y corre | |
| 駆け抜け | run through (first base) | pasar corriendo la primera | |
| スライディング | slide | barrida (deslizarse) | |
| 送りバント | sacrifice bunt | toque de sacrificio | |
| バント | bunt | toque (toque de bola) | |
| セーフティバント | safety bunt | toque para embasarse | |
| バスター | slash bunt | amague de toque y batear | 要確認 |
| エンドラン | hit-and-run | bateo y corrido | |
| スクイズ | squeeze | squeeze | 投球と同時にスタートする場合は toque suicida とも言う |
| 狙い球 | what to look for | el lanzamiento que buscas | |

## 投球

| 日本語 | English | Español | メモ |
|---|---|---|---|
| 直球（フォーシーム） | four-seam fastball | recta de cuatro costuras | |
| ツーシーム・シュート | two-seam fastball | recta de dos costuras | 「シュート」を shuuto と書かない |
| カーブ | curveball | curva | |
| スライダー | slider | slider | |
| スイーパー | sweeper | sweeper | |
| チェンジアップ | changeup | cambio (cambio de velocidad) | |
| フォーク・スプリット | splitter (forkball) | splitter (bola de tenedor) | |
| カットボール | cutter | cutter (recta cortada) | |
| シンカー | sinker | sinker (recta que cae) | |
| 腕の側・グラブの側 | arm side / glove side | lado del brazo / lado del guante | |
| オーバースロー | overhand | por encima (overhand) | |
| スリークォーター | three-quarter | tres cuartos | |
| サイドスロー | sidearm | lateral (sidearm) | |
| アンダースロー | underhand | submarino | 英語データは underhand。submarine は使っていない |
| セットポジション | set position (stretch) | posición de set (estirado) | (estirado) は要確認 |
| ワインドアップ | windup | windup (posición de frente) | |
| クイックモーション | slide step / quick pitch | slide step (movimiento rápido) | quick pitch（規則の反則投球）と分ける |
| 軸足 | pivot foot | pie de pivote | |
| 踏み出し（ステップ） | stride | zancada | |
| リリースポイント | release point | punto de soltura | 要確認 |
| エクステンション | extension | extensión | |
| 回転数 | spin rate | tasa de giro | 要確認（velocidad de giro の方が自然か） |
| 投球数 | pitch count | conteo de lanzamientos | |
| カウント | count | conteo | フルカウント = cuenta llena |
| ストライクゾーン | strike zone | zona de strike | |
| 投球の負担 | workload | carga de lanzamientos | |
| トンネリング | tunneling | efecto túnel (tunneling) | |
| ピッチデザイン | pitch design | diseño de lanzamientos | |
| 打撃妨害 | catcher’s interference | interferencia del receptor | |

## 打撃

| 日本語 | English | Español | メモ |
|---|---|---|---|
| トップ | launch position | posición de carga | |
| 割れ | separation (stride separation) | separación (pie adelante, manos atrás) | 骨盤の切り替えと分ける |
| 骨盤の切り替え | hip-shoulder separation | separación cadera-hombros | |
| 体がひらく | your body opens up | abrir el cuerpo | |
| 前に突っ込む | lunging forward | irse hacia adelante | |
| 手打ち | arm swing (swinging with your arms only) | batear solo con los brazos | |
| バレル | barrel | barril (zona dulce) | |
| スイングの軌道 | bat path | trayectoria del bate | |
| オンプレーン | on-plane | en el plano del lanzamiento | |
| 打球角度 | launch angle | ángulo de salida | |
| 打球速度 | exit velocity | velocidad de salida | |

## 体・練習

| 日本語 | English | Español | メモ |
|---|---|---|---|
| 練習（ドリル） | drill | ejercicio | |
| 回数 | reps | repeticiones | |
| 運動連鎖 | kinetic chain | cadena cinética | |
| 地面反力 | ground reaction force | fuerza de reacción del suelo | |
| 内旋・外旋 | internal / external rotation | rotación interna / externa | |
| 回内・回外 | pronation / supination | pronación / supinación | |
| プライオボール | plyo balls | pelotas plyo (de distinto peso) | |
| プライオメトリクス | plyometrics | pliometría | |
| イップス | the yips | los yips | |
| 痛み・違和感 | pain or anything feels wrong | dolor o molestia | 体の注意の文は省かない |

## 画面のことば（UI）

画面の文言そのものは data/es/ui.js で訳します。ここでは、何度も出る見出しだけをそろえます（英語は data/en/ui.js と同じ）。

| 日本語 | English | Español |
|---|---|---|
| ひとことで | In one line | En una línea |
| 図で見る | See the diagram | Mira el diagrama |
| なぜ大事か | Why it matters | Por qué importa |
| よくある勘違い | Easy to get wrong | Error común |
| 今日の練習 | Practice for today | Práctica de hoy |
| 昔と今の比較 | Then and now | Antes y ahora |
| あわせて読む | Read together | Lee también |
| 見返すカード | Review cards | Tarjetas para repasar |
| 悩みから探す | Find by concern | Problemas（タブ。見出しなどでは Buscar por problema） |
| 絞り込み | Filter | Filtrar |
| 自分のポジション | Your position | Tu posición |

## 最初の12語で決めた言葉

| 日本語 | English | Español | メモ |
|---|---|---|---|
| バット・グラブ | bat / glove | bate / guante | |
| 送球・投げる（守備） | throw | tirar / tiro | 投球は lanzar |
| 守備で捕る | field (the ball) | fildear | |
| スイング・素振り | swing / dry swings | swing / swings sin bola | |
| ムチ | whip | látigo | |
| おへそ・肘・肩・太もも・手首・肋骨 | navel / elbow / shoulder / thigh / wrist / ribs | ombligo / codo / hombro / muslo / muñeca / costillas | |
| 体幹・腹筋まわり | trunk / core | tronco / abdomen | |
| ベルトのバックル | belt buckle | hebilla del cinturón | |
| 内角・外角 | inside / outside pitch | lanzamiento pegado / lanzamiento de afuera | |
| 引っ掛けゴロ | pulled ground ball | rodado jalado | |
| 変化球 | breaking ball | lanzamiento quebrado | 球種名は上の表 |
| ポップフライ | pop fly | elevado corto | |
| 速いストレート | fast fastball | recta rápida | |
| 芯 | sweet spot | zona dulce del bate | |
| インパクト・フォロースルー | contact / follow-through | contacto / terminación del swing | |
| ドアスイング | door swing | swing de puerta | |
| ゼロポジション | zero position | posición cero | |
| 体幹の側屈 | tilting the trunk sideways | inclinar el tronco de lado | |
| 背番号 | jersey number | número de la camiseta | |
| キャッチャーミット | catcher's mitt | guante del receptor | mascota は避ける |
| 置きにいく | guiding the ball | apuntar la bola | |
| 棒玉 | easy pitch to hit | lanzamiento fácil de batear | |
| ワンバウンド | bouncing in the dirt | bolas que botan en la tierra | |
| ポケット・土手 | pocket / heel of the glove | bolsa del guante / talón del guante | |
| イレギュラー | bad hop | mal bote | |
| 持ち替え | transfer | transferencia | |
| 暴投（送球） | wild throw | tiro descontrolado | |
| 余計な進塁 | extra bases | bases extra | |
| 中継で切る動作 | the cut | el corte | 声かけは “¡Corta!” “¡Déjala pasar!” |
| 外野 | the outfield | los jardines | |
| 盗塁・アウトになる | steal / thrown out stealing | robar / out robando | |
| クロスステップ | crossover step | paso cruzado (crossover) | |
| トップスピード・合図 | top speed / signal | velocidad máxima / señal | |
| 図の OK・NG | OK / NG | OK / NG | 英語版と同じ |

## 2回目の13語で決めた言葉

| 日本語 | English | Español | メモ |
|---|---|---|---|
| ダウンスイング | down swing | swing hacia abajo | |
| レベル軌道 | level path | trayectoria nivelada | |
| ティー | tee | tee | 置きティーも同じ |
| ネット | net | red | |
| バックスピン | backspin | backspin (giro hacia atrás) | 最初に1回説明 |
| 目線の高さ | eye level | altura de tus ojos | |
| 背骨 | spine | columna | |
| 股関節・骨盤 | hip joint / pelvis | articulación de la cadera / pelvis | ふだんは cadera |
| 並進運動 | forward motion | desplazamiento hacia adelante | 題名では movimiento hacia adelante |
| 前足ブロック | front-foot block | bloqueo con el pie de adelante | |
| フォースプレート | force plate | plataforma de fuerza | |
| 親指の付け根 | base of the big toe | base del dedo gordo | |
| つま先立ち | on the toe | sobre la punta del pie | |
| 引っ張る | pull | jalar la bola | rodado jalado とそろえる |
| 逆方向 | opposite field / the other way | lado contrario | |
| 打点（ポイント） | contact point | punto de contacto | |
| バットの面 | bat face | cara del bate | |
| センター返し | hit back up the middle | batear hacia el centro | |
| 進塁打 | move the runner over | bateo para avanzar al corredor | |
| 詰まる・差し込まれる | get jammed | que te encierren (por dentro) | 既存12語でも使用 |
| バレルゾーン | barrel zone | zona del barril | barril は上の表 |
| 早期ヘッドターン | early bat turn | giro temprano de la cabeza del bate | |
| バットのヘッド | barrel / bat head | cabeza del bate | barril と使い分け要確認 |
| 中弾道 | medium trajectory | trayectoria media | |
| 手首を返す・こねる | flip / manipulate the wrists | voltear / manipular las muñecas | |
| シャドーピッチング | shadow throwing | lanzamientos de sombra | 既存12語でも使用 |
| ヒップファースト | hips first | cadera primero | |
| プレート | rubber | placa del lanzador | |
| バイオメカニクス | biomechanics | biomecánica | |
| お尻のポケット | hip pocket | bolsillo de la cadera | |
| 三遊間 | hole on the third-base side | entre tercera y el campocorto | |
| 二遊間 | middle infield / hole on the second-base side | centro del cuadro (entre segunda y el campocorto) | |
| 人工芝 | artificial turf | césped artificial | |
| 強豪校 | strong school teams | equipos escolares fuertes | |
| 手の甲 | back of the hand | dorso de la mano | |
| 送球のトップを作る | get to the throwing position | armar la posición de tirar | |
| 打球 | batted ball | batazo | |
| ハーフバウンド | in-between hop | bote intermedio | |
| 落ち際 | as the ball drops | al caer | |
| プルバック | pull-back step | paso hacia atrás (pull-back) | |
| ゲッツーピボット | double-play pivot | pivote del doble play | |
| ファウルグラウンド | foul territory | terreno de foul | |
| ファウルライン | foul line | línea de foul | |
| 単打 | single | sencillo | |
| 二塁打・三塁打 | double / triple | doble / triple | |
| 足首 | ankle | tobillo | |
| 遠心力 | centrifugal force | fuerza centrífuga | |
| バナナカーブ | banana curve | curva de banana | |
| 頭から滑りこむ帰塁 | headfirst dive back to the base | lanzarse de cabeza al regresar | |
| サイドステップ | side step | paso lateral | |
| 浅い・深いフライ | shallow / deep fly ball | elevado cercano / elevado lejano | |
| ハーフウェイ待機 | wait halfway between bases | esperar a medio camino entre bases | |
| ノック | fungo | fungo | |
| コール | call | cantar | 声を出して知らせること |
| アライメント | alignment in a straight line | alineación en línea recta | |
| 遠投 | long throw | tiro largo | |
| ノーバウンドで | without a bounce | sin bote | |
| 肩が強い | strong arm | de brazo fuerte | |
| 声かけ（右・左・止まれ） | calls: right, left, stop | “¡Derecha! ¡Izquierda! ¡Alto!” | |
| 目標ベース | target base | base buscada | |
| 左中間・右中間（分けて言うとき） | left-center / right-center gap | callejón entre izquierdo y central / callejón entre central y derecho | |

## 3回目の12語で決めた言葉

| 日本語 | English | Español | メモ |
|---|---|---|---|
| 場面カード | situation cards | tarjetas de situación | ドリルで繰り返し出る |
| アウトカウント | out count | cuenta de outs | 1アウト un out、2アウト dos outs |
| 送球の延長線上 | on the line behind the throw | en la extensión de la línea del tiro | バックアップの位置 |
| 三塁線 | third-base line | línea de foul de tercera | 一塁線は línea de primera |
| 失点 | runs allowed | carreras en contra / costar una carrera | |
| （役の人）〜役 | the player in the ~ role | quien hace de ~ | 男女どちらにも読める形 |
| キャプテン | captain | quien lleva la voz de capitán | 要確認（capitán / capitana を避けた形） |
| カバー（名詞） | cover | cobertura | 動詞は cubrir la base |
| 返球 | throw in / throw back | tiro de regreso | |
| 声を出す（捕る担当） | call for the ball | cantar la bola | |
| フェアの側 | fair side | lado de terreno bueno | |
| マスク（捕手） | mask | máscara del receptor | |
| ドロップステップ | drop step | drop step (paso de caída) | |
| 落下点 | landing spot | punto de caída | |
| フェンス | fence | cerca | |
| コーン | cone | cono | |
| 目を切る | take your eyes off the ball | apartar la vista (de la bola) | |

## 4回目の12語で決めた言葉

| 日本語 | English | Español | メモ |
|---|---|---|---|
| 満塁 | bases loaded | bases llenas | |
| 一・三塁 | runners on first and third | corredores en primera y tercera | |
| 無死・0アウト | no outs / zero outs | sin outs / cero outs | 1アウト un out、2アウト dos outs（3回目の表） |
| イニング・序盤・中盤・終盤 | inning / early / middle / late | entrada / al inicio / a mitad del juego / al final | |
| 点差・同点・リード | score / tie game / lead | marcador / juego empatado / ventaja | 1点差は por una carrera |
| サヨナラ | walk-off | dejar en el terreno | カリブで広く使う言い方。要確認 |
| 大量点（ビッグイニング） | big inning | entrada grande | |
| 外野が前に寄る・深く守る | play in / play deep (outfield) | jugar cerca / jugar profundo | 前進守備 cuadro adentro は内野 |
| ポテンヒット | bloop | bloop (elevado corto que cae entre el cuadro y los jardines) | 最初に1回説明 |
| チャージ（バント処理） | charge | salir al frente | |
| 両コーナー（一塁手・三塁手） | both corners | las dos esquinas | |
| セーフ | safe | quieto | |
| タイムプレー | timing play | jugada de tiempo | |
| 封殺（ベースを踏む） | force out (step on the base) | pisar la base para el out forzado | out forzado は上の表 |
| 投げるふり | fake a throw | amagar el tiro | |
| 盗塁・ディレイドスチール | steal / delayed steal | robo / robo tardío | |
| 芝生 | grass | grama | |
| シートノック | sheet fungoes | fungo por posiciones | 要確認 |
| 強打者・弱い打者 | strong / weak hitter | bateador fuerte / bateador débil | |
| 回を終わらせる | end the inning | cerrar la entrada | |

## 5回目の12語で決めた言葉

| 日本語 | English | Español | メモ |
|---|---|---|---|
| 右打者・左打者 | right-handed / left-handed hitter | bateador derecho / bateador izquierdo | batear a la derecha / a la izquierda も使う |
| ヒットゾーン | hit zone | zona de hit | |
| 半歩 | half a step | medio paso | pos-005 は medio paso a 1 paso |
| ウエスト・ピッチアウト | pitchout | pitchout (lanzamiento alto y de afuera, lejos del bate) | 最初に説明を添える |
| トス（グラブトス・アンダースロー） | glove toss / underhand toss | tiro corto con el guante / tiro por debajo | |
| 重盗 | double steal | robo doble | |
| バッテリー | battery | la batería | |
| ライト線 | right-field line | línea del jardín derecho | |
| 定位置の基準 | standard spot | posición normal de referencia | posición normal の組み合わせ |
| 捕手が前に出る | catcher playing in front | el receptor sale adelante | cuadro adentro は内野用 |
| バントエンドラン | bunt-and-run | toque y corrido | エンドラン bateo y corrido とそろえる |
| セーフティスクイズ | safety squeeze | squeeze de seguridad | 同時スタートは squeeze (toque suicida) |
| 延長 | extra innings | entradas extra | |
| ゴロゴー | go on any ground ball | salir con cualquier rodado | 名詞形は作らない |
| 柔らかいボール | soft ball | bola blanda | |

## 6回目の12語で決めた言葉

| 日本語 | English | Español | メモ |
|---|---|---|---|
| 空振り | swing and miss | abanicar sin contacto / swing al aire |  |
| 打席・打者ボックス | at-bat / batter box | turno (al bate) / cajón de bateo |  |
| 打順 | batting order | orden al bate |  |
| 優先順位 | order of importance | prioridad |  |
| ベンチの考え | bench plan | plan de la banca |  |
| バントの構え | bunt set-up | postura de toque |  |
| ファンブルする | bobble it | que se le escape la bola (de las manos) |  |
| 後逸する | let it get past | que la bola se le vaya por detrás |  |
| 肩が弱い | weak arm | brazo débil | 肩が強い de brazo fuerte の対 |
| 暴走・オーバーランで刺される | run too far / thrown out rounding too far | pasarse corriendo / pasarse de la base |  |
| ヘッドスライディング | headfirst slide | barrida de cabeza | 足からは barrida de pies |
| コーチャーボックス | coach box | cajón del coach |  |
| ジェスチャー | gesture | gesto |  |
| 送球ライン | throw line | línea del tiro |  |
| ノッカー | fungo hitter | quien batea el fungo |  |
| 目線 | eyes / gaze | mirada |  |
| セットに入る | come set | entrar en posición de set |  |
| リズム・1拍 | rhythm / one beat | ritmo / un tiempo |  |
| 紅白戦 | scrimmage | juego de práctica entre compañeros |  |
| 盗塁成功率 | steal success rate | porcentaje de robos logrados |  |
| 全力疾走 | run full speed | correr a toda velocidad |  |
| ランダム | random | al azar |  |
| 仲間 | teammate | alguien de tu equipo / tus compañeros | 男女どちらにも読める形 |
| クロスプレー | close play | jugada cerrada (en home) |  |
| マット・目印 | mat / mark | colchoneta / marca |  |
| 一二塁間 | space between first and second | espacio entre primera y segunda | 三遊間は entre tercera y el campocorto（2回目の表） |
| ボール球 | a ball (outside the zone) | lanzamiento fuera de la zona |  |
| キャッチャーフライ | foul fly to the catcher | elevado de foul al receptor |  |
| バットを短く持つ | hold the bat short | agarrar el bate corto |  |
| ピッカーデイオフ | daylight play | jugada daylight | 最初に説明を添える（salir cuando se ve luz entre el corredor y la base） |
| タイミング外し（牽制） | changing the timing | cambiar el momento del tiro |  |
| 信号機 | traffic light | semáforo | GO / STOP はそのまま |
| 歓声 | cheers | gritos de la tribuna |  |
| 声かけ | talk / calls | avisos con la voz | 「バックホーム！」は “¡Tira a home!” |
| 四球 | walk | base por bolas |  |
| 制球（乱れる） | control (to be off) | control del lanzador (estar desordenado) |  |
| 集中 | focus | concentración |  |
| 内野側・外野側（滑る側） | infield side / outfield side | lado del cuadro / lado de los jardines |  |

## 7回目の12語で決めた言葉

| 日本語 | English | Español | メモ |
|---|---|---|---|
| 縫い目 | seam | costura | 球種名の costuras とそろえる |
| 握り | grip | agarre | 握り確認は revisión del agarre |
| 人差し指・中指・親指 | index / middle finger / thumb | dedo índice / dedo medio / pulgar | |
| 指の腹・指先 | finger pads / fingertips | yemas de los dedos | |
| トップスピン（前回転） | topspin (forward spin) | giro hacia adelante (topspin) | 最初に1回説明 |
| 回転軸 | spin axis | eje de giro | 回転数 tasa de giro と対 |
| 手のひらの奥で深く握る | deep grip in the palm | agarrar profundo, en el fondo de la palma | |
| ストライクを取る | for a strike | buscar un strike (cantado) | |
| ドアノブ | doorknob | perilla de puerta | |
| 少年・中学（見出し） | youth and middle school players | béisbol juvenil y de secundaria | whyの見出し形 |
| 死球 | hit batter | pelotazo | |
| 追い込む（カウントで） | get ahead in the count | ir adelante en el conteo | |
| 小学生・中学生 | elementary / middle school players | quienes están en primaria / en secundaria | 男女どちらにも読める形 |
| コースの端 | edge of the course | esquina de la zona | |
| 重力 | gravity | gravedad | |
| 浮く（球が） | float up | quedarse flotando | 球が浮く・高めに浮くは la bola se queda alta |
| 沈む | sink | hundirse | |
| 腕の角度 | arm angle | ángulo del brazo | |
| 体幹の横への傾き | sideways trunk tilt | inclinación lateral del tronco | 動詞は inclinar el tronco de lado |
| 両肩を結ぶ線（とその延長） | line through both shoulders (and its extension) | línea que une los dos hombros (y su extensión) | |
| 肩がすくむ | shoulder shrugs | se te encogen los hombros | |
| 上体 | upper body | parte alta del cuerpo | |
| 下半身 | lower body | las piernas y la cadera | tren inferior は避けた |
| 手投げ | arm-only throw | lanzar solo con el brazo | |
| すくい上げる | scoop it up | recoger la bola desde abajo | |
| 浮き上がって見える | looks like it rises | parece que la bola sube | |
| 球の動き・軌道 | ball movement / path | movimiento de la bola / trayectoria | |
| 体の感覚 | body feel | sensación de tu cuerpo | |
| 少ない球数 | a few pitches | pocos lanzamientos | |
| 近距離スロー | short throws | lanzamientos cortos | |
| 鏡や映像 | mirror or video | espejo o video | |
| 構え（投球を始める） | stance to start the delivery | postura para empezar a lanzar | 守備の posición de listo、バントの postura de toque と区別 |
| 自由な足 | free foot | pie libre | 軸足 pie de pivote は既存表 |
| 完全に静止する | stop completely | detenerse por completo | 名詞は parada completa |
| 間合い（静止の長さ） | timing / length of the stop | pausa / largo de la parada | |
| 練習の目安 | practice guide | guía para practicar | |
| スタートを切る（走者） | get a jump | salir robando | |

## 8回目の16語で決めた言葉

| 日本語 | English | Español | メモ |
|---|---|---|---|
| 骨盤 | pelvis | pelvis (tu cadera) | やさしい説明を添える |
| 前腕 | forearm | antebrazo (desde el codo hasta la mano) | |
| 回内・回外の説明 | pronation / supination | pronación (palma hacia abajo) / supinación (palma hacia arriba) | 専門用語の直後に説明 |
| 内旋・外旋の説明 | internal / external rotation | rotación interna (hacia adentro) / externa (hacia afuera) | |
| 重心 | center of mass | centro de masa (el centro de tu peso) | |
| 靱帯 | ligament | ligamento | ひじの内側は banda que une los huesos de tu codo と説明 |
| ショートアーム | short arm action | brazo corto y conectado | |
| ノーステップ | no-step | sin paso (no-step) | |
| 末端 | the end (hands / feet) | el extremo (las manos o los pies) | |
| 軸足 | pivot foot | pie de pivote (el pie que toca la placa del lanzador) | |
| ボークの説明 | balk | balk (un movimiento ilegal del lanzador) | 英語のまま＋説明 |
| 反則投球 | illegal pitch | lanzamiento ilegal | 走者がいなければボールになるだけ |
| 審判 | umpire | quien canta las bolas y los strikes | 男女どちらにも読める言いかえ。要確認 |
| 片膝構え（ワンニー） | one-knee stance | postura con una rodilla | |
| 中腰構え | crouch | postura agachada (lista para moverte) | |
| 小指 | little finger | dedo meñique | |
| 送球の目標 | target | blanco | |
| 勢い（捕球の） | flow / momentum | impulso | |
| 壁を作る（ブロッキング） | make a wall | hacer una pared | |
| テークバック | takeback | recorrido del brazo hacia atrás | |
| 投球のトップ | arm top position | posición alta del brazo (el top) | 打撃の posición de carga と区別 |
| 腰（反らす対象） | lower back | espalda baja | |
| 盗塁阻止・俊足 | stop steals / fast runner | evitar el robo / corredor rápido | |
| 球威 | pitch power | fuerza del lanzamiento | |
| ボールデッド・安全進塁 | dead ball / advance one base | la bola queda muerta / avanzar una base | |
| 得点圏 | scoring position | posición de anotar | |
| ストップウォッチ | stopwatch | cronómetro | |
| 投手交代・休養 | pitching change / rest | cambio de lanzador / descanso | |
| マウンド・傾斜 | mound / slope | montículo / pendiente | |
| 掘れている所 | holes in the dirt | lugares con hoyos en la tierra | |

## 最後の18語で決めた言葉

| 日本語 | English | Español | メモ |
|---|---|---|---|
| スイングスピード | swing speed | velocidad de swing | |
| アタックアングル | attack angle | ángulo de ataque | |
| インパクトまでの時間 | time to contact | tiempo hasta el contacto | |
| バットセンサー | bat sensor | sensor del bate | |
| 真ん中あたりの値とばらつき | median and spread | el valor del medio y cuánto varían | |
| 機種・アプリの版 | model / app version | modelo / versión de la aplicación | |
| 計測システム・計測機器 | measuring system / device | sistema de medición / aparato de medición | レーダーは radar、カメラは cámara |
| 変化量 | amount of break | cantidad de quiebre | 縦・横の変化は quiebre vertical / horizontal |
| 回転効率 | spin efficiency | eficiencia de giro | ジャイロは giro tipo trompo (gyro)、rpm はそのまま |
| 回転の向き | spin direction | dirección del giro | |
| トラッキングデータ | tracking data | datos de seguimiento | |
| 決断地点 | decision point | punto de decisión | トンネル地点は punto del túnel、同じ窓は la misma ventana |
| 配球 | pitch selection | selección de lanzamientos | 打者有利・投手有利カウントは conteo a favor de quien batea / de quien lanza |
| フルスイング | full swing | swing completo | 三振は ponche（te ponchan） |
| 打率・長打率 | batting average / slugging | promedio de bateo / de extrabases | |
| 2段階アプローチ | two-step approach | enfoque en dos pasos | |
| 強打者 | strong hitter | quien batea fuerte | 男女どちらにも読める形 |
| 重ねた映像 | overlaid video | video con lanzamientos sobrepuestos | 切り取られた場面は escena recortada |
| 大人・医療機関 | adult / medical care | persona adulta / institución médica | 保護者は tu familia（要確認） |
| 固まる（イップス） | freeze up | congelarse | 不安は ansiedad、手渡しは entregar la bola en la mano、転がすは rodar la bola |
| 怠け・気持ちが弱い | lazy / weak-minded | flojera / sentirte débil | 責める言葉として出る所 |
| 刺激 | stimulus | estímulo | 成長期の体は cuerpo en crecimiento |
| 球速 | pitch velocity | velocidad de lanzamiento | |
| 連日・睡眠・食事 | days in a row / sleep / food | días seguidos / el sueño y la comida | 記録確認は revisión de tu registro |
| ディファレンシャル・ラーニング | differential learning | aprendizaje diferencial | |
| ハンドアイコーディネーション | hand-eye coordination | coordinación ojo-mano | |
| 腱 | tendon | tendón | 成長期は época de crecimiento |
| 台（跳び降りる） | box | caja | 着地は caída（caer） |
| 道具 | tools / equipment | herramientas | implementos とどちらか要確認 |
| ヘルメット・帽子 | helmet / cap | casco / gorra | ファウルボールは bola de foul |
| 代打 | pinch hitter | quien entra a batear de emergente | 男女どちらにも読める形 |
| ゴム（のびたゴム） | stretched band | liga | ため・張りは estiramiento、間は pausa |
| 視力の問題 | vision problem | problema de la vista | 二重に見えるは ver la bola doble |
| 外野ゴロで前へ出る | charge the ground ball | salir al frente | 体の前で止めるは parar el rodado frente a tu cuerpo |

## 画面・図で決めた言葉

| 日本語 | English | Español | メモ |
|---|---|---|---|
| 役割の略号・図の凡例 | P / C / 1B / 2B / 3B / SS / LF / CF / RF | P / C / 1B / 2B / 3B / SS / LF / CF / RF | 英語版と同じ。凡例は「1 P · 2 C · 3 1B · 4 2B · 5 3B · 6 SS · 7 LF · 8 CF · 9 RF」 |
| 打撃・投球・守備・走塁・ポジション・戦術（分野名） | Hitting / Pitching / Fielding / Baserunning / Positions / Tactics | Bateo / Pitcheo / Defensa / Corrido de bases / Posiciones / Táctica | Pitcheo は DUGOUTTOOLS.md §2 の FormNote es と同じ |
| 話の大きさ | Size of the topic | Alcance del tema | L1 Fundamentos／L2 Situaciones y táctica／L3 Técnicas puntuales |
| 今日の確認・見返す | Today's check / Review | Revisión de hoy / Repasar | 印は marcas de revisión de hoy |
| 昔と今の比較あり | Then-and-now comparison | Comparación antes y ahora | 昔の指導 Cómo se enseñaba antes／今の考え方 Cómo se piensa ahora |
| スコアの書き方 | How to keep score | Cómo llevar la anotación | |
| 盗塁・犠牲フライ | stolen base / sacrifice fly | base robada / elevado de sacrificio | |
| 暴投・捕逸 | wild pitch (WP) / passed ball (PB) | wild pitch (WP) / passed ball (PB) | 英語のまま |
| 牽制アウト・盗塁失敗 | pickoff / caught stealing | pickoff / out robando | |
| NG例・OK例（図の札） | NG / OK | Mal / Bien | 札の幅に収まる形 |
| 本塁・外野・ボール | home / outfield / ball | home / jardín / bola | |
| サイン・釣り球・投球軌道 | sign / chase pitches / trajectory | seña / anzuelos / trayectoria | |
| 直球（短い形）・曲がり | fastball / break | recta / quiebre | |
| 図の選手記号 | R / D / Co / BC / On | R / D / Co / BC / En | 走者・守備・コーチャー・打者走者・ベースに付く |
| 秒・バレル | seconds / barrel | s / barril | 例：0.2 s、Barril de 26-30 grados |

## bat-018（タイミングと間）で決めた言葉

| 日本語 | English | Español | メモ |
|---|---|---|---|
| タイミングを取れ | get your timing | agarra tu tiempo | 題名は Timing and a pause / Tiempo y pausa |
| 間（ま） | pause (a moment to wait) | pausa (un momento para esperar) | 着地のあと、振り出す前の短い待ち |
| 緩急 | fast and slow pitches | lanzamientos rápidos y lentos | 速い球と遅い球を混ぜる |
| 振り出し | starting the swing | inicio del swing | 振り出すは empezar el swing |
| 前足の着地 | front foot landing | caída del pie de adelante | |
| ずれても打てる幅 | window for hitting | margen para batear | |
| ボールを長く見ろ | watch the ball longer | mira la bola más tiempo | 目で追い続ける意味ではない |
| フロントトス | front toss | tiro corto de frente | 前から軽く投げてもらうトス |
| 防球ネット | protective screen | malla de protección | 投げる人は後ろから投げる |

## bat-019・bat-020・fld-022 で決めた言葉

| 日本語 | English | Español | メモ |
|---|---|---|---|
| 脇を締めろ | keep your elbow close | mantén el codo cerca del cuerpo | 腕を体に押しつける意味ではない |
| ドアスイング | door swing | swing de puerta | バットが外から遠回りする |
| 手の通り道 | path of your hands | camino de tus manos | 締めるのは通り道で、腕の力ではない |
| 追い込まれる | behind in the count / with two strikes | ir atrás en el conteo / con dos strikes | 題名は With two strikes / Con dos strikes |
| バットを短く持つ | choke up | agarrar el bate más corto | 指1〜2本分ほどは練習の目安 |
| 際どい球 | close pitch | lanzamiento pegado | ストライクに近い球 |
| ファウルにする | foul it off | mandarlo de foul | 次の球を待つため |
| 縫い目に指をかける | grip across the seams | agarrar la bola por las costuras | 人差し指と中指を縫い目に |
| 指先で握る | grip with your fingertips | agarrar con las yemas de los dedos | 手のひらでべったり握らない |
| 回転の軸が傾く | the spin axis tilts | el eje de giro se inclina | 送球がそれる原因 |
| 握りかえ | grip change | cambio de agarre | 見ないで縫い目を探す |

## run-011・tac-018〜tac-020（ルールの境目の言葉）で決めた言葉

| 日本語 | English | Español | メモ |
|---|---|---|---|
| インフィールドフライ | infield fly | infield fly | 英語のまま。説明は本文で |
| 振り逃げ | dropped third strike | tercer strike no atrapado | |
| リタッチ（元の塁へ戻る） | retouch (tag up) | retocar (pisa y corre) | |
| 押し出し（フォース） | force | forzado (jugada forzada) | |
| 守備妨害（攻める側の妨害） | offensive interference | interferencia ofensiva | |
| 走塁妨害（オブストラクション） | obstruction | obstrucción | |
| 審判役 | umpire player | quien hace de umpire | ドリルの役 |
