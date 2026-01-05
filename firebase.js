import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";
import { getFirestore } from "firebase/firestore";
import { getFunctions } from "firebase/functions";

const firebaseConfig = {
  apiKey: "AIzaSyBDUOsqOhOTNbtcNkVG5g9Q5tBb9By1tMk",
  authDomain: "qnalyze-483309.firebaseapp.com",
  projectId: "qnalyze-483309",
  storageBucket: "qnalyze-483309.firebasestorage.app",
  messagingSenderId: "846551423414",
  appId: "1:846551423414:web:38149f6d1c257a5d084917",
  measurementId: "G-GEK4BGK9RB"
};

const app = initializeApp(firebaseConfig);

// Firebase services
export const auth = getAuth(app);
export const storage = getStorage(app);
export const db = getFirestore(app);

// ⚠️ IMPORTANT: use same region as Cloud Functions
export const functions = getFunctions(app, "asia-south1");

export default app;
