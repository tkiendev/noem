import { useEffect, useRef, useState } from 'react';
interface WinterIntroProps {
  onComplete: () => void;
  progress: number;
}

const INTRO_DURATION_MS = 10000;

export function WinterIntro({ onComplete, progress }: WinterIntroProps) {
  const [isFadingOut, setIsFadingOut] = useState(false);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const fadeTimer = window.setTimeout(() => {
      if (!completedRef.current) {
        setIsFadingOut(true);
      }
    }, INTRO_DURATION_MS - 450);

    const doneTimer = window.setTimeout(() => {
      if (!completedRef.current) {
        completedRef.current = true;
        onCompleteRef.current();
      }
    }, INTRO_DURATION_MS);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  return (
    <div
      className={`winter-intro winter-intro--transparent winter-intro--minimal ${
        isFadingOut ? 'winter-intro--fade-out' : ''
      }`}
      aria-label="Ngắm bầu trời cực quang và tuyết rơi trong 10 giây"
    >
      <div className="santa-flyby" aria-hidden="true">
        <svg viewBox="0 0 720 240" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="sleigh-body" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0" stopColor="#ed6961" />
              <stop offset=".48" stopColor="#c52d3d" />
              <stop offset="1" stopColor="#761526" />
            </linearGradient>
            <linearGradient id="deer-coat" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0" stopColor="#c28a61" />
              <stop offset="1" stopColor="#71432f" />
            </linearGradient>
            <g id="santa-reindeer" stroke="#38271f" strokeLinecap="round" strokeLinejoin="round">
              <path d="m85 49 12-6 3 6-11 7" fill="url(#deer-coat)" strokeWidth="2" />
              <ellipse cx="56" cy="59" rx="31" ry="17" fill="url(#deer-coat)" strokeWidth="2" />
              <path d="M34 53 24 32 17 25 27 21 41 34 47 49" fill="url(#deer-coat)" strokeWidth="2" />
              <ellipse cx="18" cy="22" rx="13" ry="10" fill="#c18a65" strokeWidth="2" />
              <path d="m8 17-11-6 7 13M25 14l5-8 1 11" fill="#9a6849" strokeWidth="2" />
              <path d="M12 14 5 5 1-3m4 8-7 1m10-4 3-9m4 12 7-8m-4 6 8-1" fill="none" stroke="#e4cfaa" strokeWidth="3" />
              <path d="M13 29q7 5 14 0" fill="none" stroke="#f4d8bd" strokeWidth="3" />
              <path d="m43 52 13 2m-13 5 12 2" fill="none" stroke="#e1bd9c" strokeWidth="2" opacity=".8" />
              <circle cx="8" cy="21" r="1.8" fill="#fff4dd" stroke="none" />
              <circle cx="5" cy="25" r="3.3" fill="#df3c4b" stroke="#84242e" strokeWidth="1" />
              <path d="m40 69-5 20m18-14-2 19m19-19 6 17m7-27 12 14" fill="none" stroke="#5d392b" strokeWidth="4" />
              <path d="m31 43 21 12m-5-7 13 9" fill="none" stroke="#c74342" strokeWidth="3" />
              <circle cx="32" cy="48" r="2" fill="#f3d170" stroke="none" />
            </g>
          </defs>

          <path className="sleigh-trail" d="M559 106Q622 76 692 100" fill="none" stroke="#f8d984" strokeWidth="2" strokeDasharray="2 12" strokeLinecap="round" />
          <g className="sleigh-sparkles" fill="#fff5cc">
            <circle cx="296" cy="75" r="3" />
            <circle cx="320" cy="104" r="2" />
            <circle cx="349" cy="62" r="2.5" />
            <path d="M286 119v10m-5-5h10M560 60v9m-4.5-4.5h9" stroke="#fff5cc" strokeWidth="1.5" />
          </g>

          <path d="M92 177Q220 161 355 153" fill="none" stroke="#d9c28d" strokeWidth="2" />
          <path d="M164 166Q250 157 365 149" fill="none" stroke="#d9c28d" strokeWidth="2" />
          <g transform="translate(52 94)">
            <g className="deer-gallop deer-gallop--lead">
              <use href="#santa-reindeer" transform="scale(.82)" />
            </g>
          </g>
          <g transform="translate(151 76)">
            <g className="deer-gallop deer-gallop--middle">
              <use href="#santa-reindeer" transform="scale(.78)" />
            </g>
          </g>
          <g transform="translate(246 91)">
            <g className="deer-gallop deer-gallop--rear">
              <use href="#santa-reindeer" transform="scale(.72)" />
            </g>
          </g>

            <g className="sleigh-bob">
              <path
                d="M382 132Q412 143 453 133l71-19q-9 37-52 49h-68q-19-9-22-31Z"
                fill="url(#sleigh-body)"
                stroke="#f1c96b"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <path d="M371 171q48 25 137 9 28-5 43-31 6-10 2-17" fill="none" stroke="#f1c96b" strokeWidth="5" strokeLinecap="round" />
              <path d="M378 160h143" stroke="#ffd875" strokeWidth="2" opacity=".85" />
              <path d="M390 136q45 8 124-14" fill="none" stroke="#ffe8a6" strokeWidth="2" opacity=".86" />
              <path d="m390 126 8-19 21 7 9 19m79-20 8-20 17 2 6 20" fill="#e1b54f" stroke="#f4d988" strokeWidth="2" strokeLinejoin="round" />

              <g stroke="#532b28" strokeWidth="2" strokeLinejoin="round">
                <path d="M454 78q14-18 31-5l13 27-16 20-26-10-12-19Z" fill="#b82032" />
                <path d="m461 103 20 7 9 18-13 6-18-17" fill="#a51c2d" />
                <path d="m480 111 18-4 12 11-6 8-20-4" fill="#a51c2d" />
                <path d="m489 127 16 1 7 6-2 6-22-2-5-5Z" fill="#1d2534" />
                <path d="m458 125 15 7 2 7-4 4-20-9-3-5Z" fill="#1d2534" />
                <path d="m454 84-17-12-14 3-3 7 21 10" fill="#bd2635" />
                <path d="m423 75-8-7" fill="none" stroke="#f0c4a4" strokeWidth="7" strokeLinecap="round" />
                <path d="M457 76q9-22 25-18 17 4 17 24l-13 10-24-4Z" fill="#f3c6a5" />
                <path d="M455 80q-2-25 20-31 23-5 29 18l-8 8-8-13q-13 11-31 9Z" fill="#bd2635" />
                <path d="M474 52q20-13 32 2l-4 9-27-4Z" fill="#fff0d5" />
                <circle cx="505" cy="53" r="4" fill="#fff5e8" stroke="#d7bd93" />
                <path d="M470 84q14 6 25-2l-2 19q-9 14-22 1Z" fill="#fff5e8" />
                <path d="M468 85q9-8 17 0" fill="none" stroke="#fff" strokeWidth="3" />
                <path d="M464 101q11 7 28 3" fill="none" stroke="#f1c96b" strokeWidth="4" />
                <circle cx="482" cy="105" r="2" fill="#fff0ad" stroke="none" />
                <circle cx="486" cy="82" r="1.5" fill="#432b25" stroke="none" />
              </g>

              <g className="santa-wave" stroke="#532b28" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m495 84 14-8 5-13" fill="none" stroke="#bd2635" strokeWidth="9" />
                <path d="m513 64 6-12" fill="none" stroke="#f0c4a4" strokeWidth="6" />
                <path d="m519 53 5-2" fill="none" stroke="#fff0d5" strokeWidth="5" />
              </g>

              <g>
                <path d="m514 88 17-18 20 6 8 24-19 11-22-7Z" fill="#1f7555" stroke="#f1c96b" strokeWidth="2" />
                <path d="m528 78 7-17 16 5 3 14Z" fill="#b52d3a" stroke="#f1c96b" strokeWidth="2" />
                <path d="m546 94 13-13 14 5 3 18-18 8Z" fill="#d9a83b" stroke="#f1c96b" strokeWidth="2" />
                <path d="M523 76q8-11 19-4m17 18q7-9 15-2" fill="none" stroke="#fff0c2" strokeWidth="3" />
                <circle cx="555" cy="62" r="5" fill="#fff0a8" />
              </g>
            </g>
        </svg>
      </div>
      <div className="winter-loading" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
        <div className="winter-loading__meta">
          <span>Đang tải thế giới tuyết</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="winter-loading__track">
          <div className="winter-loading__fill" style={{ width: `${progress}%` }} />
        </div>
      </div>
    </div>
  );
}
