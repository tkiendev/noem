import { useCallback, useEffect, useRef, useState } from 'react';
import { MailOpen, Sparkles } from 'lucide-react';
import { ChristmasScene3D } from './components/ChristmasScene3D';
import { WinterIntro } from './components/WinterIntro';
import { YouTubeMusicPlayer } from './components/YouTubeMusicPlayer';
import { THEMES, parseGreetingFromUrl } from './data/presets';
import type { GreetingData } from './types/christmas';

const YOUTUBE_VIDEO_ID = 'wYg7TAjhHao';

export function App() {
  const [greeting] = useState<GreetingData>(() => parseGreetingFromUrl());
  const [showIntro, setShowIntro] = useState(true);
  const [isPanningScene, setIsPanningScene] = useState(false);

  const [isCardVisible, setIsCardVisible] = useState(false);
  const [isCardOpen, setIsCardOpen] = useState(false);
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
        autoStart={loadingProgress >= 100}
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
        greeting={greeting}
        isGreetingVisible={isCardVisible}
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
              {!isPanningScene && (
                <button
                  type="button"
                  className="glass-btn glass-btn--accent"
                  aria-label={isCardVisible ? 'Ẩn lời chúc' : 'Hiện lời chúc'}
                  onClick={() => {
                    if (isCardVisible) {
                      setIsCardVisible(false);
                      setIsCardOpen(false);
                    } else {
                      setIsCardVisible(true);
                      setIsCardOpen(true);
                      setBurstTrigger((c) => c + 1);
                    }
                  }}
                >
                  <MailOpen size={15} />
                </button>
              )}
              {isCardVisible && !isPanningScene && (
                <button
                  type="button"
                  className="glass-btn glass-btn--accent"
                  aria-label="Gửi pháo hoa"
                  onClick={handleTriggerFireworks}
                >
                  <Sparkles size={15} />
                </button>
              )}
            </div>
          </header>
        </div>
      )}

    </div>
  );
}

export default App;
