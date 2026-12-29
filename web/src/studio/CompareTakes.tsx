// web/src/studio/CompareTakes.tsx
// Two takes side by side. Either side can be changed; Play both starts the
// two videos together from the beginning. On a shot, either one can be starred.
import { useEffect, useRef, useState } from "react";
import { Icon } from "../app/icons";
import { isVideo } from "./format";
import { keepTabInside } from "./keepTabInside";
import "./compare.css";

export interface ComparedTake {
  id: string;
  name: string;
  media: string;
  /** Model, resolution, cost: one short line. */
  note: string;
}

export function CompareTakes({ takes, first, starred, onStar, onClose }: {
  takes: ComparedTake[];
  /** The take shown on the left; the right starts on the next one in the list. */
  first: string;
  starred?: string | null;
  onStar?(id: string): void;
  onClose(): void;
}) {
  const [sides, setSides] = useState(() => [first, (takes.find((t) => t.id !== first) ?? takes[0]).id]);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);
  const closeRef = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      keepTabInside(e, panel.current);
      if (e.key !== "Escape" || e.defaultPrevented) return;
      e.preventDefault();
      onCloseRef.current();
    };
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      before?.focus?.();
    };
  }, []);

  const shown = sides.map((id) => takes.find((t) => t.id === id) ?? takes[0]);
  const playBoth = () => {
    for (const v of videos.current) {
      if (!v) continue;
      v.currentTime = 0;
      void v.play()?.catch(() => {});
    }
  };

  return (
    <div className="viewer compare" role="dialog" aria-modal="true" aria-label="Compare two takes" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="compare__panel" ref={panel}>
        <header className="compare__head">
          <h2>Compare</h2>
          {shown.some((t) => isVideo(t.media)) && (
            <button type="button" className="button" onClick={playBoth}>
              Play both
            </button>
          )}
          <button ref={closeRef} type="button" className="button button--quiet compare__close" onClick={onClose} aria-keyshortcuts="Escape">
            Close
          </button>
        </header>
        <div className="compare__sides">
          {shown.map((t, i) => (
            <figure key={i} className="compare__side">
              {isVideo(t.media) ? (
                <video
                  key={t.id}
                  ref={(el) => {
                    videos.current[i] = el;
                  }}
                  src={t.media}
                  controls
                  playsInline
                  preload="metadata"
                  // One soundtrack at a time: the right side starts muted.
                  muted={i === 1}
                  aria-label={`${i ? "Right" : "Left"}: ${t.name}`}
                />
              ) : (
                <img src={t.media} alt={`${i ? "Right" : "Left"}: ${t.name}`} />
              )}
              <figcaption className="compare__bar">
                <select aria-label={i ? "Right take" : "Left take"} value={t.id} onChange={(e) => setSides((s) => s.map((id, j) => (j === i ? e.target.value : id)))}>
                  {takes.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.name}
                    </option>
                  ))}
                </select>
                <span className="mono compare__note">{t.note}</span>
                {onStar &&
                  (starred === t.id ? (
                    <span className="compare__starred">
                      <Icon name="star" size={14} /> Starred
                    </span>
                  ) : (
                    <button type="button" className="button" aria-label={`Star ${t.name.toLowerCase()}`} onClick={() => onStar(t.id)}>
                      <Icon name="star" size={14} /> Star
                    </button>
                  ))}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </div>
  );
}
