// BARIS 1: Paste Konfigurasi Firebase Kamu di sini
const firebaseConfig = {
    apiKey: "AIzaSyBO4stsjVTDQs1kcFBtGqVWYpfvgkxAFmM",
    authDomain: "gameulartangga.firebaseapp.com",
    databaseURL: "https://gameulartangga-default-rtdb.firebaseio.com",
    projectId: "gameulartangga",
    storageBucket: "gameulartangga.firebasestorage.app",
    messagingSenderId: "190223737246",
    appId: "1:190223737246:web:2db62509961164d87e368f",
    measurementId: "G-XLNT481VC2"
};

// 2. Inisialisasi
firebase.initializeApp(firebaseConfig);
const db = firebase.database();

// Setup Room
let roomId = window.location.hash.substring(1);
if (!roomId) {
    roomId = Math.random().toString(36).substring(7);
    window.location.hash = roomId;
}
document.getElementById('share-url').value = window.location.href;

const roomRef = db.ref('rooms/' + roomId);

// Variabel Game
let players = [{ pos: 1 }, { pos: 1 }];
let myPlayerIndex = -1; 
let currentPlayerIndex = 0;

const jumps = { 3: 12, 8: 18, 17: 5, 24: 10, 28: 15 };
const questions = [
    "Apa kesan pertamamu pas kita awal kenal?", "LDR: Apa hal terberat minggu ini?",
    "Sebutkan 3 tempat kencan impian kita!", "Pilih: Telponan lama atau Video Call sebentar?",
    "Apa lagu yang paling ngingetin kamu sama aku?", "Sebutkan satu kebiasaan burukku yang kamu maklumi.",
    "Kapan terakhir kali kamu ngerasa bangga banget sama aku?", "Apa hadiah yang paling kamu pengen sekarang?",
    "Gimana cara terbaik buat bujuk kamu kalau lagi ngambek?", "Apa ketakutan terbesar kamu tentang kita?",
    "Kalau kita nikah nanti, mau konsep kayak gimana?", "Sebutkan satu rahasia kecil yang belum aku tahu.",
    "Apa masakan favorit yang mau kamu makan bareng aku?", "Siapa yang lebih sering ngalah kalau kita debat?",
    "Apa hal paling romantis yang pernah aku lakuin?", "Pilih: Liburan ke gunung atau ke pantai bareng aku?",
    "Apa panggilan sayang favoritmu?", "Ceritain mimpi paling aneh tentang aku.",
    "Apa hobi aku yang sebenarnya pengen kamu coba?", "Satu kata yang menggambarkan aku di mata kamu."
];

// Buat Papan
const boardElement = document.getElementById('board');
function initBoard() {
    for (let i = 30; i >= 1; i--) {
        const cell = document.createElement('div');
        cell.className = 'cell' + (jumps[i] ? ' special' : '');
        cell.id = `cell-${i}`;
        cell.innerHTML = i + (jumps[i] ? (i < jumps[i] ? '<br>🪜' : '<br>🐍') : '');
        boardElement.appendChild(cell);
    }
}

// Mendengarkan Database
roomRef.on('value', (snapshot) => {
    const data = snapshot.val();
    
    if (!data) {
        roomRef.set({ p1_pos: 1, p2_pos: 1, turn: 0, lastRoll: '🎲' });
        myPlayerIndex = 0;
    } else {
        if (myPlayerIndex === -1) {
            myPlayerIndex = data.p2_joined ? 0 : 1;
            if (myPlayerIndex === 1) roomRef.update({ p2_joined: true });
        }
        players[0].pos = data.p1_pos;
        players[1].pos = data.p2_pos;
        currentPlayerIndex = data.turn;
        document.getElementById('dice').innerText = data.lastRoll;
        updateUI();
        updateTurnStatus();
    }
});

function updateUI() {
    players.forEach((p, idx) => {
        const cell = document.getElementById(`cell-${p.pos}`);
        const marker = document.getElementById(`p${idx + 1}`);
        const rect = cell.getBoundingClientRect();
        const bRect = boardElement.getBoundingClientRect();
        marker.style.top = (rect.top - bRect.top + 5) + 'px';
        marker.style.left = (rect.left - bRect.left + 5 + (idx * 5)) + 'px';
    });
}

function updateTurnStatus() {
    const info = document.getElementById('turn-info');
    const btn = document.getElementById('roll-btn');
    const status = document.getElementById('player-status');

    status.innerText = myPlayerIndex === 0 ? "Kamu: Merah" : "Kamu: Biru";

    if (currentPlayerIndex === myPlayerIndex) {
        info.innerText = "Giliran KAMU!";
        info.style.color = "var(--primary)";
        btn.disabled = false;
    } else {
        info.innerText = "Giliran Pasanganmu...";
        info.style.color = "#888";
        btn.disabled = true;
    }
}

// Roll Dadu
document.getElementById('roll-btn').onclick = function() {
    this.disabled = true;
    const roll = Math.floor(Math.random() * 6) + 1;
    const diceFaces = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
    
    let newPos = players[myPlayerIndex].pos + roll;
    if (newPos > 30) newPos = players[myPlayerIndex].pos;
    if (jumps[newPos]) newPos = jumps[newPos];

    roomRef.update({
        [`p${myPlayerIndex + 1}_pos`]: newPos,
        lastRoll: diceFaces[roll - 1],
        turn: myPlayerIndex === 0 ? 1 : 0
    });

    setTimeout(() => {
        const qIndex = newPos % questions.length;
        document.getElementById('question-text').innerText = questions[qIndex];
        document.getElementById('modal').style.display = 'flex';
    }, 600);
};

window.closeModal = function() {
    document.getElementById('modal').style.display = 'none';
};


initBoard();
// Tambahkan ini di paling bawah script.js kamu untuk darurat
window.resetGame = function() {
    roomRef.set({ p1_pos: 1, p2_pos: 1, turn: 0, lastRoll: '🎲', p2_joined: true });
    location.reload(); // Refresh halaman
};
