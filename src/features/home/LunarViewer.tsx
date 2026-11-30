'use client';

import { useState } from 'react';
import { Layers3, Minus, Moon, Pause, Play, Plus } from 'lucide-react';
import { RecursiveOrbit } from './RecursiveOrbit';

export function LunarViewer() {
  const [mode, setMode] = useState<'moon' | 'orbits'>('moon');
  const [zoom, setZoom] = useState(0);
  const [depth, setDepth] = useState(2);
  const [playing, setPlaying] = useState(false);
  const recursive = mode === 'orbits';
  const scale = 1 + zoom * 0.25;
  const level = recursive ? depth : zoom;

  function showOrbits() {
    if (recursive) return;
    setPlaying(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    setMode('orbits');
  }

  function adjust(amount: number) {
    if (recursive) setDepth(depth + amount);
    else setZoom(zoom + amount);
  }

  return (
    <figure className="lunar-viewer" aria-label="Interactive lunar artwork">
      {recursive ? <RecursiveOrbit depth={depth} playing={playing} /> : (
        <div className="lunar-image" style={{ transform: `scale(${scale})` }}>
          <img fetchPriority="high" src="/art/lunar-hero.webp" width="1254" height="1254"
            alt="Cratered silver moon in violet shadow, encircled by a thin orbit" />
        </div>
      )}
      <div className="viewer-modes" role="group" aria-label="Lunar viewer mode">
        <button type="button" aria-pressed={!recursive} onClick={() => setMode('moon')}>
          <Moon size={12} aria-hidden="true" /> Moon
        </button>
        <button type="button" aria-pressed={recursive} onClick={showOrbits}>
          <Layers3 size={12} aria-hidden="true" /> Recursive orbits
        </button>
      </div>
      {['tl', 'tr', 'bl', 'br'].map((corner) => (
        <span key={corner} className={`scope-corner ${corner}`} aria-hidden="true" />
      ))}
      <figcaption>
        <span className="viewer-key"><i />{recursive ? 'ORBIT DEPTH' : 'LUNAR VIEW'}</span>
        <span className="zoom-level" aria-live="polite">{recursive ? depth : `${scale.toFixed(2)}×`}</span>
      </figcaption>
      <div className="viewer-controls">
        {recursive && (
          <button type="button" aria-label={playing ? 'Pause orbits' : 'Play orbits'}
            title={playing ? 'Pause orbits' : 'Play orbits'} onClick={() => setPlaying(!playing)}>
            {playing ? <Pause size={13} /> : <Play size={13} />}
          </button>
        )}
        <button type="button" disabled={level <= (recursive ? 1 : 0)} onClick={() => adjust(-1)}
          aria-label={recursive ? 'Decrease orbit depth' : 'Zoom out'} title={recursive ? 'Decrease orbit depth' : 'Zoom out'}>
          <Minus size={14} />
        </button>
        <button type="button" disabled={level >= (recursive ? 4 : 3)} onClick={() => adjust(1)}
          aria-label={recursive ? 'Increase orbit depth' : 'Zoom in'} title={recursive ? 'Increase orbit depth' : 'Zoom in'}>
          <Plus size={14} />
        </button>
      </div>
    </figure>
  );
}
