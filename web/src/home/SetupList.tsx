// web/src/home/SetupList.tsx
// What this computer still needs, on an empty Studio page: a provider key, an AI
// and ffmpeg, each with its fix. Only what is missing is listed, and the list
// goes away by itself once nothing is.
import { useEffect, useState, type ReactNode } from "react";
import { api } from "../api/client";
import type { FinishInfo, SettingsView } from "../api/types";
import { SampleFilmButton } from "../projects/SampleFilmButton";

const HIDDEN = "shard.setup.hidden";
const wasHidden = () => {
  try {
    return localStorage.getItem(HIDDEN) === "1";
  } catch {
    return false;
  }
};

export function SetupList({ connected, onConnect }: { connected: boolean; onConnect(): void }) {
  const [hidden, setHidden] = useState(wasHidden);
  const [key, setKey] = useState<boolean | null>(null);
  const [ffmpeg, setFfmpeg] = useState<{ ok: boolean; install: string | null } | null>(null);

  useEffect(() => {
    if (hidden) return;
    let live = true;
    api<SettingsView>("/api/settings")
      .then((s) => live && setKey(s.providers.some((p) => p.keyConfigured)))
      .catch(() => {});
    api<FinishInfo>("/api/finish")
      .then((f) => live && setFfmpeg(f.tools.ffmpeg))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [hidden]);

  const items: { id: string; title: string; text: string; fix: ReactNode }[] = [];
  if (key === false) {
    items.push({ id: "key", title: "Add your provider keys", text: "Making images and videos needs at least one, and costs credits. Start with kie.ai, and add OpenRouter for Seedance, which films use. Adding WaveSpeed too gives you the best experience.", fix: <a className="button" href="#/settings">Add key</a> });
  }
  if (!connected) {
    items.push({
      id: "ai",
      title: "Connect an AI",
      text: "It plans for you. A free model on your computer works too.",
      fix: <button type="button" className="button" onClick={onConnect}>Connect</button>,
    });
  }
  if (ffmpeg && !ffmpeg.ok) {
    items.push({
      id: "ffmpeg",
      title: "Install ffmpeg",
      text: "Exporting a film needs it. It is free.",
      fix: (
        <details className="setup__how">
          <summary className="button">How</summary>
          <pre>{ffmpeg.install}</pre>
        </details>
      ),
    });
  }
  if (hidden || key === null || !ffmpeg || !items.length) return null;

  return (
    <section className="setup" aria-labelledby="setup-title">
      <header className="setup__head">
        <h2 id="setup-title">Finish setting up</h2>
        <button
          type="button"
          className="button button--quiet"
          onClick={() => {
            try {
              localStorage.setItem(HIDDEN, "1");
            } catch {
              // private browsing: hidden until the page reloads
            }
            setHidden(true);
          }}
        >
          Hide
        </button>
      </header>
      <ul className="setup__list">
        {items.map((i) => (
          <li key={i.id} className="setup__item">
            <div>
              <strong>{i.title}</strong>
              <p>{i.text}</p>
            </div>
            {i.fix}
          </li>
        ))}
        {key === false && (
          <li className="setup__item">
            <div>
              <strong>Look around first</strong>
              <p>A finished four-shot film to open, edit and export. Free, no key needed.</p>
            </div>
            <SampleFilmButton />
          </li>
        )}
      </ul>
    </section>
  );
}
