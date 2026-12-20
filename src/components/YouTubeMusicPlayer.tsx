import { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';

interface YTPlayer {
  playVideo: () => void;
  mute: () => void;
  unMute: () => void;
  isMuted: () => boolean;
  setVolume: (vol: number) => void;
  getPlayerState: () => number;
  destroy: () => void;
}

interface YTNamespace {
  Player: new (
    elementId: string | HTMLElement,
    options: {
      height?: string | number;
      width?: string | number;
      videoId: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (event: { target: YTPlayer }) => void;
        onStateChange?: (event: { data: number; target: YTPlayer }) => void;
        onError?: (event: { data: number }) => void;
      };
    },
  ) => YTPlayer;
  PlayerState?: {
    PLAYING: number;
    PAUSED: number;
    ENDED: number;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface YouTubeMusicPlayerProps {
  videoId: string;
  onReady?: () => void;
  onError?: () => void;
}

export function YouTubeMusicPlayer({ videoId, onReady, onError }: YouTubeMusicPlayerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const onReadyRef = useRef(onReady);
  const onErrorRef = useRef(onError);
  const [needsUserGesture, setNeedsUserGesture] = useState(false);
  onReadyRef.current = onReady;
  onErrorRef.current = onError;

  const enableAudio = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;

    player.unMute();
    player.setVolume(80);
    player.playVideo();
    setNeedsUserGesture(false);
    window.removeEventListener('pointerdown', enableAudio);
    window.removeEventListener('keydown', enableAudio);
    window.removeEventListener('touchstart', enableAudio);
  }, []);

  useEffect(() => {
    let disposed = false;
    let checkTimer: number | null = null;
    let gestureListenersBound = false;

    const cleanupGestureListeners = () => {
      if (!gestureListenersBound) return;
      gestureListenersBound = false;
      window.removeEventListener('pointerdown', enableAudio);
      window.removeEventListener('keydown', enableAudio);
      window.removeEventListener('touchstart', enableAudio);
    };

    const bindGestureListeners = () => {
      if (gestureListenersBound) return;
      gestureListenersBound = true;
      window.addEventListener('pointerdown', enableAudio, { passive: true });
      window.addEventListener('keydown', enableAudio, { passive: true });
      window.addEventListener('touchstart', enableAudio, { passive: true });
    };

    const initPlayer = () => {
      if (disposed || !containerRef.current || !window.YT?.Player) return;

      playerRef.current = new window.YT.Player(containerRef.current, {
        width: 240,
        height: 180,
        videoId,
        playerVars: {
          autoplay: 1,
          controls: 0,
          disablekb: 1,
          fs: 0,
          loop: 1,
          playlist: videoId,
          playsinline: 1,
          rel: 0,
          origin: window.location.origin,
        },
        events: {
          onReady: (event) => {
            if (disposed) return;
            const player = event.target;
            bindGestureListeners();
            player.setVolume(80);
            player.unMute();
            player.playVideo();
            onReadyRef.current?.();

            // Chờ trình duyệt quyết định autoplay có tiếng trước khi yêu cầu tương tác.
            checkTimer = window.setTimeout(() => {
              if (disposed) return;
              const state = player.getPlayerState();
              const isPlaying = state === 1;
              if (!isPlaying || player.isMuted()) {
                player.mute();
                player.playVideo();
                setNeedsUserGesture(true);
              } else {
                cleanupGestureListeners();
              }
            }, 1000);
          },
          onStateChange: (event) => {
            if (disposed) return;
            // Nếu video kết thúc, phát lại
            if (event.data === 0) {
              event.target.playVideo();
            }
          },
          onError: (event) => {
            if (disposed) return;
            // Mã lỗi 101 / 150 nghĩa là video bị chủ sở hữu tắt tính năng nhúng ngoài YouTube
            if (event.data === 101 || event.data === 150 || event.data === 100) {
              onErrorRef.current?.();
            }
          },
        },
      });
    };

    if (window.YT?.Player) {
      initPlayer();
    } else {
      const prevReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prevReady?.();
        initPlayer();
      };

      const existingScript = document.querySelector(
        'script[src="https://www.youtube.com/iframe_api"]',
      );
      if (!existingScript) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        tag.async = true;
        document.head.appendChild(tag);
      }
    }

    return () => {
      disposed = true;
      if (checkTimer !== null) window.clearTimeout(checkTimer);
      cleanupGestureListeners();
      try {
        playerRef.current?.destroy();
      } catch {
        // ignore
      }
      playerRef.current = null;
    };
  }, [enableAudio, videoId]);

  return (
    <>
      {/* Trình phát YouTube ẩn nhưng giữ kích thước hợp lệ để trình duyệt cho phép phát nhạc nền */}
      <div className="yt-hidden-player" aria-hidden="true">
        <div ref={containerRef} />
      </div>
      {needsUserGesture && (
        <button
          type="button"
          className="audio-unlock-toast"
          onClick={enableAudio}
        >
          <Volume2 size={16} />
          <span>Nhấn để bật âm thanh</span>
        </button>
      )}
    </>
  );
}
