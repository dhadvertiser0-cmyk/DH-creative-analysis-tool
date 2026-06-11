import { useState } from "react";

// DH Advertiser Brand Colors
const B = {
  purple: "#8B1D7F",
  cyan: "#2EE8DA",
  gold: "#E8B62E",
  lime: "#FAED23",
  bg: "#0d0b12",
  card: "#13101c",
  card2: "#1a1628",
  border: "#2a2240",
  text: "#f0eeff",
  muted: "#7a6e9a",
};

const DEFAULT_BENCHMARKS = {
  roas: { good: 3, warn: 2 },
  ctr: { good: 1.5, warn: 0.8 },
  frequency: { good: 2.5, warn: 3.5 },
  cpm: { good: 15, warn: 25 },
  cpp: { good: 20, warn: 40 },
};

const defaultCreatives = [
  { id: 1, name: "Creative A", spent: 500, purchases: 20, roas: 4.2, ctr: 2.1, frequency: 2.1, cpm: 12, cpp: 25 },
  { id: 2, name: "Creative B", spent: 800, purchases: 10, roas: 1.8, ctr: 0.6, frequency: 4.5, cpm: 28, cpp: 80 },
  { id: 3, name: "Creative C", spent: 300, purchases: 8, roas: 2.5, ctr: 1.2, frequency: 3.0, cpm: 18, cpp: 37 },
];

const emptyCreative = () => ({ id: Date.now(), name: "", spent: "", purchases: "", roas: "", ctr: "", frequency: "", cpm: "", cpp: "" });

function scoreCreative(c, bm) {
  let score = 100;
  if (c.roas < bm.roas.warn) score -= 30; else if (c.roas < bm.roas.good) score -= 15;
  if (c.ctr < bm.ctr.warn) score -= 25; else if (c.ctr < bm.ctr.good) score -= 10;
  if (c.frequency > bm.frequency.warn) score -= 20; else if (c.frequency > bm.frequency.good) score -= 8;
  if (c.cpm > bm.cpm.warn) score -= 15; else if (c.cpm > bm.cpm.good) score -= 5;
  if (c.cpp > bm.cpp.warn) score -= 20; else if (c.cpp > bm.cpp.good) score -= 8;
  return Math.max(0, Math.min(100, score));
}

function getProblems(c, bm) {
  const issues = [];
  if (c.roas < bm.roas.warn) issues.push({ metric: "ROAS", severity: "critical", msg: "Very low return on ad spend." });
  else if (c.roas < bm.roas.good) issues.push({ metric: "ROAS", severity: "warn", msg: "ROAS below your target threshold." });
  if (c.ctr < bm.ctr.warn) issues.push({ metric: "CTR", severity: "critical", msg: "Very low click-through rate — creative is not stopping the scroll." });
  else if (c.ctr < bm.ctr.good) issues.push({ metric: "CTR", severity: "warn", msg: "CTR below your benchmark." });
  if (c.frequency > bm.frequency.warn) issues.push({ metric: "Frequency", severity: "critical", msg: "Ad fatigue — audience has seen this too many times." });
  else if (c.frequency > bm.frequency.good) issues.push({ metric: "Frequency", severity: "warn", msg: "Frequency approaching fatigue zone." });
  if (c.cpm > bm.cpm.warn) issues.push({ metric: "CPM", severity: "critical", msg: "High cost per 1000 impressions — audience may be too narrow." });
  else if (c.cpm > bm.cpm.good) issues.push({ metric: "CPM", severity: "warn", msg: "CPM slightly above your benchmark." });
  if (c.cpp > bm.cpp.warn) issues.push({ metric: "CPP", severity: "critical", msg: "Cost per purchase is too high — funnel or offer needs work." });
  else if (c.cpp > bm.cpp.good) issues.push({ metric: "CPP", severity: "warn", msg: "CPP above target — room to improve conversion efficiency." });
  return issues;
}

function getDetailedSteps(c, problems, bm, rank) {
  if (problems.length === 0) {
    return [
      { icon: "📈", step: `Increase budget by 20–30% every 2–3 days while ROAS stays above ${bm.roas.good}x.` },
      { icon: "👁️", step: `Monitor frequency daily. Once it exceeds ${bm.frequency.good}, duplicate the ad set with a fresh audience.` },
      { icon: "🧪", step: "Create 2–3 variations of this winning creative (different hook, color, or text overlay) to extend its lifespan." },
      { icon: "🔒", step: "Do not edit this ad — any change resets the learning phase. Duplicate instead." },
    ];
  }
  const steps = [];
  const hasFatigue = problems.some(p => p.metric === "Frequency" && p.severity === "critical");
  const hasWarnFreq = problems.some(p => p.metric === "Frequency" && p.severity === "warn");
  const hasLowCTR = problems.some(p => p.metric === "CTR");
  const hasLowROAS = problems.some(p => p.metric === "ROAS");
  const hasHighCPM = problems.some(p => p.metric === "CPM");
  const hasHighCPP = problems.some(p => p.metric === "CPP");
  const criticalCount = problems.filter(p => p.severity === "critical").length;
  if (criticalCount >= 3) steps.push({ icon: "🛑", step: "Pause this creative immediately — multiple critical issues detected. Do not spend more budget until fixes are applied." });
  if (hasFatigue) {
    steps.push({ icon: "🔄", step: `Frequency is ${c.frequency} (limit: ${bm.frequency.warn}). Pause this ad set and duplicate it with a new audience segment or broader targeting.` });
    steps.push({ icon: "🎨", step: "Replace the creative entirely — change the format (e.g. static → video), opening frame, or main visual to reset audience response." });
  } else if (hasWarnFreq) {
    steps.push({ icon: "⏱️", step: `Frequency at ${c.frequency} — test this creative for 1–2 more days. If it crosses ${bm.frequency.warn}, rotate it out immediately.` });
  }
  if (hasLowCTR && c.ctr < bm.ctr.warn) {
    steps.push({ icon: "🎯", step: "CTR is critically low. Test a new hook in the first 3 seconds (video) or top 20% of the image. The creative is not stopping the scroll." });
    steps.push({ icon: "✍️", step: "Rewrite the primary text — lead with a pain point or bold claim. A/B test at least 2 copy variants." });
  } else if (hasLowCTR) {
    steps.push({ icon: "🧪", step: `CTR is ${c.ctr}% vs your ${bm.ctr.good}% target. Run a 3-day split test with a new headline or thumbnail before scaling.` });
  }
  if (hasLowROAS && hasHighCPP) {
    steps.push({ icon: "🛒", step: "Both ROAS and CPP are weak — the issue is post-click. Audit your landing page: check load speed, offer clarity, and CTA placement." });
    steps.push({ icon: "💡", step: "Consider adding urgency to the offer (limited time, stock count) or simplifying the checkout to reduce drop-off." });
  } else if (hasLowROAS) {
    steps.push({ icon: "💰", step: `ROAS is ${c.roas}x vs your ${bm.roas.good}x target. Do not increase budget — optimize the funnel or test a higher-ticket offer first.` });
  } else if (hasHighCPP) {
    steps.push({ icon: "🔁", step: `CPP is $${c.cpp} vs your $${bm.cpp.good} target. Test a different landing page variant or add a stronger guarantee/trust signal.` });
  }
  if (hasHighCPM) steps.push({ icon: "🌐", step: `CPM is $${c.cpm} — broaden your audience. Try removing interest stacks, switching to Advantage+ audience, or testing a new country/region.` });
  if (criticalCount === 0 && problems.length <= 2) {
    steps.push({ icon: "📊", step: "Keep this ad running for 2–3 more days to exit the learning phase before making any changes." });
    if (rank <= 1) steps.push({ icon: "📈", step: "This is a mid-tier creative. If metrics improve after the learning phase, consider a 10–15% budget increase." });
  }
  if (criticalCount >= 2) steps.push({ icon: "🚫", step: "Do not increase budget on this creative until at least 2 critical issues are resolved." });
  return steps;
}

function getBudgetReallocation(creatives) {
  const total = creatives.reduce((s, c) => s + Number(c.spent), 0);
  const totalScore = creatives.reduce((s, c) => s + c._score, 0);
  if (totalScore === 0) return creatives.map(c => ({ ...c, suggested: 0, pct: 0 }));
  return creatives.map(c => ({ ...c, suggested: Math.round((c._score / totalScore) * total), pct: Math.round((c._score / totalScore) * 100) }));
}

const scoreColor = s => s >= 75 ? B.cyan : s >= 50 ? B.gold : "#f87171";
const scoreLabel = s => s >= 75 ? "Strong" : s >= 50 ? "Average" : "Weak";

export default function App() {
  const [creatives, setCreatives] = useState(defaultCreatives);
  const [bm, setBm] = useState(DEFAULT_BENCHMARKS);
  const [analyzed, setAnalyzed] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("input");
  const [showBm, setShowBm] = useState(false);

  const addRow = () => setCreatives(p => [...p, emptyCreative()]);
  const removeRow = id => setCreatives(p => p.filter(c => c.id !== id));
  const updateField = (id, f, v) => setCreatives(p => p.map(c => c.id === id ? { ...c, [f]: v } : c));
  const updateBm = (metric, level, val) => setBm(p => ({ ...p, [metric]: { ...p[metric], [level]: parseFloat(val) || 0 } }));

  const analyze = () => {
    const valid = creatives.filter(c => c.name && c.spent && c.roas && c.ctr && c.frequency && c.cpm && c.purchases);
    if (valid.length < 1) return alert("Please fill in at least 1 complete creative.");
    setLoading(true);
    setTimeout(() => {
      const scored = valid.map(c => ({ ...c, _score: scoreCreative(c, bm) }));
      const withBudget = getBudgetReallocation(scored);
      const winner = withBudget.reduce((a, b) => a._score > b._score ? a : b);
      setAnalyzed({ creatives: withBudget, winner, bm: { ...bm } });
      setActiveTab("results");
      setLoading(false);
    }, 700);
  };

  const fields = [
    { key: "name", label: "Creative Name", type: "text", w: 110 },
    { key: "spent", label: "Spent ($)", type: "number", w: 78 },
    { key: "purchases", label: "Purchases", type: "number", w: 78 },
    { key: "cpp", label: "CPP ($)", type: "number", w: 70 },
    { key: "roas", label: "ROAS", type: "number", w: 62 },
    { key: "ctr", label: "CTR (%)", type: "number", w: 62 },
    { key: "frequency", label: "Freq.", type: "number", w: 62 },
    { key: "cpm", label: "CPM ($)", type: "number", w: 70 },
  ];

  const bmFields = [
    { key: "roas", label: "ROAS", unit: "x", higherBetter: true },
    { key: "ctr", label: "CTR", unit: "%", higherBetter: true },
    { key: "cpp", label: "CPP", unit: "$", higherBetter: false },
    { key: "cpm", label: "CPM", unit: "$", higherBetter: false },
    { key: "frequency", label: "Frequency", unit: "", higherBetter: false },
  ];

  const inputStyle = { background: B.bg, border: `1px solid ${B.border}`, borderRadius: 7, padding: "5px 8px", color: B.text, fontSize: 12, outline: "none" };

  return (
    <div style={{ fontFamily: "'Inter',sans-serif", background: B.bg, minHeight: "100vh", color: B.text, padding: "24px 16px" }}>
      <div style={{ maxWidth: 980, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
            {/* Logo mark */}
            <div style={{ width: 42, height: 42, borderRadius: 12, background: `linear-gradient(135deg, ${B.purple}, ${B.cyan}22)`, border: `2px solid ${B.purple}`, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 16, color: B.cyan, letterSpacing: -1 }}>DH</div>
            <div style={{ textAlign: "left" }}>
              <div style={{ fontSize: 18, fontWeight: 900, letterSpacing: 0.5, background: `linear-gradient(90deg, ${B.cyan}, ${B.purple})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>DH Advertiser</div>
              <div style={{ fontSize: 10, color: B.muted, fontWeight: 600, letterSpacing: 2, textTransform: "uppercase" }}>Meta Ads Analysis</div>
            </div>
          </div>
          <h1 style={{ fontSize: 24, fontWeight: 800, margin: "0 0 6px", color: B.text }}>Creative Analysis Tool</h1>
          <p style={{ color: B.muted, fontSize: 13, margin: 0 }}>Set your benchmarks · Enter metrics · Get AI-powered action steps</p>
          {/* Accent line */}
          <div style={{ width: 60, height: 3, background: `linear-gradient(90deg,${B.purple},${B.cyan})`, borderRadius: 99, margin: "14px auto 0" }} />
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 4, background: B.card, borderRadius: 12, padding: 4, marginBottom: 20, border: `1px solid ${B.border}` }}>
          {["input", "results"].map(t => (
            <button key={t} onClick={() => setActiveTab(t)} style={{
              flex: 1, padding: "10px", borderRadius: 9, border: "none", cursor: "pointer", fontWeight: 700, fontSize: 13, transition: "all .2s",
              background: activeTab === t ? `linear-gradient(135deg,${B.purple},${B.purple}99)` : "transparent",
              color: activeTab === t ? B.cyan : B.muted,
              boxShadow: activeTab === t ? `0 0 16px ${B.purple}55` : "none",
            }}>
              {t === "input" ? "📥 Input Data" : "📈 Analysis Results"}
            </button>
          ))}
        </div>

        {/* INPUT TAB */}
        {activeTab === "input" && (
          <div>
            {/* Benchmarks */}
            <div style={{ background: B.card, border: `1px solid ${B.border}`, borderRadius: 14, marginBottom: 14, overflow: "hidden" }}>
              <button onClick={() => setShowBm(p => !p)} style={{ width: "100%", padding: "13px 18px", background: "none", border: "none", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontWeight: 700, fontSize: 13, color: B.cyan }}>⚙️ Set Your Benchmarks</span>
                <span style={{ color: B.muted, fontSize: 16, transform: showBm ? "rotate(180deg)" : "rotate(0)", transition: ".2s" }}>▼</span>
              </button>
              {showBm && (
                <div style={{ padding: "0 18px 18px", borderTop: `1px solid ${B.border}` }}>
                  <p style={{ color: B.muted, fontSize: 12, marginTop: 12, marginBottom: 14 }}>Set your own thresholds. "Good" = target. "Min/Max" = acceptable floor/ceiling.</p>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(155px,1fr))", gap: 10 }}>
                    {bmFields.map(f => (
                      <div key={f.key} style={{ background: B.bg, borderRadius: 10, padding: 12, border: `1px solid ${B.border}` }}>
                        <div style={{ fontSize: 12, fontWeight: 700, color: B.cyan, marginBottom: 10 }}>{f.label}{f.unit && ` (${f.unit})`}</div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                          <div>
                            <div style={{ fontSize: 11, color: B.lime, marginBottom: 3 }}>🟢 {f.higherBetter ? "Good ≥" : "Good ≤"}</div>
                            <input type="number" value={bm[f.key].good} onChange={e => updateBm(f.key, "good", e.target.value)} style={{ ...inputStyle, width: "100%", boxSizing: "border-box", border: `1px solid ${B.lime}55` }} />
                          </div>
                          <div>
                            <div style={{ fontSize: 11, color: B.gold, marginBottom: 3 }}>🟡 {f.higherBetter ? "Min ≥" : "Max ≤"}</div>
                            <input type="number" value={bm[f.key].warn} onChange={e => updateBm(f.key, "warn", e.target.value)} style={{ ...inputStyle, width: "100%", boxSizing: "border-box", border: `1px solid ${B.gold}55` }} />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Creatives Table */}
            <div style={{ background: B.card, borderRadius: 14, padding: 18, marginBottom: 14, border: `1px solid ${B.border}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <h2 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: B.text }}>Creative Metrics</h2>
                <button onClick={addRow} style={{ background: `${B.purple}22`, color: B.cyan, border: `1px solid ${B.purple}`, padding: "6px 14px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: 700 }}>+ Add Creative</button>
              </div>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                  <thead>
                    <tr>{fields.map(f => <th key={f.key} style={{ padding: "7px 8px", textAlign: "left", color: B.muted, fontWeight: 600, borderBottom: `1px solid ${B.border}`, whiteSpace: "nowrap" }}>{f.label}</th>)}
                      <th></th></tr>
                  </thead>
                  <tbody>
                    {creatives.map((c, i) => (
                      <tr key={c.id} style={{ background: i % 2 === 0 ? "transparent" : `${B.purple}08` }}>
                        {fields.map(f => (
                          <td key={f.key} style={{ padding: "5px 6px" }}>
                            <input type={f.type} value={c[f.key]} onChange={e => updateField(c.id, f.key, e.target.value)} placeholder={f.type === "text" ? "Name..." : "0"}
                              style={{ ...inputStyle, width: f.w }} />
                          </td>
                        ))}
                        <td style={{ padding: "5px 6px" }}>
                          <button onClick={() => removeRow(c.id)} style={{ background: "#2a0a0a", color: "#f87171", border: "1px solid #7f1d1d", borderRadius: 6, padding: "4px 9px", cursor: "pointer", fontSize: 11 }}>✕</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <button onClick={analyze} disabled={loading} style={{
              width: "100%", padding: 14, border: "none", borderRadius: 12, fontSize: 15, fontWeight: 800, cursor: loading ? "not-allowed" : "pointer", letterSpacing: 0.5,
              background: loading ? B.border : `linear-gradient(135deg,${B.purple},${B.purple}bb)`,
              color: loading ? B.muted : B.cyan,
              boxShadow: loading ? "none" : `0 4px 24px ${B.purple}66`,
              transition: "all .2s",
            }}>
              {loading ? "⏳ Analyzing..." : "🔍 Analyze Creatives"}
            </button>
          </div>
        )}

        {/* RESULTS TAB – empty state */}
        {activeTab === "results" && !analyzed && (
          <div style={{ textAlign: "center", padding: "60px 20px", color: B.muted }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>📥</div>
            <p>No analysis yet. Go to Input Data and click Analyze.</p>
          </div>
        )}

        {/* RESULTS TAB */}
        {activeTab === "results" && analyzed && (() => {
          const sorted = [...analyzed.creatives].sort((a, b) => b._score - a._score);
          const totalSuggested = analyzed.creatives.reduce((s, c) => s + c.suggested, 0);
          return (
            <div>
              {/* Winner Banner */}
              <div style={{ background: `linear-gradient(135deg,${B.purple}33,${B.cyan}11)`, border: `1.5px solid ${B.cyan}`, borderRadius: 14, padding: "16px 20px", marginBottom: 20, display: "flex", alignItems: "center", gap: 14, boxShadow: `0 0 24px ${B.cyan}22` }}>
                <div style={{ fontSize: 34 }}>🏆</div>
                <div>
                  <div style={{ fontSize: 10, color: B.cyan, fontWeight: 800, letterSpacing: 2, textTransform: "uppercase", marginBottom: 3 }}>Winner Creative</div>
                  <div style={{ fontSize: 20, fontWeight: 900, color: B.text }}>{analyzed.winner.name}</div>
                  <div style={{ fontSize: 12, color: B.cyan, marginTop: 2 }}>Score {analyzed.winner._score}/100 · ROAS {analyzed.winner.roas}x · CTR {analyzed.winner.ctr}% · CPP ${analyzed.winner.cpp}</div>
                </div>
                <div style={{ marginLeft: "auto", textAlign: "right" }}>
                  <div style={{ fontSize: 30, fontWeight: 900, color: B.lime }}>{analyzed.winner._score}</div>
                  <div style={{ fontSize: 10, color: B.lime, fontWeight: 700 }}>/ 100</div>
                </div>
              </div>

              {/* Budget Reallocation */}
              <div style={{ background: B.card, border: `1px solid ${B.border}`, borderRadius: 14, padding: 18, marginBottom: 20 }}>
                <h3 style={{ margin: "0 0 14px", fontSize: 13, fontWeight: 700, color: B.gold }}>💰 Budget Reallocation Suggestion <span style={{ color: B.muted, fontWeight: 400 }}>(Total: ${totalSuggested})</span></h3>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {sorted.map(c => (
                    <div key={c.id}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5, fontSize: 13 }}>
                        <span style={{ fontWeight: 600 }}>{c.name}</span>
                        <span style={{ color: B.gold, fontWeight: 700 }}>${c.suggested} <span style={{ color: B.muted, fontWeight: 400 }}>· {c.pct}%</span></span>
                      </div>
                      <div style={{ background: B.bg, borderRadius: 6, height: 7 }}>
                        <div style={{ width: `${c.pct}%`, height: 7, borderRadius: 6, background: `linear-gradient(90deg,${scoreColor(c._score)},${scoreColor(c._score)}55)`, transition: "width .5s" }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Creative Cards */}
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {sorted.map((c, rank) => {
                  const problems = getProblems(c, analyzed.bm);
                  const steps = getDetailedSteps(c, problems, analyzed.bm, rank);
                  const col = scoreColor(c._score);
                  const metricPills = [
                    { label: "ROAS", val: `${c.roas}x`, ok: c.roas >= analyzed.bm.roas.good, warn: c.roas >= analyzed.bm.roas.warn },
                    { label: "CTR", val: `${c.ctr}%`, ok: c.ctr >= analyzed.bm.ctr.good, warn: c.ctr >= analyzed.bm.ctr.warn },
                    { label: "CPP", val: `$${c.cpp}`, ok: c.cpp <= analyzed.bm.cpp.good, warn: c.cpp <= analyzed.bm.cpp.warn },
                    { label: "Freq", val: c.frequency, ok: c.frequency <= analyzed.bm.frequency.good, warn: c.frequency <= analyzed.bm.frequency.warn },
                    { label: "CPM", val: `$${c.cpm}`, ok: c.cpm <= analyzed.bm.cpm.good, warn: c.cpm <= analyzed.bm.cpm.warn },
                    { label: "Spent", val: `$${c.spent}`, ok: true, warn: true },
                    { label: "Purchases", val: c.purchases, ok: true, warn: true },
                  ];
                  return (
                    <div key={c.id} style={{ background: B.card, border: `1.5px solid ${rank === 0 ? B.cyan : B.border}`, borderRadius: 14, padding: 18, boxShadow: rank === 0 ? `0 0 20px ${B.cyan}18` : "none" }}>
                      {/* Header */}
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <span style={{ fontSize: 20 }}>{rank === 0 ? "🥇" : rank === 1 ? "🥈" : "🥉"}</span>
                          <div>
                            <div style={{ fontWeight: 800, fontSize: 15 }}>{c.name}</div>
                            <div style={{ fontSize: 11, color: B.muted }}>Rank #{rank + 1}</div>
                          </div>
                        </div>
                        <div style={{ textAlign: "center", background: B.bg, borderRadius: 10, padding: "8px 14px", border: `1px solid ${col}44` }}>
                          <div style={{ fontSize: 22, fontWeight: 900, color: col }}>{c._score}</div>
                          <div style={{ fontSize: 10, color: col, fontWeight: 700 }}>{scoreLabel(c._score)}</div>
                        </div>
                      </div>

                      {/* Score bar */}
                      <div style={{ background: B.bg, borderRadius: 6, height: 5, marginBottom: 14 }}>
                        <div style={{ width: `${c._score}%`, height: 5, borderRadius: 6, background: `linear-gradient(90deg,${B.purple},${col})`, transition: "width .5s" }} />
                      </div>

                      {/* Metric Pills */}
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
                        {metricPills.map(m => {
                          const pillColor = m.ok ? B.cyan : m.warn ? B.gold : "#f87171";
                          const pillBg = m.ok ? `${B.cyan}12` : m.warn ? `${B.gold}12` : "#f8717112";
                          return (
                            <div key={m.label} style={{ background: pillBg, border: `1px solid ${pillColor}44`, borderRadius: 8, padding: "4px 10px", fontSize: 12 }}>
                              <span style={{ color: B.muted }}>{m.label}: </span>
                              <span style={{ fontWeight: 700, color: pillColor }}>{m.val}</span>
                            </div>
                          );
                        })}
                      </div>

                      {/* Problems */}
                      {problems.length > 0 && (
                        <div style={{ marginBottom: 14 }}>
                          <div style={{ fontSize: 12, fontWeight: 700, color: "#f87171", marginBottom: 7 }}>⚠️ Issues Detected</div>
                          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                            {problems.map((p, i) => (
                              <div key={i} style={{ background: p.severity === "critical" ? "#1c0a0a" : `${B.gold}10`, border: `1px solid ${p.severity === "critical" ? "#7f1d1d" : B.gold + "44"}`, borderRadius: 8, padding: "6px 12px", fontSize: 12, color: p.severity === "critical" ? "#fca5a5" : B.gold }}>
                                <strong>{p.metric}:</strong> {p.msg}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Action Steps */}
                      <div style={{ background: B.bg, border: `1px solid ${B.purple}55`, borderRadius: 10, padding: "12px 14px" }}>
                        <div style={{ fontSize: 12, fontWeight: 800, color: B.cyan, marginBottom: 10, letterSpacing: 0.5 }}>🤖 ACTION STEPS</div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                          {steps.map((s, i) => (
                            <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                              <div style={{ background: `linear-gradient(135deg,${B.purple},${B.purple}88)`, borderRadius: 6, padding: "3px 7px", fontSize: 11, fontWeight: 800, color: B.lime, minWidth: 22, textAlign: "center", flexShrink: 0 }}>{i + 1}</div>
                              <div style={{ fontSize: 13, color: "#cbd5e1", lineHeight: 1.55 }}><span style={{ marginRight: 5 }}>{s.icon}</span>{s.step}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Footer brand */}
              <div style={{ textAlign: "center", marginTop: 28, paddingTop: 16, borderTop: `1px solid ${B.border}` }}>
                <span style={{ fontSize: 12, color: B.muted }}>Powered by </span>
                <span style={{ fontSize: 12, fontWeight: 800, background: `linear-gradient(90deg,${B.cyan},${B.purple})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>DH Advertiser</span>
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}
