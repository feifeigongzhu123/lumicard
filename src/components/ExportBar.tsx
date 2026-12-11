import type { ReactNode } from 'react';

type BusyKind = 'png' | 'gif' | 'mp4';

interface Props {
  busyKind: BusyKind | null;
  onPng: () => void;
  onGif: () => void;
  onMp4: () => void;
}

export function ExportBar({ busyKind, onPng, onGif, onMp4 }: Props) {
  return (
    <div className="export-bar">
      <button className="btn btn-outline" onClick={onPng} disabled={!!busyKind}>
        <IconImage />
        导出 PNG
      </button>
      <button className="btn btn-outline" onClick={onGif} disabled={!!busyKind}>
        <IconPlay />
        导出 GIF
      </button>
      <button className="btn btn-primary" onClick={onMp4} disabled={!!busyKind}>
        <IconFilm />
        导出 MP4
      </button>
    </div>
  );
}

export function ProgressOverlay({
  kind,
  progress,
  label,
}: {
  kind: BusyKind;
  progress: number;
  label: string;
}) {
  const title =
    kind === 'gif' ? '正在生成动图' : kind === 'mp4' ? '正在生成视频' : '正在生成高清图片';
  return (
    <div className="overlay">
      <div className="overlay-card">
        <div className="overlay-title">{title}</div>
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

function IconFilm(): ReactNode {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="5" width="18" height="14" rx="2.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M7 5v14M17 5v14M3 9h4M3 15h4M17 9h4M17 15h4" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}
