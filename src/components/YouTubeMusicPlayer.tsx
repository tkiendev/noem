import { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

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
  autoStart: boolean;
  onReady?: () => void;
  onError?: () => void;
}

export function YouTubeMusicPlayer({
  videoId,
  autoStart,
  onReady,
  onError,
}: YouTubeMusicPlayerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const onReadyRef = useRef(onReady);
  const onErrorRef = useRef(onError);
  const [needsUserGesture, setNeedsUserGesture] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const [isAudioEnabled, setIsAudioEnabled] = useState(false);
  onReadyRef.current = onReady;
  onErrorRef.current = onError;

  const attemptPlayback = useCallback((fromUserGesture: boolean) => {
    try {
      const player = playerRef.current;
      if (!player) {
        setAudioError(true);
        return;
      }

      player.unMute();
      player.setVolume(80);
      player.playVideo();

      setAudioError(false);
      if (fromUserGesture) {
        setIsAudioEnabled(true);
        setNeedsUserGesture(false);
      }
    } catch (error) {
      console.error('Unable to start audio playback.', error);
      setAudioError(true);
    }
  }, []);

  const enableAudio = useCallback(() => {
    const player = playerRef.current;
    if (!player) {
      setAudioError(true);
      return;
    }

    if (isAudioEnabled) {
      player.mute();
      setIsAudioEnabled(false);
      setNeedsUserGesture(false);
      return;
    }

    attemptPlayback(true);
  }, [attemptPlayback, isAudioEnabled]);

  useEffect(() => {
    if (!autoStart) return;

    let verifyTimer: number | null = null;
    const autoStartTimer = window.setTimeout(() => {
      attemptPlayback(false);
      verifyTimer = window.setTimeout(() => {
        const player = playerRef.current;
        const isPlayingWithSound =
          !!player && player.getPlayerState() === 1 && !player.isMuted();
        setIsAudioEnabled(isPlayingWithSound);
        setNeedsUserGesture(!isPlayingWithSound);
      }, 700);
    }, 1000);

    return () => {
      window.clearTimeout(autoStartTimer);
      if (verifyTimer !== null) window.clearTimeout(verifyTimer);
    };
  }, [attemptPlayback, autoStart]);

  useEffect(() => {
    let disposed = false;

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
            player.mute();
            player.playVideo();
            onReadyRef.current?.();
          },
          onStateChange: (event) => {
            if (!disposed && event.data === 0) {
              event.target.playVideo();
            }
          },
          onError: (event) => {
            if (!disposed) {
              if (event.data === 101 || event.data === 150 || event.data === 100) {
                onErrorRef.current?.();
              }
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
      try {
        playerRef.current?.destroy();
      } catch {
        // ignore
      }
      playerRef.current = null;
    };
  }, [attemptPlayback, videoId]);

  return (
    <>
      <div className="yt-hidden-player" aria-hidden="true">
        <div ref={containerRef} />
      </div>
      {(autoStart || needsUserGesture) && (
        <button
          type="button"
          className="audio-unlock-toast"
          onClick={enableAudio}
          title={
            audioError
              ? 'Thử phát âm thanh YouTube lại'
              : isAudioEnabled
                ? 'Tắt âm thanh YouTube'
                : 'Phát âm thanh YouTube'
          }
          aria-label={
            audioError
              ? 'Thử phát âm thanh YouTube lại'
              : isAudioEnabled
                ? 'Tắt âm thanh YouTube'
                : 'Phát âm thanh YouTube'
          }
        >
          {isAudioEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
        </button>
      )}
    </>
  );
}
