// member.js - Panel view untuk member (read-only klasemen)
// Terhubung ke Firestore yang sama dengan panel admin.

// ------------------ FIREBASE CONFIG ------------------
const firebaseConfig = {
  apiKey: "REPLACE_WITH_YOUR_API_KEY",
  authDomain: "klasemencrb.firebaseapp.com",
  projectId: "klasemencrb",
  storageBucket: "klasemencrb.firebasestorage.app",
  messagingSenderId: "736086806127",
  appId: "1:736086806127:web:3db31d6cbf75640b82bf59",
  measurementId: "G-44RRGY8T9"
};
// ------------------------------------------------------

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.13.1/firebase-app.js";
import {
  getFirestore,
  collection,
  getDocs,
  query,
  where
} from "https://www.gstatic.com/firebasejs/10.13.1/firebase-firestore.js";

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const fmtRupiah = (n) => {
  if (typeof n !== 'number' || isNaN(n)) return '-';
  return 'Rp ' + n.toLocaleString('id-ID');
};

const eventTitleEl = document.getElementById('event-title');
const eventPeriodEl = document.getElementById('event-period');
const eventDescEl = document.getElementById('event-description');
const memberTableBody = document.querySelector('#member-table tbody');
const memberCount = document.getElementById('member-count');
const lastUpdated = document.getElementById('last-updated');

async function loadEvent() {
  try {
    const snap = await getDocs(collection(db, 'config'));
    if (snap.empty) return;
    const d = snap.docs[0].data();
    eventTitleEl.textContent = d.title || '-';
    eventPeriodEl.textContent = d.period || '-';
    eventDescEl.textContent = d.description || '';
  } catch (err) {
    console.error('Load event error:', err);
  }
}

async function loadKlasemen() {
  try {
    const q = query(collection(db, 'klasemen'), where('status', '==', 'AKTIF'));
    const snap = await getDocs(q);
    const rows = [];
    snap.forEach((d) => {
      const data = d.data();
      rows.push({
        userId: data.userId || '',
        winloss: data.winloss || 0,
        turnover: data.turnover || 0,
        keterangan: data.keterangan || '',
        status: data.status || 'AKTIF'
      });
    });
    // sort by turnover desc
    rows.sort((a, b) => b.turnover - a.turnover);
    renderTable(rows);
  } catch (err) {
    console.error('Load klasemen error:', err);
    lastUpdated.textContent = 'Gagal memuat data.';
  }
}

function renderTable(rows) {
  memberTableBody.innerHTML = '';
  rows.forEach((r, idx) => {
    const tr = document.createElement('tr');
    const posTd = document.createElement('td');
    posTd.textContent = idx + 1;
    const userTd = document.createElement('td');
    userTd.textContent = r.userId;
    const wTd = document.createElement('td');
    wTd.textContent = fmtRupiah(r.winloss);
    const tTd = document.createElement('td');
    tTd.textContent = fmtRupiah(r.turnover);
    const ketTd = document.createElement('td');
    ketTd.textContent = r.keterangan || '-';
    const statusTd = document.createElement('td');
    const badge = document.createElement('span');
    badge.className = 'badge ' + (r.status === 'AKTIF' ? 'badge-aktif' : 'badge-nonaktif');
    badge.textContent = r.status;
    statusTd.appendChild(badge);
    tr.append(posTd, userTd, wTd, tTd, ketTd, statusTd);
    memberTableBody.appendChild(tr);
  });
  memberCount.textContent = `Total peserta aktif: ${rows.length}`;
  lastUpdated.textContent = 'Update terbaru: ' + new Date().toLocaleString('id-ID');
}

async function init() {
  await Promise.all([loadEvent(), loadKlasemen()]);
}

document.addEventListener('DOMContentLoaded', init);
