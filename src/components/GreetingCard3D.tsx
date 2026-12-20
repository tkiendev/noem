import { useState, type MouseEvent } from 'react';
import { Sparkles, X, BookOpen, Eye, PenLine } from 'lucide-react';
import type { GreetingData, ThemeConfig } from '../types/christmas';

interface GreetingCard3DProps {
  greeting: GreetingData;
  theme: ThemeConfig;
  isOpen: boolean;
  onToggleFlip: () => void;
  onHideCard: () => void;
  onTriggerMagic: () => void;
  onOpenCustomize: () => void;
}

export function GreetingCard3D({
  greeting,
  theme,
  isOpen,
  onToggleFlip,
  onHideCard,
  onTriggerMagic,
  onOpenCustomize,
}: GreetingCard3DProps) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (isOpen) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: -py * 10,
      ry: px * 12,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  return (
    <div className="card-stage">
      <div
        className={`card-3d-book ${isOpen ? 'is-opened' : ''}`}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: isOpen
            ? undefined
            : `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
      >
        {/* Nửa phải (Trang trong chứa lời chúc - cố định làm nền bên phải) */}
        <div className="card-page card-page--right">
          <div className="card-paper-border">
            <div className="card-page__top-actions">
              <span className="card-year-pill">Noel • 2026</span>
              <div className="card-icon-actions">
                <button
                  type="button"
                  className="mini-icon-btn"
                  onClick={onOpenCustomize}
                  title="Chỉnh sửa lời chúc"
                >
                  <PenLine size={14} />
                </button>
                <button
                  type="button"
                  className="mini-icon-btn"
                  onClick={onHideCard}
                  title="Thu gọn để ngắm cảnh 3D"
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            <div className="card-message-body">
              <p className="card-salutation">Gửi {greeting.recipient},</p>
              <h2 className="card-title">{greeting.title}</h2>
              <div className="card-divider">
                <span />
                <Sparkles size={13} />
                <span />
              </div>
              <p className="card-wish-text">{greeting.message}</p>
            </div>

            <div className="card-signature-block">
              <p className="card-signature-label">Thân mến,</p>
              <p className="card-signature-name">{greeting.sender}</p>
            </div>

            <div className="card-inner-footer">
              <button
                type="button"
                className="card-action-link"
                onClick={onToggleFlip}
              >
                <BookOpen size={14} />
                <span>Đóng bìa thiệp</span>
              </button>
              <button
                type="button"
                className="card-action-link card-action-link--primary"
                onClick={onHideCard}
              >
                <Eye size={14} />
                <span>Ngắm không gian 3D</span>
              </button>
            </div>
          </div>
        </div>

        {/* Cánh cửa bìa lật 3D (Mặt trước là bìa thiệp, mặt sau là trang trái khi mở ra) */}
        <div
          className="card-flipper"
          onClick={!isOpen ? onToggleFlip : undefined}
          role={!isOpen ? 'button' : undefined}
          tabIndex={!isOpen ? 0 : undefined}
          onKeyDown={(e) => {
            if (!isOpen && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault();
              onToggleFlip();
            }
          }}
        >
          {/* Mặt trước bìa thiệp */}
          <div
            className="card-face card-face--front"
            style={{ background: theme.cardCoverBg }}
          >
            <div
              className="card-foil-frame"
              style={{ borderColor: `${theme.cardAccent}66` }}
            >
              <button
                type="button"
                className="card-close-floating"
                onClick={(e) => {
                  e.stopPropagation();
                  onHideCard();
                }}
                title="Thu gọn để ngắm cảnh 3D"
              >
                <X size={15} />
              </button>

              <div className="card-front-emblem" style={{ color: theme.cardAccent }}>
                {/* Họa tiết cây thông và bông tuyết SVG vàng kim */}
                <svg
                  viewBox="0 0 120 140"
                  className="card-emblem-svg"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M60 12L64.5 23L76 23L66.8 29.8L70.2 41L60 34.2L49.8 41L53.2 29.8L44 23L55.5 23L60 12Z"
                    fill="currentColor"
                    opacity="0.95"
                  />
                  <path
                    d="M60 40L84 72H71L92 98H74L98 122H22L46 98H28L49 72H36L60 40Z"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />
                  <rect
                    x="55"
                    y="122"
                    width="10"
                    height="12"
                    rx="1.5"
                    fill="currentColor"
                    opacity="0.85"
                  />
                  <circle cx="52" cy="70" r="2.6" fill="currentColor" />
                  <circle cx="67" cy="84" r="2.6" fill="currentColor" />
                  <circle cx="48" cy="106" r="2.8" fill="currentColor" />
                  <circle cx="72" cy="112" r="2.8" fill="currentColor" />
                </svg>
              </div>

              <span className="card-front-kicker" style={{ color: theme.cardAccent }}>
                SEASON&apos;S GREETINGS • 2026
              </span>
              <h1 className="card-front-heading">Merry Christmas</h1>
              <p className="card-front-recipient">
                Dành tặng <strong>{greeting.recipient}</strong>
              </p>

              <div className="card-wax-seal" style={{ borderColor: theme.cardAccent }}>
                <Sparkles size={16} style={{ color: theme.cardAccent }} />
              </div>

              <div className="card-open-prompt">
                <span>Chạm để mở thiệp</span>
              </div>
            </div>
          </div>

          {/* Mặt sau bìa thiệp (trang bên trái khi thiệp mở ra) */}
          <div
            className="card-face card-face--back"
            style={{ background: theme.cardCoverBg }}
          >
            <div
              className="card-foil-frame card-foil-frame--inner-left"
              style={{ borderColor: `${theme.cardAccent}4d` }}
            >
              <div className="inner-left-ornament" style={{ color: theme.cardAccent }}>
                <Sparkles size={22} />
              </div>
              <blockquote className="inner-left-quote">
                “Mùa đông không chỉ mang theo những bông tuyết trắng, mà còn thắp lên ánh sáng ấm áp nhất trong tim mỗi người.”
              </blockquote>
              <div className="inner-left-actions">
                <button
                  type="button"
                  className="magic-seal-btn"
                  onClick={onTriggerMagic}
                >
                  <Sparkles size={15} />
                  <span>Bắn pháo hoa rực rỡ</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
