// web/src/projects/SampleFilmButton.tsx
// Adds the free sample film to runs/ (or finds the one already there) and opens it on its shots.
import { useState } from "react";
import { api } from "../api/client";
import { filmHref } from "../app/route";

export function SampleFilmButton() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const open = async () => {
    setBusy(true);
    setError(null);
    try {
      const { film } = await api<{ film: string; added: boolean }>("/api/films/sample", { method: "POST", body: {} });
      window.location.hash = filmHref(film, "scenes");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setBusy(false);
    }
  };
  return (
    <>
      <button type="button" className="button" disabled={busy} onClick={() => void open()}>
        Open the sample film
      </button>
      {error && (
        <span className="projects__error" role="alert">
          {error}
        </span>
      )}
    </>
  );
}
