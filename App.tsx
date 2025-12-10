import React, { useState, useEffect } from 'react';
import { LandingPage } from './components/LandingPage';
import { CanvasEditor } from './components/canvas/CanvasEditor';
import { authService, dbService } from './lib/service';
import { ShakitDoc, UserDoc } from './types';
import { RenderLinkCard, RenderText, RenderPixelImage, RenderSticker } from './components/canvas/RenderItems';
import { Button } from './components/ui/Button';

// Simple Router State
type ViewState = 
  | { type: 'home' }
  | { type: 'editor'; doc: ShakitDoc }
  | { type: 'public'; docId: string };

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>({ type: 'home' });
  const [user, setUser] = useState<UserDoc | null>(null);
  const [publicDocs, setPublicDocs] = useState<ShakitDoc[]>([]);
  const [currentPublicDoc, setCurrentPublicDoc] = useState<ShakitDoc | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);

  // 1. Check URL parameters on load to handle shared links
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const docId = params.get('id');
    if (docId) {
      setView({ type: 'public', docId });
    }

    // Handle browser back button
    const handlePopState = () => {
      const currentParams = new URLSearchParams(window.location.search);
      const currentDocId = currentParams.get('id');
      if (currentDocId) {
        setView({ type: 'public', docId: currentDocId });
      } else {
        setView({ type: 'home' });
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // 2. Auth Listener
  useEffect(() => {
    const unsubscribe = authService.onUserChange((currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // 3. Load Public Docs (Gallery)
  useEffect(() => {
    const loadData = async () => {
      const docs = await dbService.getPublicShakits();
      setPublicDocs(docs);
    };
    loadData();
  }, [view]);

  // 4. Load specific doc details when view changes to 'public'
  useEffect(() => {
    if (view.type === 'public') {
      const loadDoc = async () => {
        const doc = await dbService.getShakit(view.docId);
        setCurrentPublicDoc(doc);
      };
      loadDoc();
    } else {
      setCurrentPublicDoc(null);
    }
  }, [view]);

  // Navigation Helpers
  const goHome = () => {
    window.history.pushState({}, '', '/');
    setView({ type: 'home' });
  };

  const goToPublicDoc = (id: string) => {
    window.history.pushState({}, '', `?id=${id}`);
    setView({ type: 'public', docId: id });
  };

  const handleStart = async () => {
    if (user) {
      createAndEnterDoc(user);
    } else {
      setShowLoginModal(true);
    }
  };

  const performLogin = async () => {
    try {
      const currentUser = await authService.login();
      setShowLoginModal(false);
      createAndEnterDoc(currentUser);
    } catch (e) {
      alert("로그인에 실패했습니다. 팝업 차단을 확인해주세요.");
    }
  };

  const createAndEnterDoc = async (userDoc: UserDoc) => {
    const newDoc = await dbService.createShakit(userDoc);
    // Editor url is not persistent in this simple router, just state
    window.history.pushState({}, '', '/'); 
    setView({ type: 'editor', doc: newDoc });
  };

  const handleSaveDoc = async (doc: ShakitDoc) => {
    try {
      await dbService.saveShakit(doc);
      const originalTitle = document.title;
      document.title = "저장됨! - shakit";
      setTimeout(() => document.title = originalTitle, 2000);
    } catch (e) {
      console.error("Save failed", e);
      alert("저장에 실패했습니다.");
    }
  };

  const copyLink = () => {
    if (currentPublicDoc) {
      const url = `${window.location.origin}?id=${currentPublicDoc.id}`;
      navigator.clipboard.writeText(url).then(() => {
        alert("링크가 복사되었습니다! 친구들에게 공유해보세요.");
      });
    }
  };

  // --- Render Login Modal ---
  const LoginModal = () => (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm text-center transform scale-100 transition-all">
        <h2 className="text-xl font-bold font-gaegu text-gray-800 mb-2">로그인</h2>
        <p className="text-sm text-gray-500 mb-6 font-dodum">
          나만의 온라인 다꾸를 저장하고 공유하려면<br/>
          Google 로그인이 필요합니다.
        </p>
        
        <button 
          onClick={performLogin}
          className="w-full flex items-center justify-center gap-3 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium py-3 px-4 rounded-lg transition-colors shadow-sm"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          Google 계정으로 계속하기
        </button>
        
        <button 
          onClick={() => setShowLoginModal(false)}
          className="mt-4 text-sm text-gray-400 hover:text-gray-600 underline"
        >
          취소
        </button>
      </div>
    </div>
  );

  // --- Render Views ---

  if (view.type === 'editor') {
    return (
      <CanvasEditor 
        initialDoc={view.doc}
        onSave={handleSaveDoc}
        onExit={goHome}
      />
    );
  }

  if (view.type === 'public' && currentPublicDoc) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4 font-dodum">
        <div className="bg-white p-4 w-full max-w-md shadow-sm rounded-t-xl flex justify-between items-center z-10 relative">
            <div className="flex items-center gap-2">
               <button onClick={goHome} className="text-gray-500 hover:text-gray-900">
                 ←
               </button>
               <div>
                 <h1 className="font-bold truncate max-w-[180px] text-sm md:text-base">{currentPublicDoc.title}</h1>
                 <p className="text-xs text-gray-500">{currentPublicDoc.handle}</p>
               </div>
            </div>
            <Button size="sm" variant="outline" onClick={goHome}>Make Mine</Button>
        </div>
        <div 
          className="relative shadow-2xl bg-white overflow-hidden"
          style={{ 
            width: '100%', 
            maxWidth: '500px', 
            aspectRatio: '4/5',
            backgroundColor: currentPublicDoc.backgroundColor 
          }}
        >
             {/* Read-only rendering */}
             {currentPublicDoc.items.map(item => (
                <div 
                  key={item.id}
                  className="absolute pointer-events-none"
                  style={{
                    left: `${item.x * 100}%`,
                    top: `${item.y * 100}%`,
                    width: `${item.width * 100}%`,
                    height: `${item.height * 100}%`,
                    zIndex: item.zIndex,
                    transform: `rotate(${item.rotation}deg)`,
                  }}
                >
                  <div className="w-full h-full pointer-events-auto">
                    {item.type === 'link_card' && 
                      <a href={(item as any).url} target="_blank" rel="noopener noreferrer" className="block w-full h-full">
                        <RenderLinkCard item={item as any} />
                      </a>
                    }
                    {item.type === 'text' && <RenderText item={item as any} />}
                    {item.type === 'pixel_image' && <RenderPixelImage item={item as any} />}
                    {item.type === 'sticker' && <RenderSticker item={item as any} />}
                  </div>
                </div>
             ))}
             
             {/* Grid Overlay */}
             <div 
              className="absolute inset-0 pointer-events-none opacity-20" 
              style={{ 
                backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', 
                backgroundSize: '20px 20px' 
              }} 
             />
        </div>
        <div className="mt-4 flex gap-4">
           <Button onClick={() => alert("좋아요 기능은 준비 중입니다!")}>❤️ Like {currentPublicDoc.likeCount}</Button>
           <Button variant="secondary" onClick={copyLink}>Share Link</Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <LandingPage 
        onStart={handleStart}
        publicShakits={publicDocs}
        onView={goToPublicDoc}
      />
      {showLoginModal && <LoginModal />}
    </>
  );
};

export default App;