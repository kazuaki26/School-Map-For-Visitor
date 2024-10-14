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
    format: new ol.format.GeoJSON()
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

// const map = new ol.Map({
//     layers: [
//         new ol.layer.Tile({
//             source: new ol.source.XYZ({
//                 // MapTilerのタイルURL
//                 url: 'https://api.maptiler.com/maps/dataviz/{z}/{x}/{y}.png?key=yQkawE5XFo6tPXoFgf1w',
//             }),
//         }),
//     ],
//     target: 'map',
//     view: new ol.View({
//         center: ol.proj.fromLonLat([139.417877, 35.890846]), // 中心座標
//         zoom: 18.5,
//         rotation: 4.40708, // 地図を東向きに固定 (ラジアンで設定)
//     }),
// });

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
                    url: 'https://api.maptiler.com/data/725d787a-7b06-4de0-802b-c011f885fe68/features.json?key=yQkawE5XFo6tPXoFgf1w',
                    format: new ol.format.GeoJSON(),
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
            map.on('singleclick', function (evt) {
                const feature = map.forEachFeatureAtPixel(evt.pixel, function (feature, layer) {
                    if (layer === school || layer === High3) {
                        return feature;
                    }
                });

                if (feature) {
                    const facility = feature.get('name');
                    if (facility) {
                        facilityName.textContent = facility;

                        // 各施設の企画名と画像リストを表示
                        renderEventListForFacility(facility);

                        bottomSheet.classList.add('expanded');

                        // 履歴に追加
                        history.pushState({ facility: facility }, null, `#${facility}`);
                    }
                }
            });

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

            // 企画リストを表示する関数
            function renderEventListForFacility(facility) {
                switch (facility) {
                    case '高校棟':
                        eventList.innerHTML = `
                            <h3>高校棟の企画一覧</h3>
                            <ul id="eventListHighSchool"></ul>`;  // 後で使用するためにIDを設定

                        // 企画Aの待ち時間を取得して表示
                        getWaitingTime('企画A').then(waitingTime => {
                            document.getElementById('eventListHighSchool').innerHTML += `
                                <li>
                                    <div style="display: flex; flex-direction: column; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1); padding: 10px; border-radius: 5px; background-color: #fff; margin-bottom: 10px;">
                                        <div style="display: flex; align-items: center;">
                                            <img src="img/halloween-4585684_1280.jpg" alt="Event 1" width="100" style="margin-right: 10px; border-radius: 5px;"/>
                                            <span>企画A</span>
                                        </div>
                                        <span>待ち時間: ${waitingTime}</span>
                                    </div>
                                </li>`;
                        });

                        // 企画Bの待ち時間を取得して表示
                        getWaitingTime('企画B').then(waitingTime => {
                            document.getElementById('eventListHighSchool').innerHTML += `
                                <li>
                                    <div style="display: flex; flex-direction: column; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1); padding: 10px; border-radius: 5px; background-color: #fff; margin-bottom: 10px;">
                                        <div style="display: flex; align-items: center;">
                                            <img src="img/halloween-4585684_1280.jpg" alt="Event 2" width="100" style="margin-right: 10px; border-radius: 5px;"/>
                                            <span>企画B</span>
                                        </div>
                                        <span>待ち時間: ${waitingTime}</span>
                                    </div>
                                </li>`;
                        });

                        // 画面の中心を移動
                        map.getView().animate({
                            center: ol.proj.fromLonLat([139.41713, 35.89102]),
                            duration: 1000 // アニメーションの時間を1秒に設定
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

                        break;
                    case '高校三年生棟':
                        eventList.innerHTML = `
                            <h3>高校三年生棟の企画一覧</h3>
                            <ul id="eventListHighSchool"></ul>`;  // 後で使用するためにIDを設定

                        // 企画Cの待ち時間を取得して表示
                        getWaitingTime('企画C').then(waitingTime => {
                            document.getElementById('eventListHighSchool').innerHTML += `
                                <li>
                                    <div style="display: flex; flex-direction: column; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1); padding: 10px; border-radius: 5px; background-color: #fff; margin-bottom: 10px;">
                                        <div style="display: flex; align-items: center;">
                                            <img src="img/halloween-4585684_1280.jpg" alt="Event 1" width="100" style="margin-right: 10px; border-radius: 5px;"/>
                                            <span>企画C</span>
                                        </div>
                                        <span>待ち時間: ${waitingTime}</span>
                                    </div>
                                </li>`;
                        });

                        // 企画Dの待ち時間を取得して表示
                        getWaitingTime('企画D').then(waitingTime => {
                            document.getElementById('eventListHighSchool').innerHTML += `
                                <li>
                                    <div style="display: flex; flex-direction: column; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1); padding: 10px; border-radius: 5px; background-color: #fff; margin-bottom: 10px;">
                                        <div style="display: flex; align-items: center;">
                                            <img src="img/halloween-4585684_1280.jpg" alt="Event 2" width="100" style="margin-right: 10px; border-radius: 5px;"/>
                                            <span>企画D</span>
                                        </div>
                                        <span>待ち時間: ${waitingTime}</span>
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

                        break;
                    case '図書館':
                        eventList.innerHTML = `
                            <h3>図書館の企画一覧</h3>
                            <ul>
                                <li><img src="img/halloween-4585684_1280.jpg" alt="Event 5" width="100" /><span>企画E</span></li>
                                <li><img src="img/halloween-4585684_1280.jpg" alt="Event 6" width="100" /><span>企画F</span></li>
                            </ul>`;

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
                                text: '図書館',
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

                        break;
                    default:
                        eventList.innerHTML = `<p>企画情報がありません。</p>`;
                }
            }


            // // ホームボタンのクリック時の処理
            // homeButton.addEventListener('click', function () {
            //     facilityName.textContent = 'ホーム';
            //     facilityDetails.textContent = 'ここにホームの内容が表示されます。';
            //     eventList.innerHTML = ''; // 企画リストをリセット
            // });

            // // 企画一覧ボタンのクリック時の処理
            // eventListButton.addEventListener('click', function () {
            //     facilityName.textContent = '企画一覧';
            //     facilityDetails.textContent = '';
            //     eventList.innerHTML = `
            //         <h3>全施設の企画一覧</h3>
            //         <ul>
            //             <li><img src="event1.jpg" alt="Event 1" width="100" /><span>高校棟の企画A</span></li>
            //             <li><img src="event2.jpg" alt="Event 2" width="100" /><span>高校棟の企画B</span></li>
            //             <li><img src="event3.jpg" alt="Event 3" width="100" /><span>体育館の企画C</span></li>
            //             <li><img src="event4.jpg" alt="Event 4" width="100" /><span>体育館の企画D</span></li>
            //             <li><img src="event5.jpg" alt="Event 5" width="100" /><span>図書館の企画E</span></li>
            //             <li><img src="event6.jpg" alt="Event 6" width="100" /><span>図書館の企画F</span></li>
            //         </ul>`;
            // });

// 企画リスト内のアイテムがクリックされた時の処理　　ここ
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
                            <div style="padding: 20px; background-color: #f9f9f9; border-radius: 10px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);">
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
                            <h3>企画Bの詳細</h3>
                            <p>これは高校棟の企画Bの詳細です。興味深い内容が盛りだくさんです！</p>
                            <p><strong>待ち時間:</strong> ${waitingTime}</p>
                            <button id="backToListButton">高校棟の企画一覧に戻る</button>
                        `;
                        break;
                    case '企画C':
                        facilityDetails.innerHTML = `
                            <h3>企画Cの詳細</h3>
                            <p>体育館の企画Cの詳細情報です。体を動かす楽しい企画です！</p>
                            <p><strong>待ち時間:</strong> ${waitingTime}</p>
                            <button id="backToListButton">高校三年生棟の企画一覧に戻る</button>
                        `;
                        break;
                    case '企画D':
                        facilityDetails.innerHTML = `
                            <h3>企画Dの詳細</h3>
                            <p>体育館の企画Dの詳細です。全力で楽しめるイベントです！</p>
                            <p><strong>待ち時間:</strong> ${waitingTime}</p>
                            <button id="backToListButton">高校三年生棟の企画一覧に戻る</button>
                        `;
                        break;
                    case '企画E':
                        facilityDetails.innerHTML = `
                            <h3>企画Eの詳細</h3>
                            <p>図書館の企画Eの詳細です。知識を深めることができます！</p>
                            <p><strong>待ち時間:</strong> ${waitingTime}</p>
                            <button id="backToListButton">高校棟の企画一覧に戻る</button>
                        `;
                        break;
                    case '企画F':
                        facilityDetails.innerHTML = `
                            <h3>企画Fの詳細</h3>
                            <p>図書館の企画Fの詳細です。楽しい読書体験が待っています！</p>
                            <p><strong>待ち時間:</strong> ${waitingTime}</p>
                            <button id="backToListButton">高校棟の企画一覧に戻る</button>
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
                            <div style="padding: 20px; background-color: #f9f9f9; border-radius: 10px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);">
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
                            <h3>企画Bの詳細</h3>
                            <p>これは高校棟の企画Bの詳細です。興味深い内容が盛りだくさんです！</p>
                            <p><strong>待ち時間:</strong> ${waitingTime}</p>
                            <button id="backToListButton">高校棟の企画一覧に戻る</button>
                        `;
                        break;
                    case '企画C':
                        facilityDetails.innerHTML = `
                            <h3>企画Cの詳細</h3>
                            <p>体育館の企画Cの詳細情報です。体を動かす楽しい企画です！</p>
                            <p><strong>待ち時間:</strong> ${waitingTime}</p>
                            <button id="backToListButton">高校三年生棟の企画一覧に戻る</button>
                        `;
                        break;
                    case '企画D':
                        facilityDetails.innerHTML = `
                            <h3>企画Dの詳細</h3>
                            <p>体育館の企画Dの詳細です。全力で楽しめるイベントです！</p>
                            <p><strong>待ち時間:</strong> ${waitingTime}</p>
                            <button id="backToListButton">高校三年生棟の企画一覧に戻る</button>
                        `;
                        break;
                    case '企画E':
                        facilityDetails.innerHTML = `
                            <h3>企画Eの詳細</h3>
                            <p>図書館の企画Eの詳細です。知識を深めることができます！</p>
                            <p><strong>待ち時間:</strong> ${waitingTime}</p>
                            <button id="backToListButton">高校棟の企画一覧に戻る</button>
                        `;
                        break;
                    case '企画F':
                        facilityDetails.innerHTML = `
                            <h3>企画Fの詳細</h3>
                            <p>図書館の企画Fの詳細です。楽しい読書体験が待っています！</p>
                            <p><strong>待ち時間:</strong> ${waitingTime}</p>
                            <button id="backToListButton">高校棟の企画一覧に戻る</button>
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
    }
});

            // ホームボタンのクリック時の処理
        homeButton.addEventListener('click', function () {
            facilityName.textContent = 'ホーム';
            facilityDetails.textContent = 'ここにホームの内容が表示されます。';
            eventList.innerHTML = ''; // 企画リストをリセット
        });

        // 企画一覧ボタンのクリック時の処理
        eventListButton.addEventListener('click', function () {
            facilityName.textContent = '企画一覧';
            facilityDetails.textContent = '';
            eventList.innerHTML = `
                <h3>全施設の企画一覧</h3>
                <ul>
                    <li>高校棟の企画A</li>
                    <li>高校棟の企画B</li>
                    <li>体育館の企画C</li>
                    <li>体育館の企画D</li>
                    <li>図書館の企画E</li>
                    <li>図書館の企画F</li>
                </ul>`;
        });