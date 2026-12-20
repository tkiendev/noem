import { useState, type FormEvent } from 'react';
import { Check, Copy, Sparkles, X } from 'lucide-react';
import {
  GREETING_PRESETS,
  THEMES,
  buildShareUrl,
} from '../data/presets';
import type { GreetingData, ThemeKey } from '../types/christmas';

interface CustomizeModalProps {
  initialData: GreetingData;
  onSave: (nextData: GreetingData) => void;
  onClose: () => void;
}

export function CustomizeModal({
  initialData,
  onSave,
  onClose,
}: CustomizeModalProps) {
  const [form, setForm] = useState<GreetingData>(initialData);
  const [copied, setCopied] = useState(false);

  const handleApplyPreset = (presetId: string) => {
    const found = GREETING_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setForm((prev) => ({
      ...prev,
      title: found.title,
      message: found.message,
    }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave({
      ...form,
      recipient: form.recipient.trim() || 'Bạn Thân Mến',
      sender: form.sender.trim() || 'Người Gửi Yêu Thương',
      title: form.title.trim() || 'Giáng Sinh An Lành',
      message: form.message.trim() || GREETING_PRESETS[0].message,
    });
    onClose();
  };

  const handleCopyShareLink = async () => {
    const cleaned: GreetingData = {
      ...form,
      recipient: form.recipient.trim() || 'Bạn Thân Mến',
      sender: form.sender.trim() || 'Người Gửi Yêu Thương',
      title: form.title.trim() || 'Giáng Sinh An Lành',
      message: form.message.trim() || GREETING_PRESETS[0].message,
    };
    onSave(cleaned);
    const url = buildShareUrl(cleaned);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      window.history.replaceState(null, '', url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Tùy chỉnh thiệp Giáng Sinh">
      <div className="modal-glass">
        <div className="modal-header">
          <div className="modal-title-group">
            <Sparkles size={18} className="text-amber-300" />
            <h3>Tùy chỉnh thiệp &amp; Chia sẻ</h3>
          </div>
          <button
            type="button"
            className="mini-icon-btn mini-icon-btn--dark"
            onClick={onClose}
            aria-label="Đóng hộp thoại"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-grid-2">
            <label className="form-field">
              <span>Tên người nhận</span>
              <input
                type="text"
                maxLength={45}
                value={form.recipient}
                onChange={(e) => setForm({ ...form, recipient: e.target.value })}
                placeholder="Ví dụ: Minh Anh"
              />
            </label>

            <label className="form-field">
              <span>Tên người gửi</span>
              <input
                type="text"
                maxLength={45}
                value={form.sender}
                onChange={(e) => setForm({ ...form, sender: e.target.value })}
                placeholder="Ví dụ: Kiên"
              />
            </label>
          </div>

          <div className="form-field">
            <span>Mẫu lời chúc nhanh</span>
            <div className="preset-chips">
              {GREETING_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className={`preset-chip ${
                    form.message === preset.message ? 'is-selected' : ''
                  }`}
                  onClick={() => handleApplyPreset(preset.id)}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <label className="form-field">
            <span>Tiêu đề thiệp</span>
            <input
              type="text"
              maxLength={60}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Giáng Sinh An Lành"
            />
          </label>

          <label className="form-field">
            <span>Lời chúc ấm áp</span>
            <textarea
              rows={3}
              maxLength={320}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Viết lời chúc Giáng Sinh của bạn..."
            />
          </label>

          <div className="form-field">
            <span>Sắc màu không gian 3D &amp; Bìa thiệp</span>
            <div className="preset-chips">
              {(Object.keys(THEMES) as ThemeKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  className={`preset-chip ${form.theme === key ? 'is-selected' : ''}`}
                  onClick={() => setForm({ ...form, theme: key })}
                >
                  <span
                    className="theme-dot"
                    style={{ background: THEMES[key].accentHex }}
                  />
                  {THEMES[key].label}
                </button>
              ))}
            </div>
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="glass-btn"
              onClick={handleCopyShareLink}
            >
              {copied ? <Check size={15} /> : <Copy size={15} />}
              <span>{copied ? 'Đã sao chép link thiệp!' : 'Tạo & chép link gửi tặng'}</span>
            </button>

            <button type="submit" className="glass-btn glass-btn--accent">
              <Sparkles size={15} />
              <span>Áp dụng lên thiệp</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
