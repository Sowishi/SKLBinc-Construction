// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCVPQwmCh1XgsOzEubPazGSmAxCR_LTRlg",
  authDomain: "construction-2e9d6.firebaseapp.com",
  projectId: "construction-2e9d6",
  storageBucket: "construction-2e9d6.firebasestorage.app",
  messagingSenderId: "385430035846",
  appId: "1:385430035846:web:e1942d4ab29af76ae76007"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
export const db = getFirestore(app);