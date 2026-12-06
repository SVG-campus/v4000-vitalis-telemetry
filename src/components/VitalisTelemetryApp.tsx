"use client";

import React, { useEffect, useMemo, useState } from "react";
import rawData from "@/data/vitalis_telemetry_data.json";

type TabKey = "biomarkers" | "rehab" | "vitalis500";

export default function VitalisTelemetryApp() {
  const [tab, setTab] = useState<TabKey>("biomarkers");
  const [search, setSearch] = useState("");
  const [pillar, setPillar] = useState("all");
  const [logs, setLogs] = useState<{ id: string; metric: string; value: string; date: string }[]>([]);
  const [newMetric, setNewMetric] = useState("Zone-2 Run / Cleanroom Rehab");
  const [newValue, setNewValue] = useState("");
  const [saveMsg, setSaveMsg] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/state", { cache: "no-store" });
        if (res.ok) {
          const d = await res.json();
          if (d.customEntries) setLogs(d.customEntries);
        }
      } catch {
        // ignore
      }
    })();
  }, []);

  const persist = async (next: { id: string; metric: string; value: string; date: string }[]) => {
    setLogs(next);
    try {
      setSaveMsg("Saving...");
      const res = await fetch("/api/state", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customEntries: next, domainNotes: {} }),
      });
      setSaveMsg(res.ok ? "Saved privately" : "Saved locally");
    } catch {
      setSaveMsg("Saved locally");
    }
  };

  const addLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newValue.trim()) return;
    void persist([{ id: `VIT-${Date.now()}`, metric: newMetric, value: newValue.trim(), date: new Date().toISOString().slice(0, 10) }, ...logs]);
    setNewValue("");
  };

  const pillars = useMemo(() => Array.from(new Set(rawData.vitalis_500.map((x) => x.pillar))), []);
  const q = search.trim().toLowerCase();

  return (
    <div style={{ maxWidth: 1320, margin: "0 auto", padding: "24px 20px 64px" }}>
      <header style={{ background: "linear-gradient(135deg, #111b2e 0%, #192642 100%)", border: "1px solid var(--border)", borderRadius: 14, padding: "22px 24px", marginBottom: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 16, alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 12, letterSpacing: "0.08em", color: "var(--gold)", fontWeight: 700, textTransform: "uppercase" }}>
              AxiomWeave v4000 Vitalis Longevity &amp; BioE Telemetry (Site 9)
            </div>
            <h1 style={{ margin: "6px 0 4px", fontSize: 26, fontWeight: 800 }}>
              v4000 Vitalis Telemetry — Biomarkers, Injury Rehab, Sleep &amp; Vitalis 500
            </h1>
            <p style={{ margin: 0, color: "var(--muted)", fontSize: 14 }}>
              Translational Bioengineering Bridge: Quarterly Bloodwork Targets, Zone-2 / Rehab Streak &amp; {rawData.vitalis_500.length} Core Bio-Longevity Canons
            </p>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            {saveMsg && <span style={{ fontSize: 12, color: "var(--green)" }}>{saveMsg}</span>}
            <button onClick={async () => { await fetch("/api/auth/logout", { method: "POST" }); window.location.href = "/login"; }} style={{ background: "#1c2438", color: "var(--text)", border: "1px solid var(--border)", padding: "9px 14px", borderRadius: 8, fontSize: 13, fontWeight: 600 }}>
              Sign Out
            </button>
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 18 }}>
          {([
            ["biomarkers", "Biomarker & Sleep Dashboard"],
            ["rehab", "Cleanroom Injury Rehab & Zone-2 Streak Log"],
            ["vitalis500", `Vitalis 500 Bio-Longevity Canon (${rawData.vitalis_500.length})`],
          ] as [TabKey, string][]).map(([k, lbl]) => (
            <button key={k} onClick={() => setTab(k)} style={{ background: tab === k ? "var(--gold)" : "var(--panel2)", color: tab === k ? "#0a0f1c" : "var(--text)", border: "1px solid var(--border)", borderRadius: 8, padding: "9px 14px", fontSize: 13, fontWeight: 700 }}>
              {lbl}
            </button>
          ))}
        </div>
      </header>

      {tab === "biomarkers" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(310px, 1fr))", gap: 12 }}>
          {rawData.biomarker_protocols.map((b) => (
            <div key={b.name} style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 10, padding: 14 }}>
              <div style={{ fontSize: 11.5, color: "var(--accent)", fontWeight: 700 }}>{b.cadence}</div>
              <h3 style={{ margin: "4px 0 6px", fontSize: 16 }}>{b.name}</h3>
              <div style={{ fontSize: 13, color: "var(--green)", fontWeight: 700, marginBottom: 4 }}>Target Optimal: {b.optimal}</div>
              <div style={{ fontSize: 12, color: "var(--muted)" }}>{b.why}</div>
            </div>
          ))}
        </div>
      )}

      {tab === "rehab" && (
        <div style={{ display: "grid", gap: 16 }}>
          <form onSubmit={addLog} style={{ background: "var(--panel)", border: "1px solid var(--gold)", borderRadius: 12, padding: 14, display: "grid", gridTemplateColumns: "240px 1fr auto", gap: 10 }}>
            <select value={newMetric} onChange={(e) => setNewMetric(e.target.value)} style={{ background: "var(--bg)", color: "var(--text)", border: "1px solid var(--border)", borderRadius: 8, padding: "8px 10px", fontSize: 13 }}>
              <option>Zone-2 Run / Cleanroom Rehab</option>
              <option>Blood Biomarker Panel (ApoB / hs-CRP / HbA1c)</option>
              <option>Sleep / NSDR / Recovery Check-in</option>
              <option>Strength Compound Lift</option>
            </select>
            <input value={newValue} onChange={(e) => setNewValue(e.target.value)} placeholder="Log distance, HR, sleep hrs, ApoB mg/dL, or pain-free mobility note..." style={{ background: "var(--bg)", color: "var(--text)", border: "1px solid var(--border)", borderRadius: 8, padding: "8px 10px", fontSize: 13 }} />
            <button type="submit" style={{ background: "var(--gold)", color: "#0a0f1c", border: "none", borderRadius: 8, padding: "8px 16px", fontWeight: 800, fontSize: 13 }}>+ Log Entry</button>
          </form>

          {logs.length > 0 && (
            <div style={{ display: "grid", gap: 8 }}>
              {logs.map((l) => (
                <div key={l.id} style={{ background: "var(--panel)", border: "1px solid var(--green)", borderRadius: 8, padding: 10, display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                  <div><strong style={{ color: "var(--gold)" }}>[{l.date}] {l.metric}:</strong> {l.value}</div>
                  <button onClick={() => persist(logs.filter((x) => x.id !== l.id))} style={{ background: "transparent", border: "none", color: "var(--red)" }}>×</button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "vitalis500" && (
        <div style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 12, padding: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10, marginBottom: 14 }}>
            <select value={pillar} onChange={(e) => setPillar(e.target.value)} style={{ background: "var(--bg)", color: "var(--text)", border: "1px solid var(--border)", borderRadius: 8, padding: "8px 12px", fontSize: 13 }}>
              <option value="all">All 10 Bio-Longevity Pillars (500 Works)</option>
              {pillars.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Filter cellular reprogramming, Yamanaka, ApoB..." style={{ background: "var(--bg)", color: "var(--text)", border: "1px solid var(--border)", borderRadius: 8, padding: "8px 12px", minWidth: 280, fontSize: 13 }} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(330px, 1fr))", gap: 10, maxHeight: 700, overflowY: "auto" }}>
            {rawData.vitalis_500.filter((v) => (pillar === "all" || v.pillar === pillar) && (!q || JSON.stringify(v).toLowerCase().includes(q))).slice(0, 150).map((v) => (
              <div key={`${v.rank}-${v.title}`} style={{ background: "var(--panel2)", border: "1px solid var(--border)", borderRadius: 8, padding: 11, fontSize: 13 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--accent)" }}>
                  <span>{v.pillar}</span>
                  <span>{v.score}</span>
                </div>
                <strong style={{ display: "block", margin: "4px 0" }}>#{v.rank} {v.title}</strong>
                <div style={{ fontSize: 12, color: "var(--muted)" }}>{v.author} ({v.epoch}) • {v.why_must_read}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
