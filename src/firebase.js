// src/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyA4YZg0vAKnsVnf_xnTDtXKaH6r2y2sPbo",
  authDomain: "ritikparte1-3d449.firebaseapp.com",
  projectId: "ritikparte1-3d449",
  storageBucket: "ritikparte1-3d449.appspot.com",
  messagingSenderId: "38714004219",
  appId: "1:38714004219:web:98cf26cdbc1d668367565e",
  measurementId: "G-KDZ62X6Y5X"
};

// Initialize Firebase App
export const app = initializeApp(firebaseConfig);

// ✅ Create and export the Auth instance
export const auth = getAuth(app);
