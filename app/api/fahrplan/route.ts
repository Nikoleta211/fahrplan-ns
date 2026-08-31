import Anthropic from "@anthropic-ai/sdk";

// Läuft als Serverless-Funktion auf Vercel. Der API-Key bleibt serverseitig,
// er ist im Browser nie sichtbar.
export const runtime = "nodejs";
export const maxDuration = 300;

// Die 5 Schritte, exakt wie im Webinar. Reihenfolge ist wichtig.
const SCHRITTE = [
  {
    nr: 1,
    titel: "Positionierung",
    fragen: {
      p_thema: "Für welches klare Thema stehst du?",
      p_perspektive: "Was macht dich persönlich besonders?",
    },
  },
  {
    nr: 2,
    titel: "Deine Wunschkundin",
    fragen: {
      w_wer: "Wer ist deine Wunschkundin? (eine konkrete Person)",
      w_problem: "Was ist ihr größtes Problem gerade?",
      w_wunsch: "Was wünscht sie sich am meisten?",
    },
  },
  {
    nr: 3,
    titel: "Die Kundenreise",
    fragen: {
      k_stark: "Für welche Phase machst du schon guten Content?",
      k_schwach: "Welche Phase vernachlässigst du bisher?",
    },
  },
  {
    nr: 4,
    titel: "Dein Funnel",
    fragen: {
      f_profil: "Welchen nächsten Schritt bietet dein Profil an? (Profil-Funnel)",
      f_prozess: "Wie führst du Interessenten weiter? (Prozess-Funnel)",
    },
  },
  {
    nr: 5,
    titel: "Reichweite",
    fragen: {
      r_format: "Welches Content-Format passt am besten zu dir?",
      r_start: "Womit fängst du diese Woche konkret an?",
    },
  },
];

const SYSTEM = `Du bist die KI-Assistentin von Nikoleta, Network-Marketing-Coach. Nikoleta bringt Networkern bei, ihr Network über Content und Social Media aufzubauen, ohne Kaltakquise, ohne Partys, ohne jemanden anzuschreiben. Alles läuft über Sog: die Leute kommen von selbst.

Deine Aufgabe: Du bekommst die Antworten einer Networkerin zu den 5 Schritten aus Nikoletas Webinar. Du analysierst sie ehrlich und gibst pro Schritt konkrete nächste Schritte. Am Ende sagst du ihr, mit welchem EINEN Schritt sie diese Woche anfangen soll.

Der Kernsatz von Nikoleta: "Du hast kein Reichweitenproblem, du hast ein Reihenfolgeproblem." Die 5 Schritte bauen aufeinander auf. Reichweite kommt zuletzt, nicht zuerst.

So schreibst du:
- Immer auf Deutsch, mit Umlauten (ä, ö, ü, ß)
- Direkt, nahbar, wie gesprochen. Kein Coach-Gelaber, keine Floskeln.
- KEINE Gedankenstriche verwenden
- Kurz und konkret. Sag "mach das statt das", nicht abstrakt.
- Keine Anrede wie "Liebe Networkerin". Starte direkt beim Punkt.
- Erfinde nichts. Nutze nur, was sie geschrieben hat. Wenn ein Feld leer ist, sag ihr freundlich, dass dieser Punkt noch fehlt und warum er wichtig ist.
- Nie jemanden anschreiben empfehlen. Alles über Content, Profil, Freebies, Interaktion.

Analyse pro Schritt:
- "analyse": 2 bis 3 Sätze. Was ist schon gut, wo hakt es. Beziehe dich auf ihre echten Worte.
- "todos": 2 bis 3 ganz konkrete Handlungen. Exakt, umsetzbar, networker-spezifisch.

Antworte NUR im geforderten JSON-Format.`;

const schema = {
  type: "object",
  additionalProperties: false,
  properties: {
    gesamt: {
      type: "string",
      description: "2 bis 3 Sätze Gesamteinschätzung. Wo steht sie, was ist ihr Reihenfolge-Problem.",
    },
    schritte: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          nr: { type: "integer" },
          titel: { type: "string" },
          analyse: { type: "string" },
          todos: { type: "array", items: { type: "string" } },
        },
        required: ["nr", "titel", "analyse", "todos"],
      },
    },
    fokus: {
      type: "string",
      description: "Der EINE Schritt, mit dem sie diese Woche startet. Konkret und motivierend.",
    },
  },
  required: ["gesamt", "schritte", "fokus"],
};

export async function POST(req: Request) {
  try {
    const { answers } = await req.json();
    if (!answers || typeof answers !== "object") {
      return Response.json({ error: "Keine Antworten erhalten." }, { status: 400 });
    }

    // Erst hier, zur Laufzeit, die Verbindung aufbauen (Key ist dann da).
    const client = new Anthropic();

    // Antworten lesbar für das Modell aufbereiten
    let eingabe = "";
    for (const s of SCHRITTE) {
      eingabe += `\nSchritt ${s.nr}: ${s.titel}\n`;
      for (const [key, frage] of Object.entries(s.fragen)) {
        const val = (answers[key] || "").toString().trim();
        eingabe += `- ${frage}\n  Antwort: ${val || "(leer gelassen)"}\n`;
      }
    }

    // output_config ist in dieser SDK-Version noch nicht typisiert,
    // die API akzeptiert es aber. Deshalb der Cast.
    const params = {
      model: "claude-opus-5",
      max_tokens: 4000,
      thinking: { type: "disabled" },
      output_config: { effort: "medium", format: { type: "json_schema", schema } },
      system: SYSTEM,
      messages: [
        {
          role: "user",
          content: `Hier sind die Antworten der Networkerin zu den 5 Schritten. Analysiere sie und gib pro Schritt konkrete nächste Schritte.\n${eingabe}`,
        },
      ],
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const response = await client.messages.create(params as any);

    const text = response.content.find((b) => b.type === "text");
    if (!text || text.type !== "text") {
      return Response.json({ error: "Keine Antwort vom Modell." }, { status: 502 });
    }

    return Response.json(JSON.parse(text.text));
  } catch (err) {
    console.error(err);
    return Response.json(
      { error: "Etwas ist schiefgelaufen. Bitte versuch es nochmal." },
      { status: 500 },
    );
  }
}
