import { initializeApp } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-app.js";
import { getFirestore, doc, getDoc, query, collection, getDocs, where } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-firestore.js";
import { facilities  } from "./data/index.js";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBY1basNBGXl4kJuBLe6jdLDHZVjcQWTVQ",
  authDomain: "halloween-wating-time-event.firebaseapp.com",
  projectId: "halloween-wating-time-event",
  storageBucket: "halloween-wating-time-event.appspot.com",
  messagingSenderId: "947581917836",
  appId: "1:947581917836:web:75b2f9b6d204871f6cf9a9"
};

// Constants for repeated values
const EVENT_LIST_STYLE = 'list-style: none; padding: 0; margin: 0;';
const EVENT_ITEM_STYLE = 'display: flex; flex-direction: column; box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2); padding: 10px; border-radius: 5px; background-color: #fff; margin-bottom: 10px;';
const EVENT_IMAGE_STYLE = 'margin-right: 10px; border-radius: 5px;';
const EVENT_TITLE_STYLE = 'font-size: 1.2em; font-weight: bold;';
const EVENT_WAITING_TIME_STYLE = 'font-size: 1.1em; color: #333;';


// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
const db = getFirestore(app);

const map = new ol.Map({
    layers: [
        new ol.layer.Tile({
            source: new ol.source.XYZ({
                // MapTilerのタイルURL
                url: 'https://api.maptiler.com/maps/dataviz/{z}/{x}/{y}.png?key=tqVzqU16MSX3nFIngcSj',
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
    { coords: [139.41763, 35.88977], rotation: 0 },
    { coords: [139.41784, 35.89031], rotation: Math.PI / 4 },
    { coords: [139.41892, 35.89152], rotation: Math.PI / 2 },
    { coords: [139.41855, 35.89154], rotation: Math.PI / 3 },
    { coords: [139.41886, 35.89131], rotation: Math.PI / 6 },
    { coords: [139.41907, 35.89188], rotation: Math.PI / 8 },
    { coords: [139.41918, 35.89187], rotation: Math.PI / 5 }
];

let currentPinLayer = null;


// Function to create a spinner modal
function createSpinnerModal() {
    const modal = document.createElement('div');
    modal.id = 'spinnerModal';

    const spinner = document.createElement('div');
    spinner.id = 'spinner';

    modal.appendChild(spinner);
    return modal;
}

function parseWaitingTime(docSnap) {
    if (docSnap) {
        const data = docSnap.data();
        const hours = data.hour || 0;
        const minutes = data.min || 0;
        return `${hours}時間 ${minutes}分`;
    } else {
        return '待ち時間の情報がありません。';
    }
}

// 待ち時間を取得する関数
async function getWaitingTime(eventName) {
    const docRef = doc(db, 'Wating', eventName);
    return getDoc(docRef).then((docSnap) => {
        if (docSnap.exists()) {
            return parseWaitingTime(docSnap);
        } else {
            return '待ち時間の情報がありません。';
        }
    }).catch((error) => {
        console.error('エラー:', error);
        return '待ち時間の取得中にエラーが発生しました。';
    });
}

async function getWaitingTimes(eventNames) {
    const q = query(collection(db, "Wating"), where("__name__", "in", eventNames));
    return await getDocs(q);
}

// function to create all events list
async function _createEventList(facilityId, events, isAll) {
    const facilityList = document.createElement('div');
    facilityList.innerHTML = `
        <h3 style="font-size: 1.8em; color: #2c3e50; margin-bottom: 15px; border-left: 5px solid #2980b9; padding-left: 10px;">${facilityId}の企画一覧</h3>
        <ul id="eventList" style="${EVENT_LIST_STYLE}"></ul>`;

    const mapButton = document.createElement('button');
    mapButton.id = `showFloorMapButton_${facilityId}`;
    mapButton.style = `
        padding: 10px 20px;
        background-color: #007bff;
        color: #fff;
        border: none;
        border-radius: 5px;
        cursor: pointer;
        margin-top: 15px;`;

    mapButton.textContent = 'フロアマップを表示';

    facilityList.appendChild(mapButton);

    // attach map to mapButton
    createModal(facilityId, mapButton);

    // Show spinner while loading data
    const spinnerModal = createSpinnerModal();
    document.body.appendChild(spinnerModal);

    // 企画のリストから eventListItem を作成
    const eventNames = events.map(event => event.id);
    const waitingDocs = await getWaitingTimes(eventNames);

    for (const event of events) {
        const waitingTime = parseWaitingTime(waitingDocs.docs.find(doc => doc.id === event.id));
        facilityList.appendChild(createEventListItem(facilityId, event, waitingTime, isAll));
    }

    // Hide spinner after loading data
    document.body.removeChild(spinnerModal);

    return facilityList;
}

// Function to create event list
async function createEventList(facilityId) {
    const facility = facilities[facilityId];
    let events = facility && facility.events || null;

    // Clear the eventList
    eventList.replaceChildren();

    if (events !== null) {
        eventList.appendChild(await _createEventList(facilityId, events));
    } else {
        // TODO: this is bit hacky, but it works for now
        // The eventList eventListener catches the clicks to map button, removing for now
        for (const key in facilities) {
            if (facilities[key].events) {
                eventList.appendChild(await _createEventList(key, facilities[key].events, true));
            }
        }
    }

    eventList.style.display = 'block';
    facilityDetails.style.display = 'none';
}

// Function to create event list item
function createEventListItem(facility, event, waitingTime, isAll) {
    const listItem = document.createElement('li');
    listItem.style.listStyle = 'none';
    listItem.innerHTML = `
        <div style="${EVENT_ITEM_STYLE}">
            <div style="display: flex; align-items: center;">
                <img src="${event.img}" alt="${event.id}" width="100" style="${EVENT_IMAGE_STYLE}"/>
                <span style="${EVENT_TITLE_STYLE}">${event.title}</span>
            </div>
            <span style="${EVENT_WAITING_TIME_STYLE}">待ち時間: ${waitingTime}</span>
        </div>`;

    listItem.addEventListener('click', async () => {
        await createEventDetail(facility, event, waitingTime, isAll);
    });

    return listItem;
}

async function createEventDetail(facility, event, time, isAll) {
    const waitingTime = time ? time : await getWaitingTime(event.id);
    const eventName = event.id;

    // clean up the facilityDetails
    facilityDetails.replaceChildren();
    const eventDetail = document.createElement('div');
    eventDetail.style = `
        padding: 20px;
        padding-bottom: 40px;
        background-color: #f9f9f9;
        border-radius: 10px;
        box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
    `;
    eventDetail.innerHTML = `
        <div style="display: flex; align-items: center; margin-bottom: 15px;">
            <img src="${event.img}" alt="${eventName}" style="width: 100px; height: 100px; border-radius: 10px; margin-right: 15px;">
            <div>
                <h3 style="color: #333; margin: 0;">${eventName}</h3>
                <p style="color: #0a0f1f; margin: 0; "><strong>待ち時間:</strong> ${waitingTime}</p>
            </div>
        </div>
       <p style="color: #0a0f1f; border: 1px solid orange; padding: 10px; border-radius: 5px; backdrop-filter: blur(5px); background-color: rgba(255, 165, 0, 0.1);">${event.desc}</p>
        <p style="color: #26608c; font-weight: bold; font-size: 120%;"><strong>企画開催場所と時間</strong></p>
        <p style="color: #0a0f1f; "><strong>場所:</strong>${event.location}</p>
        <p style="color: #0a0f1f; "><strong>時間:</strong>${event.time}</p>
    `;

    const backToListButton = document.createElement('button');
    backToListButton.style = `
        padding: 10px 20px;
        background-color: #007bff;
        color: #fff;
        border: none;
        border-radius: 5px;
        cursor: pointer;
    `;

    backToListButton.textContent = '企画一覧に戻る';
    backToListButton.addEventListener('click', async () => {
        // if isAll, go back to all
        await createEventList(isAll ? null : facility);
    });

    // 企画リストを非表示にして、企画詳細を表示
    eventList.style.display = 'none';
    facilityDetails.style.display = 'block';

    // 履歴に追加
    history.pushState({ eventName, facility }, null, `#${eventName}`);

    eventDetail.appendChild(backToListButton);
    facilityDetails.appendChild(eventDetail);

    bottomSheet.scrollTop = 0;
}

// Function to create modal
function createModal(facilityId, target) {
    const modal = document.createElement('div');
    const mapButton = target ? target : document.getElementById(`showFloorMapButton_${facilityId}`);

    if (!mapButton) {
        return;
    }

    modal.style.position = 'fixed';

    mapButton.addEventListener('click', function (event) {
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
        modal.style.overflowX = 'hidden'; // スクロール可能にする
        modal.style.paddingTop = '60px'; // バックボタンのスペースを確保

        // タイトルを作成
        const title = document.createElement('h1');
        title.textContent = `${facilityId}フロアマップ`;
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


        // バックボタンのクリックイベントを設定
        backButton.addEventListener('click', function () {
            modal.style.left = '100%'; // モーダルを右にスライドして非表示にする
            setTimeout(() => {
                document.body.removeChild(modal);
            }, 500); // アニメーションが完了するまで待ってから削除
        });

        // 画像を作成
        const image = document.createElement('img');
        image.src = `img/MapFloor/${facilityId}.jpg`; // フロアマップの画像URLを指定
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

        // Lock scrolling to one axis at a time
        let startX, startY;

        modal.addEventListener('touchstart', function (e) {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
        });

        modal.addEventListener('touchmove', function (e) {
            const deltaX = e.touches[0].clientX - startX;
            const deltaY = e.touches[0].clientY - startY;

            if (Math.abs(deltaX) > Math.abs(deltaY)) {
                // Horizontal scroll
                //e.preventDefault(); // Prevent vertical scrolling
                modal.style.overflowY = 'hidden'; // Ensure vertical scrolling is disabled
                modal.style.overflowY = 'auto'; // Enable horizontal scrolling
            } else {
                // Vertical scroll
                modal.style.overflowX = 'auto'; // Enable vertical scrolling
                modal.style.overflowX = 'hidden'; // Ensure horizontal scrolling is disabled
            }
        }, { passive: false });
    });
}

// function to create pin
function createPin(facilityId) {
    const facility = facilities[facilityId];

    // ピンを立てる
    const pin = new ol.Feature({
        geometry: new ol.geom.Point(ol.proj.fromLonLat([facility.lon, facility.lat])),
    });

    pin.setStyle(new ol.style.Style({
        image: new ol.style.Icon({
            src: 'img/mapicon_pin_red1.png',
            anchor: [0.5, 1],
            scale: 0.1, // ピンのサイズを調整
        }),
        text: new ol.style.Text({
            text: facilityId,  // 施設の名前取得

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

    const pinLayer = new ol.layer.Vector({
        source: new ol.source.Vector({
            features: [pin],
        }),
    });

    return pinLayer;
}

//高校棟の企画リスト

// function renderEventListForFacility(facilityId) {
//     const facility = facilities[facilityId];
//     eventList.innerHTML = createEventList(facilityId);

//     // 画面の中心を移動
//     const view = map.getView();
//     const mapSize = map.getSize();
//     const center = ol.proj.fromLonLat([facility.lon, facility.lat]);
//     const pixel = map.getPixelFromCoordinate(center);
//     const newCenter = map.getCoordinateFromPixel([pixel[0], pixel[1] + mapSize[1] * 0.2]);

//     view.animate({
//         center: newCenter,
//         duration: 500 // アニメーションの時間を0.5秒に設定
//     });

//     // 既存のピンを削除
//     if (currentPinLayer) {
//         map.removeLayer(currentPinLayer);
//     }

//     currentPinLayer = createPin(facilityId);
//     map.addLayer(currentPinLayer);
//     createModal(facilityId);
// }
// 企画リストを表示する関数
async function renderEventListForFacility(facilityId) {
    const facility = facilities[facilityId];
    eventList.innerHTML = '';
    await createEventList(facilityId);

    // 画面の中心を移動
    const view = map.getView();
    const mapSize = map.getSize();
    const center = ol.proj.fromLonLat([facility.lon, facility.lat]);
    const pixel = map.getPixelFromCoordinate(center);
    const newCenter = map.getCoordinateFromPixel([pixel[0], pixel[1] + mapSize[1] * 0.2]);

    view.animate({
        center: newCenter,
        duration: 500 // アニメーションの時間を0.5秒に設定
    });

    // 既存のピンを削除
    if (currentPinLayer) {
        map.removeLayer(currentPinLayer);
    }

    currentPinLayer = createPin(facilityId);
    map.addLayer(currentPinLayer);
    createModal(facilityId);
}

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
// const geojsonSource = new ol.source.Vector({
//     url: 'https://api.maptiler.com/data/41c924b5-19bc-474e-8720-fab7fb7b51aa/features.json?key=yQkawE5XFo6tPXoFgf1w',
//     format: new ol.format.GeoJSON(),
//     strategy: ol.loadingstrategy.all // 全てのフィーチャーを読み込む

// });

// // 取得したデータを表示するためのレイヤーを作成
// const geojsonLayer = new ol.layer.Vector({
//     source: geojsonSource,
//     style: new ol.style.Style({
//         stroke: new ol.style.Stroke({
//             color: 'rgba(120, 123, 125, 0.6)', // 線の色を少し透明にする
//             width: 4 // 線の幅
//         })
//     })
//         });




// 地図にレイヤーを追加
// map.addLayer(geojsonLayer);

// 一定のズームアウトで三角の表示を消す
map.getView().on('change:resolution', function() {
    const zoom = map.getView().getZoom();
    triangleLayer.setVisible(zoom > 19); // ズームレベル15以下で非表示
});

// Data for AED locations with image paths
const aedLocations = [
    { coords: [139.41768, 35.89101], text: '一階職員室', imgSrc: 'img/automatic-external-defibrillator-AED-mark.png' },
    { coords: [139.41856, 35.89158], text: '一階入り口', imgSrc: 'img/automatic-external-defibrillator-AED-mark.png' },
    { coords: [139.41902, 35.89148], text: '2階職員室', imgSrc: 'img/automatic-external-defibrillator-AED-mark.png' },
    { coords: [139.41808, 35.89101], text: '一階救護室', imgSrc: 'img/kyuugo.png' } // Added new location
];

// Function to create AED style
function createAEDStyle(text, imgSrc) {
    return function(feature, resolution) {
        const scale = Math.max(0.01 / resolution, 0.005); // Adjust the scale based on the resolution, with a minimum size
        return new ol.style.Style({
            image: new ol.style.Icon({
                src: imgSrc, // Use the specified image source
                scale: scale, // Adjust the size of the AED image based on the resolution
                anchor: [0.5, 1]
            }),
            text: new ol.style.Text({
                text: text,
                font: '12px Calibri,sans-serif',
                offsetY: 10, // Adjust the offset to move the text closer to the image
                fill: new ol.style.Fill({
                    color: '#808080' // Change text color to gray
                }),
                stroke: new ol.style.Stroke({
                    color: '#fff',
                    width: 2
                })
            })
        });
    };
}

// Create AED features
const aedFeatures = aedLocations.map(({ coords, text, imgSrc }) => {
    const feature = new ol.Feature({
        geometry: new ol.geom.Point(ol.proj.fromLonLat(coords))
    });
    feature.setStyle(createAEDStyle(text, imgSrc)); // Pass imgSrc here
    return feature;
});

// Create AED layer
const aedLayer = new ol.layer.Vector({
    source: new ol.source.Vector({
        features: aedFeatures
    }),
    zIndex: 1000 // Set a high zIndex value to ensure this layer is on top
});

// Add AED layer to the map
map.addLayer(aedLayer);




// Data for AED locations
const InfoLocation = [
   
    { coords: [139.41779, 35.89029], text: '総合案内所' } // Added new location
];

// Function to create AED style
function createInfoStyle(text) {
    return function(feature, resolution) {
        const scale = Math.max(0.008 / resolution, 0.005); // Adjust the scale based on the resolution, with a minimum size
        return new ol.style.Style({
            image: new ol.style.Icon({
            src: 'img/Info.png',
            scale: scale, // Adjust the size of the AED image based on the resolution
            anchor: [0.5, 1],
            offset: [10, 0] // Adjust the offset to move the image to the right
            }),
            text: new ol.style.Text({
            text: text,
            font: '14px Calibri,sans-serif',
            offsetY: -8, // Adjust the offset to move the text closer to the image
            offsetX: 40, // Adjust the offset to move the text closer to the image
            fill: new ol.style.Fill({
                color: '#000000' // Change text color to black
            }),
            stroke: new ol.style.Stroke({
                color: '#fff',
                width: 2
            })
            })
        });
    };
}

// Create AED features
const InfoFeatures = InfoLocation.map(({ coords, text }) => {
    const feature = new ol.Feature({
        geometry: new ol.geom.Point(ol.proj.fromLonLat(coords))
    });
    feature.setStyle(createInfoStyle(text));
    return feature;
});

// Create AED layer
const InfoLayer = new ol.layer.Vector({
    source: new ol.source.Vector({
        features: InfoFeatures
    }),
    zIndex: 1000 // Set a high zIndex value to ensure this layer is on top

});

// Add AED layer to the map
map.addLayer(InfoLayer);

// GeoJSONデータソースの設定
const geoDataSource = new ol.source.Vector({
    url: 'https://api.maptiler.com/data/59f73cba-8e60-410c-bf5f-2912dfcebbbc/features.json?key=tqVzqU16MSX3nFIngcSj',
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

//線を表示
const maptilerDataLayer = new ol.layer.Vector({
    source: new ol.source.Vector({
        url: 'https://api.maptiler.com/data/d4d8df74-14d6-4a69-a54c-6b249166991e/features.json?key=tqVzqU16MSX3nFIngcSj',
        format: new ol.format.GeoJSON(),
        strategy: ol.loadingstrategy.all // 全てのフィーチャーを読み込む
    }),
    style: new ol.style.Style({
        stroke: new ol.style.Stroke({
            color: 'rgba(120, 123, 125, 0.6)', // 線の色を灰色に設定
            width: 4 // 線の幅
        })
    })
});
map.addLayer(maptilerDataLayer);

const deepGreenLayer = new ol.layer.Vector({
    source: new ol.source.Vector({
        url: 'https://api.maptiler.com/data/5463b322-45ee-443f-be4c-a6a79d6c7fab/features.json?key=tqVzqU16MSX3nFIngcSj',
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
    navigator.geolocation.watchPosition(
        (position) => {
            const coords = [position.coords.longitude, position.coords.latitude];
            const userPosition = ol.proj.fromLonLat(coords); // Convert to map projection

            // Create or update a feature for the user's location
            let userLocationFeature = userLocationLayer.getSource().getFeatures()[0];
            if (!userLocationFeature) {
                userLocationFeature = new ol.Feature({
                    geometry: new ol.geom.Point(userPosition),
                });

                // Set initial style for the feature
                userLocationFeature.setStyle(getUserLocationStyle(16)); // Initial outer ring size

                // Add the feature to the vector layer
                userLocationLayer.getSource().addFeature(userLocationFeature);

                // Start the pulsing animation
                startPulseAnimation(userLocationFeature);
            } else {
                userLocationFeature.getGeometry().setCoordinates(userPosition);
            }
        },
        (error) => {
            console.error('Error obtaining geolocation: ', error);
        },
        {
            enableHighAccuracy: true,
            maximumAge: 0,
            timeout: 5000
        }
    );
} else {
    console.log('Geolocation is not supported by this browser.');
}

// Function to define styles for the user's location marker
function getUserLocationStyle(outerRadius) {
    return [
        // Style for the central blue circle with a white border
        new ol.style.Style({
            image: new ol.style.Circle({
                radius: 7,  // Size of the center circle
                fill: new ol.style.Fill({ 
                    color: 'rgba(0, 0, 255, 0.9)' // Solid blue center
                }),
                stroke: new ol.style.Stroke({
                    color: 'rgba(255, 255, 255, 0.8)', 
                    width: 2 
                }),
            }),
        }),
        // Style for the animated outer ring
        new ol.style.Style({
            image: new ol.style.RegularShape({
                points: 40,
                radius: outerRadius,  // Variable outer ring radius
                radius2: outerRadius - 2,
                angle: 0,
                fill: new ol.style.Fill({
                    color: 'rgba(64, 224, 208, 0.4)' // Turquoise blue outer ring
                }),
                stroke: new ol.style.Stroke({
                    color: 'rgba(255, 255, 255, 0.4)', 
                    width: 1 
                })
            })
        })
    ];
}

// Animation function for the pulsing effect on the outer ring
function startPulseAnimation(feature) {
    let radius = 16;
    let growing = true; // Track if the ring is expanding or shrinking

    setInterval(() => {
        if (growing) {
            radius += 0.8;
            if (radius > 28) growing = false; // Switch to shrinking
        } else {
            radius -= 0.8;
            if (radius < 16) growing = true; // Switch to expanding
        }

        // Update the style to apply the new outer ring size
        feature.setStyle(getUserLocationStyle(radius));
    }, 60); // Control animation speed
}

            const school = new ol.layer.Vector({
                source: new ol.source.Vector({
                    url: 'https://api.maptiler.com/data/70559ff9-b255-4886-906d-909623aa95f6/features.json?key=tqVzqU16MSX3nFIngcSj',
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

            

            const GateAndBus = new ol.layer.Vector({
                source: new ol.source.Vector({
                    url: 'https://api.maptiler.com/data/5a6ade79-0635-4a2c-baa0-28aaf92d33d8/features.json?key=tqVzqU16MSX3nFIngcSj',
                    format: new ol.format.GeoJSON(),
                    strategy: ol.loadingstrategy.all // 全てのフィーチャーを読み込む

                }),
                style: function (feature) {
                    return new ol.style.Style({
                        fill: new ol.style.Fill({
                            color: 'rgba(0, 0, 0, 0)', // 完全に透明
                        }),
                        stroke: new ol.style.Stroke({
                            color: 'rgba(0, 0, 0, 0)', // 完全に透明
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
            map.addLayer(GateAndBus);


            const ScienceHall = new ol.layer.Vector({
                source: new ol.source.Vector({
                    url: 'https://api.maptiler.com/data/6a8c8c9a-cfc2-40f1-85e6-cb0ff9e4e733/features.json?key=tqVzqU16MSX3nFIngcSj',
                    format: new ol.format.GeoJSON(),
                    strategy: ol.loadingstrategy.all // 全てのフィーチャーを読み込む

                }),
                style: function (feature) {
                    return new ol.style.Style({
                        fill: new ol.style.Fill({
                            color: 'rgba(255, 165, 0, 0.6)', // オレンジ色
                        }),
                        stroke: new ol.style.Stroke({
                            color: '#ffa500', // オレンジ色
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
            map.addLayer(ScienceHall);

            const univ = new ol.layer.Vector({
                source: new ol.source.Vector({
                    url: 'https://api.maptiler.com/data/11ca82fb-c1fd-4f2c-8fa9-5125387a358e/features.json?key=tqVzqU16MSX3nFIngcSj',
                    format: new ol.format.GeoJSON(),
                    strategy: ol.loadingstrategy.all // 全てのフィーチャーを読み込む

                }),
                style: function (feature) {
                    return new ol.style.Style({
                        fill: new ol.style.Fill({
                            color: 'rgba(70, 130, 180, 0.6)', // 少し濃い青色
                        }),
                        stroke: new ol.style.Stroke({
                            color: '#0000ff', // 青色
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
            map.addLayer(univ);

            
            const High3 = new ol.layer.Vector({
                source: new ol.source.Vector({
                    url: 'https://api.maptiler.com/data/34254e68-207b-432e-9045-d6e7c6355bb0/features.json?key=tqVzqU16MSX3nFIngcSj',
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
            const HallWay = new ol.layer.Vector({
                source: new ol.source.Vector({
                    url: 'https://api.maptiler.com/data/6896b846-6ec3-4734-867d-c2c8d6fa3dcc/features.json?key=tqVzqU16MSX3nFIngcSj',
                    format: new ol.format.GeoJSON(),
                    strategy: ol.loadingstrategy.all // 全てのフィーチャーを読み込む
                }),
                style: function (feature) {
                    const zoom = map.getView().getZoom(); // 現在のズームレベルを取得
                    return new ol.style.Style({
                        fill: new ol.style.Fill({
                            color: 'rgba(245, 245, 245, 0.6)', // 少し灰色っぽい白色
                        }),
                        stroke: new ol.style.Stroke({
                            color: '#a9a9a9', // 濃い灰色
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
                            scale: zoom > 19 ? 1 : 0 // Zoom に応じた文字の表示・非表示
                        }),
                    });
                },
            });
            map.addLayer(HallWay);

            // ズームレベルが変更されたときにスタイルを更新
            map.getView().on('change:resolution', function() {
                const zoom = map.getView().getZoom();
                HallWay.getSource().getFeatures().forEach(feature => {
                    const newStyle = new ol.style.Style({
                        fill: new ol.style.Fill({
                            color: 'rgba(245, 245, 245, 0.6)', // 少し灰色っぽい白色
                        }),
                        stroke: new ol.style.Stroke({
                            color: '#a9a9a9', // 濃い灰色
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
                            scale: zoom > 19 ? 0 : 1 // Zoom に応じた文字の表示・非表示
                        }),
                    });
                    feature.setStyle(newStyle);
                });
            });

            const JuniorHigh = new ol.layer.Vector({
                source: new ol.source.Vector({
                    url: 'https://api.maptiler.com/data/dfa532ee-e62f-4bdc-9493-75bdd009bb2e/features.json?key=tqVzqU16MSX3nFIngcSj',
                    format: new ol.format.GeoJSON(),
                    strategy: ol.loadingstrategy.all // 全てのフィーチャーを読み込む

                }),
                style: function (feature) {
                    return new ol.style.Style({
                        fill: new ol.style.Fill({
                            color: 'rgba(128, 0, 128, 0.6)', // 紫色
                        }),
                        stroke: new ol.style.Stroke({
                            color: '#800080', // 紫色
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

         
            map.on('singleclick', async (evt) => {
                const feature = map.forEachFeatureAtPixel(evt.pixel, function (feature, layer) {
                    if (layer === school || layer === High3 || layer === deepGreenLayer || layer === JuniorHigh  || layer === ScienceHall  || layer === univ  || layer === GateAndBus ) {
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
                        facilityDetails.style.display = 'none';
                        eventList.style.display = 'block';
                        await renderEventListForFacility(facility);

                        bottomSheet.classList.add('expanded');

                        // 履歴に追加
                        history.pushState({ facility: facility }, null, `#${facility}`);
                    }
                }
            });

            // スクロール可能にするためのスタイルを追加
            bottomSheet.style.overflowY = 'auto';
            bottomSheet.style.maxHeight = '80vh'; // 最大高さを設定

let isDragging = false;
let startY = 0;
let startHeight = 0;

const dragBarContainer = document.getElementById('dragBarContainer');
// const bottomSheet = document.getElementById('bottomSheet'); // bottomSheet の要素を取得

// Ensure eventList can scroll
eventList.style.overflowY = 'auto';

// Prevent background scrolling when touching bottomeSheet/eventList
bottomSheet.addEventListener('mousedown', function (e) {
    if (isDragging) {
        return;
    }

    eventList.addEventListener('touchmove', function (e) {
        e.stopPropagation(); // Prevent background scrolling
    }, { passive: false });
});

eventList.addEventListener('mousedown', function (e) {
    if (isDragging) {
        return;
    }

    eventList.addEventListener('touchmove', function (e) {
        e.stopPropagation(); // Prevent background scrolling
    }, { passive: false });
});

// マウスイベントによる開閉
dragBarContainer.addEventListener('mousedown', function (e) {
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

// Prevent background scrolling when touching bottomSheet/eventList
bottomSheet.addEventListener('touchstart', function (e) {
    if (isDragging) {
        return;
    }

    eventList.addEventListener('touchmove', function (e) {
        e.stopPropagation(); // Prevent background scrolling
    }, { passive: false });
});

eventList.addEventListener('touchstart', function (e) {
    if (isDragging) {
        return;
    }

    eventList.addEventListener('touchmove', function (e) {
        e.stopPropagation(); // Prevent background scrolling
    }, { passive: false });
});

// タッチイベントによる開閉
dragBarContainer.addEventListener('touchstart', function (e) {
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
});

document.addEventListener('touchend', function () {
    if (isDragging) {
        isDragging = false;
        bottomSheet.style.transition = 'height 0.3s ease'; // ドラッグ終了後にトランジションを再度有効化
    }
});


// 企画一覧ボタンのクリック時の処理
eventListButton.addEventListener('click', async () => {
    // will render all if no facility is selected
    await createEventList();
});


// ブラウザのバックボタンで戻った時の処理
window.addEventListener('popstate', async (event) => {
    const facility = event.state && event.state.facility;
    facilityName.textContent = facility;
    if (facility) {
        await renderEventListForFacility(facility);
    } else {
        await createEventList();
        eventList.style.display = 'block';
        facilityDetails.style.display = 'none';
    }
    bottomSheet.classList.add('expanded');
});

// ホームボタンのクリック時の処理
homeButton.addEventListener('click', function () {
    facilityName.style.display = 'none';
    facilityDetails.style.display = 'none';
    eventList.style.display = 'block';

    eventList.innerHTML = `
                    <h3 style="font-size: 1.8rem; color: #ff8c00; text-align: left; border-bottom: 2px solid #ff8c00; padding-bottom: 10px;">使い方</h3>
                        <p style="font-size: 0.9rem; line-height: 1.8; color: #363636; text-align: justify;">
                        <strong style="font-size: 1.0rem;">西武学園文理 × 狭山市 ハロウィンイベントへようこそ！</strong><br>
                        一年に一度、学校が魔法に包まれるハロウィンナイトがやってきました！<br>
                        特別なマップを使って、各施設で開催されるイベントの詳細をチェックし、お気に入りを選んで楽しみましょう。
                        待ち時間もリアルタイムで更新されるので、スムーズに巡ることができます。
                        赤い三角マークが各施設の入口を示しており、次の冒険先に迷うのも楽しいですよ！</p>
                    <p style="font-size: 0.9rem; line-height: 1.8; color: #363636; text-align: justify;"><strong style="font-size: 1.2rem;">
                        さあ、驚きとワクワクが待つハロウィンの冒険へ出発しましょう！</strong><br>
                        <strong style="font-size: 1.0rem; color: navy;">本場内マップシステム開発: デジタルクリエイト部副部長 熊谷和晃
                        </p>
                    <p style="font-size: 0.8rem; line-height: 1.8; color: #757474; text-align: justify;">
                        これは、ウェブ上で閲覧可能なハロウィンイベントマップの案内です。狭山市と西武学園の合同ハロウインイベントのために開発されました。</strong>
                        </p>
                    `; 
                bottomSheet.classList.add('expanded'); // ホームボタンを押したときにボトムシートを展開
    console.log("display", eventList.style.display);
});


            // 最初の画面でホームの内容を表示
            document.addEventListener('DOMContentLoaded', function() {
                facilityName.style.display = 'none';
                facilityDetails.style.display = 'none';
                eventList.style.display = 'block';

                eventList.innerHTML = `
                    <h3 style="font-size: 1.8rem; color: #ff8c00; text-align: left; border-bottom: 2px solid #ff8c00; padding-bottom: 10px;">使い方</h3>
                        <p style="font-size: 0.9rem; line-height: 1.8; color: #363636; text-align: justify;">
                        <strong style="font-size: 1.0rem;">西武学園文理 × 狭山市 ハロウィンイベントへようこそ！</strong><br>
                        一年に一度、学校が魔法に包まれるハロウィンナイトがやってきました！<br>
                        特別なマップを使って、各施設で開催されるイベントの詳細をチェックし、お気に入りを選んで楽しみましょう。
                        待ち時間もリアルタイムで更新されるので、スムーズに巡ることができます。
                        赤い三角マークが各施設の入口を示しており、次の冒険先に迷うのも楽しいですよ！</p>
                    <p style="font-size: 0.9rem; line-height: 1.8; color: #363636; text-align: justify;"><strong style="font-size: 1.2rem;">
                        さあ、驚きとワクワクが待つハロウィンの冒険へ出発しましょう！</strong><br>
                        <strong style="font-size: 1.0rem; color: navy;">本場内マップシステム開発: デジタルクリエイト部副部長 熊谷和晃
                        </p>
                    <p style="font-size: 0.8rem; line-height: 1.8; color: #757474; text-align: justify;">
                        これは、ウェブ上で閲覧可能なハロウィンイベントマップの案内です。狭山市と西武学園の合同ハロウインイベントのために開発されました。</strong>
                        </p>
                    `; 
                bottomSheet.classList.add('expanded'); // 最初の画面でボトムシートを展開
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

        // ピンを立てる
        const EnterObake = new ol.Feature({
            geometry: new ol.geom.Point(ol.proj.fromLonLat([139.41750, 35.89055])),
        });
        EnterObake.setStyle(new ol.style.Style({
           
            text: new ol.style.Text({
                text: 'お化け屋敷',
                font: 'bold 15px Calibri,sans-serif', // 文字を大きくする
                fill: new ol.style.Fill({
                    color: '#000',
                }),
                stroke: new ol.style.Stroke({
                    color: '#fff',
                    width: 4,
                }),
            }),
        }));
        const EnterObakeF = new ol.layer.Vector({
            source: new ol.source.Vector({
                features: [EnterObake],
            }),
        });
        map.addLayer(EnterObakeF);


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
        //                 <p style="color: #0a0f1f;">${description}</p>
        //             </div>
        //         `;
        //         bottomSheet.classList.add('expanded');
        //     }
        // });

        // Function to create Seimon Gate style with rotation
       
       
       
        function createSeimonGateStyle(rotation) {
            return function(feature, resolution) {
            const scale = Math.max(0.01 / resolution, 0.006); // Adjust the scale based on the resolution, with a minimum size
            return new ol.style.Style({
            image: new ol.style.Icon({
            src: 'img/MapFloor/EventImage/SeimonGateInit.png', // Use the specified image source　　　img/MapFloor/EventImage/SeimonGateInit.png
            scale: scale, // Adjust the size of the image based on the resolution
            anchor: [0.5, 1],
            rotation: rotation // Apply rotation
            })
            });
            };
        }

        // Create Seimon Gate feature　　　　lan lol　　北35.89034°, 東139.41708°
        const seimonGateFeature = new ol.Feature({
            geometry: new ol.geom.Point(ol.proj.fromLonLat([139.41712, 35.89034])) // Coordinates for Seimon Gate
        });
        seimonGateFeature.setStyle(createSeimonGateStyle(Math.PI / -20)); // -15 degrees rotation
        // Create Seimon Gate layer
        const seimonGateLayer = new ol.layer.Vector({
            source: new ol.source.Vector({
            features: [seimonGateFeature]
            }),
            zIndex: 1000 // Set a high zIndex value to ensure this layer is on top
        });

        // Add Seimon Gate layer to the map
        map.addLayer(seimonGateLayer);

        // Function to create another image style with rotation
        function createAnotherImageStyle(rotation) {
            return function(feature, resolution) {
            const scale = Math.max(0.035 / resolution, 0.008); // Adjust the scale based on the resolution, with a minimum size
            return new ol.style.Style({
                image: new ol.style.Icon({
                src: 'img/MapFloor/EventImage/BusStopAddingToTheMap.png', // Use the specified image source　img/MapFloor/EventImage/BusStopAddingToTheMap.jpg
                scale: scale, // Adjust the size of the image based on the resolution
                anchor: [0.5, 1],
                rotation: rotation // Apply rotation
                })
            });
            };
        }

        // Create another image feature
        const anotherImageFeature = new ol.Feature({
            geometry: new ol.geom.Point(ol.proj.fromLonLat([139.41715, 35.89001])) // Coordinates for another image
        });
        anotherImageFeature.setStyle(createAnotherImageStyle(0)); // No rotation

        // Create another image layer
        const anotherImageLayer = new ol.layer.Vector({
            source: new ol.source.Vector({
            features: [anotherImageFeature]
            }),
            zIndex: 1000 // Set a high zIndex value to ensure this layer is on top
        });

        // Add another image layer to the map
        map.addLayer(anotherImageLayer);




        // Function to create a style for the "Hospitality祭" label with a link
        function createHospitalityStyle() {
            return new ol.style.Style({
                text: new ol.style.Text({
                    text: '西武文理大学学園祭\nHOSPIVAL(リンク)',
                    font: 'bold 20px Calibri,sans-serif',
                    fill: new ol.style.Fill({
                        color: '#000',
                    }),
                    stroke: new ol.style.Stroke({
                        color: '#fff',
                        width: 4,
                    }),
                    offsetY: -25,
                }),
            });
        }

        // Create a feature for the "Hospitality祭" label
        const hospitalityFeature = new ol.Feature({
            geometry: new ol.geom.Point(ol.proj.fromLonLat([139.41932, 35.89364])),
        });
        hospitalityFeature.setStyle(createHospitalityStyle());

        // Create a layer for the "Hospitality祭" label
        const hospitalityLayer = new ol.layer.Vector({
            source: new ol.source.Vector({
                features: [hospitalityFeature],
            }),
            zIndex: 1000, // Ensure this layer is on top
        });

        // Add the "Hospitality祭" layer to the map
        map.addLayer(hospitalityLayer);

        // Add a click event listener to the map for the "Hospitality祭" label
        map.on('singleclick', function (evt) {
            map.forEachFeatureAtPixel(evt.pixel, function (feature) {
                if (feature === hospitalityFeature) {
                    window.location.href = 'https://hospival.bunri-c.ac.jp/'; // Replace with the desired URL
                }
            });
        });