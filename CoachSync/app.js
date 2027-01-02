// CoachSync の本体（段階1で index.html の <script> から移した。CoachSync/I18N.md）
    // =========================================================================
    // 1. 意図的練習ドリル図鑑データベース（段階1〜3＋コーチ基準＋選手声かけ）
    // =========================================================================
    // =========================================================================
    // 言語別の文（CoachSync/I18N.md 段階2）
    // ドリル図鑑・練習場所・班の名前・見本のプランなど、画面に出す中身の文。言語ごとに同じ形の表を持つ。
    // 計算に使う値（id・向いている組・負担・分）は表に入れず、コードに置く。
    // =========================================================================
    const CS_TEXT = {
      ja: {
        // ドリルのカテゴリ（DRILL_CODE の cat → 表示の名前。並びは選ぶ画面の順）
        categories: { fielding: '守備', batting: '打撃', throwing: '送球・捕球', running: '走塁・反応', battery: 'バッテリー' },
        // 練習場所（FIELD_AREAS の id → 名前）
        areas: {
          infield_diamond: '内野（三遊間・二遊間）',
          first_base_area: '一塁側ファウルグラウンド',
          third_base_area: '三塁側ファウルグラウンド',
          outfield_left: '外野（レフト側）',
          outfield_right: '外野（ライト側）',
          backstop_net: 'バックネット前（ティー打撃用）'
        },
        // ローテーションの班の名前と、場所（ステーション）の呼び名。{x} に A〜D が入る
        stationLabels: ['A班', 'B班', 'C班', 'D班'],
        stationName: 'ステーション{x}',
        // 見本のコーチ名（班・組の順）と、名前がないときのコーチの呼び名（{label} に班の名前）
        coaches: ['田中コーチ', '佐藤コーチ', '鈴木コーチ', '高橋コーチ'],
        coachFallback: '{label}担当コーチ',
        // ポジション別・レベル別の組の名前（見本と、BaseballDecode から組を作るとき）
        posGroups: { battery: 'バッテリー組', infield: '内野組', outfield: '外野組', batting: '打撃組', first: '組1' },
        levelGroups: ['上級', '中級', '初級', 'はじめて'],
        // 班分けメンバーの見本
        members: {
          three: 'A班（4名）：たろう、けんた、ゆうと、そうた\nB班（4名）：はるき、りく、あおい、みなと\nC班（4名）：だいち、れん、いつき、ひなた',
          two: 'A班（4名）：たろう、けんた、ゆうと、そうた\nB班（4名）：はるき、りく、あおい、みなと',
          position: 'バッテリー組（3名）：たろう、けんた、ゆうと\n内野組（5名）：そうた、はるき、りく、あおい、みなと\n外野組（4名）：だいち、れん、いつき、ひなた'
        },
        // 全体テーマ（見本のボタンと、見本のプラン）
        themes: {
          speed: 'スピードの中で正確に処理する（捕ってから1・2のリズム）',
          firstStep: '一歩目の反応を早くし、仲間へ具体的な声を届ける',
          attack: '打球へ一歩目を早く出す。捕れない打球は体の前で止める（攻めの姿勢）',
          lowgrade: '正しい形を1つ決めて、できたら声でほめ合う',
          rain: '足元に注意して、無理をしない（スライディング・強い送球はしない）',
          batting: 'センター返しで強い打球を打つ（打球の向きは、ネットか人のいない方へ）'
        },
        // 全体練習（前・後）の見本の名前
        flow: { warmup: 'ウォームアップ', catch: 'キャッチボール', cooldown: 'クールダウン', baserun: 'ベースランニング', groundPrep: 'グラウンド整備' },
        // 見本のプランの名前と説明（SAMPLE_IDS の順）
        samples: {
          standard: { name: 'いつもの練習（標準）', desc: '守備・打撃・走塁を3班で回します。今の方式のまま開きます' },
          lowgrade: { name: '低学年向け', desc: '段階1中心・1ローテ10分・投げる量の少ないメニュー' },
          small: { name: '少人数チーム', desc: '2班で、守備と打撃を30分ずつ。途中で水分補給の休憩を入れ、1人の本数（例：ゴロ10本・スイング10球）を決めて交代します' },
          rain: { name: '雨天明け', desc: '最初にグラウンド整備。スライディングや強い送球はしません' },
          defense: { name: '守備強化の日', desc: 'ポジション別（バッテリー・内野・外野）で守備だけ。投げるドリルの間に投げないドリルを挟み、1人の球数を先に決めます' },
          batting: { name: '打撃強化の日', desc: 'ティー・バント中心。1人の本数（例：1セット10球）を決めて交代し、打球の向きに注意します' }
        },
        // ドリル図鑑の文（DRILL_CODE の id → 名前・ねらい・段階ごとの文）
        drills: {
          grounder_transfer: {
            name: 'ゴロ捕球と握り替え（近い距離で反復）',
            skillFocus: '捕球の姿勢と握り替えの速さ',
            steps: {
              1: {
                label: '段階1 基本：正面に入り、おへその前で捕る',
                coachFocus: '打球の正面に入り、グラブを地面につけて「おへその前」で捕球する',
                coachNg: '棒立ちで手先だけ出す／捕る瞬間に顔が上がる',
                buddyWatch: '後ろに並んでいる子は「おへその前で捕れているか」を見る',
                buddyVoice: '「低い姿勢いいよ！」「おへその前で捕れた！」'
              },
              2: {
                label: '段階2 テンポ：「1・2」のリズムで握り替える',
                coachFocus: '捕ってから投げる形を作るまで「1・2」のリズムで素早く握り替える',
                coachNg: '捕ってから一呼吸止まる／投げる手（右投げなら右手）がグラブから離れている',
                buddyWatch: '次の順番の子は「捕ってすぐ、投げる手がボールに触れているか」を見る',
                buddyVoice: '「握り替え速い！」「1・2のリズムいいよ！」'
              },
              3: {
                label: '段階3 実戦形式：左右の打球を捕って、一塁へステップ',
                coachFocus: '左右に振られた打球を捕ったら、右足→左足のステップで一塁へ勢いをつける（右投げの場合）',
                coachNg: '横に流れて体勢が崩れたまま手投げになる',
                buddyWatch: '観察役は「捕ったあとに一塁へステップできているか」を見る',
                buddyVoice: '「ナイスステップ！」「今の足運び完璧！」'
              }
            }
          },
          fly_ball_dropstep: {
            name: 'フライの捕球（背走・ドロップステップ）',
            skillFocus: '打球判断と半身の背走',
            steps: {
              1: {
                label: '段階1 基本：半身でスタートし、両手で捕る',
                coachFocus: '合図と同時に半身になり、落下点へ先回りして「おでこの斜め前」で両手で捕る',
                coachNg: '正面を向いたまま後ろ歩きで下がる（転んだり、落下点を見誤ったりする）',
                buddyWatch: 'ペアの子は「スタート時にしっかり半身（横向き）になれたか」を見る',
                buddyVoice: '「ターン速い！」「両手でしっかり捕れた！」'
              },
              2: {
                label: '段階2 テンポ：背走して、落下点で止まって捕る',
                coachFocus: '頭を越える打球を想定して背走し、目線をぶらさずに落下点で止まって捕る',
                coachNg: '走ったまま捕ろうとして、バンザイ（頭の上を抜かれる）になる',
                buddyWatch: '観察役は「捕る瞬間に足が止まって目線が安定しているか」を見る',
                buddyVoice: '「よく下がった！」「余裕あったよ！」'
              },
              3: {
                label: '段階3 実戦形式：声を出して捕り、すぐ内野へ返す',
                coachFocus: '捕る前に大きな声で「オーライ！」と言い、捕ったらすぐ内野へ向かってステップする',
                coachNg: '声を出さずに捕る／捕ってから送球の体勢に入るのが遅れる',
                buddyWatch: '次の順番の子は「捕る前にハッキリ声が出ていたか」を見る',
                buddyVoice: '「声バッチリ！」「ナイスコール！」'
              }
            }
          },
          relay_play: {
            name: '中継プレー（3人1組・カットマンの連係）',
            skillFocus: '半身の構えと、送球の線を一直線にそろえること',
            steps: {
              1: {
                label: '段階1 基本：両手を上げて呼び、捕る前に半身になる',
                coachFocus: '中継役は、投げる子と送球先を結ぶ一直線上に入り、投げる子の方を向いて両手を頭の上に上げて呼ぶ。捕る直前に、グラブ側へ体を開いて半身になる',
                coachNg: '捕る直前まで正面を向いたままで、半身にならない（次の塁へ投げるのに時間がかかる）',
                buddyWatch: '3人で「一直線に並んでいるか」を確かめ合う',
                buddyVoice: '「ライン一直線！」「両手見えてるよ！」'
              },
              2: {
                label: '段階2 テンポ：グラブ側で捕り、止まらずに投げる',
                coachFocus: '中継役は自分のグラブ側（右投げなら左側）で捕り、止まらずに次の塁へ投げる動きに入る',
                coachNg: '体の正面で捕って、足が止まる',
                buddyWatch: '投げる子は「中継役のグラブ側の肩（右投げなら左肩）を狙って投げられたか」を見る',
                buddyVoice: '「グラブ側バッチリ！」「ターン速い！」'
              },
              3: {
                label: '段階3 実戦形式：「カット」「スルー」の声で動く',
                coachFocus: '最後に受ける子（キャッチャー・内野役）が「カット！」か「スルー！」を声で指示する',
                coachNg: '投げた後に誰も声をかけず、中継役が迷う',
                buddyWatch: '全員で「ボールが飛んでいる間に次の指示の声が出たか」を確かめる',
                buddyVoice: '「ナイス指示！」「声でつながった！」'
              }
            }
          },
          tee_batting_center: {
            name: '置きティー（センター返し・軸足で回る）',
            skillFocus: 'レベルスイングと軸の回転',
            steps: {
              1: {
                label: '段階1 基本：顔を残してセンター返し',
                coachFocus: '打ったあともボールがあった場所（ティー）を1秒見続け、センターへ強いライナーを打つ。ネットに向けて打ち、ボールを置く役は置いたらバットの届かない所へ下がる。打球の飛ぶ範囲に人を置かない',
                coachNg: '打つ瞬間に、顔が早くピッチャーの方へ向く（顔が早く開く）',
                buddyWatch: 'ボールを置く役（ペア）は「打った瞬間にあごが上がっていないか」を見る',
                buddyVoice: '「顔残ってる！」「今のライナー最高！」'
              },
              2: {
                label: '段階2 テンポ：トップの「割れ」と体重移動',
                coachFocus: '前足を踏み出した時にグリップを後ろに残し（割れ）、強いインパクトを作る',
                coachNg: '前足と一緒に手も前に出てしまう（割れができない）',
                buddyWatch: '観察役は「踏み出した足と手が同時に出ていないか」を見る',
                buddyVoice: '「タメできてる！」「打球速い！」'
              },
              3: {
                label: '段階3 実戦形式：コース・高さで打ち分ける',
                coachFocus: 'ティーの位置（高め・低め、内角・外角）を1球ずつ変え、ポイントの前後を意識して打つ',
                coachNg: 'どのコースも同じポイントで無理やり引っ張る',
                buddyWatch: 'ボールを置く役はコースを変えながら「逆方向に強い打球が飛んだか」を見る',
                buddyVoice: '「ナイスコース打ち！」「逆方向強い！」'
              }
            }
          },
          continuous_tee: {
            name: '連続トス打撃（スイングの軌道と体力）',
            skillFocus: '続けて振っても崩れないスイングと、下半身から動くこと',
            steps: {
              1: {
                label: '段階1 基本：7割の力で、同じ軌道で10球',
                coachFocus: '力まず7割の力で、フィニッシュまで振り切ってすぐ次の構えに戻る。トス役は打者の斜め前、防球ネットの後ろからトスし、打者はネットに向けて打つ',
                coachNg: '振り終わりがふらつく／手打ちになってバットが下がる',
                buddyWatch: 'トス役は「打つ子が同じ構えに戻ったか」を見てから、次をトスする',
                buddyVoice: '「リズムいいよ！」「あと3球、振り切ろう！」'
              },
              2: {
                label: '段階2 テンポ：2秒に1球で続けて打つ',
                coachFocus: '2秒に1球のテンポで8球続けて打つ。疲れてきても腰の回転で打つ',
                coachNg: '後半になると頭が突っ込んでゴロばかりになる',
                buddyWatch: '次の打者は「後半でも頭の位置が動いていないか」を見て声をかける',
                buddyVoice: '「頭動いてない！」「ラスト2球、腰で打とう！」'
              },
              3: {
                label: '段階3 実戦形式：緩急をつけたトスを打つ',
                coachFocus: 'トス役が「普通のトス」と「山なりの遅いトス」を混ぜ、前足で我慢して打つ',
                coachNg: '遅いトスに体が前に泳いでしまう',
                buddyWatch: 'トス役は「遅いトスを我慢して引きつけて打てたか」をチェック',
                buddyVoice: '「ナイス我慢！」「引きつけて打てた！」'
              }
            }
          },
          bunt_control: {
            name: 'バントの構えと転がし方（三塁線・一塁線）',
            skillFocus: 'ひざのクッションとバットの角度',
            steps: {
              1: {
                label: '段階1 基本：バットは目の高さ、ひざで合わせる',
                coachFocus: 'バットを目線の高さに構え、手ではなく「ひざの曲げ伸ばし」で高さを合わせる。投げる役は防球ネットの後ろから軽く投げ、転がす方向に人を置かない',
                coachNg: 'バットを下げて手先でボールを押し出す',
                buddyWatch: '観察役は「バットを前に突き出さず、ひざで高さを合わせているか」を見る',
                buddyVoice: '「ひざ使えてる！」「勢い殺せた！」'
              },
              2: {
                label: '段階2 テンポ：投げる動きに合わせて素早く構える',
                coachFocus: '投げる子が足を上げた瞬間に、足の向きを変えて（ピボット）素早くバントの構えを作る',
                coachNg: 'ボールが来てから慌てて構える',
                buddyWatch: '次の順番の子は「ピッチャーが足を上げた瞬間に構えができているか」を見る',
                buddyVoice: '「構え早い！」「余裕あるよ！」'
              },
              3: {
                label: '段階3 実戦形式：三塁線・一塁線のコーンを狙って転がす',
                coachFocus: 'ライン際に置いたコーンの近くへ転がし、最初のバウンドをフェアゾーンに落とす',
                coachNg: '強い打球になってピッチャー正面へ転がる',
                buddyWatch: '全員で「コーンの近くにピタッと止まったか」を見て、止まったら拍手で盛り上げる',
                buddyVoice: '「ナイスコース！」「完璧な送りバント！」'
              }
            }
          },
          quick_throw_accuracy: {
            name: 'クイックスロー（相手の胸へ正確に）',
            skillFocus: '回転のよい送球と握り替えの速さ',
            steps: {
              1: {
                label: '段階1 基本：相手が胸に構えたグラブへ投げる',
                coachFocus: '10mの距離で、相手が構えたグラブ（胸の前）に真っ直ぐな回転で投げる',
                coachNg: 'ひじが下がってシュート回転する／相手が動かないと捕れない所に投げる',
                buddyWatch: '受ける子は胸の前にグラブを構え、「胸のグラブに入ったか」をすぐ伝える',
                buddyVoice: '「ド真ん中！」「今の回転キレイ！」'
              },
              2: {
                label: '段階2 テンポ：捕ってから1.5秒で投げる',
                coachFocus: '捕った瞬間から「1・2」でステップして投げる（投げるのは1人15球まで）',
                coachNg: '急ぎすぎてひじが下がり、コントロールが乱れる',
                buddyWatch: 'ペア同士で「急いでも相手の胸に届いているか」を確認し合う',
                buddyVoice: '「早いのに正確！」「ナイスコントロール！」'
              },
              3: {
                label: '段階3 実戦形式：10回の正確さとタイムを計る',
                coachFocus: 'ペアで10回投げ合い、相手の胸に入った回数とタイムを数える（やり直しはしない。投げるのは1人15球まで）',
                coachNg: '受ける子が片手で雑に捕ろうとして落とす',
                buddyWatch: 'ペア同士で「両手で捕って、すぐ投げよう」と声をかけ合う',
                buddyVoice: '「両手キャッチ！」「いいテンポ、あと3回！」'
              }
            }
          },
          lead_steal_reaction: {
            name: 'リードと帰塁・スタートの反応',
            skillFocus: '低い姿勢での重心移動と、一歩目の速さ',
            steps: {
              1: {
                label: '段階1 基本：サイドステップ3歩でリードし、帰塁する',
                coachFocus: '頭の高さを変えずにサイドステップ3歩（最初の目安）でリードし、合図で足から素早く帰塁する（頭から戻るのは、大会の決まりと指導者の確認があるときだけ）',
                coachNg: 'リード中にピョンピョン跳ねて頭が上下する',
                buddyWatch: '待っている子は「リード中に頭の位置が上下していないか」を見る',
                buddyVoice: '「姿勢低い！」「帰塁速い！」'
              },
              2: {
                label: '段階2 テンポ：投手役の動きを見てスタート',
                coachFocus: 'コーチ（投手役）の肩の向きを見て、牽制なら帰塁、投球なら二塁へスタートする',
                coachNg: 'スタートの瞬間に一度伸び上がってから走り出す',
                buddyWatch: '観察役は「スタートの一歩目で頭が低く前に出ているか」を見る',
                buddyVoice: '「一歩目速い！」「低いスタートいいよ！」'
              },
              3: {
                label: '段階3 実戦形式：第2リードから打球を見て判断',
                coachFocus: '投球に合わせて第2リードを取り、ゴロならスタート、ライナーなら戻る',
                coachNg: '打球を見ずに走り出してしまう',
                buddyWatch: '待っている子がコーチャー役になり、「ライナーバック！」「ゴー！」と声を出す',
                buddyVoice: '「ナイス判断！」「コーチャーの声聞こえた！」'
              }
            }
          },
          baserunning_turn: {
            name: 'ベースランニング（ふくらみ方・ベースの踏み方）',
            skillFocus: 'スピードを落とさない走り方と、ベースの踏み方',
            steps: {
              1: {
                label: '段階1 基本：手前からふくらみ、内側の角を踏む',
                coachFocus: 'ベースの3歩ほど手前（目安。足の速さで変える）から外へふくらみ、ベースの「内側の角」を踏んで（左足で踏めるとよい）最短距離を走る',
                coachNg: 'ベースに向かって直線で走り、大きく外へふくらんでしまう',
                buddyWatch: '待っている子は「ベースの手前からふくらめているか」を見る',
                buddyVoice: '「ふくらみ完璧！」「スピード落ちてない！」'
              },
              2: {
                label: '段階2 テンポ：駆け抜けかターンか、指示にすぐ反応',
                coachFocus: '打席から全力で走り、ベース手前のコーチの指示（駆け抜け／ターン）にすぐ反応する',
                coachNg: 'ベースを踏む前に減速してしまう',
                buddyWatch: 'ベンチ側の子は「ベースを通過するまで全力が緩んでいないか」を見る',
                buddyVoice: '「最後まで全力！」「ナイスターン！」'
              },
              3: {
                label: '段階3 実戦形式：2人同時スタートの追いかけ走塁',
                coachFocus: '一塁と三塁から同時にスタートし、次の塁を狙う気持ちで塁を回る',
                coachNg: 'ベースを踏むときに下を向いて、バランスを崩す',
                buddyWatch: 'チーム全員で「ナイスラン！」と手拍子・声かけで本番の雰囲気を作る',
                buddyVoice: '「ナイスラン！」「次の塁狙えてる！」'
              }
            }
          },
          bullpen_pitch: {
            name: '球数を決めたブルペン投球',
            skillFocus: '決めた球数の中で、同じフォームで投げきること',
            steps: {
              1: {
                label: '段階1 基本：球数を決めて、構えたミットへ投げる',
                coachFocus: '投げる前に、学年・前日までの投球・次の試合の予定を見て1人の球数を決め（例：高学年で20球。大会の上限を練習の目標にしない）、捕手が構えたミットへ同じフォームで投げる',
                coachNg: '球数を数えずに投げ続ける／力んで腕だけで投げる',
                buddyWatch: '次に投げる子が球数を数え、10球ごとと残り5球で声に出して知らせる',
                buddyVoice: '「ナイスボール！」「あと5球！」'
              },
              2: {
                label: '段階2 テンポ：同じリズムで投げる',
                coachFocus: '返球を受けたら、同じリズムで次を投げる。球数は段階1より増やさない',
                coachNg: '間をあけずに急いで投げ、フォームが崩れる',
                buddyWatch: '捕手は「ミットを動かさずに捕れたか」を1球ごとに伝える',
                buddyVoice: '「リズムいいよ！」「今のフォーム同じ！」'
              },
              3: {
                label: '段階3 実戦形式：カウントを決めて投げる',
                coachFocus: '捕手がカウント（例：1ボール2ストライク）を言ってから投げる。球数は段階1より増やさない',
                coachNg: 'ボールが続くと、置きにいって腕がゆるむ',
                buddyWatch: '次に投げる子が審判役になり、ストライクかボールかを声で言う',
                buddyVoice: '「ストライク！」「いいところ来てる！」'
              }
            }
          },
          catcher_blocking: {
            name: '捕手のキャッチング・ブロッキング',
            skillFocus: 'ミットの構えと、ワンバウンドを体で止めること',
            steps: {
              1: {
                label: '段階1 基本：低く構え、ミットを止めて捕る',
                coachFocus: '防具（マスク・ヘルメット・プロテクター・レガース・ファウルカップ）を着けて低く構え、近い距離から投げてもらったボールを、ミットを動かさずに捕る（捕ったら1秒止める）',
                coachNg: '捕る瞬間にミットが下や外へ流れる',
                buddyWatch: '投げる役は「捕ったあと、ミットが止まっているか」を見る',
                buddyVoice: '「ミット止まった！」「いい構え！」'
              },
              2: {
                label: '段階2 テンポ：ワンバウンドを体で止める',
                coachFocus: '近い距離からの柔らかいボールのワンバウンドを、あごを引き、背中を丸め、ひざを地面について、ひざの間をミットでふさいで体の正面で止め、前に落とす',
                coachNg: 'ミットだけで捕りにいき、ボールが後ろへそれる',
                buddyWatch: '待っている子は「ボールが体の前に落ちたか」を見る',
                buddyVoice: '「ナイスストップ！」「前に落ちた！」'
              },
              3: {
                label: '段階3 実戦形式：左右のワンバウンドを止める',
                coachFocus: '左右に来るワンバウンドに、足を斜め前に出して体ごと回り込み、前に落とす',
                coachNg: '横を向いたまま止め、ボールが横にはねる',
                buddyWatch: '投げる役は「止めたあと、すぐボールを拾えたか」を見る',
                buddyVoice: '「ナイスブロック！」「すぐ拾えた！」'
              }
            }
          },
          pitcher_pickoff_fielding: {
            name: '投手のけん制・フィールディング',
            skillFocus: '投げ終わりの守備の形と、一塁けん制の足の運び',
            steps: {
              1: {
                label: '段階1 基本：投げ終わりに守備の形をつくる',
                coachFocus: 'ボールを持たずに投げる動き（シャドー）をして、投げ終わりにすぐ両足を開き、グラブを前に出して守備の形をつくる',
                coachNg: '投げ終わりに体が一塁側へ流れたまま止まる',
                buddyWatch: 'ペアの子は「投げ終わってすぐ、グラブが前に出ているか」を見る',
                buddyVoice: '「形できてる！」「グラブ前！」'
              },
              2: {
                label: '段階2 テンポ：一塁へのけん制（足の運び）',
                coachFocus: 'セットの姿勢から、一塁の方へ足を踏み出してけん制する。近い距離で、強く投げなくてよい',
                coachNg: '一塁へ足を踏み出す前に投げる／肩だけ回して投げる',
                buddyWatch: '一塁役の子は「投げる前に、足が一塁の方へ出ていたか」を見る',
                buddyVoice: '「足出てる！」「ナイスけん制！」'
              },
              3: {
                label: '段階3 実戦形式：投手前のゴロを捕って一塁へ',
                coachFocus: 'コーチが転がした投手前のゴロを捕り、一塁へ足を踏み出して投げる。1人の本数を決めておく（例：5本）',
                coachNg: '捕ってから足を出さずに、体の向きだけで投げる',
                buddyWatch: '一塁役の子は「送球が胸に来たか」を伝える',
                buddyVoice: '「ナイスフィールディング！」「胸に来た！」'
              }
            }
          },
          ball_around_infield: {
            name: 'ボール回し（内野）',
            skillFocus: '捕ってから投げるまでの速さと、塁に入る足の運び',
            steps: {
              1: {
                label: '段階1 基本：塁に入って、胸へ投げる',
                coachFocus: '各塁に1人ずつ入り、塁に足をつけて捕り、次の塁の子の胸へ投げる（近い距離でよい）',
                coachNg: '塁に入る前に捕りにいき、足が塁から離れる／山なりの送球になる',
                buddyWatch: '待っている子は「受ける子の胸に届いたか」を見る',
                buddyVoice: '「胸に来た！」「ナイス送球！」'
              },
              2: {
                label: '段階2 テンポ：回る向きを変えて、速く回す',
                coachFocus: '合図で回る向き（右回り・左回り）を変え、捕ってから「1・2」で投げる。1周のタイムを計る',
                coachNg: '急いで握り替えが終わる前に投げ、送球がそれる',
                buddyWatch: '待っている子は1周のタイムを読み上げる',
                buddyVoice: '「1・2速い！」「タイム縮んだ！」'
              },
              3: {
                label: '段階3 実戦形式：タッチとカバーを入れて回す',
                coachFocus: '【高学年向け】捕ったらその場でタッチの形（走者に触る動き）を入れてから次へ投げる。投げたあとは、送球がそれたときに備えて、投げた先の塁の後ろへ回る',
                coachNg: 'タッチの形を取らずにすぐ投げる／投げたあと止まって見ている',
                buddyWatch: '待っている子は「投げたあと、カバーへ走れたか」を見る',
                buddyVoice: '「ナイスタッチ！」「カバー速い！」'
              }
            }
          },
          rundown: {
            name: '挟殺プレー（ランダウン）',
            skillFocus: '走者を前の塁へ追い込み、少ない送球でアウトにすること',
            steps: {
              1: {
                label: '段階1 基本：ボールを見せて走者を追う',
                coachFocus: '2つの塁の間で、ボールを投げる手で高く持って見せながら、走者役を前の塁の方へ全力で追う',
                coachNg: 'ボールをグラブに入れたまま追う／投げるふりを何度もする',
                buddyWatch: '待っている子は「ボールが相手に見えていたか」を見る',
                buddyVoice: '「ボール見えてる！」「全力で追えた！」'
              },
              2: {
                label: '段階2 テンポ：1回の送球でアウトにする',
                coachFocus: '受ける子が「今！」と声を出したら投げ、受けた子がすぐタッチする。投げた子は、受けた子の後ろへ回る。タッチは走者の体に強く当てない',
                coachNg: '走者の真後ろから投げ、走者に当たる／声より先に投げる',
                buddyWatch: '待っている子は「何回の送球でアウトにできたか」を数える',
                buddyVoice: '「今！」「1回でアウト！」'
              },
              3: {
                label: '段階3 実戦形式：前の塁へ追い込み、2回以内でアウト',
                coachFocus: '【高学年向け】走者役も本気で走る。走者を前の塁へ追い込みながら、送球は2回以内でアウトにする。送球の通り道（内側・外側）を声で決め、走者と重ならないようにする',
                coachNg: '何度も投げ合って、走者に次の塁へ進まれる',
                buddyWatch: '待っている子が送球の回数を声に出して数える',
                buddyVoice: '「内側！」「2回でアウト！」'
              }
            }
          },
          bunt_defense: {
            name: 'バント処理（投手・一塁・三塁の連係）',
            skillFocus: '誰が捕るかを声で決め、正確に送球すること',
            steps: {
              1: {
                label: '段階1 基本：決めた子が捕って、一塁へ',
                coachFocus: 'コーチが手で転がしたボールを、先に決めた子（投手・一塁・三塁）が両手で捕り、一塁へ足を踏み出して投げる',
                coachNg: '片手で拾いにいってボールをこぼす／足を出さずに投げる',
                buddyWatch: '一塁に入る子は「送球が胸に来たか」を伝える',
                buddyVoice: '「胸に来た！」「ナイス処理！」'
              },
              2: {
                label: '段階2 テンポ：声で捕る子を決める',
                coachFocus: '転がった向きを見て、捕る子が「オーライ！」、ほかの子が「一つ！」と送球先を声で伝える。一塁へは二塁手（いなければコーチ）がカバーに入る。三塁手が前に出たら三塁には遊撃手が、捕手が前に出たら本塁には投手（いなければコーチ）が入る',
                coachNg: '2人が同じボールを捕りにいってぶつかる／声が出ないまま捕る',
                buddyWatch: '待っている子は「捕る前に声が出ていたか」を見る',
                buddyVoice: '「オーライ！」「一つ！」'
              },
              3: {
                label: '段階3 実戦形式：送球先を声で選ぶ',
                coachFocus: '【高学年向け】走者を一塁（または一・二塁）に置く。捕手役が「一つ」「二つ」「三つ」と送球先を声で指示し、捕った子はその塁へ投げる。1人の本数を決めておく（例：5本）',
                coachNg: '送球先を聞かずに、いつも一塁へ投げる',
                buddyWatch: '待っている子は「捕手の声どおりの塁へ投げたか」を見る',
                buddyVoice: '「ナイス判断！」「声どおり！」'
              }
            }
          },
          cushion_ball: {
            name: 'クッションボールの処理と返球',
            skillFocus: 'フェンスで跳ね返ったボールに先回りして捕り、中継へすぐ返すこと',
            steps: {
              1: {
                label: '段階1 基本：はね返る位置へ先回りする',
                coachFocus: 'コーチがフェンス（ネット）に当てたボールに、はね返ってくる位置へ先回りし、体の正面で捕る',
                coachNg: 'フェンスまで走り込み、はね返ったボールに追い越される',
                buddyWatch: 'ペアの子は「フェンスの手前で止まって待てたか」を見る',
                buddyVoice: '「先回りできた！」「正面で捕れた！」'
              },
              2: {
                label: '段階2 テンポ：捕ってすぐ、中継役へ返す',
                coachFocus: '捕ったらグラブ側の足を踏み出して中継役へ体を向け、すぐ投げる。中継役は両手を上げて呼ぶ',
                coachNg: '捕ってから体の向きを変えるのが遅い／中継役を見ずに投げる',
                buddyWatch: '中継役の子は「胸に返ってきたか」を伝える',
                buddyVoice: '「返球速い！」「中継に届いた！」'
              },
              3: {
                label: '段階3 実戦形式：当たる所を変え、二塁打を防ぐ',
                coachFocus: '【高学年向け】コーチが当てる場所と強さを毎回変え、打者走者役が二塁を狙って走る。走者より先に、中継を通して二塁へ返す（前の塁に走者を置くときは、中継役の声で返す塁を決める）',
                coachNg: 'はね返りを読み違えて、後ろへそらす',
                buddyWatch: '待っている子は「走者より先に二塁へ返ったか」を判定する',
                buddyVoice: '「アウト！」「読み完璧！」'
              }
            }
          },
          catcher_throw_second: {
            name: '捕手の二塁送球',
            skillFocus: '捕ってから投げるまでの速さと、二塁への正確な送球',
            steps: {
              1: {
                label: '段階1 基本：捕ってから投げる形まで（投げない）',
                coachFocus: '防具を着けて構え、投げてもらったボールを捕ったら、投げる手に握り替えながら小さく足を運び、投げる形で止める（ここでは投げない）',
                coachNg: '捕ってから立ち上がるまでに、足を大きく動かす',
                buddyWatch: '投げる役は「握り替えと足の運びが一緒に動いたか」を見る',
                buddyVoice: '「握り替え速い！」「足が小さい！」'
              },
              2: {
                label: '段階2 テンポ：近い距離で、二塁の方向へ投げる',
                coachFocus: '本塁と二塁の半分くらいの距離に受ける子を置き、捕ってから「1・2・3」のリズムで投げる。1人の本数を決めておく（例：10本）',
                coachNg: '急いで腕だけで投げ、山なりや引っかけた送球になる',
                buddyWatch: '受ける子は「胸に来たか」を1本ごとに伝える',
                buddyVoice: '「1・2・3速い！」「胸に来た！」'
              },
              3: {
                label: '段階3 実戦形式：本塁から二塁へ、走者をつけて',
                coachFocus: '【高学年向け】本塁から二塁へ投げる。一塁走者役がスタートし、二塁に入った子（ショートかセカンド。投げる前に決める）がタッチする。センター役は二塁の後ろへ回る。ワンバウンドでもよいので、低く強く投げる。1人の本数を決めておく（例：5本）',
                coachNg: '高く浮いた送球になり、タッチが遅れる',
                buddyWatch: '待っている子が「アウト・セーフ」を判定する',
                buddyVoice: '「アウト！」「低く強い！」'
              }
            }
          },
          first_base_run: {
            name: '一塁駆け抜けとベースの踏み方',
            skillFocus: 'スピードを落とさずに一塁を駆け抜けることと、ベースの踏み方',
            steps: {
              1: {
                label: '段階1 基本：ベースの手前側を踏んで駆け抜ける',
                coachFocus: '打つ形から走り出し、一塁ベースの手前側（本塁に近い側）を踏んで、そのまま5歩以上まっすぐ駆け抜ける',
                coachNg: 'ベースの手前で速さを落とす／ベースの上で跳ぶ',
                buddyWatch: '待っている子は「ベースの手前で速さが落ちていないか」を見る',
                buddyVoice: '「最後まで全力！」「駆け抜けた！」'
              },
              2: {
                label: '段階2 テンポ：駆け抜けたら、すぐ右を見る',
                coachFocus: '駆け抜けたら、走りながらすぐ右（ファウルグラウンド側）を見て、送球がそれていないかを確かめ、ファウルグラウンド側で止まる',
                coachNg: '駆け抜けたあと、下を向いたまま止まる',
                buddyWatch: 'ペアの子は「駆け抜けたあと、右を見たか」を見る',
                buddyVoice: '「右見た！」「ナイスラン！」'
              },
              3: {
                label: '段階3 実戦形式：コーチャーの声で、駆け抜けか二塁か',
                coachFocus: '【高学年向け】一塁コーチャー役が「駆け抜け！」「回れ！」と声を出す。「回れ」のときはベースの手前からふくらみ、ベースの内側の角を踏んで二塁を狙う',
                coachNg: 'コーチャーの声を聞かずに、いつも同じ走り方をする',
                buddyWatch: '待っている子がコーチャー役になり、声を出す',
                buddyVoice: '「駆け抜け！」「回れ！」'
              }
            }
          }
        }
      }
    };
    // 今の画面の言語の表（段階4で言語を選べるようにする。今は日本語だけ）
    // 言語（段階4a）：入口ページの <html lang> と langs.js の一覧から選ぶ。langs.js が読めないときは日本語
    const CS_LANG_LIST = (Array.isArray(window.CS_LANGS) && window.CS_LANGS.length) ? window.CS_LANGS
      : [{ code: 'ja', label: '日本語', segment: '', storagePrefix: 'coachsync_', share: 'line', paper: 'a4', bd: '/BaseballDecode/', parse: 'ja', text: null, ui: null }];
    const PAGE_LANG = String(document.documentElement.lang || 'ja').toLowerCase().split('-')[0];
    const LANG_ENTRY = CS_LANG_LIST.find(x => x.code === PAGE_LANG) || CS_LANG_LIST[0];
    // その言語の表（data/<言語>/text.js）を日本語の表に重ねる。欠けた所は日本語を使い、CS_TEXT_MISSING に記録する（テストで落とす）
    window.CS_TEXT_MISSING = window.CS_TEXT_MISSING || [];
    function overlayText(base, over, path) {
      if (Array.isArray(base)) return base.map((v, i) => overlayText(v, over && over[i], path + '.' + i));
      if (base && typeof base === 'object') {
        const o = {};
        for (const k of Object.keys(base)) o[k] = overlayText(base[k], over && over[k], path ? path + '.' + k : k);
        return o;
      }
      if (over === undefined || over === null || over === '') { window.CS_TEXT_MISSING.push(path); return base; }
      return over;
    }
    if (LANG_ENTRY.code !== 'ja') CS_TEXT[LANG_ENTRY.code] = overlayText(CS_TEXT.ja, (LANG_ENTRY.text && window[LANG_ENTRY.text]) || {}, '');
    const TX = CS_TEXT[LANG_ENTRY.code] || CS_TEXT.ja;
    // 利用者が入れた班分けメンバー・コーチ名を読み分ける決まり（言語ごと。段階4a）
    //   groupHead：行の見出しが班・組の名前か（人の名前でないか）。groupWord：見出しに班・組の言葉が入っているか
    //   countOnly：人数だけの字（「4名」など。名前として数えない）。coachTitle：コーチ名から外す呼び名（「〇〇コーチ」の「コーチ」など）
    const MEMBER_PARSE = {
      ja: { groupHead: /^[A-Za-zＡ-Ｚ0-9０-９一-龠ぁ-んァ-ヶー]{0,8}[班組級]$/, groupWord: /[班組級]$/, countOnly: /^[0-9０-９]+名?$/, coachTitle: /\s*(コーチ|監督|さん|先生)$/ },
      en: { groupHead: /^(?:(?:group|team|squad|level|station)\s*[A-Za-z0-9]{0,3}|[A-Za-z0-9-]{1,12}\s+(?:group|team|squad|level))$/i, groupWord: /\b(?:group|team|squad|level|station)\b/i, countOnly: /^[0-9]+(?:\s*(?:players?|kids?))?$/i, word: true, coachTitle: /^(?:coach|mr\.?|ms\.?|mrs\.?)\s+|\s+coach$/i },
      es: { groupHead: /^(?:(?:grupo|equipo|nivel|estación)\s*[A-Za-z0-9]{0,3}|(?:grupo|equipo|nivel)\s+[A-Za-zÁÉÍÓÚáéíóúñ0-9-]{1,12})$/i, groupWord: /\b(?:grupo|equipo|nivel|estación)\b/i, countOnly: /^[0-9]+(?:\s*(?:jugador(?:es|as?)?|niñ[oa]s?|integrantes?))?$/i, word: true, coachTitle: /^(?:coach|entrenador(?:a)?|profe(?:sor(?:a)?)?|sr\.?|sra\.?)\s+|\s+coach$/i }
    };
    const MP = MEMBER_PARSE[LANG_ENTRY.parse] || MEMBER_PARSE.ja;
    // 保存日時の表示（その言語の形）
    function savedAtText(ms) {
      try { return new Date(ms).toLocaleString(LANG_ENTRY.code === 'ja' ? 'ja-JP' : LANG_ENTRY.code, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; }
    }
    function txFill(t, vars) { return String(t).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m)); }

    // =========================================================================
    // 画面の文言（CoachSync/I18N.md 段階3）
    // UI_STRINGS.ja が原本。key は「近くの要素の id ＋ 番号」。言語ごとに同じ key の表を持つ。
    // 表にない key は CS_UI_MISSING_STRINGS に記録し（テストで落とす）、日本語を出す。
    // 段階3a：入口の HTML の文。HTML に data-i18n（文の key。要素の中の日本語の文ごとに1つ）・
    // data-i18n-attr（「属性:key」を ; でつなぐ）を付け、applyStaticStrings() で表の文に置きかえる。
    // =========================================================================
    const UI_STRINGS = {
      ja: {
        'pre-add.1': 'ウォームアップ',
        'pre-add.2': 'ランニング',
        'pre-add.3': 'キャッチボール',
        'pre-add.4': 'シートノック',
        'post-add.1': 'ベースランニング',
        'post-add.2': 'クールダウン',
        'post-add.3': 'グラウンド整備',
        'overall-theme.1': '例：スピードの中で正確に処理する（捕ってから投げるまでを早く）',
        'group-members.1': '例：\nA班（4名）：たろう、けんた、ゆうと、そうた\nB班（4名）：はるき、りく、あおい、みなと\nC班（4名）：だいち、れん、いつき、ひなた',
        'rating-buttons.1': '今日の練習の評価',
        'reflection-note.1': '練習後に記録：選手同士の声かけは機能したか？次回どの班を段階2へ上げるか？',
        'pre-candidates.1': 'ウォームアップ',
        'pre-candidates.2': 'ランニング',
        'pre-candidates.3': 'キャッチボール',
        'pre-candidates.4': 'シートノック',
        'pre-candidates.5': 'グラウンド整備',
        'post-candidates.1': 'ベースランニング',
        'post-candidates.2': 'クールダウン',
        'post-candidates.3': 'グラウンド整備',
        'briefing-modal.1': 'A4 1枚ブリーフィングシート プレビュー',
        'briefing-sheet-container.1': '閉じる',
        'ai-modal.1': '閉じる',
        'ai-players.1': '例：14',
        'ai-coaches.1': '例：3',
        'ai-ground.1': '例：学校の校庭',
        'ai-ground-list.1': '学校の校庭',
        'ai-ground-list.2': '野球場1面',
        'ai-ground-list.3': '野球場の半面',
        'ai-ground-list.4': '河川敷のグラウンド',
        'ai-ask.1': '例：待ち時間を減らしたい／低学年が飽きないようにしたい',
        'sample-modal.1': '閉じる',
        'bd-group.1': '足す班',
        'saved-modal.1': '保存済みの練習プラン・振り返り履歴',
        'saved-modal.2': '閉じる',
        'cs-head.1': '少年野球 同時並行プランナー',
        'save-btn.1': '保存',
        'cs-head.2': '練習前日に「コーチの統一基準」と「選手の声かけ」を設計し、1枚シートで共有',
        'cs-head.3': 'AIに相談',
        'menu-share-btn.1': '共有・出力',
        'menu-share.1': 'LINE用の文をコピー',
        'menu-share.2': 'A4ブリーフィング出力',
        'menu-more-btn.1': 'その他',
        'menu-more.1': 'サンプルを選ぶ',
        'menu-more.2': '保存履歴・振り返り',
        'menu-more.3': '使い方ページ',
        'start-sample.1': 'サンプルから始める',
        'start-sample.2': 'はじめての方へ ›',
        'storage-banner-clear.1': '読めないデータを消す…',
        'page.1': '練習の枠組み＆コーチ間の「全体テーマ」設定',
        'page.2': '練習日',
        'page.3': '開始時刻',
        'layout-label.1': '練習の方式',
        'layout-seg.1': 'ローテーション',
        'layout-seg.2': 'ポジション別',
        'layout-seg.3': 'レベル別',
        'layout-modes.1': '：班が、ステーション（場所とメニュー）を順に回る',
        'layout-modes.2': 'ローテーション',
        'layout-modes.3': '：バッテリー・内野・外野などの組に分かれる',
        'layout-modes.4': 'ポジション別',
        'layout-modes.5': '：上達度で組に分かれ、組ごとに段階を変える',
        'layout-modes.6': 'レベル別',
        'station-count-wrap.1': '班の数',
        'station-count.1': '2班（2ローテ）',
        'station-count.2': '3班（3ローテ）',
        'station-count.3': '4班（4ローテ）',
        'group-count-wrap.1': '組の数',
        'group-count.1': '2組',
        'group-count.2': '3組',
        'group-count.3': '4組',
        'total-label.1': '分かれて練習する時間',
        'total-minutes.1': '30分',
        'total-minutes.2': '45分（標準）',
        'total-minutes.3': '60分',
        'total-minutes.4': '75分',
        'total-minutes.5': '90分',
        'flow-inputs.1': '全体の時間（',
        'flow-inputs.2': 'の前後）',
        'flow-inputs.3': 'ローテ',
        'flow-inputs.4': '分かれて練習する前と後に、全員でやる時間です。時刻は自動で出ます。',
        'flow-inputs.5': '全体練習（前）',
        'pre-head.1': 'メニュー名',
        'pre-head.2': '分',
        'pre-add.5': '＋ ウォームアップ',
        'pre-add.6': '＋ ランニング',
        'pre-add.7': '＋ キャッチボール',
        'pre-add.8': '＋ シートノック',
        'pre-add.9': '＋ 自由に書く',
        'flow-inputs.6': '集合（',
        'flow-inputs.7': '前）',
        'flow-inputs.8': 'ローテ',
        'flow-inputs.9': '全体テーマと',
        'flow-inputs.10': 'を伝える',
        'flow-inputs.11': '班分け',
        'flow-inputs.12': '分（0で出さない）',
        'flow-inputs.13': '全体練習（後）',
        'flow-inputs.14': '分かれて練習した後、集合（後）・まとめの前にやります。',
        'post-head.1': 'メニュー名',
        'post-head.2': '分',
        'post-add.4': '＋ ベースランニング',
        'post-add.5': '＋ クールダウン',
        'post-add.6': '＋ グラウンド整備',
        'post-add.7': '＋ 自由に書く',
        'flow-inputs.15': '集合（',
        'flow-inputs.16': '後）・まとめ',
        'flow-inputs.17': 'ローテ',
        'flow-inputs.18': '全体テーマに沿って振り返る',
        'flow-inputs.19': '分（0で出さない）',
        'page.4': '今日の全体テーマ（分散するコーチ全員の共通目標）',
        'page.5': '+ スピード＆正確性',
        'page.6': '+ 一歩目＆声かけ',
        'page.7': '+ 攻めの姿勢',
        'pos-bar.1': '（ローテなし）。組ごとの合計：',
        'pos-bar.2': '持ち時間',
        'pos-bar.3': '分',
        'pos-bar-name.1': 'ポジション別',
        'rot-bar.1': '1ローテ',
        'rot-bar.2': '分',
        'rot-bar.3': '（移動・給水の2分ほども、1ローテの時間に含みます）',
        'flow-timetable.1': '練習の流れ（時刻つき）',
        'ai-after-btn.1': 'この練習計画をAIに相談する',
        'page.8': 'グラウンド配置＆エリア重複チェック',
        'safety-badge.1': 'エリア重複なし',
        'field-svg.1': 'バックネット・ベンチ側',
        'safety-message.1': '※ 各ステーションの場所を変更すると、上の図に自動配置され、同じエリアの重複を検知します。',
        'safety-note.1': '※打球方向や打球の飛距離による交錯は判定しません。実際の練習前に、周囲の安全を確認してください。',
        'board-title.1': 'ステーション設計ボード（各ステーションのメニュー・統一基準・声かけ）',
        'board-desc-pos.1': '組ごとに、ドリルを上から順にやります（ローテなし）。',
        'board-desc-pos.2': '分数を入れると時刻が出ます。各ドリルの「段階・指導ポイント・声かけ」を開くと、段階の切り替えと文の書き直しができます。',
        'board-desc-level.1': 'ドリルを足したときの段階は、組の順に3・2・1になります。',
        'board-desc-rot.1': '各班が同じ時間に別々のステーションで練習し、時間ごとに次のステーションへ回ります。',
        'board-desc-rot.2': 'を切り替えると、指導ポイントや声かけが次の段階の文に変わります。',
        'board-desc-rot.3': '「段階」',
        'page.9': '・メンバーメモ（任意・シートに掲載）',
        'page.10': '班分け',
        'members-note.1': '1つの班は3〜5人が目安です。多いときは、同じメニューを2か所に分けると待ち時間が減ります。',
        'page.11': '練習後の振り返り・次回への申し送り',
        'rating-buttons.2': '◎ 狙い通り',
        'rating-buttons.3': '○ おおむね良好',
        'rating-buttons.4': '△ 次回も継続',
        'page.12': '保存したプランは、この端末のブラウザ（localStorage）にだけ残ります。外に出るのは、「LINE用の文をコピー」でコピーした文を自分で貼ったときと、印刷したときだけです。手順やよくある質問は',
        'page.13': 'にまとめています。',
        'page.14': '使い方ページ',
        'briefing-sheet-container.2': 'A4 1枚ブリーフィングシート プレビュー',
        'briefing-sheet-container.3': '（印刷してバインダーに挟むか、スクショで共有）',
        'briefing-sheet-container.4': 'LINE用の文をコピー',
        'briefing-sheet-container.5': '印刷 / PDF保存',
        'briefing-sheet-container.6': 'メンバー名を載せない',
        'briefing-sheet-container.7': 'SNSに載せるときは、子どもの名前が出ないようにしましょう。',
        'ai-title.1': 'AIに練習計画を相談する',
        'ai-modal.2': '今の練習計画から、AIへの質問文を作ります。時間の配分・待ち時間・内容の難しさ・場所と動線・テーマとのずれを見直して、見落としを挙げてもらう文です。このアプリからAIには送りません。コピーして、使っているAIアプリに貼り付けてください。',
        'ai-modal.3': '⚠️ 肩やひじに痛み・違和感がある選手は、AIに相談せず、投げさせないでください。',
        'ai-modal.4': 'わかる範囲で入れてください（空欄は「不明」と書きます。保存はしません）',
        'ai-modal.5': '学年',
        'ai-grade.1': '選ばない',
        'ai-grade.2': '低学年',
        'ai-grade.3': '高学年',
        'ai-grade.4': '中学生',
        'ai-grade.5': '混在',
        'ai-modal.6': '人数（選手）',
        'ai-modal.7': 'コーチの人数',
        'ai-modal.8': 'グラウンドの広さ',
        'ai-modal.9': '相談したいこと（自由に）',
        'ai-modal.10': 'メンバーの名前を伏せる（コーチは「コーチA」、選手は人数だけ）',
        'ai-modal.11': '質問文（このまま直せます。上の項目を変えると作り直します）',
        'ai-modal.12': '質問文をコピーして、AIアプリに送る',
        'sample-title.1': 'サンプルを選ぶ',
        'sample-modal.2': '選ぶと、今の画面の内容がサンプルに置きかわります。中身はあとから自由に変えられます。',
        'confirm-cancel.1': 'やめる',
        'bd-title.1': 'BaseballDecodeから届いたドリル',
        'bd-group-wrap.1': '足す班',
        'bd-cancel.1': '足さない',
        'bd-ok.1': 'この班に足す',
        'saved-modal.3': '保存済みの練習プラン・振り返り履歴',
        // 段階3b：画面を作る文・知らせ・確認・保存の文・時間の表示（key は「関数の名前.番号」）
        'FIT_LABELS.1': 'バッテリー',
        'FIT_LABELS.2': '内野',
        'FIT_LABELS.3': '外野',
        'FIT_LABELS.4': '全員',
        'STEP_TITLES.1': '段階1 基本',
        'STEP_TITLES.2': '段階2 テンポ',
        'STEP_TITLES.3': '段階3 実戦形式',
        'PITCHER_WARN.1': '肩やひじに痛み・違和感がある選手は、投げさせないでください。',
        'layoutName.1': 'レベル別',
        'layoutName.2': 'ポジション別',
        'warnLabel.1': '投手',
        'warnLabel.2': '投げる選手',
        'groupName.1': '組{v}',
        'fitsLabel.1': '・',
        'normalizeGroup.1': '組{v}',
        'groupSumText.1': '合計{sum}分。持ち時間（{totalMinutes}分）を{over}分超えています',
        'groupSumText.2': '（あと{left}分）',
        'groupSumText.3': '合計{sum}分 / 持ち時間 {totalMinutes}分{v}',
        'applySample.1': 'サンプル「{name}」を読み込みました',
        'applySample.2': 'レベル別のサンプルプラン（上級・中級・初級）を読み込みました',
        'applySample.3': 'ポジション別のサンプルプラン（バッテリー組・内野組・外野組）を読み込みました',
        'applySample.4': 'バランス重視のサンプルプラン（守備・打撃・走塁）を読み込みました',
        'chooseSample.1': '今の内容を置きかえますか？',
        'chooseSample.2': 'まだ保存していない変更があります。サンプル「{name}」を開くと、今の画面の内容（練習の枠・メニュー・振り返り）が置きかわります。置きかえた内容は元に戻せません。残すときは「やめる」を押して、先に上の「保存」で保存してください。',
        'chooseSample.3': '保存せずにサンプルを開く',
        'syncInputsFromState.1': '1組',
        'setThemePreset.1': '全体テーマを設定しました',
        'SAFETY_NOTE.1': '※打球方向や打球の飛距離による交錯は判定しません。実際の練習前に、周囲の安全を確認してください。',
        'REM_NOTE.1': '移動・給水や、まとめの前に使えます',
        'remText.1': '余り{rem}分（{REM_NOTE}）',
        'flowItemLabel.1': '{title}（{minutes}分）',
        'calculateSchedule.1': '組別練習',
        'calculateSchedule.2': 'ローテ',
        'calculateSchedule.3': '組分け',
        'calculateSchedule.4': '班分け',
        'calculateSchedule.5': '全体練習：{name}',
        'calculateSchedule.6': '全体練習',
        'calculateSchedule.7': '集合（{W}前）',
        'calculateSchedule.8': '全体テーマ「{theme}」と{split}を伝える',
        'calculateSchedule.9': '全体テーマと{split}を伝える',
        'calculateSchedule.10': '{layoutName}練習（{length}組・ローテなし）',
        'calculateSchedule.11': '・',
        'calculateSchedule.12': '{join}が、それぞれのドリルを順に',
        'calculateSchedule.13': '班別ローテーション（R1〜R{length}）',
        'calculateSchedule.14': '{perMin}分 × {length}ローテ',
        'calculateSchedule.15': '余り',
        'calculateSchedule.16': '全体練習（後）：{name}',
        'calculateSchedule.17': '全体練習',
        'calculateSchedule.18': '集合（{W}後）・まとめ',
        'calculateSchedule.19': '全体テーマ「{theme}」に沿って振り返る',
        'calculateSchedule.20': '全体テーマに沿って振り返る',
        'renderFlowTimetable.1': '{start}〜{end}（全体{totalAll}分）',
        'renderFlowTimetable.2': '終了（全体 {totalAll}分）',
        'FLOW_KIND.1': '全体練習（前）',
        'FLOW_KIND.2': '全体練習（後）',
        'renderFlowDrillInputs.1': 'メニュー名',
        'renderFlowDrillInputs.2': 'メニュー',
        'renderFlowDrillInputs.3': '（{length} / {MAX_PRE_DRILLS}個）',
        'renderTimetable.1': '{sum} / {totalMinutes}分',
        'rotBalanceResult.1': '⚠️ 肩肘注意',
        'rotBalanceResult.2': '送球負荷が高いメニューが{highArmCount}つ重なっています。ローテーションで連続投球になるため、1つを「打撃」または「走塁」に変えると肩肘を守れます。',
        'rotBalanceResult.3': '💡 構成ヒント',
        'rotBalanceResult.4': '全ステーションが「{v}」になっています。異なる要素（例：守備＋打撃＋走塁）を組み合わせると集中力が持続します。',
        'rotBalanceResult.5': '✅ 重なりなし（目安）',
        'rotBalanceResult.6': 'ドリルの目安では、運動・技術・肩肘の負荷が分かれています。実際の負担は、分数・回数・学年・前日までの投球で変わるので、選手の様子を見て決めてください。',
        'renderBalanceChecker.1': '全体負荷バランス自動診断',
        'renderBalanceChecker.2': '肩肘負荷:',
        'renderBalanceChecker.3': '運動量:',
        'posBalanceResult.1': '⚠️ 肩肘注意',
        'posBalanceResult.2': '{name}に、肩肘の負荷が高いメニュー（2以上）が{n}つ',
        'posBalanceResult.3': '{join}あります。同じ子が何度も投げることになるため、球数・本数を先に決め、合計が多くなりすぎないようにしてください。',
        'posBalanceResult.4': '💡 構成ヒント',
        'posBalanceResult.5': 'どの組にもドリルがありません。下のボードで、組ごとにドリルを足してください。',
        'posBalanceResult.6': '✅ 重なりなし（目安）',
        'posBalanceResult.7': 'ドリルの目安では、どの組でも肩肘の負荷が高いメニューが重なっていません。実際の負担は、分数・回数・学年・前日までの投球で変わります。',
        'renderPosBalance.1': '⚠️ 肩肘注意：',
        'renderPosBalance.2': '{escapeHtml}に、肩肘の負荷が高いメニュー（2以上）が{n}つ',
        'renderPosBalance.3': '{join}あります。同じ子が何度も投げることになるため、球数・本数を先に決め、合計が多くなりすぎないようにしてください。',
        'renderPosBalance.4': '💡 構成ヒント：',
        'renderPosBalance.5': 'どの組にもドリルがありません。下のボードで、組ごとにドリルを足してください。',
        'renderPosBalance.6': '✅ 重なりなし（目安）：',
        'renderPosBalance.7': 'ドリルの目安では、どの組でも肩肘の負荷が高いメニューが重なっていません。実際の負担は、分数・回数・学年・前日までの投球で変わります。',
        'renderPosBalance.8': '全体負荷バランス自動診断（{layoutName}）',
        'renderPosBalance.9': '肩肘負荷:',
        'renderPosBalance.10': '運動量:',
        'renderFieldMap.1': '⚠️ エリア重複あり',
        'renderFieldMap.2': '<strong class="text-ink">注意：</strong>同じエリアに複数の組が配置されています。打球や送球が交錯しないよう配置を分けるか、防球ネットを挟んでください。',
        'renderFieldMap.3': '<strong class="text-ink">注意：</strong>同じエリアに複数のステーションが配置されています。打球や送球が交錯しないよう配置を分けるか、防球ネットを挟んでください。',
        'renderFieldMap.6': '✅ エリア重複なし',
        'renderFieldMap.7': '各組が別々のエリアに配置されています（同じエリアの重複はありません）。',
        'renderFieldMap.8': '各ステーションが別々のエリアに配置されています（同じエリアの重複はありません）。',
        'renderStations.1': '守備',
        'renderStations.2': '打撃',
        'renderStations.3': '送球・捕球',
        'renderStations.4': '走塁・反応',
        'renderStations.5': 'バッテリー',
        'renderStations.6': '肩負荷: {repeat}{repeat2}',
        'renderStations.7': '担当コーチ',
        'renderStations.8': '例：田中コーチ',
        'renderStations.9': '配置エリア',
        'renderStations.10': '意図的練習ドリル（図鑑から選択）',
        'renderStations.11': 'メニュー名を微調整できます',
        'renderStations.12': '段階（レベルアップ）',
        'renderStations.13': '切り替えると文も変わります',
        'renderStations.14': 'コーチ陣の統一指導ポイント（1点集中）',
        'renderStations.15': '見逃さないNG例（全コーチ共通チェック）',
        'renderStations.16': '選手同士の声かけミッション',
        'renderStations.17': '待機中・ペア用',
        'renderStations.18': '観察するポイント（何を見るか）',
        'renderStations.19': '具体的な声かけワード例',
        'changeStationDrill.1': '{stationName}のメニューを更新しました',
        'changeStationStep.1': '{stationName}を段階{stepNum}の指導ポイントへ切り替えました',
        'applyLayoutUI.1': '「組」は場所を動かず、メニューを上から順に行います（ローテなし）。',
        'applyLayoutUI.2': '「班」は、時間ごとに次のステーションへ回ります（全員が全部のメニューをやります）。',
        'applyLayoutUI.3': '各組の持ち時間です。組ごとのドリルの合計が超えたら知らせます。',
        'applyLayoutUI.4': '班別ローテの合計です。班の数で割って1ローテの分数を出します。',
        'applyLayoutUI.5': '組別練習',
        'applyLayoutUI.6': 'ローテ',
        'applyLayoutUI.7': '組分け',
        'applyLayoutUI.8': '班分け',
        'applyLayoutUI.9': '{layoutName}ボード（組ごとのドリル・統一基準・声かけ）',
        'applyLayoutUI.10': 'ステーション設計ボード（各ステーションのメニュー・統一基準・声かけ）',
        'applyLayoutUI.11': '1つの組は3〜5人が目安です。多いときは、同じドリルを2か所に分けると待ち時間が減ります。',
        'applyLayoutUI.12': '1つの班は3〜5人が目安です。多いときは、同じメニューを2か所に分けると待ち時間が減ります。',
        'applyLayoutUI.13': '例：\nA班（4名）：たろう、けんた、ゆうと、そうた\nB班（4名）：はるき、りく、あおい、みなと\nC班（4名）：だいち、れん、いつき、ひなた',
        'applyLayoutUI.14': '例：\n上級（4名）：たろう、けんた、ゆうと、そうた\n中級（4名）：はるき、りく、あおい、みなと\n初級（4名）：だいち、れん、いつき、ひなた',
        'applyLayoutUI.15': '例：\nバッテリー組（3名）：たろう、けんた、ゆうと\n内野組（5名）：そうた、はるき、りく、あおい、みなと\n外野組（4名）：だいち、れん、いつき、ひなた',
        'setLayout.1': '方式を「ローテーション」にしました',
        'setLayout.2': '方式を「{layoutName}（ローテなし）」にしました',
        'drillOptionsFor.1': 'この組に向く（{v}）',
        'drillOptionsFor.2': '全員向け',
        'drillOptionsFor.3': 'ほかのドリル',
        'timeLabel.1': '（持ち時間を過ぎます）',
        'renderPosBoard.1': '{gname}の{v}番目',
        'renderPosBoard.2': 'BaseballDecodeより',
        'renderPosBoard.3': '<span class="cs-bd-src">BaseballDecodeより</span>',
        'renderPosBoard.4': '向いている組：{fitsLabel}',
        'renderPosBoard.5': '肩肘負荷 {repeat}{repeat2}',
        'renderPosBoard.6': '分',
        'renderPosBoard.7': '指導ポイント・声かけ',
        'renderPosBoard.8': 'メニュー名',
        'renderPosBoard.9': 'コーチ陣の統一指導ポイント',
        'renderPosBoard.10': '見逃さないNG例',
        'renderPosBoard.11': '観察するポイント（選手どうし）',
        'renderPosBoard.12': '声かけワード例',
        'renderPosBoard.13': '担当コーチ',
        'renderPosBoard.14': '例：田中コーチ',
        'renderPosBoard.15': '配置エリア',
        'renderPosBoard.16': '先に出すドリル（この組の向き）',
        'renderPosBoard.17': 'ドリル（上から順にやります）',
        'renderPosBoard.18': '<p class="cs-flow-note">ドリルがありません。「＋ ドリルを足す」で足してください。</p>',
        'renderPosBoard.19': '＋ ドリルを足す',
        'addGroupDrill.1': '段階{step}・',
        'addGroupDrill.2': '{groupName}に「{name}」（{v}{m}分）を足しました',
        'removeGroupDrill.1': '{groupName}から「{name}」を外しました',
        'moveGroupDrill.1': '上へ',
        'moveGroupDrill.2': '下へ',
        'changeGroupDrill.1': '{groupName}の{v}番目を「{customDrillName}」にしました',
        'changeGroupStep.1': '{groupName}の「{customDrillName}」を段階{n}の指導ポイントへ切り替えました',
        'qrSvg.1': 'CoachSyncを開くQRコード',
        'copyTextFallback.1': 'LINE用の文をコピーしました。LINEのトークに貼り付けて送ってください',
        'copyTextFallback.2': 'コピーに失敗しました。ブラウザの権限をご確認ください',
        'MSG_SAVE_FAIL.1': '保存できませんでした。端末の空き容量か、プライベートブラウズでないかを確かめてください。今の内容は画面に残っています。',
        'MSG_DELETE_FAIL.1': '削除できませんでした。端末の空き容量か、プライベートブラウズでないかを確かめてください。',
        'MSG_UNAVAILABLE.1': 'このブラウザでは、保存したプランを読み書きできません。プライベートブラウズやサイトデータの設定を確かめてください。',
        'MSG_BROKEN.1': '保存したプランのデータを読めませんでした。データは消さずに残してあり、そのあいだはプランを保存しません（上書きしないため）。必要な内容は「A4ブリーフィング出力」か「LINE用の文をコピー」で残してください。',
        'saveCurrentPlan.1': '保存しました。保存履歴の1件目です（全{length}件・最大{MAX_PLANS}件）',
        'saveCurrentPlan.2': '・',
        'saveCurrentPlan.3': '日付のないプラン',
        'saveCurrentPlan.4': '保存できるのは{n}件までです',
        'saveCurrentPlan.6': '保存すると、いちばん古いプラン（{label}）が消えます。消したプランは元に戻せません。',
        'saveCurrentPlan.8': '古いプランを消して保存する',
        'openSavedPlansModal.1': 'まだ保存されたプランはありません。',
        'openSavedPlansModal.2': '上の「保存」から記録できます。',
        'openSavedPlansModal.3': '{escapeHtml}（{savedLayoutLabel} / {escapeHtml2}分{flowExtraLabel}）',
        'openSavedPlansModal.4': '保存: {escapeHtml}',
        'openSavedPlansModal.5': 'テーマ：{escapeHtml}',
        'openSavedPlansModal.6': 'メニュー：{savedMenuLabel}',
        'openSavedPlansModal.7': '削除',
        'openSavedPlansModal.8': 'このプランを読み込む',
        'openSavedPlansModal.9': '読めないプランが1件あります（{v}件目）',
        'openSavedPlansModal.10': '削除',
        'flowExtraLabel.1': '＋ 前後{n}分',
        'savedLayoutLabel.1': 'ポジション別・{length}組',
        'savedLayoutLabel.2': 'レベル別・{length}組',
        'savedLayoutLabel.3': '{escapeHtml}班',
        'savedMenuLabel.1': '（段階{step}）',
        'savedMenuLabel.2': 'なし',
        'savedMenuLabel.3': '{escapeHtml}（段階{escapeHtml2}）',
        'restoreSavedPlan.1': '今の内容を置きかえますか？',
        'restoreSavedPlan.2': 'まだ保存していない変更があります。読み込むと、今の画面の内容（練習の枠・メニュー・振り返り）が、選んだプランに置きかわります。置きかえた内容は元に戻せません。残すときは「やめる」を押して、先に上の「保存」で保存してください。',
        'restoreSavedPlan.3': '保存せずに読み込む',
        'doRestoreSavedPlan.1': 'このプランは読み込めませんでした。保存履歴を開き直してください。',
        'doRestoreSavedPlan.2': '保存プラン（{layoutName}）を読み込みました。段階を1つ上げると、次の練習になります。',
        'doRestoreSavedPlan.3': '保存プランを読み込みました。段階を1つ上げると、次の練習になります。',
        'clearBrokenPlans.1': '読めない保存データを消しますか？',
        'clearBrokenPlans.2': '保存したプランのデータ（読めない状態のもの）をすべて消して、また保存できるようにします。消したデータは元に戻せません。',
        'clearBrokenPlans.3': '読めないデータを消す',
        'clearBrokenPlans.4': '読めない保存データを消しました。プランをまた保存できます',
        'renderFlowDrillInputs.a1': '{label}{n}の名前',
        'renderFlowDrillInputs.a2': '{label}{n}の分数（分）',
        'renderFlowDrillInputs.a3': '{label}{n}（{name}）を外す',
        'renderPosBoard.a1': '{no}のドリル',
        'renderPosBoard.a2': '{no}の分数（分）',
        'renderPosBoard.a3': '{no}を上へ',
        'renderPosBoard.a4': '{no}を下へ',
        'renderPosBoard.a5': '{no}（{name}）を外す',
        'renderPosBoard.a6': '{no}の段階',
        'renderPosBoard.a7': '組{n}',
        'renderPosBoard.a8': '組{n}の名前',
        'RATINGS.hit': '◎ 狙い通り',
        'RATINGS.good': '○ おおむね良好',
        'RATINGS.again': '△ 次回も継続',
        // 段階3c：A4シート・LINE用の文・AI相談の文・BaseballDecode とのつながり（key は「関数の名前.番号」）
        'BD_TERM_LINKS.1': '足を使って捕れ（ステップして投げろ）',
        'BD_TERM_LINKS.2': 'グラブを立てろ',
        'BD_TERM_LINKS.3': '中継プレー（カットマン）の「切る・通す」',
        'BD_TERM_LINKS.4': '中継（カットマン）の一直線システムと「切る・通す」',
        'BD_TERM_LINKS.5': '体がひらく',
        'BD_TERM_LINKS.6': '上から叩け vs フライボール・レベル軌道',
        'BD_TERM_LINKS.7': '手打ちになる',
        'BD_TERM_LINKS.8': 'スクイズとバントエンドランの攻防',
        'BD_TERM_LINKS.9': '足を使って捕れ（ステップして投げろ）',
        'BD_TERM_LINKS.10': 'リードの基準と帰塁の意識',
        'BD_TERM_LINKS.11': '一歩目を切れ',
        'BD_TERM_LINKS.12': '膨らんで回る（ベースを小さく回れ）',
        'BD_TERM_LINKS.13': '体重が後ろに残る（突っ立って投げる）',
        'BD_TERM_LINKS.14': '肘が下がる',
        'BD_TERM_LINKS.15': 'キャッチャーのブロッキングと二塁送球の体勢',
        'BD_TERM_LINKS.16': 'キャッチャーのフレーミングと片膝構え（ワンニー）の使い分け',
        'BD_TERM_LINKS.17': '実戦的な牽制（サイン共有・ランナーの癖・二塁牽制）',
        'BD_TERM_LINKS.18': 'ボークのルールと実戦で気をつけるべきポイント',
        'BD_TERM_LINKS.19': '内野手の連動（カバー・バックアップ・ゲッツーピボット）',
        'BD_TERM_LINKS.20': 'ランナーで挟まれた時（ランダウンプレー）の考え方',
        'BD_TERM_LINKS.21': '一・三塁で一塁ランナーが挟まれた時の「三塁ランナーの判断ポイント」',
        'BD_TERM_LINKS.22': 'バントシフト（チャージとベースカバー）',
        'BD_TERM_LINKS.23': '中継（カットマン）の一直線システムと「切る・通す」',
        'BD_TERM_LINKS.24': 'キャッチャーのブロッキングと二塁送球の体勢',
        'BD_TERM_LINKS.25': '1塁コーチャーの判断基準（駆け抜けか二塁狙いか）',
        'bdTermLinksHtml.1': 'ポイントをBaseballDecodeで見る：',
        'flowTableHtml.1': '■ 練習の流れ（{start}〜{end}）',
        'flowTableHtml.2': '　※下の進行表',
        'flowTableHtml.3': '終了（全体 {totalAll}分）',
        'a4BottomHtml.1': '■ 練習後メモ（達成度・次回、段階を上げる候補）',
        'a4BottomHtml.2': '□ 選手同士の声かけは機能したか？\n□ 次回、段階2へ進めるメニュー：',
        'creditBandHtml.1': 'CoachSyncで作成 · DugoutTools',
        'creditBandHtml.2': 'QRコードを読み取ってアプリを開く',
        'openBriefingModal.1': '{start}〜{end} / 全体{totalAll}分・うちローテ{totalMinutes}分',
        'openBriefingModal.2': '{startTime}〜 / 計{totalMinutes}分',
        'openBriefingModal.3': '{stationName}（担当：{escapeHtml}）',
        'openBriefingModal.4': '段階{step}',
        'openBriefingModal.5': '場所：{v}',
        'openBriefingModal.6': '■ コーチ統一指導ポイント',
        'openBriefingModal.7': '× NG例：{escapeHtml}',
        'openBriefingModal.8': '■ 選手同士の声かけミッション',
        'openBriefingModal.9': '練習日：{practiceDate}（{headTime}）',
        'openBriefingModal.10': '未設定',
        'openBriefingModal.11': '全体テーマ：{escapeHtml}',
        'openBriefingModal.12': '1ローテ：{perMin}分 × {stationCount}回転',
        'openBriefingModal.13': '※開始冒頭30秒で「選手の声かけミッション」を伝える',
        'openBriefingModal.14': '■ ローテーション進行表（時間になったら笛で一斉移動）',
        'openBriefingModal.15': '時間帯',
        'openBriefingModal.16': 'グラウンド配置図',
        'openBriefingModal.17': '班分けメンバー',
        'openBriefingModal.18': '（当日現地で均等割り振り）',
        'openPosBriefing.1': '{start}〜{end} / 全体{totalAll}分・うち組別練習{total}分',
        'openPosBriefing.2': '{start}〜{end} / 組別練習{total}分',
        'openPosBriefing.3': '（超過）',
        'openPosBriefing.4': '{escapeHtml}（{minutes}分）',
        'openPosBriefing.5': '{escapeHtml}（担当：{escapeHtml2}）',
        'openPosBriefing.6': '合計{sum}分',
        'openPosBriefing.7': '場所：{v}',
        'openPosBriefing.8': 'BaseballDecodeより・',
        'openPosBriefing.9': '段階{step}・',
        'openPosBriefing.10': '{start}〜{end}　{escapeHtml}（{v}{minutes}分）',
        'openPosBriefing.11': '× NG例：{escapeHtml}',
        'openPosBriefing.12': '<p class="text-muted">ドリルがありません</p>',
        'openPosBriefing.13': '練習日：{practiceDate}（{headTime}）',
        'openPosBriefing.14': '未設定',
        'openPosBriefing.15': '全体テーマ：{escapeHtml}',
        'openPosBriefing.16': '{layoutName}（ローテなし）・{length}組',
        'openPosBriefing.17': '※開始冒頭30秒で「選手の声かけミッション」を伝える',
        'openPosBriefing.18': '■ 組ごとの進行表（ローテなし。各組でドリルを上から順に）',
        'openPosBriefing.19': 'グラウンド配置図',
        'openPosBriefing.20': '組分けメンバー',
        'openPosBriefing.21': '（当日現地で割り振り）',
        'copyLineText.1': '⚾【練習ブリーフィング共有】{practiceDate}',
        'copyLineText.2': '⏰ 時間：{start}〜{end}（全体{totalAll}分。うちローテ {perMin}分 × {stationCount}ローテ＝計{totalMinutes}分）',
        'copyLineText.3': '⏰ 時間：{startTime}〜（{perMin}分 × {stationCount}ローテ＝計{totalMinutes}分）',
        'copyLineText.4': '🎯 全体テーマ：{overallTheme}',
        'copyLineText.5': '🕘 練習の流れ',
        'copyLineText.6': '・{start}〜{end} {flowItemLabel}{v}',
        'copyLineText.7': '・{end} 終了',
        'copyLineText.8': '📍場所：{v}',
        'copyLineText.9': '📋メニュー：{customDrillName}（段階{step}）',
        'copyLineText.10': '👀コーチ統一基準：{coachFocus}',
        'copyLineText.11': '⚠️NG例：{coachNg}',
        'copyLineText.12': '🗣️選手の声かけ：{buddyWatch} → {buddyVoice}',
        'copyLineText.13': '🔄 ローテーション時間割',
        'copyLineText.14': '・R{round}({start}〜)：{order}',
        'copyLineText.15': '・{remStart}〜{remEnd} {remText}',
        'copyLineText.16': '👥 班分け',
        'copyLineText.17': '（CoachSyncで記録 · DugoutTools）',
        'posLineText.1': '⚾【練習ブリーフィング共有】{practiceDate}',
        'posLineText.2': '⏰ 時間：{start}〜{end}（全体{totalAll}分。うち組別練習{total}分・{layoutName}）',
        'posLineText.3': '⏰ 時間：{start}〜{end}（{layoutName}・組別練習{total}分）',
        'posLineText.4': '🎯 全体テーマ：{overallTheme}',
        'posLineText.5': '🕘 練習の流れ',
        'posLineText.6': '・{start}〜{end} {flowItemLabel}{v}',
        'posLineText.7': '・{end} 終了',
        'posLineText.8': '🧩 方式：{layoutName}（ローテなし。各組でドリルを上から順に）',
        'posLineText.9': '【{groupName} 担当：{coachName}】',
        'posLineText.10': '📍場所：{v}',
        'posLineText.11': 'BaseballDecodeより・',
        'posLineText.12': '段階{step}・',
        'posLineText.13': '・{start}〜{end} {customDrillName}（{v}{minutes}分）',
        'posLineText.14': '👀コーチ統一基準：{coachFocus}',
        'posLineText.15': '⚠️NG例：{coachNg}',
        'posLineText.16': '🗣️選手の声かけ：{buddyWatch} → {buddyVoice}',
        'posLineText.17': '・ドリルなし',
        'posLineText.18': '👥 組分け',
        'posLineText.19': '（CoachSyncで記録 · DugoutTools）',
        'AI_GRADES.1': '不明',
        'AI_GRADES.2': '低学年',
        'AI_GRADES.3': '高学年',
        'AI_GRADES.4': '中学生',
        'AI_GRADES.5': '混在',
        'AI_ARM_NOTE.1': '肩やひじに痛み・違和感がある選手は、AIに相談せず、投げさせないでください。',
        'memberCounts.1': 'グループ{v}',
        'memberCounts.2': '{label}：{n}名',
        'aiCueText.1': '指導ポイント：{f}',
        'aiCueText.2': '声かけ：{v}',
        'buildAiPlanText.1': 'コーチ{x}',
        'buildAiPlanText.2': '未入力',
        'buildAiPlanText.3': '全体練習',
        'buildAiPlanText.4': '{v}{minutes}分',
        'buildAiPlanText.5': 'なし',
        'buildAiPlanText.6': '未入力',
        'buildAiPlanText.7': '・練習日：{v}／{start}〜{end}（全体{totalAll}分）',
        'buildAiPlanText.8': '・方式：{layoutName}（組は場所を動かず、各組でドリルを上から順に行う。ローテなし）',
        'buildAiPlanText.9': '・方式：ローテーション（班が時間ごとに次のステーションへ回る。全員が全部のメニューをやる）',
        'buildAiPlanText.10': '・全体練習（前）：{flowList}',
        'buildAiPlanText.11': '{n}分',
        'buildAiPlanText.12': 'なし',
        'buildAiPlanText.13': '・集合（前）：{v}',
        'buildAiPlanText.14': '・分かれて練習する時間：{totalMinutes}分（各組の持ち時間）／組の数：{length}',
        'buildAiPlanText.15': '（ローテの後）',
        'buildAiPlanText.16': '・分かれて練習する時間：{totalMinutes}分／班の数：{stationCount}／1ローテ{perMin}分 × {stationCount2}ローテ／余り{rem}分{v}',
        'buildAiPlanText.17': '・全体練習（後）：{flowList}',
        'buildAiPlanText.18': '{n}分',
        'buildAiPlanText.19': 'なし',
        'buildAiPlanText.20': '・集合（後）・まとめ：{v}',
        'buildAiPlanText.21': '・時刻の流れ：',
        'buildAiPlanText.22': '{end} 終了',
        'buildAiPlanText.23': '・組ごとのドリル（{layoutName}）：',
        'buildAiPlanText.24': '【{groupName}】コーチ：{coach}／エリア：{area}',
        'buildAiPlanText.25': '中',
        'buildAiPlanText.26': '低',
        'buildAiPlanText.27': '{start}〜{end} BaseballDecodeの練習：{customDrillName}（肩・ひじの負担：{v}）（{minutes}分・運動量{staminaLoad}）',
        'buildAiPlanText.28': '{start}〜{end} {customDrillName}（段階{step}・{minutes}分・肩肘負荷{armLoad}・運動量{staminaLoad}）',
        'buildAiPlanText.29': '　　ドリルなし',
        'buildAiPlanText.30': '・ステーションごとのドリル（班が順に回る）：',
        'buildAiPlanText.31': '【{stationName}】{customDrillName}（段階{step}・1ローテ{perMin}分・肩肘負荷{armLoad}・運動量{staminaLoad}）／エリア：{area}／コーチ：{coach}',
        'buildAiPlanText.32': '・ローテーション（どの班がどのステーションにいるか）：',
        'buildAiPlanText.33': '未入力',
        'buildAiPlanText.34': '・全体テーマ：{v}',
        'buildAiPlanText.35': '（{warnLabel}が投げるメニューあり）',
        'buildAiPlanText.36': '・負荷バランス診断（アプリの判定）：肩肘負荷 {totalArm} / {max}、運動量 {totalStamina} / {max2}。{replace}：{text}{v}',
        'buildAiPlanText.37': '重なりあり（{list}）',
        'buildAiPlanText.37b': '、',
        'buildAiPlanText.38': '・',
        'buildAiPlanText.39': '{area}に{join}',
        'buildAiPlanText.40': '組',
        'buildAiPlanText.41': '班',
        'buildAiPlanText.42': 'なし（同じエリアを選んだ{v}はありません）',
        'buildAiPlanText.43': '・エリアの重なり（アプリの判定）：{v}。打球の方向や飛距離による交錯は判定していません',
        'buildAiPlanText.44': '組',
        'buildAiPlanText.45': '班',
        'buildAiPlanText.46': '・{v}分けメンバー：未入力',
        'buildAiPlanText.47': '組',
        'buildAiPlanText.48': '班',
        'buildAiPlanText.49': '・{v}分けメンバー（名前は伏せて人数だけ）：{join}',
        'buildAiPlanText.50': '組',
        'buildAiPlanText.51': '班',
        'buildAiPlanText.52': '・{v}分けメンバー：',
        'buildAiPlanText.53': '（名前）',
        'buildAiQuestion.1': '・{name}（{category}／向いている組：{fitsLabel}／肩肘負荷{armLoad}）',
        'buildAiQuestion.2': 'あなたは少年野球の指導経験が豊富なコーチです。以下の練習計画をレビューしてください。',
        'buildAiQuestion.3': '【レビューの目的】子どもたちが安全かつ効率的に練習できる計画になっているか確認したいです。安全を保証してほしいのではなく、見落としや、現地で確かめるべき点を挙げてほしいです。',
        'buildAiQuestion.4': '{n}人',
        'buildAiQuestion.5': '不明',
        'buildAiQuestion.6': '{n}人',
        'buildAiQuestion.7': '不明',
        'buildAiQuestion.8': '不明',
        'buildAiQuestion.9': '【チームの情報】学年：{v}／人数：{v2}／コーチ：{v3}／グラウンド：{v4}',
        'buildAiQuestion.10': '【相談したいこと】{ask}',
        'buildAiQuestion.11': '【確認してほしいこと】',
        'buildAiQuestion.12': '1. 練習時間の配分に無理がないか',
        'buildAiQuestion.13': '（人数が不明なので、確認事項として挙げてください）',
        'buildAiQuestion.14': '2. 子どもの待ち時間が多くないか{v}',
        'buildAiQuestion.15': '3. 学年・経験に対して練習内容が適切か',
        'buildAiQuestion.16': '4. 練習場所や移動動線に安全上の懸念がないか',
        'buildAiQuestion.17': '5. 練習テーマと各メニュー・指導ポイント・声かけに一貫性があるか',
        'buildAiQuestion.18': '6. 改善するとしたら、何をどう変更すべきか',
        'buildAiQuestion.19': '【回答方法】良い点／問題点（重要度順）／具体的な改善案／修正後の練習計画の例',
        'buildAiQuestion.20': '- 修正後の例は、次の範囲で書いてください：方式（ローテーション・ポジション別・レベル別）、班・組は2〜4、時間は分単位、ドリルは下の【使えるドリル】から選ぶ',
        'buildAiQuestion.21': '- 根拠のない問題指摘は避けてください。情報が不足している場合は、推測せず確認事項として示してください',
        'buildAiQuestion.22': '- 安全性については、現地の状況を確認できないため、危険がないと断定しないでください。このアプリはエリアの重なりだけを確認しており、打球の方向や飛距離による交錯は判定していません',
        'buildAiQuestion.23': '- 肩やひじに痛み・違和感がある選手は、投げさせない前提で考えてください',
        'buildAiQuestion.24': '【練習計画】（アプリが計算した値）',
        'buildAiQuestion.25': '【使えるドリル】（段階1 基本・段階2 テンポ・段階3 実戦形式）',
        'aiPlanLine.1': 'ローテーション',
        'aiPlanLine.2': '練習日未入力',
        'aiPlanLine.3': '相談するプラン：{v}・{method}・{start}〜{end}',
        'sendAiQuestion.1': 'CoachSync：練習計画の相談',
        'sendAiQuestion.2': 'CoachSync：練習計画の相談',
        'sendAiQuestion.3': '質問文をコピーしました。共有の画面でAIアプリを選ぶか、AIアプリを開いて貼り付けて送ってください。',
        'sendAiQuestion.4': '質問文をコピーしました。AIアプリ（チャット）を開いて、入力欄に貼り付けて送ってください。',
        'sendAiQuestion.5': 'コピーできませんでした。上の質問文を長押し（PCはドラッグ）して選び、コピーしてください。',
        'sendAiQuestion.6': '質問文をコピーしました',
        'sendAiQuestion.7': 'コピーできませんでした。質問文を選んでコピーしてください',
        'openBdModal.1': '（ドリル{length}件）',
        'openBdModal.2': 'ポジション別の画面に切りかえて足します。選んだ班の練習メニューに足します。1つの班は最大6件までです。',
        'openBdModal.3': '選んだ班の練習メニューに足します。1つの班は最大6件までです。',
        'openBdModal.4': '今は班（組）のない方式です。「この班に足す」を押すと、ポジション別の班を1つ作って足します。',
        'addBdDrills.1': '班がいっぱいのため、{dropped}件は入れませんでした',
        'addBdDrills.2': '{groupName}にBaseballDecodeのドリルを{length}件足しました',
        // 段階4a：言語ごとに変わる動き
        'p.list': '、', 'p.dot': '・', 'p.colon': '：', 'p.range': '〜', 'p.slash': '／', 'p.lb': '【', 'p.rb': '】', 'p.lp': '（', 'p.rp': '）', 'p.indent': '　', 'p.eq': '＝',
        'sharePlanText.title': 'CoachSync 練習メニュー',
        'sharePlanText.copied': '練習の文をコピーしました。送りたいアプリに貼り付けてください',
        'checkBdHash.noCode': 'BaseballDecode から届いたドリルのうち{n}件は、組と肩ひじの負担の情報がないため入れませんでした'
      }
    };
    // 今の言語の画面の文言（data/<言語>/ui.js）。日本語は上の表
    const UI_LANG = LANG_ENTRY.code;
    if (UI_LANG !== 'ja') UI_STRINGS[UI_LANG] = (LANG_ENTRY.ui && window[LANG_ENTRY.ui]) || {};
    window.CS_UI_MISSING_STRINGS = window.CS_UI_MISSING_STRINGS || [];
    function ut(key, vars) {
      const table = UI_STRINGS[UI_LANG] || {};
      let v = table[key];
      if (v === undefined) {
        if (!window.CS_UI_MISSING_STRINGS.includes(key)) window.CS_UI_MISSING_STRINGS.push(key);
        v = UI_STRINGS.ja[key];
        if (v === undefined) return key;
      }
      return vars ? txFill(v, vars) : v;
    }
    // 入口の HTML の文を、表の文に置きかえる（日本語の文の前後の空白・改行はそのまま残す）
    function applyStaticStrings(root) {
      const JP = /[\u3040-\u30ff\u3400-\u9fff]/;
      (root || document).querySelectorAll('[data-i18n]').forEach(el => {
        const keys = el.getAttribute('data-i18n').split(' ');
        let i = 0;
        for (const n of [...el.childNodes]) {
          if (n.nodeType !== 3 || !JP.test(n.nodeValue)) continue;
          const k = keys[i++];
          if (!k) break;
          const m = n.nodeValue.match(/^(\s*)[\s\S]*?(\s*)$/);
          n.nodeValue = m[1] + ut(k) + m[2];
        }
      });
      (root || document).querySelectorAll('[data-i18n-attr]').forEach(el => {
        el.getAttribute('data-i18n-attr').split(';').forEach(pair => {
          const i = pair.indexOf(':');
          if (i > 0) el.setAttribute(pair.slice(0, i), ut(pair.slice(i + 1)));
        });
      });
    }
    applyStaticStrings();
    // 言語の切りかえ（その他のメニュー）。公開している、ほかの言語の入口へのリンク。記録は言語ごとに別（使い方ページに書く）
    (function renderLangLinks() {
      const box = document.getElementById('menu-langs');
      if (!box) return;
      box.innerHTML = CS_LANG_LIST.filter(x => x.live && x.code !== LANG_ENTRY.code).map(x =>
        `<a class="cs-mi" lang="${escapeHtml(x.code)}" hreflang="${escapeHtml(x.code)}" href="/CoachSync/${escapeHtml(x.segment || '')}"><svg class="cs-hico" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke-width="2"/><path stroke-linecap="round" stroke-width="2" d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/></svg><span>${escapeHtml(x.label)}</span></a>`).join('');
    })();
    // 記号（段階4a）：一覧の区切り・範囲・かっこ・字下げなど。言語ごとに表で持つ
    // 組の名前の長さの上限。日本語は12字のまま、英語・スペイン語は語が長いので24字（「Battery group」が13字）
    const GROUP_NAME_MAX = UI_LANG === 'ja' ? 12 : 24;
    const PU = { list: ut('p.list'), dot: ut('p.dot'), colon: ut('p.colon'), range: ut('p.range'), slash: ut('p.slash'), lb: ut('p.lb'), rb: ut('p.rb'), lp: ut('p.lp'), rp: ut('p.rp'), indent: ut('p.indent'), eq: ut('p.eq') };
    // 紙の大きさ（段階4a。決定3）：fit のときは、A4 でも Letter でも1枚に収まるよう、両方に共通する範囲（幅210mm・高さ279mm）に
    // 余白を引いた大きさで印刷する（app.css の html.cs-paper-fit）
    if (LANG_ENTRY.paper === 'fit') {
      document.documentElement.classList.add('cs-paper-fit');
      const st = document.createElement('style');
      st.textContent = '@media print { @page { size: auto; margin: 10mm; } }';
      document.head.appendChild(st);
    }

    // ドリル図鑑の計算に使う値（id・カテゴリ・向いている組・負担）。文は CS_TEXT の drills から引く（CoachSync/I18N.md 段階2）
    // cat：fielding（守備）・batting（打撃）・throwing（送球・捕球）・running（走塁・反応）・battery（バッテリー）
    // fits：向いている組（battery / infield / outfield / all）。armLoad・staminaLoad：1:低, 2:中, 3:高
    const DRILL_CODE = [
      { id: 'grounder_transfer', cat: 'fielding', fits: ['infield'], armLoad: 1, staminaLoad: 2 },
      { id: 'fly_ball_dropstep', cat: 'fielding', fits: ['outfield'], armLoad: 1, staminaLoad: 3 },
      { id: 'relay_play', cat: 'fielding', fits: ['infield', 'outfield'], armLoad: 2, staminaLoad: 2 },
      { id: 'tee_batting_center', cat: 'batting', fits: ['all'], armLoad: 1, staminaLoad: 2 },
      { id: 'continuous_tee', cat: 'batting', fits: ['all'], armLoad: 1, staminaLoad: 3 },
      { id: 'bunt_control', cat: 'batting', fits: ['all'], armLoad: 1, staminaLoad: 1 },
      { id: 'quick_throw_accuracy', cat: 'throwing', fits: ['all'], armLoad: 3, staminaLoad: 1 },
      { id: 'lead_steal_reaction', cat: 'running', fits: ['all'], armLoad: 0, staminaLoad: 3 },
      { id: 'baserunning_turn', cat: 'running', fits: ['all'], armLoad: 0, staminaLoad: 3 },
      { id: 'bullpen_pitch', cat: 'battery', fits: ['battery'], armLoad: 3, staminaLoad: 1, pitcherWarn: true },
      { id: 'catcher_blocking', cat: 'battery', fits: ['battery'], armLoad: 1, staminaLoad: 2 },
      { id: 'pitcher_pickoff_fielding', cat: 'battery', fits: ['battery'], armLoad: 2, staminaLoad: 2, pitcherWarn: true },
      { id: 'ball_around_infield', cat: 'fielding', fits: ['infield'], armLoad: 2, staminaLoad: 1 },
      { id: 'rundown', cat: 'fielding', fits: ['infield'], armLoad: 1, staminaLoad: 2 },
      { id: 'bunt_defense', cat: 'fielding', fits: ['battery', 'infield'], armLoad: 2, staminaLoad: 2, pitcherWarn: true },
      { id: 'cushion_ball', cat: 'fielding', fits: ['outfield'], armLoad: 2, staminaLoad: 2 },
      { id: 'catcher_throw_second', cat: 'battery', fits: ['battery'], armLoad: 3, staminaLoad: 1 },
      { id: 'first_base_run', cat: 'running', fits: ['all'], armLoad: 0, staminaLoad: 3 }
    ];
    const CATEGORY_KEYS = ['fielding', 'batting', 'throwing', 'running', 'battery'];
    // 画面で使うドリル図鑑（計算に使う値と、今の言語の文を合わせたもの。前の版と同じ形）
    const DRILL_LIBRARY = DRILL_CODE.map(d => {
      const t = TX.drills[d.id];
      const o = { id: d.id, category: TX.categories[d.cat], fits: d.fits };
      if (d.pitcherWarn) o.pitcherWarn = true;
      return Object.assign(o, { name: t.name, armLoad: d.armLoad, staminaLoad: d.staminaLoad, skillFocus: t.skillFocus, steps: t.steps });
    });

    // 配置エリア定義（SVG座標＆危険ゾーン分類付き）
    const FIELD_AREAS = [
      { id: 'infield_diamond', name: TX.areas.infield_diamond, x: 180, y: 155, zone: 'infield', color: '#2563EB' },
      { id: 'first_base_area', name: TX.areas.first_base_area, x: 280, y: 185, zone: 'right_foul', color: '#16A34A' },
      { id: 'third_base_area', name: TX.areas.third_base_area, x: 80, y: 185, zone: 'left_foul', color: '#EA580C' },
      { id: 'outfield_left', name: TX.areas.outfield_left, x: 105, y: 95, zone: 'outfield_l', color: '#9333EA' },
      { id: 'outfield_right', name: TX.areas.outfield_right, x: 255, y: 95, zone: 'outfield_r', color: '#0891B2' },
      { id: 'backstop_net', name: TX.areas.backstop_net, x: 180, y: 222, zone: 'backstop', color: '#DC2626' }
    ];

    const STATION_LABELS = TX.stationLabels;
    // ローテーションの場所（場所とメニュー）の呼び名。班（選手のまとまり）が順に回ってくる。R1 では A班がステーションAから始める
    function stationName(i) { return txFill(TX.stationName, { x: 'ABCD'.charAt(i) }); }
    // 班の印（A〜D。場所の図に出す）
    function stationMark(i) { return 'ABCD'.charAt(i); }
    const STATION_COLORS = [
      { badge: 'bg-cs-blue', ink: 'text-cs-blue-ink', border: 'border-cs-blue', text: 'text-cs-blue-text', hex: '#2563EB' },
      { badge: 'bg-accent', ink: 'text-accent-ink', border: 'border-accent', text: 'text-accent-text', hex: '#2F7D4F' },
      { badge: 'bg-cs-orange', ink: 'text-cs-orange-ink', border: 'border-cs-orange', text: 'text-cs-orange-text', hex: '#C2410C' },
      { badge: 'bg-cs-purple', ink: 'text-cs-purple-ink', border: 'border-cs-purple', text: 'text-cs-purple-text', hex: '#9333EA' }
    ];

    // =========================================================================
    // 2. アプリケーション状態管理
    // =========================================================================
    // 端末の現地時刻の日付（YYYY-MM-DD）。toISOString は UTC なので、日本の 0:00〜8:59 は前の日になってしまう
    function todayLocal(d = new Date()) {
      if (window.DTDateTime && typeof window.DTDateTime.todayLocal === 'function') {
        if (d && d instanceof Date) {
          if (typeof window.DTDateTime.toLocalDateString === 'function') {
            return window.DTDateTime.toLocalDateString(d) || fallbackTodayLocal(d);
          }
        }
        return window.DTDateTime.todayLocal() || fallbackTodayLocal(d);
      }
      return fallbackTodayLocal(d);
    }
    function fallbackTodayLocal(d = new Date()) {
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }
    let appState = {
      id: null,
      practiceDate: todayLocal(),
      startTime: '09:30',
      totalMinutes: 45,
      stationCount: 3,
      overallTheme: TX.themes.speed,
      stations: [],
      groupMembers: TX.members.three,
      reflectionNote: '',
      rating: '',
      // 1.1 で追加（前の版のプランには無い。無ければ「前後なし」として読む）
      preDrills: [],
      gatherBefore: 5,
      gatherAfter: 5,
      // 1.3 で追加：組み方。無い・読めないときは 'rotation'（前の版と同じ）として読む
      layout: 'rotation',
      posGroups: [],
      // 1.4 で追加：レベル別の組（ポジション別と同じ形。別々に持つ）
      levelGroups: [],
      // 1.5 で追加：班・組の数を減らしたときに、後ろの班・組の設定を番号の位置に持っておく（戻したら使う。最大4つ）
      spare: emptySpare(),
      // 1.7 で追加：全体練習（後）。分かれて練習した後、集合（後）・まとめの前。無い前の版のプランは「後なし」
      postDrills: []
    };

    // 全体の時間（ローテの前後）
    const MAX_PRE_DRILLS = 4;
    function clampInt(v, min, max, def) {
      const n = Number(v);
      if (v === '' || v === null || v === undefined || !isFinite(n)) return def;
      return Math.min(max, Math.max(min, Math.round(n)));
    }
    // 保存データ・入力から来た値を、使える形にそろえる（読めない値は「なし」に）
    function normalizeFlowDrills(list) {
      return Array.isArray(list)
        ? list.filter(d => d && typeof d === 'object').slice(0, MAX_PRE_DRILLS)
            .map(d => ({ name: String(d.name == null ? '' : d.name).slice(0, 40), minutes: clampInt(d.minutes, 0, 120, 0) }))
        : [];
    }
    function normalizeFlow(st) {
      st.preDrills = normalizeFlowDrills(st.preDrills);
      st.postDrills = normalizeFlowDrills(st.postDrills);
      st.gatherBefore = clampInt(st.gatherBefore, 0, 60, 0);
      st.gatherAfter = clampInt(st.gatherAfter, 0, 60, 0);
      return st;
    }

    // 組み方（1.3）
    //   rotation：班が時間ごとに場所を回る（前の版と同じ。stations を使う）
    //   position：組ごとに場所を決め、その組のドリルを上から順にやる（ローテなし。posGroups を使う）
    // stations は position のときも消さずに持つ（保存の形を変えない・切り替えて戻れるように）
    const MIN_GROUPS = 2, MAX_GROUPS = 4, MAX_GROUP_DRILLS = 6;
    const FIT_KEYS = ['battery', 'infield', 'outfield', 'all'];
    const FIT_LABELS = { battery: ut('FIT_LABELS.1'), infield: ut('FIT_LABELS.2'), outfield: ut('FIT_LABELS.3'), all: ut('FIT_LABELS.4') };
    const STEP_TITLES = [ut('STEP_TITLES.1'), ut('STEP_TITLES.2'), ut('STEP_TITLES.3')];
    const PITCHER_WARN = ut('PITCHER_WARN.1');
    //   level（1.4）：position と同じ仕組み（組ごとにドリルを順に）。levelGroups を使い、向きでの並べかえはしない
    // isPos()：組ごとにドリルを順に並べる組み方（ポジション別・レベル別）のとき true
    function isPos() { return appState.layout === 'position' || appState.layout === 'level'; }
    function isLevel() { return appState.layout === 'level'; }
    function groups() { return isLevel() ? appState.levelGroups : appState.posGroups; }
    function setGroups(list) { if (isLevel()) appState.levelGroups = list; else appState.posGroups = list; }
    function layoutName() { return isLevel() ? ut('layoutName.1') : ut('layoutName.2'); }
    // レベル別：ドリルを足したときの段階の初期値（組の順に 3・2・1。4つ目も 1）
    function levelStep(gi) { return Math.max(1, 3 - gi); }
    function drillById(id) { return DRILL_LIBRARY.find(d => d.id === id); }
    // 注意の種類：投手が投げるドリル＝'pitcher'、肩肘負荷2以上＝'arm'。どちらも同じ注意の文を出す
    function warnKind(list) {
      let k = null;
      for (const x of list) {
        const d = drillById(x.drillId);
        if (d && d.pitcherWarn) return 'pitcher';
        // BaseballDecodeのドリル（図鑑に無い）も、負担の値で判定する
        if ((d ? d.armLoad : x.armLoad) >= 2) k = 'arm';
      }
      return k;
    }
    function warnLabel(k) { return k === 'pitcher' ? ut('warnLabel.1') : ut('warnLabel.2'); }
    function needsPitcherWarn(list) { return !!warnKind(list); }
    function groupName(g, i) { return String(g.name || '').trim() || ut('groupName.1', { v: i + 1 }); }
    function fitsLabel(d) { return d ? (d.fits || ['all']).map(f => FIT_LABELS[f]).join(ut('fitsLabel.1')) : ''; }

    function createDrillEntry(drillId, step = 1, minutes = 15) {
      const d = drillById(drillId) || DRILL_LIBRARY[0];
      const st = d.steps[step] ? step : 1;
      const s = d.steps[st];
      return { drillId: d.id, customDrillName: d.name, category: d.category, step: st,
        coachFocus: s.coachFocus, coachNg: s.coachNg, buddyWatch: s.buddyWatch, buddyVoice: s.buddyVoice,
        armLoad: d.armLoad, staminaLoad: d.staminaLoad, minutes: clampInt(minutes, 0, 120, 0) };
    }
    function defaultPosGroups() {
      return [
        { name: TX.posGroups.battery, fit: 'battery', coachName: TX.coaches[0], areaId: 'first_base_area',
          drills: [createDrillEntry('pitcher_pickoff_fielding', 1, 15), createDrillEntry('bullpen_pitch', 1, 20), createDrillEntry('catcher_blocking', 1, 10)] },
        { name: TX.posGroups.infield, fit: 'infield', coachName: TX.coaches[1], areaId: 'infield_diamond',
          drills: [createDrillEntry('grounder_transfer', 1, 25), createDrillEntry('relay_play', 1, 20)] },
        { name: TX.posGroups.outfield, fit: 'outfield', coachName: TX.coaches[2], areaId: 'outfield_left',
          drills: [createDrillEntry('fly_ball_dropstep', 1, 25), createDrillEntry('relay_play', 1, 20)] }
      ];
    }
    function newPosGroup(i) {
      const defs = defaultPosGroups();
      if (defs[i]) return defs[i];
      return { name: TX.posGroups.batting, fit: 'all', coachName: TX.coaches[3], areaId: 'backstop_net',
        drills: [createDrillEntry('tee_batting_center', 1, 25), createDrillEntry('bunt_control', 1, 20)] };
    }
    // レベル別の初期：同じドリルを、組ごとに段階を変えてやる
    function defaultLevelGroups() {
      const mk = (name, coachName, areaId, step) => ({ name, fit: 'all', coachName, areaId,
        drills: [createDrillEntry('grounder_transfer', step, 20), createDrillEntry('tee_batting_center', step, 15), createDrillEntry('first_base_run', step, 10)] });
      return [mk(TX.levelGroups[0], TX.coaches[0], 'infield_diamond', 3), mk(TX.levelGroups[1], TX.coaches[1], 'third_base_area', 2), mk(TX.levelGroups[2], TX.coaches[2], 'first_base_area', 1)];
    }
    function newLevelGroup(i) {
      const defs = defaultLevelGroups();
      if (defs[i]) return defs[i];
      return { name: TX.levelGroups[3], fit: 'all', coachName: TX.coaches[3], areaId: 'backstop_net',
        drills: [createDrillEntry('tee_batting_center', 1, 25), createDrillEntry('first_base_run', 1, 20)] };
    }
    // 保存データ・入力から来た値を使える形にそろえる。読めないものは捨て、組が2つ未満なら「ローテーション」で開く
    const BD_TERM_ID = /^[a-z]+-[0-9]+$/;
    function isBdEntry(e) { return !!e && e.drillId === 'baseballdecode'; }
    function bdArmLoad(cat) { return /投手|捕手/.test(String(cat || '')) ? 2 : 1; }
    function normalizeEntry(e) {
      if (!e || typeof e !== 'object') return null;
      const str0 = (v, max) => (typeof v === 'string' ? v : '').slice(0, max);
      if (isBdEntry(e)) {
        // BaseballDecodeから足したドリル（1.11）。図鑑に無いので、持っている文をそのまま使う
        const name = str0(e.customDrillName, 60);
        if (!name.trim()) return null;
        const out = { drillId: 'baseballdecode', customDrillName: name,
          category: str0(e.category, 30), step: 1,
          coachFocus: str0(e.coachFocus, 300), coachNg: str0(e.coachNg, 300),
          buddyWatch: str0(e.buddyWatch, 300), buddyVoice: str0(e.buddyVoice, 300),
          armLoad: clampInt(e.armLoad, 0, 3, bdArmLoad(e.category)),
          staminaLoad: clampInt(e.staminaLoad, 0, 3, 1),
          minutes: clampInt(e.minutes, 0, 120, 10) };
        if (typeof e.termId === 'string' && BD_TERM_ID.test(e.termId)) out.termId = e.termId;
        return out;
      }
      const d = drillById(e.drillId);
      if (!d) return null;
      const step = [1, 2, 3].includes(Number(e.step)) ? Number(e.step) : 1;
      const base = d.steps[step];
      const str = (v, def, max) => (typeof v === 'string' ? v : def).slice(0, max);
      return { drillId: d.id, customDrillName: str(e.customDrillName, d.name, 60), category: d.category, step,
        coachFocus: str(e.coachFocus, base.coachFocus, 300), coachNg: str(e.coachNg, base.coachNg, 300),
        buddyWatch: str(e.buddyWatch, base.buddyWatch, 300), buddyVoice: str(e.buddyVoice, base.buddyVoice, 300),
        armLoad: d.armLoad, staminaLoad: d.staminaLoad, minutes: clampInt(e.minutes, 0, 120, 0) };
    }
    function normalizeGroups(list) {
      let groups = Array.isArray(list)
        ? list.filter(g => g && typeof g === 'object').slice(0, MAX_GROUPS).map(normalizeGroup)
        : [];
      // 組が1つだけのプラン（BaseballDecodeから足したとき）も、そのまま読む
      return groups;
    }
    function normalizeGroup(g, i) {
      return {
        name: (typeof g.name === 'string' ? g.name : ut('normalizeGroup.1', { v: i + 1 })).slice(0, GROUP_NAME_MAX),
        fit: FIT_KEYS.includes(g.fit) ? g.fit : 'all',
        coachName: (typeof g.coachName === 'string' ? g.coachName : '').slice(0, 30),
        areaId: FIELD_AREAS.some(a => a.id === g.areaId) ? g.areaId : FIELD_AREAS[0].id,
        drills: (Array.isArray(g.drills) ? g.drills : []).map(normalizeEntry).filter(Boolean).slice(0, MAX_GROUP_DRILLS)
      };
    }
    // 持っておいた班・組（1.5）。1.4 までのプランには無い → 空。番号の位置（0〜3）ごとに、読めないものは捨てる
    function emptySpare() { return { stations: [null, null, null, null], position: [null, null, null, null], level: [null, null, null, null] }; }
    function normalizeSpare(sp) {
      const out = emptySpare();
      if (!sp || typeof sp !== 'object') return out;
      for (let i = 0; i < MAX_GROUPS; i++) {
        const st = Array.isArray(sp.stations) ? sp.stations[i] : null;
        if (st && typeof st === 'object' && DRILL_LIBRARY.some(d => d.id === st.drillId)) out.stations[i] = st;
        ['position', 'level'].forEach(k => {
          const g = Array.isArray(sp[k]) ? sp[k][i] : null;
          if (g && typeof g === 'object') out[k][i] = normalizeGroup(g, i);
        });
      }
      return out;
    }
    // 1.3 までのプランには levelGroups が無い／1.2 までは layout も無い → そのまま「ローテーション」（またはポジション別）で開く
    function normalizeLayout(st) {
      st.posGroups = normalizeGroups(st.posGroups);
      st.levelGroups = normalizeGroups(st.levelGroups);
      st.spare = normalizeSpare(st.spare);
      st.layout = (st.layout === 'position' && st.posGroups.length) ? 'position'
        : (st.layout === 'level' && st.levelGroups.length) ? 'level' : 'rotation';
      return st;
    }
    // 班別の時間が始まる時刻（分）。ローテでもポジション別でも、全体練習（前）と集合（前）のあと
    function blockStartMinutes() { return startMinutes() + preMinutesBeforeRotation(); }
    // ポジション別：組ごとに、ドリルの時刻を上から順に出す。班別の時間（ステーション合計時間）を超えたら over
    function calculateGroupTimes() {
      const s0 = blockStartMinutes(), limit = appState.totalMinutes;
      return groups().map(g => {
        let cur = s0;
        const items = g.drills.map(e => {
          const m = e.minutes > 0 ? e.minutes : 0;
          const it = { start: fmtMins(cur), end: fmtMins(cur + m), minutes: m, over: cur + m > s0 + limit };
          cur += m;
          return it;
        });
        const sum = cur - s0;
        return { items, sum, over: Math.max(0, sum - limit), left: Math.max(0, limit - sum) };
      });
    }
    function groupSumText(t) {
      return t.over > 0
        ? ut('groupSumText.1', { sum: t.sum, totalMinutes: appState.totalMinutes, over: t.over })
        : `${ut('groupSumText.3', { sum: t.sum, totalMinutes: appState.totalMinutes, v: t.left > 0 ? ut('groupSumText.2', { left: t.left }) : '' })}`;
    }

    // 初期ステーション生成ヘルパー
    function createStationFromDrill(index, drillId, step = 1, coachName = '', areaId = '') {
      const drill = DRILL_LIBRARY.find(d => d.id === drillId) || DRILL_LIBRARY[0];
      const stepData = drill.steps[step];
      const defaultAreas = ['infield_diamond', 'backstop_net', 'outfield_right', 'third_base_area'];
      const defaultCoaches = TX.coaches;

      return {
        label: STATION_LABELS[index],
        coachName: coachName || defaultCoaches[index] || txFill(TX.coachFallback, { label: STATION_LABELS[index] }),
        areaId: areaId || defaultAreas[index] || 'infield_diamond',
        drillId: drill.id,
        customDrillName: drill.name,
        category: drill.category,
        step: step,
        coachFocus: stepData.coachFocus,
        coachNg: stepData.coachNg,
        buddyWatch: stepData.buddyWatch,
        buddyVoice: stepData.buddyVoice,
        armLoad: drill.armLoad,
        staminaLoad: drill.staminaLoad
      };
    }

    // サンプル（1.7 で5つ足した。'standard' は前の版と同じ中身）。名前・説明・テーマ・メンバーなどの文は CS_TEXT から引く
    const SAMPLE_IDS = ['standard', 'lowgrade', 'small', 'rain', 'defense', 'batting'];
    const SAMPLES = SAMPLE_IDS.map(id => ({ id, name: TX.samples[id].name, desc: TX.samples[id].desc }));
    function sampleById(id) { return SAMPLES.find(x => x.id === id) || SAMPLES[0]; }
    function buildSample(id) {
      const C = TX.coaches, F = TX.flow;
      const st = (list) => list.map((x, i) => createStationFromDrill(i, x[0], x[1], x[2], x[3]));
      const flow = (pre, post) => ({ preDrills: pre.map(([name, minutes]) => ({ name, minutes })), postDrills: post.map(([name, minutes]) => ({ name, minutes })) });
      const base = {
        id: 'sample_' + Date.now(), practiceDate: todayLocal(), startTime: '09:30',
        reflectionNote: '', rating: '', gatherBefore: 5, gatherAfter: 5,
        posGroups: defaultPosGroups(), levelGroups: defaultLevelGroups(), spare: emptySpare()
      };
      if (id === 'lowgrade') return Object.assign(base, {
        layout: 'rotation', totalMinutes: 30, stationCount: 3,
        overallTheme: TX.themes.lowgrade,
        stations: st([['tee_batting_center', 1, C[0], 'backstop_net'], ['grounder_transfer', 1, C[1], 'infield_diamond'], ['first_base_run', 1, C[2], 'first_base_area']]),
        groupMembers: TX.members.three
      }, flow([[F.warmup, 10], [F.catch, 10]], [[F.cooldown, 5]]));
      if (id === 'small') return Object.assign(base, {
        layout: 'rotation', totalMinutes: 60, stationCount: 2,
        overallTheme: TX.themes.speed,
        stations: st([['grounder_transfer', 2, C[0], 'infield_diamond'], ['tee_batting_center', 2, C[1], 'backstop_net']]),
        groupMembers: TX.members.two
      }, flow([[F.warmup, 10], [F.catch, 10]], [[F.baserun, 10]]));
      if (id === 'rain') return Object.assign(base, {
        layout: 'rotation', totalMinutes: 45, stationCount: 3,
        overallTheme: TX.themes.rain,
        stations: st([['grounder_transfer', 1, C[0], 'infield_diamond'], ['tee_batting_center', 1, C[1], 'backstop_net'], ['bunt_control', 1, C[2], 'first_base_area']]),
        groupMembers: TX.members.three
      }, flow([[F.groundPrep, 15], [F.warmup, 10]], [[F.cooldown, 5]]));
      if (id === 'defense') return Object.assign(base, {
        layout: 'position', totalMinutes: 60, stationCount: 3,
        overallTheme: TX.themes.firstStep,
        stations: st([['grounder_transfer', 2, C[0], 'infield_diamond'], ['fly_ball_dropstep', 2, C[1], 'outfield_left'], ['relay_play', 1, C[2], 'outfield_right']]),
        posGroups: [
          { name: TX.posGroups.battery, fit: 'battery', coachName: C[0], areaId: 'first_base_area',
            drills: [createDrillEntry('pitcher_pickoff_fielding', 2, 20), createDrillEntry('catcher_blocking', 1, 20), createDrillEntry('bunt_defense', 1, 20)] },
          { name: TX.posGroups.infield, fit: 'infield', coachName: C[1], areaId: 'infield_diamond',
            drills: [createDrillEntry('grounder_transfer', 2, 20), createDrillEntry('ball_around_infield', 2, 20), createDrillEntry('rundown', 1, 20)] },
          { name: TX.posGroups.outfield, fit: 'outfield', coachName: C[2], areaId: 'outfield_left',
            drills: [createDrillEntry('cushion_ball', 1, 20), createDrillEntry('fly_ball_dropstep', 2, 20), createDrillEntry('relay_play', 1, 20)] }
        ],
        groupMembers: TX.members.position
      }, flow([[F.warmup, 10], [F.catch, 10]], [[F.cooldown, 5]]));
      if (id === 'batting') return Object.assign(base, {
        layout: 'rotation', totalMinutes: 45, stationCount: 3,
        overallTheme: TX.themes.batting,
        stations: st([['tee_batting_center', 2, C[0], 'backstop_net'], ['continuous_tee', 1, C[1], 'third_base_area'], ['bunt_control', 2, C[2], 'first_base_area']]),
        groupMembers: TX.members.three
      }, flow([[F.warmup, 10], [F.catch, 10]], [[F.baserun, 10]]));
      // standard（前の版のサンプルと同じ。方式は今のまま）
      return Object.assign(base, {
        layout: ['position', 'level'].includes(appState.layout) ? appState.layout : 'rotation',
        totalMinutes: 45, stationCount: 3,
        overallTheme: TX.themes.speed,
        stations: [
          createStationFromDrill(0, 'grounder_transfer', 2, C[0], 'infield_diamond'),
          createStationFromDrill(1, 'tee_batting_center', 1, C[1], 'backstop_net'),
          createStationFromDrill(2, 'lead_steal_reaction', 2, C[2], 'outfield_right')
        ],
        groupMembers: TX.members.three, preDrills: [], postDrills: []
      });
    }
    function applySample(id, silent = false) {
      appState = normalizeLayout(normalizeFlow(buildSample(id)));
      openEntries.clear();
      syncInputsFromState();
      renderAll();
      markClean();
      if (silent) return;
      if (id !== 'standard') { showToast(ut('applySample.1', { name: sampleById(id).name })); return; }
      showToast(isLevel()
        ? ut('applySample.2')
        : isPos()
          ? ut('applySample.3')
          : ut('applySample.4'));
    }
    // 前の版からの呼び名（標準のサンプル）
    function loadSamplePreset(silent = false) { applySample('standard', silent); }
    function openSampleModal() {
      document.getElementById('sample-list').innerHTML = SAMPLES.map(x => `
        <li><button type="button" class="cs-sample" onclick="chooseSample('${x.id}')"><b>${escapeHtml(x.name)}</b><span>${escapeHtml(x.desc)}</span></button></li>`).join('');
      document.getElementById('sample-modal').classList.remove('hidden');
    }
    function closeSampleModal() { document.getElementById('sample-modal').classList.add('hidden'); }
    function chooseSample(id) {
      closeSampleModal();
      if (isDirty()) {
        openConfirm({
          title: ut('chooseSample.1'),
          body: ut('chooseSample.2', { name: sampleById(id).name }),
          ok: ut('chooseSample.3'),
          onOk: () => applySample(id)
        });
        return;
      }
      applySample(id);
    }

    // =========================================================================
    // 3. UI同期＆レンダリングロジック
    // =========================================================================
    function syncInputsFromState() {
      document.getElementById('practice-date').value = appState.practiceDate;
      document.getElementById('start-time').value = appState.startTime;
      document.getElementById('total-minutes').value = appState.totalMinutes;
      document.getElementById('station-count').value = appState.stationCount;
      document.getElementById('overall-theme').value = appState.overallTheme;
      document.getElementById('group-members').value = appState.groupMembers;
      document.getElementById('reflection-note').value = appState.reflectionNote;
      document.getElementById('gather-before').value = appState.gatherBefore;
      document.getElementById('gather-after').value = appState.gatherAfter;
      const gc = document.getElementById('group-count');
      // BaseballDecodeから班を1つ作ったときだけ「1組」を出す（ふだんは2〜4組）
      let one = gc.querySelector('option[value="1"]');
      if (groups().length === 1 && !one) { one = document.createElement('option'); one.value = '1'; one.textContent = ut('syncInputsFromState.1'); gc.prepend(one); }
      if (groups().length !== 1 && one) one.remove();
      gc.value = String(groups().length || 3);
      renderPreDrillInputs();

      document.querySelectorAll('.rating-btn').forEach(btn => {
        btn.setAttribute('aria-pressed', String(btn.dataset.val === appState.rating));
      });
    }

    function updateState() {
      appState.practiceDate = document.getElementById('practice-date').value;
      appState.startTime = document.getElementById('start-time').value;
      appState.totalMinutes = parseInt(document.getElementById('total-minutes').value, 10);
      appState.overallTheme = document.getElementById('overall-theme').value;
      appState.groupMembers = document.getElementById('group-members').value;
      appState.reflectionNote = document.getElementById('reflection-note').value;
      renderTimetable();
    }

    // 全体テーマの見本（key は CS_TEXT の themes）
    function setThemePreset(key) {
      const text = TX.themes[key] || '';
      appState.overallTheme = text;
      document.getElementById('overall-theme').value = text;
      renderTimetable();
      showToast(ut('setThemePreset.1'));
    }

    // 評価の表示（1.6）。保存する値は前の版と同じ。知らない値は、そのまま出す
    // 練習の評価は固定の値（hit・good・again）で保存する（DUGOUTTOOLS.md §6）。表示の文（label）は画面の文言の表から出す。old は前の版の保存の文なので、どの言語でも日本語のまま。段階1より前は表示の文で保存していたので、読むときに読みかえる
    const RATINGS = [
      { v: 'hit', old: '◎ 狙い通り達成', label: ut('RATINGS.hit') },
      { v: 'good', old: '○ 概ね良好', label: ut('RATINGS.good') },
      { v: 'again', old: '△ 要継続反復', label: ut('RATINGS.again') }
    ];
    function normalizeRating(v) {
      const r = RATINGS.find(x => x.v === v || x.old === v);
      return r ? r.v : '';
    }
    function ratingLabel(v) {
      const r = RATINGS.find(x => x.v === v || x.old === v);
      return r ? r.label : String(v);
    }
    function setRating(val) {
      appState.rating = (appState.rating === val) ? '' : val;
      syncInputsFromState();
    }

    function changeStationCount() {
      const newCount = parseInt(document.getElementById('station-count').value, 10);
      const defaultDrills = ['grounder_transfer', 'tee_batting_center', 'lead_steal_reaction', 'bunt_control'];
      const spare = appState.spare.stations;
      // 減らすとき：後ろの班の設定は消さずに、同じ番号の位置に持っておく
      while (appState.stations.length > newCount) {
        const idx = appState.stations.length - 1;
        spare[idx] = appState.stations.pop();
      }
      // 増やすとき：持っておいた設定があれば、そのまま戻す
      while (appState.stations.length < newCount) {
        const idx = appState.stations.length;
        appState.stations.push(spare[idx] || createStationFromDrill(idx, defaultDrills[idx] || 'grounder_transfer', 1));
        spare[idx] = null;
      }
      appState.stationCount = newCount;
      renderAll();
    }

    // タイムテーブル計算
    // 開始時刻（分）。前後が無ければ、ローテは開始時刻から始まる（前の版と同じ）
    function startMinutes() {
      if (window.DTDateTime && typeof window.DTDateTime.parseHHMM === 'function') {
        const parsed = window.DTDateTime.parseHHMM(appState.startTime || '09:30');
        if (parsed !== null) return parsed;
      }
      const [hStr, mStr] = (appState.startTime || '09:30').split(':');
      return parseInt(hStr, 10) * 60 + parseInt(mStr, 10);
    }
    function fmtMins(m) {
      if (window.DTDateTime && typeof window.DTDateTime.formatHHMM === 'function') {
        const formatted = window.DTDateTime.formatHHMM(m);
        if (formatted) return formatted;
      }
      return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    }

    function calculateRotations() {
      const perMin = Math.floor(appState.totalMinutes / appState.stationCount);
      let currentMins = startMinutes() + preMinutesBeforeRotation();

      const slots = [];
      for (let i = 0; i < appState.stationCount; i++) {
        const endMins = currentMins + perMin;
        slots.push({
          round: i + 1,
          start: fmtMins(currentMins),
          end: fmtMins(endMins),
          duration: perMin
        });
        currentMins = endMins;
      }
      // 1ローテはどの班も同じ分数。割り切れない分（余り）は、最後のローテの後にまとめて出す
      const rem = Math.max(0, appState.totalMinutes - perMin * appState.stationCount);
      return { perMin, slots, rem, remStart: fmtMins(currentMins), remEnd: fmtMins(currentMins + rem) };
    }
    const SAFETY_NOTE = ut('SAFETY_NOTE.1');
    const REM_NOTE = ut('REM_NOTE.1');
    function remText(rem) { return ut('remText.1', { rem: rem, REM_NOTE: REM_NOTE }); }
    // 練習の流れの1行の太字の部分（余りは「余り○分（…）」の形で出す）
    function flowItemLabel(it) { return it.kind === 'rem' ? remText(it.minutes) : ut('flowItemLabel.1', { title: it.title, minutes: it.minutes }); }

    // ローテ前の全体の時間（全体練習＋集合）
    function preMinutesBeforeRotation() {
      return (appState.preDrills || []).reduce((a, d) => a + (d.minutes > 0 ? d.minutes : 0), 0) + (appState.gatherBefore || 0);
    }

    // 練習全体の流れ：全体練習（前）→ 集合（前）→ 班別ローテ（余り）→ 全体練習（後）→ 集合（後）・まとめ → 終了
    function calculateSchedule() {
      const { perMin, slots, rem } = calculateRotations();
      const theme = (appState.overallTheme || '').trim();
      const W = isPos() ? ut('calculateSchedule.1') : ut('calculateSchedule.2');
      const split = isPos() ? ut('calculateSchedule.3') : ut('calculateSchedule.4');
      const items = [];
      let cur = startMinutes();
      (appState.preDrills || []).forEach(d => {
        if (!(d.minutes > 0)) return;
        items.push({ kind: 'pre', start: fmtMins(cur), end: fmtMins(cur + d.minutes), minutes: d.minutes,
          title: ut('calculateSchedule.5', { name: (d.name || '').trim() || ut('calculateSchedule.6') }), note: '' });
        cur += d.minutes;
      });
      if (appState.gatherBefore > 0) {
        items.push({ kind: 'gather', start: fmtMins(cur), end: fmtMins(cur + appState.gatherBefore), minutes: appState.gatherBefore,
          title: ut('calculateSchedule.7', { W: W }), note: theme ? ut('calculateSchedule.8', { theme: theme, split: split }) : ut('calculateSchedule.9', { split: split }) });
        cur += appState.gatherBefore;
      }
      const rotStart = cur;
      if (isPos()) {
        cur += appState.totalMinutes;
        items.push({ kind: 'rot', start: fmtMins(rotStart), end: fmtMins(cur), minutes: appState.totalMinutes,
          title: ut('calculateSchedule.10', { layoutName: layoutName(), length: groups().length }),
          note: ut('calculateSchedule.12', { join: groups().map(groupName).join(ut('calculateSchedule.11')) }) });
      } else {
        cur += perMin * slots.length;
        items.push({ kind: 'rot', start: fmtMins(rotStart), end: fmtMins(cur), minutes: perMin * slots.length,
          title: ut('calculateSchedule.13', { length: slots.length }), note: ut('calculateSchedule.14', { perMin: perMin, length: slots.length }) });
        if (rem > 0) {
          items.push({ kind: 'rem', start: fmtMins(cur), end: fmtMins(cur + rem), minutes: rem, title: ut('calculateSchedule.15'), note: '' });
          cur += rem;
        }
      }
      (appState.postDrills || []).forEach(d => {
        if (!(d.minutes > 0)) return;
        items.push({ kind: 'post', start: fmtMins(cur), end: fmtMins(cur + d.minutes), minutes: d.minutes,
          title: ut('calculateSchedule.16', { name: (d.name || '').trim() || ut('calculateSchedule.17') }), note: '' });
        cur += d.minutes;
      });
      if (appState.gatherAfter > 0) {
        items.push({ kind: 'gather', start: fmtMins(cur), end: fmtMins(cur + appState.gatherAfter), minutes: appState.gatherAfter,
          title: ut('calculateSchedule.18', { W: W }), note: theme ? ut('calculateSchedule.19', { theme: theme }) : ut('calculateSchedule.20') });
        cur += appState.gatherAfter;
      }
      const hasFlow = items.some(it => it.kind !== 'rot' && it.kind !== 'rem'); // 余りだけでは「流れ」を出さない（前後なしは今まで通り）
      return { perMin, slots, items, hasFlow, start: fmtMins(startMinutes()), end: fmtMins(cur), totalAll: cur - startMinutes() };
    }

    function renderFlowTimetable() {
      const sch = calculateSchedule();
      const box = document.getElementById('flow-timetable');
      box.hidden = !sch.hasFlow;
      if (!sch.hasFlow) return;
      document.getElementById('flow-sum').textContent = ut('renderFlowTimetable.1', { start: sch.start, end: sch.end, totalAll: sch.totalAll });
      document.getElementById('flow-list').innerHTML = sch.items.map(it => `
        <li class="${it.kind === 'rot' ? 'cs-rot' : ''}">
          <span class="cs-ft">${it.start}${PU.range}${it.end}</span>
          <span class="cs-fl"><b>${escapeHtml(flowItemLabel(it))}</b>${it.note ? `<span>${escapeHtml(it.note)}</span>` : ''}</span>
        </li>`).join('') + `
        <li class="cs-end"><span class="cs-ft">${sch.end}</span><span class="cs-fl"><b>${ut('renderFlowTimetable.2', { totalAll: sch.totalAll })}</b></span></li>`;
    }

    // 全体練習（前・後）の入力。kind：'pre'＝前（preDrills）、'post'＝後（postDrills）
    const FLOW_KIND = { pre: { key: 'preDrills', label: ut('FLOW_KIND.1') }, post: { key: 'postDrills', label: ut('FLOW_KIND.2') } };
    function renderFlowDrillInputs(kind) {
      const K = FLOW_KIND[kind];
      const list = appState[K.key] || [];
      document.getElementById(kind + '-drill-rows').innerHTML = list.map((d, i) => `
        <div class="cs-pre-row">
          <input type="text" class="cs-in cs-name" list="${kind}-candidates" maxlength="40" value="${escapeHtml(d.name)}" placeholder="${ut('renderFlowDrillInputs.1')}" aria-label="${ut('renderFlowDrillInputs.a1', { label: K.label, n: i + 1 })}" oninput="updateFlowDrill('${kind}', ${i}, 'name', this.value)" />
          <input type="number" inputmode="numeric" class="cs-in cs-min" min="0" max="120" step="1" value="${d.minutes}" aria-label="${ut('renderFlowDrillInputs.a2', { label: K.label, n: i + 1 })}" oninput="updateFlowDrill('${kind}', ${i}, 'minutes', this.value)" />
          <button type="button" class="cs-del" aria-label="${ut('renderFlowDrillInputs.a3', { label: K.label, n: i + 1, name: escapeHtml(d.name || ut('renderFlowDrillInputs.2')) })}" onclick="removeFlowDrill('${kind}', ${i})">✕</button>
        </div>`).join('');
      document.getElementById(kind + '-count').textContent = ut('renderFlowDrillInputs.3', { length: list.length, MAX_PRE_DRILLS: MAX_PRE_DRILLS });
      document.getElementById(kind + '-add').hidden = list.length >= MAX_PRE_DRILLS;
      document.getElementById(kind + '-head').hidden = list.length === 0;
    }
    function renderPreDrillInputs() { renderFlowDrillInputs('pre'); renderFlowDrillInputs('post'); }
    function addFlowDrill(kind, name) {
      const key = FLOW_KIND[kind].key;
      if (!Array.isArray(appState[key])) appState[key] = [];
      if (appState[key].length >= MAX_PRE_DRILLS) return;
      appState[key].push({ name: name, minutes: 10 });
      renderFlowDrillInputs(kind);
      renderTimetable();
      if (!name) {
        const rows = document.querySelectorAll('#' + kind + '-drill-rows .cs-name');
        if (rows.length) rows[rows.length - 1].focus();
      }
    }
    function removeFlowDrill(kind, i) {
      appState[FLOW_KIND[kind].key].splice(i, 1);
      renderFlowDrillInputs(kind);
      renderTimetable();
    }
    function updateFlowDrill(kind, i, field, value) {
      const d = (appState[FLOW_KIND[kind].key] || [])[i];
      if (!d) return;
      if (field === 'name') d.name = String(value).slice(0, 40);
      else d.minutes = clampInt(value, 0, 120, 0);
      renderTimetable();
    }
    function addPreDrill(name) { addFlowDrill('pre', name); }
    function removePreDrill(i) { removeFlowDrill('pre', i); }
    function updatePreDrill(i, field, value) { updateFlowDrill('pre', i, field, value); }
    function updateFlowField(field, value) {
      appState[field] = clampInt(value, 0, 60, 0);
      renderTimetable();
    }

    function renderTimetable() {
      renderFlowTimetable();
      const rot = calculateRotations();
      const { perMin, slots } = rot;
      document.getElementById('per-rotation-min').textContent = perMin;

      const pillsContainer = document.getElementById('timetable-pills');
      pillsContainer.innerHTML = slots.map(s => `
        <span class="px-2 py-1 rounded-md bg-surface border border-line shadow-2xs">
          <strong class="text-ink">R${s.round}</strong> ${s.start}${PU.range}${s.end}
        </span>
      `).join('') + (rot.rem > 0 ? `
        <span class="cs-rem">${rot.remStart}${PU.range}${rot.remEnd} ${remText(rot.rem)}</span>` : '');

      document.getElementById('rot-bar').hidden = isPos();
      document.getElementById('pos-bar').hidden = !isPos();
      if (isPos()) {
        const ts = calculateGroupTimes();
        document.getElementById('pos-block-min').textContent = appState.totalMinutes;
        document.getElementById('pos-bar-name').textContent = layoutName();
        document.getElementById('pos-pills').innerHTML = groups().map((g, i) => `
          <span class="cs-pill${ts[i].over ? ' cs-pill-over' : ''}">${ts[i].over ? '⚠️ ' : ''}<b>${escapeHtml(groupName(g, i))}</b> ${ut('renderTimetable.1', { sum: ts[i].sum, totalMinutes: appState.totalMinutes })}</span>`).join('');
        renderPosTimes();
      }
    }

    // 負荷バランスチェッカー描画
    function warnBoxHtml(list) {
      const k = warnKind(list);
      return k ? `<div class="cs-warn-box"><span class="font-extrabold shrink-0">⚠️ ${warnLabel(k)}${PU.colon}</span><span>${PITCHER_WARN}</span></div>` : '';
    }
    // 負荷バランス診断（ローテーション）の結果。画面と AI相談の質問文で同じものを使う
    function rotBalanceResult() {
      const highArmCount = appState.stations.filter(s => s.armLoad >= 2).length;
      const categories = [...new Set(appState.stations.map(s => s.category))];
      const totalArm = appState.stations.reduce((acc, s) => acc + s.armLoad, 0);
      const totalStamina = appState.stations.reduce((acc, s) => acc + s.staminaLoad, 0);
      const max = appState.stationCount * 3;
      if (highArmCount >= 2) return { kind: 'warn', head: ut('rotBalanceResult.1'), totalArm, totalStamina, max, highArmCount,
        text: ut('rotBalanceResult.2', { highArmCount: highArmCount }) };
      if (categories.length === 1 && appState.stations.length > 1) return { kind: 'hint', head: ut('rotBalanceResult.3'), totalArm, totalStamina, max, highArmCount,
        text: ut('rotBalanceResult.4', { v: categories[0] }) };
      return { kind: 'ok', head: ut('rotBalanceResult.5'), totalArm, totalStamina, max, highArmCount,
        text: ut('rotBalanceResult.6') };
    }
    function renderBalanceChecker() {
      if (isPos()) { renderPosBalance(); return; }
      const container = document.getElementById('balance-checker');
      const br = rotBalanceResult();
      const { highArmCount, totalArm, totalStamina } = br;
      const box = { warn: 'text-ink bg-wn', hint: 'text-ink bg-paper', ok: 'text-accent-text bg-accent2' }[br.kind];
      const adviceHtml = `
          <div class="flex items-start gap-2 text-xs ${box} border border-line rounded-xl p-2.5">
            <span class="font-extrabold shrink-0">${br.head}${PU.colon}</span>
            <span>${escapeHtml(br.text)}</span>
          </div>`;

      container.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span class="text-xs font-bold text-muted">${ut('renderBalanceChecker.1')}</span>
          <div class="flex items-center gap-3 text-xs font-bold">
            <span class="text-ink">${ut('renderBalanceChecker.2')} <strong class="${highArmCount >= 2 ? 'text-hit' : 'text-accent-text'}">${totalArm} / ${appState.stationCount * 3}</strong></span>
            <span class="text-ink">${ut('renderBalanceChecker.3')} <strong class="text-ink">${totalStamina} / ${appState.stationCount * 3}</strong></span>
          </div>
        </div>
        ${adviceHtml}${warnBoxHtml(appState.stations)}
      `;
    }

    // ポジション別：同じ組の子は、その組のドリルを全部続けてやる → 組の中で肩肘の負荷が高いメニューが重なっていないかを見る
    // 負荷バランス診断（ポジション別・レベル別）の結果。画面と AI相談の質問文で同じものを使う
    function posBalanceResult() {
      const all = groups().flatMap(g => g.drills);
      const heavy = groups().map((g, i) => ({ name: groupName(g, i), n: g.drills.filter(e => e.armLoad >= 2).length })).filter(x => x.n >= 2);
      const totalArm = all.reduce((a, e) => a + e.armLoad, 0);
      const totalStamina = all.reduce((a, e) => a + e.staminaLoad, 0);
      const r = { all, heavy, totalArm, totalStamina, max: all.length * 3 };
      if (heavy.length) return Object.assign(r, { head: ut('posBalanceResult.1'), text: `${ut('posBalanceResult.3', { join: heavy.map(h => ut('posBalanceResult.2', { name: h.name, n: h.n })).join(PU.list) })}` });
      if (all.length === 0) return Object.assign(r, { head: ut('posBalanceResult.4'), text: ut('posBalanceResult.5') });
      return Object.assign(r, { head: ut('posBalanceResult.6'), text: ut('posBalanceResult.7') });
    }
    function renderPosBalance() {
      const container = document.getElementById('balance-checker');
      const { all, heavy, totalArm, totalStamina } = posBalanceResult();
      let adviceHtml;
      if (heavy.length) {
        adviceHtml = `
          <div class="flex items-start gap-2 text-xs text-ink bg-wn border border-line rounded-xl p-2.5">
            <span class="font-extrabold shrink-0">${ut('renderPosBalance.1')}</span>
            <span>${ut('renderPosBalance.3', { join: heavy.map(h => ut('renderPosBalance.2', { escapeHtml: escapeHtml(h.name), n: h.n })).join(PU.list) })}</span>
          </div>`;
      } else if (all.length === 0) {
        adviceHtml = `
          <div class="flex items-start gap-2 text-xs text-ink bg-paper border border-line rounded-xl p-2.5">
            <span class="font-extrabold shrink-0">${ut('renderPosBalance.4')}</span>
            <span>${ut('renderPosBalance.5')}</span>
          </div>`;
      } else {
        adviceHtml = `
          <div class="flex items-start gap-2 text-xs text-accent-text bg-accent2 border border-line rounded-xl p-2.5">
            <span class="font-extrabold shrink-0">${ut('renderPosBalance.6')}</span>
            <span>${ut('renderPosBalance.7')}</span>
          </div>`;
      }
      container.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span class="text-xs font-bold text-muted">${ut('renderPosBalance.8', { layoutName: layoutName() })}</span>
          <div class="flex items-center gap-3 text-xs font-bold">
            <span class="text-ink">${ut('renderPosBalance.9')} <strong class="${heavy.length ? 'text-hit' : 'text-accent-text'}">${totalArm} / ${all.length * 3}</strong></span>
            <span class="text-ink">${ut('renderPosBalance.10')} <strong class="text-ink">${totalStamina} / ${all.length * 3}</strong></span>
          </div>
        </div>
        ${adviceHtml}${warnBoxHtml(all)}
      `;
    }

    // エリアの重なり（同じエリアに2つ以上）。画面の判定と同じ。[{ area, who:[…] }]
    function areaOverlaps() {
      const list = isPos()
        ? groups().map((g, i) => ({ areaId: g.areaId, who: groupName(g, i) }))
        : appState.stations.map((st, i) => ({ areaId: st.areaId, who: stationName(i) }));
      const by = {};
      list.forEach(x => { const a = FIELD_AREAS.find(f => f.id === x.areaId) || FIELD_AREAS[0]; (by[a.id] = by[a.id] || { area: a.name, who: [] }).who.push(x.who); });
      return Object.values(by).filter(x => x.who.length > 1);
    }

    // ミニグラウンド配置図＆安全チェック描画
    // 配置図の丸の中のコーチ名。日本語は前と同じ6字。英語・スペイン語は「Coach」などの呼び名を外して10字（「Coach Miller」→「Miller」、「Coach Rodríguez」→「Rodríguez」）
    function mapCoachLabel(name) {
      if (UI_LANG === 'ja') return name.slice(0, 6);
      return (name.replace(MP.coachTitle, '').trim() || name).slice(0, 10);
    }
    function renderFieldMap() {
      const markersGroup = document.getElementById('field-markers');
      const areaUsage = {};
      let conflictFound = false;

      let svgContent = '';
      // ポジション別は組の印（組名の1文字目）、ローテーションは班の印（A〜D）
      const markers = isPos()
        ? groups().map((g, i) => ({ areaId: g.areaId, mark: groupName(g, i).slice(0, 1), coachName: g.coachName || '' }))
        : appState.stations.map((st, i) => ({ areaId: st.areaId, mark: stationMark(i), coachName: st.coachName }));
      markers.forEach((st, idx) => {
        const area = FIELD_AREAS.find(a => a.id === st.areaId) || FIELD_AREAS[0];
        const color = STATION_COLORS[idx].hex;

        if (areaUsage[area.id]) {
          conflictFound = true;
        }
        areaUsage[area.id] = (areaUsage[area.id] || 0) + 1;

        // 重なった場合に少しずらす
        const offset = (areaUsage[area.id] - 1) * 18;
        const cx = area.x + offset;
        const cy = area.y - offset * 0.5;

        svgContent += `
          <g transform="translate(${cx}, ${cy})">
            <circle r="16" fill="${color}" fill-opacity="0.22" stroke="${color}" stroke-width="1.5" stroke-dasharray="3 2"/>
            <circle r="11" fill="${color}" stroke="#FFFFFF" stroke-width="1.5"/>
            <text y="3.5" text-anchor="middle" font-size="9.5" font-weight="bold" fill="#FFFFFF">${escapeHtml(st.mark)}</text>
            <rect x="-28" y="13" width="56" height="13" rx="3" fill="#0F1C30" fill-opacity="0.88"/>
            <text y="22" text-anchor="middle" font-size="7.5" font-weight="bold" fill="#FFFFFF">${escapeHtml(mapCoachLabel(st.coachName))}</text>
          </g>
        `;
      });

      markersGroup.innerHTML = svgContent;

      const badge = document.getElementById('safety-badge');
      const msg = document.getElementById('safety-message');
      if (conflictFound) {
        badge.textContent = ut('renderFieldMap.1');
        badge.className = 'text-xs font-bold px-2.5 py-1 rounded-full bg-wn text-ink';
        msg.innerHTML = isPos() ? ut('renderFieldMap.2') : ut('renderFieldMap.3');
      } else {
        badge.textContent = ut('renderFieldMap.6');
        badge.className = 'text-xs font-bold px-2.5 py-1 rounded-full bg-accent2 text-accent-text';
        msg.textContent = isPos()
          ? ut('renderFieldMap.7')
          : ut('renderFieldMap.8');
      }
    }

    // BaseballDecode の語へのリンク（対応表のものだけ。印刷・画像・共有文・AI相談文には入れない）
    const BD_TERM_LINKS = {
      grounder_transfer: [['fld-003', ut('BD_TERM_LINKS.1'), 'BD_TERM_LINKS.1'], ['fld-002', ut('BD_TERM_LINKS.2'), 'BD_TERM_LINKS.2']],
      relay_play: [['fld-006', ut('BD_TERM_LINKS.3'), 'BD_TERM_LINKS.3'], ['tac-009', ut('BD_TERM_LINKS.4'), 'BD_TERM_LINKS.4']],
      tee_batting_center: [['bat-001', ut('BD_TERM_LINKS.5'), 'BD_TERM_LINKS.5'], ['bat-005', ut('BD_TERM_LINKS.6'), 'BD_TERM_LINKS.6']],
      continuous_tee: [['bat-003', ut('BD_TERM_LINKS.7'), 'BD_TERM_LINKS.7']],
      bunt_control: [['tac-006', ut('BD_TERM_LINKS.8'), 'BD_TERM_LINKS.8']],
      quick_throw_accuracy: [['fld-003', ut('BD_TERM_LINKS.9'), 'BD_TERM_LINKS.9']],
      lead_steal_reaction: [['run-003', ut('BD_TERM_LINKS.10'), 'BD_TERM_LINKS.10'], ['run-001', ut('BD_TERM_LINKS.11'), 'BD_TERM_LINKS.11']],
      baserunning_turn: [['run-002', ut('BD_TERM_LINKS.12'), 'BD_TERM_LINKS.12']],
      bullpen_pitch: [['pit-003', ut('BD_TERM_LINKS.13'), 'BD_TERM_LINKS.13'], ['pit-001', ut('BD_TERM_LINKS.14'), 'BD_TERM_LINKS.14']],
      catcher_blocking: [['fld-007', ut('BD_TERM_LINKS.15'), 'BD_TERM_LINKS.15'], ['fld-010', ut('BD_TERM_LINKS.16'), 'BD_TERM_LINKS.16']],
      pitcher_pickoff_fielding: [['tac-005', ut('BD_TERM_LINKS.17'), 'BD_TERM_LINKS.17'], ['pit-007', ut('BD_TERM_LINKS.18'), 'BD_TERM_LINKS.18']],
      ball_around_infield: [['fld-008', ut('BD_TERM_LINKS.19'), 'BD_TERM_LINKS.19']],
      rundown: [['run-008', ut('BD_TERM_LINKS.20'), 'BD_TERM_LINKS.20'], ['tac-010', ut('BD_TERM_LINKS.21'), 'BD_TERM_LINKS.21']],
      bunt_defense: [['tac-001', ut('BD_TERM_LINKS.22'), 'BD_TERM_LINKS.22']],
      cushion_ball: [['tac-009', ut('BD_TERM_LINKS.23'), 'BD_TERM_LINKS.23']],
      catcher_throw_second: [['fld-007', ut('BD_TERM_LINKS.24'), 'BD_TERM_LINKS.24']],
      first_base_run: [['run-007', ut('BD_TERM_LINKS.25'), 'BD_TERM_LINKS.25']],
    };
    // BaseballDecode の入口（同じ言語の版。段階4a）
    const BD_BASE = LANG_ENTRY.bd || '/BaseballDecode/';
    function bdTermLinksHtml(drillId) {
      // 語の名前がその言語の表にないときは、リンクを出さない（日本語の語の名前を出さない。I18N.md）
      const links = (BD_TERM_LINKS[drillId] || []).filter(([, name, key]) => UI_LANG === 'ja' || (UI_STRINGS[UI_LANG] && UI_STRINGS[UI_LANG][key] !== undefined));
      if (!links.length) return '';
      return `<p class="cs-cross-links">${ut('bdTermLinksHtml.1')}${links.map(([id, name]) => `<a href="${BD_BASE}#${id}">${escapeHtml(name)}</a>`).join('')}</p>`;
    }

    // ステーション設計ボード描画
    function renderStations() {
      const grid = document.getElementById('stations-grid');
      // 本体の幅は PC でも 540px・1列（DUGOUTTOOLS.md §4）
      grid.className = 'grid grid-cols-1 ' + (appState.stationCount === 4 ? 'gap-4' : 'gap-5');

      grid.innerHTML = appState.stations.map((st, idx) => {
        const theme = STATION_COLORS[idx];
        const currentDrill = DRILL_LIBRARY.find(d => d.id === st.drillId);

        // ドリル選択肢生成（カテゴリ別グループ化）
        const categories = [ut('renderStations.1'), ut('renderStations.2'), ut('renderStations.3'), ut('renderStations.4'), ut('renderStations.5')];
        const drillOptionsHtml = categories.map(cat => {
          const items = DRILL_LIBRARY.filter(d => d.category === cat);
          return `<optgroup label="${PU.lb}${cat}${PU.rb}">
            ${items.map(d => `<option value="${d.id}" ${d.id === st.drillId ? 'selected' : ''}>${d.name}</option>`).join('')}
          </optgroup>`;
        }).join('');

        const areaOptionsHtml = FIELD_AREAS.map(a =>
          `<option value="${a.id}" ${a.id === st.areaId ? 'selected' : ''}>${a.name}</option>`
        ).join('');

        return `
          <article class="bg-surface rounded-2xl shadow-sm border-2 ${theme.border} overflow-hidden flex flex-col">
            <!-- カードヘッダー -->
            <div class="${theme.badge} ${theme.ink} px-4 py-3 flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="px-2.5 py-0.5 rounded-lg bg-surface ${theme.text} font-black text-sm tracking-wide">${stationName(idx)}</span>
                <span class="text-xs font-bold">${st.category}</span>
              </div>
              <div class="flex items-center gap-1.5">
                <span class="text-[11px] font-bold bg-surface ${theme.text} px-2 py-0.5 rounded-md">
                  ${ut('renderStations.6', { repeat: '●'.repeat(st.armLoad), repeat2: '○'.repeat(3 - st.armLoad) })}
                </span>
              </div>
            </div>

            <div class="p-4 space-y-3.5 flex-1 flex flex-col">
              <!-- 担当コーチ & 配置場所 -->
              <div class="grid grid-cols-2 gap-2.5">
                <div>
                  <label class="block text-[11px] font-bold text-muted mb-1">${ut('renderStations.7')}</label>
                  <input type="text" value="${escapeHtml(st.coachName)}"
                    oninput="updateStationField(${idx}, 'coachName', this.value)"
                    placeholder="${ut('renderStations.8')}"
                    class="w-full rounded-lg border border-line px-2.5 py-1.5 text-xs font-bold text-ink focus:outline-none focus:ring-2 focus:ring-accent" />
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-muted mb-1">${ut('renderStations.9')}</label>
                  <select onchange="updateStationField(${idx}, 'areaId', this.value)"
                    class="w-full rounded-lg border border-line px-2 py-1.5 text-xs font-semibold bg-surface focus:outline-none focus:ring-2 focus:ring-accent">
                    ${areaOptionsHtml}
                  </select>
                </div>
              </div>

              <!-- ドリル選択 -->
              <div>
                <label class="block text-[11px] font-bold text-muted mb-1">${ut('renderStations.10')}</label>
                <select onchange="changeStationDrill(${idx}, this.value)"
                  class="w-full rounded-xl border border-line px-3 py-2 text-xs sm:text-sm font-extrabold text-ink bg-paper focus:outline-none focus:ring-2 focus:ring-accent">
                  ${drillOptionsHtml}
                </select>
                <input type="text" value="${escapeHtml(st.customDrillName)}"
                  oninput="updateStationField(${idx}, 'customDrillName', this.value)"
                  placeholder="${ut('renderStations.11')}"
                  class="mt-1.5 w-full rounded-lg border border-line px-2.5 py-1 text-xs text-ink focus:outline-none focus:border-muted" />
              </div>

              ${needsPitcherWarn([st]) ? `<p class="cs-warn">⚠️ ${PITCHER_WARN}</p>` : ''}
              <!-- 段階1〜3の切り替え -->
              <div>
                <div class="flex items-center justify-between mb-1">
                  <label class="text-[11px] font-bold text-muted">${ut('renderStations.12')}</label>
                  <span class="text-[10px] font-bold ${theme.text}">${ut('renderStations.13')}</span>
                </div>
                <div class="grid grid-cols-3 gap-1 bg-paper p-1 rounded-xl">
                  ${[1, 2, 3].map(stepNum => {
                    const active = st.step === stepNum;
                    const stepTitles = STEP_TITLES;
                    return `<button type="button" onclick="changeStationStep(${idx}, ${stepNum})"
                      class="py-1.5 px-1 rounded-lg text-[11px] font-extrabold transition ${active ? 'bg-ink text-surface shadow-xs' : 'text-muted hover:bg-surface'}">
                      ${stepTitles[stepNum - 1]}
                    </button>`;
                  }).join('')}
                </div>
              </div>

              <!-- コーチ間の統一指導基準ボックス -->
              <div class="rounded-xl bg-paper border border-line p-3 space-y-2">
                <div class="flex items-center gap-1.5 text-xs font-extrabold text-ink">
                  <span class="w-2 h-2 rounded-full bg-ink"></span>
                  ${ut('renderStations.14')}
                </div>
                <textarea rows="2" oninput="updateStationField(${idx}, 'coachFocus', this.value)"
                  class="w-full rounded-lg border border-line bg-surface p-2 text-xs font-semibold text-ink focus:outline-none focus:ring-1 focus:ring-accent">${escapeHtml(st.coachFocus)}</textarea>
                <div>
                  <label class="block text-[10px] font-bold text-hit mb-0.5">${ut('renderStations.15')}</label>
                  <input type="text" value="${escapeHtml(st.coachNg)}"
                    oninput="updateStationField(${idx}, 'coachNg', this.value)"
                    class="w-full rounded-lg border border-line bg-surface px-2.5 py-1 text-xs text-ink focus:outline-none" />
                </div>
              </div>

              ${bdTermLinksHtml(st.drillId)}
              <!-- 選手同士の声かけミッション（バディ・チェック） -->
              <div class="rounded-xl bg-accent2 border border-line p-3 space-y-2 mt-auto">
                <div class="flex items-center justify-between">
                  <span class="text-xs font-extrabold text-accent-text flex items-center gap-1.5">
                    <svg class="w-4 h-4 text-accent-text" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
                    ${ut('renderStations.16')}
                  </span>
                  <span class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-surface text-accent-text">${ut('renderStations.17')}</span>
                </div>
                <div>
                  <label class="block text-[10px] font-bold text-accent-text mb-0.5">${ut('renderStations.18')}</label>
                  <textarea rows="2" oninput="updateStationField(${idx}, 'buddyWatch', this.value)"
                    class="w-full rounded-lg border border-line bg-surface p-2 text-xs text-ink focus:outline-none focus:ring-1 focus:ring-accent">${escapeHtml(st.buddyWatch)}</textarea>
                </div>
                <div>
                  <label class="block text-[10px] font-bold text-accent-text mb-0.5">${ut('renderStations.19')}</label>
                  <input type="text" value="${escapeHtml(st.buddyVoice)}"
                    oninput="updateStationField(${idx}, 'buddyVoice', this.value)"
                    class="w-full rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-extrabold text-accent-text focus:outline-none" />
                </div>
              </div>
            </div>
          </article>
        `;
      }).join('');
    }

    function updateStationField(idx, field, value) {
      appState.stations[idx][field] = value;
      if (field === 'areaId' || field === 'coachName') {
        renderFieldMap();
      }
    }

    function changeStationDrill(idx, drillId) {
      const current = appState.stations[idx];
      appState.stations[idx] = createStationFromDrill(idx, drillId, 1, current.coachName, current.areaId);
      renderAll();
      showToast(ut('changeStationDrill.1', { stationName: stationName(idx) }));
    }

    function changeStationStep(idx, stepNum) {
      const current = appState.stations[idx];
      const drill = DRILL_LIBRARY.find(d => d.id === current.drillId);
      if (drill && drill.steps[stepNum]) {
        const sData = drill.steps[stepNum];
        current.step = stepNum;
        current.coachFocus = sData.coachFocus;
        current.coachNg = sData.coachNg;
        current.buddyWatch = sData.buddyWatch;
        current.buddyVoice = sData.buddyVoice;
        renderStations();
        showToast(ut('changeStationStep.1', { stationName: stationName(idx), stepNum: stepNum }));
      }
    }

    function renderAll() {
      applyLayoutUI();
      renderTimetable();
      renderBalanceChecker();
      renderFieldMap();
      if (isPos()) renderPosBoard(); else renderStations();
    }

    // 組み方に合わせて、見出し・入力欄の出し分けと言葉をそろえる
    function applyLayoutUI() {
      const pos = isPos();
      document.querySelectorAll('#layout-seg [data-layout]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.layout === appState.layout)));
      // 方式の説明は、選んでいる方式の1行だけ出す（1.10）
      document.querySelectorAll('#layout-modes [data-mode]').forEach(li => { const on = li.dataset.mode === appState.layout; li.classList.toggle('on', on); li.hidden = !on; });
      // 用語：ローテーション＝「班」がステーションを順に回る／ポジション別・レベル別＝「組」が場所を動かずメニューを順に行う
      document.getElementById('layout-note').textContent = pos
        ? ut('applyLayoutUI.1')
        : ut('applyLayoutUI.2');
      document.getElementById('total-hint').textContent = pos
        ? ut('applyLayoutUI.3')
        : ut('applyLayoutUI.4');
      document.getElementById('station-count-wrap').hidden = pos;
      document.getElementById('group-count-wrap').hidden = !pos;
      document.querySelectorAll('.cs-w').forEach(el => { el.textContent = pos ? ut('applyLayoutUI.5') : ut('applyLayoutUI.6'); });
      document.querySelectorAll('.cs-split').forEach(el => { el.textContent = pos ? ut('applyLayoutUI.7') : ut('applyLayoutUI.8'); });
      document.getElementById('stations-grid').hidden = pos;
      document.getElementById('pos-board').hidden = !pos;
      document.getElementById('board-title').textContent = pos
        ? ut('applyLayoutUI.9', { layoutName: layoutName() })
        : ut('applyLayoutUI.10');
      document.getElementById('board-desc-rot').hidden = pos;
      document.getElementById('board-desc-pos').hidden = !pos;
      document.getElementById('board-desc-level').hidden = !isLevel();
      // 班分けメモ：組の方式では「組」の言い方と例にする（1.10。入力した文はそのまま）
      document.getElementById('members-note').textContent = pos
        ? ut('applyLayoutUI.11')
        : ut('applyLayoutUI.12');
      document.getElementById('group-members').placeholder = !pos
        ? ut('applyLayoutUI.13')
        : isLevel()
          ? ut('applyLayoutUI.14')
          : ut('applyLayoutUI.15');
    }

    function setLayout(v) {
      v = ['position', 'level'].includes(v) ? v : 'rotation';
      if (appState.layout === v) return;
      appState.layout = v;
      if (v === 'position' && appState.posGroups.length === 0) appState.posGroups = defaultPosGroups();
      if (v === 'level' && appState.levelGroups.length === 0) appState.levelGroups = defaultLevelGroups();
      openEntries.clear();
      syncInputsFromState();
      renderAll();
      showToast(v === 'rotation' ? ut('setLayout.1') : ut('setLayout.2', { layoutName: layoutName() }));
    }

    function changeGroupCount() {
      const n = clampInt(document.getElementById('group-count').value, groups().length === 1 ? 1 : MIN_GROUPS, MAX_GROUPS, 3);
      const list = groups().slice();
      const spare = appState.spare[isLevel() ? 'level' : 'position'];
      while (list.length > n) { const i = list.length - 1; spare[i] = list.pop(); }
      while (list.length < n) {
        const i = list.length;
        list.push(spare[i] || (isLevel() ? newLevelGroup(i) : newPosGroup(i)));
        spare[i] = null;
      }
      setGroups(list);
      openEntries.clear();
      renderAll();
    }

    // レベル別：向きで並べかえず、種類ごとに出す（ローテーションと同じ）
    const DRILL_CATEGORIES = CATEGORY_KEYS.map(k => TX.categories[k]);
    function categoryOptions(selectedId) {
      return DRILL_CATEGORIES.map(cat => `<optgroup label="${PU.lb}${cat}${PU.rb}">
        ${DRILL_LIBRARY.filter(d => d.category === cat).map(d => `<option value="${d.id}" ${d.id === selectedId ? 'selected' : ''}>${escapeHtml(d.name)}</option>`).join('')}
      </optgroup>`).join('');
    }
    // ドリルの選択肢（ポジション別）：その組に向くもの → 全員向け → ほか の順に出す
    function drillOptionsFor(fit, selectedId) {
      const sets = [];
      if (fit !== 'all') sets.push([ut('drillOptionsFor.1', { v: FIT_LABELS[fit] }), DRILL_LIBRARY.filter(d => d.fits.includes(fit))]);
      sets.push([ut('drillOptionsFor.2'), DRILL_LIBRARY.filter(d => d.fits.includes('all'))]);
      sets.push([ut('drillOptionsFor.3'), DRILL_LIBRARY.filter(d => !d.fits.includes('all') && (fit === 'all' || !d.fits.includes(fit)))]);
      return sets.filter(([, list]) => list.length).map(([label, list]) => `<optgroup label="${label}">
        ${list.map(d => `<option value="${d.id}" ${d.id === selectedId ? 'selected' : ''}>${escapeHtml(d.name)}</option>`).join('')}
      </optgroup>`).join('');
    }

    const openEntries = new Set(); // 開いている「指導ポイント・声かけ」（組-番号）
    function toggleEntry(key, open) { if (open) openEntries.add(key); else openEntries.delete(key); }
    function timeLabel(t) { return t ? `${t.start}${PU.range}${t.end}${t.over ? ut('timeLabel.1') : ''}` : ''; }

    function renderPosBoard() {
      const box = document.getElementById('pos-board');
      box.innerHTML = groups().map((g, gi) => {
        const theme = STATION_COLORS[gi];
        const gname = escapeHtml(groupName(g, gi));
        const areaOpts = FIELD_AREAS.map(a => `<option value="${a.id}" ${a.id === g.areaId ? 'selected' : ''}>${a.name}</option>`).join('');
        const fitOpts = FIT_KEYS.map(f => `<option value="${f}" ${g.fit === f ? 'selected' : ''}>${FIT_LABELS[f]}</option>`).join('');
        const entries = g.drills.map((e, i) => {
          const d = drillById(e.drillId);
          const key = gi + '-' + i;
          const no = ut('renderPosBoard.1', { gname: gname, v: i + 1 });
          return `<li class="cs-entry">
            <div class="cs-entry-top"><span class="cs-entry-no">${i + 1}</span><span class="cs-entry-time" id="gt-${gi}-${i}"></span></div>
            ${isBdEntry(e)
              ? `<p class="cs-bd-name" style="margin:0;font-size:15px;font-weight:800;color:var(--ink);line-height:1.45;word-break:break-word">${escapeHtml(e.customDrillName)}</p>`
              : `<select class="cs-in cs-full" aria-label="${ut('renderPosBoard.a1', { no })}" onchange="changeGroupDrill(${gi}, ${i}, this.value)">${isLevel() ? categoryOptions(e.drillId) : drillOptionsFor(g.fit, e.drillId)}</select>`}
            <p class="cs-fit">${isBdEntry(e)
              ? (e.termId ? `<a class="cs-bd-src" href="${BD_BASE}#${e.termId}" target="_blank" rel="noopener">${ut('renderPosBoard.2')}</a>` : ut('renderPosBoard.3'))
              : ut('renderPosBoard.4', { fitsLabel: fitsLabel(d) })}${PU.indent}${ut('renderPosBoard.5', { repeat: '●'.repeat(e.armLoad), repeat2: '○'.repeat(3 - e.armLoad) })}</p>
            ${needsPitcherWarn([e]) ? `<p class="cs-warn">⚠️ ${PITCHER_WARN}</p>` : ''}
            <div class="cs-entry-ctl">
              <input type="number" inputmode="numeric" class="cs-in cs-min" min="0" max="120" step="1" value="${e.minutes}" aria-label="${ut('renderPosBoard.a2', { no })}" oninput="updateEntryMinutes(${gi}, ${i}, this.value)" /><span class="cs-unit">${ut('renderPosBoard.6')}</span>
              <span class="cs-sp"></span>
              <button type="button" class="cs-icon" aria-label="${ut('renderPosBoard.a3', { no })}" onclick="moveGroupDrill(${gi}, ${i}, -1)" ${i === 0 ? 'disabled' : ''}>↑</button>
              <button type="button" class="cs-icon" aria-label="${ut('renderPosBoard.a4', { no })}" onclick="moveGroupDrill(${gi}, ${i}, 1)" ${i === g.drills.length - 1 ? 'disabled' : ''}>↓</button>
              <button type="button" class="cs-del" aria-label="${ut('renderPosBoard.a5', { no, name: escapeHtml(e.customDrillName) })}" onclick="removeGroupDrill(${gi}, ${i})">✕</button>
            </div>
            <details class="cs-det" ${openEntries.has(key) ? 'open' : ''} ontoggle="toggleEntry('${key}', this.open)">
              <summary><span class="cs-step-tag">${isBdEntry(e) ? 'BaseballDecode' : STEP_TITLES[e.step - 1]}</span>${ut('renderPosBoard.7')}</summary>
              ${isBdEntry(e) ? '' : `<div class="cs-seg cs-seg3" role="group" aria-label="${ut('renderPosBoard.a6', { no })}">${[1, 2, 3].map(n => `<button type="button" aria-pressed="${e.step === n}" onclick="changeGroupStep(${gi}, ${i}, ${n})">${STEP_TITLES[n - 1]}</button>`).join('')}</div>`}
              <label class="cs-lab">${ut('renderPosBoard.8')}<input class="cs-in cs-full" maxlength="60" value="${escapeHtml(e.customDrillName)}" oninput="updateEntryField(${gi}, ${i}, 'customDrillName', this.value)" /></label>
              <label class="cs-lab">${ut('renderPosBoard.9')}<textarea class="cs-in cs-ta" rows="3" oninput="updateEntryField(${gi}, ${i}, 'coachFocus', this.value)">${escapeHtml(e.coachFocus)}</textarea></label>
              <label class="cs-lab cs-lab-ng">${ut('renderPosBoard.10')}<textarea class="cs-in cs-ta" rows="2" oninput="updateEntryField(${gi}, ${i}, 'coachNg', this.value)">${escapeHtml(e.coachNg)}</textarea></label>
              <label class="cs-lab">${ut('renderPosBoard.11')}<textarea class="cs-in cs-ta" rows="2" oninput="updateEntryField(${gi}, ${i}, 'buddyWatch', this.value)">${escapeHtml(e.buddyWatch)}</textarea></label>
              <label class="cs-lab">${ut('renderPosBoard.12')}<input class="cs-in cs-full" value="${escapeHtml(e.buddyVoice)}" oninput="updateEntryField(${gi}, ${i}, 'buddyVoice', this.value)" /></label>
              ${isBdEntry(e) ? '' : bdTermLinksHtml(e.drillId)}
            </details>
          </li>`;
        }).join('');
        return `<article class="cs-group" style="border-color:${theme.hex}">
          <div class="${theme.badge} ${theme.ink} cs-group-head">
            <span class="cs-group-no bg-surface ${theme.text}">${gi + 1}</span>
            <input class="cs-in cs-gname" maxlength="${GROUP_NAME_MAX}" value="${escapeHtml(g.name)}" placeholder="${ut('renderPosBoard.a7', { n: gi + 1 })}" aria-label="${ut('renderPosBoard.a8', { n: gi + 1 })}" oninput="updateGroupField(${gi}, 'name', this.value)" />
          </div>
          <div class="cs-group-body">
            <div class="cs-grid2">
              <label class="cs-lab">${ut('renderPosBoard.13')}<input class="cs-in cs-full" maxlength="30" value="${escapeHtml(g.coachName)}" placeholder="${ut('renderPosBoard.14')}" oninput="updateGroupField(${gi}, 'coachName', this.value)" /></label>
              <label class="cs-lab">${ut('renderPosBoard.15')}<select class="cs-in cs-full" onchange="updateGroupField(${gi}, 'areaId', this.value)">${areaOpts}</select></label>
            </div>
            <label class="cs-lab" ${isLevel() ? 'hidden' : ''}>${ut('renderPosBoard.16')}<select class="cs-in cs-full" onchange="updateGroupField(${gi}, 'fit', this.value)">${fitOpts}</select></label>
            <p class="cs-flow-sub">${ut('renderPosBoard.17')}</p>
            ${g.drills.length ? `<ol class="cs-entries">${entries}</ol>` : ut('renderPosBoard.18')}
            <button type="button" class="cs-chip" onclick="addGroupDrill(${gi})" ${g.drills.length >= MAX_GROUP_DRILLS ? 'hidden' : ''}>${ut('renderPosBoard.19')}</button>
            <p class="cs-gsum" id="gsum-${gi}" aria-live="polite"></p>
          </div>
        </article>`;
      }).join('');
      renderPosTimes();
    }

    // 分数や開始時刻が変わったとき、入力欄を作り直さずに時刻と合計だけ書きかえる
    function renderPosTimes() {
      if (!isPos()) return;
      calculateGroupTimes().forEach((t, gi) => {
        t.items.forEach((it, i) => {
          const el = document.getElementById(`gt-${gi}-${i}`);
          if (el) { el.textContent = timeLabel(it); el.classList.toggle('cs-over', it.over); }
        });
        const s = document.getElementById('gsum-' + gi);
        if (s) { s.textContent = (t.over > 0 ? '⚠️ ' : '') + groupSumText(t); s.classList.toggle('cs-gsum-over', t.over > 0); }
      });
    }

    function updateGroupField(gi, field, value) {
      const g = groups()[gi];
      if (!g) return;
      if (field === 'name') g.name = String(value).slice(0, GROUP_NAME_MAX);
      else if (field === 'coachName') g.coachName = String(value).slice(0, 30);
      else if (field === 'areaId') { if (FIELD_AREAS.some(a => a.id === value)) g.areaId = value; }
      else if (field === 'fit') { g.fit = FIT_KEYS.includes(value) ? value : 'all'; renderPosBoard(); }
      renderTimetable();
      renderBalanceChecker();
      renderFieldMap();
    }
    function addGroupDrill(gi) {
      const g = groups()[gi];
      if (!g || g.drills.length >= MAX_GROUP_DRILLS) return;
      // ポジション別：その組に向くもの → 全員向け の順。レベル別：図鑑の順。まだ組に無いドリルを選ぶ
      const fitList = isLevel() ? DRILL_LIBRARY : DRILL_LIBRARY.filter(d => d.fits.includes(g.fit));
      const cands = fitList.concat(DRILL_LIBRARY.filter(d => d.fits.includes('all') && !fitList.includes(d)));
      const pick = cands.find(d => !g.drills.some(e => e.drillId === d.id)) || cands[0] || DRILL_LIBRARY[0];
      const left = calculateGroupTimes()[gi].left;
      const m = left >= 5 ? Math.min(15, left) : 10;
      const step = isLevel() ? levelStep(gi) : 1;
      g.drills.push(createDrillEntry(pick.id, step, m));
      renderAll();
      showToast(`${ut('addGroupDrill.2', { groupName: groupName(g, gi), name: pick.name, v: isLevel() ? ut('addGroupDrill.1', { step: step }) : '', m: m })}`);
    }
    function removeGroupDrill(gi, i) {
      const g = groups()[gi];
      if (!g || !g.drills[i]) return;
      const name = g.drills[i].customDrillName;
      g.drills.splice(i, 1);
      openEntries.clear();
      renderAll();
      showToast(ut('removeGroupDrill.1', { groupName: groupName(g, gi), name: name }));
    }
    function moveGroupDrill(gi, i, dir) {
      const g = groups()[gi];
      const j = i + dir;
      if (!g || j < 0 || j >= g.drills.length) return;
      [g.drills[i], g.drills[j]] = [g.drills[j], g.drills[i]];
      openEntries.clear();
      renderPosBoard();
      renderTimetable();
      const btn = document.querySelector(`#pos-board article:nth-child(${gi + 1}) .cs-entries > li:nth-child(${j + 1}) .cs-icon[aria-label$="${dir < 0 ? ut('moveGroupDrill.1') : ut('moveGroupDrill.2')}"]`);
      if (btn && !btn.disabled) btn.focus();
    }
    function changeGroupDrill(gi, i, drillId) {
      const g = groups()[gi];
      if (!g || !g.drills[i]) return;
      g.drills[i] = createDrillEntry(drillId, isLevel() ? levelStep(gi) : 1, g.drills[i].minutes);
      renderAll();
      showToast(ut('changeGroupDrill.1', { groupName: groupName(g, gi), v: i + 1, customDrillName: g.drills[i].customDrillName }));
    }
    function changeGroupStep(gi, i, n) {
      const g = groups()[gi];
      const e = g && g.drills[i];
      const d = e && drillById(e.drillId);
      if (!d || !d.steps[n]) return;
      const s = d.steps[n];
      Object.assign(e, { step: n, coachFocus: s.coachFocus, coachNg: s.coachNg, buddyWatch: s.buddyWatch, buddyVoice: s.buddyVoice });
      openEntries.add(gi + '-' + i);
      renderPosBoard();
      showToast(ut('changeGroupStep.1', { groupName: groupName(g, gi), customDrillName: e.customDrillName, n: n }));
    }
    function updateEntryMinutes(gi, i, value) {
      const e = groups()[gi] && groups()[gi].drills[i];
      if (!e) return;
      e.minutes = clampInt(value, 0, 120, 0);
      renderTimetable();
    }
    function updateEntryField(gi, i, field, value) {
      const e = groups()[gi] && groups()[gi].drills[i];
      if (!e) return;
      e[field] = String(value).slice(0, field === 'customDrillName' ? 60 : 300);
    }

    // =========================================================================
    // 4. アウトプット機能（A4ブリーフィングシート＆LINE共有テキスト）
    // =========================================================================
    // 前後があるときだけ、練習の流れ（時刻つき）を時間割の上に出す
    function flowTableHtml(sch) {
      return sch.hasFlow ? `
        <div class="mb-3">
          <div class="text-xs font-extrabold text-ink mb-1">${ut('flowTableHtml.1', { start: sch.start, end: sch.end })}</div>
          <table class="w-full border-collapse text-xs">
            <tbody>
              ${sch.items.map(it => `
                <tr>
                  <td class="border border-line px-2 py-1 font-extrabold bg-paper text-center">${it.start}${PU.range}${it.end}</td>
                  <td class="border border-line px-2 py-1 text-ink"><strong>${escapeHtml(flowItemLabel(it))}</strong>${it.note ? `${PU.indent}${escapeHtml(it.note)}` : ''}${it.kind === 'rot' ? ut('flowTableHtml.2') : ''}</td>
                </tr>`).join('')}
              <tr>
                <td class="border border-line px-2 py-1 font-extrabold bg-paper text-center">${sch.end}</td>
                <td class="border border-line px-2 py-1 font-extrabold text-ink">${ut('flowTableHtml.3', { totalAll: sch.totalAll })}</td>
              </tr>
            </tbody>
          </table>
        </div>` : '';
    }

    // A4の下段：メンバー（載せないときは出さない）＋ 練習後メモ ＋ アプリへの帯（1.7）
    let a4HideMembers = false; // 初期はオフ（今まで通り載せる）。保存はしない（開いたときはいつもオフ）
    function a4BottomHtml(label, empty) {
      const memo = `
          <div class="border border-line rounded-xl p-2.5">
            <div class="text-xs font-extrabold text-ink mb-1">${ut('a4BottomHtml.1')}</div>
            <div class="text-xs text-ink min-h-[48px] whitespace-pre-wrap">${escapeHtml(appState.reflectionNote || ut('a4BottomHtml.2'))}</div>
          </div>`;
      const body = a4HideMembers
        ? `<div class="pt-1">${memo}</div>`
        : `<div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div class="border border-line rounded-xl p-2.5 bg-paper">
            <div class="text-xs font-extrabold text-ink mb-1">■ ${label}</div>
            <pre class="text-xs font-sans whitespace-pre-wrap text-ink leading-relaxed">${escapeHtml(appState.groupMembers || empty)}</pre>
          </div>${memo}
        </div>`;
      return body + creditBandHtml();
    }
    function toggleA4Members(on) {
      a4HideMembers = !!on;
      const y = document.getElementById('briefing-modal').scrollTop;
      openBriefingModal();
      document.getElementById('briefing-modal').scrollTop = y;
    }

    // A4の下の帯：アプリ名・URL・QRコード（DUGOUTTOOLS.md §7 の共有画像の帯と同じ作り。外部サービスは使わない）
    // 帯と QR コードの飛び先：その言語の入口（段階4a）
    const APP_URL = 'https://yatti3g-byte.github.io/CoachSync/' + (LANG_ENTRY.segment || '');
    function qrSvg(text, px) {
      const q = (window.DTQR && typeof window.DTQR.matrix === 'function') ? window.DTQR.matrix(text) : qrMatrix(text); // shared/qr.v1.js が読み込めないときは今の qrMatrix（予備）
      if (!q) return '';
      const n = q.length, Z = 4, W = n + Z * 2; // まわりに4マスの余白（読み取りに必要）
      let d = '';
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q[r][c]) d += `M${c + Z} ${r + Z}h1v1h-1z`;
      return `<svg class="cs-qr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${W}" width="${px}" height="${px}" shape-rendering="crispEdges" role="img" aria-label="${ut('qrSvg.1')}"><rect width="${W}" height="${W}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
    }
    function creditBandHtml() {
      const mark = `<svg class="cs-credit-mark" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="36" height="36" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#2f7d4f"/><g transform="translate(9 9) scale(.72)"><rect x="25" y="7" width="14" height="14" rx="3" transform="rotate(45 32 14)" fill="#7fb592"/><rect x="7" y="25" width="14" height="14" rx="3" transform="rotate(45 14 32)" fill="#fff"/><rect x="43" y="25" width="14" height="14" rx="3" transform="rotate(45 50 32)" fill="#7fb592"/><path d="M24.5 44 H39.5 V51 L32 58 L24.5 51 Z" fill="#fff"/></g></svg>`;
      return `
        <div class="cs-credit">
          ${mark}
          <div class="cs-credit-text">
            <b>${ut('creditBandHtml.1')}</b>
            <span class="cs-credit-url">${APP_URL.replace(/^https:\/\//, '')}</span>
            <span class="cs-credit-hint">${ut('creditBandHtml.2')}</span>
          </div>
          ${qrSvg(APP_URL, 96)}
        </div>`;
    }

    /* QRコード生成（外部ライブラリなし。FormNote の qrMatrix() と同じ）。バイトモード・誤り訂正L・バージョン1〜4 */
    function qrMatrix(text){
  const data=Array.from(new TextEncoder().encode(text));
  const CAP={1:[19,7],2:[34,10],3:[55,15],4:[80,20]};
  let ver=0;
  for(const v of [1,2,3,4]){if(data.length<=CAP[v][0]-2){ver=v;break}}
  if(!ver)return null;
  const dcw=CAP[ver][0],ecn=CAP[ver][1],bits=[];
  const put=(v,n)=>{for(let i=n-1;i>=0;i--)bits.push((v>>i)&1)};
  put(4,4);put(data.length,8);data.forEach(b=>put(b,8));
  put(0,Math.min(4,dcw*8-bits.length));
  while(bits.length%8)bits.push(0);
  for(let p=0;bits.length<dcw*8;p++)put(p%2?0x11:0xEC,8);
  const cw=[];
  for(let i=0;i<bits.length;i+=8){let b=0;for(let j=0;j<8;j++)b=(b<<1)|bits[i+j];cw.push(b)}
  const exp=new Array(512),log=new Array(256);
  let xv=1;
  for(let i=0;i<255;i++){exp[i]=xv;log[xv]=i;xv<<=1;if(xv&256)xv^=0x11D}
  for(let i=255;i<512;i++)exp[i]=exp[i-255];
  const mul=(a,b)=>a&&b?exp[log[a]+log[b]]:0;
  let g=[1];
  for(let i=0;i<ecn;i++){const ng=new Array(g.length+1).fill(0);for(let j=0;j<g.length;j++){ng[j]^=g[j];ng[j+1]^=mul(g[j],exp[i])}g=ng}
  const ec=new Array(ecn).fill(0);
  for(const d of cw){const f=d^ec[0];ec.shift();ec.push(0);for(let j=0;j<ecn;j++)ec[j]^=mul(g[j+1],f)}
  const all=cw.concat(ec);
  const N=17+4*ver,M=[],F=[];
  for(let i=0;i<N;i++){M.push(new Array(N).fill(false));F.push(new Array(N).fill(false))}
  const set=(r,c,v)=>{M[r][c]=v;F[r][c]=true};
  const finder=(r,c)=>{for(let i=-1;i<=7;i++)for(let j=-1;j<=7;j++){
    const rr=r+i,cc=c+j;if(rr<0||cc<0||rr>=N||cc>=N)continue;
    set(rr,cc,(i>=0&&i<=6&&(j===0||j===6))||(j>=0&&j<=6&&(i===0||i===6))||(i>=2&&i<=4&&j>=2&&j<=4))}};
  finder(0,0);finder(0,N-7);finder(N-7,0);
  for(let i=8;i<N-8;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
  if(ver>=2){const p=4*ver+10;for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)set(p+i,p+j,Math.max(Math.abs(i),Math.abs(j))!==1)}
  for(let i=0;i<9;i++){if(i!==6){F[8][i]=true;F[i][8]=true}}
  for(let i=0;i<8;i++){F[8][N-1-i]=true;F[N-1-i][8]=true}
  set(N-8,8,true);
  const maskFn=[(r,c)=>(r+c)%2===0,(r,c)=>r%2===0,(r,c)=>c%3===0,(r,c)=>(r+c)%3===0,
    (r,c)=>(Math.floor(r/2)+Math.floor(c/3))%2===0,(r,c)=>(r*c)%2+(r*c)%3===0,
    (r,c)=>((r*c)%2+(r*c)%3)%2===0,(r,c)=>((r*c)%3+(r+c)%2)%2===0];
  const build=m=>{
    const Q=M.map(r=>r.slice());
    let inc=-1,row=N-1,bi=7,by=0;
    for(let col=N-1;col>0;col-=2){
      if(col===6)col--;
      for(;;){
        for(let c=0;c<2;c++){
          if(!F[row][col-c]){
            let d=by<all.length?((all[by]>>bi)&1)===1:false;
            if(maskFn[m](row,col-c))d=!d;
            Q[row][col-c]=d;bi--;if(bi<0){by++;bi=7}
          }
        }
        row+=inc;
        if(row<0||row>=N){row-=inc;inc=-inc;break}
      }
    }
    const d5=(1<<3)|m;let r=d5<<10;
    for(let i=14;i>=10;i--)if((r>>i)&1)r^=0x537<<(i-10);
    const fb=(((d5<<10)|r)^0x5412);
    for(let i=0;i<15;i++){
      const v=((fb>>i)&1)===1;
      if(i<6)Q[i][8]=v;else if(i<8)Q[i+1][8]=v;else Q[N-15+i][8]=v;
      if(i<8)Q[8][N-i-1]=v;else if(i<9)Q[8][15-i]=v;else Q[8][15-i-1]=v;
    }
    Q[N-8][8]=true;
    return Q;
  };
  const penalty=Q=>{
    let p=0;
    for(let t=0;t<2;t++){
      for(let a=0;a<N;a++){
        let run=1;
        for(let b=1;b<N;b++){
          const cur=t?Q[b][a]:Q[a][b],prev=t?Q[b-1][a]:Q[a][b-1];
          if(cur===prev){run++;if(run===5)p+=3;else if(run>5)p++}else run=1;
        }
      }
    }
    for(let r=0;r<N-1;r++)for(let c=0;c<N-1;c++){const v=Q[r][c];if(v===Q[r][c+1]&&v===Q[r+1][c]&&v===Q[r+1][c+1])p+=3}
    const pat=[true,false,true,true,true,false,true];
    for(let r=0;r<N;r++)for(let c=0;c<N-6;c++){
      for(let t=0;t<2;t++){
        let ok=true;
        for(let k=0;k<7&&ok;k++){const v=t?Q[c+k][r]:Q[r][c+k];if(v!==pat[k])ok=false}
        if(ok)p+=40;
      }
    }
    let dark=0;for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(Q[r][c])dark++;
    p+=Math.floor(Math.abs(dark*100/(N*N)-50)/5)*10;
    return p;
  };
  let best=null,bp=1e9;
  for(let m=0;m<8;m++){const Q=build(m),p=penalty(Q);if(p<bp){bp=p;best=Q}}
  return best;
}

    // シートの進行表の見出しのメニュー名。日本語は前と同じ10字＋「…」。英語・スペイン語は語が長いので、かっこの前までを24字まで
    function sheetMenuShort(name) {
      if (UI_LANG === 'ja') return name.slice(0, 10) + '…';
      const n = String(name).replace(/\s*\(.*$/, '').trim() || String(name);
      return n.length > 24 ? n.slice(0, 23).trim() + '…' : n;
    }
    function openBriefingModal() {
      if (isPos()) { openPosBriefing(); return; }
      const { perMin, slots, rem, remStart, remEnd } = calculateRotations();
      const sch = calculateSchedule();
      const flowHtml = flowTableHtml(sch);
      const headTime = sch.hasFlow
        ? ut('openBriefingModal.1', { start: sch.start, end: sch.end, totalAll: sch.totalAll, totalMinutes: appState.totalMinutes })
        : ut('openBriefingModal.2', { startTime: appState.startTime, totalMinutes: appState.totalMinutes });
      const sheet = document.getElementById('briefing-sheet');

      // タイムテーブル表（どの班が何ラウンド目にどこへ行くか）
      const rotationMatrixRows = slots.map((slot, rIdx) => {
        const cells = appState.stations.map((st, sIdx) => {
          // ローテーション：ラウンドが進むごとに班が次のステーションへ移動
          const groupIdx = (sIdx + rIdx) % appState.stationCount;
          return `<td class="border border-line px-2 py-1 text-center font-bold text-ink">${STATION_LABELS[groupIdx]}</td>`;
        }).join('');

        return `
          <tr>
            <td class="border border-line px-2 py-1 font-extrabold bg-paper text-center">R${slot.round}${PU.lp}${slot.start}${PU.range}${slot.end}${PU.rp}</td>
            ${cells}
          </tr>
        `;
      }).join('') + (rem > 0 ? `
          <tr>
            <td class="border border-line px-2 py-1 font-extrabold bg-paper text-center">${remStart}${PU.range}${remEnd}</td>
            <td class="border border-line px-2 py-1 font-bold text-ink" colspan="${appState.stations.length}">${remText(rem)}</td>
          </tr>` : '');

      const stationColsHtml = appState.stations.map((st, idx) => {
        const area = FIELD_AREAS.find(a => a.id === st.areaId);
        const theme = STATION_COLORS[idx];
        const warn = needsPitcherWarn([st]) ? `<p class="cs-warn">⚠️ ${PITCHER_WARN}</p>` : '';
        return `
          <div class="border-2 ${theme.border} rounded-xl overflow-hidden flex flex-col">
            <div class="${theme.badge} ${theme.ink} px-3 py-1.5 flex items-center justify-between">
              <span class="font-black text-sm">${ut('openBriefingModal.3', { stationName: stationName(idx), escapeHtml: escapeHtml(st.coachName) })}</span>
              <span class="text-[11px] font-bold bg-surface ${theme.text} px-2 py-0.5 rounded">${ut('openBriefingModal.4', { step: st.step })}</span>
            </div>
            <div class="p-2.5 space-y-2 text-xs flex-1">
              <div class="border-b border-line pb-1.5">
                <div class="text-[10px] font-bold text-muted">${ut('openBriefingModal.5', { v: area ? area.name : '' })}</div>
                <div class="font-black text-sm text-ink mt-0.5">${escapeHtml(st.customDrillName)}</div>
              </div>
              ${warn}

              <div class="bg-paper p-2 rounded-lg border border-line">
                <div class="font-extrabold text-ink text-[11px] mb-0.5">${ut('openBriefingModal.6')}</div>
                <p class="font-semibold text-ink leading-snug">${escapeHtml(st.coachFocus)}</p>
                <p class="text-[11px] text-hit font-bold mt-1">${ut('openBriefingModal.7', { escapeHtml: escapeHtml(st.coachNg) })}</p>
              </div>

              <div class="bg-accent2 p-2 rounded-lg border border-line">
                <div class="font-extrabold text-accent-text text-[11px] mb-0.5">${ut('openBriefingModal.8')}</div>
                <p class="text-ink leading-snug mb-1">${escapeHtml(st.buddyWatch)}</p>
                <div class="bg-surface border border-line rounded px-2 py-1 font-extrabold text-accent-text text-center">
                  ${escapeHtml(st.buddyVoice)}
                </div>
              </div>
            </div>
          </div>
        `;
      }).join('');

      // SVGグラウンド図のクローン（ブリーフィングシート埋め込み用）
      const svgInner = document.getElementById('field-svg').innerHTML;

      sheet.innerHTML = `
        <!-- シートヘッダー -->
        <div class="flex flex-wrap items-end justify-between border-b-2 border-ink pb-2.5 mb-3 gap-2">
          <div>
            <div class="flex items-center gap-2">
              <span class="bg-ink text-surface text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider">CoachSync Briefing Sheet</span>
              <span class="text-xs font-bold text-muted">${ut('openBriefingModal.9', { practiceDate: appState.practiceDate, headTime: headTime })}</span>
            </div>
            <h2 class="text-lg sm:text-xl font-black text-ink mt-1">
              ${ut('openBriefingModal.11', { escapeHtml: escapeHtml(appState.overallTheme || ut('openBriefingModal.10')) })}
            </h2>
          </div>
          <div class="text-right text-[11px] font-bold text-muted">
            <div>${ut('openBriefingModal.12', { perMin: perMin, stationCount: appState.stationCount })}</div>
            <div>${ut('openBriefingModal.13')}</div>
          </div>
        </div>

        ${flowHtml}
        <!-- 上段：ローテーション時間割 ＋ ミニ配置図 -->
        <div class="grid grid-cols-1 sm:grid-cols-12 gap-3 mb-3">
          <div class="sm:col-span-8">
            <div class="text-xs font-extrabold text-ink mb-1">${ut('openBriefingModal.14')}</div>
            <table class="w-full border-collapse text-xs">
              <thead>
                <tr class="bg-ink text-surface">
                  <th class="border border-line px-2 py-1">${ut('openBriefingModal.15')}</th>
                  ${appState.stations.map(st => `<th class="border border-line px-2 py-1">${escapeHtml(st.coachName)}${PU.lp}${escapeHtml(sheetMenuShort(st.customDrillName))}${PU.rp}</th>`).join('')}
                </tr>
              </thead>
              <tbody>
                ${rotationMatrixRows}
              </tbody>
            </table>
          </div>
          <div class="sm:col-span-4 border border-line rounded-xl p-1.5 flex flex-col items-center justify-center bg-paper">
            <div class="text-[10px] font-extrabold text-muted mb-0.5">${ut('openBriefingModal.16')}</div>
            <svg viewBox="0 0 360 260" class="w-full max-w-[190px] h-auto">${svgInner}</svg>
            <div class="text-[10px] text-muted leading-snug mt-0.5 px-1">${SAFETY_NOTE}</div>
          </div>
        </div>

        <!-- 中段：各ステーションの統一指導基準＆声かけミッション -->
        <div class="grid grid-cols-1 ${appState.stationCount === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3'} gap-3 mb-3">
          ${stationColsHtml}
        </div>

        <!-- 下段：班分けメンバー ＋ 現場手書き振り返り欄（メンバー名を載せないときは振り返りだけ）＋ アプリへの帯 -->
        ${a4BottomHtml(ut('openBriefingModal.17'), ut('openBriefingModal.18'))}
      `;

      document.getElementById('briefing-modal').classList.remove('hidden');      measureSheetFit();
    }

    // A4（ポジション別）：組ごとの進行表（ローテなし）＋ 組ごとのドリルと指導ポイント
    function openPosBriefing() {
      const sch = calculateSchedule();
      const ts = calculateGroupTimes();
      const gs = groups();
      const total = appState.totalMinutes;
      const headTime = sch.hasFlow
        ? ut('openPosBriefing.1', { start: sch.start, end: sch.end, totalAll: sch.totalAll, total: total })
        : ut('openPosBriefing.2', { start: sch.start, end: sch.end, total: total });
      const rows = Math.max(0, ...gs.map(g => g.drills.length));
      const matrix = Array.from({ length: rows }, (_, i) => `
        <tr>${gs.map((g, gi) => {
          const e = g.drills[i], t = ts[gi].items[i];
          return e ? `<td class="border border-line px-2 py-1 text-ink"><span class="font-extrabold${t.over ? ' text-hit' : ''}">${t.start}${PU.range}${t.end}${t.over ? ut('openPosBriefing.3') : ''}</span><br>${ut('openPosBriefing.4', { escapeHtml: escapeHtml(e.customDrillName), minutes: t.minutes })}</td>`
            : '<td class="border border-line px-2 py-1"></td>';
        }).join('')}</tr>`).join('');
      const sumRow = `<tr>${gs.map((g, gi) => `<td class="border border-line px-2 py-1 font-extrabold ${ts[gi].over ? 'text-hit' : 'text-ink'}">${ts[gi].over ? '⚠️ ' : ''}${escapeHtml(groupSumText(ts[gi]))}</td>`).join('')}</tr>`;
      const cards = gs.map((g, gi) => {
        const area = FIELD_AREAS.find(a => a.id === g.areaId);
        const theme = STATION_COLORS[gi];
        const t = ts[gi];
        return `
          <div class="border-2 ${theme.border} rounded-xl overflow-hidden flex flex-col">
            <div class="${theme.badge} ${theme.ink} px-3 py-1.5 flex items-center justify-between gap-2">
              <span class="font-black text-sm">${ut('openPosBriefing.5', { escapeHtml: escapeHtml(groupName(g, gi)), escapeHtml2: escapeHtml(g.coachName) })}</span>
              <span class="text-[11px] font-bold bg-surface ${theme.text} px-2 py-0.5 rounded">${ut('openPosBriefing.6', { sum: t.sum })}</span>
            </div>
            <div class="p-2.5 space-y-2 text-xs flex-1">
              <div class="text-[10px] font-bold text-muted">${ut('openPosBriefing.7', { v: area ? area.name : '' })}</div>
              ${t.over > 0 ? `<p class="cs-warn">⚠️ ${escapeHtml(groupSumText(t))}</p>` : ''}
              ${needsPitcherWarn(g.drills) ? `<p class="cs-warn">⚠️ ${PITCHER_WARN}</p>` : ''}
              ${g.drills.length ? g.drills.map((e, i) => `
                <div class="bg-paper p-2 rounded-lg border border-line">
                  <div class="font-black text-ink">${ut('openPosBriefing.10', { start: t.items[i].start, end: t.items[i].end, escapeHtml: escapeHtml(e.customDrillName), v: isBdEntry(e) ? ut('openPosBriefing.8') : ut('openPosBriefing.9', { step: e.step }), minutes: t.items[i].minutes })}</div>
                  ${e.coachFocus ? `<p class="font-semibold text-ink leading-snug">■ ${escapeHtml(e.coachFocus)}</p>` : ''}
                  ${e.coachNg ? `<p class="text-[11px] text-hit font-bold">${ut('openPosBriefing.11', { escapeHtml: escapeHtml(e.coachNg) })}</p>` : ''}
                  ${e.buddyWatch || e.buddyVoice ? `<p class="text-ink leading-snug">🗣️ ${escapeHtml(e.buddyWatch)} → <strong class="text-accent-text">${escapeHtml(e.buddyVoice)}</strong></p>` : ''}
                </div>`).join('') : ut('openPosBriefing.12')}
            </div>
          </div>`;
      }).join('');
      const svgInner = document.getElementById('field-svg').innerHTML;
      document.getElementById('briefing-sheet').innerHTML = `
        <div class="flex flex-wrap items-end justify-between border-b-2 border-ink pb-2.5 mb-3 gap-2">
          <div>
            <div class="flex items-center gap-2">
              <span class="bg-ink text-surface text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider">CoachSync Briefing Sheet</span>
              <span class="text-xs font-bold text-muted">${ut('openPosBriefing.13', { practiceDate: appState.practiceDate, headTime: headTime })}</span>
            </div>
            <h2 class="text-lg sm:text-xl font-black text-ink mt-1">${ut('openPosBriefing.15', { escapeHtml: escapeHtml(appState.overallTheme || ut('openPosBriefing.14')) })}</h2>
          </div>
          <div class="text-right text-[11px] font-bold text-muted">
            <div>${ut('openPosBriefing.16', { layoutName: layoutName(), length: gs.length })}</div>
            <div>${ut('openPosBriefing.17')}</div>
          </div>
        </div>
        ${flowTableHtml(sch)}
        <div class="grid grid-cols-1 sm:grid-cols-12 gap-3 mb-3">
          <div class="sm:col-span-8">
            <div class="text-xs font-extrabold text-ink mb-1">${ut('openPosBriefing.18')}</div>
            <table class="w-full border-collapse text-xs">
              <thead><tr class="bg-ink text-surface">${gs.map((g, gi) => `<th class="border border-line px-2 py-1">${escapeHtml(groupName(g, gi))}${PU.lp}${escapeHtml(g.coachName)}${PU.rp}</th>`).join('')}</tr></thead>
              <tbody>${matrix}${sumRow}</tbody>
            </table>
          </div>
          <div class="sm:col-span-4 border border-line rounded-xl p-1.5 flex flex-col items-center justify-center bg-paper">
            <div class="text-[10px] font-extrabold text-muted mb-0.5">${ut('openPosBriefing.19')}</div>
            <svg viewBox="0 0 360 260" class="w-full max-w-[190px] h-auto">${svgInner}</svg>
            <div class="text-[10px] text-muted leading-snug mt-0.5 px-1">${SAFETY_NOTE}</div>
          </div>
        </div>
        <div class="grid grid-cols-1 ${gs.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3'} gap-3 mb-3">${cards}</div>
        ${a4BottomHtml(ut('openPosBriefing.20'), ut('openPosBriefing.21'))}`;
      document.getElementById('briefing-modal').classList.remove('hidden');      measureSheetFit();
    }

    // 紙に合わせる（paper が fit の言語。決定3）：A4 でも Letter でも1枚に収まるよう、シートを縮める倍率を決める。
    // 印刷のときの幅（両方の紙に共通する 190mm）で、印刷と同じ文字の大きさのシートを、見えない iframe の中で組んで高さをはかり、
    // 高さの上限（Letter の 279mm から余白を引いた 259mm）に収まる倍率を --cs-fit-zoom に入れる（app.css の @media print で使う）。
    // 印刷のボタンは、シートを開いたあとに押すので、開いたときにはかっておく。はかり終わるまでは前の倍率のまま
    let fitSeq = 0;
    window.csSheetFitReady = Promise.resolve();
    function measureSheetFit() {
      if (LANG_ENTRY.paper !== 'fit') return;
      const sheet = document.getElementById('briefing-sheet');
      if (!sheet) return;
      const seq = ++fitSeq;
      const links = [...document.querySelectorAll('link[rel="stylesheet"]')].map(l => `<link rel="stylesheet" href="${escapeHtml(l.href)}">`).join('');
      const f = document.createElement('iframe');
      f.setAttribute('aria-hidden', 'true');
      f.tabIndex = -1;
      f.style.cssText = 'position:absolute;left:-10000px;top:0;width:190mm;height:400px;border:0;visibility:hidden';
      window.csSheetFitReady = new Promise(resolve => {
        let done = false;
        const finish = () => { if (done) return; done = true; f.remove(); resolve(); };
        // 読みこめないときも、印刷を止めたままにしない（前の倍率のまま）
        setTimeout(finish, 2000);
        f.onload = () => {
          try {
            const s = f.contentDocument && f.contentDocument.getElementById('briefing-sheet');
            const max = 259 * 96 / 25.4;
            // 縮めると1行に入る字が増えて高さがさらに減るので、収まるいちばん大きい倍率を、はかりながら探す
            const fits = z => { s.style.zoom = String(z); return s.getBoundingClientRect().height <= max; };
            let z = 1;
            if (s && !fits(1)) {
              let lo = 0.3, hi = 1;
              for (let i = 0; i < 8; i++) { const mid = (lo + hi) / 2; if (fits(mid)) lo = mid; else hi = mid; }
              z = Math.floor(lo * 1000) / 1000;
            }
            if (seq === fitSeq && s) document.documentElement.style.setProperty('--cs-fit-zoom', String(z));
          } catch (e) { /* はかれないときは前の倍率のまま */ }
          finish();
        };
      });
      f.srcdoc = `<!DOCTYPE html><html lang="${escapeHtml(UI_LANG)}"><head><meta charset="utf-8">${links}<style>html,body{margin:0;padding:0;background:#fff}#briefing-sheet{border:1.5px solid #1f2a22!important;padding:12px!important;font-size:11px!important;line-height:1.35!important;border-radius:0!important;box-shadow:none!important}</style></head><body>${sheet.outerHTML}</body></html>`;
      document.body.appendChild(f);
    }
    // 印刷のボタン（シートの「印刷・PDF保存」）は、倍率をはかり終わってから印刷する。
    // シートを開いた直後や、メンバー名の表示を切りかえた直後に押しても、はかり終わるのを待つ（日本語版は前と同じ、すぐ印刷）
    if (LANG_ENTRY.paper === 'fit') {
      document.addEventListener('click', e => {
        const btn = e.target.closest && e.target.closest('#briefing-modal button[onclick="window.print()"]');
        if (!btn) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        if (btn.disabled) return;
        btn.disabled = true;
        window.csSheetFitReady.then(() => { btn.disabled = false; window.print(); });
      }, true);
    }

    function closeBriefingModal() {
      document.getElementById('briefing-modal').classList.add('hidden');
    }

    // LINE共有用テキスト生成＆クリップボードコピー（iFrame安全対応）
    function copyLineText() {
      if (isPos()) { sharePlanText(posLineText()); return; }
      const { perMin, slots, rem, remStart, remEnd } = calculateRotations();
      const lines = [];
      lines.push(ut('copyLineText.1', { practiceDate: appState.practiceDate }));
      const sch = calculateSchedule();
      if (sch.hasFlow) {
        lines.push(ut('copyLineText.2', { start: sch.start, end: sch.end, totalAll: sch.totalAll, perMin: perMin, stationCount: appState.stationCount, totalMinutes: appState.totalMinutes }));
      } else {
        lines.push(ut('copyLineText.3', { startTime: appState.startTime, perMin: perMin, stationCount: appState.stationCount, totalMinutes: appState.totalMinutes }));
      }
      lines.push(ut('copyLineText.4', { overallTheme: appState.overallTheme }));
      if (sch.hasFlow) {
        lines.push(`━━━━━━━━━━━━━━`);
        lines.push(ut('copyLineText.5'));
        sch.items.forEach(it => {
          lines.push(ut('copyLineText.6', { start: it.start, end: it.end, flowItemLabel: flowItemLabel(it), v: it.note ? PU.colon + it.note : '' }));
        });
        lines.push(ut('copyLineText.7', { end: sch.end }));
      }
      lines.push(`━━━━━━━━━━━━━━`);

      appState.stations.forEach((st, idx) => {
        const area = FIELD_AREAS.find(a => a.id === st.areaId);
        lines.push(`${PU.lb}${stationName(idx)}${PU.colon}${st.coachName}${PU.rb}`);
        lines.push(ut('copyLineText.8', { v: area ? area.name : '' }));
        lines.push(ut('copyLineText.9', { customDrillName: st.customDrillName, step: st.step }));
        lines.push(ut('copyLineText.10', { coachFocus: st.coachFocus }));
        lines.push(ut('copyLineText.11', { coachNg: st.coachNg }));
        lines.push(ut('copyLineText.12', { buddyWatch: st.buddyWatch, buddyVoice: st.buddyVoice }));
        if (needsPitcherWarn([st])) lines.push(`⚠️${warnLabel(warnKind([st]))}${PU.colon}${PITCHER_WARN}`);
        lines.push(`--------------`);
      });

      lines.push(ut('copyLineText.13'));
      slots.forEach((s, rIdx) => {
        const order = appState.stations.map((_, sIdx) => {
          const gIdx = (sIdx + rIdx) % appState.stationCount;
          return `${appState.stations[sIdx].coachName}←${STATION_LABELS[gIdx]}`;
        }).join(' / ');
        lines.push(ut('copyLineText.14', { round: s.round, start: s.start, order: order }));
      });
      if (rem > 0) lines.push(ut('copyLineText.15', { remStart: remStart, remEnd: remEnd, remText: remText(rem) }));

      if (appState.groupMembers.trim()) {
        lines.push(`━━━━━━━━━━━━━━`);
        lines.push(ut('copyLineText.16'));
        lines.push(appState.groupMembers.trim());
      }
      lines.push(ut('copyLineText.17'));

      const fullText = lines.join('\n');
      sharePlanText(fullText);
    }

    // LINE（ポジション別）
    function posLineText() {
      const sch = calculateSchedule();
      const ts = calculateGroupTimes();
      const total = appState.totalMinutes;
      const lines = [];
      lines.push(ut('posLineText.1', { practiceDate: appState.practiceDate }));
      lines.push(sch.hasFlow
        ? ut('posLineText.2', { start: sch.start, end: sch.end, totalAll: sch.totalAll, total: total, layoutName: layoutName() })
        : ut('posLineText.3', { start: sch.start, end: sch.end, layoutName: layoutName(), total: total }));
      lines.push(ut('posLineText.4', { overallTheme: appState.overallTheme }));
      if (sch.hasFlow) {
        lines.push(`━━━━━━━━━━━━━━`);
        lines.push(ut('posLineText.5'));
        sch.items.forEach(it => lines.push(ut('posLineText.6', { start: it.start, end: it.end, flowItemLabel: flowItemLabel(it), v: it.note ? PU.colon + it.note : '' })));
        lines.push(ut('posLineText.7', { end: sch.end }));
      }
      lines.push(`━━━━━━━━━━━━━━`);
      lines.push(ut('posLineText.8', { layoutName: layoutName() }));
      groups().forEach((g, gi) => {
        const area = FIELD_AREAS.find(a => a.id === g.areaId);
        const t = ts[gi];
        lines.push(ut('posLineText.9', { groupName: groupName(g, gi), coachName: g.coachName }));
        lines.push(ut('posLineText.10', { v: area ? area.name : '' }));
        g.drills.forEach((e, i) => {
          lines.push(`${ut('posLineText.13', { start: t.items[i].start, end: t.items[i].end, customDrillName: e.customDrillName, v: isBdEntry(e) ? ut('posLineText.11') : ut('posLineText.12', { step: e.step }), minutes: t.items[i].minutes })}`);
          if (e.coachFocus) lines.push(`${PU.indent}${ut('posLineText.14', { coachFocus: e.coachFocus })}`);
          if (e.coachNg) lines.push(`${PU.indent}${ut('posLineText.15', { coachNg: e.coachNg })}`);
          if (e.buddyWatch || e.buddyVoice) lines.push(`${PU.indent}${ut('posLineText.16', { buddyWatch: e.buddyWatch, buddyVoice: e.buddyVoice })}`);
        });
        if (!g.drills.length) lines.push(ut('posLineText.17'));
        lines.push(`${t.over > 0 ? '⚠️' : '⏱'} ${groupSumText(t)}`);
        if (needsPitcherWarn(g.drills)) lines.push(`⚠️${warnLabel(warnKind(g.drills))}${PU.colon}${PITCHER_WARN}`);
        lines.push(`--------------`);
      });
      if (appState.groupMembers.trim()) {
        lines.push(`━━━━━━━━━━━━━━`);
        lines.push(ut('posLineText.18'));
        lines.push(appState.groupMembers.trim());
      }
      lines.push(ut('posLineText.19'));
      return lines.join('\n');
    }

    // =========================================================================
    // AIに練習計画を相談する（1.8。DUGOUTTOOLS.md §7）
    //   アプリは質問文を作るだけ。AI の API は呼ばない。入力欄の値は保存しない（その場だけ）
    // =========================================================================
    const AI_GRADES = { '': ut('AI_GRADES.1'), low: ut('AI_GRADES.2'), high: ut('AI_GRADES.3'), jhs: ut('AI_GRADES.4'), mix: ut('AI_GRADES.5') };
    const AI_ARM_NOTE = ut('AI_ARM_NOTE.1');
    function aiInputs() {
      const v = id => document.getElementById(id).value;
      const num = id => { const n = clampInt(v(id), 1, 999, 0); return n > 0 ? n : 0; };
      return { grade: AI_GRADES[v('ai-grade')] ? v('ai-grade') : '', players: num('ai-players'), coaches: num('ai-coaches'),
        ground: v('ai-ground').trim().slice(0, 60), ask: v('ai-ask').trim().slice(0, 600), mask: document.getElementById('ai-mask').checked };
    }
    // メンバーの1行を名前に分ける。「、 , ・ /」があればそれで分け、なければ空白で分ける（「中村 健」を2人にしないため）
    function splitMemberNames(body) {
      const sep = /[、,，・\/／]/.test(body) ? /[、,，・\/／]+/ : /[\s　]+/;
      return body.split(sep).map(x => x.replace(/[（(][^）)]*[）)]/g, '').trim()).filter(x => x && !MP.countOnly.test(x));
    }
    // 班分けメンバーの欄から、行ごとの見出し（「A班」など）と人数を出す（名前は出さない）
    // 見出しは「〜班・〜組・〜級」か、今の班・組の名前のときだけ使う（人の名前かもしれないので、ほかは「グループ1」など）
    function memberCounts(text) {
      const known = new Set((isPos() ? groups().map(groupName) : STATION_LABELS).map(x => String(x).trim()));
      return String(text || '').split('\n').map(l => l.trim()).filter(Boolean).map((l, i) => {
        const m = l.match(/^(.{0,20}?)[：:](.*)$/);
        const head = m ? m[1].replace(/[（(][^）)]*[）)]/g, '').trim() : '';
        const n = splitMemberNames(m ? m[2] : l).length;
        const label = head && (known.has(head) || MP.groupHead.test(head)) ? head : ut('memberCounts.1', { v: i + 1 });
        return ut('memberCounts.2', { label: label, n: n });
      });
    }
    // 伏せる名前：コーチ名（「〇〇コーチ」の〇〇も）と、班分けメンバーの名前
    function personNames() {
      const coaches = (isPos() ? groups().map(g => g.coachName) : appState.stations.map(st => st.coachName)).map(c => String(c || '').trim()).filter(Boolean);
      const members = String(appState.groupMembers || '').split('\n').flatMap(l => {
        const m = l.match(/^(.{0,20}?)[：:](.*)$/);
        // 見出しが人の名前のこともあるので、見出しも伏せる対象に入れる（班・組・級の見出しは除く）
        const head = m ? m[1].replace(/[（(][^）)]*[）)]/g, '').trim() : '';
        const extra = head && !MP.groupWord.test(head) ? [head] : [];
        // 「中村 健」は「中村 健」「中村」「健」のどれも伏せる
        return splitMemberNames(m ? m[2] : l).flatMap(x => [x, ...x.split(/[\s　]+/)]).concat(extra);
      }).map(x => x.trim()).filter(Boolean);
      return { coaches: [...new Set(coaches)], members: [...new Set(members)] };
    }
    // 指導ポイントと声かけ（AIの質問文用。改行は詰めて1行に）。1.10
    function aiCueText(d) {
      const one = v => String(v || '').replace(/\s+/g, ' ').trim();
      const f = one(d.coachFocus), v = one(d.buddyVoice);
      return [f && ut('aiCueText.1', { f: f }), v && ut('aiCueText.2', { v: v })].filter(Boolean).join(PU.slash);
    }
    function buildAiPlanText(mask) {
      const sch = calculateSchedule();
      const L = [];
      const names = personNames();
      const coachAlias = {};
      names.coaches.forEach((c, i) => { coachAlias[c] = ut('buildAiPlanText.1', { x: 'ABCDEFGH'.charAt(i) }); });
      const coach = c => { const t = String(c || '').trim(); return t ? (mask ? coachAlias[t] : t) : ut('buildAiPlanText.2'); };
      const area = id => (FIELD_AREAS.find(a => a.id === id) || FIELD_AREAS[0]).name;
      const flowList = key => (appState[key] || []).filter(d => d.minutes > 0).map(d => ut('buildAiPlanText.4', { v: (d.name || '').trim() || ut('buildAiPlanText.3'), minutes: d.minutes })).join(PU.list) || ut('buildAiPlanText.5');
      L.push(ut('buildAiPlanText.7', { v: appState.practiceDate || ut('buildAiPlanText.6'), start: sch.start, end: sch.end, totalAll: sch.totalAll }));
      L.push(isPos()
        ? ut('buildAiPlanText.8', { layoutName: layoutName() })
        : ut('buildAiPlanText.9'));
      L.push(ut('buildAiPlanText.10', { flowList: flowList('preDrills') }));
      L.push(ut('buildAiPlanText.13', { v: appState.gatherBefore > 0 ? ut('buildAiPlanText.11', { n: appState.gatherBefore }) : ut('buildAiPlanText.12') }));
      if (isPos()) {
        L.push(ut('buildAiPlanText.14', { totalMinutes: appState.totalMinutes, length: groups().length }));
      } else {
        const r = calculateRotations();
        L.push(ut('buildAiPlanText.16', { totalMinutes: appState.totalMinutes, stationCount: appState.stationCount, perMin: r.perMin, stationCount2: appState.stationCount, rem: r.rem, v: r.rem > 0 ? ut('buildAiPlanText.15') : '' }));
      }
      L.push(ut('buildAiPlanText.17', { flowList: flowList('postDrills') }));
      L.push(ut('buildAiPlanText.20', { v: appState.gatherAfter > 0 ? ut('buildAiPlanText.18', { n: appState.gatherAfter }) : ut('buildAiPlanText.19') }));
      L.push(ut('buildAiPlanText.21'));
      sch.items.forEach(it => L.push(`${PU.indent}${it.start}${PU.range}${it.end} ${flowItemLabel(it)}`));
      L.push(`${PU.indent}${ut('buildAiPlanText.22', { end: sch.end })}`);
      if (isPos()) {
        const ts = calculateGroupTimes();
        L.push(ut('buildAiPlanText.23', { layoutName: layoutName() }));
        groups().forEach((g, gi) => {
          const t = ts[gi];
          L.push(`${PU.indent}${ut('buildAiPlanText.24', { groupName: groupName(g, gi), coach: coach(g.coachName), area: area(g.areaId) })}`);
          g.drills.forEach((e, i) => {
            L.push(isBdEntry(e)
              ? `${PU.indent}${PU.indent}${ut('buildAiPlanText.27', { start: t.items[i].start, end: t.items[i].end, customDrillName: e.customDrillName, v: e.armLoad >= 2 ? ut('buildAiPlanText.25') : ut('buildAiPlanText.26'), minutes: t.items[i].minutes, staminaLoad: e.staminaLoad })}`
              : `${PU.indent}${PU.indent}${ut('buildAiPlanText.28', { start: t.items[i].start, end: t.items[i].end, customDrillName: e.customDrillName, step: e.step, minutes: t.items[i].minutes, armLoad: e.armLoad, staminaLoad: e.staminaLoad })}`);
            const cue = aiCueText(e);
            if (cue) L.push(`${PU.indent}${PU.indent}${PU.indent}${cue}`);
          });
          if (!g.drills.length) L.push(ut('buildAiPlanText.29'));
          L.push(`${PU.indent}${PU.indent}${groupSumText(t)}`);
        });
      } else {
        const r = calculateRotations();
        L.push(ut('buildAiPlanText.30'));
        appState.stations.forEach((st, i) => {
          L.push(`${PU.indent}${ut('buildAiPlanText.31', { stationName: stationName(i), customDrillName: st.customDrillName, step: st.step, perMin: r.perMin, armLoad: st.armLoad, staminaLoad: st.staminaLoad, area: area(st.areaId), coach: coach(st.coachName) })}`);
          const cue = aiCueText(st);
          if (cue) L.push(`${PU.indent}${PU.indent}${cue}`);
        });
        L.push(ut('buildAiPlanText.32'));
        r.slots.forEach((sl, ri) => L.push(`${PU.indent}R${sl.round} ${sl.start}${PU.range}${sl.end}${PU.colon}` + appState.stations.map((_, si) => `${stationName(si)}${PU.eq}${STATION_LABELS[(si + ri) % appState.stationCount]}`).join(PU.list)));
      }
      L.push(ut('buildAiPlanText.34', { v: (appState.overallTheme || '').trim() || ut('buildAiPlanText.33') }));
      const br = isPos() ? posBalanceResult() : rotBalanceResult();
      const wk = warnKind(isPos() ? groups().flatMap(g => g.drills) : appState.stations);
      L.push(`${ut('buildAiPlanText.36', { totalArm: br.totalArm, max: br.max, totalStamina: br.totalStamina, max2: br.max, replace: br.head.replace(/^\S+\s/, ''), text: br.text, v: wk ? ut('buildAiPlanText.35', { warnLabel: warnLabel(wk) }) : '' })}`);
      const ov = areaOverlaps();
      L.push(`${ut('buildAiPlanText.43', { v: ov.length ? ut('buildAiPlanText.37', { list: ov.map(o => ut('buildAiPlanText.39', { area: o.area, join: o.who.join(ut('buildAiPlanText.38')) })).join(ut('buildAiPlanText.37b')) }) : ut('buildAiPlanText.42', { v: isPos() ? ut('buildAiPlanText.40') : ut('buildAiPlanText.41') }) })}`);
      const mem = String(appState.groupMembers || '').trim();
      if (!mem) L.push(ut('buildAiPlanText.46', { v: isPos() ? ut('buildAiPlanText.44') : ut('buildAiPlanText.45') }));
      else if (mask) L.push(ut('buildAiPlanText.49', { v: isPos() ? ut('buildAiPlanText.47') : ut('buildAiPlanText.48'), join: memberCounts(mem).join(PU.list) }));
      else { L.push(ut('buildAiPlanText.52', { v: isPos() ? ut('buildAiPlanText.50') : ut('buildAiPlanText.51') })); mem.split('\n').forEach(l => l.trim() && L.push(PU.indent + l.trim())); }
      let text = L.join('\n');
      if (mask) {
        // ほかの欄（テーマ・メニュー名など）に名前が書かれていても残さない
        names.coaches.forEach(c => { text = maskName(text, c, coachAlias[c]); const base = c.replace(MP.coachTitle, '').trim(); if (base.length >= 2 && base !== c) text = maskName(text, base, coachAlias[c]); });
        names.members.sort((a, b) => b.length - a.length).forEach(n => { if (n.length >= 2) text = maskName(text, n, ut('buildAiPlanText.53')); });
      }
      return text;
    }
    // 名前を伏せる。英語・スペイン語は、ラテン文字の語の途中を伏せない（「Sam」で「same」を壊さない）。大文字・小文字は区別しない（「sam」「SAM」も伏せる）。
    // 境目はラテン文字と数字だけで見るので、日本語の名前（「山田くん」の「山田」など）は前と同じく伏せる
    function maskName(text, name, rep) {
      if (!MP.word) return text.split(name).join(rep);
      const esc = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const W = '[\\p{Script=Latin}\\p{M}\\p{N}]';
      return text.replace(new RegExp('(?<!' + W + ')' + esc + '(?!' + W + ')', 'giu'), () => rep);
    }
    function buildAiQuestion() {
      const v = aiInputs();
      const dr = DRILL_LIBRARY.map(d => ut('buildAiQuestion.1', { name: d.name, category: d.category, fitsLabel: fitsLabel(d), armLoad: d.armLoad })).join('\n');
      const parts = [
        ut('buildAiQuestion.2'),
        '',
        ut('buildAiQuestion.3'),
        ut('buildAiQuestion.9', { v: AI_GRADES[v.grade], v2: v.players ? ut('buildAiQuestion.4', { n: v.players }) : ut('buildAiQuestion.5'), v3: v.coaches ? ut('buildAiQuestion.6', { n: v.coaches }) : ut('buildAiQuestion.7'), v4: v.ground || ut('buildAiQuestion.8') })
      ];
      if (v.ask) parts.push(ut('buildAiQuestion.10', { ask: v.ask }));
      parts.push(
        ut('buildAiQuestion.11'),
        ut('buildAiQuestion.12'),
        ut('buildAiQuestion.14', { v: v.players ? '' : ut('buildAiQuestion.13') }),
        ut('buildAiQuestion.15'),
        ut('buildAiQuestion.16'),
        ut('buildAiQuestion.17'),
        ut('buildAiQuestion.18'),
        ut('buildAiQuestion.19'),
        ut('buildAiQuestion.20'),
        ut('buildAiQuestion.21'),
        ut('buildAiQuestion.22'),
        ut('buildAiQuestion.23'),
        ut('buildAiQuestion.24'),
        buildAiPlanText(v.mask),
        ut('buildAiQuestion.25'),
        dr
      );
      return parts.join('\n');
    }
    function refreshAiText() { document.getElementById('ai-text').value = buildAiQuestion(); }
    // 相談の対象のプラン（今作っているプラン）を1行で示す（1.9）
    function aiPlanLine() {
      const sch = calculateSchedule();
      const method = isPos() ? layoutName() : ut('aiPlanLine.1');
      return ut('aiPlanLine.3', { v: appState.practiceDate || ut('aiPlanLine.2'), method: method, start: sch.start, end: sch.end });
    }
    function openAiModal() {
      closeMenus();
      document.getElementById('ai-plan').textContent = aiPlanLine();
      refreshAiText();
      document.getElementById('ai-modal').classList.remove('hidden');
      document.getElementById('ai-done').hidden = true;
    }
    function closeAiModal() { document.getElementById('ai-modal').classList.add('hidden'); }
    // クリップボードにコピー（使えなければ選択してコピー）。成功したら true
    // shared/share.v1.js が読み込めないときの予備（今までのコピー処理）
    async function copyPlain(text) {
      try { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return true; } } catch (e) {}
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      return ok;
    }
    async function sendAiQuestion() {
      const text = document.getElementById('ai-text').value;
      const done = document.getElementById('ai-done');
      // コピーを先に始め（await しない）、そのすぐあとに共有を始める
      // （TapScore・PitchCount と同じ順。共有を先に呼ぶと、ブラウザの
      // 「ボタンを押した直後」の扱いを使い切り、iPhone の Safari で
      // コピーが失敗することがある。共有はコピーの完了を待たない）
      const copiedPromise = (window.DTShare && typeof window.DTShare.copy === 'function')
        ? window.DTShare.copy(text)
        : copyPlain(text);
      let shareResult;
      if (window.DTShare && typeof window.DTShare.share === 'function') {
        shareResult = window.DTShare.share({ title: ut('sendAiQuestion.1'), text });
      } else if (navigator.share) {
        // shared/share.v1.js が読み込めないときの予備（今までの共有処理）
        try {
          shareResult = navigator.share({ title: ut('sendAiQuestion.2'), text })
            .then(() => 'shared', (e) => (e && e.name === 'AbortError' ? 'cancelled' : 'failed'));
        } catch (e) {
          shareResult = Promise.resolve(e && e.name === 'AbortError' ? 'cancelled' : 'failed');
        }
      } else {
        shareResult = Promise.resolve('unsupported');
      }
      const result = await shareResult;
      const copied = await copiedPromise;
      done.hidden = false;
      done.textContent = copied
        ? ((result === 'shared' || result === 'cancelled')
          ? ut('sendAiQuestion.3')
          // 共有がない端末と、共有が開けなかった（failed）ときは同じ文
          : ut('sendAiQuestion.4'))
        : ut('sendAiQuestion.5');
      showToast(copied ? ut('sendAiQuestion.6') : ut('sendAiQuestion.7'), !copied);
    }

    // 練習の文を外へ出す（段階4a）：日本語版は LINE用の文をコピー（今まで通り）。ほかの言語は端末の共有で送り、
    // 共有できない端末ではコピーする（TapScore・PitchCount と同じ。コピーを先に始め、共有はコピーの完了を待たない）
    async function sharePlanText(text) {
      if (LANG_ENTRY.share !== 'native') { copyTextFallback(text); return; }
      const copiedPromise = (window.DTShare && typeof window.DTShare.copy === 'function') ? window.DTShare.copy(text) : copyPlain(text);
      let result = 'unsupported';
      if (window.DTShare && typeof window.DTShare.share === 'function') result = await window.DTShare.share({ title: ut('sharePlanText.title'), text });
      else if (navigator.share) {
        try { await navigator.share({ title: ut('sharePlanText.title'), text }); result = 'shared'; } catch (e) { result = e && e.name === 'AbortError' ? 'cancelled' : 'failed'; }
      }
      const copied = await copiedPromise;
      if (result === 'shared' || result === 'cancelled') return;
      showToast(copied ? ut('sharePlanText.copied') : ut('copyTextFallback.2'), !copied);
    }
    function copyTextFallback(text) {
      const done = (ok) => showToast(ok
        ? ut('copyTextFallback.1')
        : ut('copyTextFallback.2'), !ok);
      if (window.DTShare && typeof window.DTShare.copy === 'function') {
        window.DTShare.copy(text).then(done);
        return;
      }
      // shared/share.v1.js が読み込めないときの予備（今までのコピー処理。
      // execCommand の結果を見て、できなかったときは失敗の文を出す）
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      document.body.removeChild(textarea);
      done(ok);
    }

    // =========================================================================
    // BaseballDecodeから届いたドリル（1.11）
    //   /CoachSync/#bd=<encodeURIComponentしたJSON> で受け取る。
    //   # のうしろはサーバーへ送られない。localStorage は使わない（新しい保存キーを作らない）
    // =========================================================================
    let bdPending = null; // 確認の画面に出しているドリル（足すか決めるまで）
    let bdPendingTarget = null; // 足す先（今の画面の班、またはポジション別の班）
    let bdReturnFocus = null;
    function bdFitForCat(cat) {
      const c = String(cat || '');
      if (/投手|捕手|バッテリー/.test(c)) return 'battery';
      if (/内野/.test(c)) return 'infield';
      if (/外野/.test(c)) return 'outfield';
      return null;
    }
    // fit・arm が正しい値ならそれを使い、ない・正しくないときはカテゴリでの判定に戻る
    // （fit・arm のない古いリンクも受けつける）
    function bdFitForItem(it) {
      if (FIT_KEYS.includes(it.fit)) return it.fit === 'all' ? null : it.fit;
      return bdFitForCat(it.cat);
    }
    function bdArmForItem(it) {
      return (it.arm === 1 || it.arm === 2) ? it.arm : bdArmLoad(it.cat);
    }
    // 足す先の候補：今の画面の班（ポジション別なら posGroups、レベル別なら levelGroups）。
    // 今の画面に班がない（ローテーションなど）ときは posGroups の班から選ばせ、
    // posGroups が空のときだけ班を1つ作る。今ある班は上書きしない
    function bdTarget() {
      if (isPos() && groups().length) {
        return { layout: appState.layout, groups: groups(), create: false, switchToPosition: false };
      }
      if (appState.posGroups.length) {
        return { layout: 'position', groups: appState.posGroups, create: false, switchToPosition: true };
      }
      return { layout: 'position', groups: appState.posGroups, create: true, switchToPosition: true };
    }
    let bdSkippedNoCode = 0; // コードがなくて受け取らなかったドリルの数（日本語版のほか）
    function parseBdHash() {
      const hash = location.hash || '';
      if (!hash.startsWith('#bd=')) return null;
      // 読んだら #bd= を消す（読み直しても2回足されないように）
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
      let data;
      try { data = JSON.parse(decodeURIComponent(hash.slice(4))); } catch (e) { return null; }
      if (!data || typeof data !== 'object' || data.v !== 1 || !Array.isArray(data.items)) return null;
      const items = [];
      for (const it of data.items.slice(0, 6)) {
        if (!it || typeof it !== 'object') continue;
        const id = typeof it.id === 'string' ? it.id : '';
        const name = typeof it.name === 'string' ? it.name : '';
        const cat = typeof it.cat === 'string' ? it.cat.slice(0, 30) : '';
        const goal = typeof it.goal === 'string' ? it.goal : '';
        // id の形（bat-001 の形）でない・name が空・長すぎるものは捨てる
        if (!BD_TERM_ID.test(id) || !name.trim() || name.length > 60 || goal.length > 300) continue;
        const out = { id, name, cat, goal };
        if (FIT_KEYS.includes(it.fit)) out.fit = it.fit;
        if (it.arm === 1 || it.arm === 2) out.arm = it.arm;
        // 日本語版のほかは、向き（fit）と肩ひじの負担（arm）のコードがないドリルを受け取らない
        // （カテゴリの日本語の文から決める予備が使えず、負担を軽く見てしまわないため。I18N.md）
        if (UI_LANG !== 'ja' && (out.fit === undefined || out.arm === undefined)) { bdSkippedNoCode++; continue; }
        items.push(out);
      }
      return items.length ? items : null;
    }
    function checkBdHash() {
      bdSkippedNoCode = 0;
      const items = parseBdHash();
      if (bdSkippedNoCode) showToast(ut('checkBdHash.noCode', { n: bdSkippedNoCode }), true);
      if (items) openBdModal(items);
    }
    function openBdModal(items) {
      bdPending = items;
      bdPendingTarget = bdTarget();
      bdReturnFocus = document.activeElement;
      const list = document.getElementById('bd-list');
      list.textContent = '';
      items.forEach(it => {
        const li = document.createElement('li');
        const b = document.createElement('b');
        b.textContent = it.name;
        li.appendChild(b);
        const sub = [it.cat, it.goal].filter(Boolean).join(PU.slash);
        if (sub) {
          const span = document.createElement('span');
          span.textContent = sub;
          li.appendChild(span);
        }
        list.appendChild(li);
      });
      const gs = bdPendingTarget.groups;
      const wrap = document.getElementById('bd-group-wrap');
      const sel = document.getElementById('bd-group');
      const note = document.getElementById('bd-note');
      sel.textContent = '';
      if (gs.length) {
        wrap.hidden = false;
        gs.forEach((g, i) => {
          const opt = document.createElement('option');
          opt.value = String(i);
          opt.textContent = groupName(g, i) + ut('openBdModal.1', { length: g.drills.length });
          sel.appendChild(opt);
        });
        // 初めに選ぶ班：1件目の向いている組（なければカテゴリ）に合う班。合う班がなければ1つ目の班
        const fit = bdFitForItem(items[0]);
        const idx = fit ? gs.findIndex(g => g.fit === fit) : -1;
        sel.value = String(idx >= 0 ? idx : 0);
        note.textContent = bdPendingTarget.switchToPosition
          ? ut('openBdModal.2')
          : ut('openBdModal.3');
      } else {
        wrap.hidden = true;
        note.textContent = ut('openBdModal.4');
      }
      document.getElementById('bd-modal').classList.remove('hidden');
      (gs.length ? sel : document.getElementById('bd-ok')).focus();
    }
    function closeBdModal() {
      document.getElementById('bd-modal').classList.add('hidden');
      bdPending = null;
      bdPendingTarget = null;
      if (bdReturnFocus && bdReturnFocus.focus) bdReturnFocus.focus();
      bdReturnFocus = null;
    }
    function bdEntry(it) {
      return normalizeEntry({
        drillId: 'baseballdecode', customDrillName: it.name, category: it.cat,
        coachFocus: it.goal, coachNg: '', buddyWatch: '', buddyVoice: '',
        armLoad: bdArmForItem(it), staminaLoad: 1, minutes: 10, step: 1, termId: it.id
      });
    }
    function addBdDrills() {
      const items = bdPending;
      if (!items || !items.length) { closeBdModal(); return; }
      // 確認の画面で選ばせた班に足す。今ある班は上書きしない
      // （appState.posGroups / levelGroups を新しい配列で置きかえず、足すときは push だけ）
      const target = bdPendingTarget || bdTarget();
      let gi;
      if (target.create) {
        // posGroups が空のときだけ、班を1つ作ってから足す
        const fit = bdFitForItem(items[0]) || 'all';
        const name = fit === 'battery' ? TX.posGroups.battery : fit === 'infield' ? TX.posGroups.infield : fit === 'outfield' ? TX.posGroups.outfield : TX.posGroups.first;
        appState.posGroups.push({ name, fit, coachName: '', areaId: FIELD_AREAS[0].id, drills: [] });
        gi = appState.posGroups.length - 1;
      } else {
        gi = clampInt(document.getElementById('bd-group').value, 0, target.groups.length - 1, 0);
      }
      if (target.switchToPosition) appState.layout = 'position';
      const g = target.groups[gi];
      const room = Math.max(0, MAX_GROUP_DRILLS - g.drills.length);
      const add = items.slice(0, room).map(bdEntry).filter(Boolean);
      g.drills.push(...add);
      const dropped = items.length - add.length;
      closeBdModal();
      syncInputsFromState();
      renderAll();
      if (dropped > 0) {
        showToast(ut('addBdDrills.1', { dropped: dropped }), true);
      } else {
        showToast(ut('addBdDrills.2', { groupName: groupName(g, gi), length: add.length }));
      }
    }
    window.addEventListener('hashchange', checkBdHash);

    // =========================================================================
    // 5. ローカルストレージ保存＆履歴機能
    // =========================================================================
    // 保存キー：日本語版は coachsync_saved_plans_v1（前のまま）。英語版は coachsync_en_saved_plans_v1 のように言語を入れる（段階4a）
    const STORAGE_PREFIX = LANG_ENTRY.storagePrefix || 'coachsync_';
    const STORAGE_KEY = STORAGE_PREFIX + 'saved_plans_v1';
    const MAX_PLANS = 20;
    const MSG_SAVE_FAIL = ut('MSG_SAVE_FAIL.1');
    const MSG_DELETE_FAIL = ut('MSG_DELETE_FAIL.1');
    const MSG_UNAVAILABLE = ut('MSG_UNAVAILABLE.1');
    const MSG_BROKEN = ut('MSG_BROKEN.1');

    // 保存の読み書きは shared/storage.v1.js（DTStorage）を使う（DUGOUTTOOLS.md §6）。
    // 読みこめなかったときも動くように、今までの読み書きを予備に残す（localStorage をじかに触るのは、この予備だけ）
    const STORE = (window.DTStorage && typeof window.DTStorage.scope === 'function') ? window.DTStorage.scope(STORAGE_PREFIX) : null;

    // 保存したプランを読む。{ ok:true, plans } か { ok:false, reason:'unavailable'|'broken' }
    // 読めない（JSON が壊れている・配列でない）ときは空として扱わない（上書きしないため）
    function readSavedPlans() {
      if (STORE) {
        const r = STORE.read(STORAGE_KEY, { validate: Array.isArray });
        if (r.ok) return { ok: true, plans: r.value };
        if (r.reason === 'missing') return { ok: true, plans: [] };
        return { ok: false, reason: r.reason === 'broken' ? 'broken' : 'unavailable' };
      }
      let raw;
      try {
        raw = localStorage.getItem(STORAGE_KEY);
      } catch (e) {
        return { ok: false, reason: 'unavailable' };
      }
      if (raw === null) return { ok: true, plans: [] };
      try {
        const v = JSON.parse(raw);
        if (Array.isArray(v)) return { ok: true, plans: v };
      } catch (e) { /* 下で broken として返す */ }
      return { ok: false, reason: 'broken' };
    }

    function writeSavedPlans(plans) {
      let ok;
      if (STORE) ok = STORE.write(STORAGE_KEY, plans);
      else {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(plans));
          ok = true;
        } catch (e) {
          ok = false;
        }
      }
      if (ok) updateStartSample();
      return ok;
    }

    function removeSavedPlans() {
      if (STORE) return STORE.remove(STORAGE_KEY);
      try {
        localStorage.removeItem(STORAGE_KEY);
        return true;
      } catch (e) {
        return false;
      }
    }

    // 一覧に出せる形のプランか（読み込みにも使う）
    function isUsablePlan(p) {
      return !!p && typeof p === 'object' && Array.isArray(p.stations) && p.stations.length >= 2 && p.stations.length <= 4
        && p.stations.every(st => st && typeof st === 'object');
    }

    function readFailMessage(reason) {
      return reason === 'broken' ? MSG_BROKEN : MSG_UNAVAILABLE;
    }

    // 読めないデータがあるときは、画面の上に知らせを出し続ける
    function updateStorageBanner() {
      const r = readSavedPlans();
      const banner = document.getElementById('storage-banner');
      if (r.ok) {
        banner.classList.add('hidden');
        return;
      }
      document.getElementById('storage-banner-text').textContent = readFailMessage(r.reason);
      document.getElementById('storage-banner-clear').classList.toggle('hidden', r.reason !== 'broken');
      banner.classList.remove('hidden');
    }

    function saveCurrentPlan() {
      const r = readSavedPlans();
      if (!r.ok) {
        updateStorageBanner();
        showToast(readFailMessage(r.reason), true);
        return;
      }
      const planToSave = {
        ...JSON.parse(JSON.stringify(appState)),
        id: 'plan_' + Date.now(),
        // 保存日時：時刻の数（savedAtMs）で持ち、表示のときにその言語の形にする。savedAt（表示の文）は前の版でも読めるように残す
        savedAtMs: Date.now(),
        savedAt: savedAtText(Date.now())
      };
      const doSave = () => {
        const next = [planToSave, ...r.plans].slice(0, MAX_PLANS);
        if (writeSavedPlans(next)) {
          markClean();
          // 新しいプランは保存履歴のいちばん上（1件目）に入る
          showToast(ut('saveCurrentPlan.1', { length: next.length, MAX_PLANS: MAX_PLANS }));
        } else {
          showToast(MSG_SAVE_FAIL, true);
        }
      };
      if (r.plans.length >= MAX_PLANS) {
        const oldest = r.plans[r.plans.length - 1] || {};
        const label = [oldest.practiceDate, oldest.overallTheme].filter(Boolean).map(String).join(ut('saveCurrentPlan.2')) || ut('saveCurrentPlan.3');
        openConfirm({
          title: ut('saveCurrentPlan.4', { n: MAX_PLANS }),
          body: ut('saveCurrentPlan.6', { label }),
          ok: ut('saveCurrentPlan.8'),
          onOk: doSave
        });
        return;
      }
      doSave();
    }

    function openSavedPlansModal() {
      const list = document.getElementById('saved-plans-list');
      const r = readSavedPlans();

      if (!r.ok) {
        updateStorageBanner();
        list.innerHTML = `<p class="text-sm text-ink bg-wn border border-line rounded-xl p-3"></p>`;
        list.firstElementChild.textContent = readFailMessage(r.reason);
      } else if (r.plans.length === 0) {
        list.innerHTML = `<p class="text-sm text-muted text-center py-8">${ut('openSavedPlansModal.1')}<br>${ut('openSavedPlansModal.2')}</p>`;
      } else {
        list.innerHTML = r.plans.map((p, index) => isUsablePlan(p) ? `
          <div class="border border-line rounded-xl p-3 hover:border-accent transition bg-paper">
            <div class="flex items-center justify-between gap-2 mb-1">
              <span class="text-xs font-extrabold text-ink">${ut('openSavedPlansModal.3', { escapeHtml: escapeHtml(p.practiceDate), savedLayoutLabel: savedLayoutLabel(p), escapeHtml2: escapeHtml(p.totalMinutes), flowExtraLabel: flowExtraLabel(p) })}</span>
              <span class="text-[11px] text-muted">${ut('openSavedPlansModal.4', { escapeHtml: escapeHtml(typeof p.savedAtMs === 'number' ? savedAtText(p.savedAtMs) : p.savedAt) })}</span>
            </div>
            <div class="text-xs font-bold text-accent-text mb-1.5">${ut('openSavedPlansModal.5', { escapeHtml: escapeHtml(p.overallTheme) })}</div>
            <div class="text-[11px] text-muted mb-2">
              ${ut('openSavedPlansModal.6', { savedMenuLabel: savedMenuLabel(p) })}
            </div>
            ${p.rating || p.reflectionNote ? `
              <div class="text-[11px] bg-surface border border-line rounded-lg p-2 mb-2 text-ink">
                ${p.rating ? `<span class="font-bold text-cs-orange-text mr-1">[${escapeHtml(ratingLabel(p.rating))}]</span>` : ''}
                ${escapeHtml(p.reflectionNote)}
              </div>
            ` : ''}
            <div class="flex items-center justify-end gap-2">
              <button onclick="deleteSavedPlan(${index})" class="text-xs text-hit hover:underline px-2 py-1">${ut('openSavedPlansModal.7')}</button>
              <button onclick="restoreSavedPlan(${index})" class="text-xs font-bold bg-accent text-accent-ink px-3 py-1.5 rounded-lg hover:bg-accent-text">${ut('openSavedPlansModal.8')}</button>
            </div>
          </div>
        ` : `
          <div class="border border-line rounded-xl p-3 bg-paper flex items-center justify-between gap-2">
            <span class="text-xs text-muted">${ut('openSavedPlansModal.9', { v: index + 1 })}</span>
            <button onclick="deleteSavedPlan(${index})" class="text-xs text-hit hover:underline px-2 py-1">${ut('openSavedPlansModal.10')}</button>
          </div>
        `).join('');
      }

      document.getElementById('saved-modal').classList.remove('hidden');
    }

    // 保存一覧の見出しに、前後の時間があれば添える（無いプランは何も足さない）
    function flowExtraLabel(p) {
      const f = normalizeFlow({ preDrills: p.preDrills, postDrills: p.postDrills, gatherBefore: p.gatherBefore, gatherAfter: p.gatherAfter });
      const n = f.preDrills.concat(f.postDrills).reduce((a, d) => a + d.minutes, 0) + f.gatherBefore + f.gatherAfter;
      return n > 0 ? ` ${ut('flowExtraLabel.1', { n: n })}` : '';
    }

    // 保存一覧：組み方の見出しとメニュー（前の版のプランは「ローテーション」）
    function savedLayoutOf(p) { return normalizeLayout({ layout: p.layout, posGroups: p.posGroups, levelGroups: p.levelGroups }); }
    function savedLayoutLabel(p) {
      const q = savedLayoutOf(p);
      if (q.layout === 'position') return ut('savedLayoutLabel.1', { length: q.posGroups.length });
      if (q.layout === 'level') return ut('savedLayoutLabel.2', { length: q.levelGroups.length });
      return ut('savedLayoutLabel.3', { escapeHtml: escapeHtml(p.stationCount) });
    }
    function savedMenuLabel(p) {
      const q = savedLayoutOf(p);
      if (q.layout !== 'rotation') {
        return (q.layout === 'level' ? q.levelGroups : q.posGroups).map((g, i) => `${escapeHtml(groupName(g, i))}${PU.colon}${g.drills.map(e => escapeHtml(e.customDrillName) + (q.layout === 'level' ? ut('savedMenuLabel.1', { step: e.step }) : '')).join('→') || ut('savedMenuLabel.2')}`).join(' / ');
      }
      return p.stations.map(s => ut('savedMenuLabel.3', { escapeHtml: escapeHtml(s.customDrillName), escapeHtml2: escapeHtml(s.step) })).join(' / ');
    }

    function closeSavedPlansModal() {
      document.getElementById('saved-modal').classList.add('hidden');
    }

    // まだ保存していない変更があるか（1.6）。保存・読み込み・サンプルを開いたとき・開いた直後の内容と比べる
    let cleanKey = '';
    function stateKey() { return JSON.stringify({ ...appState, id: null }); }
    function markClean() { cleanKey = stateKey(); }
    function isDirty() { return stateKey() !== cleanKey; }

    function restoreSavedPlan(index) {
      if (isDirty()) {
        closeSavedPlansModal();
        openConfirm({
          title: ut('restoreSavedPlan.1'),
          body: ut('restoreSavedPlan.2'),
          ok: ut('restoreSavedPlan.3'),
          onOk: () => doRestoreSavedPlan(index)
        });
        return;
      }
      doRestoreSavedPlan(index);
    }
    function doRestoreSavedPlan(index) {
      const r = readSavedPlans();
      if (!r.ok) {
        showToast(readFailMessage(r.reason), true);
        return;
      }
      const plan = r.plans[index];
      if (!isUsablePlan(plan)) {
        showToast(ut('doRestoreSavedPlan.1'), true);
        return;
      }
      // 1.0 で保存したプランには前後の項目が無い → 「前後なし」（0分・空）として読む
      // 1.2 までのプランには組み方の項目が無い → 「ローテーション」として読む
      appState = normalizeLayout(normalizeFlow(plan));
      appState.rating = normalizeRating(appState.rating);
      openEntries.clear();
      syncInputsFromState();
      renderAll();
      markClean();
      closeSavedPlansModal();
      showToast(isPos()
        ? ut('doRestoreSavedPlan.2', { layoutName: layoutName() })
        : ut('doRestoreSavedPlan.3'));
    }

    function deleteSavedPlan(index) {
      const r = readSavedPlans();
      if (!r.ok) {
        showToast(readFailMessage(r.reason), true);
        openSavedPlansModal();
        return;
      }
      const plans = r.plans.slice();
      plans.splice(index, 1);
      if (!writeSavedPlans(plans)) {
        showToast(MSG_DELETE_FAIL, true);
      }
      openSavedPlansModal();
    }

    // 読めないデータを、本人が確かめてから消す（黙って消さない）
    function clearBrokenPlans() {
      openConfirm({
        title: ut('clearBrokenPlans.1'),
        body: ut('clearBrokenPlans.2'),
        ok: ut('clearBrokenPlans.3'),
        onOk: () => {
          if (removeSavedPlans()) {
            updateStartSample();
            showToast(ut('clearBrokenPlans.4'));
          } else {
            showToast(MSG_DELETE_FAIL, true);
          }
          updateStorageBanner();
        }
      });
    }

    // 確認の画面（赤のボタン＝消える操作）
    let confirmAction = null;
    function openConfirm({ title, body, ok, onOk }) {
      document.getElementById('confirm-title').textContent = title;
      document.getElementById('confirm-body').textContent = body;
      document.getElementById('confirm-ok').textContent = ok;
      confirmAction = onOk;
      document.getElementById('confirm-modal').classList.remove('hidden');
      document.getElementById('confirm-cancel').focus();
    }
    // ヘッダーのメニュー（1.9）：下に開く。外を押す・Esc・項目を選ぶと閉じる。ヘッダーの中にあるので、スクロールしても位置は変わらない
    const MENUS = ['menu-share', 'menu-more'];
    function menuItems(id) { return [...document.getElementById(id).querySelectorAll('.cs-mi')]; }
    function openMenu(id) {
      closeMenus();
      const pop = document.getElementById(id);
      const btn = document.getElementById(id + '-btn');
      pop.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
      // 画面の右・左からはみ出すときは、内側へずらす
      pop.style.left = '0px';
      const r = pop.getBoundingClientRect();
      const vw = document.documentElement.clientWidth;
      let shift = 0;
      if (r.right > vw - 8) shift = vw - 8 - r.right;
      if (r.left + shift < 8) shift = 8 - r.left;
      pop.style.left = shift + 'px';
      const first = menuItems(id)[0];
      if (first) first.focus({ preventScroll: true });
    }
    function closeMenus(focusBtn) {
      let closed = null;
      MENUS.forEach(id => {
        const pop = document.getElementById(id);
        if (pop && !pop.hidden) {
          pop.hidden = true;
          document.getElementById(id + '-btn').setAttribute('aria-expanded', 'false');
          closed = id;
        }
      });
      if (focusBtn && closed) document.getElementById(closed + '-btn').focus();
      return closed;
    }
    function toggleMenu(id) {
      if (document.getElementById(id).hidden) openMenu(id); else closeMenus();
    }
    document.addEventListener('pointerdown', e => {
      if (!e.target.closest('.cs-menu')) closeMenus();
    });
    document.addEventListener('focusin', e => {
      if (!e.target.closest('.cs-menu')) closeMenus();
    });
    document.addEventListener('keydown', e => {
      const openId = MENUS.find(id => { const el = document.getElementById(id); return el && !el.hidden; });
      if (!openId) return;
      if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); closeMenus(true); return; }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        const items = menuItems(openId);
        const i = items.indexOf(document.activeElement);
        const next = e.key === 'ArrowDown' ? (i + 1) % items.length : (i - 1 + items.length) % items.length;
        items[next].focus();
        e.preventDefault();
      }
    }, true);

    // 保存したプランが0件のときだけ「サンプルから始める」を出す（1.9）
    function updateStartSample() {
      const el = document.getElementById('start-sample');
      if (!el) return;
      const r = readSavedPlans();
      el.hidden = !(r.ok && r.plans.length === 0);
    }

    // 固定ヘッダーの高さを、見出しの scroll-margin-top に使う（1.9）
    function syncHeadHeight() {
      const h = document.getElementById('cs-head');
      if (h) document.documentElement.style.setProperty('--cs-head-h', Math.ceil(h.getBoundingClientRect().height) + 8 + 'px');
    }
    window.addEventListener('resize', syncHeadHeight);

    // 閉じ方（戻る・Esc・外側）は shared/popup.v1.js。入力や確認の画面は、外側を押しても閉じない
    if (window.DTPopup) [
      ['briefing-modal', closeBriefingModal, true], ['sample-modal', closeSampleModal, true], ['saved-modal', closeSavedPlansModal, true],
      ['ai-modal', closeAiModal, false], ['bd-modal', closeBdModal, false], ['confirm-modal', () => closeConfirm(false), false],
    ].forEach(x => DTPopup.watch(document.getElementById(x[0]), { close: x[1], outside: x[2] }));
    function closeConfirm(run) {
      document.getElementById('confirm-modal').classList.add('hidden');
      const act = confirmAction;
      confirmAction = null;
      if (run && act) act();
    }

    // =========================================================================
    // 6. ユーティリティ
    // =========================================================================
    function escapeHtml(str) {
      if (str === null || str === undefined) return '';
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
    }

    function showToast(message, isError = false) {
      const container = document.getElementById('toast-container');
      const toast = document.createElement('div');
      toast.className = `px-4 py-3 rounded-xl shadow-lg text-xs sm:text-sm font-bold transition-all duration-300 transform translate-y-2 opacity-0 ${isError ? 'bg-hit text-on-color' : 'bg-ink text-paper'}`;
      toast.textContent = message;
      container.appendChild(toast);

      requestAnimationFrame(() => {
        toast.classList.remove('translate-y-2', 'opacity-0');
      });

      setTimeout(() => {
        toast.classList.add('opacity-0', 'translate-y-2');
        setTimeout(() => toast.remove(), 300);
      }, 3200);
    }

    document.getElementById('pre-add').addEventListener('click', e => {
      const b = e.target.closest('[data-pre]');
      if (b) addFlowDrill('pre', b.dataset.pre);
    });
    document.getElementById('post-add').addEventListener('click', e => {
      const b = e.target.closest('[data-post]');
      if (b) addFlowDrill('post', b.dataset.post);
    });

    // 初期化実行
    window.addEventListener('DOMContentLoaded', () => {
      loadSamplePreset(true);
      checkBdHash();
      updateStorageBanner();
      updateStartSample();
      syncHeadHeight();
    });
