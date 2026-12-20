import { useEffect, useRef } from 'react';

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
  onReadyRef.current = onReady;
  onErrorRef.current = onError;

  useEffect(() => {
    let disposed = false;
    let checkTimer: number | null = null;

    const unlockAudio = () => {
      const player = playerRef.current;
      if (!player) return;
      try {
        player.unMute();
        player.setVolume(80);
        player.playVideo();
      } catch {
        // Bỏ qua nếu player chưa sẵn sàng
      }
      cleanupGestureListeners();
    };

    const cleanupGestureListeners = () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
      window.removeEventListener('touchstart', unlockAudio);
    };

    const bindGestureListeners = () => {
      window.addEventListener('pointerdown', unlockAudio, { passive: true });
      window.addEventListener('keydown', unlockAudio, { passive: true });
      window.addEventListener('touchstart', unlockAudio, { passive: true });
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
            player.setVolume(80);
            player.unMute();
            player.playVideo();
            onReadyRef.current?.();

            // Kiểm tra sau 600ms xem trình duyệt có cho phép autoplay có tiếng không
            checkTimer = window.setTimeout(() => {
              if (disposed) return;
              const state = player.getPlayerState();
              const isPlaying = state === 1;
              if (!isPlaying || player.isMuted()) {
                // Phát nền muted trước để nhạc chạy ngay, và bật tiếng ngay khi người dùng chạm vào trang
                player.mute();
                player.playVideo();
                bindGestureListeners();
              }
            }, 600);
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
  }, [videoId]);

  return (
    <>
      {/* Trình phát YouTube ẩn nhưng giữ kích thước hợp lệ để trình duyệt cho phép phát nhạc nền */}
      <div className="yt-hidden-player" aria-hidden="true">
        <div ref={containerRef} />
      </div>
    </>
  );
}
