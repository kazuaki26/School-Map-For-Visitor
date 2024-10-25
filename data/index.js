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
                img: 'img/halloween-4585684_1280.jpg'
            },
            {
                id: 'コドラボWONDER KIDS LABO',           //追加ずみ
                img: 'img/halloween-4585684_1280.jpg'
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
                id: 'NISHIMURA TAKUさん',          //追加ずみ
                img: 'img/MapFloor/EventImage/Pupkin.jpeg'
            },
            {
                id: 'ポケモンカードバトル',          //追加ずみ
                img: 'img/halloween-4585684_1280.jpg'
            },
            {
                id: 'ポケモン!フリー対戦',          //追加ずみ
                img: 'img/halloween-4585684_1280.jpg'
            },
            {
                id: '新しいイベント',
                img: 'img/new-event.jpg'
            }
        ],
    },
    躍動館: {
        type: 'highSchool',
        lon: 139.41867,
        lat: 35.89106,
        events: [
            {
                id: '企画C',
                img: 'img/halloween-4585684_1280.jpg'
            },
            {
                id: '企画D',
                img: 'img/halloween-4585684_1280.jpg'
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
                img: 'img/halloween-4585684_1280.jpg'
            }
        ],
    },
    新しい施設: {
        type: 'newFacility',
        lon: 139.41909,
        lat: 35.89158,
        events: [
            {
                id: '新しいイベント',
                img: 'img/new-event.jpg'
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
                id: '瞑想の広場',
                img: 'img/halloween-4585684_1280.jpg'
            },
            {
                id: '企画J',
                img: 'img/halloween-4585684_1280.jpg'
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
                id: 'みんなで蘇らせるお化けの街',   //これが大学等でやるやつ
                img: 'img/MapFloor/EventImage/DaigakuLogo.png'
            }
        ],
    },
    
};

export { facilities };
