import { initializeApp } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-app.js";
import { getFirestore, collection, doc, setDoc } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-firestore.js"; 

// Firebaseの設定
const firebaseConfig = {
  apiKey: "AIzaSyBY1basNBGXl4kJuBLe6jdLDHZVjcQWTVQ",
  authDomain: "halloween-wating-time-event.firebaseapp.com",
  projectId: "halloween-wating-time-event",
  storageBucket: "halloween-wating-time-event.appspot.com",
  messagingSenderId: "947581917836",
  appId: "1:947581917836:web:75b2f9b6d204871f6cf9a9"
};

// Firebaseの初期化
const app = initializeApp(firebaseConfig);
// Initialize Firestore
const db = getFirestore(app);

// フォーム送信時の処理
document.getElementById('waitingTimeForm').addEventListener('submit', function(event) {
    event.preventDefault();

    const eventName = document.getElementById('eventName').value;
    const hours = parseInt(document.getElementById('hours').value);
    const minutes = parseInt(document.getElementById('minutes').value);

    // Firestoreにデータを保存
    const docRef = doc(collection(db, 'Wating'), eventName);
    setDoc(docRef, {
        hour: hours,
        min: minutes
    }).then(() => {
        alert('待ち時間が保存されました');
    }).catch((error) => {
        console.error('エラーが発生しました: ', error);
    });
});