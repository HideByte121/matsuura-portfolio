// 公開用のメールアドレス。空欄ではリンクを表示しません。
const portfolio = { email: 'matsuura.hideyuki1111001@gmail.com' };

const featuredWorkIds = ['primary', 'sample-02'];

// 4月始まりの年度。新しい学期から、各学期内は表示順に並べる。
const workTerms = [
  { label: '2026年度 前期', ids: ['sample-02', 'sample-03'] },
  { label: '2025年度 後期', ids: ['primary'] },
  { label: '2025年度 前期', ids: ['falling-puzzle', 'sample-01'] }
];

// 公開済みURLとの互換性のため、id は変更しません。
// youtubeId はYouTube動画のID、videoSrc はMP4のパスです。
const works = [
  {
    id: 'sample-01',
    title: '5GameBowling',
    summary: 'C++とDirectXで初めて制作した3Dボウリングゲーム。ピンの当たり判定や、衝突後の倒れ方・ばらけ方に取り組みました。',
    tools: 'C++ / DirectX',
    youtubeId: 'zbY_-nGU9DM',
    thumbnail: '',
    images: [],
    description: 'DirectXを使い、初めて3Dゲーム制作に取り組んだ個人作品です。ボウリングを題材に、3Dモデルの制御や当たり判定など、3Dゲームの基本的な仕組みを実装しました。',
    period: '約1か月',
    teamSize: '1人（個人制作）',
    role: '制作全般',
    highlights: '特に力を入れたのは、ピンの制御です。衝突後にピンがどのように倒れ、周囲へばらけるかを意識して挙動を調整しました。初めての3D制作で当たり判定やモデルの制御に苦労しながらも、動作を確かめながら実装を進めました。',
    technicalNotes: [
      {
        "title": "細長いピンを3つの球で近似する",
        "problem": "ピンは縦に長いため、中心に球を1つ置くだけでは、見た目に合う当たり判定を作りにくいと考えました。",
        "approach": "ピンの中心・上・下に3つの球を配置し、どれか1つがボールに触れたら衝突と判定する形にしました。上下の間隔にはピンの高さの1/4を使い、モデルの大きさを判定位置に反映しています。",
        "point": "複雑なモデル形状をそのまま判定する代わりに、球同士の判定を組み合わせています。球の中心間距離は二乗のまま比較し、接触の有無を求める段階では平方根の計算を使わない実装です。",
        "snippets": [
          {
            "source": "collisionSystem.cpp / 175–198行（抜粋）",
            "code": "constexpr int SPHERE_CENTERS_COUNT = 3;\n\nfloat offset = pin.GetHeight() * 0.25f;\nVector3 pinPos = pin.GetPosition();\n\nVector3 sphereCenters[SPHERE_CENTERS_COUNT] = {\n    pinPos,\n    Vector3(pinPos.x, pinPos.y + offset, pinPos.z),\n    Vector3(pinPos.x, pinPos.y - offset, pinPos.z)\n};\n\nfor (int i = 0; i < SPHERE_CENTERS_COUNT; i++)\n{\n    if (CheckCircleCollider3D(\n        ball.GetPosition(),\n        ball.GetScaledRadius(),\n        sphereCenters[i],\n        pin.GetRadius()))\n    {\n        return true;\n    }\n}\n\nreturn false;"
          },
          {
            "source": "collision.cpp / 35–48行（抜粋）",
            "code": "Vector3 Length;\nLength.x = PosA.x - PosB.x;\nLength.y = PosA.y - PosB.y;\nLength.z = PosA.z - PosB.z;\n\nfloat dist2 = (Length.x * Length.x) + (Length.y * Length.y) + (Length.z * Length.z);\nfloat R = (RadiusA + RadiusB) * (RadiusA + RadiusB);\n\nif (dist2 < R)\n{\n    return true;\n}\n\nreturn false;"
          }
        ]
      },
      {
        "title": "衝突位置から、ピンが倒れる向きを決める",
        "problem": "ピンが常に同じ方向へ倒れると、ボールを当てた位置と見た目の反応がつながりにくくなります。",
        "approach": "ボールからピンへ向かう方向をXZ平面で求め、正規化して倒れる方向として保存しました。描画時にはその方向に直交する回転軸を作り、倒れる角度を適用しています。",
        "point": "倒れる向きと移動速度を別々に扱っています。向きは衝突位置から、移動速度はボールの速度から決めることで、当たった位置と勢いをそれぞれ表現に使っています。これは簡易的な挙動制御で、厳密な剛体シミュレーションではありません。",
        "snippets": [
          {
            "source": "pin.cpp / 148–173行（抜粋）",
            "code": "Vector3 ballPos = ball.GetPosition();\n\nVector3 dir\n{\n\tm_Position.x - ballPos.x,\n\t0.0f,\n\tm_Position.z - ballPos.z\n};\n\nfloat len = sqrtf(dir.x * dir.x + dir.z * dir.z);\nif (len > 0.0001f)\n{\n\tdir.x /= len;\n\tdir.z /= len;\n}\n\nm_FallDir = dir;\n\nVector3 ballV = ball.GetVelocity();\nfloat power = 2.0f;\n\nm_Velocity.x += ballV.x * power;\nm_Velocity.z += ballV.z * power;\n\nm_IsFalling = true;\nm_FallAngle = 0.0f;"
          },
          {
            "source": "pin.cpp / 94–101行（抜粋）",
            "code": "Vector3 axis = { -m_FallDir.z, 0.0f, m_FallDir.x };\nfloat len = sqrtf(axis.x * axis.x + axis.z * axis.z);\nif (len > 0.0001f) {\n\taxis.x /= len;\n\taxis.z /= len;\n\tXMVECTOR axisVec = XMVectorSet(axis.x, axis.y, axis.z, 0.0f);\n\tmatrix.World *= XMMatrixRotationAxis(axisVec, m_FallAngle);\n}"
          }
        ]
      },
      {
        "title": "倒れる角度に合わせて、床からの高さを調整する",
        "problem": "立っているピンと横になったピンでは、床から中心までの高さが異なります。高さを固定すると、倒れたときに浮いたり床へめり込んだりする見た目につながります。",
        "approach": "床との接触時に、立っている状態では高さの半分、倒れきった状態では半径を中心の高さとして使いました。倒れている途中は、0〜90度の角度を割合に変換し、2つの高さの間を線形補間しています。",
        "point": "回転だけでなく位置も変えることで、倒れていく途中の接地の見た目を調整しています。形状に厳密に沿った接触計算ではなく、少ない計算で姿勢に合わせた高さを得る近似です。",
        "snippets": [
          {
            "source": "collisionSystem.cpp / 138–157行（抜粋・コメント省略）",
            "code": "if (!pin.IsFalling() || pin.GetFallAngle() <= 0.01f)\n{\n    yOffset = pin.GetHeight() * 0.5f;\n}\n\n\nelse if (pin.GetFallAngle() >= XM_PIDIV2 - 0.01f)\n{\n    yOffset = pinRadius;\n}\n\nelse\n{\n    float t = pin.GetFallAngle() / XM_PIDIV2;\n    float standY = pin.GetHeight() * 0.5f;\n    float lieY = pinRadius;\n    yOffset = standY * (1.0f - t) + lieY * t;\n}\n\npinPos.y = modelTopSurface + yOffset;"
          }
        ]
      },
      {
        "title": "ピン同士で倒れる動きを連鎖させる",
        "problem": "ボールが直接当たったピンだけが倒れるのでは、ボウリングらしいばらけ方を表現できません。",
        "approach": "倒れているピンと立っているピンが接触したら、立っている側に衝突処理を渡すようにしました。衝突相手から離れる方向と、そのピンの水平速度を使って次のピンの動きを決めています。",
        "point": "受け渡す速さには「相手の速さ×0.8」と「最低値2.0」の大きい方を使います。低速でも一定の動きを与える調整で、物理的な正確さだけでなく、ピンが連鎖して倒れる見た目を意識した実装です。",
        "snippets": [
          {
            "source": "collisionSystem.cpp / 259–268行（抜粋）",
            "code": "if (pinA.IsFalling() && !pinB.IsFalling())\n{\n    pinB.OnHitByPin(pinA);\n    velB = pinB.GetVelocity();\n}\nelse if (!pinA.IsFalling() && pinB.IsFalling())\n{\n    pinA.OnHitByPin(pinB);\n    velA = pinA.GetVelocity();\n}"
          },
          {
            "source": "pin.cpp / 196–205行（抜粋）",
            "code": "Vector3 pinV = pin.GetVelocity();\nfloat speed = sqrtf(pinV.x * pinV.x + pinV.z * pinV.z);\nfloat power = std::max(speed * 0.8f, 2.0f);\n\nm_FallDir = dir;\nm_Velocity.x += dir.x * power;\nm_Velocity.z += dir.z * power;\n\nm_IsFalling = true;\nm_FallAngle = 0.0f;"
          }
        ]
      }
    ],
    links: []
  },
  {
    id: 'sample-02',
    title: 'RE：TRACE',
    summary: '行動を記録・再生し、過去の自分と協力して進む2Dパズルアクション。',
    tools: 'C# / Unity / HLSL',
    youtubeId: 'YBtmxOndqW8',
    thumbnail: '',
    images: [],
    description: '自分の移動やギミック操作を記録し、その動きを再現する「リプレイ」と協力してゴールを目指す2Dパズルアクションゲームです。複数のリプレイを組み合わせ、ボタン、動く床、シャッターなどを活用してステージを攻略します。Unityを使い、7人のチームで制作しました。',
    period: '約2か月',
    teamSize: '7人（チーム制作）',
    role: '床のディゾルブシェーダー、ボタンなどのギミック',
    highlights: 'チームのメンバーがコードを変更せずに調整できるよう、ギミックの設定をUnityのインスペクターから操作できる形にしました。\n\n同じボタンでも異なる挙動に対応できるよう、C#の継承を活用して共通処理と個別の処理を整理しました。UnityとC#の使い方を学びながら実装し、制作の終盤にはシェーダー制作にも取り組みました。',
    technicalNotes: [
      {
        "title": "床の出現・消滅を、シェーダーと当たり判定で連動させる",
        "problem": "床の表示を瞬時に切り替えるだけでなく、変化の途中も見せたいと考えました。その際、まだ見えない床に乗れてしまわないよう、当たり判定の切り替えも必要です。",
        "approach": "ノイズと方向の値を組み合わせ、しきい値に応じて描画を切り抜くディゾルブシェーダーを用意しました。境界には発光色を加え、C#から消滅量を時間で変化させています。演出中は当たり判定を無効にし、出現完了後に有効にします。",
        "point": "MaterialPropertyBlockを使い、共有マテリアル自体を変更せずに床ごとの消滅量を渡しています。消滅完了後には点線ガイドを表示し、床が存在する場所を残す構成です。描画の演出とゲーム上の状態を、完了コールバックでつないでいます。",
        "snippets": [
          {
            "source": "Shader/DisappearFloorDissolve.shader / 166–187行（抜粋）",
            "language": "hlsl",
            "code": "float dissolvePattern = lerp(\n    noiseValue,\n    directionValue,\n    saturate(_DirectionInfluence));\nfloat dissolveAmount = saturate(_DissolveAmount);\n\nclip(dissolvePattern - dissolveAmount - 0.0001);\n\nfloat edgeMask = 1.0 - smoothstep(\n    dissolveAmount,\n    dissolveAmount + _EdgeWidth,\n    dissolvePattern);\nfloat activeEffect = step(0.0001, dissolveAmount)\n    * step(dissolveAmount, 0.9999);\nedgeMask *= activeEffect;\n\nspriteColor.rgb = lerp(\n    spriteColor.rgb,\n    _EdgeColor.rgb * _EdgeStrength,\n    saturate(edgeMask * _EdgeColor.a));\nspriteColor.rgb *= spriteColor.a;\nreturn spriteColor;"
          },
          {
            "source": "Scripts/DisappearFloorVisualEffect.cs / 174–179行（抜粋）",
            "language": "csharp",
            "code": "private void ApplyDissolveAmount(float amount)\n{\n    targetRenderer.GetPropertyBlock(propertyBlock);\n    propertyBlock.SetFloat(DissolveAmountId, amount);\n    targetRenderer.SetPropertyBlock(propertyBlock);\n}"
          },
          {
            "source": "Scripts/modify/DisappearFloor.cs / 79–101行（抜粋）",
            "language": "csharp",
            "code": "// 演出中は見えない床へ乗ったり、点線が重なったりしないようにします。\nif (targetCollider != null)\n    targetCollider.enabled = false;\n\nif (hiddenGuideSprite != null)\n    hiddenGuideSprite.enabled = false;\n\nif (visible)\n{\n    visualEffect.PlayAppear(() =>\n    {\n        if (targetCollider != null)\n            targetCollider.enabled = true;\n    });\n}\nelse\n{\n    visualEffect.PlayDisappear(() =>\n    {\n        if (hiddenGuideSprite != null)\n            hiddenGuideSprite.enabled = true;\n    });\n}"
          }
        ]
      },
      {
        "title": "チームで設定しやすい、共通のボタン設計",
        "problem": "チームでステージを組む際、ボタンの接続先や判定対象を変えるたびにコードを修正する手間を減らしたいと考えました。",
        "approach": "判定対象のタグや接続先をSerializeFieldで公開し、インスペクターから設定できるようにしました。押し続ける・切り替える・一定時間だけ動かすボタンはButtonBaseを継承し、対象の検出やボタンの移動処理を共通化しています。",
        "point": "接続先はButtonTargetBaseという共通の型で扱います。ボタン側は押下・解除の信号を送り、床やシャッター側がそれぞれの動作を決める構成にして、組み合わせを設定で変えられるようにしました。",
        "snippets": [
          {
            "source": "Scripts/modify/ButtonBase.cs / 3–21行（抜粋）",
            "language": "csharp",
            "code": "public class ButtonBase : MonoBehaviour\n{\n    [Header(\"共通設定\")]\n    [Header(\"ボタンを押せるオブジェクトのタグ\")]\n    [SerializeField] protected string[] targetTags = { \"Player\" };\n\n    [Header(\"信号を送る対象オブジェクト\")]\n    [SerializeField] protected ButtonTargetBase[] targetObjects;\n\n    // 音を再生するマネージャー\n    protected AudioManager audioManager;\n\n    [Header(\"ボタン設定\")]\n    [Tooltip(\"ボタンが沈む量\")]\n    [SerializeField] protected float pressedOffsetY = -0.16f;\n    [Tooltip(\"ボタンが沈む量 (壁設置用)\")]\n    [SerializeField] protected float pressedOffsetX = 0.0f;\n    [Tooltip(\"ボタンの移動速度\")]\n    [SerializeField] protected float moveSpeed = 8f;"
          },
          {
            "source": "Scripts/modify/PushingButtonFunction.cs / 36–41行（抜粋）",
            "language": "csharp",
            "code": "if (targetObjects == null) return;\nforeach (ButtonTargetBase obj in targetObjects)\n{\n    if (obj != null)\n        obj.OnButtonPressed(); // カウンターを加算\n}"
          },
          {
            "source": "Scripts/modify/ButtonTargetBase.cs / 15–34行（抜粋）",
            "language": "csharp",
            "code": "public virtual void OnButtonPressed()\n{\n    signalFeedback?.PlayOnEffect();\n    currentPressCount++;\n    CheckState();\n}\n\npublic virtual void OnButtonReleased()\n{\n    signalFeedback?.PlayOffEffect();\n    currentPressCount = Mathf.Max(0, currentPressCount - 1);\n    CheckState();\n}\n\npublic virtual void OnTimerFinished()\n{\n    OnButtonReleased();\n}\n\nprotected abstract void CheckState();"
          }
        ]
      },
      {
        "title": "ボタンの見た目と、押されているかの判定を分ける",
        "problem": "ボタンが押し込まれる動きに判定範囲まで追従すると、接触状態が変わる原因になります。また、Transformで直接移動する対象を検出する方法も必要でした。",
        "approach": "毎フレーム、初期位置を基準としたボックス内を調べ、対象タグのオブジェクトがいるかを判定しています。押下状態が前のフレームから変化したときだけ、接続先へ押下・解除を通知します。",
        "point": "見た目の移動と判定位置を分離し、押されている間に同じ通知を繰り返さないようにしました。検出結果は8件分の配列を再利用しています。大量の対象が重なる場合まで保証する仕組みではなく、想定する配置に合わせた実装です。",
        "snippets": [
          {
            "source": "Scripts/modify/ButtonBase.cs / 34–35行（抜粋）",
            "language": "csharp",
            "code": "// 判定用バッファ（GC削減）\nprotected readonly Collider2D[] detectionHits = new Collider2D[8];"
          },
          {
            "source": "Scripts/modify/ButtonBase.cs / 46–73行（抜粋）",
            "language": "csharp",
            "code": "protected bool CheckForTag()\n{\n    // 判定ボックスはボタンの現在位置ではなく、初期位置を基準にする\n    // ボタンが押し込まれて移動しても、判定範囲が一緒にズレないようにする\n    Vector2 center = new Vector2(\n        initialPosition.x + detectionOffset.x,\n        initialPosition.y + detectionOffset.y\n    );\n\n    int hitCount = Physics2D.OverlapBoxNonAlloc(\n        center,\n        detectionSize,\n        0f,\n        detectionHits,\n        detectionLayer\n    );\n\n    for (int i = 0; i < hitCount; i++)\n    {\n        Collider2D hit = detectionHits[i];\n        if (hit == null) continue;\n\n        if (HasTargetTag(hit))\n            return true;\n    }\n\n    return false;\n}"
          },
          {
            "source": "Scripts/modify/PushingButtonFunction.cs / 13–23行（抜粋）",
            "language": "csharp",
            "code": "bool detected = CheckForTag();\n\n// 押下状態が変化したときのみイベントを発火\nif (detected != isPressed)\n{\n    isPressed = detected;\n    if (isPressed)\n        OnButtonPressed();\n    else\n        OnButtonReleased();\n}"
          }
        ]
      },
      {
        "title": "複数のボタンから、シャッターの開き具合を決める",
        "problem": "録画した過去の自分と協力するパズルで、複数のボタンの状態を1つのギミックに反映できる構成を考えました。",
        "approach": "受け取った押下信号の数と、インスペクターで指定した必要数を管理しています。シャッターではその割合を0〜1に収め、閉じた位置と開いた位置の間を補間して目標位置を求めます。",
        "point": "例えば必要数が2なら、1つの信号で半分、2つで全開となる目標位置を計算できます。信号を受けたときは目標を更新し、実際の移動はFixedUpdateで行うよう役割を分けています。",
        "snippets": [
          {
            "source": "Scripts/modify/ButtonTargetBase.cs / 8–27行（抜粋）",
            "language": "csharp",
            "code": "[Header(\"必要ボタン数\")]\n[SerializeField] protected int requiredPressCount = 1;\n\nprotected int currentPressCount;\n\npublic bool IsActivated => currentPressCount >= requiredPressCount;\n\npublic virtual void OnButtonPressed()\n{\n    signalFeedback?.PlayOnEffect();\n    currentPressCount++;\n    CheckState();\n}\n\npublic virtual void OnButtonReleased()\n{\n    signalFeedback?.PlayOffEffect();\n    currentPressCount = Mathf.Max(0, currentPressCount - 1);\n    CheckState();\n}"
          },
          {
            "source": "Scripts/modify/ShutterFunction.cs / 54–75行（抜粋）",
            "language": "csharp",
            "code": "private void FixedUpdate()\n{\n    if (!isInitialized) return;\n\n    // ボタン信号が変化していなくても、現在の割合から目標位置を維持する\n    UpdateTargetPosition();\n    MoveToTarget();\n}\n\nprotected override void CheckState()\n{\n    // ボタンイベントでは目標位置だけを更新し、Rigidbodyの移動はFixedUpdateで行う\n    if (!isInitialized) return;\n    UpdateTargetPosition();\n}\n\nprivate void UpdateTargetPosition()\n{\n    int safeRequiredPressCount = Mathf.Max(1, requiredPressCount);\n    float openRate = Mathf.Clamp01((float)currentPressCount / safeRequiredPressCount);\n    targetPosition = Vector2.Lerp(deactivatedPosition, activatedPosition, openRate);\n}"
          }
        ]
      }
    ],
    links: []
  },
  {
    id: 'sample-03',
    title: '暖弾Done',
    summary: '精霊を暖めて焚き火を維持するサバイバルアクション。初めてのUnreal Engine作品として、Blueprintを中心に個人制作しました。',
    tools: 'Unreal Engine / Blueprint',
    youtubeId: '9ngD_UeFAzw',
    thumbnail: '',
    images: [],
    description: '暖気弾で精霊を暖め、焚き火の燃料に変えながら夜を乗り切る、温度管理サバイバルアクションです。学校で学んだUnreal Engineを使って初めて制作したゲームで、第26回UE5ぷちコンへの応募作品です。',
    period: '約2週間',
    teamSize: '1人（個人制作）',
    role: '制作全般',
    highlights: 'Blueprintで処理の流れを一つずつ追いながら、ゲームのアルゴリズムを組み立てました。コードとは異なる視覚的な実装を経験し、Unreal Engineでの制作方法を学びました。\n\nマテリアルによる表現やNiagaraのエフェクトなど、Unreal Engineならではの機能も活用して制作しました。',
    links: []
  },
  {
    id: 'primary',
    title: 'PRIMARY',
    summary: '赤・緑・青のフォームを切り替えて戦う3Dアクション。',
    tools: 'C++ / DirectX 11 / Autodesk FBX SDK',
    videoSrc: 'assets/primary/primary-pv.mp4',
    videoLabel: 'チームPV',
    videoCaption: 'PV内のタイトルは「RIXIS」です。',
    thumbnail: 'assets/primary/primary-cover.jpg',
    description: '色を奪われた世界を舞台に、赤・緑・青のフォームを切り替えて戦う3Dアクションゲームです。',
    teamSize: '10人（チーム制作）',
    role: 'FBXモデルの読み込み・アニメーション再生、ボスの行動・攻撃制御',
    highlights: 'FBX SDKでモデルを動かすテストを行い、本制作では毎フレーム繰り返していたボーンの検索を読み込み時に済ませました。\n\nボスの待機中はアニメーションをループ再生し、所定の位置まで降りて攻撃に移るときに再生を止めます。ボスの行動に合わせて、再生と停止のタイミングを制御しました。',
    technicalNotes: [
      {
        title: 'ボーンの動きに合わせてモデルの頂点を動かす',
        problem: '関節の周りでは、複数のボーンが一つの頂点に影響します。どのボーンの動きをどれだけ反映するかを、頂点ごとに描画側へ渡す必要がありました。',
        approach: 'FBX SDKでモデルを三角形に分割し、シーンの階層をたどってメッシュを集めました。各メッシュのスキン情報から、ボーンごとに影響を受ける制御点とその重みを読み取り、制御点ごとの一覧に組み直しました。',
        point: '一つの頂点に持たせるボーンは、影響が大きい順に最大4本です。選んだ重みの合計が1になるように調整し、ボーン番号と一緒にDirectX 11の頂点バッファに格納しました。',
        snippets: [
          {
            source: '重みの大きい順に4本まで保持（Model.cpp 252–269行）',
            code: "for (int slot = 0; slot < 4; ++slot)\n{\n    if (weight > skinWeights[ctrlIdx].boneWeights[slot])\n    {\n        // 既存ウェイトを右へシフト（より小さいウェイトを右へずらす）\n        for (int shift = 3; shift > slot; --shift)\n        {\n            skinWeights[ctrlIdx].boneWeights[shift] =\n                skinWeights[ctrlIdx].boneWeights[shift - 1];\n            skinWeights[ctrlIdx].boneIndices[shift] =\n                skinWeights[ctrlIdx].boneIndices[shift - 1];\n        }\n        // 新しいウェイトを挿入\n        skinWeights[ctrlIdx].boneWeights[slot] = weight;\n        skinWeights[ctrlIdx].boneIndices[slot] = boneIndex;\n        break;\n    }\n}"
          },
          {
            source: '制御点ごとに重みを正規化（Model.cpp 277–297行）',
            code: "for (int i = 0; i < controlPointCount; ++i)\n{\n    // 4つのウェイト値を合算\n    float total = skinWeights[i].boneWeights[0] +\n        skinWeights[i].boneWeights[1] +\n        skinWeights[i].boneWeights[2] +\n        skinWeights[i].boneWeights[3];\n\n    if (total > 0.0001f)\n    {\n        // 各ウェイトをtotalで割って正規化（合計が1.0になる）\n        for (int b = 0; b < 4; ++b)\n            skinWeights[i].boneWeights[b] /= total;\n    }\n    else\n    {\n        // スキンウェイトがない場合、デフォルトでボーン0に全ウェイトを割り当て\n        // 注: この場合、モデルはボーン0の影響のみを受けます\n        skinWeights[i].boneWeights[0] = 1.0f;\n    }\n}"
          }
        ]
      },
      {
        title: 'ボーンの名前検索を毎フレームの処理から外す',
        codeLabel: 'テスト版と改善後のコードを比較する',
        problem: 'テスト版では、姿勢を更新するたびに各ボーンの名前を使って、FBXのシーンから対応するノードを探していました。再生中は同じノードを何度も検索することになります。',
        approach: '本制作では、モデルの読み込み時にボーンを登録する段階で、対応するノードへの参照も保存しました。描画時はその参照を使い、AnimationControllerから受け取った再生時刻の姿勢をEvaluateGlobalTransformで求めます。',
        point: '読み込み時に確定するボーンとノードの対応を再利用しています。毎フレーム求めた姿勢は、Y軸とZ軸を入れ替えてから、基準姿勢との差を反映するためのオフセット行列と組み合わせました。',
        snippets: [
          {
            source: 'テスト版 ｜ 更新時に名前で検索（ModelFBX.cpp 813–814行）',
            highlight: 'scene->FindNodeByName(bone.name.c_str())',
            code: "const Bone& bone = model->bones[i];\nFbxNode* boneNode = scene->FindNodeByName(bone.name.c_str());"
          },
          {
            source: '改善後 ｜ 更新時に参照を取得（Model.cpp 1359–1360行）',
            highlight: 'bone.cachedNode',
            code: "const Bone& bone = model->bones[i];\nFbxNode* boneNode = bone.cachedNode;"
          },
          {
            source: '改善後 ｜ 読み込み時に参照を保存（Model.cpp 1287–1292行）',
            highlight: 'model->bones[index].cachedNode = linkNode;',
            code: "int index = static_cast<int>(model->bones.size());\nmodel->boneNameToIndex[boneName] = index;\nmodel->bones.push_back(bone);\n\n// ★ ノードをキャッシュ（追加）\nmodel->bones[index].cachedNode = linkNode;"
          },
          {
            source: '改善後 ｜ 再生時刻からボーン行列を計算（Model.cpp 1362–1387行）',
            code: "if (boneNode)\n{\n    FbxAMatrix globalTransform = boneNode->EvaluateGlobalTransform(fbxTime);\n\n    XMMATRIX currentPose = XMMatrixSet(\n        (float)globalTransform.Get(0, 0), (float)globalTransform.Get(1, 0),\n        (float)globalTransform.Get(2, 0), (float)globalTransform.Get(3, 0),\n\n        (float)globalTransform.Get(0, 1), (float)globalTransform.Get(1, 1),\n        (float)globalTransform.Get(2, 1), (float)globalTransform.Get(3, 1),\n\n        (float)globalTransform.Get(0, 2), (float)globalTransform.Get(1, 2),\n        (float)globalTransform.Get(2, 2), (float)globalTransform.Get(3, 2),\n\n        (float)globalTransform.Get(0, 3), (float)globalTransform.Get(1, 3),\n        (float)globalTransform.Get(2, 3), (float)globalTransform.Get(3, 3)\n    );\n\n    currentPose = XMMatrixMultiply(XMMatrixMultiply(axisConvert, currentPose), axisConvert);\n\n    outMatrices[i] = XMMatrixMultiply(currentPose, bone.offsetMatrix);\n}\nelse\n{\n    outMatrices[i] = XMMatrixIdentity();\n}"
          }
        ]
      },
      {
        title: 'ボスの行動に合わせてアニメーションを再生する',
        problem: '待機中は同じ動きを繰り返し、攻撃に移った後は、次の待機に備えて再生位置を先頭に戻す必要がありました。',
        approach: '待機状態に入るとPlayLoopを呼び、ボスが降り終わって攻撃に移るときにStopを呼びます。再生中はAnimationControllerが更新ごとに再生時刻を1/60秒ずつ進めます。',
        point: 'ボス側で再生と停止のタイミングを決め、再生時刻はAnimationControllerで管理しました。一時停止では現在の時刻を保持し、停止では0秒に戻します。',
        snippets: [
          {
            source: '待機開始時にループ再生を指定（EnemyBoss.cpp 245–250行）',
            code: "void EnemyBoss_IdleState::OnEnter(EnemyBoss* owner)\n{\n\tFrameNo = 0;\n\tFrameTotalCount = 60;\n\towner->GetAnimationController()->PlayLoop();\n}"
          },
          {
            source: 'ループ再生の設定（AnimationController.cpp 26–31行）',
            code: "void AnimationController::PlayLoop(void)\n{\n\tIsAnimation = true;\n\tIsReverse = false;\n\tIsLoop = true;\n}"
          },
          {
            source: '一時停止と停止の違い（AnimationController.cpp 36–50行）',
            code: "void AnimationController::Pause(void)\n{\n\tIsAnimation = false;\n\tIsReverse = false;\n}\n\n// ===================================================\n// 停止\n// ===================================================\nvoid AnimationController::Stop(void)\n{\n\tIsAnimation = false;\n\tIsReverse = false;\n\tcurrentTime = 0.0f;\n}"
          },
          {
            source: '再生方向に応じて時刻を更新（AnimationController.cpp 55–69行）',
            code: "void AnimationController::Update(void)\n{\n\tif (!IsAnimation) return;\n\n\t// 逆再生がオンだったら\n\tif (IsReverse) currentTime -= 1.0f / 60.0f;\n\telse currentTime += 1.0f / 60.0f;\n\n\t// 時間が0を下回ったら\n\tif (currentTime < 0.0f)\n\t{\n\t\tIsAnimation = false;\n\t\tcurrentTime = 0.0f;\n\t}\n}"
          }
        ]
      },
      {
        title: 'ボスの行動の切り替えと、攻撃ごとの処理を分ける',
        problem: 'プレイヤーとの位置関係でボスの行動を変えながら、複数の攻撃をそれぞれの実行手順で動かす必要がありました。',
        approach: '待機・追跡・攻撃を状態に分け、攻撃に入るときに技を選びます。例えば、大きな触手を使う技では、ボスに所定の位置への移動を指示し、左右の触手を起動します。その後は技ごとに用意した更新処理で動きを制御します。',
        point: '攻撃状態を抜けるときは、どの技でも攻撃判定を無効にし、触手を停止します。この処理を状態終了時のOnExitにまとめ、攻撃が途中で中断されても判定が残らないようにしました。',
        snippets: [
          {
            source: '待機から追跡・攻撃への遷移条件（EnemyBoss.cpp 181–191行）',
            code: "// ENEMY_IDLE → ENEMY_CHASE\nFSM->AddTransition(ENEMY_STATE[ENEMY_IDLE], ENEMY_STATE[ENEMY_CHASE], [](Character* owner) {\n\tauto enemyBoss = static_cast<EnemyBoss*>(owner);\n\treturn enemyBoss->IsInArea && !enemyBoss->IsInAttackArea; // 判断の条件\n\t});\n\n// ENEMY_IDLE → ENEMY_ATTACK\nFSM->AddTransition(ENEMY_STATE[ENEMY_IDLE], ENEMY_STATE[ENEMY_ATTACK], [](Character* owner) {\n\tauto enemyBoss = static_cast<EnemyBoss*>(owner);\n\treturn enemyBoss->IsAttack;\n\t});"
          },
          {
            source: '攻撃開始時に左右の触手を起動（EnemyBoss.cpp 355–363行）',
            code: "case EnemyBoss_AttackState::ATTACK_SUMMON_TALL_TENTACLE:\n\t// 指定位置に移動\n\t// ※フィールドの奥の真ん中\n\tsettingPos = owner->GetSpecificAttackPosition();\n\towner->SetMove(settingPos);\n\n\towner->GetRightTallTentacle()->Activate();\n\towner->GetLeftTallTentacle()->Activate();\n\tbreak;"
          },
          {
            source: '両方の触手が停止したらボスを移動（EnemyBoss.cpp 445–457行）',
            code: "void EnemyBoss_AttackState::UpdateSummonTallTentacle(EnemyBoss* owner)\n{\n\t// 触手がどっちも非アクティブになったら\n\tif (!owner->GetRightTallTentacle()->IsActive() &&\n\t\t!owner->GetLeftTallTentacle()->IsActive())\n\t{\n\t\t// 現在位置より100.0f下に移動する\n\t\tstatic XMFLOAT3 settingPos;\n\t\tsettingPos = owner->GetPosition();\n\t\tsettingPos.y -= 100.0f;\n\t\towner->SetMove(settingPos);\n\t}\n}"
          },
          {
            source: 'OnExitで攻撃判定と触手をリセット（EnemyBoss.cpp 387–390行）',
            code: "owner->ResetAttackCountDown();\t\t\t// 攻撃終わったら攻撃のカウンターをリセットする\nowner->SetAttackCollisionOnOff(false);\t// もし攻撃の途中で攻撃されたら、こっちに攻撃フラグとコリジョンを閉じる\nowner->SetIsAttack(false);\nowner->DeactivateTentacles();\t\t\t// 触手を消す"
          }
        ]
      }
    ],
    bossAttacks: []
  },
  {
    id: "falling-puzzle",
    title: "落ち物パズルゲーム",
    summary: "縦・横・斜めの一致をまとめて判定し、消去・列詰め・再判定で連鎖を処理するパズルゲーム。",
    tools: "C++ / DirectX 11",
    videoSrc: "assets/falling-puzzle/play.mp4",
    videoLabel: "プレイ動画",
    thumbnail: "assets/falling-puzzle/cover.jpg",
    description: "縦に並んだ3個組のピースの順番を入れ替えながら落とし、同じ種類のブロックを縦・横・斜めに3個以上そろえて消すゲームです。消去後に上のブロックが落ち、新しくそろうと連鎖します。",
    teamSize: "1人（個人制作）",
    role: "制作全般",
    highlights: "構造体の二次元配列を使い、マスごとの情報を管理してゲームを動かす方法を理解するために制作しました。特に、そろったブロックの判定から消去、列詰め、連鎖までのパズル処理に取り組みました。",
    technicalNotes: [
      {
        title: "構造体の二次元配列で盤面を管理する",
        problem: "各マスについて、ブロックがあるか、どの種類か、消去や点滅の対象かを扱う必要があります。",
        approach: "1マス分の情報をBLOCK構造体にまとめ、盤面を行と列の二次元配列g_Block[y][x]で管理しました。",
        point: "描画やパズルの判定から同じマスの情報を参照できます。消去後にブロックを移動するときは、構造体を代入することでマスの情報をまとめて移せます。",
        snippets: [
          {
            source: "block.h / 25–31行（抜粋）",
            code: "struct BLOCK\n{\n\tbool Enable;\n\tbool Erase;\n\tbool Blink;\n\tint type;\n};"
          },
          {
            source: "block.cpp / 24–25行（抜粋）",
            code: "// 二次元配列\nstatic BLOCK g_Block[BLOCK_ROWS][BLOCK_COLS];"
          }
        ]
      },
      {
        title: "縦・横・斜めの一致を探し、消去対象に印を付ける",
        problem: "同じ種類のブロックが並ぶ方向は複数あり、1つのブロックが複数の並びに含まれることもあります。",
        approach: "横は行ごと、縦は列ごとに同じ種類が続いた数を数えます。斜めは左右それぞれについて、盤面内に収まる3マスを比較します。",
        point: "一致したマスには消去フラグを立て、全方向の判定が終わってから消去演出へ進めます。ある方向を判定した結果で、別の方向の並びが途中で崩れないようにしました。",
        snippets: [
          {
            source: "block.cpp / 385–405行（抜粋）",
            code: "// 右下斜めチェック\nfor (int y = 0; y <= BLOCK_ROWS - 3; y++)  // 3個以上取れる範囲でループ\n{\n\tfor (int x = 0; x <= BLOCK_COLS - 3; x++)\n\t{\n\t\tif (g_Block[y][x].Enable == true)\n\t\t{\n\t\t\tint type = g_Block[y][x].type;\n\n\t\t\t// 3つ連続が同じtypeか確認\n\t\t\tif (g_Block[y + 1][x + 1].Enable == true && g_Block[y + 1][x + 1].type == type &&\n\t\t\t\tg_Block[y + 2][x + 2].Enable == true && g_Block[y + 2][x + 2].type == type)\n\t\t\t{\n\t\t\t\t// 消す\n\t\t\t\tg_Block[y][x].Erase = true;\n\t\t\t\tg_Block[y + 1][x + 1].Erase = true;\n\t\t\t\tg_Block[y + 2][x + 2].Erase = true;\n\t\t\t}\n\t\t}\n\t}\n}"
          }
        ]
      },
      {
        title: "消去後に列を詰め、そろい直した並びを判定する",
        problem: "ブロックが消えると列の途中に空きができ、上のブロックを詰めることで新たな並びができます。",
        approach: "消去対象を点滅させてから、列の下側の空きマスを上にあるブロックで埋めます。その後、更新された盤面でもう一度一致を調べます。",
        point: "点滅と列詰め後の再判定を状態で切り替え、処理の順序を管理しました。列を詰めた結果で再びそろえば連鎖し、消去対象がなくなると次のピースを出します。",
        snippets: [
          {
            source: "block.cpp / 166–187行（抜粋）",
            code: "// 状態管理(ステートマシン)\nswitch (g_BlockState)\n{\ncase BLOCK_STATE_IDLE:\n\tbreak;\n\ncase BLOCK_STATE_ERASE_IDLE:\n\tg_StateCount++;\n\tBlockBlinking(g_StateCount);\n\n\tif (g_StateCount > 30)\n\t{\n\t\tBlockStack();\n\t}\n\tbreak;\ncase BLOCK_STATE_STACK_IDLE:\n\tg_StateCount++;\n\tif (g_StateCount > 30)\n\t{\n\t\tBlockErase();\n\t}\n\tbreak;"
          }
        ]
      }
    ]
  }
];
