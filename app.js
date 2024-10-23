import { initializeApp } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-app.js";
import { getFirestore, doc, getDoc } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-firestore.js"; 

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBY1basNBGXl4kJuBLe6jdLDHZVjcQWTVQ",
  authDomain: "halloween-wating-time-event.firebaseapp.com",
  projectId: "halloween-wating-time-event",
  storageBucket: "halloween-wating-time-event.appspot.com",
  messagingSenderId: "947581917836",
  appId: "1:947581917836:web:75b2f9b6d204871f6cf9a9"
};




// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
const db = getFirestore(app);

const map = new ol.Map({
    layers: [
        new ol.layer.Tile({
            source: new ol.source.XYZ({
                // MapTilerのタイルURL
                url: 'https://api.maptiler.com/maps/dataviz/{z}/{x}/{y}.png?key=yQkawE5XFo6tPXoFgf1w',
            }),
        }),
    ],
    target: 'map',
    view: new ol.View({
        center: ol.proj.fromLonLat([139.417877, 35.890846]), // 中心座標
        zoom: 18.5,
        minZoom: 10, // 最小ズームレベル
        maxZoom: 20, // 最大ズームレベル
        extent: ol.proj.transformExtent([139.41167, 35.88361, 139.42389, 35.89722], 'EPSG:4326', 'EPSG:3857'), // 表示範囲

        rotation: 4.40708, // 地図を東向きに固定 (ラジアンで設定)
    }),
});
// 指定された座標と角度のリスト
const coordinates = [
    { coords: [139.41747, 35.89057], rotation: 0 },
    { coords: [139.41800, 35.89100], rotation: Math.PI / 4 },
    { coords: [139.41700, 35.89000], rotation: Math.PI / 2 }
];

// 赤色の三角形のスタイルを作成する関数
function createTriangleStyle(rotation) {
    return new ol.style.Style({
        image: new ol.style.RegularShape({
            points: 3,
            radius: 5, // 小さくする
            fill: new ol.style.Fill({ color: 'red' }),
            stroke: new ol.style.Stroke({ color: 'red', width: 1 }),
            rotation: rotation
        }),
        scale: function(resolution) {
            return 1 / resolution; // zoomの倍率に合わせて拡大
        }
    });
}

// 座標にポイントを作成してベクターレイヤーに追加
const triangleFeatures = coordinates.map(({ coords, rotation }) => {
    const feature = new ol.Feature({
        geometry: new ol.geom.Point(ol.proj.fromLonLat(coords))
    });
    feature.setStyle(createTriangleStyle(rotation));
    return feature;
});

const triangleLayer = new ol.layer.Vector({
    source: new ol.source.Vector({
        features: triangleFeatures
    })
});
map.addLayer(triangleLayer);

// GeoJSONデータを取得するためのソースを作成
const geojsonSource = new ol.source.Vector({
    url: 'https://api.maptiler.com/data/41c924b5-19bc-474e-8720-fab7fb7b51aa/features.json?key=yQkawE5XFo6tPXoFgf1w',
    format: new ol.format.GeoJSON(),
    strategy: ol.loadingstrategy.all // 全てのフィーチャーを読み込む

});

// 取得したデータを表示するためのレイヤーを作成
const geojsonLayer = new ol.layer.Vector({
    source: geojsonSource,
    style: new ol.style.Style({
        stroke: new ol.style.Stroke({
            color: 'rgba(120, 123, 125, 0.6)', // 線の色を少し透明にする
            width: 4 // 線の幅
        })
    })
        });




// 地図にレイヤーを追加
map.addLayer(geojsonLayer);

// 一定のズームアウトで三角の表示を消す
map.getView().on('change:resolution', function() {
    const zoom = map.getView().getZoom();
    triangleLayer.setVisible(zoom > 19); // ズームレベル15以下で非表示
});



// GeoJSONデータソースの設定
const geoDataSource = new ol.source.Vector({
    url: 'https://api.maptiler.com/data/f0c73024-861d-4571-8d92-e9dfbc1570ef/features.json?key=yQkawE5XFo6tPXoFgf1w',
    format: new ol.format.GeoJSON(),
    strategy: ol.loadingstrategy.all
});

// スタイルを作成する関数
const createStyle = (feature, zoom, isSelected) => {
    return new ol.style.Style({
        fill: new ol.style.Fill({
            color: isSelected ? 'rgba(255, 255, 0, 0.6)' : 'rgba(64, 224, 208, 0.6)', // 選択された場合は黄色、そうでない場合はデフォルトの色
        }),
        stroke: new ol.style.Stroke({
            color: isSelected ? '#1c636b' : '#1c636b',
            width: 2,
        }),
        text: new ol.style.Text({
            font: '10px Calibri,sans-serif', // 文字の大きさ
            text: feature.get('name') || '', // ポリゴンの名前を表示
            fill: new ol.style.Fill({
                color: '#000000',
            }),
            stroke: new ol.style.Stroke({
                color: '#ffffff',
                width: 3,
            }),
            overflow: true,
            scale: zoom > 19 ? 1 : 0  // Zoom に応じた文字の表示・非表示
        }),
    });
};

// GeoJSONデータレイヤーの設定
const geoDataLayer = new ol.layer.Vector({
    source: geoDataSource,
    style: function (feature) {
        const zoom = map.getView().getZoom();  // 現在のズームレベルを取得
        return createStyle(feature, zoom);     // スタイルを生成
    }
});

// ズームレベルが変更されたときにスタイルを更新
map.getView().on('change:resolution', function() {
    const zoom = map.getView().getZoom();
    
    geoDataLayer.getSource().getFeatures().forEach(feature => {
        const newStyle = createStyle(feature, zoom);  // 新しいスタイルを作成
        feature.setStyle(newStyle);                   // 新しいスタイルを適用
    });
});

// GeoJSONデータレイヤーを地図に追加
map.addLayer(geoDataLayer);

// オーバーレイの要素を作成
const overlayElement = document.createElement('div');
overlayElement.className = 'overlay';
overlayElement.style.position = 'absolute';
overlayElement.style.backgroundColor = 'white';
overlayElement.style.padding = '10px';
overlayElement.style.border = '1px solid black';
overlayElement.style.borderRadius = '5px';
overlayElement.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.2)';
overlayElement.style.width = '200px'; // 横幅を広げる

// オーバーレイを作成
const overlay = new ol.Overlay({
    element: overlayElement,
    positioning: 'bottom-center',
    stopEvent: false,
    offset: [30, 10] // オフセットを調整して表示位置をずらす
});
map.addOverlay(overlay);

// 現在選択されているフィーチャーを保持する変数
let selectedFeature = null;

// ポリゴンをクリックしたときのイベントリスナーを追加
map.on('singleclick', function(evt) {
    const feature = map.forEachFeatureAtPixel(evt.pixel, function(feature) {
        return feature;
    });

    // すべてのフィーチャーのスタイルをデフォルトに戻す
    geoDataLayer.getSource().getFeatures().forEach(f => {
        const zoom = map.getView().getZoom();
        f.setStyle(createStyle(f, zoom, false));
    });

    if (feature && feature.get('id') === 'specificPolygonId') { // 特定のポリゴンのIDをチェック
        const coordinates = feature.getGeometry().getCoordinates();
        const name = feature.get('name');
        const description = feature.get('description') || '詳細情報はありません';

        // オーバーレイの内容を設定
        overlayElement.innerHTML = `<strong>${name}</strong><br>${description}`;
        
        // オーバーレイを表示
        overlay.setPosition(evt.coordinate);

        // クリックされたフィーチャーのスタイルを変更
        const zoom = map.getView().getZoom();
        feature.setStyle(createStyle(feature, zoom, true));

        // 現在選択されているフィーチャーを更新
        selectedFeature = feature;
    } else {
        // クリックした場所にフィーチャーがない場合、オーバーレイを非表示にする
        overlay.setPosition(undefined);
        selectedFeature = null;
    }
});


const deepGreenLayer = new ol.layer.Vector({
    source: new ol.source.Vector({
        url: 'https://api.maptiler.com/data/02131138-f171-43cd-9004-6680cec2ea66/features.json?key=yQkawE5XFo6tPXoFgf1w',
        format: new ol.format.GeoJSON(),
        strategy: ol.loadingstrategy.all // 全てのフィーチャーを読み込む
    }),
    style: function (feature) {
        return new ol.style.Style({
            fill: new ol.style.Fill({
                color: 'rgba(0, 100, 0, 0.6)', // 深緑色
            }),
            stroke: new ol.style.Stroke({
                color: '#006400',
                width: 3,
            }),
            text: new ol.style.Text({
                font: '12px Calibri,sans-serif',
                text: feature.get('name') || '', // 常にポリゴンの名前を表示
                fill: new ol.style.Fill({
                    color: '#ffffff',
                }),
                stroke: new ol.style.Stroke({
                    color: '#000000',
                    width: 3,
                }),
                overflow: true, // Allow text to overflow the feature's extent
            }),
        });
    },
});
map.addLayer(deepGreenLayer);


// Add a vector layer to show user's location
const userLocationLayer = new ol.layer.Vector({
    source: new ol.source.Vector(),
});
map.addLayer(userLocationLayer);

// Geolocation API to get user position
if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
        (position) => {
            const coords = [position.coords.longitude, position.coords.latitude];
            const userPosition = ol.proj.fromLonLat(coords); // Convert to map projection

            // Create a feature for the user's location
            const userLocationFeature = new ol.Feature({
                geometry: new ol.geom.Point(userPosition),
            });

            // Create a style for the user's location marker
            userLocationFeature.setStyle(
                new ol.style.Style({
                    image: new ol.style.Circle({
                        radius: 8,
                        fill: new ol.style.Fill({ color: 'blue' }),
                        stroke: new ol.style.Stroke({ color: 'white', width: 2 }),
                    }),
                })
            );

            // Add the feature to the vector layer
            userLocationLayer.getSource().addFeature(userLocationFeature);

            // Optionally, center the map on the user's location
            map.getView().setCenter(userPosition);
            map.getView().setZoom(18); // Adjust zoom level as needed
        },
        (error) => {
            console.error('Error obtaining geolocation: ', error);
        }
    );
} else {
    console.log('Geolocation is not supported by this browser.');
}


            const school = new ol.layer.Vector({
                source: new ol.source.Vector({
                    url: 'https://api.maptiler.com/data/daffcf01-5e1d-4b8c-a8b0-061c4c566db4/features.json?key=yQkawE5XFo6tPXoFgf1w',
                    format: new ol.format.GeoJSON(),
                    strategy: ol.loadingstrategy.all // 全てのフィーチャーを読み込む

                }),
                style: function (feature) {
                    return new ol.style.Style({
                        fill: new ol.style.Fill({
                            color: 'rgba(0, 238, 255, 0.6)',
                        }),
                        stroke: new ol.style.Stroke({
                            color: '#00b3ff',
                            width: 3,
                        }),
                        text: new ol.style.Text({
                            font: '12px Calibri,sans-serif',
                            text: feature.get('name'), // 常に施設の名前を表示
                            fill: new ol.style.Fill({
                                color: '#969696',
                            }),
                            stroke: new ol.style.Stroke({
                                color: '#fff',
                                width: 3,
                            }),
                            overflow: true, // Allow text to overflow the feature's extent

                        }),
                    });
                },
            });
            map.addLayer(school);

            
            const High3 = new ol.layer.Vector({
                source: new ol.source.Vector({
                    url: 'https://api.maptiler.com/data/009dbd55-d792-4cb3-b15d-b07984dd31b2/features.json?key=yQkawE5XFo6tPXoFgf1w',
                    format: new ol.format.GeoJSON(),
                    strategy: ol.loadingstrategy.all // 全てのフィーチャーを読み込む

                }),
                style: function (feature) {
                    return new ol.style.Style({
                        fill: new ol.style.Fill({
                            color: 'rgba(66, 255, 98, 0.6)',
                        }),
                        stroke: new ol.style.Stroke({
                            color: '#4c9c49',
                            width: 3,
                        }),
                        text: new ol.style.Text({
                            font: '12px Calibri,sans-serif',
                            text: feature.get('name') || '', // 常に施設の名前を表示
                            fill: new ol.style.Fill({
                                color: '#969696',
                            }),
                            stroke: new ol.style.Stroke({
                                color: '#fff',
                                width: 3,
                            }),
                            overflow: true, // Allow text to overflow the feature's extent
                        }),
                    });
                },
            });
            map.addLayer(High3);


            const JuniorHigh = new ol.layer.Vector({
                source: new ol.source.Vector({
                    url: 'https://api.maptiler.com/data/98b31289-0243-47df-a3bb-509daa582224/features.json?key=yQkawE5XFo6tPXoFgf1w',
                    format: new ol.format.GeoJSON(),
                    strategy: ol.loadingstrategy.all // 全てのフィーチャーを読み込む

                }),
                style: function (feature) {
                    return new ol.style.Style({
                        fill: new ol.style.Fill({
                            color: 'rgba(66, 255, 98, 0.6)',
                        }),
                        stroke: new ol.style.Stroke({
                            color: '#4c9c49',
                            width: 3,
                        }),
                        text: new ol.style.Text({
                            font: '12px Calibri,sans-serif',
                            text: feature.get('name') || '', // 常に施設の名前を表示
                            fill: new ol.style.Fill({
                                color: '#969696',
                            }),
                            stroke: new ol.style.Stroke({
                                color: '#fff',
                                width: 3,
                            }),
                            overflow: true, // Allow text to overflow the feature's extent
                        }),
                    });
                },
            });
            map.addLayer(JuniorHigh);


            const bottomSheet = document.getElementById('bottomSheet');
            const facilityName = document.getElementById('facilityName');
            const facilityDetails = document.getElementById('facilityDetails');
            const eventList = document.getElementById('eventList');
            const homeButton = document.getElementById('homeButton');
            const eventListButton = document.getElementById('eventListButton');
            let pinLayer = null;


            // function getWaitingTime(eventName) {
            //     return firebase.firestore().collection('Waiting').doc(eventName).get()
            //         .then(doc => {
            //             if (doc.exists) {
            //                 const data = doc.data();
            //                 return `${data.hour}時間 ${data.min}分`;
            //             } else {
            //                 return '待ち時間データがありません';
            //             }
            //         })
            //         .catch(error => {
            //             console.error("Error getting waiting time: ", error);
            //             return 'エラーが発生しました';
            //         });
            // }
            // 施設ポリゴンをクリックした時の処理
           
            // ポリゴンを押した時にホームの内容が表示されないようにする
            map.on('singleclick', function (evt) {
                const feature = map.forEachFeatureAtPixel(evt.pixel, function (feature, layer) {
                    if (layer === school || layer === High3 || layer === deepGreenLayer || layer === JuniorHigh) {
                        return feature;
                    }
                });

                if (feature) {
                    const facility = feature.get('name');
                    if (facility) {
                        facilityName.textContent = facility;

                        // // 施設の詳細を一度クリア
                        // facilityDetails.innerHTML = '';
                        // eventList.innerHTML = '';

                        // 各施設の企画名と画像リストを表示
                        renderEventListForFacility(facility);

                        bottomSheet.classList.add('expanded');

                        // 履歴に追加
                        history.pushState({ facility: facility }, null, `#${facility}`);
                    }
                }
            });

            // スクロール可能にするためのスタイルを追加
            bottomSheet.style.overflowY = 'auto';
            bottomSheet.style.maxHeight = '80vh'; // 最大高さを設定

            // ブラウザのバックボタンで戻った時の処理
            window.addEventListener('popstate', function (event) {
                if (event.state && event.state.facility) {
                    const facility = event.state.facility;
                    facilityName.textContent = facility;
                    renderEventListForFacility(facility);
                    bottomSheet.classList.add('expanded');
                } else {
                    // 初期状態に戻す処理
                    facilityName.textContent = '';
                    facilityDetails.innerHTML = '';
                    eventList.innerHTML = '';
                    bottomSheet.classList.remove('expanded');
                }
            });


            //高校棟の企画リスト
            // 企画リストを表示する関数
            function renderEventListForFacility(facility) {
                switch (facility) {
                    case '高校棟':
                        eventList.innerHTML = `
                            <h3 style="font-size: 1.8em; color: #2c3e50; margin-bottom: 15px; border-left: 5px solid #2980b9; padding-left: 10px;">高校棟の企画一覧</h3>
                            <ul id="eventListHighSchool" style="list-style: none; padding: 0; margin: 0;"></ul>
                            <button id="showFloorMapButton" style="padding: 10px 20px; background-color: #007bff; color: #fff; border: none; border-radius: 5px; cursor: pointer; margin-top: 15px;">高校棟のフロアマップを表示</button>
                        `;  // 後で使用するためにIDを設定

                        // 企画Aの待ち時間を取得して表示
                        getWaitingTime('コドラボ WONDER KIDS LABO WORKSHOP：ひかるクラゲのLEDランタン').then(waitingTime => {
                            document.getElementById('eventListHighSchool').innerHTML += `
                                <li>
                                    <div style="display: flex; flex-direction: column; box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2); padding: 10px; border-radius: 5px; background-color: #fff; margin-bottom: 10px;">
                                        <div style="display: flex; align-items: center;">
                                            <img src="img/halloween-4585684_1280.jpg" alt="Event 1" width="100" style="margin-right: 10px; border-radius: 5px;"/>
                                            <span style="font-size: 1.2em; font-weight: bold;">コドラボ WONDER KIDS LABO WORKSHOP：ひかるクラゲのLEDランタン</span>
                                        </div>
                                        <span style="font-size: 1.1em; color: #333;">待ち時間: ${waitingTime}</span>
                                    </div>
                                </li>`;
                        });

                        // 企画Bの待ち時間を取得して表示
                        getWaitingTime('企画B').then(waitingTime => {
                            document.getElementById('eventListHighSchool').innerHTML += `
                                <li>
                                    <div style="display: flex; flex-direction: column; box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2); padding: 10px; border-radius: 5px; background-color: #fff; margin-bottom: 10px;">
                                        <div style="display: flex; align-items: center;">
                                            <img src="img/halloween-4585684_1280.jpg" alt="Event 2" width="100" style="margin-right: 10px; border-radius: 5px;"/>
                                            <span style="font-size: 1.2em; font-weight: bold;">企画B</span>
                                        </div>
                                        <span style="font-size: 1.1em; color: #333;">待ち時間: ${waitingTime}</span>
                                    </div>
                                </li>`;
                        });

                         // 画面の中心を移動
                         map.getView().animate({
                            center: ol.proj.fromLonLat([139.41784, 35.89122]),
                            duration: 500 // アニメーションの時間を1秒に設定
                        });


                     
 // 既存のピンを削除
 if (pinLayer) {
    map.removeLayer(pinLayer);
}

// ピンを立てる
const pin = new ol.Feature({
    geometry: new ol.geom.Point(ol.proj.fromLonLat([139.41793, 35.89105])),
});
pin.setStyle(new ol.style.Style({
    image: new ol.style.Icon({
        src: 'img/mapicon_pin_red1.png',
        anchor: [0.5, 1],
        scale: 0.1, // ピンのサイズを調整
    }),
    text: new ol.style.Text({
        text: '高校棟',
        font: 'bold 20px Calibri,sans-serif', // 文字を大きくする
        offsetY: -60,
        fill: new ol.style.Fill({
            color: '#000',
        }),
        stroke: new ol.style.Stroke({
            color: '#fff',
            width: 4,
        }),
    }),
}));
pinLayer = new ol.layer.Vector({
    source: new ol.source.Vector({
        features: [pin],
    }),
});
map.addLayer(pinLayer);

                    // フロアマップ表示ボタンのクリックイベントを設定
                    document.getElementById('showFloorMapButton').addEventListener('click', function(event) {
                        event.stopPropagation(); // イベントのバブリングを停止

                        // モーダル要素を作成
                        const modal = document.createElement('div');
                        modal.style.position = 'fixed';
                        modal.style.top = '0';
                        modal.style.left = '0';
                        modal.style.width = '100%';
                        modal.style.height = '100%';
                        modal.style.backgroundColor = 'rgba(255, 255, 255, 1)';
                        modal.style.zIndex = '1000';
                        modal.style.display = 'flex';
                        modal.style.flexDirection = 'column';
                        modal.style.alignItems = 'center';
                        modal.style.justifyContent = 'flex-start'; // 上部に配置
                        modal.style.overflowY = 'auto'; // スクロール可能にする
                        modal.style.paddingTop = '60px'; // バックボタンのスペースを確保

                        // タイトルを作成
                        const title = document.createElement('h1');
                        title.textContent = '高校棟フロアマップ';
                        title.style.position = 'fixed';
                        title.style.top = '20px';
                        title.style.left = '50%';
                        title.style.transform = 'translateX(-50%)';
                        title.style.zIndex = '1001'; // モーダルの上に表示
                        title.style.fontSize = '24px';
                        title.style.color = '#333';

                        // バックボタンを作成
                        const backButton = document.createElement('button');
                        backButton.className = 'back-button';

                        // スタイルを追加
                        const style = document.createElement('style');
                        style.textContent = `
                            .back-button {
                                position: fixed; // 常に画面の左上部に表示
                                top: 20px;
                                left: 20px;
                                width: 40px;
                                height: 40px;
                                border-radius: 50%;
                                background-color: #f0f0f0;
                                border: none;
                                cursor: pointer;
                                display: flex;
                                align-items: center;
                                justify-content: center;
                                z-index: 1001; // モーダルの上に表示
                            }
                            .back-button::before {
                                content: '←';
                                font-size: 24px;
                            }
                        `;
                        document.head.appendChild(style);

                        // バックボタンのクリックイベントを設定
                        backButton.addEventListener('click', function() {
                            document.body.removeChild(modal);
                        });

                        // 画像を作成
                        const image = document.createElement('img');
                        image.src = 'img/25140795_450_0.jpg'; // フロアマップの画像URLを指定
                        image.style.width = 'calc(100% - 20px)'; // 画面の横幅に合わせて拡大し、左右に10pxのスペースを確保
                        image.style.height = 'auto'; // アスペクト比を維持
                        image.style.borderRadius = '10px';
                        image.style.padding = '10% 10%'; // 左右に10pxのパディングを追加

                        // モーダルにバックボタンと画像を追加
                        modal.appendChild(backButton);
                        modal.appendChild(title);
                        modal.appendChild(image);

                        // モーダルを画面に追加
                        document.body.appendChild(modal);

                        // 初期状態で画像の一番上を表示
                        modal.scrollTop = 0;
                    });



                       

                        break;
                    case '高校三年生棟':
                        eventList.innerHTML = `
                            <h3 style="font-size: 1.8em; color: #2c3e50; margin-bottom: 15px; border-left: 5px solid #2980b9; padding-left: 10px;">高校三年生棟の企画一覧</h3>
                            <ul id="eventListHighSchool" style="list-style: none; padding: 0; margin: 0;"></ul>
                            <button id="showFloorMapButton2" style="padding: 10px 20px; background-color: #007bff; color: #fff; border: none; border-radius: 5px; cursor: pointer; margin-top: 15px;">高校三年生棟のフロアマップを表示</button>
                        `;  // 後で使用するためにIDを設定

                        // 企画Cの待ち時間を取得して表示
                        getWaitingTime('企画C').then(waitingTime => {
                            document.getElementById('eventListHighSchool').innerHTML += `
                                <li>
                                    <div style="display: flex; flex-direction: column; box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2); padding: 10px; border-radius: 5px; background-color: #fff; margin-bottom: 10px;">
                                        <div style="display: flex; align-items: center;">
                                            <img src="img/halloween-4585684_1280.jpg" alt="Event 1" width="100" style="margin-right: 10px; border-radius: 5px;"/>
                                            <span style="font-size: 1.2em; font-weight: bold;">企画C</span>
                                        </div>
                                        <span style="font-size: 1.1em; color: #333;">待ち時間: ${waitingTime}</span>
                                    </div>
                                </li>`;
                        });

                        // 企画Dの待ち時間を取得して表示
                        getWaitingTime('企画D').then(waitingTime => {
                            document.getElementById('eventListHighSchool').innerHTML += `
                                <li>
                                    <div style="display: flex; flex-direction: column; box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2); padding: 10px; border-radius: 5px; background-color: #fff; margin-bottom: 10px;">
                                        <div style="display: flex; align-items: center;">
                                            <img src="img/halloween-4585684_1280.jpg" alt="Event 2" width="100" style="margin-right: 10px; border-radius: 5px;"/>
                                            <span style="font-size: 1.2em; font-weight: bold;">企画D</span>
                                        </div>
                                        <span style="font-size: 1.1em; color: #333;">待ち時間: ${waitingTime}</span>
                                    </div>
                                </li>`;
                        });

                        // 画面の中心を移動
                        map.getView().animate({
                            center: ol.proj.fromLonLat([139.41784, 35.89122]),
                            duration: 500 // アニメーションの時間を1秒に設定
                        });


                         // 既存のピンを削除
                         if (pinLayer) {
                            map.removeLayer(pinLayer);
                        }

                        // ピンを立てる
                        const pin2 = new ol.Feature({
                            geometry: new ol.geom.Point(ol.proj.fromLonLat([139.41864, 35.89102])),
                        });
                        pin2.setStyle(new ol.style.Style({
                            image: new ol.style.Icon({
                                src: 'img/mapicon_pin_red1.png',
                                anchor: [0.5, 1],
                                scale: 0.1, // ピンのサイズを調整
                            }),
                            text: new ol.style.Text({
                                text: '高校三年生棟',
                                font: 'bold 20px Calibri,sans-serif', // 文字を大きくする
                                offsetY: -60,
                                fill: new ol.style.Fill({
                                    color: '#000',
                                }),
                                stroke: new ol.style.Stroke({
                                    color: '#fff',
                                    width: 4,
                                }),
                            }),
                        }));
                        pinLayer = new ol.layer.Vector({
                            source: new ol.source.Vector({
                                features: [pin2],
                            }),
                        });
                        map.addLayer(pinLayer);



                                             
                    // フロアマップ表示ボタンのクリックイベントを設定
                    document.getElementById('showFloorMapButton2').addEventListener('click', function(event) {
                        event.stopPropagation(); // イベントのバブリングを停止

                        // モーダル要素を作成
                        const modal = document.createElement('div');
                        modal.style.position = 'fixed';
                        modal.style.top = '0';
                        modal.style.left = '0';
                        modal.style.width = '100%';
                        modal.style.height = '100%';
                        modal.style.backgroundColor = 'rgba(255, 255, 255, 1)';
                        modal.style.zIndex = '1000';
                        modal.style.display = 'flex';
                        modal.style.flexDirection = 'column';
                        modal.style.alignItems = 'center';
                        modal.style.justifyContent = 'flex-start'; // 上部に配置
                        modal.style.overflowY = 'auto'; // スクロール可能にする
                        modal.style.paddingTop = '60px'; // バックボタンのスペースを確保

                        // タイトルを作成
                        const title = document.createElement('h1');
                        title.textContent = '高校三年生棟フロアマップ';
                        title.style.position = 'fixed';
                        title.style.top = '20px';
                        title.style.left = '50%';
                        title.style.transform = 'translateX(-50%)';
                        title.style.zIndex = '1001'; // モーダルの上に表示
                        title.style.fontSize = '24px';
                        title.style.color = '#333';

                        // バックボタンを作成
                        const backButton = document.createElement('button');
                        backButton.className = 'back-button';

                        // スタイルを追加
                        const style = document.createElement('style');
                        style.textContent = `
                            .back-button {
                                position: fixed; // 常に画面の左上部に表示
                                top: 20px;
                                left: 20px;
                                width: 40px;
                                height: 40px;
                                border-radius: 50%;
                                background-color: #f0f0f0;
                                border: none;
                                cursor: pointer;
                                display: flex;
                                align-items: center;
                                justify-content: center;
                                z-index: 1001; // モーダルの上に表示
                            }
                            .back-button::before {
                                content: '←';
                                font-size: 24px;
                            }
                        `;
                        document.head.appendChild(style);

                        // バックボタンのクリックイベントを設定
                        backButton.addEventListener('click', function() {
                            document.body.removeChild(modal);
                        });

                        // 画像を作成
                        const image2 = document.createElement('img');
                        image2.src = 'img/25140795_450_0.jpg'; // フロアマップの画像URLを指定
                        image2.style.width = 'calc(100% - 20px)'; // 画面の横幅に合わせて拡大し、左右に10pxのスペースを確保
                        image2.style.height = 'auto'; // アスペクト比を維持
                        image2.style.borderRadius = '10px';
                        image2.style.padding = '10% 10%'; // 左右に10pxのパディングを追加

                        // モーダルにバックボタンと画像を追加
                        modal.appendChild(backButton);
                        modal.appendChild(title);
                        modal.appendChild(image2);

                        // モーダルを画面に追加
                        document.body.appendChild(modal);

                        // 初期状態で画像の一番上を表示
                        modal.scrollTop = 0;
                    });


                       
                        break;
                    case '中学棟':
                        eventList.innerHTML = `
                            <h3 style="font-size: 1.8em; color: #2c3e50; margin-bottom: 15px; border-left: 5px solid #2980b9; padding-left: 10px;">中学棟の企画一覧</h3>
                            <ul id="eventListMiddleSchool" style="list-style: none; padding: 0; margin: 0;"></ul>
                            <button id="showFloorMapButton3" style="padding: 10px 20px; background-color: #007bff; color: #fff; border: none; border-radius: 5px; cursor: pointer; margin-top: 15px;">中学棟のフロアマップを表示</button>
                        `;  // 後で使用するためにIDを設定

                        // 企画Eの待ち時間を取得して表示
                        getWaitingTime('企画E').then(waitingTime => {
                            document.getElementById('eventListMiddleSchool').innerHTML += `
                                <li>
                                    <div style="display: flex; flex-direction: column; box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2); padding: 10px; border-radius: 5px; background-color: #fff; margin-bottom: 10px;">
                                        <div style="display: flex; align-items: center;">
                                            <img src="img/halloween-4585684_1280.jpg" alt="Event 5" width="100" style="margin-right: 10px; border-radius: 5px;"/>
                                            <span style="font-size: 1.2em; font-weight: bold;">企画E</span>
                                        </div>
                                        <span style="font-size: 1.1em; color: #333;">待ち時間: ${waitingTime}</span>
                                    </div>
                                </li>`;
                        });

                        // 企画Fの待ち時間を取得して表示
                        getWaitingTime('企画F').then(waitingTime => {
                            document.getElementById('eventListMiddleSchool').innerHTML += `
                                <li>
                                    <div style="display: flex; flex-direction: column; box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2); padding: 10px; border-radius: 5px; background-color: #fff; margin-bottom: 10px;">
                                        <div style="display: flex; align-items: center;">
                                            <img src="img/halloween-4585684_1280.jpg" alt="Event 6" width="100" style="margin-right: 10px; border-radius: 5px;"/>
                                            <span style="font-size: 1.2em; font-weight: bold;">企画F</span>
                                        </div>
                                        <span style="font-size: 1.1em; color: #333;">待ち時間: ${waitingTime}</span>
                                    </div>
                                </li>`;
                        });

                        // 画面の中心を移動
                        map.getView().animate({
                            center: ol.proj.fromLonLat([139.41918, 35.89163]),
                            duration: 1000 // アニメーションの時間を1秒に設定
                        });

                        // 既存のピンを削除
                        if (pinLayer) {
                            map.removeLayer(pinLayer);
                        }
                          // ピンを立てる
                          const pin3 = new ol.Feature({
                            geometry: new ol.geom.Point(ol.proj.fromLonLat([139.41918, 35.89163])),
                        });
                        pin3.setStyle(new ol.style.Style({
                            image: new ol.style.Icon({
                                src: 'img/mapicon_pin_red1.png',
                                anchor: [0.5, 1],
                                scale: 0.05, // ピンのサイズを調整
                            }),
                            text: new ol.style.Text({
                                text: '中学棟',
                                font: 'bold 20px Calibri,sans-serif', // 文字を大きくする
                                offsetY: -60,
                                fill: new ol.style.Fill({
                                    color: '#000',
                                }),
                                stroke: new ol.style.Stroke({
                                    color: '#fff',
                                    width: 2,
                                }),
                            }),
                        }));
                        pinLayer = new ol.layer.Vector({
                            source: new ol.source.Vector({
                                features: [pin3],
                            }),
                        });
                        map.addLayer(pinLayer);




                          // フロアマップ表示ボタンのクリックイベントを設定
                    document.getElementById('showFloorMapButton3').addEventListener('click', function(event) {
                        event.stopPropagation(); // イベントのバブリングを停止

                        // モーダル要素を作成
                        const modal = document.createElement('div');
                        modal.style.position = 'fixed';
                        modal.style.top = '0';
                        modal.style.left = '0';
                        modal.style.width = '100%';
                        modal.style.height = '100%';
                        modal.style.backgroundColor = 'rgba(255, 255, 255, 1)';
                        modal.style.zIndex = '1000';
                        modal.style.display = 'flex';
                        modal.style.flexDirection = 'column';
                        modal.style.alignItems = 'center';
                        modal.style.justifyContent = 'center';

                        // バックボタンを作成
                        const backButton = document.createElement('button');
                        backButton.className = 'back-button';

                        // スタイルを追加
                        const style = document.createElement('style');
                        style.textContent = `
                            .back-button {
                                position: absolute;
                                top: 20px;
                                left: 20px;
                                width: 40px;
                                height: 40px;
                                border-radius: 50%;
                                background-color: #f0f0f0;
                                border: none;
                                cursor: pointer;
                                display: flex;
                                align-items: center;
                                justify-content: center;
                            }
                            .back-button::before {
                                content: '←';
                                font-size: 24px;
                            }
                        `;
                        document.head.appendChild(style);

                        // バックボタンのクリックイベントを設定
                        backButton.addEventListener('click', function() {
                            document.body.removeChild(modal);
                        });

                        // 画像を作成
                        const image3 = document.createElement('img');
                        image3.src = 'img/25140795_450_0.jpg'; // フロアマップの画像URLを指定
                        image3.style.maxWidth = '90%';
                        image3.style.maxHeight = '90%';
                        image3.style.borderRadius = '10px';

                        // モーダルにバックボタンと画像を追加
                        modal.appendChild(backButton);
                        modal.appendChild(image3);

                        // モーダルを画面に追加
                        document.body.appendChild(modal);
                    });


                 
                    // バックボタンのクリックイベントを設定
                    backButton.addEventListener('click', function() {
                        modal.style.left = '100%'; // モーダルを右にスライドして非表示にする
                        setTimeout(() => {
                            document.body.removeChild(modal);
                        }, 500); // アニメーションが完了するまで待ってから削除
                    });

                    // 画像を作成
                    const image3 = document.createElement('img');
                    image3.src = 'img/25140795_450_0.jpg'; // フロアマップの画像URLを指定
                    image3.style.maxWidth = '90%';
                    image3.style.maxHeight = '90%';
                    image3.style.borderRadius = '10px';

                    // モーダルにバックボタンと画像を追加                        // 画面の中心を移動
                        map.getView().animate({
                            center: ol.proj.fromLonLat([139.41713, 35.89102]),
                            duration: 1000 // アニメーションの時間を1秒に設定
                        });



                        break;


                        case '野球グラウンド':
                            eventList.innerHTML = `
                                <h3 style="font-size: 1.8em; color: #2c3e50; margin-bottom: 15px; border-left: 5px solid #2980b9; padding-left: 10px;">高校三年生棟の企画一覧</h3>
                                <ul id="eventListHighSchool" style="list-style: none; padding: 0; margin: 0;"></ul>
                                <button id="showFloorMapButton2" style="padding: 10px 20px; background-color: #007bff; color: #fff; border: none; border-radius: 5px; cursor: pointer; margin-top: 15px;">高校三年生棟のフロアマップを表示</button>
                            `;  // 後で使用するためにIDを設定
    
                            // 企画Cの待ち時間を取得して表示
                            getWaitingTime('企画C').then(waitingTime => {
                                document.getElementById('eventListHighSchool').innerHTML += `
                                    <li>
                                        <div style="display: flex; flex-direction: column; box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2); padding: 10px; border-radius: 5px; background-color: #fff; margin-bottom: 10px;">
                                            <div style="display: flex; align-items: center;">
                                                <img src="img/halloween-4585684_1280.jpg" alt="Event 1" width="100" style="margin-right: 10px; border-radius: 5px;"/>
                                                <span style="font-size: 1.2em; font-weight: bold;">企画C</span>
                                            </div>
                                            <span style="font-size: 1.1em; color: #333;">待ち時間: ${waitingTime}</span>
                                        </div>
                                    </li>`;
                            });
    
                            // 企画Dの待ち時間を取得して表示
                            getWaitingTime('企画D').then(waitingTime => {
                                document.getElementById('eventListHighSchool').innerHTML += `
                                    <li>
                                        <div style="display: flex; flex-direction: column; box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2); padding: 10px; border-radius: 5px; background-color: #fff; margin-bottom: 10px;">
                                            <div style="display: flex; align-items: center;">
                                                <img src="img/halloween-4585684_1280.jpg" alt="Event 2" width="100" style="margin-right: 10px; border-radius: 5px;"/>
                                                <span style="font-size: 1.2em; font-weight: bold;">企画D</span>
                                            </div>
                                            <span style="font-size: 1.1em; color: #333;">待ち時間: ${waitingTime}</span>
                                        </div>
                                    </li>`;
                            });
    
                            // 画面の中心を移動
                            map.getView().animate({
                                center: ol.proj.fromLonLat([139.41784, 35.89122]),
                                duration: 500 // アニメーションの時間を1秒に設定
                            });
    
    
                             // 既存のピンを削除
                             if (pinLayer) {
                                map.removeLayer(pinLayer);
                            }
    
                            // ピンを立てる
                            const pin5 = new ol.Feature({
                                geometry: new ol.geom.Point(ol.proj.fromLonLat([139.41864, 35.89102])),
                            });
                            pin5.setStyle(new ol.style.Style({
                                image: new ol.style.Icon({
                                    src: 'img/mapicon_pin_red1.png',
                                    anchor: [0.5, 1],
                                    scale: 0.1, // ピンのサイズを調整
                                }),
                                text: new ol.style.Text({
                                    text: '野球グラウンド',
                                    font: 'bold 20px Calibri,sans-serif', // 文字を大きくする
                                    offsetY: -60,
                                    fill: new ol.style.Fill({
                                        color: '#000',
                                    }),
                                    stroke: new ol.style.Stroke({
                                        color: '#fff',
                                        width: 4,
                                    }),
                                }),
                            }));
                            pinLayer = new ol.layer.Vector({
                                source: new ol.source.Vector({
                                    features: [pin5],
                                }),
                            });
                            map.addLayer(pinLayer);
    
    
    
                                                 
                        // フロアマップ表示ボタンのクリックイベントを設定
                        document.getElementById('showFloorMapButton2').addEventListener('click', function(event) {
                            event.stopPropagation(); // イベントのバブリングを停止
    
                            // モーダル要素を作成
                            const modal = document.createElement('div');
                            modal.style.position = 'fixed';
                            modal.style.top = '0';
                            modal.style.left = '0';
                            modal.style.width = '100%';
                            modal.style.height = '100%';
                            modal.style.backgroundColor = 'rgba(255, 255, 255, 1)';
                            modal.style.zIndex = '1000';
                            modal.style.display = 'flex';
                            modal.style.flexDirection = 'column';
                            modal.style.alignItems = 'center';
                            modal.style.justifyContent = 'flex-start'; // 上部に配置
                            modal.style.overflowY = 'auto'; // スクロール可能にする
                            modal.style.paddingTop = '60px'; // バックボタンのスペースを確保
    
                            // タイトルを作成
                            const title = document.createElement('h1');
                            title.textContent = '高校三年生棟フロアマップ';
                            title.style.position = 'fixed';
                            title.style.top = '20px';
                            title.style.left = '50%';
                            title.style.transform = 'translateX(-50%)';
                            title.style.zIndex = '1001'; // モーダルの上に表示
                            title.style.fontSize = '24px';
                            title.style.color = '#333';
    
                            // バックボタンを作成
                            const backButton = document.createElement('button');
                            backButton.className = 'back-button';
    
                            // スタイルを追加
                            const style = document.createElement('style');
                            style.textContent = `
                                .back-button {
                                    position: fixed; // 常に画面の左上部に表示
                                    top: 20px;
                                    left: 20px;
                                    width: 40px;
                                    height: 40px;
                                    border-radius: 50%;
                                    background-color: #f0f0f0;
                                    border: none;
                                    cursor: pointer;
                                    display: flex;
                                    align-items: center;
                                    justify-content: center;
                                    z-index: 1001; // モーダルの上に表示
                                }
                                .back-button::before {
                                    content: '←';
                                    font-size: 24px;
                                }
                            `;
                            document.head.appendChild(style);
    
                            // バックボタンのクリックイベントを設定
                            backButton.addEventListener('click', function() {
                                document.body.removeChild(modal);
                            });
    
                            // 画像を作成
                            const image2 = document.createElement('img');
                            image2.src = 'img/25140795_450_0.jpg'; // フロアマップの画像URLを指定
                            image2.style.width = 'calc(100% - 20px)'; // 画面の横幅に合わせて拡大し、左右に10pxのスペースを確保
                            image2.style.height = 'auto'; // アスペクト比を維持
                            image2.style.borderRadius = '10px';
                            image2.style.padding = '10% 10%'; // 左右に10pxのパディングを追加
    
                            // モーダルにバックボタンと画像を追加
                            modal.appendChild(backButton);
                            modal.appendChild(title);
                            modal.appendChild(image2);
    
                            // モーダルを画面に追加
                            document.body.appendChild(modal);
    
                            // 初期状態で画像の一番上を表示
                            modal.scrollTop = 0;
                        });
    
    
                           
                            break;

                            case '瞑想の広場':
                                eventList.innerHTML = `
                                    <h3 style="font-size: 1.8em; color: #2c3e50; margin-bottom: 15px; border-left: 5px solid #2980b9; padding-left: 10px;">瞑想の広場の企画一覧</h3>
                                    <ul id="eventListHighSchool" style="list-style: none; padding: 0; margin: 0;"></ul>
                                    <button id="showFloorMapButton2" style="padding: 10px 20px; background-color: #007bff; color: #fff; border: none; border-radius: 5px; cursor: pointer; margin-top: 15px;">高校三年生棟のフロアマップを表示</button>
                                `;  // 後で使用するためにIDを設定
        
                                // 企画Cの待ち時間を取得して表示
                                getWaitingTime('瞑想の広場').then(waitingTime => {
                                    document.getElementById('eventListHighSchool').innerHTML += `
                                        <li>
                                            <div style="display: flex; flex-direction: column; box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2); padding: 10px; border-radius: 5px; background-color: #fff; margin-bottom: 10px;">
                                                <div style="display: flex; align-items: center;">
                                                    <img src="img/halloween-4585684_1280.jpg" alt="Event 1" width="100" style="margin-right: 10px; border-radius: 5px;"/>
                                                    <span style="font-size: 1.2em; font-weight: bold;">瞑想の広場</span>
                                                </div>
                                                <span style="font-size: 1.1em; color: #333;">待ち時間: ${waitingTime}</span>
                                            </div>
                                        </li>`;
                                });
        
                                // 企画Dの待ち時間を取得して表示
                                getWaitingTime('企画D').then(waitingTime => {
                                    document.getElementById('eventListHighSchool').innerHTML += `
                                        <li>
                                            <div style="display: flex; flex-direction: column; box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2); padding: 10px; border-radius: 5px; background-color: #fff; margin-bottom: 10px;">
                                                <div style="display: flex; align-items: center;">
                                                    <img src="img/halloween-4585684_1280.jpg" alt="Event 2" width="100" style="margin-right: 10px; border-radius: 5px;"/>
                                                    <span style="font-size: 1.2em; font-weight: bold;">企画D</span>
                                                </div>
                                                <span style="font-size: 1.1em; color: #333;">待ち時間: ${waitingTime}</span>
                                            </div>
                                        </li>`;
                                });
        
                                // 画面の中心を移動
                                map.getView().animate({
                                    center: ol.proj.fromLonLat([139.41784, 35.89122]),
                                    duration: 500 // アニメーションの時間を1秒に設定
                                });
        
        
                                 // 既存のピンを削除
                                 if (pinLayer) {
                                    map.removeLayer(pinLayer);
                                }
        
                                // ピンを立てる
                                const pin6 = new ol.Feature({
                                    geometry: new ol.geom.Point(ol.proj.fromLonLat([139.41864, 35.89102])),
                                });
                                pin6.setStyle(new ol.style.Style({
                                    image: new ol.style.Icon({
                                        src: 'img/mapicon_pin_red1.png',
                                        anchor: [0.5, 1],
                                        scale: 0.1, // ピンのサイズを調整
                                    }),
                                    text: new ol.style.Text({
                                        text: '野球グラウンド',
                                        font: 'bold 20px Calibri,sans-serif', // 文字を大きくする
                                        offsetY: -60,
                                        fill: new ol.style.Fill({
                                            color: '#000',
                                        }),
                                        stroke: new ol.style.Stroke({
                                            color: '#fff',
                                            width: 4,
                                        }),
                                    }),
                                }));
                                pinLayer = new ol.layer.Vector({
                                    source: new ol.source.Vector({
                                        features: [pin6],
                                    }),
                                });
                                map.addLayer(pinLayer);
        
        
        
                                                     
                            // フロアマップ表示ボタンのクリックイベントを設定
                            document.getElementById('showFloorMapButton2').addEventListener('click', function(event) {
                                event.stopPropagation(); // イベントのバブリングを停止
        
                                // モーダル要素を作成
                                const modal = document.createElement('div');
                                modal.style.position = 'fixed';
                                modal.style.top = '0';
                                modal.style.left = '0';
                                modal.style.width = '100%';
                                modal.style.height = '100%';
                                modal.style.backgroundColor = 'rgba(255, 255, 255, 1)';
                                modal.style.zIndex = '1000';
                                modal.style.display = 'flex';
                                modal.style.flexDirection = 'column';
                                modal.style.alignItems = 'center';
                                modal.style.justifyContent = 'flex-start'; // 上部に配置
                                modal.style.overflowY = 'auto'; // スクロール可能にする
                                modal.style.paddingTop = '60px'; // バックボタンのスペースを確保
        
                                // タイトルを作成
                                const title = document.createElement('h1');
                                title.textContent = '高校三年生棟フロアマップ';
                                title.style.position = 'fixed';
                                title.style.top = '20px';
                                title.style.left = '50%';
                                title.style.transform = 'translateX(-50%)';
                                title.style.zIndex = '1001'; // モーダルの上に表示
                                title.style.fontSize = '24px';
                                title.style.color = '#333';
        
                                // バックボタンを作成
                                const backButton = document.createElement('button');
                                backButton.className = 'back-button';
        
                                // スタイルを追加
                                const style = document.createElement('style');
                                style.textContent = `
                                    .back-button {
                                        position: fixed; // 常に画面の左上部に表示
                                        top: 20px;
                                        left: 20px;
                                        width: 40px;
                                        height: 40px;
                                        border-radius: 50%;
                                        background-color: #f0f0f0;
                                        border: none;
                                        cursor: pointer;
                                        display: flex;
                                        align-items: center;
                                        justify-content: center;
                                        z-index: 1001; // モーダルの上に表示
                                    }
                                    .back-button::before {
                                        content: '←';
                                        font-size: 24px;
                                    }
                                `;
                                document.head.appendChild(style);
        
                                // バックボタンのクリックイベントを設定
                                backButton.addEventListener('click', function() {
                                    document.body.removeChild(modal);
                                });
        
                                // 画像を作成
                                const image2 = document.createElement('img');
                                image2.src = 'img/25140795_450_0.jpg'; // フロアマップの画像URLを指定
                                image2.style.width = 'calc(100% - 20px)'; // 画面の横幅に合わせて拡大し、左右に10pxのスペースを確保
                                image2.style.height = 'auto'; // アスペクト比を維持
                                image2.style.borderRadius = '10px';
                                image2.style.padding = '10% 10%'; // 左右に10pxのパディングを追加
        
                                // モーダルにバックボタンと画像を追加
                                modal.appendChild(backButton);
                                modal.appendChild(title);
                                modal.appendChild(image2);
        
                                // モーダルを画面に追加
                                document.body.appendChild(modal);
        
                                // 初期状態で画像の一番上を表示
                                modal.scrollTop = 0;
                            });
        
        
                               
                                break;
                                case '人工芝グラウンド':
                                    eventList.innerHTML = `
                                        <h3 style="font-size: 1.8em; color: #2c3e50; margin-bottom: 15px; border-left: 5px solid #2980b9; padding-left: 10px;">人工芝グラウンドの企画一覧</h3>
                                        <ul id="eventListHighSchool" style="list-style: none; padding: 0; margin: 0;"></ul>
                                        <button id="showFloorMapButton2" style="padding: 10px 20px; background-color: #007bff; color: #fff; border: none; border-radius: 5px; cursor: pointer; margin-top: 15px;">高校三年生棟のフロアマップを表示</button>
                                    `;  // 後で使用するためにIDを設定
            
                                    // 企画Cの待ち時間を取得して表示
                                    getWaitingTime('企画C').then(waitingTime => {
                                        document.getElementById('eventListHighSchool').innerHTML += `
                                            <li>
                                                <div style="display: flex; flex-direction: column; box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2); padding: 10px; border-radius: 5px; background-color: #fff; margin-bottom: 10px;">
                                                    <div style="display: flex; align-items: center;">
                                                        <img src="img/halloween-4585684_1280.jpg" alt="Event 1" width="100" style="margin-right: 10px; border-radius: 5px;"/>
                                                        <span style="font-size: 1.2em; font-weight: bold;">企画C</span>
                                                    </div>
                                                    <span style="font-size: 1.1em; color: #333;">待ち時間: ${waitingTime}</span>
                                                </div>
                                            </li>`;
                                    });
            
                                    // 企画Dの待ち時間を取得して表示
                                    getWaitingTime('企画D').then(waitingTime => {
                                        document.getElementById('eventListHighSchool').innerHTML += `
                                            <li>
                                                <div style="display: flex; flex-direction: column; box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2); padding: 10px; border-radius: 5px; background-color: #fff; margin-bottom: 10px;">
                                                    <div style="display: flex; align-items: center;">
                                                        <img src="img/halloween-4585684_1280.jpg" alt="Event 2" width="100" style="margin-right: 10px; border-radius: 5px;"/>
                                                        <span style="font-size: 1.2em; font-weight: bold;">企画D</span>
                                                    </div>
                                                    <span style="font-size: 1.1em; color: #333;">待ち時間: ${waitingTime}</span>
                                                </div>
                                            </li>`;
                                    });
            
                                    // 画面の中心を移動
                                    map.getView().animate({
                                        center: ol.proj.fromLonLat([139.41784, 35.89122]),
                                        duration: 500 // アニメーションの時間を1秒に設定
                                    });
            
            
                                     // 既存のピンを削除
                                     if (pinLayer) {
                                        map.removeLayer(pinLayer);
                                    }
            
                                    // ピンを立てる
                                    const pin8 = new ol.Feature({
                                        geometry: new ol.geom.Point(ol.proj.fromLonLat([139.41864, 35.89102])),
                                    });
                                    pin8.setStyle(new ol.style.Style({
                                        image: new ol.style.Icon({
                                            src: 'img/mapicon_pin_red1.png',
                                            anchor: [0.5, 1],
                                            scale: 0.1, // ピンのサイズを調整
                                        }),
                                        text: new ol.style.Text({
                                            text: '野球グラウンド',
                                            font: 'bold 20px Calibri,sans-serif', // 文字を大きくする
                                            offsetY: -60,
                                            fill: new ol.style.Fill({
                                                color: '#000',
                                            }),
                                            stroke: new ol.style.Stroke({
                                                color: '#fff',
                                                width: 4,
                                            }),
                                        }),
                                    }));
                                    pinLayer = new ol.layer.Vector({
                                        source: new ol.source.Vector({
                                            features: [pin8],
                                        }),
                                    });
                                    map.addLayer(pinLayer);
            
            
            
                                                         
                                // フロアマップ表示ボタンのクリックイベントを設定
                                document.getElementById('showFloorMapButton2').addEventListener('click', function(event) {
                                    event.stopPropagation(); // イベントのバブリングを停止
            
                                    // モーダル要素を作成
                                    const modal = document.createElement('div');
                                    modal.style.position = 'fixed';
                                    modal.style.top = '0';
                                    modal.style.left = '0';
                                    modal.style.width = '100%';
                                    modal.style.height = '100%';
                                    modal.style.backgroundColor = 'rgba(255, 255, 255, 1)';
                                    modal.style.zIndex = '1000';
                                    modal.style.display = 'flex';
                                    modal.style.flexDirection = 'column';
                                    modal.style.alignItems = 'center';
                                    modal.style.justifyContent = 'flex-start'; // 上部に配置
                                    modal.style.overflowY = 'auto'; // スクロール可能にする
                                    modal.style.paddingTop = '60px'; // バックボタンのスペースを確保
            
                                    // タイトルを作成
                                    const title = document.createElement('h1');
                                    title.textContent = '高校三年生棟フロアマップ';
                                    title.style.position = 'fixed';
                                    title.style.top = '20px';
                                    title.style.left = '50%';
                                    title.style.transform = 'translateX(-50%)';
                                    title.style.zIndex = '1001'; // モーダルの上に表示
                                    title.style.fontSize = '24px';
                                    title.style.color = '#333';
            
                                    // バックボタンを作成
                                    const backButton = document.createElement('button');
                                    backButton.className = 'back-button';
            
                                    // スタイルを追加
                                    const style = document.createElement('style');
                                    style.textContent = `
                                        .back-button {
                                            position: fixed; // 常に画面の左上部に表示
                                            top: 20px;
                                            left: 20px;
                                            width: 40px;
                                            height: 40px;
                                            border-radius: 50%;
                                            background-color: #f0f0f0;
                                            border: none;
                                            cursor: pointer;
                                            display: flex;
                                            align-items: center;
                                            justify-content: center;
                                            z-index: 1001; // モーダルの上に表示
                                        }
                                        .back-button::before {
                                            content: '←';
                                            font-size: 24px;
                                        }
                                    `;
                                    document.head.appendChild(style);
            
                                    // バックボタンのクリックイベントを設定
                                    backButton.addEventListener('click', function() {
                                        document.body.removeChild(modal);
                                    });
            
                                    // 画像を作成
                                    const image2 = document.createElement('img');
                                    image2.src = 'img/25140795_450_0.jpg'; // フロアマップの画像URLを指定
                                    image2.style.width = 'calc(100% - 20px)'; // 画面の横幅に合わせて拡大し、左右に10pxのスペースを確保
                                    image2.style.height = 'auto'; // アスペクト比を維持
                                    image2.style.borderRadius = '10px';
                                    image2.style.padding = '10% 10%'; // 左右に10pxのパディングを追加
            
                                    // モーダルにバックボタンと画像を追加
                                    modal.appendChild(backButton);
                                    modal.appendChild(title);
                                    modal.appendChild(image2);
            
                                    // モーダルを画面に追加
                                    document.body.appendChild(modal);
            
                                    // 初期状態で画像の一番上を表示
                                    modal.scrollTop = 0;
                                });
            
            
                                   
                                    break;

                                case '野球グラウンド':
                                    eventList.innerHTML = `
                                        <h3 style="font-size: 1.8em; color: #2c3e50; margin-bottom: 15px; border-left: 5px solid #2980b9; padding-left: 10px;">高校三年生棟の企画一覧</h3>
                                        <ul id="eventListHighSchool" style="list-style: none; padding: 0; margin: 0;"></ul>
                                        <button id="showFloorMapButton2" style="padding: 10px 20px; background-color: #007bff; color: #fff; border: none; border-radius: 5px; cursor: pointer; margin-top: 15px;">高校三年生棟のフロアマップを表示</button>
                                    `;  // 後で使用するためにIDを設定
            
                                    // 企画Cの待ち時間を取得して表示
                                    getWaitingTime('企画C').then(waitingTime => {
                                        document.getElementById('eventListHighSchool').innerHTML += `
                                            <li>
                                                <div style="display: flex; flex-direction: column; box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2); padding: 10px; border-radius: 5px; background-color: #fff; margin-bottom: 10px;">
                                                    <div style="display: flex; align-items: center;">
                                                        <img src="img/halloween-4585684_1280.jpg" alt="Event 1" width="100" style="margin-right: 10px; border-radius: 5px;"/>
                                                        <span style="font-size: 1.2em; font-weight: bold;">企画C</span>
                                                    </div>
                                                    <span style="font-size: 1.1em; color: #333;">待ち時間: ${waitingTime}</span>
                                                </div>
                                            </li>`;
                                    });
            
                                    // 企画Dの待ち時間を取得して表示
                                    getWaitingTime('企画D').then(waitingTime => {
                                        document.getElementById('eventListHighSchool').innerHTML += `
                                            <li>
                                                <div style="display: flex; flex-direction: column; box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2); padding: 10px; border-radius: 5px; background-color: #fff; margin-bottom: 10px;">
                                                    <div style="display: flex; align-items: center;">
                                                        <img src="img/halloween-4585684_1280.jpg" alt="Event 2" width="100" style="margin-right: 10px; border-radius: 5px;"/>
                                                        <span style="font-size: 1.2em; font-weight: bold;">企画D</span>
                                                    </div>
                                                    <span style="font-size: 1.1em; color: #333;">待ち時間: ${waitingTime}</span>
                                                </div>
                                            </li>`;
                                    });
            
                                    // 画面の中心を移動
                                    map.getView().animate({
                                        center: ol.proj.fromLonLat([139.41784, 35.89122]),
                                        duration: 500 // アニメーションの時間を1秒に設定
                                    });
            
            
                                     // 既存のピンを削除
                                     if (pinLayer) {
                                        map.removeLayer(pinLayer);
                                    }
            
                                    // ピンを立てる
                                    const pin7 = new ol.Feature({
                                        geometry: new ol.geom.Point(ol.proj.fromLonLat([139.41864, 35.89102])),
                                    });
                                    pin7.setStyle(new ol.style.Style({
                                        image: new ol.style.Icon({
                                            src: 'img/mapicon_pin_red1.png',
                                            anchor: [0.5, 1],
                                            scale: 0.1, // ピンのサイズを調整
                                        }),
                                        text: new ol.style.Text({
                                            text: '野球グラウンド',
                                            font: 'bold 20px Calibri,sans-serif', // 文字を大きくする
                                            offsetY: -60,
                                            fill: new ol.style.Fill({
                                                color: '#000',
                                            }),
                                            stroke: new ol.style.Stroke({
                                                color: '#fff',
                                                width: 4,
                                            }),
                                        }),
                                    }));
                                    pinLayer = new ol.layer.Vector({
                                        source: new ol.source.Vector({
                                            features: [pin7],
                                        }),
                                    });
                                    map.addLayer(pinLayer);
            
            
            
                                                         
                                // フロアマップ表示ボタンのクリックイベントを設定
                                document.getElementById('showFloorMapButton2').addEventListener('click', function(event) {
                                    event.stopPropagation(); // イベントのバブリングを停止
            
                                    // モーダル要素を作成
                                    const modal = document.createElement('div');
                                    modal.style.position = 'fixed';
                                    modal.style.top = '0';
                                    modal.style.left = '0';
                                    modal.style.width = '100%';
                                    modal.style.height = '100%';
                                    modal.style.backgroundColor = 'rgba(255, 255, 255, 1)';
                                    modal.style.zIndex = '1000';
                                    modal.style.display = 'flex';
                                    modal.style.flexDirection = 'column';
                                    modal.style.alignItems = 'center';
                                    modal.style.justifyContent = 'flex-start'; // 上部に配置
                                    modal.style.overflowY = 'auto'; // スクロール可能にする
                                    modal.style.paddingTop = '60px'; // バックボタンのスペースを確保
            
                                    // タイトルを作成
                                    const title = document.createElement('h1');
                                    title.textContent = '高校三年生棟フロアマップ';
                                    title.style.position = 'fixed';
                                    title.style.top = '20px';
                                    title.style.left = '50%';
                                    title.style.transform = 'translateX(-50%)';
                                    title.style.zIndex = '1001'; // モーダルの上に表示
                                    title.style.fontSize = '24px';
                                    title.style.color = '#333';
            
                                    // バックボタンを作成
                                    const backButton = document.createElement('button');
                                    backButton.className = 'back-button';
            
                                    // スタイルを追加
                                    const style = document.createElement('style');
                                    style.textContent = `
                                        .back-button {
                                            position: fixed; // 常に画面の左上部に表示
                                            top: 20px;
                                            left: 20px;
                                            width: 40px;
                                            height: 40px;
                                            border-radius: 50%;
                                            background-color: #f0f0f0;
                                            border: none;
                                            cursor: pointer;
                                            display: flex;
                                            align-items: center;
                                            justify-content: center;
                                            z-index: 1001; // モーダルの上に表示
                                        }
                                        .back-button::before {
                                            content: '←';
                                            font-size: 24px;
                                        }
                                    `;
                                    document.head.appendChild(style);
            
                                    // バックボタンのクリックイベントを設定
                                    backButton.addEventListener('click', function() {
                                        document.body.removeChild(modal);
                                    });
            
                                    // 画像を作成
                                    const image2 = document.createElement('img');
                                    image2.src = 'img/25140795_450_0.jpg'; // フロアマップの画像URLを指定
                                    image2.style.width = 'calc(100% - 20px)'; // 画面の横幅に合わせて拡大し、左右に10pxのスペースを確保
                                    image2.style.height = 'auto'; // アスペクト比を維持
                                    image2.style.borderRadius = '10px';
                                    image2.style.padding = '10% 10%'; // 左右に10pxのパディングを追加
            
                                    // モーダルにバックボタンと画像を追加
                                    modal.appendChild(backButton);
                                    modal.appendChild(title);
                                    modal.appendChild(image2);
            
                                    // モーダルを画面に追加
                                    document.body.appendChild(modal);
            
                                    // 初期状態で画像の一番上を表示
                                    modal.scrollTop = 0;
                                });
            
            
                                   
                                    break;
                    default:
                        eventList.innerHTML = `<p>企画情報がありません。</p>`;
                }
            }


// Firebaseから待ち時間データを取得して表示
// DOMの読み込みが完了してから実行する
document.addEventListener('DOMContentLoaded', function() {
    // DOM要素の取得
    const eventList = document.getElementById('eventList');
    const facilityDetails = document.getElementById('facilityDetails');
    
    // 待ち時間を取得する関数
    function getWaitingTime(eventName) {
        const docRef = doc(db, 'Wating', eventName);
        return getDoc(docRef).then((docSnap) => {
            if (docSnap.exists()) {
                const data = docSnap.data();
                const hours = data.hour || 0;
                const minutes = data.min || 0;
                return `${hours}時間 ${minutes}分`;
            } else {
                return '待ち時間の情報がありません。';
            }
        }).catch((error) => {
            console.error('エラー:', error);
            return '待ち時間の取得中にエラーが発生しました。';
        });
    }

    // イベントリストのクリックイベントの処理
    eventList.addEventListener('click', function (event) {
        const clickedItem = event.target.closest('div');
        
        if (clickedItem) {
            // 企画名を取得
            const eventName = clickedItem.querySelector('span').textContent;

            // Firestoreから待ち時間を取得してから詳細を表示
            getWaitingTime(eventName).then(waitingTime => {
                switch (eventName) {
                    case '企画A':
                        facilityDetails.innerHTML = `
                            <div style="padding: 20px; padding-bottom: 40px; background-color: #f9f9f9; border-radius: 10px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);">
                                <div style="display: flex; align-items: center; margin-bottom: 15px;">
                                    <img src="img/halloween-4585684_1280.jpg" alt="企画A" style="width: 100px; height: 100px; border-radius: 10px; margin-right: 15px;">
                                    <div>
                                        <h3 style="color: #333; margin: 0;">企画A</h3>
                                        <p style="color: #555; margin: 0; "><strong>待ち時間:</strong> ${waitingTime}</p>
                                    </div>
                                </div>
                                <p style="color: #555;">これは高校棟の企画Aの詳細です。面白いアクティビティがあります！</p>
                                <p style="color: #26608c; font-weight: bold; font-size: 120%;"><strong>企画開催場所と時間</strong></p>
                                <p style="color: #555; "><strong>場所:</strong> 高校棟1階</p>
                                <p style="color: #555; "><strong>時間:</strong> 10:00 AM - 4:00 PM</p>
                                <button id="backToListButton" style="padding: 10px 20px; background-color: #007bff; color: #fff; border: none; border-radius: 5px; cursor: pointer;">高校棟の企画一覧に戻る</button>
                            </div>
                        `;
                        break;
                    case '企画B':
                        facilityDetails.innerHTML = `
                            <div style="padding: 20px; padding-bottom: 40px; background-color: #f9f9f9; border-radius: 10px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);">
                                <div style="display: flex; align-items: center; margin-bottom: 15px;">
                                    <img src="img/halloween-4585684_1280.jpg" alt="企画B" style="width: 100px; height: 100px; border-radius: 10px; margin-right: 15px;">
                                    <div>
                                        <h3 style="color: #333; margin: 0;">企画B</h3>
                                        <p style="color: #555; margin: 0; "><strong>待ち時間:</strong> ${waitingTime}</p>
                                    </div>
                                </div>
                                <p style="color: #555;">これは高校棟の企画Bの詳細です。興味深い内容が盛りだくさんです！</p>
                                <p style="color: #26608c; font-weight: bold; font-size: 120%;"><strong>企画開催場所と時間</strong></p>
                                <p style="color: #555; "><strong>場所:</strong> 高校棟2階</p>
                                <p style="color: #555; "><strong>時間:</strong> 11:00 AM - 5:00 PM</p>
                                <button id="backToListButton" style="padding: 10px 20px; background-color: #007bff; color: #fff; border: none; border-radius: 5px; cursor: pointer;">高校棟の企画一覧に戻る</button>
                            </div>
                        `;
                        break;
                    case '企画C':
                        facilityDetails.innerHTML = `
                            <div style="padding: 20px; padding-bottom: 40px; background-color: #f9f9f9; border-radius: 10px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);">
                                <div style="display: flex; align-items: center; margin-bottom: 15px;">
                                    <img src="img/halloween-4585684_1280.jpg" alt="企画C" style="width: 100px; height: 100px; border-radius: 10px; margin-right: 15px;">
                                    <div>
                                        <h3 style="color: #333; margin: 0;">企画C</h3>
                                        <p style="color: #555; margin: 0; "><strong>待ち時間:</strong> ${waitingTime}</p>
                                    </div>
                                </div>
                                <p style="color: #555;">体育館の企画Cの詳細情報です。体を動かす楽しい企画です！</p>
                                <p style="color: #26608c; font-weight: bold; font-size: 120%;"><strong>企画開催場所と時間</strong></p>
                                <p style="color: #555; "><strong>場所:</strong> 体育館</p>
                                <p style="color: #555; "><strong>時間:</strong> 9:00 AM - 3:00 PM</p>
                                <button id="backToListButton" style="padding: 10px 20px; background-color: #007bff; color: #fff; border: none; border-radius: 5px; cursor: pointer;">高校三年生棟の企画一覧に戻る</button>
                            </div>
                        `;
                        break;
                    case '企画D':
                        facilityDetails.innerHTML = `
                            <div style="padding: 20px; padding-bottom: 40px; background-color: #f9f9f9; border-radius: 10px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);">
                                <div style="display: flex; align-items: center; margin-bottom: 15px;">
                                    <img src="img/halloween-4585684_1280.jpg" alt="企画D" style="width: 100px; height: 100px; border-radius: 10px; margin-right: 15px;">
                                    <div>
                                        <h3 style="color: #333; margin: 0;">企画D</h3>
                                        <p style="color: #555; margin: 0; "><strong>待ち時間:</strong> ${waitingTime}</p>
                                    </div>
                                </div>
                                <p style="color: #555;">体育館の企画Dの詳細です。全力で楽しめるイベントです！</p>
                                <p style="color: #26608c; font-weight: bold; font-size: 120%;"><strong>企画開催場所と時間</strong></p>
                                <p style="color: #555; "><strong>場所:</strong> 体育館</p>
                                <p style="color: #555; "><strong>時間:</strong> 10:00 AM - 4:00 PM</p>
                                <button id="backToListButton" style="padding: 10px 20px; background-color: #007bff; color: #fff; border: none; border-radius: 5px; cursor: pointer;">高校三年生棟の企画一覧に戻る</button>
                            </div>
                        `;
                        break;
                    case '企画E':
                        facilityDetails.innerHTML = `
                            <div style="padding: 20px; padding-bottom: 40px; background-color: #f9f9f9; border-radius: 10px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);">
                                <div style="display: flex; align-items: center; margin-bottom: 15px;">
                                    <img src="img/halloween-4585684_1280.jpg" alt="企画E" style="width: 100px; height: 100px; border-radius: 10px; margin-right: 15px;">
                                    <div>
                                        <h3 style="color: #333; margin: 0;">企画E</h3>
                                        <p style="color: #555; margin: 0; "><strong>待ち時間:</strong> ${waitingTime}</p>
                                    </div>
                                </div>
                                <p style="color: #555;">図書館の企画Eの詳細です。知識を深めることができます！</p>
                                <p style="color: #26608c; font-weight: bold; font-size: 120%;"><strong>企画開催場所と時間</strong></p>
                                <p style="color: #555; "><strong>場所:</strong> 図書館1階</p>
                                <p style="color: #555; "><strong>時間:</strong> 10:00 AM - 4:00 PM</p>
                                <button id="backToListButton" style="padding: 10px 20px; background-color: #007bff; color: #fff; border: none; border-radius: 5px; cursor: pointer;">図書館の企画一覧に戻る</button>
                            </div>
                        `;
                        break;
                        case 'ウェルカム！70周年記念ゲート':
                            facilityDetails.innerHTML = `
                                <div style="padding: 20px; padding-bottom: 40px; background-color: #f9f9f9; border-radius: 10px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);">
                                    <div style="display: flex; align-items: center; margin-bottom: 15px;">
                                        <img src="img/halloween-4585684_1280.jpg" alt="企画F" style="width: 100px; height: 100px; border-radius: 10px; margin-right: 15px;">
                                        <div>
                                            <h3 style="color: #333; margin: 0;">瞑想の広場</h3>
                                            <p style="color: #555; margin: 0; "><strong>待ち時間:</strong> ${waitingTime}</p>
                                        </div>
                                    </div>
                                    <p style="color: #555;">正門を入ってすぐに見える、狭山市市政70周年を祝う特別なゲート。フォトスポットとしてもぴったり！思い出に残る写真をここで撮ろう。</p>
                                    <p style="color: #26608c; font-weight: bold; font-size: 120%;"><strong>企画開催場所と時間</strong></p>
                                    <p style="color: #555; "><strong>場所:</strong> 図書館2階</p>
                                    <p style="color: #555; "><strong>時間:</strong> 11:00 AM - 5:00 PM</p>
                                    <button id="backToListButton" style="padding: 10px 20px; background-color: #007bff; color: #fff; border: none; border-radius: 5px; cursor: pointer;">図書館の企画一覧に戻る</button>
                                </div>
                            `;
                            break;
                            case 'カボチャ提灯のバス停':
                                facilityDetails.innerHTML = `
                                    <div style="padding: 20px; padding-bottom: 40px; background-color: #f9f9f9; border-radius: 10px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);">
                                        <div style="display: flex; align-items: center; margin-bottom: 15px;">
                                            <img src="img/halloween-4585684_1280.jpg" alt="企画F" style="width: 100px; height: 100px; border-radius: 10px; margin-right: 15px;">
                                            <div>
                                                <h3 style="color: #333; margin: 0;">西武文理バス停</h3>
                                                <p style="color: #555; margin: 0; "><strong>待ち時間:</strong> ${waitingTime}</p>
                                            </div>
                                        </div>
                                        <p style="color: #555;">バス停にはたくさんのカボチャ提灯がずらり！ハロウィン気分満点のディスプレイがあなたをお出迎え。ユニークなカボチャと一緒に記念撮影を楽しもう。</p>
                                        <p style="color: #26608c; font-weight: bold; font-size: 120%;"><strong>企画開催場所と時間</strong></p>
                                        <p style="color: #555; "><strong>場所:</strong> 図書館2階</p>
                                        <p style="color: #555; "><strong>時間:</strong> 11:00 AM - 5:00 PM</p>
                                        <button id="backToListButton" style="padding: 10px 20px; background-color: #007bff; color: #fff; border: none; border-radius: 5px; cursor: pointer;">図書館の企画一覧に戻る</button>
                                    </div>
                                `;
                                break;
                                case 'ハロウィンキッチンカーフォトスポット':
                                    facilityDetails.innerHTML = `
                                        <div style="padding: 20px; padding-bottom: 40px; background-color: #f9f9f9; border-radius: 10px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);">
                                            <div style="display: flex; align-items: center; margin-bottom: 15px;">
                                                <img src="img/halloween-4585684_1280.jpg" alt="企画F" style="width: 100px; height: 100px; border-radius: 10px; margin-right: 15px;">
                                                <div>
                                                    <h3 style="color: #333; margin: 0;">中学棟中庭</h3>
                                                    <p style="color: #555; margin: 0; "><strong>待ち時間:</strong> ${waitingTime}</p>
                                                </div>
                                            </div>
                                            <p style="color: #555;"> キッチンカーの近くには煌びやかなフォトスポットが登場。ハロウィンの雰囲気に浸りながら、映える一枚をここでゲットしよう！</p>
                                            <p style="color: #26608c; font-weight: bold; font-size: 120%;"><strong>企画開催場所と時間</strong></p>
                                            <p style="color: #555; "><strong>場所:</strong> 図書館2階</p>
                                            <p style="color: #555; "><strong>時間:</strong> 11:00 AM - 5:00 PM</p>
                                            <button id="backToListButton" style="padding: 10px 20px; background-color: #007bff; color: #fff; border: none; border-radius: 5px; cursor: pointer;">図書館の企画一覧に戻る</button>
                                        </div>
                                    `;
                                    break;
                                    case '幽霊のいる人工芝グラウンド':
                                        facilityDetails.innerHTML = `
                                            <div style="padding: 20px; padding-bottom: 40px; background-color: #f9f9f9; border-radius: 10px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);">
                                                <div style="display: flex; align-items: center; margin-bottom: 15px;">
                                                    <img src="img/halloween-4585684_1280.jpg" alt="企画F" style="width: 100px; height: 100px; border-radius: 10px; margin-right: 15px;">
                                                    <div>
                                                        <h3 style="color: #333; margin: 0;">総合グラウンド</h3>
                                                        <p style="color: #555; margin: 0; "><strong>待ち時間:</strong> ${waitingTime}</p>
                                                    </div>
                                                </div>
                                                <p style="color: #555;"> ここは立ち入り禁止！人工芝グラウンドには幽霊が出没中とのウワサも…。ハロウィンならではのゾクゾク体験をお楽しみください。</p>
                                                <p style="color: #26608c; font-weight: bold; font-size: 120%;"><strong>企画開催場所と時間</strong></p>
                                                <p style="color: #555; "><strong>場所:</strong> 図書館2階</p>
                                                <p style="color: #555; "><strong>時間:</strong> 11:00 AM - 5:00 PM</p>
                                                <button id="backToListButton" style="padding: 10px 20px; background-color: #007bff; color: #fff; border: none; border-radius: 5px; cursor: pointer;">図書館の企画一覧に戻る</button>
                                            </div>
                                        `;
                                        break;
                                        case 'オレンジに染まるハロウィンステージ':
                                        facilityDetails.innerHTML = `
                                            <div style="padding: 20px; padding-bottom: 40px; background-color: #f9f9f9; border-radius: 10px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);">
                                                <div style="display: flex; align-items: center; margin-bottom: 15px;">
                                                    <img src="img/halloween-4585684_1280.jpg" alt="企画F" style="width: 100px; height: 100px; border-radius: 10px; margin-right: 15px;">
                                                    <div>
                                                        <h3 style="color: #333; margin: 0;">高校棟中庭</h3>
                                                        <p style="color: #555; margin: 0; "><strong>待ち時間:</strong> ${waitingTime}</p>
                                                    </div>
                                                </div>
                                                <p style="color: #555;"> 高校中庭のステージ広場はハロウィンパーティー会場！オレンジ色に飾られたパーティーにみんなで参加して、一緒に楽しもう！</p>
                                                <p style="color: #26608c; font-weight: bold; font-size: 120%;"><strong>企画開催場所と時間</strong></p>
                                                <p style="color: #555; "><strong>場所:</strong> 図書館2階</p>
                                                <p style="color: #555; "><strong>時間:</strong> 11:00 AM - 5:00 PM</p>
                                                <button id="backToListButton" style="padding: 10px 20px; background-color: #007bff; color: #fff; border: none; border-radius: 5px; cursor: pointer;">図書館の企画一覧に戻る</button>
                                            </div>
                                        `;
                                        break;
                                        case 'コドラボ WONDER KIDS LABO WORKSHOP：ひかるクラゲのLEDランタン':
                                            facilityDetails.innerHTML = `
                                                <div style="padding: 20px; padding-bottom: 40px; background-color: #f9f9f9; border-radius: 10px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);">
                                                    <div style="display: flex; align-items: center; margin-bottom: 15px;">
                                                        <img src="img/halloween-4585684_1280.jpg" alt="企画F" style="width: 100px; height: 100px; border-radius: 10px; margin-right: 15px;">
                                                        <div>
                                                            <h3 style="color: #333; margin: 0;">コドラボ WONDER KIDS LABO WORKSHOP：ひかるクラゲのLEDランタン</h3>
                                                            <p style="color: #555; margin: 0; "><strong>待ち時間:</strong> ${waitingTime}</p>
                                                        </div>
                                                    </div>
                                                    <p style="color: #555;"> 高校中庭のステージ広場はハロウィンパーティー会場！オレンジ色に飾られたパーティーにみんなで参加して、一緒に楽しもう！</p>
                                                    <p style="color: #26608c; font-weight: bold; font-size: 120%;"><strong>企画開催場所と時間</strong></p>
                                                    <p style="color: #555; "><strong>場所:</strong> 図書館2階</p>
                                                    <p style="color: #555; "><strong>時間:</strong> 11:00 AM - 5:00 PM</p>
                                                    <button id="backToListButton" style="padding: 10px 20px; background-color: #007bff; color: #fff; border: none; border-radius: 5px; cursor: pointer;">図書館の企画一覧に戻る</button>
                                                </div>
                                            `;
                                            break;
                    default:
                        facilityDetails.innerHTML = `<p>企画の詳細情報が見つかりません。</p>`;
                }

                // 企画リストを非表示にして、企画詳細を表示
                eventList.style.display = 'none';
                facilityDetails.style.display = 'block';

                // 履歴に追加
                history.pushState({ eventName: eventName }, null, `#${eventName}`);
            });
        }
    });

    // ブラウザのバックボタンで戻った時の処理
    window.addEventListener('popstate', function (event) {
        if (event.state && event.state.eventName) {
            const eventName = event.state.eventName;
            getWaitingTime(eventName).then(waitingTime => {
                switch (eventName) {
                    case '企画A':
                        facilityDetails.innerHTML = `
                            <div style="padding: 20px; padding-bottom: 40px; background-color: #f9f9f9; border-radius: 10px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);">
                                <div style="display: flex; align-items: center; margin-bottom: 15px;">
                                    <img src="img/halloween-4585684_1280.jpg" alt="企画A" style="width: 100px; height: 100px; border-radius: 10px; margin-right: 15px;">
                                    <div>
                                        <h3 style="color: #333; margin: 0;">企画A</h3>
                                        <p style="color: #555; margin: 0; "><strong>待ち時間:</strong> ${waitingTime}</p>
                                    </div>
                                </div>
                                <p style="color: #555;">これは高校棟の企画Aの詳細です。面白いアクティビティがあります！</p>
                                <p style="color: #26608c; font-weight: bold; font-size: 120%;"><strong>企画開催場所と時間</strong></p>
                                <p style="color: #555; "><strong>場所:</strong> 高校棟1階</p>
                                <p style="color: #555; "><strong>時間:</strong> 10:00 AM - 4:00 PM</p>
                                <button id="backToListButton" style="padding: 10px 20px; background-color: #007bff; color: #fff; border: none; border-radius: 5px; cursor: pointer;">高校棟の企画一覧に戻る</button>
                            </div>
                        `;
                        break;
                    case '企画B':
                        facilityDetails.innerHTML = `
                            <div style="padding: 20px; padding-bottom: 40px; background-color: #f9f9f9; border-radius: 10px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);">
                                <div style="display: flex; align-items: center; margin-bottom: 15px;">
                                    <img src="img/halloween-4585684_1280.jpg" alt="企画B" style="width: 100px; height: 100px; border-radius: 10px; margin-right: 15px;">
                                    <div>
                                        <h3 style="color: #333; margin: 0;">企画B</h3>
                                        <p style="color: #555; margin: 0; "><strong>待ち時間:</strong> ${waitingTime}</p>
                                    </div>
                                </div>
                                <p style="color: #555;">これは高校棟の企画Bの詳細です。興味深い内容が盛りだくさんです！</p>
                                <p style="color: #26608c; font-weight: bold; font-size: 120%;"><strong>企画開催場所と時間</strong></p>
                                <p style="color: #555; "><strong>場所:</strong> 高校棟2階</p>
                                <p style="color: #555; "><strong>時間:</strong> 11:00 AM - 5:00 PM</p>
                                <button id="backToListButton" style="padding: 10px 20px; background-color: #007bff; color: #fff; border: none; border-radius: 5px; cursor: pointer;">高校棟の企画一覧に戻る</button>
                            </div>
                        `;
                        break;
                    case '企画C':
                        facilityDetails.innerHTML = `
                            <div style="padding: 20px; padding-bottom: 40px; background-color: #f9f9f9; border-radius: 10px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);">
                                <div style="display: flex; align-items: center; margin-bottom: 15px;">
                                    <img src="img/halloween-4585684_1280.jpg" alt="企画C" style="width: 100px; height: 100px; border-radius: 10px; margin-right: 15px;">
                                    <div>
                                        <h3 style="color: #333; margin: 0;">企画C</h3>
                                        <p style="color: #555; margin: 0; "><strong>待ち時間:</strong> ${waitingTime}</p>
                                    </div>
                                </div>
                                <p style="color: #555;">体育館の企画Cの詳細情報です。体を動かす楽しい企画です！</p>
                                <p style="color: #26608c; font-weight: bold; font-size: 120%;"><strong>企画開催場所と時間</strong></p>
                                <p style="color: #555; "><strong>場所:</strong> 体育館</p>
                                <p style="color: #555; "><strong>時間:</strong> 9:00 AM - 3:00 PM</p>
                                <button id="backToListButton" style="padding: 10px 20px; background-color: #007bff; color: #fff; border: none; border-radius: 5px; cursor: pointer;">高校三年生棟の企画一覧に戻る</button>
                            </div>
                        `;
                        break;
                    case '企画D':
                        facilityDetails.innerHTML = `
                            <div style="padding: 20px; padding-bottom: 40px; background-color: #f9f9f9; border-radius: 10px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);">
                                <div style="display: flex; align-items: center; margin-bottom: 15px;">
                                    <img src="img/halloween-4585684_1280.jpg" alt="企画D" style="width: 100px; height: 100px; border-radius: 10px; margin-right: 15px;">
                                    <div>
                                        <h3 style="color: #333; margin: 0;">企画D</h3>
                                        <p style="color: #555; margin: 0; "><strong>待ち時間:</strong> ${waitingTime}</p>
                                    </div>
                                </div>
                                <p style="color: #555;">体育館の企画Dの詳細です。全力で楽しめるイベントです！</p>
                                <p style="color: #26608c; font-weight: bold; font-size: 120%;"><strong>企画開催場所と時間</strong></p>
                                <p style="color: #555; "><strong>場所:</strong> 体育館</p>
                                <p style="color: #555; "><strong>時間:</strong> 10:00 AM - 4:00 PM</p>
                                <button id="backToListButton" style="padding: 10px 20px; background-color: #007bff; color: #fff; border: none; border-radius: 5px; cursor: pointer;">高校三年生棟の企画一覧に戻る</button>
                            </div>
                        `;
                        break;
                    case '企画E':
                        facilityDetails.innerHTML = `
                            <div style="padding: 20px; padding-bottom: 40px; background-color: #f9f9f9; border-radius: 10px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);">
                                <div style="display: flex; align-items: center; margin-bottom: 15px;">
                                    <img src="img/halloween-4585684_1280.jpg" alt="企画E" style="width: 100px; height: 100px; border-radius: 10px; margin-right: 15px;">
                                    <div>
                                        <h3 style="color: #333; margin: 0;">企画E</h3>
                                        <p style="color: #555; margin: 0; "><strong>待ち時間:</strong> ${waitingTime}</p>
                                    </div>
                                </div>
                                <p style="color: #555;">図書館の企画Eの詳細です。知識を深めることができます！</p>
                                <p style="color: #26608c; font-weight: bold; font-size: 120%;"><strong>企画開催場所と時間</strong></p>
                                <p style="color: #555; "><strong>場所:</strong> 図書館1階</p>
                                <p style="color: #555; "><strong>時間:</strong> 10:00 AM - 4:00 PM</p>
                                <button id="backToListButton" style="padding: 10px 20px; background-color: #007bff; color: #fff; border: none; border-radius: 5px; cursor: pointer;">図書館の企画一覧に戻る</button>
                            </div>
                        `;
                        break;
                    case '企画F':
                        facilityDetails.innerHTML = `
                            <div style="padding: 20px; padding-bottom: 40px; background-color: #f9f9f9; border-radius: 10px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);">
                                <div style="display: flex; align-items: center; margin-bottom: 15px;">
                                    <img src="img/halloween-4585684_1280.jpg" alt="企画F" style="width: 100px; height: 100px; border-radius: 10px; margin-right: 15px;">
                                    <div>
                                        <h3 style="color: #333; margin: 0;">企画F</h3>
                                        <p style="color: #555; margin: 0; "><strong>待ち時間:</strong> ${waitingTime}</p>
                                    </div>
                                </div>
                                <p style="color: #555;">図書館の企画Fの詳細です。楽しい読書体験が待っています！</p>
                                <p style="color: #26608c; font-weight: bold; font-size: 120%;"><strong>企画開催場所と時間</strong></p>
                                <p style="color: #555; "><strong>場所:</strong> 図書館2階</p>
                                <p style="color: #555; "><strong>時間:</strong> 11:00 AM - 5:00 PM</p>
                                <button id="backToListButton" style="padding: 10px 20px; background-color: #007bff; color: #fff; border: none; border-radius: 5px; cursor: pointer;">図書館の企画一覧に戻る</button>
                            </div>
                        `;
                        break;
                    default:
                        facilityDetails.innerHTML = `<p>企画の詳細情報が見つかりません。</p>`;
                }

                // 企画リストを非表示にして、企画詳細を表示
                eventList.style.display = 'none';
                facilityDetails.style.display = 'block';
            });
        } else {
            // 初期状態に戻す処理
            facilityDetails.style.display = 'none';
            eventList.style.display = 'block';
        }
    });
});

// 待ち時間を取得する関数
function getWaitingTime(eventName) {
    const docRef = doc(db, 'Wating', eventName);
    return getDoc(docRef).then((docSnap) => {
        if (docSnap.exists()) {
            const data = docSnap.data();
            const hours = data.hour || 0;
            const minutes = data.min || 0;
            return `${hours}時間 ${minutes}分`;
        } else {
            return '待ち時間の情報がありません。';
        }
    }).catch((error) => {
        console.error('エラー:', error);
        return '待ち時間の取得中にエラーが発生しました。';
    });
}

// 企画詳細から企画一覧に戻るボタンのクリック時の処理
document.addEventListener('click', function (event) {
    if (event.target && event.target.id === 'backToListButton') {
        const facility = facilityName.textContent;
        facilityDetails.style.display = 'none';
        eventList.style.display = 'block';

        // 企画リストを表示する関数を呼び出す
        renderEventListForFacility(facility);
    }
});


let isDragging = false;
let startY = 0;
let startHeight = 0;

const dragBar = document.getElementById('dragBar');
// const bottomSheet = document.getElementById('bottomSheet'); // bottomSheet の要素を取得

// マウスイベントによる開閉
dragBar.addEventListener('mousedown', function (e) {
    isDragging = true;
    startY = e.clientY;
    startHeight = bottomSheet.offsetHeight;
    document.body.style.cursor = 'ns-resize'; // ドラッグ中のカーソル
    bottomSheet.style.transition = 'none'; // ドラッグ中はトランジションを無効化
});

document.addEventListener('mousemove', function (e) {
    if (!isDragging) return;
    const deltaY = e.clientY - startY;
    const newHeight = Math.max(startHeight - deltaY, 100); // 最小高さを100pxに設定
    bottomSheet.style.height = newHeight + 'px';
});

document.addEventListener('mouseup', function () {
    if (isDragging) {
        isDragging = false;
        document.body.style.cursor = 'default'; // カーソルを元に戻す
        bottomSheet.style.transition = 'height 0.3s ease'; // ドラッグ終了後にトランジションを再度有効化
    }
});

// タッチイベントによる開閉
dragBar.addEventListener('touchstart', function (e) {
    isDragging = true;
    startY = e.touches[0].clientY;
    startHeight = bottomSheet.offsetHeight;
    bottomSheet.style.transition = 'none'; // ドラッグ中はトランジションを無効化
    e.preventDefault(); // スクロールを防止

});

document.addEventListener('touchmove', function (e) {
    if (!isDragging) return;
    const deltaY = e.touches[0].clientY - startY;
    const newHeight = Math.max(startHeight - deltaY, 100); // 最小高さを100pxに設定
    bottomSheet.style.height = newHeight + 'px';
    e.preventDefault(); // スクロールを防止
});

document.addEventListener('touchend', function () {
    if (isDragging) {
        isDragging = false;
        bottomSheet.style.transition = 'height 0.3s ease'; // ドラッグ終了後にトランジションを再度有効化
        e.preventDefault();   //ここでもスクロール防止
    }
});

            // ホームボタンのクリック時の処理
            homeButton.addEventListener('click', function () {
                facilityName.style.display = 'none';
                facilityDetails.style.display = 'none';
                eventList.innerHTML = `
   <h3 style="font-size: 1.8rem; color: #ff8c00; text-align: left; border-bottom: 2px solid #ff8c00; padding-bottom: 10px;">使い方や表示内容</h3>
    <p style="font-size: 1.1rem; line-height: 1.8; color: #363636; text-align: justify;">
      <strong style="font-size: 1.2rem;">西武学園文理 × 狭山市 ハロウィンイベントへようこそ！</strong>
      <br><br>
      一年に一度だけ、学校が魔法に包まれる夜がやってきました！この特別なマップを使って、あなたもハロウィンのワクワクする冒険に出かけましょう。地図上の施設をクリックするだけで、
      そこで繰り広げられている企画やイベントの詳細をチェックできます。<br>
      お気に入りのイベントを選んで、さらに詳しい情報をゲットしてみてください！
      <br><br>
      さらに、リアルタイムで更新される待ち時間情報を活用すれば、ストレスなくスムーズに楽しめます。
      赤い三角のマークが、魔法の扉、つまり各施設の入り口を示しています。どこへ行こうか迷うのも楽しいですよね！
      <br></p>
<p style="font-size: 1.1rem; line-height: 1.8; color: #363636; text-align: justify;"><strong style="font-size: 1.2rem;">
      さあ、心躍るハロウィンの冒険へ踏み出しましょう！<br>
      この夜、あなたを待っているのは何でしょうか？驚きと楽しさに満ちたひとときを、思う存分味わってください。</strong></p>
<p style="font-size: 0.7rem; line-height: 1.8; color: #757474; text-align: justify;">
      これは、ウェブ上で閲覧可能なハロウィンイベントマップの案内です。狭山市と西武学園の合同ハロウインイベントのために開発されました。
    </p>
`; 
                bottomSheet.classList.add('expanded'); // ホームボタンを押したときにボトムシートを展開
            });

            // 最初の画面でホームの内容を表示
            document.addEventListener('DOMContentLoaded', function() {
                facilityName.style.display = 'none';
                facilityDetails.style.display = 'none';
                eventList.innerHTML = `
   <h3 style="font-size: 1.8rem; color: #ff8c00; text-align: left; border-bottom: 2px solid #ff8c00; padding-bottom: 10px;">使い方や表示内容</h3>
    <p style="font-size: 1.1rem; line-height: 1.8; color: #363636; text-align: justify;">
      <strong style="font-size: 1.2rem;">西武学園文理 × 狭山市 ハロウィンイベントへようこそ！</strong>
      <br><br>
      一年に一度だけ、学校が魔法に包まれる夜がやってきました！この特別なマップを使って、あなたもハロウィンのワクワクする冒険に出かけましょう。地図上の施設をクリックするだけで、
      そこで繰り広げられている企画やイベントの詳細をチェックできます。<br>
      お気に入りのイベントを選んで、さらに詳しい情報をゲットしてみてください！
      <br><br>
      さらに、リアルタイムで更新される待ち時間情報を活用すれば、ストレスなくスムーズに楽しめます。
      赤い三角のマークが、魔法の扉、つまり各施設の入り口を示しています。どこへ行こうか迷うのも楽しいですよね！
      <br></p>
<p style="font-size: 1.1rem; line-height: 1.8; color: #363636; text-align: justify;"><strong style="font-size: 1.2rem;">
      さあ、心躍るハロウィンの冒険へ踏み出しましょう！<br>
      この夜、あなたを待っているのは何でしょうか？驚きと楽しさに満ちたひとときを、思う存分味わってください。</strong></p>
<p style="font-size: 0.7rem; line-height: 1.8; color: #757474; text-align: justify;">
      これは、ウェブ上で閲覧可能なハロウィンイベントマップの案内です。狭山市と西武学園の合同ハロウインイベントのために開発されました。
    </p>
`; 
                bottomSheet.classList.add('expanded'); // 最初の画面でボトムシートを展開
            });


        // 企画一覧ボタンのクリック時の処理
        eventListButton.addEventListener('click', function () {
            facilityName.textContent = '企画一覧';
            facilityDetails.textContent = '';
            

                eventList.innerHTML = `
                <h3 style="font-size: 1.8em; color: #2c3e50; margin-bottom: 15px; border-left: 5px solid #2980b9; padding-left: 10px;">高校棟の企画一覧</h3>
                <ul id="eventListHighSchoolAll" style="list-style: none; padding: 0; margin: 0;"></ul>
                <ul id="eventListHighSchoolAll2" style="list-style: none; padding: 0; margin: 0;"></ul>
                
            `;  // 後で使用するためにIDを設定

            // 企画Aの待ち時間を取得して表示
            getWaitingTime('企画A').then(waitingTime => {
                document.getElementById('eventListHighSchoolAll').innerHTML += `
                    <li>
                        <div style="display: flex; flex-direction: column; box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2); padding: 10px; border-radius: 5px; background-color: #fff; margin-bottom: 10px;">
                            <div style="display: flex; align-items: center;">
                                <img src="img/halloween-4585684_1280.jpg" alt="Event 1" width="100" style="margin-right: 10px; border-radius: 5px;"/>
                                <span style="font-size: 1.2em; font-weight: bold;">企画A</span>
                            </div>
                            <span style="font-size: 1.1em; color: #333;">待ち時間: ${waitingTime}</span>
                        </div>
                    </li>`;
            });

            // 企画Bの待ち時間を取得して表示
            getWaitingTime('企画B').then(waitingTime => {
                document.getElementById('eventListHighSchoolAll').innerHTML += `
                    <li>
                        <div style="display: flex; flex-direction: column; box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2); padding: 10px; border-radius: 5px; background-color: #fff; margin-bottom: 10px;">
                            <div style="display: flex; align-items: center;">
                                <img src="img/halloween-4585684_1280.jpg" alt="Event 2" width="100" style="margin-right: 10px; border-radius: 5px;"/>
                                <span style="font-size: 1.2em; font-weight: bold;">企画B</span>
                            </div>
                            <span style="font-size: 1.1em; color: #333;">待ち時間: ${waitingTime}</span>
                        </div>
                    </li>`;
            });
            
        });




        // ピンを立てる
        const pin4 = new ol.Feature({
            geometry: new ol.geom.Point(ol.proj.fromLonLat([139.41716, 35.89033])),
        });
        pin4.setStyle(new ol.style.Style({
           
            text: new ol.style.Text({
                text: '正門',
                font: 'bold 20px Calibri,sans-serif', // 文字を大きくする
                fill: new ol.style.Fill({
                    color: '#000',
                }),
                stroke: new ol.style.Stroke({
                    color: '#fff',
                    width: 4,
                }),
            }),
        }));
        const pinLayer4 = new ol.layer.Vector({
            source: new ol.source.Vector({
                features: [pin4],
            }),
        });
        map.addLayer(pinLayer4);

        // // 画像を表示するためのレイヤーを作成
        // const imageLayer = new ol.layer.Vector({
        //     source: new ol.source.Vector({
        //         features: [
        //             new ol.Feature({
        //                 geometry: new ol.geom.Point(ol.proj.fromLonLat([139.41800, 35.89050])),
        //                 name: 'Image 1',
        //                 description: 'これは画像1の詳細です。',
        //                 imageUrl: 'img/halloween-4585684_1280.jpg'
        //             }),
        //             new ol.Feature({
        //                 geometry: new ol.geom.Point(ol.proj.fromLonLat([139.41900, 35.89100])),
        //                 name: 'Image 2',
        //                 description: 'これは画像2の詳細です。',
        //                 imageUrl: 'img/halloween-4585684_1280.jpg'
        //             })
        //         ]
        //     }),
        //     style: function (feature) {
        //         return new ol.style.Style({
        //             image: new ol.style.Icon({
        //                 src: feature.get('imageUrl'),
        //                 scale: 0.1, // 画像のサイズを調整
        //                 anchor: [0.5, 0.5]
        //             }),
        //             text: new ol.style.Text({
        //                 text: feature.get('name'),
        //                 font: 'bold 12px Calibri,sans-serif',
        //                 offsetY: -25,
        //                 fill: new ol.style.Fill({
        //                     color: '#000'
        //                 }),
        //                 stroke: new ol.style.Stroke({
        //                     color: '#fff',
        //                     width: 2
        //                 })
        //             })
        //         });
        //     }
        // });
        // map.addLayer(imageLayer);

        // // 画像をクリックした時の処理
        // map.on('singleclick', function (evt) {
        //     const clickedFeature = map.forEachFeatureAtPixel(evt.pixel, function (feature, layer) {
        //         if (layer === imageLayer) {
                   
        //             return feature;
        //         }
        //     });

        //     if (clickedFeature) {
        //         facilityDetails.innerHTML = '';
        //         eventList.innerHTML = '';
                        
        //         const name = clickedFeature.get('name');
        //         const description = clickedFeature.get('description');
        //         const imageUrl = clickedFeature.get('imageUrl');

        //         facilityName.textContent = name;
        //         facilityDetails.innerHTML = `
        //             <div style="padding: 20px; background-color: #f9f9f9; border-radius: 10px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);">
        //                 <img src="${imageUrl}" alt="${name}" style="width: 100%; height: auto; border-radius: 10px; margin-bottom: 15px;">
        //                 <p style="color: #555;">${description}</p>
        //             </div>
        //         `;
        //         bottomSheet.classList.add('expanded');
        //     }
        // });
