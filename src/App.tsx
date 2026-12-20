import { useCallback, useEffect, useRef, useState } from 'react';
import { MailOpen } from 'lucide-react';
import { ChristmasScene3D } from './components/ChristmasScene3D';
import { CustomizeModal } from './components/CustomizeModal';
import { GreetingCard3D } from './components/GreetingCard3D';
import { WinterIntro } from './components/WinterIntro';
import { YouTubeMusicPlayer } from './components/YouTubeMusicPlayer';
import { THEMES, parseGreetingFromUrl } from './data/presets';
import type { GreetingData } from './types/christmas';

const YOUTUBE_VIDEO_ID = 'wYg7TAjhHao';

export function App() {
  const [greeting, setGreeting] = useState<GreetingData>(() =>
    parseGreetingFromUrl(),
  );
  const [showIntro, setShowIntro] = useState(true);
  const [isPanningScene, setIsPanningScene] = useState(false);

  const [isCardVisible, setIsCardVisible] = useState(false);
  const [isCardOpen, setIsCardOpen] = useState(false);
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);
  const [burstTrigger, setBurstTrigger] = useState(0);
  const [pageReady, setPageReady] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [musicReady, setMusicReady] = useState(false);

  const openCardTimerRef = useRef<number | null>(null);
  const activeTheme = THEMES[greeting.theme];

  const clearTimers = () => {
    if (openCardTimerRef.current !== null) {
      window.clearTimeout(openCardTimerRef.current);
      openCardTimerRef.current = null;
    }
  };

  useEffect(() => {
    const markPageReady = () => setPageReady(true);
    if (document.readyState === 'complete') {
      markPageReady();
    } else {
      window.addEventListener('load', markPageReady, { once: true });
    }

    const musicFallbackTimer = window.setTimeout(() => setMusicReady(true), 8000);

    return () => {
      window.clearTimeout(musicFallbackTimer);
      window.removeEventListener('load', markPageReady);
      clearTimers();
    };
  }, []);

  const loadingProgress = Math.min(
    100,
    12 +
      (pageReady ? 28 : 0) +
      (sceneReady ? 42 : 0) +
      (musicReady ? 18 : 0),
  );

  useEffect(() => {
    if (loadingProgress < 100) return;

    const autoClickTimer = window.setTimeout(() => {
      const x = Math.max(0, Math.floor(window.innerWidth / 2));
      const y = Math.max(0, Math.floor(window.innerHeight / 2));
      const target =
        document.elementFromPoint(x, y) ??
        document.body ??
        document.documentElement;
      const eventInit = {
        bubbles: true,
        cancelable: true,
        view: window,
        clientX: x,
        clientY: y,
      };

      target.dispatchEvent(new PointerEvent('pointerdown', eventInit));
      target.dispatchEvent(new MouseEvent('mousedown', eventInit));
      target.dispatchEvent(new MouseEvent('mouseup', eventInit));
      target.dispatchEvent(new MouseEvent('click', eventInit));
    }, 1000);

    return () => window.clearTimeout(autoClickTimer);
  }, [loadingProgress]);

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
    setIsPanningScene(true);
  }, []);

  const handleRevealComplete = useCallback(() => {
    setIsPanningScene(false);
    setIsCardVisible(true);
    setIsCardOpen(false);
    clearTimers();
    openCardTimerRef.current = window.setTimeout(() => {
      setIsCardOpen(true);
    }, 480);
  }, []);

  const handleTriggerFireworks = () => {
    setBurstTrigger((c) => c + 1);
  };

  return (
    <div className="app-root">
      {/* Trình phát bài hát YouTube chạy ngay khi vào trang */}
      <YouTubeMusicPlayer
        videoId={YOUTUBE_VIDEO_ID}
        onReady={() => setMusicReady(true)}
        onError={() => setMusicReady(true)}
      />

      {/* Khung cảnh 3D WebGL với các chế độ mặc định: Tuyết dày, Đèn vàng ấm, Đêm Ấm Áp */}
      <ChristmasScene3D
        theme={activeTheme}
        snowIntensity="magic"
        lightPattern="warm"
        isIntroActive={showIntro}
        isCardOpen={isCardVisible && isCardOpen}
        burstTrigger={burstTrigger}
        onRevealComplete={handleRevealComplete}
        onSceneReady={() => setSceneReady(true)}
      />

      {/* 10s đầu thuần khiết ngắm bầu trời cực quang & tuyết rơi 3D */}
      {showIntro && (
        <WinterIntro
          progress={loadingProgress}
          onComplete={handleIntroComplete}
        />
      )}

      {/* Giao diện tương tác chính khi hạ góc quay xuống cây thông */}
      {!showIntro && (
        <div className="ui-overlay">
          <header className="top-bar">
            <div className="top-bar__controls">
              {!isCardVisible && !isPanningScene && (
                <button
                  type="button"
                  className="glass-btn glass-btn--accent"
                  onClick={() => {
                    setIsCardVisible(true);
                    setIsCardOpen(true);
                    setBurstTrigger((c) => c + 1);
                  }}
                >
                  <MailOpen size={15} />
                  <span>Mở lại thiệp</span>
                </button>
              )}
            </div>
          </header>

          {/* Tấm thiệp gấp 3D ở trung tâm */}
          {isCardVisible && (
            <main className="card-center-layer">
              <GreetingCard3D
                greeting={greeting}
                theme={activeTheme}
                isOpen={isCardOpen}
                onToggleFlip={() => {
                  const next = !isCardOpen;
                  setIsCardOpen(next);
                  if (next) setBurstTrigger((c) => c + 1);
                }}
                onHideCard={() => {
                  setIsCardVisible(false);
                  setIsCardOpen(false);
                }}
                onTriggerMagic={handleTriggerFireworks}
                onOpenCustomize={() => setIsCustomizeOpen(true)}
              />
            </main>
          )}
        </div>
      )}

      {/* Modal Tùy Chỉnh & Chia Sẻ (mở từ nút cây bút trên thiệp) */}
      {isCustomizeOpen && (
        <CustomizeModal
          initialData={greeting}
          onSave={(nextData) => {
            setGreeting(nextData);
            setIsCardVisible(true);
            setIsCardOpen(true);
          }}
          onClose={() => setIsCustomizeOpen(false)}
        />
      )}
    </div>
  );
}

export default App;
