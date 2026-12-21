// BaseballDecode の図（SVG）の処理。generateDiagramSVG と generateDiamondDiagram。

    // 図の中の言葉の対応表（将来の多言語化のため）。
    // 新しい図の中の文字は、選手の記号と帯の短い言葉（全角12文字以内）だけにし、
    // すべて L(key) から取る。図の中に日本語を直接書かない。
    // 説明は図の中に書かず、語の diagramCaption に書く。
    const DIAGRAM_LABELS = {
      ja: {
        P: '1', C: '2', '1B': '3', '2B': '4', '3B': '5', SS: '6',
        LF: '7', CF: '8', RF: '9', R1: 'R1', R2: 'R2', R3: 'R3',
        'legend.positions': '1投 2捕 3一 4二 5三 6遊 7左 8中 9右',
        'legend.noSpin': '回転なし',
        'label.ng': 'NG例', 'label.ok': 'OK例',
        'text.pitSidearmNg': '体を傾けたまま腕だけ横',
        'text.pitSidearmOk': '上体を起こし肩の線のまま',
        'text.pitPlateNg': '踏み出しが線からずれる',
        'text.pitPlateOk': '捕手へ向かう線に踏み出す',
        'badge.posThirdPickoff': '合図のときだけ入る',
        'badge.posLeftBackup': '三塁送球の後ろへ',
        'badge.posFirstCutoff': '右翼と本塁を結ぶ線上',
        'badge.posShortCover': '左翼と三塁を結ぶ線上',
        'badge.posSecondCover': '三塁側のゴロは二塁へ',
        'badge.posRightBackup': '一塁送球の後ろへ',
        'badge.posCenterBackup': '二塁送球の後ろへ',
        'badge.posPitcherFirstCover': '線の手前から線に沿って',
        'text.straight': '直球',
        'text.pitCurve': '大きく落ちて曲がる',
        'text.pitSlider': '手元で横に滑る',
        'text.pitChangeup': '同じ振りで遅く落ちる',
        'text.pitFork': '手元で急に落ちる',
        'text.pitShuuto': '腕の側へ動く',
        'text.pitCutter': '直球に近く小さく曲がる',
        'text.pitOverhandNg': '上体のまま腕だけ上げる',
        'text.pitOverhandOk': 'グラブ側へ傾け肩の線で',
        'text.pitUnderhandNg': '上体のまま腕だけ下げる',
        'text.pitUnderhandOk': '投げる側へ傾け低く出す',
        'text.pitFastball': 'まっすぐ伸びて落ちにくい',
        'text.pitSinker': '腕の側へ沈む',
        'badge.posR2Infield': '定位置で打球を止める',
        'badge.posOutfieldFlyInfield': '三塁手が本塁への中継',
        'badge.posR2OutfieldThrow': '捕手の声で切る・通す',
        'badge.tacBasesLoaded': '序盤は確実なアウト',
        'badge.tacBuntR1Roles': '捕る人と入る人を決める',
        'badge.tac1st3rdThrow': '投げる前に決めておく',
        'badge.posThirdCover': '本塁返球の中継に入る',
        'badge.posCatcherBackup': '捕手も一塁の後ろへ',
        'text.fldFlyNg': '後ろ向きに下がる',
        'text.fldFlyOk': '体を開いて落下点へ',
        'text.batBuntR1': '走者一塁→一塁側',
        'text.batBuntR1R2': '走者一・二塁→三塁側',
        'badge.runLead2b3b': '二塁は後ろ、三塁は外側',
        'text.runSlideNg': '手前で立ったまま止まる',
        'text.runSlideOk': '早めに滑って届く',
        'aria.compare': '動作の比較図解',
        'symbol.downArrow': '↓',
        'text.batOpenDir': '▲ 投手方向',
        'text.batOpenNg': '胸が先に投手へ向く',
        'text.batOpenOk': '胸とおへそが横向き',
        'text.batLungeNg': '頭が前足の上まで移動',
        'text.batLungeOk': '頭が両足の真ん中に残る',
        'text.batArmsNg1': '① 腕・手首が先に動く',
        'text.batArmsNg2': '② 骨盤が後から回る',
        'text.batArmsNg': '手先だけで力が伝わらない',
        'text.batArmsOk1': '① 骨盤（ベルト）が回る',
        'text.batArmsOk2': '② 胸・肩が回る',
        'text.batArmsOk3': '③ 最後に腕・バットが出る',
        'text.batArmsOk': 'ムチのように加速する',
        'text.batTopNg': '足と同時に手も前へ出る',
        'text.batTopOk': '後ろ肩の高さにグリップが残る',
        'text.batWareNg': '手も一緒に前へ出る',
        'text.batWareOk': '前足は前、手は残る',
        'text.batWareFoot': '前足',
        'text.batWareHands': '手',
        'text.pitElbowNg': '両肩の線より肘が下がる',
        'text.pitElbowOk': '両肩と肘が一直線に並ぶ',
        'text.pitOpenDir': '▲ 捕手方向',
        'text.pitOpenNg': '着地前に胸が捕手を向く',
        'text.pitOpenOk': '着地まで胸は横向き我慢',
        'text.pitArmwhipNg': 'リリースでブレーキがかかる',
        'text.pitArmwhipOk': '前膝の外側まで大きく振り抜く',
        'text.fldHiphingeNg': '膝が前に出て一歩目が遅れる',
        'text.fldHiphingeOk': 'お尻を引いて股関節で前傾',
        'text.fldGloveNg': '面が上向きで手前に弾く',
        'text.fldGloveOk': '面が打球に正対し壁になる',
        'text.fldFootworkNg1': '両足ストップ',
        'text.fldFootworkNg': '捕ってからゼロ発進で遅い',
        'text.fldFootworkOk': '一塁方向へ流れながら捕球',
        'text.fldCutoffOf': '外野',
        'text.fldCutoffOff': 'ズレている',
        'text.fldCutoffNg': 'ライン外＋指示なしで悪送球',
        'text.fldCutoffCall1': '「カット！」or',
        'text.fldCutoffCall2': '「そのまま！」',
        'text.fldCutoffOk': '一直線上に入り声で判断',
        'text.runFirststepNg1': '←反動ロス',
        'text.runFirststepNg': '一度逆へ揺れて0.2秒遅れる',
        'text.runFirststepOk1': 'クロスで一気に加速→',
        'text.runFirststepOk': '予備動作ゼロで進行方向へ',
        'aria.diamond': 'ダイヤモンド配置・戦術図解',
        'text.pitchPath': '投球軌道',
        'text.batPlaneNg': '「点」でしか合わずゴロかフライ',
        'text.batPlaneOk': '投球と「線」で重なり強いライナー',
        'text.batWeightshiftNg': '後ろに反り返り回転が弱い',
        'text.batWeightshiftOk': '前脚を壁にして高速回転',
        'text.home': 'HOME',
        'text.batSprayInside': '内角＝前',
        'text.batSprayOutside': '外角＝深',
        'text.batSprayDepth': 'コースで打点の奥行きを変える',
        'text.batSprayStrength': 'スイングの強さは100%',
        'symbol.plus': '＋',
        'text.batSprayWait': '呼び込む時間だけ靴1足分長く',
        'text.batSprayDrive': '当てにいかず強いライナーを運ぶ',
        'text.pitWeightNg': '後ろ足に体重が残る手投げ',
        'text.pitWeightOk': '前足の真上に頭が移動',
        'text.pitHipfirstNg': '頭から突っ込み手投げになる',
        'text.pitHipfirstOk': 'お尻から捕手側へ平行移動',
        'text.fldBackhandNg': '回り込む間に打球が通過',
        'text.fldBackhandOk': '最短斜めルートで逆シングル捕球',
        'text.fldHopNg': '跳ね上がり途中（ハーフ）で弾く',
        'text.fldHopOk': '接地直後か落ち際で捕球',
        'text.runTurnNg': '直前で曲がり外へ大きく膨らむ',
        'text.runTurnOk': '手前から膨らみ内角を蹴る',
        'text.runPickoffNg': '野手のミット正面へ突っ込む',
        'text.runPickoffOk': 'ベースの後ろ側の角へ最短帰塁',
        'text.runReadNg1': '確認せず暴走→ライナー併殺',
        'text.runReadNg': '角度を見る前に飛び出す',
        'text.runReadWait': '2歩待機',
        'text.runReadGrounder': 'ゴロ→GO',
        'text.runReadLiner': 'ライナー→戻',
        'text.runReadOk': '第2リードで0.5秒見極める',
        'text.batBarrelNg': '手首ですくい上げフライアウト',
        'text.batBarrelAngle': '26〜30度バレル',
        'text.batBarrelOk': '投球軌道と重ね強いライナー',
        'badge.tacRelay': '外野・中継・ベースが一直線',
        'badge.fldInfieldLink': '捕球＋ベースカバー＋バックアップ同時連動',
        'badge.posBackupMatrix': '送球の延長線上(10〜15m後ろ)へ走る',
        'badge.posHalfway1': '1アウト3塁：中間守備',
        'badge.posHalfway2': '正面強打→本塁／左右→一塁',
        'symbol.front': '前',
        'badge.posOutfieldDeep': '通常：深め(長打阻止)',
        'badge.posOutfieldIn': '終盤1点勝負：前進守備',
        'badge.tacBunt': '一・三・投が前進／二→一塁、遊→二塁カバー',
        'badge.tac1st3rdRundown': '二塁側へ投げた瞬間にR3突入！',
        'badge.posBase': '球速・打者傾向で左右前後2歩調整',
        'badge.posDp': '二遊間が前2歩・二塁寄り2歩へ絞る',
        'badge.posCatcherForward': '捕手が半歩〜1歩前へ前進',
        'badge.posNohold': '大差・足の遅い走者はベースを離れヒット阻止',
        'symbol.hold': '付',
        'badge.tac1st3rd': '二塁手前カット or 偽投でR3牽制',
        'symbol.runner': '走', 'symbol.fielder': '守',
        'badge.runRundown': 'ボールが離れた瞬間に切り返し3往復以上粘る',
        'text.runCoachNg1': '回ってから迷い減速',
        'text.runCoachNg': '途中で止まるとタッチアウト',
        'text.runCoachCheck': '3歩手前で確認',
        'text.runCoachOk': '減速せず二塁突入か駆け抜けを決定',
        'badge.tacHitandrun': '二塁手が動き空いた一二塁間へゴロ',
        'badge.tacPickoffPlay': 'サイン共有→ベースカバー先回り→胸へ送球',
        'symbol.runnerR': 'R', 'symbol.coach': 'コ', 'symbol.batterRunner': '打',
        'badge.tac3bcoach': '本塁寄りに立ち走者と外野を同一視界へ',
        'badge.run1bcoach': '一塁3〜4歩手前で駆け抜け/二塁狙いを確定',
        'text.pitQuickNgTime': '1.5秒（遅い）',
        'text.pitQuickNg': '大回りで走者に余裕を与える',
        'text.pitQuickOkTime': '1.15〜1.2秒',
        'text.pitQuickHold': '＋ 1秒 / 3秒 / 牽制で間合い変化',
        'text.pitQuickOk': '低く滑り出しリズムを変える',
        'text.pitBalkNgHead': 'ボークになるNG動作',
        'text.pitBalkNg1': '・セットで静止せずに動く',
        'text.pitBalkNg2': '・一塁・三塁への偽投',
        'text.pitBalkNg3': '・牽制で違う方向へ踏み出す',
        'text.pitBalkNgFoot': '走者ありで全走者1進塁',
        'text.pitBalkOkHead': '実戦で守る3つの鉄則',
        'text.pitBalkOk1': '1. 両手を合わせ完全静止（1秒は目安）',
        'text.pitBalkOk2': '2. 牽制は投げる塁へ踏み出す',
        'text.pitBalkOk3': '3. 走者なしではボークなし',
        'text.pitBalkOkFoot': '静止と踏み出し方向を徹底',
        'text.fldBlockNg': '掬い損ねて後ろへ後逸',
        'text.fldBlockOk': '両膝を閉じ目の前に落とす',
        'text.fldWholeNgHead': '末端（手・腕・バット）先行',
        'text.fldWholeNg1': '・体幹より先に腕が走り出す',
        'text.fldWholeNg2': '・力みでリリースや軌道が乱れる',
        'text.fldWholeNgFoot': '全体のバランスが崩れやすい',
        'text.fldWholeOkHead': '体幹・股関節の連鎖 → 末端',
        'text.fldWholeOk1': '1. 重心移動・足運び・股関節',
        'text.fldWholeOk2': '2. 骨盤→胸郭の順送り回旋',
        'text.fldWholeOk3': '3. 結果として腕・バット・捕球',
        'text.fldWholeOkFoot': 'バランスが整い再現性UP',
        'text.pitShortarmNgSide': '大回りで遅れる',
        'text.pitShortarmNg': '着地に間に合わず肘が下がる',
        'text.pitShortarmOkSide': '小さな半径',
        'text.pitShortarmOk': '体幹回旋と連動し球持ちUP',
        'text.fldFramingNg': '上から掴みゾーン外へ流れる',
        'text.fldFramingOk': '下からすくいゾーン内で静止',
        'aria.rotation': '内旋・外旋・回内・回外の図解',
        'text.rotHead1': '① 肩・股関節（根元）',
        'text.rotHead2': '② 前腕・肘から先（先端）',
        'text.rotCenter': '肩・股関節',
        'text.rotExternal': '外旋',
        'text.rotExternalSub': '(外向き)',
        'text.rotInternal': '内旋',
        'text.rotInternalSub': '(内向き)',
        'text.rotFoot1': '最大外旋＝投球の「しなり」',
        'text.rotFoot2': '股関節の内旋＝骨盤の回転',
        'text.rotSupHead': '回外（かいがい）＝ 手のひら上',
        'text.rotSupSub': 'お椀でスープをすくう向き',
        'text.rotProHead': '回内（かいない）＝ 手のひら下',
        'text.rotProSub': 'ドアノブを内へ回す（プロネーション）',
        'text.rotFoot3': 'リリース後の自然な回内が肘を守る',
        'text.tacCountLeftHead': '打者有利 (2-0 / 3-1)',
        'text.tacCountLeft1': '甘い直球の確率UP',
        'text.tacCountLeft2': '→ 1点狙いで100%フルスイング',
        'text.tacCountLeftFoot': '長打を狙える絶好のチャンス',
        'text.tacCountRightHead': '投手有利 (0-2 / 1-2)',
        'text.tacCountRight1': '低め・外角の釣り球が増加',
        'text.tacCountRight2': '→ 指1本短く持ち逆方向意識',
        'text.tacCountRightFoot': '2ストライク後は対応型へ切替',
        'text.pitSweeperNg': '手首をひねり軌道が合ってしまう',
        'text.pitSweeperOk': '同軌道から横へ滑らせ芯を外す',
        'text.tacTunnelNg': '最初から軌道が違い見極められる',
        'text.tacTunnelOk': '決断地点まで同軌道→手前で分岐'
      },
      en: {
        P: '1', C: '2', '1B': '3', '2B': '4', '3B': '5', SS: '6',
        LF: '7', CF: '8', RF: '9', R1: 'R1', R2: 'R2', R3: 'R3',
        'legend.positions': '1 P · 2 C · 3 1B · 4 2B · 5 3B · 6 SS · 7 LF · 8 CF · 9 RF',
        'legend.noSpin': 'No spin',
        'label.ng': 'NG', 'label.ok': 'OK',
        'text.pitSidearmNg': 'Arm only, body tilted',
        'text.pitSidearmOk': 'Upright, shoulder line kept',
        'text.pitPlateNg': 'Stride off the line',
        'text.pitPlateOk': 'Stride on the line to catcher',
        'badge.posThirdPickoff': 'Enter only on the sign',
        'badge.posLeftBackup': 'Behind the throw to 3B',
        'badge.posFirstCutoff': 'On the RF-to-home line',
        'badge.posShortCover': 'On the LF-to-3B line',
        'badge.posSecondCover': '3B-side grounder: cover 2B',
        'badge.posRightBackup': 'Behind the throw to 1B',
        'badge.posCenterBackup': 'Behind the throw to 2B',
        'badge.posPitcherFirstCover': 'Along the line, from in front',
        'text.straight': 'Fastball',
        'text.pitCurve': 'Big drop and break',
        'text.pitSlider': 'Slides sideways late',
        'text.pitChangeup': 'Same arm, slower, drops',
        'text.pitFork': 'Drops sharply late',
        'text.pitShuuto': 'Moves to the arm side',
        'text.pitCutter': 'Near a fastball, small break',
        'text.pitOverhandNg': 'Arm up, body upright',
        'text.pitOverhandOk': 'Tilt to glove side, shoulder line',
        'text.pitUnderhandNg': 'Arm down, body upright',
        'text.pitUnderhandOk': 'Tilt to arm side, release low',
        'text.pitFastball': 'Straight, resists dropping',
        'text.pitSinker': 'Sinks to the arm side',
        'badge.posR2Infield': 'Stop it from your spot',
        'badge.posOutfieldFlyInfield': '3B cuts off the throw home',
        'badge.posR2OutfieldThrow': 'Cut or let go on the call',
        'badge.tacBasesLoaded': 'Early: take the sure out',
        'badge.tacBuntR1Roles': 'Decide who fields, who covers',
        'badge.tac1st3rdThrow': 'Decide before the pitch',
        'badge.posThirdCover': 'Cut off the throw home',
        'badge.posCatcherBackup': 'Catcher backs up 1B too',
        'text.fldFlyNg': 'Backing up facing in',
        'text.fldFlyOk': 'Open up, run to the spot',
        'text.batBuntR1': 'Runner on 1st: bunt to 1B side',
        'text.batBuntR1R2': 'Runners 1st & 2nd: to 3B side',
        'badge.runLead2b3b': '2B behind, 3B outside',
        'text.runSlideNg': 'Stops standing, short of base',
        'text.runSlideOk': 'Slide early and reach it',
        'aria.compare': 'Movement comparison diagram',
        'symbol.downArrow': '↓',
        'text.batOpenDir': '▲ Pitcher',
        'text.batOpenNg': 'Chest faces pitcher first',
        'text.batOpenOk': 'Chest and hips stay sideways',
        'text.batLungeNg': 'Head moves over front foot',
        'text.batLungeOk': 'Head stays between feet',
        'text.batArmsNg1': '1. Arms and wrists first',
        'text.batArmsNg2': '2. Hips turn after',
        'text.batArmsNg': 'Hands only: no power',
        'text.batArmsOk1': '1. Hips (belt) turn',
        'text.batArmsOk2': '2. Chest and shoulders turn',
        'text.batArmsOk3': '3. Arms and bat come last',
        'text.batArmsOk': 'Speeds up like a whip',
        'text.batTopNg': 'Hands go forward with foot',
        'text.batTopOk': 'Hands stay at back shoulder',
        'text.batWareNg': 'Hands go with the foot',
        'text.batWareOk': 'Foot goes, hands stay',
        'text.batWareFoot': 'Front foot',
        'text.batWareHands': 'Hands',
        'text.pitElbowNg': 'Elbow below shoulder line',
        'text.pitElbowOk': 'Shoulders and elbow in line',
        'text.pitOpenDir': '▲ Catcher',
        'text.pitOpenNg': 'Chest faces catcher early',
        'text.pitOpenOk': 'Chest sideways until landing',
        'text.pitArmwhipNg': 'Brakes at release',
        'text.pitArmwhipOk': 'Finishes outside front knee',
        'text.fldHiphingeNg': 'Knees forward, slow first step',
        'text.fldHiphingeOk': 'Hips back, hinge forward',
        'text.fldGloveNg': 'Face up: bounces in front',
        'text.fldGloveOk': 'Face to ball, like a wall',
        'text.fldFootworkNg1': 'Both feet stopped',
        'text.fldFootworkNg': 'Starts from zero: too slow',
        'text.fldFootworkOk': 'Catches moving toward 1B',
        'text.fldCutoffOf': 'OF',
        'text.fldCutoffOff': 'Off line',
        'text.fldCutoffNg': 'Off line, no call: bad throw',
        'text.fldCutoffCall1': '"Cut!" or',
        'text.fldCutoffCall2': '"Let it go!"',
        'text.fldCutoffOk': 'On line, decide by voice',
        'text.runFirststepNg1': '← Rock back',
        'text.runFirststepNg': 'Rocks back: 0.2 sec late',
        'text.runFirststepOk1': 'Cross over and go →',
        'text.runFirststepOk': 'No wind-up, straight ahead',
        'aria.diamond': 'Diamond field and tactics diagram',
        'text.pitchPath': 'Pitch path',
        'text.batPlaneNg': 'One point only: grounder or fly',
        'text.batPlaneOk': 'On line with pitch: hard liner',
        'text.batWeightshiftNg': 'Leaning back: weak turn',
        'text.batWeightshiftOk': 'Front leg as wall: fast turn',
        'text.home': 'HOME',
        'text.batSprayInside': 'Inside = front',
        'text.batSprayOutside': 'Outside = deep',
        'text.batSprayDepth': 'Change contact depth by location',
        'text.batSprayStrength': 'Swing strength: 100%',
        'symbol.plus': '+',
        'text.batSprayWait': 'Wait one shoe longer',
        'text.batSprayDrive': 'Drive hard, not just contact',
        'text.pitWeightNg': 'Weight back: arm-only throw',
        'text.pitWeightOk': 'Head moves over front foot',
        'text.pitHipfirstNg': 'Head first: arm-only throw',
        'text.pitHipfirstOk': 'Hips slide toward catcher',
        'text.fldBackhandNg': 'Ball passes while you circle',
        'text.fldBackhandOk': 'Shortest line in: backhand catch',
        'text.fldHopNg': 'In-between hop: bounces off',
        'text.fldHopOk': 'Short hop or on the way down',
        'text.runTurnNg': 'Late turn: swings wide out',
        'text.runTurnOk': 'Curve early, push inside corner',
        'text.runPickoffNg': 'Into the glove, head-on',
        'text.runPickoffOk': 'Shortest way to the back corner',
        'text.runReadNg1': 'No read, full speed: line-drive DP',
        'text.runReadNg': 'Takes off before reading angle',
        'text.runReadWait': '2 steps',
        'text.runReadGrounder': 'Grounder: GO',
        'text.runReadLiner': 'Line drive: back',
        'text.runReadOk': 'Secondary lead: read in 0.5 sec',
        'text.batBarrelNg': 'Scoops with wrists: fly out',
        'text.batBarrelAngle': '26-30 degree barrel',
        'text.batBarrelOk': 'On pitch path: hard liner',
        'badge.tacRelay': 'OF, cutoff, base: one line',
        'badge.fldInfieldLink': 'Field + cover + back up, all at once',
        'badge.posBackupMatrix': 'Run behind the throw line',
        'badge.posHalfway1': '1 out, R3: halfway',
        'badge.posHalfway2': 'At you: home / Side: 1B',
        'symbol.front': 'In',
        'badge.posOutfieldDeep': 'Normal: deep, no doubles',
        'badge.posOutfieldIn': 'Late, 1 run: play in',
        'badge.tacBunt': 'Corners charge: 4 to 1B, 6 to 2B',
        'badge.tac1st3rdRundown': 'Throw to 2B side: R3 goes!',
        'badge.posBase': 'Adjust 2 steps for pitcher and hitter',
        'badge.posDp': 'Middle infield: in 2, toward 2B 2',
        'badge.posCatcherForward': 'Catcher: a half to 1 step in front',
        'badge.posNohold': 'Big lead or slow runner: leave the base',
        'symbol.hold': 'On',
        'badge.tac1st3rd': 'Cut in front of 2B, or fake to hold R3',
        'symbol.runner': 'R', 'symbol.fielder': 'F',
        'badge.runRundown': 'Reverse as the ball leaves; last 3+ trips',
        'text.runCoachNg1': 'Rounds, then slows down',
        'text.runCoachNg': 'Stop midway and you are out',
        'text.runCoachCheck': 'Check 3 steps out',
        'text.runCoachOk': 'Full speed: 2B or run through',
        'badge.tacHitandrun': 'Grounder through the open right side',
        'badge.tacPickoffPlay': 'Sign, cover early, throw to the chest',
        'symbol.runnerR': 'R', 'symbol.coach': 'Co', 'symbol.batterRunner': 'B',
        'badge.tac3bcoach': 'Stand toward home; see runner and OF',
        'badge.run1bcoach': 'Decide 3-4 steps before 1B',
        'text.pitQuickNgTime': '1.5 sec (slow)',
        'text.pitQuickNg': 'Big lift gives runner time',
        'text.pitQuickOkTime': '1.15-1.2 sec',
        'text.pitQuickHold': '+ hold 1 / 3 sec, pickoff',
        'text.pitQuickOk': 'Slide low, change rhythm',
        'text.pitBalkNgHead': 'Balk moves (NG)',
        'text.pitBalkNg1': '· Moving without stopping',
        'text.pitBalkNg2': '· Fake throw to 1B or 3B',
        'text.pitBalkNg3': '· Step wrong way on pickoff',
        'text.pitBalkNgFoot': 'Runners advance one base',
        'text.pitBalkOkHead': '3 rules to keep in games',
        'text.pitBalkOk1': '1. Full stop (1 sec guide)',
        'text.pitBalkOk2': '2. Step toward the base',
        'text.pitBalkOk3': '3. No runners, no balk',
        'text.pitBalkOkFoot': 'Stop fully, step the right way',
        'text.fldBlockNg': 'Scoop misses, ball gets past',
        'text.fldBlockOk': 'Knees down, drop it in front',
        'text.fldWholeNgHead': 'End first (hand, arm, bat)',
        'text.fldWholeNg1': '· Arm runs before the trunk',
        'text.fldWholeNg2': '· Tension ruins release/path',
        'text.fldWholeNgFoot': 'Whole balance breaks easily',
        'text.fldWholeOkHead': 'Trunk-hip chain, then end',
        'text.fldWholeOk1': '1. Shift, footwork, hips',
        'text.fldWholeOk2': '2. Hips, then chest turn',
        'text.fldWholeOk3': '3. Arm, bat, catch as result',
        'text.fldWholeOkFoot': 'Balanced and repeatable',
        'text.pitShortarmNgSide': 'Big loop, late',
        'text.pitShortarmNg': 'Late at landing, elbow drops',
        'text.pitShortarmOkSide': 'Small circle',
        'text.pitShortarmOk': 'Connected, ball shows late',
        'text.fldFramingNg': 'Grab from top, flows out',
        'text.fldFramingOk': 'Scoop from below, stop in zone',
        'aria.rotation': 'Internal, external, pronation, supination diagram',
        'text.rotHead1': '1. Shoulder/hip (base)',
        'text.rotHead2': '2. Forearm (the end)',
        'text.rotCenter': 'Shoulder/hip',
        'text.rotExternal': 'External',
        'text.rotExternalSub': '(outward)',
        'text.rotInternal': 'Internal',
        'text.rotInternalSub': '(inward)',
        'text.rotFoot1': 'Max external = pitching stretch',
        'text.rotFoot2': 'Hip internal = pelvis turn',
        'text.rotSupHead': 'Supination = palm up',
        'text.rotSupSub': 'Like holding a bowl of soup',
        'text.rotProHead': 'Pronation = palm down',
        'text.rotProSub': 'Turning a doorknob inward',
        'text.rotFoot3': 'Natural pronation guards elbow',
        'text.tacCountLeftHead': 'Batter count (2-0 / 3-1)',
        'text.tacCountLeft1': 'More hittable fastballs',
        'text.tacCountLeft2': '→ Look for one, full swing',
        'text.tacCountLeftFoot': 'Best chance for extra bases',
        'text.tacCountRightHead': 'Pitcher count (0-2 / 1-2)',
        'text.tacCountRight1': 'More chase pitches low/outside',
        'text.tacCountRight2': '→ Choke up, opposite field',
        'text.tacCountRightFoot': 'After 2 strikes: contact mode',
        'text.pitSweeperNg': 'Twisted wrist matches bat path',
        'text.pitSweeperOk': 'Same path, slide sideways, miss',
        'text.tacTunnelNg': 'Paths differ early, easy to read',
        'text.tacTunnelOk': 'Same path to decision, then split'
      }
    };

    // 対応表は外からも読めるようにする（テストで言葉の一致を確かめるため）
    window.BD_DIAGRAM_LABELS = DIAGRAM_LABELS;

    // 対応表にない key を使ったら、key をそのまま出し、ここに記録する
    // （テストで、言葉が表にそろっていることを確かめるため）
    window.BD_DIAGRAM_MISSING_LABELS = [];

    function L(key) {
      const lang = document.documentElement.lang === 'en' ? 'en' : 'ja';
      const labels = DIAGRAM_LABELS[lang] || DIAGRAM_LABELS.ja;
      if (Object.prototype.hasOwnProperty.call(labels, key)) return labels[key];
      if (!window.BD_DIAGRAM_MISSING_LABELS.includes(key)) {
        window.BD_DIAGRAM_MISSING_LABELS.push(key);
      }
      // その言語の表にない言葉は、日本語の文を出す（記号のまま出さない）
      if (Object.prototype.hasOwnProperty.call(DIAGRAM_LABELS.ja, key)) {
        return DIAGRAM_LABELS.ja[key];
      }
      return key;
    }

    /**
     * =========================================================================
     * カスタムSVG図解ジェネレーター（全32語対応：NG/OK比較図 ＆ ダイヤモンド俯瞰図）
     * =========================================================================
     */
    function generateDiagramSVG(type) {
      // ダイヤモンド俯瞰図（守備位置・実戦戦術・守備連動・コーチャー・挟殺用）
      const diamondDiagrams = [
        'pos-base', 'pos-halfway', 'pos-dp', 'pos-outfield', 'pos-catcher-forward', 'pos-nohold', 'pos-backup-matrix',
        'pos-third-pickoff', 'pos-left-backup', 'pos-first-cutoff', 'pos-short-cover',
        'pos-second-cover', 'pos-right-backup', 'pos-center-backup', 'pos-pitcher-first-cover',
        'pos-r2-infield', 'pos-outfield-fly-infield', 'pos-r2-outfield-throw',
        'pos-third-cover', 'pos-catcher-backup', 'run-lead-2b3b',
        'tac-bases-loaded', 'tac-bunt-r1-roles', 'tac-1st3rd-throw',
        'tac-bunt', 'tac-1st3rd', 'tac-hitandrun', 'tac-pickoff-play', 'tac-3bcoach', 'tac-relay', 'tac-1st3rd-rundown',
        'fld-infield-link', 'run-1bcoach', 'run-rundown'
      ];

      if (diamondDiagrams.includes(type)) {
        return generateDiamondDiagram(type);
      }

      // 左右2分割比較図（NG vs OK）
      const headerLabels = `
        <rect x="8" y="8" width="184" height="164" rx="8" fill="#FDF2F2" stroke="#F5C6C6" stroke-width="1"/>
        <rect x="208" y="8" width="184" height="164" rx="8" fill="#EBF3EE" stroke="#B7D7C5" stroke-width="1"/>
        <rect x="16" y="14" width="44" height="18" rx="4" fill="#C93B3B"/>
        <text x="38" y="27" text-anchor="middle" fill="#FFFFFF" font-size="10" font-weight="bold">${L('label.ng')}</text>
        <rect x="216" y="14" width="44" height="18" rx="4" fill="#285C43"/>
        <text x="238" y="27" text-anchor="middle" fill="#FFFFFF" font-size="10" font-weight="bold">${L('label.ok')}</text>
      `;

      let inner = '';

      // 変化球の軌道図（捕手の側から見る。点線は比べる線、実線はその球種）
      const pitchPathDiagram = (labelKey, path, endX, endY, options = {}) => `
        <svg viewBox="0 0 400 178" class="w-full h-auto max-h-48 block mx-auto" role="img" aria-label="${L(labelKey)}">
          <rect x="8" y="8" width="384" height="164" rx="8" fill="#EBF3EE" stroke="#B7D7C5" stroke-width="1"/>
          ${options.hideLegend ? '' : `<line x1="24" y1="26" x2="54" y2="26" stroke="#88909C" stroke-width="2.5" stroke-dasharray="4 3"/>
          <text x="60" y="30" fill="#5A606A" font-size="10" font-weight="bold">${L('text.straight')}</text>`}
          <rect x="155" y="38" width="90" height="88" fill="#FFFFFF" fill-opacity="0.55" stroke="#88909C" stroke-width="1.5" stroke-dasharray="4 3"/>
          <polygon points="188,140 212,140 212,148 200,156 188,148" fill="#FFFFFF" stroke="#22252A" stroke-width="1.5"/>
          <path d="${options.referencePath || 'M 178 42 L 198 88'}" fill="none" stroke="#88909C" stroke-width="2.5" stroke-dasharray="4 3"/>
          <circle cx="${options.referenceEndX || 198}" cy="${options.referenceEndY || 88}" r="7" fill="none" stroke="#88909C" stroke-width="2"/>${options.legendKey ? `
          <text x="186" y="116" text-anchor="end" fill="#5A606A" font-size="10" font-weight="bold">${L(options.legendKey)}</text>` : ''}
          <path d="${path}" fill="none" stroke="#1E4E8C" stroke-width="3.5" stroke-linecap="round"/>
          <circle cx="178" cy="42" r="4" fill="#FFFFFF" stroke="#22252A" stroke-width="1.5"/>
          <circle cx="${endX}" cy="${endY}" r="9" fill="#FFFFFF" stroke="#C93B3B" stroke-width="2"/>
          <path d="M ${endX - 5} ${endY - 6} Q ${endX} ${endY} ${endX - 5} ${endY + 6}" fill="none" stroke="#C93B3B" stroke-width="1.5"/>
          <path d="M ${endX + 5} ${endY - 6} Q ${endX} ${endY} ${endX + 5} ${endY + 6}" fill="none" stroke="#C93B3B" stroke-width="1.5"/>
          <text x="200" y="169" text-anchor="middle" fill="#1E4E8C" font-size="11" font-weight="bold">${L(labelKey)}</text>
        </svg>
      `;

      switch (type) {
        case 'bat-open':
          inner = `
            <text x="100" y="26" text-anchor="middle" fill="#5A606A" font-size="9">${L('text.batOpenDir')}</text>
            <text x="300" y="26" text-anchor="middle" fill="#5A606A" font-size="9">${L('text.batOpenDir')}</text>
            <ellipse cx="100" cy="100" rx="34" ry="14" fill="#FFFFFF" stroke="#C93B3B" stroke-width="2.5" transform="rotate(-20 100 100)"/>
            <circle cx="100" cy="100" r="10" fill="#22252A"/>
            <line x1="100" y1="100" x2="100" y2="52" stroke="#C93B3B" stroke-width="3" marker-end="url(#arrow-ng)"/>
            <text x="100" y="156" text-anchor="middle" fill="#C93B3B" font-size="10" font-weight="bold">${L('text.batOpenNg')}</text>
            <ellipse cx="300" cy="100" rx="14" ry="34" fill="#FFFFFF" stroke="#285C43" stroke-width="2.5"/>
            <circle cx="300" cy="100" r="10" fill="#22252A"/>
            <line x1="300" y1="100" x2="252" y2="100" stroke="#285C43" stroke-width="3"/>
            <polygon points="252,96 244,100 252,104" fill="#285C43"/>
            <text x="300" y="156" text-anchor="middle" fill="#285C43" font-size="10" font-weight="bold">${L('text.batOpenOk')}</text>
          `;
          break;

        case 'bat-lunge':
          inner = `
            <line x1="20" y1="142" x2="180" y2="142" stroke="#88909C" stroke-width="1.5"/>
            <line x1="220" y1="142" x2="380" y2="142" stroke="#88909C" stroke-width="1.5"/>
            <line x1="130" y1="142" x2="100" y2="100" stroke="#22252A" stroke-width="3"/>
            <line x1="65" y1="142" x2="100" y2="100" stroke="#22252A" stroke-width="3"/>
            <line x1="100" y1="100" x2="72" y2="62" stroke="#C93B3B" stroke-width="3.5"/>
            <circle cx="68" cy="52" r="9" fill="#C93B3B"/>
            <line x1="65" y1="40" x2="65" y2="142" stroke="#C93B3B" stroke-dasharray="3 2" stroke-width="1.5"/>
            <text x="100" y="160" text-anchor="middle" fill="#C93B3B" font-size="10" font-weight="bold">${L('text.batLungeNg')}</text>
            <line x1="335" y1="142" x2="300" y2="100" stroke="#22252A" stroke-width="3"/>
            <line x1="265" y1="142" x2="300" y2="100" stroke="#22252A" stroke-width="3"/>
            <line x1="300" y1="100" x2="300" y2="62" stroke="#285C43" stroke-width="3.5"/>
            <circle cx="300" cy="52" r="9" fill="#285C43"/>
            <line x1="300" y1="40" x2="300" y2="142" stroke="#285C43" stroke-dasharray="3 2" stroke-width="1.5"/>
            <text x="300" y="160" text-anchor="middle" fill="#285C43" font-size="10" font-weight="bold">${L('text.batLungeOk')}</text>
          `;
          break;

        case 'bat-arms':
          inner = `
            <rect x="35" y="55" width="130" height="26" rx="5" fill="#FFFFFF" stroke="#C93B3B" stroke-width="1.5"/>
            <text x="100" y="72" text-anchor="middle" fill="#C93B3B" font-size="11" font-weight="bold">${L('text.batArmsNg1')}</text>
            <text x="100" y="96" text-anchor="middle" fill="#5A606A" font-size="11">${L('symbol.downArrow')}</text>
            <rect x="35" y="104" width="130" height="26" rx="5" fill="#FFFFFF" stroke="#88909C" stroke-width="1"/>
            <text x="100" y="121" text-anchor="middle" fill="#5A606A" font-size="11">${L('text.batArmsNg2')}</text>
            <text x="100" y="156" text-anchor="middle" fill="#C93B3B" font-size="10" font-weight="bold">${L('text.batArmsNg')}</text>
            <rect x="235" y="48" width="130" height="24" rx="5" fill="#285C43"/>
            <text x="300" y="64" text-anchor="middle" fill="#FFFFFF" font-size="11" font-weight="bold">${L('text.batArmsOk1')}</text>
            <text x="300" y="85" text-anchor="middle" fill="#285C43" font-size="10">${L('symbol.downArrow')}</text>
            <rect x="235" y="89" width="130" height="24" rx="5" fill="#FFFFFF" stroke="#285C43" stroke-width="1.5"/>
            <text x="300" y="105" text-anchor="middle" fill="#285C43" font-size="11" font-weight="bold">${L('text.batArmsOk2')}</text>
            <text x="300" y="125" text-anchor="middle" fill="#285C43" font-size="10">${L('symbol.downArrow')}</text>
            <text x="300" y="140" text-anchor="middle" fill="#22252A" font-size="11" font-weight="bold">${L('text.batArmsOk3')}</text>
            <text x="300" y="158" text-anchor="middle" fill="#285C43" font-size="10" font-weight="bold">${L('text.batArmsOk')}</text>
          `;
          break;

        case 'bat-top':
          inner = `
            <line x1="20" y1="142" x2="180" y2="142" stroke="#88909C" stroke-width="1.5"/>
            <line x1="220" y1="142" x2="380" y2="142" stroke="#88909C" stroke-width="1.5"/>
            <circle cx="100" cy="54" r="9" fill="#22252A"/>
            <line x1="100" y1="64" x2="100" y2="104" stroke="#22252A" stroke-width="3"/>
            <line x1="100" y1="104" x2="70" y2="142" stroke="#22252A" stroke-width="3"/>
            <line x1="100" y1="104" x2="128" y2="142" stroke="#22252A" stroke-width="3"/>
            <circle cx="88" cy="84" r="6" fill="#C93B3B"/>
            <line x1="88" y1="84" x2="72" y2="52" stroke="#C93B3B" stroke-width="3"/>
            <text x="100" y="160" text-anchor="middle" fill="#C93B3B" font-size="10" font-weight="bold">${L('text.batTopNg')}</text>
            <circle cx="300" cy="54" r="9" fill="#22252A"/>
            <line x1="300" y1="64" x2="300" y2="104" stroke="#22252A" stroke-width="3"/>
            <line x1="300" y1="104" x2="270" y2="142" stroke="#22252A" stroke-width="3"/>
            <line x1="300" y1="104" x2="328" y2="142" stroke="#22252A" stroke-width="3"/>
            <circle cx="326" cy="64" r="6" fill="#285C43"/>
            <line x1="326" y1="64" x2="338" y2="34" stroke="#285C43" stroke-width="3"/>
            <line x1="280" y1="68" x2="326" y2="64" stroke="#285C43" stroke-dasharray="3 2" stroke-width="1.5"/>
            <text x="300" y="160" text-anchor="middle" fill="#285C43" font-size="10" font-weight="bold">${L('text.batTopOk')}</text>
          `;
          break;

        case 'bat-ware':
          inner = `
            <line x1="20" y1="142" x2="180" y2="142" stroke="#88909C" stroke-width="1.5"/>
            <line x1="220" y1="142" x2="380" y2="142" stroke="#88909C" stroke-width="1.5"/>
            <!-- NG: 前足と手が一緒に前へ出る（右が投手方向） -->
            <circle cx="104" cy="52" r="9" fill="#22252A"/>
            <line x1="102" y1="62" x2="96" y2="100" stroke="#22252A" stroke-width="3"/>
            <line x1="96" y1="100" x2="68" y2="142" stroke="#22252A" stroke-width="3"/>
            <line x1="96" y1="100" x2="132" y2="142" stroke="#C93B3B" stroke-width="3.5"/>
            <line x1="100" y1="70" x2="136" y2="72" stroke="#C93B3B" stroke-width="3"/>
            <circle cx="138" cy="72" r="6" fill="#C93B3B"/>
            <line x1="138" y1="72" x2="154" y2="40" stroke="#C93B3B" stroke-width="3"/>
            <line x1="126" y1="130" x2="156" y2="130" stroke="#C93B3B" stroke-width="2.5"/>
            <polygon points="156,126 164,130 156,134" fill="#C93B3B"/>
            <text x="132" y="122" text-anchor="middle" fill="#C93B3B" font-size="9" font-weight="bold">${L('text.batWareFoot')}</text>
            <line x1="116" y1="88" x2="146" y2="88" stroke="#C93B3B" stroke-width="2.5"/>
            <polygon points="146,84 154,88 146,92" fill="#C93B3B"/>
            <text x="124" y="82" text-anchor="middle" fill="#C93B3B" font-size="9" font-weight="bold">${L('text.batWareHands')}</text>
            <text x="100" y="160" text-anchor="middle" fill="#C93B3B" font-size="10" font-weight="bold">${L('text.batWareNg')}</text>
            <!-- OK: 前足は前へ、手は後ろに残る -->
            <circle cx="300" cy="52" r="9" fill="#22252A"/>
            <line x1="298" y1="62" x2="296" y2="100" stroke="#22252A" stroke-width="3"/>
            <line x1="296" y1="100" x2="266" y2="142" stroke="#22252A" stroke-width="3"/>
            <line x1="296" y1="100" x2="338" y2="142" stroke="#285C43" stroke-width="3.5"/>
            <line x1="296" y1="70" x2="264" y2="66" stroke="#285C43" stroke-width="3"/>
            <circle cx="262" cy="66" r="6" fill="#285C43"/>
            <line x1="262" y1="66" x2="248" y2="36" stroke="#285C43" stroke-width="3"/>
            <line x1="288" y1="66" x2="262" y2="66" stroke="#285C43" stroke-dasharray="3 2" stroke-width="1.5"/>
            <line x1="326" y1="130" x2="356" y2="130" stroke="#285C43" stroke-width="2.5"/>
            <polygon points="356,126 364,130 356,134" fill="#285C43"/>
            <text x="334" y="122" text-anchor="middle" fill="#285C43" font-size="9" font-weight="bold">${L('text.batWareFoot')}</text>
            <line x1="282" y1="86" x2="252" y2="86" stroke="#285C43" stroke-width="2.5"/>
            <polygon points="252,82 244,86 252,90" fill="#285C43"/>
            <text x="272" y="80" text-anchor="middle" fill="#285C43" font-size="9" font-weight="bold">${L('text.batWareHands')}</text>
            <text x="300" y="160" text-anchor="middle" fill="#285C43" font-size="10" font-weight="bold">${L('text.batWareOk')}</text>
          `;
          break;

        case 'bat-plane':
          inner = `
            <!-- NG: ダウンスイング（点で交差） -->
            <line x1="30" y1="68" x2="165" y2="96" stroke="#22252A" stroke-width="2.5" stroke-dasharray="4 2"/>
            <text x="55" y="62" fill="#5A606A" font-size="9">${L('text.pitchPath')}</text>
            <line x1="145" y1="45" x2="55" y2="132" stroke="#C93B3B" stroke-width="3.5"/>
            <circle cx="102" cy="83" r="6" fill="#C93B3B"/>
            <text x="100" y="156" text-anchor="middle" fill="#C93B3B" font-size="10" font-weight="bold">${L('text.batPlaneNg')}</text>
            <!-- OK: オンプレーン（線で重なる） -->
            <line x1="230" y1="68" x2="365" y2="96" stroke="#22252A" stroke-width="2.5" stroke-dasharray="4 2"/>
            <text x="255" y="62" fill="#5A606A" font-size="9">${L('text.pitchPath')}</text>
            <line x1="362" y1="104" x2="232" y2="76" stroke="#285C43" stroke-width="4.5" stroke-linecap="round"/>
            <text x="300" y="156" text-anchor="middle" fill="#285C43" font-size="10" font-weight="bold">${L('text.batPlaneOk')}</text>
          `;
          break;

        case 'bat-weightshift':
          inner = `
            <line x1="20" y1="142" x2="180" y2="142" stroke="#88909C" stroke-width="1.5"/>
            <line x1="220" y1="142" x2="380" y2="142" stroke="#88909C" stroke-width="1.5"/>
            <!-- NG: 後ろに残ったまま腰が回らない -->
            <line x1="132" y1="142" x2="122" y2="96" stroke="#C93B3B" stroke-width="3.5"/>
            <line x1="65" y1="142" x2="122" y2="96" stroke="#22252A" stroke-width="2.5"/>
            <line x1="122" y1="96" x2="130" y2="58" stroke="#C93B3B" stroke-width="3.5"/>
            <circle cx="132" cy="48" r="9" fill="#C93B3B"/>
            <text x="100" y="160" text-anchor="middle" fill="#C93B3B" font-size="10" font-weight="bold">${L('text.batWeightshiftNg')}</text>
            <!-- OK: 前脚を壁にして地面を蹴り返す -->
            <line x1="268" y1="142" x2="276" y2="96" stroke="#285C43" stroke-width="4"/>
            <line x1="340" y1="142" x2="276" y2="96" stroke="#22252A" stroke-width="2.5"/>
            <line x1="276" y1="96" x2="288" y2="58" stroke="#285C43" stroke-width="3.5"/>
            <circle cx="290" cy="48" r="9" fill="#285C43"/>
            <line x1="268" y1="138" x2="268" y2="112" stroke="#285C43" stroke-width="2"/>
            <polygon points="264,114 268,106 272,114" fill="#285C43"/>
            <text x="300" y="160" text-anchor="middle" fill="#285C43" font-size="10" font-weight="bold">${L('text.batWeightshiftOk')}</text>
          `;
          break;

        case 'bat-spray':
          inner = `
            <!-- 左枠：打点の位置比較 -->
            <rect x="85" y="110" width="30" height="20" fill="#FFFFFF" stroke="#22252A" stroke-width="2"/>
            <text x="100" y="124" text-anchor="middle" fill="#22252A" font-size="9" font-weight="bold">${L('text.home')}</text>
            <circle cx="78" cy="72" r="7" fill="#285C43"/>
            <text x="78" y="60" text-anchor="middle" fill="#285C43" font-size="9" font-weight="bold">${L('text.batSprayInside')}</text>
            <line x1="78" y1="72" x2="40" y2="38" stroke="#285C43" stroke-width="2.5"/>
            <circle cx="122" cy="96" r="7" fill="#1E4E8C"/>
            <text x="142" y="98" text-anchor="start" fill="#1E4E8C" font-size="9" font-weight="bold">${L('text.batSprayOutside')}</text>
            <line x1="122" y1="96" x2="158" y2="42" stroke="#1E4E8C" stroke-width="2.5"/>
            <text x="100" y="156" text-anchor="middle" fill="#22252A" font-size="10" font-weight="bold">${L('text.batSprayDepth')}</text>
            <!-- 右枠：逆方向打球の鉄則 -->
            <rect x="235" y="54" width="130" height="28" rx="6" fill="#FFFFFF" stroke="#285C43" stroke-width="1.5"/>
            <text x="300" y="72" text-anchor="middle" fill="#285C43" font-size="11" font-weight="bold">${L('text.batSprayStrength')}</text>
            <text x="300" y="96" text-anchor="middle" fill="#285C43" font-size="11">${L('symbol.plus')}</text>
            <rect x="235" y="102" width="130" height="28" rx="6" fill="#285C43"/>
            <text x="300" y="120" text-anchor="middle" fill="#FFFFFF" font-size="11" font-weight="bold">${L('text.batSprayWait')}</text>
            <text x="300" y="156" text-anchor="middle" fill="#285C43" font-size="10" font-weight="bold">${L('text.batSprayDrive')}</text>
          `;
          break;

        case 'pit-elbow':
          inner = `
            <circle cx="110" cy="54" r="9" fill="#22252A"/>
            <line x1="110" y1="64" x2="110" y2="115" stroke="#22252A" stroke-width="3"/>
            <line x1="82" y1="74" x2="138" y2="74" stroke="#88909C" stroke-dasharray="3 2" stroke-width="1.5"/>
            <line x1="82" y1="74" x2="52" y2="96" stroke="#C93B3B" stroke-width="3.5"/>
            <circle cx="52" cy="96" r="5" fill="#C93B3B"/>
            <line x1="52" y1="96" x2="45" y2="66" stroke="#C93B3B" stroke-width="3"/>
            <text x="100" y="156" text-anchor="middle" fill="#C93B3B" font-size="10" font-weight="bold">${L('text.pitElbowNg')}</text>
            <circle cx="310" cy="54" r="9" fill="#22252A"/>
            <line x1="310" y1="64" x2="310" y2="115" stroke="#22252A" stroke-width="3"/>
            <line x1="250" y1="64" x2="340" y2="82" stroke="#285C43" stroke-dasharray="3 2" stroke-width="1.5"/>
            <line x1="282" y1="70" x2="252" y2="64" stroke="#285C43" stroke-width="3.5"/>
            <circle cx="252" cy="64" r="5" fill="#285C43"/>
            <line x1="252" y1="64" x2="246" y2="38" stroke="#285C43" stroke-width="3"/>
            <text x="300" y="156" text-anchor="middle" fill="#285C43" font-size="10" font-weight="bold">${L('text.pitElbowOk')}</text>
          `;
          break;

        case 'pit-open':
          inner = `
            <text x="100" y="26" text-anchor="middle" fill="#5A606A" font-size="9">${L('text.pitOpenDir')}</text>
            <text x="300" y="26" text-anchor="middle" fill="#5A606A" font-size="9">${L('text.pitOpenDir')}</text>
            <ellipse cx="100" cy="96" rx="34" ry="14" fill="#FFFFFF" stroke="#C93B3B" stroke-width="2.5"/>
            <circle cx="100" cy="96" r="9" fill="#22252A"/>
            <line x1="100" y1="96" x2="100" y2="54" stroke="#C93B3B" stroke-width="3"/>
            <polygon points="96,54 100,46 104,54" fill="#C93B3B"/>
            <text x="100" y="156" text-anchor="middle" fill="#C93B3B" font-size="10" font-weight="bold">${L('text.pitOpenNg')}</text>
            <ellipse cx="300" cy="96" rx="14" ry="34" fill="#FFFFFF" stroke="#285C43" stroke-width="2.5"/>
            <circle cx="300" cy="96" r="9" fill="#22252A"/>
            <line x1="300" y1="96" x2="342" y2="96" stroke="#285C43" stroke-width="3"/>
            <polygon points="342,92 350,96 342,100" fill="#285C43"/>
            <text x="300" y="156" text-anchor="middle" fill="#285C43" font-size="10" font-weight="bold">${L('text.pitOpenOk')}</text>
          `;
          break;

        case 'pit-weight':
          inner = `
            <line x1="20" y1="142" x2="180" y2="142" stroke="#88909C" stroke-width="1.5"/>
            <line x1="220" y1="142" x2="380" y2="142" stroke="#88909C" stroke-width="1.5"/>
            <line x1="130" y1="142" x2="120" y2="96" stroke="#C93B3B" stroke-width="3.5"/>
            <line x1="65" y1="142" x2="120" y2="96" stroke="#22252A" stroke-width="2.5"/>
            <line x1="120" y1="96" x2="126" y2="60" stroke="#C93B3B" stroke-width="3.5"/>
            <circle cx="128" cy="50" r="9" fill="#C93B3B"/>
            <text x="100" y="160" text-anchor="middle" fill="#C93B3B" font-size="10" font-weight="bold">${L('text.pitWeightNg')}</text>
            <line x1="268" y1="142" x2="275" y2="96" stroke="#285C43" stroke-width="3.5"/>
            <line x1="345" y1="130" x2="275" y2="96" stroke="#22252A" stroke-width="2.5"/>
            <line x1="275" y1="96" x2="265" y2="60" stroke="#285C43" stroke-width="3.5"/>
            <circle cx="263" cy="50" r="9" fill="#285C43"/>
            <text x="300" y="160" text-anchor="middle" fill="#285C43" font-size="10" font-weight="bold">${L('text.pitWeightOk')}</text>
          `;
          break;

        case 'pit-armwhip':
          inner = `
            <line x1="20" y1="142" x2="180" y2="142" stroke="#88909C" stroke-width="1.5"/>
            <line x1="220" y1="142" x2="380" y2="142" stroke="#88909C" stroke-width="1.5"/>
            <circle cx="95" cy="55" r="9" fill="#22252A"/>
            <line x1="95" y1="65" x2="95" y2="105" stroke="#22252A" stroke-width="3"/>
            <line x1="95" y1="105" x2="72" y2="142" stroke="#22252A" stroke-width="3"/>
            <line x1="95" y1="105" x2="122" y2="142" stroke="#22252A" stroke-width="3"/>
            <path d="M 118 52 Q 80 48 68 74" fill="none" stroke="#C93B3B" stroke-width="3"/>
            <line x1="62" y1="68" x2="74" y2="80" stroke="#C93B3B" stroke-width="3"/>
            <text x="100" y="160" text-anchor="middle" fill="#C93B3B" font-size="10" font-weight="bold">${L('text.pitArmwhipNg')}</text>
            <circle cx="285" cy="64" r="9" fill="#22252A"/>
            <line x1="292" y1="72" x2="305" y2="108" stroke="#22252A" stroke-width="3"/>
            <line x1="305" y1="108" x2="275" y2="142" stroke="#22252A" stroke-width="3"/>
            <path d="M 325 52 Q 260 55 262 128" fill="none" stroke="#285C43" stroke-width="3"/>
            <circle cx="262" cy="128" r="4" fill="#285C43"/>
            <text x="300" y="160" text-anchor="middle" fill="#285C43" font-size="10" font-weight="bold">${L('text.pitArmwhipOk')}</text>
          `;
          break;

        case 'pit-hipfirst':
          inner = `
            <line x1="20" y1="142" x2="180" y2="142" stroke="#88909C" stroke-width="1.5"/>
            <line x1="220" y1="142" x2="380" y2="142" stroke="#88909C" stroke-width="1.5"/>
            <!-- NG: 頭から先に突っ込む -->
            <line x1="125" y1="142" x2="115" y2="98" stroke="#22252A" stroke-width="3"/>
            <line x1="115" y1="98" x2="82" y2="62" stroke="#C93B3B" stroke-width="3.5"/>
            <circle cx="75" cy="54" r="9" fill="#C93B3B"/>
            <text x="100" y="160" text-anchor="middle" fill="#C93B3B" font-size="10" font-weight="bold">${L('text.pitHipfirstNg')}</text>
            <!-- OK: お尻から横滑り -->
            <line x1="335" y1="142" x2="302" y2="98" stroke="#285C43" stroke-width="3.5"/>
            <line x1="302" y1="98" x2="315" y2="58" stroke="#285C43" stroke-width="3.5"/>
            <circle cx="318" cy="48" r="9" fill="#285C43"/>
            <line x1="296" y1="98" x2="255" y2="98" stroke="#285C43" stroke-width="3"/>
            <polygon points="255,94 247,98 255,102" fill="#285C43"/>
            <text x="300" y="160" text-anchor="middle" fill="#285C43" font-size="10" font-weight="bold">${L('text.pitHipfirstOk')}</text>
          `;
          break;

        case 'pit-quick':
          inner = `
            <line x1="20" y1="142" x2="180" y2="142" stroke="#88909C" stroke-width="1.5"/>
            <line x1="220" y1="142" x2="380" y2="142" stroke="#88909C" stroke-width="1.5"/>
            <!-- NG: 足を大きく上げて1.5秒かかる -->
            <path d="M 120 142 Q 95 65 65 142" fill="none" stroke="#C93B3B" stroke-width="2.5" stroke-dasharray="3 2"/>
            <text x="100" y="82" text-anchor="middle" fill="#C93B3B" font-size="11" font-weight="bold">${L('text.pitQuickNgTime')}</text>
            <text x="100" y="160" text-anchor="middle" fill="#C93B3B" font-size="10" font-weight="bold">${L('text.pitQuickNg')}</text>
            <!-- OK: 低く真っ直ぐスライド＋間合い変化 -->
            <line x1="335" y1="132" x2="258" y2="132" stroke="#285C43" stroke-width="3.5"/>
            <polygon points="258,128 250,132 258,136" fill="#285C43"/>
            <text x="300" y="82" text-anchor="middle" fill="#285C43" font-size="11" font-weight="bold">${L('text.pitQuickOkTime')}</text>
            <text x="300" y="102" text-anchor="middle" fill="#1E4E8C" font-size="9" font-weight="bold">${L('text.pitQuickHold')}</text>
            <text x="300" y="160" text-anchor="middle" fill="#285C43" font-size="10" font-weight="bold">${L('text.pitQuickOk')}</text>
          `;
          break;

        case 'pit-balk':
          inner = `
            <!-- 左枠：ボークになりやすいNG -->
            <rect x="24" y="42" width="152" height="24" rx="5" fill="#C93B3B"/>
            <text x="100" y="58" text-anchor="middle" fill="#FFFFFF" font-size="9.5" font-weight="bold">${L('text.pitBalkNgHead')}</text>
            <text x="100" y="82" text-anchor="middle" fill="#C93B3B" font-size="9.5" font-weight="bold">${L('text.pitBalkNg1')}</text>
            <text x="100" y="100" text-anchor="middle" fill="#C93B3B" font-size="9.5" font-weight="bold">${L('text.pitBalkNg2')}</text>
            <text x="100" y="118" text-anchor="middle" fill="#C93B3B" font-size="9.5" font-weight="bold">${L('text.pitBalkNg3')}</text>
            <text x="100" y="156" text-anchor="middle" fill="#C93B3B" font-size="10" font-weight="bold">${L('text.pitBalkNgFoot')}</text>
            <!-- 右枠：実戦の鉄則 -->
            <rect x="224" y="42" width="152" height="24" rx="5" fill="#285C43"/>
            <text x="300" y="58" text-anchor="middle" fill="#FFFFFF" font-size="9.5" font-weight="bold">${L('text.pitBalkOkHead')}</text>
            <text x="300" y="82" text-anchor="middle" fill="#22252A" font-size="9.5" font-weight="bold">${L('text.pitBalkOk1')}</text>
            <text x="300" y="100" text-anchor="middle" fill="#22252A" font-size="9.5" font-weight="bold">${L('text.pitBalkOk2')}</text>
            <text x="300" y="118" text-anchor="middle" fill="#1E4E8C" font-size="9.5" font-weight="bold">${L('text.pitBalkOk3')}</text>
            <text x="300" y="156" text-anchor="middle" fill="#285C43" font-size="10" font-weight="bold">${L('text.pitBalkOkFoot')}</text>
          `;
          break;

        case 'fld-catcher-block':
          inner = `
            <line x1="20" y1="140" x2="180" y2="140" stroke="#88909C" stroke-width="1.5"/>
            <line x1="220" y1="140" x2="380" y2="140" stroke="#88909C" stroke-width="1.5"/>
            <!-- NG: グラブだけで掬い後ろへ逸らす -->
            <path d="M 45 100 L 95 138 L 155 75" fill="none" stroke="#C93B3B" stroke-width="2" stroke-dasharray="3 2"/>
            <circle cx="95" cy="136" r="6" fill="#C93B3B"/>
            <text x="100" y="160" text-anchor="middle" fill="#C93B3B" font-size="10" font-weight="bold">${L('text.fldBlockNg')}</text>
            <!-- OK: 両膝を落として体の正面で壁を作り前に落とす -->
            <circle cx="295" cy="68" r="8" fill="#22252A"/>
            <line x1="295" y1="76" x2="295" y2="112" stroke="#285C43" stroke-width="4"/>
            <line x1="295" y1="112" x2="275" y2="140" stroke="#285C43" stroke-width="4"/>
            <circle cx="268" cy="136" r="5" fill="#1E4E8C"/>
            <text x="300" y="160" text-anchor="middle" fill="#285C43" font-size="10" font-weight="bold">${L('text.fldBlockOk')}</text>
          `;
          break;

        case 'fld-hiphinge':
          inner = `
            <line x1="20" y1="140" x2="180" y2="140" stroke="#88909C" stroke-width="1.5"/>
            <line x1="220" y1="140" x2="380" y2="140" stroke="#88909C" stroke-width="1.5"/>
            <!-- NG: 膝が前に出て背中が丸まる -->
            <line x1="95" y1="140" x2="72" y2="108" stroke="#C93B3B" stroke-width="3.5"/>
            <line x1="72" y1="108" x2="106" y2="86" stroke="#C93B3B" stroke-width="3.5"/>
            <path d="M 106 86 Q 108 62 92 52" fill="none" stroke="#C93B3B" stroke-width="3.5"/>
            <circle cx="88" cy="44" r="8" fill="#C93B3B"/>
            <line x1="72" y1="95" x2="72" y2="140" stroke="#C93B3B" stroke-dasharray="3 2" stroke-width="1.5"/>
            <text x="100" y="158" text-anchor="middle" fill="#C93B3B" font-size="10" font-weight="bold">${L('text.fldHiphingeNg')}</text>
            <!-- OK: お尻を後ろへ引き股関節を折る -->
            <line x1="292" y1="140" x2="288" y2="106" stroke="#285C43" stroke-width="3.5"/>
            <line x1="288" y1="106" x2="328" y2="88" stroke="#285C43" stroke-width="3.5"/>
            <line x1="328" y1="88" x2="294" y2="54" stroke="#285C43" stroke-width="3.5"/>
            <circle cx="288" cy="45" r="8" fill="#285C43"/>
            <line x1="332" y1="88" x2="356" y2="88" stroke="#1E4E8C" stroke-width="2.5"/>
            <polygon points="354,84 362,88 354,92" fill="#1E4E8C"/>
            <text x="300" y="158" text-anchor="middle" fill="#285C43" font-size="10" font-weight="bold">${L('text.fldHiphingeOk')}</text>
          `;
          break;

        case 'fld-glove':
          inner = `
            <line x1="20" y1="138" x2="180" y2="138" stroke="#88909C" stroke-width="1.5"/>
            <line x1="220" y1="138" x2="380" y2="138" stroke="#88909C" stroke-width="1.5"/>
            <circle cx="65" cy="128" r="7" fill="#22252A"/>
            <line x1="75" y1="128" x2="96" y2="128" stroke="#C93B3B" stroke-width="2" marker-end="url(#arrow-ng)"/>
            <path d="M 105 134 L 142 126" stroke="#C93B3B" stroke-width="6" stroke-linecap="round"/>
            <text x="100" y="156" text-anchor="middle" fill="#C93B3B" font-size="10" font-weight="bold">${L('text.fldGloveNg')}</text>
            <circle cx="265" cy="128" r="7" fill="#22252A"/>
            <line x1="275" y1="128" x2="296" y2="128" stroke="#285C43" stroke-width="2"/>
            <path d="M 312 136 L 316 96" stroke="#285C43" stroke-width="6" stroke-linecap="round"/>
            <text x="300" y="156" text-anchor="middle" fill="#285C43" font-size="10" font-weight="bold">${L('text.fldGloveOk')}</text>
          `;
          break;

        case 'fld-footwork':
          inner = `
            <rect x="68" y="88" width="16" height="28" rx="4" fill="#C93B3B"/>
            <rect x="112" y="88" width="16" height="28" rx="4" fill="#C93B3B"/>
            <text x="98" y="74" text-anchor="middle" fill="#C93B3B" font-size="11" font-weight="bold">${L('text.fldFootworkNg1')}</text>
            <text x="100" y="156" text-anchor="middle" fill="#C93B3B" font-size="10" font-weight="bold">${L('text.fldFootworkNg')}</text>
            <rect x="255" y="102" width="15" height="26" rx="4" fill="#285C43" transform="rotate(-25 262 115)"/>
            <rect x="295" y="76" width="15" height="26" rx="4" fill="#285C43" transform="rotate(-35 302 89)"/>
            <path d="M 270 110 Q 290 95 335 65" fill="none" stroke="#285C43" stroke-width="2.5" stroke-dasharray="4 2"/>
            <polygon points="333,61 342,60 338,68" fill="#285C43"/>
            <text x="300" y="156" text-anchor="middle" fill="#285C43" font-size="10" font-weight="bold">${L('text.fldFootworkOk')}</text>
          `;
          break;

        case 'fld-backhand':
          inner = `
            <!-- NG: 大回りして正面に入ろうとして間に合わない -->
            <line x1="145" y1="45" x2="145" y2="140" stroke="#22252A" stroke-width="2" stroke-dasharray="3 2"/>
            <circle cx="80" cy="95" r="8" fill="#C93B3B"/>
            <path d="M 80 95 Q 115 118 145 115" fill="none" stroke="#C93B3B" stroke-width="2.5"/>
            <text x="100" y="156" text-anchor="middle" fill="#C93B3B" font-size="10" font-weight="bold">${L('text.fldBackhandNg')}</text>
            <!-- OK: 最短斜めラインで逆シングル -->
            <line x1="345" y1="45" x2="345" y2="140" stroke="#22252A" stroke-width="2" stroke-dasharray="3 2"/>
            <circle cx="280" cy="80" r="8" fill="#285C43"/>
            <line x1="286" y1="84" x2="342" y2="105" stroke="#285C43" stroke-width="3"/>
            <circle cx="345" cy="106" r="5" fill="#285C43"/>
            <text x="300" y="156" text-anchor="middle" fill="#285C43" font-size="10" font-weight="bold">${L('text.fldBackhandOk')}</text>
          `;
          break;

        case 'fld-hop':
          inner = `
            <line x1="18" y1="132" x2="182" y2="132" stroke="#88909C" stroke-width="1.5"/>
            <line x1="218" y1="132" x2="382" y2="132" stroke="#88909C" stroke-width="1.5"/>
            <!-- NG: ハーフバウンド（腰の高さの跳ね上がり途中） -->
            <path d="M 30 90 L 85 132 Q 115 80 155 95" fill="none" stroke="#22252A" stroke-width="2"/>
            <circle cx="110" cy="102" r="7" fill="#C93B3B"/>
            <text x="100" y="156" text-anchor="middle" fill="#C93B3B" font-size="10" font-weight="bold">${L('text.fldHopNg')}</text>
            <!-- OK: ショートバウンド（接地直後） -->
            <path d="M 230 90 L 285 132 Q 315 80 355 95" fill="none" stroke="#22252A" stroke-width="2"/>
            <circle cx="288" cy="126" r="6" fill="#285C43"/>
            <circle cx="352" cy="94" r="6" fill="#285C43"/>
            <text x="300" y="156" text-anchor="middle" fill="#285C43" font-size="10" font-weight="bold">${L('text.fldHopOk')}</text>
          `;
          break;

        case 'fld-cutoff':
          inner = `
            <!-- 左枠：NG 一直線からズレている・声なし -->
            <circle cx="100" cy="42" r="7" fill="#22252A"/>
            <text x="100" y="32" text-anchor="middle" fill="#5A606A" font-size="8">${L('text.fldCutoffOf')}</text>
            <line x1="100" y1="48" x2="100" y2="132" stroke="#88909C" stroke-dasharray="3 2" stroke-width="1.5"/>
            <circle cx="72" cy="88" r="8" fill="#C93B3B"/>
            <text x="48" y="91" fill="#C93B3B" font-size="8" font-weight="bold">${L('text.fldCutoffOff')}</text>
            <rect x="92" y="130" width="16" height="12" fill="#22252A"/>
            <text x="100" y="158" text-anchor="middle" fill="#C93B3B" font-size="10" font-weight="bold">${L('text.fldCutoffNg')}</text>
            <!-- 右枠：OK 一直線上＋捕手の指示 -->
            <circle cx="300" cy="42" r="7" fill="#22252A"/>
            <line x1="300" y1="48" x2="300" y2="132" stroke="#285C43" stroke-width="2.5"/>
            <circle cx="300" cy="88" r="8" fill="#285C43"/>
            <text x="342" y="85" text-anchor="middle" fill="#285C43" font-size="8" font-weight="bold">${L('text.fldCutoffCall1')}</text>
            <text x="342" y="96" text-anchor="middle" fill="#285C43" font-size="8" font-weight="bold">${L('text.fldCutoffCall2')}</text>
            <rect x="292" y="130" width="16" height="12" fill="#285C43"/>
            <text x="300" y="158" text-anchor="middle" fill="#285C43" font-size="10" font-weight="bold">${L('text.fldCutoffOk')}</text>
          `;
          break;

        case 'run-firststep':
          inner = `
            <circle cx="85" cy="95" r="10" fill="#C93B3B"/>
            <path d="M 85 95 L 55 95 L 145 95" fill="none" stroke="#C93B3B" stroke-width="2.5"/>
            <text x="65" y="82" text-anchor="middle" fill="#C93B3B" font-size="9" font-weight="bold">${L('text.runFirststepNg1')}</text>
            <text x="100" y="156" text-anchor="middle" fill="#C93B3B" font-size="10" font-weight="bold">${L('text.runFirststepNg')}</text>
            <circle cx="255" cy="95" r="10" fill="#285C43"/>
            <line x1="255" y1="95" x2="355" y2="95" stroke="#285C43" stroke-width="3.5"/>
            <polygon points="355,90 365,95 355,100" fill="#285C43"/>
            <text x="305" y="80" text-anchor="middle" fill="#285C43" font-size="9" font-weight="bold">${L('text.runFirststepOk1')}</text>
            <text x="300" y="156" text-anchor="middle" fill="#285C43" font-size="10" font-weight="bold">${L('text.runFirststepOk')}</text>
          `;
          break;

        case 'run-turn':
          inner = `
            <rect x="92" y="75" width="16" height="16" fill="#FFFFFF" stroke="#22252A" stroke-width="2" transform="rotate(45 100 83)"/>
            <path d="M 100 140 L 100 83 Q 100 45 155 68 L 45 68" fill="none" stroke="#C93B3B" stroke-width="2.5"/>
            <text x="100" y="156" text-anchor="middle" fill="#C93B3B" font-size="10" font-weight="bold">${L('text.runTurnNg')}</text>
            <rect x="292" y="75" width="16" height="16" fill="#FFFFFF" stroke="#22252A" stroke-width="2" transform="rotate(45 300 83)"/>
            <path d="M 300 140 Q 332 105 294 83 L 240 60" fill="none" stroke="#285C43" stroke-width="3"/>
            <circle cx="294" cy="83" r="3.5" fill="#285C43"/>
            <text x="300" y="156" text-anchor="middle" fill="#285C43" font-size="10" font-weight="bold">${L('text.runTurnOk')}</text>
          `;
          break;

        case 'run-pickoff':
          inner = `
            <rect x="42" y="82" width="18" height="18" fill="#FFFFFF" stroke="#22252A" stroke-width="2"/>
            <circle cx="135" cy="91" r="9" fill="#C93B3B"/>
            <line x1="125" y1="91" x2="65" y2="91" stroke="#C93B3B" stroke-width="2.5"/>
            <text x="100" y="156" text-anchor="middle" fill="#C93B3B" font-size="10" font-weight="bold">${L('text.runPickoffNg')}</text>
            <rect x="242" y="82" width="18" height="18" fill="#FFFFFF" stroke="#22252A" stroke-width="2"/>
            <circle cx="335" cy="91" r="9" fill="#285C43"/>
            <path d="M 326 95 Q 290 115 256 102" fill="none" stroke="#285C43" stroke-width="3"/>
            <circle cx="256" cy="100" r="3.5" fill="#285C43"/>
            <text x="300" y="156" text-anchor="middle" fill="#285C43" font-size="10" font-weight="bold">${L('text.runPickoffOk')}</text>
          `;
          break;

        case 'run-read':
          inner = `
            <circle cx="65" cy="92" r="9" fill="#C93B3B"/>
            <line x1="76" y1="92" x2="155" y2="92" stroke="#C93B3B" stroke-width="2.5" stroke-dasharray="4 2"/>
            <text x="115" y="78" text-anchor="middle" fill="#C93B3B" font-size="9" font-weight="bold">${L('text.runReadNg1')}</text>
            <text x="100" y="156" text-anchor="middle" fill="#C93B3B" font-size="10" font-weight="bold">${L('text.runReadNg')}</text>
            <circle cx="242" cy="92" r="9" fill="#285C43"/>
            <line x1="252" y1="92" x2="282" y2="92" stroke="#285C43" stroke-width="3"/>
            <rect x="282" y="82" width="34" height="20" rx="4" fill="#285C43"/>
            <text x="299" y="95" text-anchor="middle" fill="#FFFFFF" font-size="9" font-weight="bold">${L('text.runReadWait')}</text>
            <line x1="316" y1="86" x2="362" y2="66" stroke="#285C43" stroke-width="2"/>
            <text x="348" y="60" text-anchor="middle" fill="#285C43" font-size="8" font-weight="bold">${L('text.runReadGrounder')}</text>
            <line x1="316" y1="98" x2="362" y2="118" stroke="#5A606A" stroke-width="2"/>
            <text x="348" y="130" text-anchor="middle" fill="#5A606A" font-size="8" font-weight="bold">${L('text.runReadLiner')}</text>
            <text x="300" y="156" text-anchor="middle" fill="#285C43" font-size="10" font-weight="bold">${L('text.runReadOk')}</text>
          `;
          break;

        case 'run-coach':
          inner = `
            <!-- NG: ベースを回ってから減速して迷う -->
            <rect x="92" y="82" width="16" height="16" fill="#FFFFFF" stroke="#22252A" stroke-width="2" transform="rotate(45 100 90)"/>
            <path d="M 100 140 L 100 90 L 70 72" fill="none" stroke="#C93B3B" stroke-width="2.5"/>
            <text x="68" y="62" text-anchor="middle" fill="#C93B3B" font-size="9" font-weight="bold">${L('text.runCoachNg1')}</text>
            <text x="100" y="156" text-anchor="middle" fill="#C93B3B" font-size="10" font-weight="bold">${L('text.runCoachNg')}</text>
            <!-- OK: 3歩手前でコーチャー確認 -->
            <rect x="292" y="82" width="16" height="16" fill="#FFFFFF" stroke="#22252A" stroke-width="2" transform="rotate(45 300 90)"/>
            <circle cx="315" cy="116" r="5" fill="#1E4E8C"/>
            <text x="352" y="119" text-anchor="middle" fill="#1E4E8C" font-size="8" font-weight="bold">${L('text.runCoachCheck')}</text>
            <path d="M 300 140 Q 325 110 295 90 L 245 65" fill="none" stroke="#285C43" stroke-width="3"/>
            <text x="300" y="156" text-anchor="middle" fill="#285C43" font-size="10" font-weight="bold">${L('text.runCoachOk')}</text>
          `;
          break;

        case 'tac-count':
          inner = `
            <!-- 左枠：打者有利カウント -->
            <rect x="26" y="42" width="148" height="24" rx="5" fill="#285C43"/>
            <text x="100" y="58" text-anchor="middle" fill="#FFFFFF" font-size="10" font-weight="bold">${L('text.tacCountLeftHead')}</text>
            <text x="100" y="86" text-anchor="middle" fill="#22252A" font-size="11" font-weight="bold">${L('text.tacCountLeft1')}</text>
            <text x="100" y="106" text-anchor="middle" fill="#285C43" font-size="10">${L('text.tacCountLeft2')}</text>
            <text x="100" y="156" text-anchor="middle" fill="#285C43" font-size="10" font-weight="bold">${L('text.tacCountLeftFoot')}</text>
            <!-- 右枠：投手有利カウント -->
            <rect x="226" y="42" width="148" height="24" rx="5" fill="#1E4E8C"/>
            <text x="300" y="58" text-anchor="middle" fill="#FFFFFF" font-size="10" font-weight="bold">${L('text.tacCountRightHead')}</text>
            <text x="300" y="86" text-anchor="middle" fill="#22252A" font-size="11" font-weight="bold">${L('text.tacCountRight1')}</text>
            <text x="300" y="106" text-anchor="middle" fill="#1E4E8C" font-size="10">${L('text.tacCountRight2')}</text>
            <text x="300" y="156" text-anchor="middle" fill="#1E4E8C" font-size="10" font-weight="bold">${L('text.tacCountRightFoot')}</text>
          `;
          break;

        case 'fld-wholebody':
          inner = `
            <!-- 左枠：末端を直接動かして崩れる -->
            <rect x="24" y="44" width="152" height="24" rx="5" fill="#C93B3B"/>
            <text x="100" y="60" text-anchor="middle" fill="#FFFFFF" font-size="9.5" font-weight="bold">${L('text.fldWholeNgHead')}</text>
            <text x="100" y="86" text-anchor="middle" fill="#C93B3B" font-size="9.5" font-weight="bold">${L('text.fldWholeNg1')}</text>
            <text x="100" y="105" text-anchor="middle" fill="#C93B3B" font-size="9.5" font-weight="bold">${L('text.fldWholeNg2')}</text>
            <text x="100" y="156" text-anchor="middle" fill="#C93B3B" font-size="10" font-weight="bold">${L('text.fldWholeNgFoot')}</text>
            <!-- 右枠：体全体の連動 → 結果として末端 -->
            <rect x="224" y="44" width="152" height="24" rx="5" fill="#285C43"/>
            <text x="300" y="60" text-anchor="middle" fill="#FFFFFF" font-size="9.5" font-weight="bold">${L('text.fldWholeOkHead')}</text>
            <text x="300" y="86" text-anchor="middle" fill="#22252A" font-size="9.5" font-weight="bold">${L('text.fldWholeOk1')}</text>
            <text x="300" y="105" text-anchor="middle" fill="#22252A" font-size="9.5" font-weight="bold">${L('text.fldWholeOk2')}</text>
            <text x="300" y="124" text-anchor="middle" fill="#285C43" font-size="9.5" font-weight="bold">${L('text.fldWholeOk3')}</text>
            <text x="300" y="156" text-anchor="middle" fill="#285C43" font-size="10" font-weight="bold">${L('text.fldWholeOkFoot')}</text>
          `;
          break;

        case 'bat-barrel':
          inner = `
            <!-- NG: 手首ですくい上げてポップフライ -->
            <line x1="25" y1="74" x2="165" y2="96" stroke="#22252A" stroke-width="2" stroke-dasharray="3 2"/>
            <path d="M 145 122 Q 105 128 65 55" fill="none" stroke="#C93B3B" stroke-width="3.5"/>
            <text x="100" y="156" text-anchor="middle" fill="#C93B3B" font-size="10" font-weight="bold">${L('text.batBarrelNg')}</text>
            <!-- OK: 側屈と早期ヘッドターンでオンプレーン -->
            <line x1="225" y1="74" x2="365" y2="96" stroke="#22252A" stroke-width="2" stroke-dasharray="3 2"/>
            <line x1="360" y1="102" x2="232" y2="78" stroke="#285C43" stroke-width="4.5" stroke-linecap="round"/>
            <line x1="295" y1="90" x2="358" y2="56" stroke="#1E4E8C" stroke-width="2.5"/>
            <polygon points="355,53 364,53 359,60" fill="#1E4E8C"/>
            <text x="342" y="48" text-anchor="middle" fill="#1E4E8C" font-size="8.5" font-weight="bold">${L('text.batBarrelAngle')}</text>
            <text x="300" y="156" text-anchor="middle" fill="#285C43" font-size="10" font-weight="bold">${L('text.batBarrelOk')}</text>
          `;
          break;

        case 'pit-shortarm':
          inner = `
            <!-- NG: 背中側へ大回り -->
            <circle cx="95" cy="64" r="9" fill="#22252A"/>
            <path d="M 95 85 C 155 135 165 65 118 48" fill="none" stroke="#C93B3B" stroke-width="3" stroke-dasharray="3 2"/>
            <text x="142" y="114" text-anchor="middle" fill="#C93B3B" font-size="8.5" font-weight="bold">${L('text.pitShortarmNgSide')}</text>
            <text x="100" y="156" text-anchor="middle" fill="#C93B3B" font-size="10" font-weight="bold">${L('text.pitShortarmNg')}</text>
            <!-- OK: コンパクトな円 -->
            <circle cx="295" cy="64" r="9" fill="#22252A"/>
            <path d="M 295 85 Q 325 78 312 52" fill="none" stroke="#285C43" stroke-width="3.5"/>
            <circle cx="312" cy="52" r="5" fill="#285C43"/>
            <text x="345" y="75" text-anchor="middle" fill="#285C43" font-size="8.5" font-weight="bold">${L('text.pitShortarmOkSide')}</text>
            <text x="300" y="156" text-anchor="middle" fill="#285C43" font-size="10" font-weight="bold">${L('text.pitShortarmOk')}</text>
          `;
          break;

        case 'pit-sweeper':
          inner = `
            <!-- NG: 手首をひねり斜め下に落ちてバット軌道と合う -->
            <path d="M 45 62 Q 105 68 155 112" fill="none" stroke="#C93B3B" stroke-width="3"/>
            <line x1="115" y1="118" x2="165" y2="92" stroke="#22252A" stroke-width="2.5" stroke-dasharray="3 2"/>
            <text x="100" y="156" text-anchor="middle" fill="#C93B3B" font-size="10" font-weight="bold">${L('text.pitSweeperNg')}</text>
            <!-- OK: ストレート同軌道から横へ大きく滑る -->
            <path d="M 235 80 Q 300 80 368 82" fill="none" stroke="#88909C" stroke-width="2" stroke-dasharray="3 2"/>
            <path d="M 235 80 Q 295 80 365 116" fill="none" stroke="#285C43" stroke-width="3.5"/>
            <text x="300" y="156" text-anchor="middle" fill="#285C43" font-size="10" font-weight="bold">${L('text.pitSweeperOk')}</text>
          `;
          break;

        case 'fld-framing':
          inner = `
            <!-- NG: 上から掴んでミットが下に流れる -->
            <circle cx="100" cy="76" r="7" fill="#22252A"/>
            <path d="M 100 76 L 100 118" stroke="#C93B3B" stroke-width="3"/>
            <polygon points="96,116 100,124 104,116" fill="#C93B3B"/>
            <rect x="74" y="64" width="52" height="44" fill="none" stroke="#88909C" stroke-dasharray="3 2" stroke-width="1.5"/>
            <text x="100" y="156" text-anchor="middle" fill="#C93B3B" font-size="10" font-weight="bold">${L('text.fldFramingNg')}</text>
            <!-- OK: 下からすくい上げてゾーン内でピタッと止める -->
            <rect x="274" y="64" width="52" height="44" fill="none" stroke="#285C43" stroke-dasharray="3 2" stroke-width="1.5"/>
            <circle cx="300" cy="100" r="7" fill="#285C43"/>
            <path d="M 300 124 L 300 104" stroke="#285C43" stroke-width="3"/>
            <polygon points="296,106 300,98 304,106" fill="#285C43"/>
            <text x="300" y="156" text-anchor="middle" fill="#285C43" font-size="10" font-weight="bold">${L('text.fldFramingOk')}</text>
          `;
          break;

        case 'tac-tunneling':
          inner = `
            <!-- NG: リリース直後から軌道がバラバラ -->
            <line x1="35" y1="74" x2="165" y2="74" stroke="#88909C" stroke-width="2" stroke-dasharray="3 2"/>
            <path d="M 35 88 Q 100 105 165 135" fill="none" stroke="#C93B3B" stroke-width="3"/>
            <text x="100" y="156" text-anchor="middle" fill="#C93B3B" font-size="10" font-weight="bold">${L('text.tacTunnelNg')}</text>
            <!-- OK: トンネル地点まで同軌道→手前で枝分かれ -->
            <line x1="238" y1="86" x2="368" y2="82" stroke="#88909C" stroke-width="2" stroke-dasharray="3 2"/>
            <rect x="294" y="72" width="14" height="26" rx="4" fill="none" stroke="#1E4E8C" stroke-width="2"/>
            <path d="M 238 86 L 301 84 Q 338 92 368 130" fill="none" stroke="#285C43" stroke-width="3.5"/>
            <text x="300" y="156" text-anchor="middle" fill="#285C43" font-size="10" font-weight="bold">${L('text.tacTunnelOk')}</text>
          `;
          break;

        // ここから下の比べる図は、図の言葉の決まりに従い、文字はすべて L(key) から取る
        case 'pit-sidearm-tilt':
          inner = `
            <line x1="20" y1="142" x2="180" y2="142" stroke="#88909C" stroke-width="1.5"/>
            <line x1="220" y1="142" x2="380" y2="142" stroke="#88909C" stroke-width="1.5"/>
            <!-- NG: 体幹をグラブ側へ傾けたまま腕だけ横へ出し、肘が両肩の線より下がる -->
            <line x1="68" y1="142" x2="92" y2="110" stroke="#22252A" stroke-width="3"/>
            <line x1="118" y1="142" x2="92" y2="110" stroke="#22252A" stroke-width="3"/>
            <line x1="92" y1="110" x2="116" y2="62" stroke="#C93B3B" stroke-width="4"/>
            <circle cx="121" cy="53" r="9" fill="#22252A"/>
            <line x1="40" y1="47" x2="132" y2="75" stroke="#88909C" stroke-dasharray="3 2" stroke-width="1.5"/>
            <line x1="102" y1="66" x2="60" y2="86" stroke="#C93B3B" stroke-width="3.5"/>
            <circle cx="60" cy="86" r="5" fill="#C93B3B"/>
            <line x1="60" y1="86" x2="54" y2="60" stroke="#C93B3B" stroke-width="3"/>
            <circle cx="53" cy="55" r="5" fill="#FFFFFF" stroke="#C93B3B" stroke-width="1.5"/>
            <line x1="128" y1="74" x2="144" y2="98" stroke="#22252A" stroke-width="3"/>
            <circle cx="146" cy="102" r="7" fill="#B86B11"/>
            <text x="100" y="160" text-anchor="middle" fill="#C93B3B" font-size="10" font-weight="bold">${L('text.pitSidearmNg')}</text>
            <!-- OK: 上体を起こして体幹の傾きが小さく、肘と腕が両肩の線の延長にある -->
            <line x1="276" y1="142" x2="300" y2="110" stroke="#22252A" stroke-width="3"/>
            <line x1="326" y1="142" x2="300" y2="110" stroke="#22252A" stroke-width="3"/>
            <line x1="300" y1="110" x2="302" y2="62" stroke="#285C43" stroke-width="4"/>
            <circle cx="303" cy="53" r="9" fill="#22252A"/>
            <line x1="238" y1="65" x2="320" y2="70" stroke="#88909C" stroke-dasharray="3 2" stroke-width="1.5"/>
            <line x1="288" y1="68" x2="248" y2="66" stroke="#285C43" stroke-width="3.5"/>
            <circle cx="248" cy="66" r="5" fill="#285C43"/>
            <line x1="248" y1="66" x2="244" y2="46" stroke="#285C43" stroke-width="3"/>
            <circle cx="243" cy="41" r="5" fill="#FFFFFF" stroke="#285C43" stroke-width="1.5"/>
            <line x1="316" y1="70" x2="332" y2="94" stroke="#22252A" stroke-width="3"/>
            <circle cx="334" cy="98" r="7" fill="#B86B11"/>
            <text x="300" y="160" text-anchor="middle" fill="#285C43" font-size="10" font-weight="bold">${L('text.pitSidearmOk')}</text>
          `;
          break;

        case 'pit-plate-step':
          inner = `
            <!-- NG: 前足が、軸足から捕手へ向かう線から横へずれて着く -->
            <ellipse cx="100" cy="126" rx="72" ry="20" fill="#EFE7D6" stroke="#D7CBB3" stroke-width="1.5"/>
            <polygon points="88,38 112,38 112,48 100,58 88,48" fill="#FFFFFF" stroke="#22252A" stroke-width="1.5"/>
            <line x1="122" y1="118" x2="100" y2="60" stroke="#1E4E8C" stroke-width="2" stroke-dasharray="4 3"/>
            <polygon points="100,56 95,66 105,65" fill="#1E4E8C"/>
            <line x1="88" y1="88" x2="110" y2="88" stroke="#C93B3B" stroke-width="2" stroke-dasharray="3 2"/>
            <ellipse cx="80" cy="88" rx="7" ry="12" fill="#C93B3B" transform="rotate(-21 80 88)"/>
            <rect x="54" y="128" width="92" height="8" rx="2" fill="#FFFFFF" stroke="#22252A" stroke-width="1.5"/>
            <ellipse cx="122" cy="128" rx="13" ry="6" fill="#22252A"/>
            <text x="100" y="160" text-anchor="middle" fill="#C93B3B" font-size="10" font-weight="bold">${L('text.pitPlateNg')}</text>
            <!-- OK: 前足が、軸足から捕手へ向かう線の上に着く -->
            <ellipse cx="300" cy="126" rx="72" ry="20" fill="#EFE7D6" stroke="#D7CBB3" stroke-width="1.5"/>
            <polygon points="288,38 312,38 312,48 300,58 288,48" fill="#FFFFFF" stroke="#22252A" stroke-width="1.5"/>
            <line x1="322" y1="118" x2="300" y2="60" stroke="#1E4E8C" stroke-width="2" stroke-dasharray="4 3"/>
            <polygon points="300,56 295,66 305,65" fill="#1E4E8C"/>
            <ellipse cx="311" cy="88" rx="7" ry="12" fill="#285C43" transform="rotate(-21 311 88)"/>
            <rect x="254" y="128" width="92" height="8" rx="2" fill="#FFFFFF" stroke="#22252A" stroke-width="1.5"/>
            <ellipse cx="322" cy="128" rx="13" ry="6" fill="#22252A"/>
            <text x="300" y="160" text-anchor="middle" fill="#285C43" font-size="10" font-weight="bold">${L('text.pitPlateOk')}</text>
          `;
          break;

        case 'pit-curve-path':
          return pitchPathDiagram('text.pitCurve',
            'M 178 42 C 205 58, 235 88, 248 124', 248, 124);

        case 'pit-slider-path':
          return pitchPathDiagram('text.pitSlider',
            'M 178 42 C 195 58, 218 72, 242 104', 242, 104);

        case 'pit-changeup-path':
          return pitchPathDiagram('text.pitChangeup',
            'M 178 42 C 190 70, 198 98, 202 124', 202, 124);

        case 'pit-fork-path':
          return pitchPathDiagram('text.pitFork',
            'M 178 42 C 190 62, 198 84, 204 130', 204, 130);

        case 'pit-shuuto-path':
          return pitchPathDiagram('text.pitShuuto',
            'M 178 42 C 174 62, 162 84, 152 104', 152, 104);

        case 'pit-cutter-path':
          return pitchPathDiagram('text.pitCutter',
            'M 178 42 C 198 58, 218 74, 232 90', 232, 90);

        case 'pit-fastball-path':
          return pitchPathDiagram('text.pitFastball',
            'M 178 42 C 185 56, 192 70, 198 84', 198, 84, {
              legendKey: 'legend.noSpin',
              hideLegend: true,
              referencePath: 'M 178 42 C 184 62, 192 82, 198 102',
              referenceEndX: 198,
              referenceEndY: 102
            });

        case 'pit-sinker-path':
          return pitchPathDiagram('text.pitSinker',
            'M 178 42 C 172 66, 164 96, 158 122', 158, 122);

        case 'pit-overhand-tilt':
          inner = `
            <line x1="20" y1="142" x2="180" y2="142" stroke="#88909C" stroke-width="1.5"/>
            <line x1="220" y1="142" x2="380" y2="142" stroke="#88909C" stroke-width="1.5"/>
            <!-- NG: 上体を起こしたまま腕だけ真上へ上げ、肘が両肩の線より上へ出て肩がすくむ -->
            <line x1="76" y1="142" x2="100" y2="110" stroke="#22252A" stroke-width="3"/>
            <line x1="124" y1="142" x2="100" y2="110" stroke="#22252A" stroke-width="3"/>
            <line x1="100" y1="110" x2="102" y2="62" stroke="#C93B3B" stroke-width="4"/>
            <circle cx="103" cy="53" r="9" fill="#22252A"/>
            <line x1="48" y1="64" x2="156" y2="64" stroke="#88909C" stroke-dasharray="3 2" stroke-width="1.5"/>
            <line x1="88" y1="64" x2="74" y2="40" stroke="#C93B3B" stroke-width="3.5"/>
            <circle cx="74" cy="40" r="5" fill="#C93B3B"/>
            <line x1="74" y1="40" x2="70" y2="26" stroke="#C93B3B" stroke-width="3"/>
            <circle cx="69" cy="21" r="5" fill="#FFFFFF" stroke="#C93B3B" stroke-width="1.5"/>
            <line x1="116" y1="64" x2="132" y2="88" stroke="#22252A" stroke-width="3"/>
            <circle cx="134" cy="92" r="7" fill="#B86B11"/>
            <text x="100" y="160" text-anchor="middle" fill="#C93B3B" font-size="10" font-weight="bold">${L('text.pitOverhandNg')}</text>
            <!-- OK: 体幹をグラブ側へ傾け、肘と腕が両肩の線の延長にある -->
            <line x1="276" y1="142" x2="300" y2="110" stroke="#22252A" stroke-width="3"/>
            <line x1="348" y1="142" x2="300" y2="110" stroke="#22252A" stroke-width="3"/>
            <line x1="300" y1="110" x2="324" y2="64" stroke="#285C43" stroke-width="4"/>
            <circle cx="329" cy="55" r="9" fill="#22252A"/>
            <line x1="268" y1="34" x2="358" y2="82" stroke="#88909C" stroke-dasharray="3 2" stroke-width="1.5"/>
            <line x1="310" y1="56" x2="276" y2="38" stroke="#285C43" stroke-width="3.5"/>
            <circle cx="276" cy="38" r="5" fill="#285C43"/>
            <line x1="276" y1="38" x2="270" y2="25" stroke="#285C43" stroke-width="3"/>
            <circle cx="269" cy="20" r="5" fill="#FFFFFF" stroke="#285C43" stroke-width="1.5"/>
            <line x1="338" y1="72" x2="354" y2="96" stroke="#22252A" stroke-width="3"/>
            <circle cx="356" cy="100" r="7" fill="#B86B11"/>
            <text x="300" y="160" text-anchor="middle" fill="#285C43" font-size="10" font-weight="bold">${L('text.pitOverhandOk')}</text>
          `;
          break;

        case 'pit-underhand-tilt':
          inner = `
            <line x1="20" y1="142" x2="180" y2="142" stroke="#88909C" stroke-width="1.5"/>
            <line x1="220" y1="142" x2="380" y2="142" stroke="#88909C" stroke-width="1.5"/>
            <!-- NG: 上体を起こしたまま腕だけ下げ、肘が両肩の線より下がる -->
            <line x1="76" y1="142" x2="100" y2="110" stroke="#22252A" stroke-width="3"/>
            <line x1="124" y1="142" x2="100" y2="110" stroke="#22252A" stroke-width="3"/>
            <line x1="100" y1="110" x2="102" y2="62" stroke="#C93B3B" stroke-width="4"/>
            <circle cx="103" cy="53" r="9" fill="#22252A"/>
            <line x1="48" y1="64" x2="156" y2="64" stroke="#88909C" stroke-dasharray="3 2" stroke-width="1.5"/>
            <line x1="88" y1="64" x2="64" y2="88" stroke="#C93B3B" stroke-width="3.5"/>
            <circle cx="64" cy="88" r="5" fill="#C93B3B"/>
            <line x1="64" y1="88" x2="56" y2="108" stroke="#C93B3B" stroke-width="3"/>
            <circle cx="55" cy="113" r="5" fill="#FFFFFF" stroke="#C93B3B" stroke-width="1.5"/>
            <line x1="116" y1="64" x2="132" y2="88" stroke="#22252A" stroke-width="3"/>
            <circle cx="134" cy="92" r="7" fill="#B86B11"/>
            <text x="100" y="160" text-anchor="middle" fill="#C93B3B" font-size="10" font-weight="bold">${L('text.pitUnderhandNg')}</text>
            <!-- OK: 上体を投げる腕の側へ傾けて投げる側の肩を下げ、低い位置から腕が出る -->
            <line x1="268" y1="142" x2="300" y2="112" stroke="#22252A" stroke-width="3"/>
            <line x1="330" y1="142" x2="300" y2="112" stroke="#22252A" stroke-width="3"/>
            <line x1="300" y1="112" x2="282" y2="84" stroke="#285C43" stroke-width="4"/>
            <circle cx="272" cy="74" r="9" fill="#22252A"/>
            <line x1="240" y1="96" x2="344" y2="66" stroke="#88909C" stroke-dasharray="3 2" stroke-width="1.5"/>
            <line x1="280" y1="86" x2="248" y2="94" stroke="#285C43" stroke-width="3.5"/>
            <circle cx="248" cy="94" r="5" fill="#285C43"/>
            <line x1="248" y1="94" x2="239" y2="112" stroke="#285C43" stroke-width="3"/>
            <circle cx="238" cy="117" r="5" fill="#FFFFFF" stroke="#285C43" stroke-width="1.5"/>
            <line x1="322" y1="72" x2="336" y2="94" stroke="#22252A" stroke-width="3"/>
            <circle cx="338" cy="98" r="7" fill="#B86B11"/>
            <text x="300" y="160" text-anchor="middle" fill="#285C43" font-size="10" font-weight="bold">${L('text.pitUnderhandOk')}</text>
          `;
          break;

        case 'fld-outfield-fly':
          inner = `
            <!-- NG: 後ろ向きに下がり、落下点へ届かない（上から見た図） -->
            <circle cx="100" cy="50" r="10" fill="none" stroke="#C93B3B" stroke-width="1.5" stroke-dasharray="3 2"/>
            <circle cx="100" cy="50" r="5" fill="#FFFFFF" stroke="#C93B3B" stroke-width="1.5"/>
            <line x1="100" y1="113" x2="100" y2="80" stroke="#C93B3B" stroke-width="2.5" stroke-dasharray="4 3"/>
            <line x1="92" y1="64" x2="108" y2="80" stroke="#C93B3B" stroke-width="3"/>
            <line x1="108" y1="64" x2="92" y2="80" stroke="#C93B3B" stroke-width="3"/>
            <circle cx="100" cy="122" r="9" fill="#C93B3B" stroke="#FFFFFF" stroke-width="1.5"/>
            <line x1="86" y1="122" x2="114" y2="122" stroke="#22252A" stroke-width="3"/>
            <text x="100" y="160" text-anchor="middle" fill="#C93B3B" font-size="10" font-weight="bold">${L('text.fldFlyNg')}</text>
            <!-- OK: 体を開く一歩目で向きを変え、落下点へまっすぐ走る -->
            <circle cx="300" cy="50" r="10" fill="none" stroke="#285C43" stroke-width="1.5" stroke-dasharray="3 2"/>
            <circle cx="300" cy="50" r="5" fill="#FFFFFF" stroke="#285C43" stroke-width="1.5"/>
            <path d="M 300 113 C 284 98, 290 68, 298 60" fill="none" stroke="#285C43" stroke-width="3.5" stroke-linecap="round"/>
            <polygon points="300,54 293,64 304,64" fill="#285C43"/>
            <circle cx="285" cy="117" r="4" fill="#285C43"/>
            <circle cx="300" cy="122" r="9" fill="#285C43" stroke="#FFFFFF" stroke-width="1.5"/>
            <line x1="292" y1="112" x2="308" y2="132" stroke="#22252A" stroke-width="3"/>
            <text x="300" y="160" text-anchor="middle" fill="#285C43" font-size="10" font-weight="bold">${L('text.fldFlyOk')}</text>
          `;
          break;

        case 'bat-bunt-direction': {
          // 内野を左右に並べ、転がす方向を矢印で示す（左：走者一塁、右：走者一・二塁）
          const miniField = (cx, labelKey, arrowX, arrowY, runners) => `
            <rect x="${cx - 92}" y="8" width="184" height="164" rx="8" fill="#EBF3EE" stroke="#B7D7C5" stroke-width="1"/>
            <text x="${cx}" y="28" text-anchor="middle" fill="#22252A" font-size="11" font-weight="bold">${L(labelKey)}</text>
            <polygon points="${cx},148 ${cx + 52},104 ${cx},60 ${cx - 52},104" fill="#EFE7D6" stroke="#D7CBB3" stroke-width="1.5"/>
            <line x1="${cx}" y1="148" x2="${cx + 78}" y2="76" stroke="#FFFFFF" stroke-width="1.5"/>
            <line x1="${cx}" y1="148" x2="${cx - 78}" y2="76" stroke="#FFFFFF" stroke-width="1.5"/>
            <circle cx="${cx}" cy="108" r="6" fill="#D7CBB3" stroke="#FFFFFF" stroke-width="1"/>
            <polygon points="${cx},152 ${cx - 5},147 ${cx - 5},142 ${cx + 5},142 ${cx + 5},147" fill="#FFFFFF" stroke="#22252A" stroke-width="1"/>
            <rect x="${cx + 48}" y="100" width="8" height="8" fill="#FFFFFF" stroke="#22252A" stroke-width="1" transform="rotate(45 ${cx + 52} 104)"/>
            <rect x="${cx - 4}" y="56" width="8" height="8" fill="#FFFFFF" stroke="#22252A" stroke-width="1" transform="rotate(45 ${cx} 60)"/>
            <rect x="${cx - 56}" y="100" width="8" height="8" fill="#FFFFFF" stroke="#22252A" stroke-width="1" transform="rotate(45 ${cx - 52} 104)"/>
            <line x1="${cx}" y1="140" x2="${arrowX}" y2="${arrowY}" stroke="#C93B3B" stroke-width="3" stroke-linecap="round"/>
            <circle cx="${arrowX}" cy="${arrowY}" r="4" fill="#FFFFFF" stroke="#C93B3B" stroke-width="1.5"/>
            <circle cx="${cx}" cy="108" r="8" fill="#285C43" stroke="#FFFFFF" stroke-width="1.5"/>
            <text x="${cx}" y="111" text-anchor="middle" fill="#FFFFFF" font-size="8" font-weight="bold">${L('P')}</text>
            <circle cx="${cx - 40}" cy="116" r="8" fill="#285C43" stroke="#FFFFFF" stroke-width="1.5"/>
            <text x="${cx - 40}" y="119" text-anchor="middle" fill="#FFFFFF" font-size="8" font-weight="bold">${L('3B')}</text>
            <circle cx="${cx + 40}" cy="116" r="8" fill="#285C43" stroke="#FFFFFF" stroke-width="1.5"/>
            <text x="${cx + 40}" y="119" text-anchor="middle" fill="#FFFFFF" font-size="8" font-weight="bold">${L('1B')}</text>
            ${runners}
          `;
          const runner = (x, y, key) => `
            <circle cx="${x}" cy="${y}" r="8" fill="#B86B11" stroke="#FFFFFF" stroke-width="1.5"/>
            <text x="${x}" y="${y + 3}" text-anchor="middle" fill="#FFFFFF" font-size="8" font-weight="bold">${L(key)}</text>
          `;
          return `
            <svg viewBox="0 0 400 178" class="w-full h-auto max-h-48 block mx-auto" role="img" aria-label="${L('text.batBuntR1')}">
              ${miniField(100, 'text.batBuntR1', 124, 128, runner(140, 88, 'R1'))}
              ${miniField(300, 'text.batBuntR1R2', 276, 128, runner(340, 88, 'R1') + runner(278, 72, 'R2'))}
            </svg>
          `;
        }

        case 'run-slide':
          inner = `
            <!-- NG: ベースの手前で立ったまま止まる（横から見た図） -->
            <line x1="16" y1="140" x2="184" y2="140" stroke="#88909C" stroke-width="2"/>
            <rect x="148" y="132" width="18" height="8" fill="#FFFFFF" stroke="#22252A" stroke-width="1.5"/>
            <circle cx="104" cy="70" r="9" fill="#22252A"/>
            <line x1="104" y1="79" x2="104" y2="112" stroke="#C93B3B" stroke-width="4"/>
            <line x1="104" y1="112" x2="94" y2="140" stroke="#C93B3B" stroke-width="3.5"/>
            <line x1="104" y1="112" x2="116" y2="140" stroke="#C93B3B" stroke-width="3.5"/>
            <line x1="104" y1="88" x2="88" y2="104" stroke="#22252A" stroke-width="3"/>
            <line x1="104" y1="88" x2="122" y2="100" stroke="#22252A" stroke-width="3"/>
            <line x1="124" y1="122" x2="144" y2="122" stroke="#C93B3B" stroke-width="2.5" stroke-dasharray="4 3"/>
            <line x1="128" y1="114" x2="144" y2="130" stroke="#C93B3B" stroke-width="3"/>
            <line x1="144" y1="114" x2="128" y2="130" stroke="#C93B3B" stroke-width="3"/>
            <text x="100" y="160" text-anchor="middle" fill="#C93B3B" font-size="10" font-weight="bold">${L('text.runSlideNg')}</text>
            <!-- OK: 早めに滑り始め、片足を曲げてお尻で滑ってベースへ届く -->
            <line x1="216" y1="140" x2="384" y2="140" stroke="#88909C" stroke-width="2"/>
            <rect x="348" y="132" width="18" height="8" fill="#FFFFFF" stroke="#22252A" stroke-width="1.5"/>
            <path d="M 238 132 Q 292 140 344 138" fill="none" stroke="#285C43" stroke-width="2.5" stroke-dasharray="4 3"/>
            <circle cx="272" cy="92" r="9" fill="#22252A"/>
            <line x1="278" y1="100" x2="302" y2="126" stroke="#285C43" stroke-width="4"/>
            <line x1="302" y1="126" x2="346" y2="136" stroke="#285C43" stroke-width="3.5"/>
            <line x1="302" y1="126" x2="316" y2="112" stroke="#285C43" stroke-width="3.5"/>
            <line x1="316" y1="112" x2="330" y2="128" stroke="#285C43" stroke-width="3.5"/>
            <line x1="284" y1="106" x2="264" y2="88" stroke="#22252A" stroke-width="3"/>
            <line x1="284" y1="106" x2="300" y2="86" stroke="#22252A" stroke-width="3"/>
            <text x="300" y="160" text-anchor="middle" fill="#285C43" font-size="10" font-weight="bold">${L('text.runSlideOk')}</text>
          `;
          break;

        case 'pit-rotation-terms':
          return `
            <svg viewBox="0 0 400 178" class="w-full h-auto max-h-48 block mx-auto" role="img" aria-label="${L('aria.rotation')}">
              <rect x="8" y="8" width="184" height="164" rx="8" fill="#EDF4FC" stroke="#B6D0EE" stroke-width="1"/>
              <rect x="208" y="8" width="184" height="164" rx="8" fill="#EBF3EE" stroke="#B7D7C5" stroke-width="1"/>
              <rect x="16" y="14" width="118" height="18" rx="4" fill="#1E4E8C"/>
              <text x="75" y="27" text-anchor="middle" fill="#FFFFFF" font-size="9.5" font-weight="bold">${L('text.rotHead1')}</text>
              <rect x="216" y="14" width="118" height="18" rx="4" fill="#285C43"/>
              <text x="275" y="27" text-anchor="middle" fill="#FFFFFF" font-size="9.5" font-weight="bold">${L('text.rotHead2')}</text>

              <!-- 左枠：外旋・内旋 -->
              <circle cx="100" cy="88" r="24" fill="#FFFFFF" stroke="#1E4E8C" stroke-width="2"/>
              <text x="100" y="92" text-anchor="middle" fill="#22252A" font-size="9" font-weight="bold">${L('text.rotCenter')}</text>
              <path d="M 70 72 Q 55 88 70 104" fill="none" stroke="#1E4E8C" stroke-width="2.5"/>
              <polygon points="67,106 74,107 72,100" fill="#1E4E8C"/>
              <text x="42" y="86" text-anchor="middle" fill="#1E4E8C" font-size="9.5" font-weight="bold">${L('text.rotExternal')}</text>
              <text x="42" y="98" text-anchor="middle" fill="#525863" font-size="8">${L('text.rotExternalSub')}</text>

              <path d="M 130 72 Q 145 88 130 104" fill="none" stroke="#C93B3B" stroke-width="2.5"/>
              <polygon points="133,106 126,107 128,100" fill="#C93B3B"/>
              <text x="158" y="86" text-anchor="middle" fill="#C93B3B" font-size="9.5" font-weight="bold">${L('text.rotInternal')}</text>
              <text x="158" y="98" text-anchor="middle" fill="#525863" font-size="8">${L('text.rotInternalSub')}</text>
              <text x="100" y="142" text-anchor="middle" fill="#22252A" font-size="9" font-weight="bold">${L('text.rotFoot1')}</text>
              <text x="100" y="156" text-anchor="middle" fill="#1E4E8C" font-size="9" font-weight="bold">${L('text.rotFoot2')}</text>

              <!-- 右枠：回外・回内 -->
              <rect x="226" y="50" width="148" height="36" rx="6" fill="#FFFFFF" stroke="#285C43" stroke-width="1.5"/>
              <text x="300" y="66" text-anchor="middle" fill="#285C43" font-size="10" font-weight="bold">${L('text.rotSupHead')}</text>
              <text x="300" y="79" text-anchor="middle" fill="#525863" font-size="8.5">${L('text.rotSupSub')}</text>

              <rect x="226" y="94" width="148" height="36" rx="6" fill="#285C43"/>
              <text x="300" y="110" text-anchor="middle" fill="#FFFFFF" font-size="10" font-weight="bold">${L('text.rotProHead')}</text>
              <text x="300" y="123" text-anchor="middle" fill="#EBF3EE" font-size="8.5">${L('text.rotProSub')}</text>

              <text x="300" y="156" text-anchor="middle" fill="#285C43" font-size="9.5" font-weight="bold">${L('text.rotFoot3')}</text>
            </svg>
          `;
      }

      return `
        <svg viewBox="0 0 400 178" class="w-full h-auto max-h-48 block mx-auto" role="img" aria-label="${L('aria.compare')}">
          <defs>
            <marker id="arrow-ng" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" fill="#C93B3B" />
            </marker>
          </defs>
          ${headerLabels}
          ${inner}
        </svg>
      `;
    }

    /**
     * ダイヤモンド俯瞰SVGジェネレーター（守備位置・戦術・連携・コーチャー・挟殺用）
     */
    function generateDiamondDiagram(type) {
      // 共通の球場ベース（ホーム:200,158 / 一塁:272,102 / 二塁:200,52 / 三塁:128,102 / マウンド:200,104）
      const fieldBase = `
        <rect x="4" y="4" width="392" height="170" rx="10" fill="#EBF3EE" stroke="#B7D7C5" stroke-width="1"/>
        <!-- 外野芝生・内野ダート -->
        <path d="M 48 64 Q 200 -6 352 64 L 200 162 Z" fill="#D5E8DC"/>
        <polygon points="200,158 278,98 200,44 122,98" fill="#EFE7D6" stroke="#D7CBB3" stroke-width="1.5"/>
        <!-- ファウルライン -->
        <line x1="200" y1="158" x2="364" y2="32" stroke="#FFFFFF" stroke-width="1.5"/>
        <line x1="200" y1="158" x2="36" y2="32" stroke="#FFFFFF" stroke-width="1.5"/>
        <!-- マウンド・各ベース -->
        <circle cx="200" cy="104" r="7" fill="#D7CBB3" stroke="#FFFFFF" stroke-width="1"/>
        <polygon points="200,162 195,157 195,152 205,152 205,157" fill="#FFFFFF" stroke="#22252A" stroke-width="1"/>
        <rect x="268" y="98" width="9" height="9" fill="#FFFFFF" stroke="#22252A" stroke-width="1" transform="rotate(45 272.5 102.5)"/>
        <rect x="195.5" y="47.5" width="9" height="9" fill="#FFFFFF" stroke="#22252A" stroke-width="1" transform="rotate(45 200 52)"/>
        <rect x="123" y="98" width="9" height="9" fill="#FFFFFF" stroke="#22252A" stroke-width="1" transform="rotate(45 127.5 102.5)"/>
      `;

      const player = (x, y, label, color = '#285C43') => `
        <circle cx="${x}" cy="${y}" r="8" fill="${color}" stroke="#FFFFFF" stroke-width="1.5"/>
        <text x="${x}" y="${y + 3}" text-anchor="middle" fill="#FFFFFF" font-size="8" font-weight="bold">${label}</text>
      `;

      // 文字の帯。幅は文字数に合わせる（全角は約8.5px、半角は約5.5pxと見て
      // 左右に8pxずつ余白、最小108px）。図の外へはみ出すときは中心を内側へずらす
      const badge = (x, y, text, bg = '#22252A') => {
        let textWidth = 0;
        for (const ch of text) textWidth += ch.codePointAt(0) > 0xFF ? 8.5 : 5.5;
        const width = Math.max(108, Math.ceil(textWidth) + 16);
        const cx = Math.min(Math.max(x, width / 2 + 2), 398 - width / 2);
        return `
        <rect class="bd-badge" x="${cx - width / 2}" y="${y - 9}" width="${width}" height="17" rx="4" fill="${bg}"/>
        <text class="bd-badge-text" x="${cx}" y="${y + 3}" text-anchor="middle" fill="#FFFFFF" font-size="8.5" font-weight="bold">${text}</text>
      `;
      };

      // 送球（実線＋矢印）と、走る道（点線＋矢印）
      const arrow = (x1, y1, x2, y2, color, dashed) => {
        const angle = Math.atan2(y2 - y1, x2 - x1);
        const backX = x2 - Math.cos(angle) * 9;
        const backY = y2 - Math.sin(angle) * 9;
        const sideX = Math.cos(angle + Math.PI / 2) * 4;
        const sideY = Math.sin(angle + Math.PI / 2) * 4;
        return `
        <line x1="${x1}" y1="${y1}" x2="${backX.toFixed(1)}" y2="${backY.toFixed(1)}" stroke="${color}" stroke-width="2.5"${dashed ? ' stroke-dasharray="4 3"' : ''}/>
        <polygon points="${x2},${y2} ${(backX + sideX).toFixed(1)},${(backY + sideY).toFixed(1)} ${(backX - sideX).toFixed(1)},${(backY - sideY).toFixed(1)}" fill="${color}"/>
      `;
      };
      const throwLine = (x1, y1, x2, y2, color = '#285C43') => arrow(x1, y1, x2, y2, color, false);
      const runLine = (x1, y1, x2, y2, color = '#1E4E8C') => arrow(x1, y1, x2, y2, color, true);

      let overlay = '';

      switch (type) {
        case 'pos-base':
          overlay = `
            ${player(200, 104, L('P'))} ${player(200, 168, L('C'))}
            ${player(262, 82, L('1B'))} ${player(234, 58, L('2B'))} ${player(166, 58, L('SS'))} ${player(138, 82, L('3B'))}
            ${player(112, 34, L('LF'))} ${player(200, 22, L('CF'))} ${player(288, 34, L('RF'))}
            <line x1="216" y1="58" x2="252" y2="58" stroke="#1E4E8C" stroke-width="2"/>
            <polygon points="216,55 210,58 216,61" fill="#1E4E8C"/>
            <polygon points="252,55 258,58 252,61" fill="#1E4E8C"/>
            ${badge(200, 134, L('badge.posBase'), '#1E4E8C')}
          `;
          break;

        case 'pos-halfway':
          overlay = `
            ${player(118, 96, 'R3', '#B86B11')}
            ${player(200, 104, L('P'))} ${player(200, 168, L('C'))}
            ${player(254, 94, L('1B'), '#1E4E8C')} ${player(226, 74, L('2B'), '#1E4E8C')} ${player(174, 74, L('SS'), '#1E4E8C')} ${player(146, 94, L('3B'), '#1E4E8C')}
            <line x1="200" y1="104" x2="200" y2="150" stroke="#C93B3B" stroke-width="2" stroke-dasharray="3 2"/>
            ${badge(318, 146, L('badge.posHalfway1'), '#1E4E8C')}
            ${badge(318, 164, L('badge.posHalfway2'), '#285C43')}
          `;
          break;

        case 'pos-dp':
          overlay = `
            ${player(278, 94, 'R1', '#B86B11')}
            ${player(200, 104, L('P'))} ${player(262, 84, L('1B'))} ${player(138, 84, L('3B'))}
            ${player(224, 64, L('2B'), '#1E4E8C')} ${player(176, 64, L('SS'), '#1E4E8C')}
            <path d="M 224 64 L 204 54" stroke="#285C43" stroke-width="2" stroke-dasharray="2 2"/>
            <path d="M 176 64 L 196 54" stroke="#285C43" stroke-width="2" stroke-dasharray="2 2"/>
            <line x1="200" y1="52" x2="268" y2="98" stroke="#285C43" stroke-width="2"/>
            ${badge(200, 134, L('badge.posDp'), '#285C43')}
          `;
          break;

        case 'pos-outfield':
          overlay = `
            ${player(105, 26, L('LF'), '#1E4E8C')} ${player(200, 16, L('CF'), '#1E4E8C')} ${player(295, 26, L('RF'), '#1E4E8C')}
            ${player(124, 46, L('symbol.front'), '#C93B3B')} ${player(200, 38, L('symbol.front'), '#C93B3B')} ${player(276, 46, L('symbol.front'), '#C93B3B')}
            <line x1="200" y1="18" x2="200" y2="34" stroke="#C93B3B" stroke-width="2"/>
            ${badge(86, 150, L('badge.posOutfieldDeep'), '#1E4E8C')}
            ${badge(314, 150, L('badge.posOutfieldIn'), '#C93B3B')}
          `;
          break;

        case 'pos-catcher-forward':
          overlay = `
            ${player(116, 104, 'R3', '#B86B11')}
            <line x1="124" y1="110" x2="190" y2="154" stroke="#B86B11" stroke-width="2.5" stroke-dasharray="3 2"/>
            ${player(200, 146, L('C'), '#C93B3B')}
            ${player(252, 108, L('1B'))} ${player(148, 108, L('3B'))} ${player(200, 104, L('P'))}
            ${badge(304, 154, L('badge.posCatcherForward'), '#C93B3B')}
          `;
          break;

        case 'pos-nohold':
          overlay = `
            ${player(278, 94, 'R1', '#B86B11')}
            ${player(270, 96, L('symbol.hold'), '#858D99')}
            ${player(254, 72, L('1B'), '#1E4E8C')}
            <line x1="268" y1="92" x2="256" y2="78" stroke="#1E4E8C" stroke-width="2" stroke-dasharray="2 2"/>
            ${player(226, 62, L('2B'))} ${player(170, 62, L('SS'))} ${player(138, 82, L('3B'))}
            ${badge(200, 134, L('badge.posNohold'), '#1E4E8C')}
          `;
          break;

        case 'pos-backup-matrix':
          overlay = `
            ${player(168, 62, L('SS'))} ${player(270, 98, L('1B'))}
            <line x1="176" y1="66" x2="266" y2="98" stroke="#285C43" stroke-width="2.5"/>
            <line x1="274" y1="102" x2="322" y2="122" stroke="#C93B3B" stroke-width="2" stroke-dasharray="3 2"/>
            ${player(318, 118, L('RF'), '#C93B3B')}
            ${player(236, 126, L('P'), '#1E4E8C')}
            <path d="M 204 104 L 234 124" stroke="#1E4E8C" stroke-width="2"/>
            ${badge(200, 146, L('badge.posBackupMatrix'), '#C93B3B')}
          `;
          break;

        case 'tac-bunt':
          overlay = `
            ${player(278, 94, 'R1', '#B86B11')}
            ${player(252, 112, L('1B'), '#C93B3B')} ${player(148, 112, L('3B'), '#C93B3B')} ${player(200, 118, L('P'), '#C93B3B')}
            ${player(268, 96, L('2B'), '#1E4E8C')} ${player(202, 54, L('SS'), '#1E4E8C')}
            <path d="M 234 62 L 266 92" stroke="#1E4E8C" stroke-width="2" stroke-dasharray="2 2"/>
            <path d="M 168 62 L 198 54" stroke="#1E4E8C" stroke-width="2" stroke-dasharray="2 2"/>
            ${badge(200, 146, L('badge.tacBunt'), '#285C43')}
          `;
          break;

        case 'tac-1st3rd':
          overlay = `
            ${player(278, 94, 'R1', '#B86B11')} ${player(118, 96, 'R3', '#B86B11')}
            <line x1="272" y1="90" x2="210" y2="56" stroke="#B86B11" stroke-width="2" stroke-dasharray="3 2"/>
            ${player(200, 166, L('C'), '#C93B3B')} ${player(196, 74, L('SS'), '#1E4E8C')}
            <line x1="200" y1="158" x2="196" y2="82" stroke="#C93B3B" stroke-width="2.5"/>
            <line x1="192" y1="78" x2="134" y2="100" stroke="#1E4E8C" stroke-width="2" stroke-dasharray="3 2"/>
            ${badge(304, 154, L('badge.tac1st3rd'), '#C93B3B')}
          `;
          break;

        case 'tac-hitandrun':
          overlay = `
            ${player(278, 94, 'R1', '#B86B11')}
            <line x1="272" y1="90" x2="208" y2="55" stroke="#B86B11" stroke-width="2.5"/>
            ${player(204, 54, L('2B'), '#858D99')}
            <path d="M 236 62 L 208 54" stroke="#858D99" stroke-width="2" stroke-dasharray="2 2"/>
            <line x1="200" y1="152" x2="262" y2="62" stroke="#285C43" stroke-width="3"/>
            <polygon points="258,61 266,57 264,66" fill="#285C43"/>
            ${badge(292, 154, L('badge.tacHitandrun'), '#285C43')}
          `;
          break;

        case 'tac-pickoff-play':
          overlay = `
            ${player(286, 86, 'R1', '#B86B11')}
            ${player(200, 104, L('P'), '#1E4E8C')} ${player(270, 98, L('1B'), '#285C43')}
            <line x1="208" y1="103" x2="262" y2="99" stroke="#1E4E8C" stroke-width="2.5"/>
            <path d="M 282 90 L 274 98" stroke="#B86B11" stroke-width="2"/>
            ${badge(200, 146, L('badge.tacPickoffPlay'), '#1E4E8C')}
          `;
          break;

        case 'tac-3bcoach':
          overlay = `
            ${player(196, 52, L('symbol.runnerR'), '#B86B11')}
            <line x1="190" y1="56" x2="132" y2="98" stroke="#B86B11" stroke-width="2.5"/>
            ${player(138, 128, L('symbol.coach'), '#285C43')}
            <line x1="142" y1="122" x2="194" y2="58" stroke="#285C43" stroke-width="1.5" stroke-dasharray="3 2"/>
            <line x1="144" y1="122" x2="278" y2="34" stroke="#285C43" stroke-width="1.5" stroke-dasharray="3 2"/>
            ${player(282, 30, L('RF'), '#1E4E8C')}
            ${badge(284, 154, L('badge.tac3bcoach'), '#285C43')}
          `;
          break;

        case 'tac-relay':
          overlay = `
            ${player(292, 26, L('RF'), '#1E4E8C')}
            ${player(238, 86, L('1B'), '#285C43')}
            ${player(200, 166, L('C'), '#C93B3B')}
            <line x1="288" y1="32" x2="241" y2="80" stroke="#1E4E8C" stroke-width="2.5"/>
            <line x1="234" y1="92" x2="202" y2="154" stroke="#285C43" stroke-width="2.5"/>
            ${badge(102, 154, L('badge.tacRelay'), '#285C43')}
          `;
          break;

        case 'tac-1st3rd-rundown':
          overlay = `
            ${player(246, 76, 'R1', '#B86B11')}
            ${player(268, 96, L('1B'), '#858D99')} ${player(206, 54, L('2B'), '#1E4E8C')}
            <line x1="262" y1="92" x2="212" y2="58" stroke="#1E4E8C" stroke-width="2.5"/>
            ${player(124, 114, 'R3', '#C93B3B')}
            <line x1="130" y1="118" x2="192" y2="156" stroke="#C93B3B" stroke-width="3"/>
            <polygon points="189,158 197,159 194,152" fill="#C93B3B"/>
            ${badge(296, 154, L('badge.tac1st3rdRundown'), '#C93B3B')}
          `;
          break;

        case 'fld-infield-link':
          overlay = `
            ${player(168, 62, L('SS'), '#285C43')} ${player(204, 54, L('2B'), '#1E4E8C')} ${player(270, 98, L('1B'), '#1E4E8C')}
            ${player(316, 116, L('RF'), '#C93B3B')} ${player(236, 126, L('P'), '#1E4E8C')}
            <line x1="176" y1="66" x2="264" y2="96" stroke="#285C43" stroke-width="2.5"/>
            ${badge(200, 148, L('badge.fldInfieldLink'), '#285C43')}
          `;
          break;

        case 'run-1bcoach':
          overlay = `
            ${player(242, 124, L('symbol.batterRunner'), '#B86B11')}
            ${player(278, 126, L('symbol.coach'), '#285C43')}
            <path d="M 246 120 Q 286 102 268 96 L 214 58" fill="none" stroke="#285C43" stroke-width="2.5"/>
            ${badge(114, 154, L('badge.run1bcoach'), '#285C43')}
          `;
          break;

        case 'run-rundown':
          overlay = `
            ${player(238, 76, L('symbol.runner'), '#C93B3B')}
            ${player(268, 96, L('symbol.fielder'), '#1E4E8C')} ${player(204, 54, L('symbol.fielder'), '#1E4E8C')}
            <line x1="216" y1="62" x2="256" y2="88" stroke="#C93B3B" stroke-width="2.5"/>
            <polygon points="218,59 210,58 214,65" fill="#C93B3B"/>
            <polygon points="254,91 262,92 258,85" fill="#C93B3B"/>
            ${badge(200, 146, L('badge.runRundown'), '#C93B3B')}
          `;
          break;

        // ここから下の図は、図の言葉の決まりに従い、文字はすべて L(key) から取る
        case 'pos-third-pickoff':
          overlay = `
            ${player(112, 116, L('R3'), '#B86B11')}
            ${player(200, 104, L('P'))} ${player(174, 62, L('SS'))}
            ${runLine(144, 86, 134, 96)}
            ${player(150, 82, L('3B'), '#1E4E8C')}
            ${badge(200, 140, L('badge.posThirdPickoff'), '#1E4E8C')}
          `;
          break;

        case 'pos-left-backup':
          overlay = `
            ${throwLine(164, 66, 134, 96)}
            <line x1="128" y1="102" x2="90" y2="138" stroke="#C93B3B" stroke-width="2" stroke-dasharray="4 3"/>
            <path d="M 112 42 Q 82 88 86 128" fill="none" stroke="#1E4E8C" stroke-width="2.5" stroke-dasharray="4 3"/>
            <polygon points="86,138 81,129 91,129" fill="#1E4E8C"/>
            ${player(170, 62, L('SS'))} ${player(140, 94, L('3B'))}
            ${player(86, 146, L('LF'), '#1E4E8C')}
            ${badge(292, 154, L('badge.posLeftBackup'), '#1E4E8C')}
          `;
          break;

        case 'pos-first-cutoff':
          overlay = `
            ${throwLine(292, 40, 206, 152)}
            ${player(298, 32, L('RF'))}
            ${player(247, 98, L('1B'), '#1E4E8C')}
            ${player(268, 90, L('2B'), '#1E4E8C')}
            ${player(200, 166, L('C'), '#C93B3B')}
            ${badge(102, 154, L('badge.posFirstCutoff'), '#1E4E8C')}
          `;
          break;

        case 'pos-short-cover':
          overlay = `
            ${throwLine(114, 42, 126, 94)}
            ${runLine(158, 60, 132, 68)}
            ${player(112, 34, L('LF'))}
            ${player(121, 71, L('SS'), '#1E4E8C')}
            ${player(140, 96, L('3B'))}
            ${badge(292, 154, L('badge.posShortCover'), '#1E4E8C')}
          `;
          break;

        case 'pos-second-cover':
          overlay = `
            <circle cx="136" cy="86" r="4" fill="#FFFFFF" stroke="#22252A" stroke-width="1.5"/>
            ${runLine(158, 72, 144, 82, '#C93B3B')}
            ${runLine(234, 62, 212, 55)}
            ${player(166, 64, L('SS'), '#C93B3B')}
            ${player(242, 64, L('2B'), '#1E4E8C')}
            ${player(138, 108, L('3B'))}
            ${badge(200, 140, L('badge.posSecondCover'), '#1E4E8C')}
          `;
          break;

        case 'pos-right-backup':
          overlay = `
            ${throwLine(176, 66, 262, 98)}
            <line x1="272" y1="102" x2="312" y2="118" stroke="#C93B3B" stroke-width="2" stroke-dasharray="4 3"/>
            <path d="M 288 42 Q 322 76 320 112" fill="none" stroke="#1E4E8C" stroke-width="2.5" stroke-dasharray="4 3"/>
            <polygon points="319,122 314,113 324,113" fill="#1E4E8C"/>
            ${player(168, 62, L('SS'))} ${player(262, 92, L('1B'))}
            ${player(318, 130, L('RF'), '#1E4E8C')}
            ${badge(102, 154, L('badge.posRightBackup'), '#1E4E8C')}
          `;
          break;

        case 'pos-center-backup':
          overlay = `
            ${throwLine(200, 156, 200, 62)}
            <line x1="200" y1="52" x2="200" y2="30" stroke="#C93B3B" stroke-width="2" stroke-dasharray="4 3"/>
            ${runLine(236, 34, 211, 23)}
            ${player(200, 166, L('C'), '#C93B3B')}
            ${player(216, 56, L('2B'))}
            ${player(200, 20, L('CF'), '#1E4E8C')}
            ${badge(292, 154, L('badge.posCenterBackup'), '#1E4E8C')}
          `;
          break;

        case 'pos-pitcher-first-cover':
          overlay = `
            <circle cx="264" cy="60" r="4" fill="#FFFFFF" stroke="#22252A" stroke-width="1.5"/>
            ${runLine(252, 70, 260, 64, '#285C43')}
            <path d="M 206 110 Q 234 124 254 116 L 269 104 L 261 92" fill="none" stroke="#1E4E8C" stroke-width="2.5" stroke-dasharray="4 3"/>
            <polygon points="259,88 256,97 265,96" fill="#1E4E8C"/>
            ${player(200, 104, L('P'), '#1E4E8C')}
            ${player(246, 76, L('1B'))}
            ${badge(102, 154, L('badge.posPitcherFirstCover'), '#1E4E8C')}
          `;
          break;

        case 'pos-r2-infield':
          overlay = `
            <circle cx="152" cy="88" r="4" fill="#FFFFFF" stroke="#22252A" stroke-width="1.5"/>
            ${runLine(160, 72, 154, 82, '#285C43')}
            ${throwLine(174, 70, 246, 80)}
            ${player(186, 46, L('R2'), '#B86B11')}
            ${player(138, 82, L('3B'))} ${player(166, 64, L('SS'), '#285C43')}
            ${player(234, 64, L('2B'))} ${player(254, 82, L('1B'))}
            ${player(200, 104, L('P'))} ${player(200, 166, L('C'))}
            ${badge(292, 154, L('badge.posR2Infield'), '#1E4E8C')}
          `;
          break;

        case 'pos-outfield-fly-infield':
          overlay = `
            <circle cx="166" cy="20" r="4" fill="#FFFFFF" stroke="#22252A" stroke-width="1.5"/>
            ${throwLine(158, 38, 172, 84)}
            ${throwLine(180, 100, 197, 156)}
            ${runLine(126, 120, 158, 142, '#B86B11')}
            ${player(152, 30, L('CF'), '#1E4E8C')}
            ${player(118, 116, L('R3'), '#B86B11')}
            ${player(176, 92, L('3B'), '#1E4E8C')} ${player(138, 96, L('SS'), '#1E4E8C')}
            ${player(212, 56, L('2B'))} ${player(262, 92, L('1B'))}
            ${player(218, 166, L('P'))}
            ${player(200, 166, L('C'), '#C93B3B')}
            ${badge(292, 154, L('badge.posOutfieldFlyInfield'), '#1E4E8C')}
          `;
          break;

        case 'pos-r2-outfield-throw':
          overlay = `
            <circle cx="282" cy="52" r="4" fill="#FFFFFF" stroke="#22252A" stroke-width="1.5"/>
            ${throwLine(294, 42, 255, 90)}
            ${throwLine(240, 104, 206, 156)}
            ${runLine(142, 90, 184, 148, '#B86B11')}
            ${player(302, 34, L('RF'), '#1E4E8C')}
            ${player(150, 82, L('R2'), '#B86B11')}
            ${player(138, 102, L('3B'))} ${player(170, 62, L('SS'))}
            ${player(247, 98, L('1B'), '#1E4E8C')}
            ${player(200, 166, L('C'), '#C93B3B')}
            ${badge(102, 154, L('badge.posR2OutfieldThrow'), '#1E4E8C')}
          `;
          break;

        case 'tac-bases-loaded':
          overlay = `
            ${throwLine(180, 80, 196, 154)}
            ${player(278, 94, L('R1'), '#B86B11')}
            ${player(214, 44, L('R2'), '#B86B11')}
            ${player(118, 96, L('R3'), '#B86B11')}
            ${player(146, 94, L('3B'))} ${player(174, 74, L('SS'), '#1E4E8C')}
            ${player(226, 74, L('2B'))} ${player(254, 94, L('1B'))}
            ${player(200, 104, L('P'))} ${player(200, 166, L('C'), '#C93B3B')}
            ${badge(292, 154, L('badge.tacBasesLoaded'), '#1E4E8C')}
          `;
          break;

        case 'tac-bunt-r1-roles':
          overlay = `
            <circle cx="176" cy="132" r="4" fill="#FFFFFF" stroke="#22252A" stroke-width="1.5"/>
            ${runLine(152, 116, 168, 126, '#C93B3B')}
            ${runLine(196, 120, 184, 128, '#C93B3B')}
            ${runLine(248, 116, 232, 126, '#C93B3B')}
            ${player(286, 82, L('R1'), '#B86B11')}
            ${player(148, 112, L('3B'), '#C93B3B')}
            ${player(200, 116, L('P'), '#C93B3B')}
            ${player(252, 112, L('1B'), '#C93B3B')}
            ${player(210, 60, L('SS'), '#1E4E8C')}
            ${player(266, 94, L('2B'), '#1E4E8C')}
            ${player(200, 166, L('C'))}
            ${badge(102, 154, L('badge.tacBuntR1Roles'), '#1E4E8C')}
          `;
          break;

        case 'tac-1st3rd-throw':
          overlay = `
            ${throwLine(200, 156, 197, 84)}
            ${runLine(254, 72, 216, 56, '#B86B11')}
            ${runLine(126, 104, 152, 126, '#B86B11')}
            ${player(246, 76, L('R1'), '#B86B11')}
            ${player(118, 96, L('R3'), '#B86B11')}
            ${player(142, 92, L('3B'))}
            ${player(196, 74, L('SS'), '#1E4E8C')}
            ${player(218, 58, L('2B'))}
            ${player(200, 166, L('C'), '#C93B3B')}
            ${badge(292, 154, L('badge.tac1st3rdThrow'), '#1E4E8C')}
          `;
          break;

        case 'pos-third-cover':
          overlay = `
            ${throwLine(118, 40, 162, 108)}
            ${throwLine(170, 122, 197, 156)}
            ${runLine(126, 120, 158, 142, '#B86B11')}
            ${player(112, 34, L('LF'))}
            ${player(118, 116, L('R3'), '#B86B11')}
            ${player(166, 115, L('3B'), '#1E4E8C')} ${player(138, 96, L('SS'), '#1E4E8C')}
            ${player(212, 56, L('2B'))} ${player(262, 92, L('1B'))}
            ${player(218, 166, L('P'))}
            ${player(200, 166, L('C'), '#C93B3B')}
            ${badge(292, 154, L('badge.posThirdCover'), '#1E4E8C')}
          `;
          break;

        case 'pos-catcher-backup':
          overlay = `
            ${throwLine(176, 66, 262, 98)}
            <line x1="272" y1="102" x2="314" y2="115" stroke="#C93B3B" stroke-width="2" stroke-dasharray="4 3"/>
            <path d="M 288 42 Q 322 70 322 104" fill="none" stroke="#1E4E8C" stroke-width="2.5" stroke-dasharray="4 3"/>
            <polygon points="321,114 316,105 326,105" fill="#1E4E8C"/>
            <path d="M 208 160 Q 258 162 292 148" fill="none" stroke="#1E4E8C" stroke-width="2.5" stroke-dasharray="4 3"/>
            <polygon points="300,146 291,143 294,152" fill="#1E4E8C"/>
            ${player(168, 62, L('SS'))} ${player(262, 92, L('1B'))}
            ${player(200, 104, L('P'))}
            ${player(322, 124, L('RF'), '#1E4E8C')}
            ${player(308, 144, L('C'), '#1E4E8C')}
            ${badge(102, 154, L('badge.posCatcherBackup'), '#1E4E8C')}
          `;
          break;

        case 'run-lead-2b3b':
          overlay = `
            <line x1="200" y1="52" x2="171" y2="62" stroke="#B86B11" stroke-width="2" stroke-dasharray="4 3"/>
            <line x1="128" y1="102" x2="138" y2="126" stroke="#B86B11" stroke-width="2" stroke-dasharray="4 3"/>
            ${player(171, 62, L('R2'), '#B86B11')}
            ${player(138, 126, L('R3'), '#B86B11')}
            ${player(200, 104, L('P'))}
            ${player(122, 88, L('3B'))} ${player(174, 80, L('SS'))}
            ${player(228, 62, L('2B'))} ${player(262, 92, L('1B'))}
            ${player(200, 166, L('C'), '#C93B3B')}
            ${badge(292, 154, L('badge.runLead2b3b'), '#1E4E8C')}
          `;
          break;

      }

      return `
        <svg viewBox="0 0 400 178" class="w-full h-auto max-h-48 block mx-auto" role="img" aria-label="${L('aria.diamond')}">
          ${fieldBase}
          ${overlay}
        </svg>
      `;
    }

// 描ける図の種類（diagramType の書きまちがいをテストで見つけるため）
window.BD_DIAGRAM_TYPES = [
  'bat-open', 'bat-lunge', 'bat-arms', 'bat-top',
  'bat-plane', 'bat-weightshift', 'bat-spray', 'pit-elbow',
  'pit-open', 'pit-weight', 'pit-armwhip', 'pit-hipfirst',
  'pit-quick', 'pit-balk', 'fld-catcher-block', 'fld-hiphinge',
  'fld-glove', 'fld-footwork', 'fld-backhand', 'fld-hop',
  'fld-cutoff', 'run-firststep', 'run-turn', 'run-pickoff',
  'run-read', 'run-coach', 'tac-count', 'fld-wholebody',
  'bat-barrel', 'pit-shortarm', 'pit-sweeper', 'fld-framing',
  'tac-tunneling', 'pit-rotation-terms', 'pos-base', 'pos-halfway',
  'pos-dp', 'pos-outfield', 'pos-catcher-forward', 'pos-nohold',
  'pos-backup-matrix', 'tac-bunt', 'tac-1st3rd', 'tac-hitandrun',
  'tac-pickoff-play', 'tac-3bcoach', 'tac-relay', 'tac-1st3rd-rundown',
  'fld-infield-link', 'run-1bcoach', 'run-rundown',
  'pos-third-pickoff', 'pos-left-backup', 'pos-first-cutoff', 'pos-short-cover',
  'pos-second-cover', 'pos-right-backup', 'pos-center-backup', 'pos-pitcher-first-cover',
  'pos-r2-infield', 'pos-outfield-fly-infield', 'pos-r2-outfield-throw',
  'tac-bases-loaded', 'tac-bunt-r1-roles', 'tac-1st3rd-throw',
  'pit-sidearm-tilt', 'pit-plate-step',
  'pit-curve-path', 'pit-slider-path', 'pit-changeup-path',
  'pit-fork-path', 'pit-shuuto-path', 'pit-cutter-path',
  'pit-fastball-path', 'pit-sinker-path',
  'pit-overhand-tilt', 'pit-underhand-tilt',
  'pos-third-cover', 'pos-catcher-backup', 'fld-outfield-fly',
  'bat-bunt-direction', 'run-lead-2b3b', 'run-slide', 'bat-ware'
];

// 図の言葉の決まりに従う図の一覧（文字はすべて対応表 DIAGRAM_LABELS から取る）
window.BD_DIAGRAM_LABELED_TYPES = [
  'bat-open', 'bat-lunge', 'bat-arms', 'bat-top',
  'bat-plane', 'bat-weightshift', 'bat-spray', 'bat-barrel',
  'pit-elbow', 'pit-open', 'pit-armwhip', 'pit-weight', 'pit-hipfirst',
  'fld-hiphinge', 'fld-glove', 'fld-footwork', 'fld-cutoff',
  'fld-backhand', 'fld-hop', 'fld-infield-link',
  'run-firststep', 'run-turn', 'run-pickoff', 'run-read',
  'tac-relay',
  'pos-third-pickoff', 'pos-left-backup', 'pos-first-cutoff', 'pos-short-cover',
  'pos-second-cover', 'pos-right-backup', 'pos-center-backup', 'pos-pitcher-first-cover',
  'pos-r2-infield', 'pos-outfield-fly-infield', 'pos-r2-outfield-throw',
  'tac-bases-loaded', 'tac-bunt-r1-roles', 'tac-1st3rd-throw',
  'pit-sidearm-tilt', 'pit-plate-step',
  'pit-curve-path', 'pit-slider-path', 'pit-changeup-path',
  'pit-fork-path', 'pit-shuuto-path', 'pit-cutter-path',
  'pit-fastball-path', 'pit-sinker-path',
  'pit-overhand-tilt', 'pit-underhand-tilt',
  'pos-third-cover', 'pos-catcher-backup', 'fld-outfield-fly',
  'bat-bunt-direction', 'run-lead-2b3b', 'run-slide', 'pos-backup-matrix',
  'pos-halfway', 'pos-outfield', 'tac-bunt', 'tac-1st3rd-rundown',
  'pos-base', 'pos-dp', 'pos-catcher-forward', 'pos-nohold', 'tac-1st3rd', 'run-rundown',
  'run-coach', 'tac-hitandrun', 'tac-pickoff-play', 'tac-3bcoach', 'run-1bcoach',
  'pit-quick', 'pit-balk', 'fld-catcher-block', 'fld-wholebody',
  'pit-shortarm', 'fld-framing', 'pit-rotation-terms',
  'tac-count', 'pit-sweeper', 'tac-tunneling', 'bat-ware'
];
