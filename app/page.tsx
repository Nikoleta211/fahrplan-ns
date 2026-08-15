"use client";

import { useState } from "react";

const NS_LINK = "https://vip-ecke.coachy.net/lp/network-secrets-ms/";

type Field = { key: string; q: string; ph: string };
type Step = { num: string; title: string; hint: string; fields: Field[] };

const steps: Step[] = [
  {
    num: "Schritt 1",
    title: "Positionierung",
    hint: "So wirst du sichtbar und unverwechselbar, statt austauschbar.",
    fields: [
      { key: "p_thema", q: "Für welches klare Thema stehst du?", ph: "z.B. Network aufbauen über Social Media ohne Kaltakquise" },
      { key: "p_perspektive", q: "Was ist deine persönliche Perspektive, was macht dich besonders?", ph: "z.B. Mama, die es nebenbei aufgebaut hat" },
    ],
  },
  {
    num: "Schritt 2",
    title: "Deine Wunschkundin",
    hint: "Sprich mit einer Person, nicht mit der Masse.",
    fields: [
      { key: "w_wer", q: "Wer ist deine Wunschkundin? (eine konkrete Person)", ph: "z.B. Mama in Elternzeit, die ortsunabhängig arbeiten will" },
      { key: "w_problem", q: "Was ist ihr größtes Problem gerade?", ph: "z.B. postet und bekommt keine Anfragen" },
      { key: "w_wunsch", q: "Was wünscht sie sich am meisten?", ph: "z.B. ein System, das Anfragen bringt ohne ständig online zu sein" },
    ],
  },
  {
    num: "Schritt 3",
    title: "Die Kundenreise",
    hint: "Deine Leute sind in 4 Phasen: Fremde, Interessiert, Vertrauen, Kaufbereit.",
    fields: [
      { key: "k_stark", q: "Für welche Phase machst du schon guten Content?", ph: "z.B. Interessierte" },
      { key: "k_schwach", q: "Welche Phase vernachlässigst du bisher?", ph: "z.B. die Vertrauensphase" },
    ],
  },
  {
    num: "Schritt 4",
    title: "Dein Funnel",
    hint: "Profil-Funnel macht Fremde zu Interessenten, Prozess-Funnel führt sie weiter.",
    fields: [
      { key: "f_profil", q: "Welchen nächsten Schritt bietet dein Profil an? (Profil-Funnel)", ph: "z.B. Freebie, Kommentar-Wort, Link in Bio" },
      { key: "f_prozess", q: "Wie führst du Interessenten nach dem Erstkontakt weiter? (Prozess-Funnel)", ph: "z.B. Story-Verkauf, Sprachnachricht, Mail-Strecke" },
    ],
  },
  {
    num: "Schritt 5",
    title: "Reichweite",
    hint: "Kommt zuletzt, und dann fast von allein.",
    fields: [
      { key: "r_format", q: "Welches Content-Format passt am besten zu dir?", ph: "z.B. Reels mit Storytelling, Karussells, Storys" },
      { key: "r_start", q: "Womit fängst du diese Woche konkret an?", ph: "z.B. jeden Tag eine abgeschlossene Story" },
    ],
  },
];

type Result = {
  gesamt: string;
  schritte: { nr: number; titel: string; analyse: string; todos: string[] }[];
  fokus: string;
};

export default function Page() {
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");

  const done = result !== null;

  function update(key: string, val: string) {
    setAnswers((a) => ({ ...a, [key]: val }));
  }

  async function submit() {
    setLoading(true);
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
    try {
      const res = await fetch("/api/fahrplan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Fehler");
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Etwas ist schiefgelaufen.");
    } finally {
      setLoading(false);
    }
  }

  function restart() {
    setResult(null);
    setCurrent(0);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <>
      <div className="top">
        <div className="badge">Dein persönlicher Fahrplan</div>
        <h1>
          In 5 Schritten zu deinem <span>klaren Network-Fahrplan</span>
        </h1>
        <p>Beantworte pro Schritt kurz die Fragen. Am Ende analysiert die KI deine Antworten.</p>
      </div>

      <div className="wrap">
        {!done && !loading && (
          <div className="progress">
            {steps.map((_, i) => (
              <div
                key={i}
                className={"dot" + (i === current ? " active" : i < current ? " done" : "")}
              />
            ))}
          </div>
        )}

        {loading && (
          <div className="card loading">
            <div className="spinner" />
            <p>Die KI erstellt deinen persönlichen Fahrplan...</p>
          </div>
        )}

        {!loading && !done && (
          <div className="card">
            <div className="step-num">{steps[current].num} von 5</div>
            <h2>{steps[current].title}</h2>
            <div className="hint">{steps[current].hint}</div>
            {steps[current].fields.map((f) => (
              <div key={f.key}>
                <label>{f.q}</label>
                <textarea
                  value={answers[f.key] || ""}
                  placeholder={f.ph}
                  onChange={(e) => update(f.key, e.target.value)}
                />
              </div>
            ))}
            {error && <div className="err">{error}</div>}
            <div className="nav">
              <button
                className="btn-ghost"
                style={{ visibility: current === 0 ? "hidden" : "visible" }}
                onClick={() => setCurrent((c) => c - 1)}
              >
                Zurück
              </button>
              {current < steps.length - 1 ? (
                <button className="btn-primary" onClick={() => setCurrent((c) => c + 1)}>
                  Weiter
                </button>
              ) : (
                <button className="btn-primary" onClick={submit}>
                  Meinen Fahrplan erstellen
                </button>
              )}
            </div>
          </div>
        )}

        {done && result && (
          <div className="card result">
            <h2>Dein 5-Schritte-Fahrplan 🎉</h2>
            <div className="sub">Analysiert auf Basis deiner Antworten.</div>

            <div className="gesamt">{result.gesamt}</div>

            {result.schritte.map((s) => (
              <div className="r-item" key={s.nr}>
                <span className="r-num">{s.nr}</span>
                <h3>{s.titel}</h3>
                <div className="r-analyse">{s.analyse}</div>
                <ul className="r-todos">
                  {s.todos.map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                </ul>
              </div>
            ))}

            <div className="fokus">
              <div className="flabel">Dein Fokus diese Woche</div>
              <p>{result.fokus}</p>
            </div>

            <div className="ns-cta">
              <h3>Willst du zu jedem Schritt die genaue Umsetzung?</h3>
              <p>
                Du hast jetzt deine Richtung. Wie du jeden der 5 Schritte konkret umsetzt, Schritt
                für Schritt mit System und Begleitung, zeige ich dir in Network Secrets.
              </p>
              <a className="ns-btn" href={NS_LINK} target="_blank" rel="noopener">
                Network Secrets ansehen →
              </a>
            </div>

            <div className="r-actions">
              <button className="btn-primary" onClick={() => window.print()}>
                Fahrplan speichern / drucken
              </button>
              <button className="btn-ghost" onClick={restart} style={{ marginLeft: 10 }}>
                Nochmal ausfüllen
              </button>
            </div>
          </div>
        )}

        <div className="foot">Erstellt mit dem 5-Schritte-Fahrplan von Nikoleta Kolokytha</div>
      </div>
    </>
  );
}
