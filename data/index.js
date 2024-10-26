const facilities = {
    高校棟: {
        type: 'highSchool',
        lon: 139.41786,
        lat: 35.891080,
        events: [
            {
                id: '超巨大お化け屋敷',   //追加ずみ
                img: 'img/MapFloor/EventImage/obake.jpg',
                title: '超巨大お化け屋敷 <strong>本日26日は16時までに並んだ人で受付終了します！</strong>',
                desc: `中学・高校の全長約380mに及ぶ廊下と13個もの教室を使用した超巨大お化け屋敷!全てを周るのに約15分（恐怖抜き）。デジタルクリエイト部お得意のプロジェクションマッピングを使ったものや廃病院をテーマにしたもの、ただの(？)一本道まで様々なものをご用意しています。
                                
                                <br>家族や友達と叫んだり、驚いたりすることで普段とは違う表情や反応を見られ、自然と笑顔や絆が深まるのも、お化け屋敷ならではの魅力です。ハロウィンといえばお化け屋敷、お化け屋敷といえばハロウィン！
                                <br>26･27どちらも完全無料で常にやってます。これが文理の集大成！さまざまなテーマに沿った恐怖体験をぜひお楽しみください。
                                 <strong>本日26日は16時までに並んだ人で受付終了します！</strong>
                                <br><br><strong>詳細は 
                        <a href="https://sites.google.com/bunri-s.ed.jp/bunri-hospitality-halloween/超巨大お化け屋敷?authuser=0">
                            こちらから(外部特設サイト)
                        </a></strong>`,
                time: '12:00 AM - <strong>5:00</strong> PM',
                location: '高校棟2階 地図上の入り口が目印'
            },
            {
                id: 'コドラボ WONDER KIDS LABO WORKSHOP：ひかるクラゲのLEDランタン',   //追加ずみ
                img: 'img/MapFloor/EventImage/Kurage.jpeg',
                title: 'コドラボ WONDER KIDS LABO WORKSHOP：ひかるクラゲのLEDランタン',
                desc: `海をふわふわ泳ぐクラゲのLEDランタンをつくろう！<br> カラフルなライトが、まるで海の底から浮かび上がるクラゲのように、幻想的な雰囲気を演出します。
                        <br> 完成したランタンは、お部屋を彩る素敵なインテリアとしても大活躍♬`,
                time: '12:00 AM - 6:00 PM',
                location: '高校棟 215'
            },
            {
                id: '一番怖いtiktokコンテスト・コスチュームコンテスト特設会場',     //追加ずみ
                img: 'img/MapFloor/EventImage/TickTock.jpeg',
                title: '一番怖いtiktokコンテスト・コスチュームコンテスト特設会場',
                desc: `一番怖いtiktokコンテスト、コスチュームコンテストの特設会場です！みなさんに事前に応募していただいた作品の展示や、優秀投稿者の方へのプレゼント
                        贈呈などを行います！作品の贈呈は27日の14時から15時で行います。絵をかけるスペースも用意していますので、26日全日27日は12時までは
                        コスチュームコンテストへの応募が可能です。展示は両日とも11時から17時で行いますので、お時間のある方は素晴らしい作品を見に来てください！`,
                time: '10:00 AM - 4:00 PM',
                location: '高校棟2階　214教室'
            },
            {
                id: 'ふわふわキュートなモールドール',           //追加ずみ
                img: 'img/MapFloor/EventImage/MockDoll.jpeg',
                title: 'ふわふわキュートなモールドール: キッズエリアトーキョー',
                desc: `韓国発のかわいいモールアートが大集合！ このワークショップでは、あなたの手で愛らしいモールドールを作成します。
                        ふわふわのモールを使って、オリジナルのモールドールをかわいくデコろう！ ハロウィンデコもできますよ！`,
                time: '12:00 AM - 6:00 PM',
                location: '高校棟 215教室'
            },
            {
                id: '合同会社VALO(パロ)',          //追加ずみ
                img: 'img/halloween-4585684_1280.jpg',
                title: '合同会社VALO(パロ)',
                desc: `フォトフレ－ムつくり`,
                time: '10:00 AM - 4:00 PM',
                location: '高校棟2階 216教室'
            },
            {
                id: '中国の観光地を知って楽しむWORKSHOP',          //追加ずみ
                img: 'img/MapFloor/EventImage/China.jpeg',
                title: '中国の観光地を知って楽しむWORKSHOP',
                desc: `このイベントでは、中国の観光情報を無料で配布するエリアや、白いパンダを色付けする文化体験があります。
                        さらに、パンダ関連のグッズが当たるガラガラ抽選会や、中国の世界遺産についてのパネル展示も行われます。また、シャンシャンの等身大パネルでの写真撮影スポットも用意されており、
                        参加者は楽しみながら中国の文化を学ぶことができる内容になっています。`,
                time: '12:00 AM - 6:00 PM',
                location: '高校棟2階 217教室'
            },
            {
                id: '革のキーホルダー＆アクセ作り',          //追加ずみ
                img: 'img/MapFloor/EventImage/Pupkin.jpeg',
                title: '革のキーホルダー＆アクセ作り',
                desc: `親子で参加OK!!　お父さん・お母さんと一緒に、オリジナルキーホルダーやイヤリング、ピアスづくりができます。<br>
                        内緒で作成して、家族のプレゼントにもGOODです♪<br>当体験では、キーホルダー作りを600円、イヤリングまたはピアス作りを1000円で提供しています。
                        対象年齢は小学生以上で、未就学児の方は保護者と一緒に参加していただく必要があります。体験の所要時間は約30分です。ぜひお気軽にご参加ください！`,
                time: '12:00 AM - 6:00 PM',
                location: '高校棟2階 217教室'
            },
            {
                id: 'ポケモンカードバトル1',          //追加ずみ
                img: 'img/MapFloor/EventImage/Pokeka.jpeg',
                title: 'ポケモンカードバトル',
                desc: `トーナメント大会では、運営が用意したデッキを使ってトーナメント形式で対戦します。デッキやトーナメントの組み合わせは当日抽選で決まります。
                        優勝目指して勝ち進め！高校棟、3階の317教室へお越しください！`,
                time: '10:00 AM - 6:00 PM',
                location: '高校棟 317教室'
            },
            {
                id: 'ポケモン!フリー対戦',          //追加ずみ
                img: 'img/MapFloor/EventImage/Pokeka.jpeg',
                title: 'フリー対戦スペース',
                desc: `ポケモンカードでバトルだ！フリー対戦スペースがあります！フリー対戦スペースでは、開催期間中に自由に対戦を楽しむことができます。
                        ルールに特別な制限はなく、リラックスしてプレイできるのが特徴です。高校棟、3階の318教室へお越しください！
                        <br />注意: ポケモンカードバトルは、317教室へお越しください。`,
                time: '10:00 AM - 6:00 PM',
                location: '高校棟 318教室'
            },
            {
                id: '楽しくハロウィングッズを作ろう♬',          //追加ずみ
                img: 'img/MapFloor/EventImage/KawaKihoruda.jpeg',
                title: 'NISHIMURA TAKUさん',
                desc: `「ハロウィン工房 by TAKU NISHIMURA」では、楽しくハロウィングッズを作るワークショップを開催しています!<br>
                        お父さんやお母さんと一緒に、コウモリマスクやパンプキンステッキを作りましょう！さらに、アートバルーンも楽しめる内容です。<br>
                        費用は500円で、対象年齢は小学生以上から大人までとなっており、未就学児の方は保護者と一緒に参加していただく必要があります。体験時間は20分です。<br>
                        ぜひこの機会にご参加ください！`,
                time: '12:00 AM - 6:00 PM',
                location: '高校棟2階 218教室'
            },
            {
                id: 'able! FACTORY　就労継続支援B型事務所: アクセサリー作り',          //追加ずみ
                img: 'img/MapFloor/EventImage/100yenAkusesari.jpeg',
                title: 'able! FACTORY　就労継続支援B型事務所: アクセサリー作り',
                desc: `100円で作れるアクセサリー!!当日申し込みでも参加可能です！　介護相談も承っております！ぜひお越しください！！<br>費用は100円だけです！`,
                time: '10:00 AM - 3:00 PM',
                location: '高校棟2階 217教室'
            },
            {
                id: 'オレンジに染まるハロウィンステージ',          //追加ずみ
                img: 'img/halloween-4585684_1280.jpg',
                title: 'オレンジに染まるハロウィンステージ',
                desc: `高校中庭のステージ広場はハロウィンパーティー会場！オレンジ色に飾られたパーティーにみんなで参加して、一緒に楽しもう！`,
                time: '10:00 AM - 6:00 PM',
                location: '高校棟中庭'
            }
        ],
    },
    躍動館: {
        type: 'highSchool',
        lon: 139.41867,
        lat: 35.89106,
        events: [
            {
                id: '超巨大お化け屋敷',   //追加ずみ
                img: 'img/MapFloor/EventImage/obake.jpg',
                title: '超巨大お化け屋敷 <strong>本日26日は16時までに並んだ人で受付終了します！</strong>',
                desc: `中学・高校の全長約380mに及ぶ廊下と13個もの教室を使用した超巨大お化け屋敷!全てを周るのに約15分（恐怖抜き）。デジタルクリエイト部お得意のプロジェクションマッピングを使ったものや廃病院をテーマにしたもの、ただの(？)一本道まで様々なものをご用意しています。
                                
                                <br>家族や友達と叫んだり、驚いたりすることで普段とは違う表情や反応を見られ、自然と笑顔や絆が深まるのも、お化け屋敷ならではの魅力です。ハロウィンといえばお化け屋敷、お化け屋敷といえばハロウィン！
                                <br>26･27どちらも完全無料で常にやってます。これが文理の集大成！さまざまなテーマに沿った恐怖体験をぜひお楽しみください。
                                 <strong>本日26日は16時までに並んだ人で受付終了します！</strong>
                                <br><br><strong>詳細は 
                        <a href="https://sites.google.com/bunri-s.ed.jp/bunri-hospitality-halloween/超巨大お化け屋敷?authuser=0">
                            こちらから(外部特設サイト)
                        </a></strong>`,
                time: '12:00 AM - <strong>5:00</strong> PM',
                location: '高校棟2階へお越しください。'
            },
            {
                id: 'HONDA　スポーツカー展示',
                img: 'img/MapFloor/EventImage/Honda.jpeg',
                title: 'HONDA　スポーツカー展示',
                desc: `10/26・27（土日）10：00〜18:00　特設ブースをご用意！新車・中古車販売・WHILL 展示・お子様向けお菓子の提供を行います。<br>埼玉西HONDA`,
                time: '10:00 AM - 6:00 PM',
                location: '躍動館前広場'
            }
        ],
    },
    中学棟: {
        type: 'juniorHighSchool',
        lon: 139.41918,
        lat: 35.89163,
        events: [
            {
                id: '超巨大お化け屋敷',   //追加ずみ
                img: 'img/MapFloor/EventImage/obake.jpg',
                title: '超巨大お化け屋敷 <strong>本日26日は16時までに並んだ人で受付終了します！</strong>',
                desc: `中学・高校の全長約380mに及ぶ廊下と13個もの教室を使用した超巨大お化け屋敷!全てを周るのに約15分（恐怖抜き）。デジタルクリエイト部お得意のプロジェクションマッピングを使ったものや廃病院をテーマにしたもの、ただの(？)一本道まで様々なものをご用意しています。
                                
                                <br>家族や友達と叫んだり、驚いたりすることで普段とは違う表情や反応を見られ、自然と笑顔や絆が深まるのも、お化け屋敷ならではの魅力です。ハロウィンといえばお化け屋敷、お化け屋敷といえばハロウィン！
                                <br>26･27どちらも完全無料で常にやってます。これが文理の集大成！さまざまなテーマに沿った恐怖体験をぜひお楽しみください。
                                 <strong>本日26日は16時までに並んだ人で受付終了します！</strong>
                                <br><br><strong>詳細は 
                        <a href="https://sites.google.com/bunri-s.ed.jp/bunri-hospitality-halloween/超巨大お化け屋敷?authuser=0">
                            こちらから(外部特設サイト)
                        </a></strong>`,
                time: '12:00 AM - <strong>5:00</strong> PM',
                location: '高校棟2階 へお越しください。'
            },
            {
                id: 'AIクッキング',
                img: 'img/MapFloor/EventImage/AI Cooking.jpeg',
                title: 'AIクッキング',
                desc: `用意された材料を元に、「AI」がハロウィンテーマに基づいたレシピやデザインを提案します。
                        参加者は、「AI」の技術に触れながら、クリエイティブなお菓子作りを体験♪Cookingの最後には、作品の展示と試食会を実施します！<br />
                        <strong>※予約が必要です。(締切済み)</strong>詳細は 
                        <a href="https://sites.google.com/bunri-s.ed.jp/bunri-hospitality-halloween/hospitalityhalloween/ai-cooking?authuser=0" target="_blank" style="color: #007bff;">
                            こちらから(外部)
                        </a>`,
                time: 'N/A',
                location: '中学棟'
            }
        ],
    },

    // 野球グラウンド: {
    //     type: 'highSchool',
    //     lon: 139.419048, 
    //     lat: 35.892583,
    //     events: [
    //         {
    //             id: '企画G',
    //             img: 'img/halloween-4585684_1280.jpg'
    //         },
    //         {
    //             id: '企画H',
    //             img: 'img/halloween-4585684_1280.jpg'
    //         }
    //     ],
    // },
    瞑想の広場: {
        type: 'highSchool',
        lon: 139.41764,
        lat: 35.89028,
        events: [
            {
                id: 'HalloweenPhotoSpot',
                img: 'img/MapFloor/EventImage/PhotoSpot.jpeg',
                title: 'HalloweenPhotoSpot',
                desc: `Hospitality Halloweenは一部狭山市との協働事業のイベントがあり、メインフォトスポットには
                狭山市制施行70周年記念・文理佐藤学園60周年記念・Hospitality Halloween実行委員会のロゴが入っています。
                <br>フォトスポット(映えスポット)で記念撮影をしてハロウィンの思い出を作りましょう！`,
                time: '全時間',
                location: '瞑想の広場'
            }
        ],
    },
  
    ウェルカム70周年記念ゲート: {
        type: 'highSchool',
        lon: 139.41710,
        lat: 35.89040,
        events: [
            {
                id: 'ウェルカム70周年記念ゲート',
                img: 'img/MapFloor/welcomgate.png',
                title: 'ウェルカム！70周年記念ゲート',
                desc: `正門を入ってすぐに見える、狭山市市政70周年を祝う特別なゲート。フォトスポットとしてもぴったり！思い出に残る写真をここで撮ろう。`,
                time: '10:00 AM - 6:00 PM',
                location: '正門前'
            },
            {
                id: 'ハロウィンキッチンカーフォトスポット',
                img: 'img/MapFloor/welcomgate.png',
                title: '中学棟中庭',
                desc: `キッチンカーの近くには煌びやかなフォトスポットが登場。ハロウィンの雰囲気に浸りながら、映える一枚をここでゲットしよう！`,
                time: '10:00 AM - 6:00 PM',
                location: '中学棟中庭'
            }
        ],
    },
    人工芝グラウンド: {
        type: 'astroturf',
        lon: 139.418061,
        lat: 35.892038,
        events: [
            {
                id: '幽霊のいる人工芝グラウンド',
                img: 'img/halloween-4585684_1280.jpg',
                title: '幽霊のいる人工芝グラウンド',
                desc: `ここは立ち入り禁止！人工芝グラウンドには幽霊が出没中とのウワサも…。ハロウィンならではのゾクゾク体験をお楽しみください。<br>記念撮影も大歓迎`,
                time: '10:00 AM - 6:00 PM',
                location: '人工芝グラウンド'
            }
        ],
    },
    サイエンスホール: {
        type: 'ScienceHall',
        lon: 139.41791,
        lat: 35.89020,      //中心座標を取得している
        events: [
            {
                id: 'Haunted Shooting Party',
                img: 'img/MapFloor/EventImage/DaigakuLogo.png',
                title: 'Haunted Shooting Party <strong>12時30分から開催！！</strong>',
                desc: `トロッコに乗ってデジタル技術を使ったシューティングゲームを楽しもう！！<br>ランキング上位を目指せ！！<br>ざひサイエンスホールにお越しください！`,
                time: '<strong>12:00 AM - 6:00 PM</strong>',
                location: 'サイエンスホール'
            }
        ],
    },
    大学棟: {
        type: 'univ',
        lon: 139.41772,
        lat: 35.88967,      //中心座標を取得している
        events: [
            {
                id: 'みんなで蘇らせるお化けの街: ロゴ・怖いアニメキャラクターコンテスト',   //これが大学等でやるやつ
                img: 'img/MapFloor/EventImage/logoContest.png',
                title: 'みんなで蘇らせるお化けの街',
                desc: `Bunri Halloween Character & logo Contest 2024 ~みんなで蘇らせるお化けの街~ <br />
                        presented by デジタルクリエイト部<br />
                        AIを使ってキャラクターやロゴを制作しよう！初心者でもデジタルクリエイト部部員が丁寧に教えます！作成したキャラクターが動き出すかも！`,
                time: '10:00 AM - 6:00 PM',
                location: '大学棟　101教室'
            }
        ],
    },
    カボチャ提灯のバス停: {
        type: 'busstop',
        lon: 139.41715,
        lat: 35.89001,      //中心座標を取得している
        events: [
            {
                id: 'カボチャ提灯のバス停',   //これが大学等でやるやつ
                img: 'img/MapFloor/EventImage/PhotoBusDis.png',
                title: 'カボチャ提灯のバス停',
                desc: `バス停にはたくさんのカボチャ提灯がずらり！ハロウィン気分満点のディスプレイがあなたをお出迎え。ユニークなカボチャと一緒に記念撮影を楽しもう。`,
                time: '10:00 AM - 6:00 PM',
                location: '西武文理バス停'
            }
        ],
    }
};

export { facilities };
