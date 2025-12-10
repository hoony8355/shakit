import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Access environment variables safely casting import.meta to avoid missing type definition errors
const env = (import.meta as any).env;

// 중요: GitHub에 코드를 올릴 때 API 키가 노출되지 않도록 환경 변수만 사용합니다.
// 로컬 실행 시에는 root 경로에 .env 파일을 생성하여 키를 입력해야 합니다.
const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
  measurementId: env.VITE_FIREBASE_MEASUREMENT_ID
};

// 키가 설정되지 않았을 때 디버깅을 위한 경고
if (!firebaseConfig.apiKey) {
  console.warn(
    "Firebase API Key가 확인되지 않습니다.\n" +
    "1. 로컬 개발 중이라면 .env 파일을 생성하고 키를 입력했는지 확인하세요.\n" +
    "2. Vercel 배포 중이라면 Settings > Environment Variables에 키를 등록했는지 확인하세요."
  );
}

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();