# shakit - Online 'Dakku' Platform 🎀

온라인 다꾸(다이어리 꾸미기)를 만들고 공유하는 웹 플랫폼입니다.

## 🚀 기능
- **링크 카드**: 유튜브, 인스타그램 등 링크를 붙여넣으면 예쁜 카드로 변환
- **도트 이미지**: 이미지를 업로드하면 자동으로 픽셀 아트로 변환
- **자유 배치**: 드래그 앤 드롭으로 자유로운 배치 및 꾸미기
- **공유**: 완성된 페이지를 고유 링크로 친구들에게 공유

## 🛠️ 기술 스택
- **Framework**: React + Vite
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Backend**: Firebase (Auth, Firestore, Storage)
- **Deployment**: Vercel

## 📦 설치 및 실행

1. 의존성 설치
```bash
npm install
```

2. 개발 서버 실행
```bash
npm run dev
```

3. 빌드
```bash
npm run build
```

## 🌍 배포 (Vercel)

Vercel에 배포 시 다음 환경변수(Environment Variables)를 설정해주세요.

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`
- `VITE_FIREBASE_MEASUREMENT_ID`
