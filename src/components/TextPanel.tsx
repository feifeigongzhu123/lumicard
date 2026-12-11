import type { CardTexts } from '../types';

interface Preset {
  id: string;
  name: string;
  texts: CardTexts;
}

interface Props {
  texts: CardTexts;
  onChange: (patch: Partial<CardTexts>) => void;
  onReset: () => void;
  presets: Preset[];
  onApplyPreset: (texts: CardTexts) => void;
}

const FIELDS: { key: keyof CardTexts; label: string; placeholder: string; multiline?: boolean; hint?: string }[] = [
  { key: 'to', label: '称呼', placeholder: '亲爱的你：' },
  { key: 'title', label: '主标题', placeholder: '生日快乐', hint: '会按版面自动缩放' },
  { key: 'message', label: '祝福语', placeholder: '写点什么…', multiline: true, hint: '支持换行，最长约 3–9 行' },
  { key: 'from', label: '落款', placeholder: '—— 爱你的我' },
  { key: 'date', label: '日期 / 小字', placeholder: '2026.12.11' },
];

export function TextPanel({ texts, onChange, onReset, presets, onApplyPreset }: Props) {
  return (
    <div className="panel-body">
      <div className="panel-section">
        <div className="panel-section-title">
          一键文案
          <em>点一下，五处文字一起换</em>
        </div>
        <div className="preset-row">
          {presets.map((p) => (
            <button
              key={p.id}
              className={`preset-chip ${texts.title === p.texts.title ? 'is-on' : ''}`}
              onClick={() => onApplyPreset(p.texts)}
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>

      {FIELDS.map((f) => (
        <label className="field" key={f.key}>
          <span className="field-label">
            {f.label}
            {f.hint && <em>{f.hint}</em>}
            <b>{texts[f.key].length}</b>
          </span>
          {f.multiline ? (
            <textarea
              rows={4}
              value={texts[f.key]}
              placeholder={f.placeholder}
              onChange={(e) => onChange({ [f.key]: e.target.value })}
            />
          ) : (
            <input
              value={texts[f.key]}
              placeholder={f.placeholder}
              onChange={(e) => onChange({ [f.key]: e.target.value })}
            />
          )}
        </label>
      ))}
      <button className="btn btn-ghost btn-block" onClick={onReset}>
        恢复此模板默认文案
      </button>
    </div>
  );
}
