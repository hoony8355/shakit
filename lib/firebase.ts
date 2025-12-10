/// <reference types="vite/client" />
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Vercel 환경변수가 있으면 그것을 사용하고, 없으면 하드코딩된 값을 사용 (개발 편의성 + 배포 보안)
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyCnWkSNXazxQsX11C5MyPt3oXzum28T3ys",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "shakit-2d5b0.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "shakit-2d5b0",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "shakit-2d5b0.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "1078613028406",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:1078613028406:web:4f25cffeedf15b670af297",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-2Y6NLVT1G0"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();