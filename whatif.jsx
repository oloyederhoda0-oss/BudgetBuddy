import React, { useState, useEffect } from "react";

// WhatIf Simulator - Single-file React component (export default App)
// Usage: drop this into a React project (e.g. Vite or Create React App) as App.jsx
// Includes minimal CSS in a <style> tag so it's ready-to-run.

// Notes on behavior:
// - User types a "what if" scenario and the simulator analyzes keywords
//   to produce logical, educational, and humorous consequences.
// - It shows a visual SVG "scene" that morphs based on keywords.
// - Saves a small history to localStorage and allows copying/sharing.

const HINTS = [
  "Try: What if gravity was half as strong?",
  "Try: What if everyone lived to 200 years?",
  "Try: What if cars could fly but cost the same?",
  "Try: What if all electricity came from algae?",
];

function simpleAnalyzer(text) {
  // Lowercase for simple keyword matching
  const t = text.toLowerCase();
  const effects = [];
  const severity = { physical: 0, social: 0, economy: 0, environment: 0 };

  // Physical environment
  if (t.includes("gravity") || t.includes("gravit")) {
    effects.push({
      title: "Gravity's Remix",
      body:
        "With weaker gravity, jump heights increase, buildings need lighter foundations, and sports become chaotic but fun. Oceans spread out — tides change. Aircraft designs radically simplify.",
      tone: "funny",
    });
    severity.physical += 2;
    severity.environment += 1;
  }

  if (t.includes("oxygen") || t.includes("atmosphere") || t.includes("air")) {
    effects.push({
      title: "Breath Check",
      body:
        "If oxygen levels change, expect big shifts in biology: metabolic rates adapt, aerobic animals either flourish or struggle. Fire behavior changes dramatically.",
      tone: "serious",
    });
    severity.physical += 2;
    severity.environment += 2;
  }

  if (t.includes("sea") || t.includes("ocean") || t.includes("water level") || t.includes("flood")) {
    effects.push({
      title: "Coastal Shuffle",
      body:
        "Rising or falling sea levels reshuffle cities: coastlines move, ports relocate, and ecosystems migrate. Human migration and infrastructure face big costs.",
      tone: "informative",
    });
    severity.environment += 2;
    severity.social += 1;
  }

  if (t.includes("ai") || t.includes("artificial intelligence") || t.includes("robots")) {
    effects.push({
      title: "Bots on Duty",
      body:
        "Mass AI adoption rewrites jobs: some roles vanish, new ones appear. There's a huge productivity boost — and a spicy debate about ethics and control.",
      tone: "wry",
    });
    severity.economy += 2;
    severity.social += 2;
  }

  if (t.includes("money") || t.includes("currency") || t.includes("income") || t.includes("salary")) {
    effects.push({
      title: "Money Moves",
      body:
        "If wealth distribution or currency changes, expect retail chaos, shifts in purchasing power, and inventive economic policies like universal basic income trials.",
      tone: "practical",
    });
    severity.economy += 2;
  }

  if (t.includes("food") || t.includes("hunger") || t.includes("agricultur")) {
    effects.push({
      title: "Farm Forecast",
      body:
        "Changes in food production ripple into nutrition, trade, and stability. If yields increase, prices may fall and diets diversify; if yields crash, expect shortages and innovations.",
      tone: "calm",
    });
    severity.environment += 1;
    severity.social += 2;
  }

  if (effects.length === 0) {
    // Generic fallback: produce imaginative consequences based on verbs
    const verbs = ["soar", "collapse", "transform", "juggle", "mutate", "giggle"];
    const picks = [];
    for (let i = 0; i < 3; i++) picks.push(verbs[(i + t.length) % verbs.length]);
    effects.push({
      title: "Speculative Ripples",
      body: `That idea would probably cause systems to ${picks.join(", ")} — and humans would adapt with creativity, memes, and bureaucracy.`,
      tone: "playful",
    });
  }

  // Summarize severity
  const totalSeverity =
    severity.physical + severity.environment + severity.economy + severity.social;

  return { effects, totalSeverity, severity };
}

function ToneSelector({ tone, setTone }) {
  return (
    <div className="tone-selector">
      <label>Tone:</label>
      <select value={tone} onChange={(e) => setTone(e.target.value)}>
        <option value="balanced">Balanced</option>
        <option value="funny">Funny</option>
        <option value="scientific">Scientific</option>
        <option value="sarcastic">Sarcastic</option>
      </select>
    </div>
  );
}

function VisualScene({ keywords }) {
  // Create a simple SVG that adapts shape/colors based on keywords
  const lowGrav = keywords.some((k) => k.includes("gravity"));
  const watery = keywords.some((k) => k.includes("sea") || k.includes("ocean") || k.includes("water"));
  const ai = keywords.some((k) => k.includes("ai") || k.includes("robot"));

  return (
    <div className="visual-scene" aria-hidden>
      <svg viewBox="0 0 600 200" preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={ai ? "#e0f7fa" : "#a0d8ff"} />
            <stop offset="100%" stopColor={watery ? "#88e0d0" : "#f0f6ff"} />
          </linearGradient>
        </defs>

        <rect x="0" y="0" width="600" height="200" fill="url(#sky)" />

        {/* ground / water */}
        <rect
          x="0"
          y={watery ? 140 : 150}
          width="600"
          height={watery ? 60 : 50}
          fill={watery ? "#2aa66a" : "#6b8e23"}
        />

        {/* sun / machine */}
        <g transform="translate(520,30)">
          {ai ? (
            <g>
              <rect x="-18" y="-18" width="36" height="36" rx="6" fill="#222" />
              <circle cx="-8" cy="-5" r="3" fill="#fff" />
              <circle cx="8" cy="-5" r="3" fill="#fff" />
            </g>
          ) : (
            <circle cx="0" cy="0" r="24" fill="#ffdd57" />
          )}
        </g>

        {/* floating person if low gravity */}
        {lowGrav ? (
          <g transform="translate(120,80)">
            <ellipse cx="0" cy="30" rx="22" ry="10" fill="#ddd" opacity="0.6" />
            <circle cx="0" cy="0" r="14" fill="#ffcc99" />
            <line x1="0" y1="14" x2="0" y2="60" stroke="#333" strokeWidth="2" />
            <line x1="0" y1="60" x2="-12" y2="90" stroke="#333" strokeWidth="2" />
            <line x1="0" y1="60" x2="12" y2="90" stroke="#333" strokeWidth="2" />
          </g>
        ) : (
          <g transform="translate(120,120)">
            <rect x="-12" y="-36" width="24" height="36" rx="4" fill="#ffcc99" />
            <rect x="-22" y="0" width="44" height="12" rx="6" fill="#b5651d" />
          </g>
        )}

        {/* some buildings */}
        <g transform="translate(260,80)">
          <rect x="0" y="20" width="28" height="60" fill="#8b8b8b" />
          <rect x="36" y="0" width="20" height="80" fill="#6f6f6f" />
          <rect x="64" y="10" width="22" height="70" fill="#9ea7b0" />
        </g>
      </svg>
    </div>
  );
}

export default function App() {
  const [input, setInput] = useState("");
  const [history, setHistory] = useState(() => {
    try {
      const raw = localStorage.getItem("whatif_history_v1");
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  });
  const [result, setResult] = useState(null);
  const [tone, setTone] = useState("balanced");
  const [loading, setLoading] = useState(false);
  const [hint, setHint] = useState(HINTS[0]);

  useEffect(() => {
    const id = setInterval(() => {
      setHint(HINTS[Math.floor(Math.random() * HINTS.length)]);
    }, 7000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("whatif_history_v1", JSON.stringify(history));
    } catch (e) {}
  }, [history]);

  function generate() {
    if (!input.trim()) return;
    setLoading(true);

    // lightweight simulated thinking delay for UX
    setTimeout(() => {
      const analysis = simpleAnalyzer(input);

      // Adjust phrasing by tone
      const tonePref = tone;
      const adjusted = analysis.effects.map((e, i) => {
        let body = e.body;
        if (tonePref === "funny") body = body + "\n(Also: memes would happen.)";
        if (tonePref === "sarcastic") body = "Oh great — " + body.toLowerCase();
        if (tonePref === "scientific") body = body + "\n[Suggested reading: basic systems thinking papers]";
        return { ...e, body };
      });

      const res = {
        query: input,
        generatedAt: new Date().toISOString(),
        effects: adjusted,
        severity: analysis.totalSeverity,
        breakdown: analysis.severity,
      };

      setResult(res);
      setHistory((h) => [res, ...h].slice(0, 30));
      setLoading(false);
    }, 500 + Math.random() * 600);
  }

  function quickFill(q) {
    setInput(q);
  }

  function clearHistory() {
    setHistory([]);
    setResult(null);
    localStorage.removeItem("whatif_history_v1");
  }

  function copyResult() {
    if (!result) return;
    const text = `What if: ${result.query}\n\n` +
      result.effects.map((e) => `${e.title}: ${e.body}`).join("\n\n");
    navigator.clipboard?.writeText(text).then(() => {
      alert("Copied summary to clipboard — paste and amaze your friends!");
    });
  }

  const keywords = input.toLowerCase().split(/\W+/).filter(Boolean);

  return (
    <div className="app-root">
      <header className="topbar">
        <h1>WhatIf Simulator</h1>
        <p className="tag">Type wild scenarios. Get logical, funny, and surprising consequences.</p>
      </header>

      <main className="container">
        <section className="left">
          <div className="box prompt-box">
            <label className="label">Your "What if"</label>
            <textarea
              placeholder={hint}
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />

            <div className="controls">
              <ToneSelector tone={tone} setTone={setTone} />
              <div className="buttons">
                <button className="btn primary" onClick={generate} disabled={loading}>
                  {loading ? "Thinking..." : "Simulate"}
                </button>
                <button
                  className="btn"
                  onClick={() => {
                    setInput("");
                    setResult(null);
                  }}
                >
                  Clear
                </button>
              </div>
            </div>

            <div className="quick-picks">
              <span>Try a quick idea:</span>
              <div className="chips">
                {HINTS.map((h) => (
                  <button key={h} className="chip" onClick={() => quickFill(h)}>
                    {h}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="box history-box">
            <div className="history-header">
              <h3>History</h3>
              <div>
                <button className="btn small" onClick={() => setHistory([])}>
                  Clear
                </button>
                <button
                  className="btn small"
                  onClick={() => {
                    const sample = HINTS[Math.floor(Math.random() * HINTS.length)];
                    setInput(sample);
                  }}
                >
                  Random
                </button>
              </div>
            </div>

            <ul className="history-list">
              {history.length === 0 && <li className="muted">No history yet — try a simulation.</li>}
              {history.map((h, i) => (
                <li key={i} onClick={() => { setInput(h.query); setResult(h); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
                  <strong>{h.query}</strong>
                  <div className="muted">{new Date(h.generatedAt).toLocaleString()}</div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <aside className="right">
          <div className="box visual-box">
            <h3>Scene</h3>
            <VisualScene keywords={keywords} />
          </div>

          <div className="box result-box">
            <div className="result-actions">
              <h3>Result</h3>
              <div>
                <button className="btn small" onClick={copyResult}>
                  Copy
                </button>
                <button
                  className="btn small"
                  onClick={() => {
                    setResult(null);
                    setInput("");
                  }}
                >
                  Reset
                </button>
              </div>
            </div>

            {result ? (
              <div className="analysis">
                <h4>Scenario:</h4>
                <p className="muted">{result.query}</p>

                <h4>Top Effects</h4>
                <div className="effects">
                  {result.effects.map((e, i) => (
                    <div className="effect" key={i}>
                      <div className="effect-title">{e.title}</div>
                      <div className="effect-body">{e.body}</div>
                    </div>
                  ))}
                </div>

                <h4>Severity Snapshot</h4>
                <div className="bar-row">
                  <div className="bar-label">Physical</div>
                  <div className="bar"><div style={{width: `${Math.min(100, result.breakdown.physical*25)}%`}} /></div>
                </div>
                <div className="bar-row">
                  <div className="bar-label">Environment</div>
                  <div className="bar"><div style={{width: `${Math.min(100, result.breakdown.environment*25)}%`}} /></div>
                </div>
                <div className="bar-row">
                  <div className="bar-label">Economy</div>
                  <div className="bar"><div style={{width: `${Math.min(100, result.breakdown.economy*25)}%`}} /></div>
                </div>
                <div className="bar-row">
                  <div className="bar-label">Social</div>
                  <div className="bar"><div style={{width: `${Math.min(100, result.breakdown.social*25)}%`}} /></div>
                </div>

                <div className="footer-note muted">Generated at: {new Date(result.generatedAt).toLocaleString()}</div>
              </div>
            ) : (
              <div className="muted">Run a simulation to see consequences here.</div>
            )}
          </div>

          <div className="box about-box">
            <h4>About</h4>
            <p className="muted">WhatIf Simulator is a playful educational tool. It doesn't predict the future — it helps reason through consequences with logic, fun, and a dash of sarcasm.</p>
          </div>
        </aside>
      </main>

      <footer className="footer">
        <div>Made for curious minds — tweak, improve, and share your scenarios.</div>
        <div className="muted small">Tip: try scientific, social, and economic "what if"s to see unexpected chains of effects.</div>
      </footer>

      <style>{`
        :root{ --bg:#0f1724; --card:#0b1220; --accent:#3ddc84; --muted:#9aa6b2; --glass: rgba(255,255,255,0.04); }
        *{ box-sizing: border-box; }
        body,html,#root{ height:100%; margin:0; font-family: Inter, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial; background: linear-gradient(180deg,#071021 0%, #071a2a 100%); color:#e6eef6 }
        .app-root{ min-height:100vh; display:flex; flex-direction:column; }
        .topbar{ padding:28px 40px; border-bottom:1px solid rgba(255,255,255,0.03); }
        .topbar h1{ margin:0; font-size:28px; letter-spacing:-0.5px }
        .topbar .tag{ margin:6px 0 0; color:var(--muted); font-size:13px }

        .container{ display:grid; grid-template-columns: 1fr 360px; gap:20px; padding:24px 40px; align-items:start; }
        .box{ background: linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01)); border-radius:12px; padding:16px; box-shadow: 0 4px 18px rgba(2,6,23,0.6); border:1px solid rgba(255,255,255,0.03); }

        .left{ display:flex; flex-direction:column; gap:16px; }
        .prompt-box textarea{ width:100%; min-height:120px; background:transparent; border-radius:8px; border:1px dashed rgba(255,255,255,0.06); padding:12px; color:inherit; resize:vertical }
        .label{ color:var(--muted); font-size:13px; display:block; margin-bottom:8px }

        .controls{ display:flex; align-items:center; justify-content:space-between; gap:12px; margin-top:12px }
        .buttons{ display:flex; gap:8px }
        .btn{ background:transparent; border:1px solid rgba(255,255,255,0.06); padding:8px 12px; border-radius:8px; color:inherit; cursor:pointer }
        .btn.primary{ background: linear-gradient(90deg,var(--accent), #28b4a6); color:#022; border:none }
        .btn.small{ padding:6px 8px; font-size:13px }

        .quick-picks{ margin-top:12px }
        .chips{ display:flex; gap:8px; flex-wrap:wrap; margin-top:8px }
        .chip{ background:var(--glass); border-radius:20px; padding:6px 10px; border:1px solid rgba(255,255,255,0.03); cursor:pointer }

        .history-box{ max-height:260px; overflow:auto }
        .history-header{ display:flex; align-items:center; justify-content:space-between }
        .history-list{ list-style:none; padding:0; margin:12px 0 0 }
        .history-list li{ padding:8px; border-radius:8px; cursor:pointer }
        .history-list li:hover{ background: rgba(255,255,255,0.02) }
        .muted{ color:var(--muted) }

        .right{ display:flex; flex-direction:column; gap:12px }
        .visual-box svg{ width:100%; height:160px }

        .result-actions{ display:flex; align-items:center; justify-content:space-between }
        .analysis .effects{ display:flex; flex-direction:column; gap:8px; margin:12px 0 }
        .effect{ background: rgba(0,0,0,0.12); padding:10px; border-radius:8px }
        .effect-title{ font-weight:600 }

        .bar-row{ display:flex; align-items:center; gap:8px; margin:8px 0 }
        .bar-label{ width:90px; font-size:13px; color:var(--muted) }
        .bar{ background: rgba(255,255,255,0.04); height:10px; border-radius:6px; flex:1; overflow:hidden }
        .bar > div{ height:100%; background: linear-gradient(90deg,var(--accent), #61c4a9) }

        .about-box p{ margin:6px 0 }

        .footer{ margin-top:auto; padding:18px 40px; border-top:1px solid rgba(255,255,255,0.03); display:flex; justify-content:space-between; color:var(--muted); font-size:13px }

        /* Responsive */
        @media (max-width:980px){
          .container{ grid-template-columns: 1fr; padding:16px }
          .right{ order:3 }
        }

      `}</style>
    </div>
  );
}
