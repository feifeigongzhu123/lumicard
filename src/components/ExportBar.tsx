import type { ReactNode } from 'react';

interface Props {
  busyKind: 'png' | 'gif' | null;
  onPng: () => void;
  onGif: () => void;
}

export function ExportBar({ busyKind, onPng, onGif }: Props) {
  return (
    <div className="export-bar">
      <button className="btn btn-outline" onClick={onPng} disabled={!!busyKind}>
        <IconImage />
        导出 PNG
      </button>
      <button className="btn btn-primary" onClick={onGif} disabled={!!busyKind}>
        <IconPlay />
        导出 GIF
      </button>
    </div>
  );
}

export function ProgressOverlay({
  kind,
  progress,
  label,
}: {
  kind: 'png' | 'gif';
  progress: number;
  label: string;
}) {
  return (
    <div className="overlay">
      <div className="overlay-card">
        <div className="overlay-title">{kind === 'gif' ? '正在生成动图' : '正在生成高清图片'}</div>
        <div className="overlay-track">
          <div className="overlay-fill" style={{ width: `${Math.round(progress * 100)}%` }} />
        </div>
        <div className="overlay-meta">
          <span>{label}</span>
          <span>{Math.round(progress * 100)}%</span>
        </div>
      </div>
    </div>
  );
}

function IconImage(): ReactNode {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="4" width="18" height="16" rx="3" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="8.5" cy="9" r="1.6" fill="currentColor" />
      <path d="M4 17l4.5-5 3.5 4 3-3 5 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconPlay(): ReactNode {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="4" width="18" height="16" rx="3" stroke="currentColor" strokeWidth="1.6" />
      <path d="M10 9l5 3-5 3V9z" fill="currentColor" />
    </svg>
  );
}
