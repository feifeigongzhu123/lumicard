import type { Atmosphere, PaletteId } from '../types';
import { PALETTE_IDS, PALETTES } from '../lib/palettes';
import { ATMOSPHERES } from '../state/defaults';

interface Props {
  value: PaletteId;
  onChange: (id: PaletteId) => void;
  atmosphere: Atmosphere;
  onAtmosphere: (a: Atmosphere) => void;
  intensity: number;
  onIntensity: (v: number) => void;
}

export function StylePanel({ value, onChange, atmosphere, onAtmosphere, intensity, onIntensity }: Props) {
  return (
    <div className="panel-body">
      <div className="panel-section">
        <div className="panel-section-title">配色</div>
        <div className="palette-grid">
          {PALETTE_IDS.map((id) => {
            const p = PALETTES[id];
            const active = id === value;
            return (
              <button
                key={id}
                className={`palette-card ${active ? 'is-active' : ''}`}
                onClick={() => onChange(id)}
              >
                <span className="palette-dots">
                  <i style={{ background: p.accent }} />
                  <i style={{ background: p.accent2 }} />
                  <i style={{ background: p.paper }} />
                  <i style={{ background: p.night }} />
                </span>
                <span className="palette-name">{p.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="panel-section">
        <div className="panel-section-title">
          氛围
          <em>只做轻微环境光，不抢照片</em>
        </div>
        <div className="effect-grid">
          {ATMOSPHERES.map((a) => (
            <button
              key={a.id}
              className={`effect-chip ${atmosphere === a.id ? 'is-on' : ''}`}
              onClick={() => onAtmosphere(a.id)}
              title={a.desc}
            >
              <span className="effect-dot" />
              <span className="effect-name">{a.name}</span>
            </button>
          ))}
        </div>
        <p className="panel-note">{ATMOSPHERES.find((a) => a.id === atmosphere)?.desc}</p>
      </div>

      <div className="panel-section">
        <label className="field">
          <span className="field-label">
            强度
            <b>{Math.round(intensity * 100)}%</b>
          </span>
          <input
            type="range"
            min={0.4}
            max={1.6}
            step={0.05}
            value={intensity}
            disabled={atmosphere === 'none'}
            onChange={(e) => onIntensity(Number(e.target.value))}
          />
        </label>
      </div>
    </div>
  );
}
