import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";

import { getFirestore } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAvLCHaP-VhogwNsmd6WcrW9JUeCAYYxdA",
  authDomain: "lumora-store-a5985.firebaseapp.com",
  projectId: "lumora-store-a5985",
  storageBucket: "lumora-store-a5985.firebasestorage.app",
  messagingSenderId: "910025220234",
  appId: "1:910025220234:web:5b382d3d320a3b49eb0d73",
  measurementId: "G-TE67S87VKP"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
const db = getFirestore(app);

// Make database accessible to existing frontend
window.firebaseApp = app;
window.db = db;

console.log("LUMORA Firebase connected successfully!");
