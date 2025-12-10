import React from 'react';
import { ShakitDoc } from '../types';
import { Button } from './ui/Button';

interface LandingPageProps {
  onStart: () => void;
  publicShakits: ShakitDoc[];
  onView: (id: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onStart, publicShakits, onView }) => {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="fixed top-0 w-full bg-white/80 backdrop-blur-md border-b z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <span className="font-gaegu text-3xl font-bold text-brand-600">shakit</span>
          <Button onClick={onStart}>MAKE shakit</Button>
        </div>
      </header>

      <main className="pt-24 pb-12">
        {/* Hero Section */}
        <section className="max-w-5xl mx-auto px-4 text-center mb-24">
          <h1 className="text-4xl md:text-6xl font-black text-gray-900 mb-6 leading-tight">
            온라인 다꾸를 가장 예쁘게<br />
            <span className="text-brand-500 font-gaegu relative inline-block">
              만드는 방법 - shakit
              <svg className="absolute -bottom-2 w-full h-3 text-brand-200 -z-10" viewBox="0 0 100 10" preserveAspectRatio="none"><path d="M0 5 Q 50 10 100 5" stroke="currentColor" strokeWidth="8" fill="none" /></svg>
            </span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto font-dodum">
            링크·이미지·스티커를 자유 배치해 만드는 "온라인 다꾸 플랫폼".<br/>
            유튜브·인스타 링크도 자동 카드로 변환되어 내 취향을 한눈에 보여줍니다.
          </p>
          <div className="flex justify-center gap-4">
            <Button size="lg" onClick={onStart} className="shadow-xl shadow-brand-200">
              무료로 시작하기
            </Button>
          </div>
        </section>

        {/* Gallery Preview */}
        <section className="max-w-7xl mx-auto px-4 mb-24">
          <h2 className="text-2xl font-bold text-center mb-10">
            🖼️ 온라인 다꾸 갤러리
          </h2>
          {publicShakits.length === 0 ? (
            <div className="text-center text-gray-400 py-10 bg-gray-50 rounded-xl">
              아직 생성된 다꾸가 없습니다. 첫 번째 크리에이터가 되어보세요!
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {publicShakits.map((doc) => (
                <div 
                  key={doc.id} 
                  className="group relative aspect-[4/5] bg-gray-100 rounded-xl overflow-hidden cursor-pointer shadow-sm hover:shadow-xl transition-all hover:-translate-y-1"
                  onClick={() => onView(doc.id)}
                >
                  <div className="absolute inset-0 bg-white" style={{ backgroundColor: doc.backgroundColor }}>
                    {/* Tiny preview simulation */}
                    <div className="absolute inset-0 opacity-50 flex items-center justify-center font-gaegu text-4xl text-gray-300">
                      Preview
                    </div>
                  </div>
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-4 text-white">
                    <p className="font-bold truncate">{doc.title}</p>
                    <p className="text-xs opacity-80">{doc.handle}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Features / SEO Text */}
        <section className="max-w-4xl mx-auto px-4 space-y-24">
          <div className="grid md:grid-cols-2 gap-12 items-center">
             <div>
               <h2 className="text-3xl font-bold mb-4">온라인 다꾸란 무엇인가?</h2>
               <p className="text-gray-600 leading-relaxed">
                 온라인 다꾸는 종이 다이어리처럼 꾸미는 감성을 웹에서 재현한 디지털 꾸미기 방식입니다.
                 shakit에서는 모든 요소를 드래그 & 드롭 캔버스에서 자유롭게 배치할 수 있어
                 인스타 감성, K-POP 덕질, 영화·음악 취향 공유 등 
                 "내 취향을 시각적으로 보여주는 온라인 프로필"을 만들기 좋습니다.
               </p>
             </div>
             <div className="bg-brand-50 p-8 rounded-2xl rotate-2">
                <ul className="space-y-3 font-bold text-brand-800">
                  <li>✨ 링크 → 예쁜 카드 자동 변환</li>
                  <li>🎨 이미지 → 도트 픽셀 자동 변환</li>
                  <li>🧸 자유 배치 캔버스 (Drag & Drop)</li>
                  <li>📝 감성 폰트 & 스티커 꾸미기</li>
                </ul>
             </div>
          </div>

          <div>
             <h2 className="text-3xl font-bold mb-8 text-center">온라인 다꾸 만드는 법</h2>
             <div className="grid md:grid-cols-3 gap-8 text-center">
                <div className="p-6 border rounded-xl">
                  <div className="text-4xl mb-4">1️⃣</div>
                  <h3 className="font-bold mb-2">MAKE shakit 클릭</h3>
                  <p className="text-sm text-gray-500">로그인 없이도<br/>바로 체험해볼 수 있어요.</p>
                </div>
                <div className="p-6 border rounded-xl">
                  <div className="text-4xl mb-4">2️⃣</div>
                  <h3 className="font-bold mb-2">요소 배치하기</h3>
                  <p className="text-sm text-gray-500">유튜브 링크를 붙여넣고<br/>스티커로 꾸며보세요.</p>
                </div>
                <div className="p-6 border rounded-xl">
                  <div className="text-4xl mb-4">3️⃣</div>
                  <h3 className="font-bold mb-2">공유하기</h3>
                  <p className="text-sm text-gray-500">완성된 페이지 링크를<br/>인스타/트위터에 자랑하세요.</p>
                </div>
             </div>
          </div>

          <div className="bg-gray-50 p-8 rounded-2xl">
             <h2 className="text-2xl font-bold mb-6">자주 묻는 질문 (FAQ)</h2>
             <div className="space-y-4">
                <details className="group">
                  <summary className="font-bold cursor-pointer list-none flex justify-between">
                    온라인 다꾸를 SNS에 공유할 수 있나요?
                    <span className="group-open:rotate-180 transition-transform">▼</span>
                  </summary>
                  <p className="mt-2 text-gray-600">네. 완성된 온라인 다꾸는 고유 URL이 생성되며 트위터(X), 인스타 스토리 등에 공유할 수 있습니다.</p>
                </details>
                <hr />
                <details className="group">
                   <summary className="font-bold cursor-pointer list-none flex justify-between">
                     비용이 드나요?
                     <span className="group-open:rotate-180 transition-transform">▼</span>
                   </summary>
                   <p className="mt-2 text-gray-600">shakit은 현재 무료 베타 서비스 중입니다. 모든 기능을 무료로 이용해보세요.</p>
                </details>
             </div>
          </div>
        </section>
      </main>

      <footer className="bg-gray-900 text-gray-400 py-12 text-center text-sm">
        <p className="mb-2">shakit - Link-based decoration platform</p>
        <p>&copy; 2024 shakit. All rights reserved.</p>
      </footer>
    </div>
  );
};
