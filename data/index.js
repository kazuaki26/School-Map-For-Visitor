const facilities = {
    高校棟: {
        type: 'highSchool',
        lon: 139.41800,
        lat: 35.89100,
        events: [
            {
                id: 'コドラボ WONDER KIDS LABO WORKSHOP：ひかるクラゲのLEDランタン',   //追加ずみ
                img: 'img/MapFloor/EventImage/Kurage.jpeg'
            },
            {
                id: '一番怖いtiktokコンテスト・コスチュームコンテスト特設会場',     //追加ずみ
                img: 'img/MapFloor/EventImage/TickTock.jpeg'
            },
            {
                id: 'ふわふわキュートなモールドール',           //追加ずみ
                img: 'img/MapFloor/EventImage/MockDoll.jpeg'
            },
            {
                id: '合同会社VALO(パロ)',          //追加ずみ
                img: 'img/halloween-4585684_1280.jpg'
            },
            {
                id: '中国の観光地を知って楽しむWORKSHOP',          //追加ずみ
                img: 'img/MapFloor/EventImage/China.jpeg'
            },
            {
                id: '楽しくハロウィングッズを作ろう♬',          //追加ずみ
                img: 'img/MapFloor/EventImage/Pupkin.jpeg'
            },
            {
                id: 'ポケモンカードバトル1',          //追加ずみ
                img: 'img/MapFloor/EventImage/Pokeka.jpeg'
            },
            {
                id: 'ポケモン!フリー対戦',          //追加ずみ
                img: 'img/MapFloor/EventImage/Pokeka.jpeg'
            },
            {
                id: '革のキーホルダー＆アクセ作り',          //追加ずみ
                img: 'img/MapFloor/EventImage/KawaKihoruda.jpeg'
            },
            {
                id: 'able! FACTORY　就労継続支援B型事務所: アクセサリー作り',          //追加ずみ
                img: 'img/MapFloor/EventImage/100yenAkusesari.jpeg'
            }
        ],
    },
    躍動館: {
        type: 'highSchool',
        lon: 139.41867,
        lat: 35.89106,
        events: [
            {
                id: 'HONDA　スポーツカー展示',
                img: 'img/MapFloor/EventImage/Honda.jpeg'
            }
        ],
    },
    中学棟: {
        type: 'juniorHighSchool',
        lon: 139.41918,
        lat: 35.89163,
        events: [
            {
                id: 'AIクッキング',
                img: 'img/MapFloor/EventImage/AI Cooking.jpeg'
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
                img: 'img/MapFloor/EventImage/PhotoSpot.jpeg'
            }
        ],
    },
    HalloweenPhotoSpot: {
        type: 'highSchool',
        lon: 139.41714,
        lat: 35.89001,
        events: [
            {
                id: 'HalloweenPhotoSpot',
                img: 'img/MapFloor/EventImage/welcom-1.png'
            }
        ],
    },
    ウェルカム10周年記念ゲート: {
        type: 'highSchool',
        lon: 139.41710,
        lat: 35.89040,
        events: [
            {
                id: 'ウェルカム10周年記念ゲート',
                img: 'img/MapFloor/welcomgate.png'
            }
        ],
    },

    // 人工芝グラウンド: {
    //     type: 'highSchool',
    //     lon: 139.418061,
    //     lat: 35.892038,
    //     events: [
    //         {
    //             id: '企画K',
    //             img: 'img/halloween-4585684_1280.jpg'
    //         },
    //         {
    //             id: '企画L',
    //             img: 'img/halloween-4585684_1280.jpg'
    //         }
    //     ],
    // },
    サイエンスホール: {
        type: 'ScienceHall',
        lon: 139.41791,
        lat: 35.89020,      //中心座標を取得している
        events: [
            {
            id: 'Haunted Shooting Party',
            img: 'img/MapFloor/EventImage/DaigakuLogo.png'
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
                img: 'img/MapFloor/EventImage/logoContest.png'
            }
        ],
    },
    
};

export { facilities };
