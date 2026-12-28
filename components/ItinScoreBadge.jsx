import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

const BLACK = "#0a0a0a";
const CREAM = "#fafaf7";
const LIME  = "#d7ff3f";

const TIERS = [
  { min: 0,     label: "Bronze"   },
  { min: 1000,  label: "Silver"   },
  { min: 5000,  label: "Gold"     },
  { min: 10000, label: "Platinum" },
];

// Fully outlined pill per rank — border + text in the rank color, white
// fill. Platinum is the exception: solid black + lime, like a selected tab.
const TIER_STYLE = {
  Bronze:   { border: "#cd7f32", text: "#cd7f32", bg: "#fff" },
  Silver:   { border: "#8b8f99", text: "#6c707a", bg: "#fff" },
  Gold:     { border: "#c99a10", text: "#8a6a0a", bg: "#fff" },
  Platinum: { border: BLACK,     text: LIME,      bg: BLACK  },
};

function tierFor(score) {
  let t = TIERS[0];
  for (const tier of TIERS) if (score >= tier.min) t = tier;
  return t;
}

const KEYFRAMES = `
@keyframes itinBackdropIn { from { opacity: 0; } to { opacity: 1; } }
@keyframes itinCardIn { from { opacity: 0; transform: scale(.9) translateY(10px); } to { opacity: 1; transform: scale(1) translateY(0); } }
@keyframes itinCountIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
@keyframes itinBadgeIn { from { opacity: 0; transform: translateY(8px) scale(.9); } to { opacity: 1; transform: translateY(0) scale(1); } }
`;

export default function ItinScoreBadge({ username }) {
  const [score,   setScore]   = useState(null);
  const [open,    setOpen]    = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (!username) return;
    const controller = new AbortController();
    setScore(null);
    fetch("/api/itin-score?username=" + encodeURIComponent(username), {signal: controller.signal, cache:"no-store"})
      .then(r => r.ok ? r.json() : null)
      .then(d => { if (!controller.signal.aborted && Number.isFinite(d?.score)) setScore(d.score); })
      .catch(() => {});
    return () => controller.abort();
  }, [username]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  if (score == null) return null;
  const tier  = tierFor(score);
  const style = TIER_STYLE[tier.label];

  const modal = (
    <div
      onClick={() => setOpen(false)}
      style={{
        position: "fixed", inset: 0, background: "rgba(0,0,0,.62)", zIndex: 99999,
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: 20, backdropFilter: "blur(4px)",
        animation: "itinBackdropIn .18s ease both",
      }}
    >
      <div
        role="dialog" aria-modal="true" aria-label="Itin Score" onClick={(e) => e.stopPropagation()}
        style={{
          background: CREAM, borderRadius: 20, border: `2px solid ${BLACK}`,
          boxShadow: "0 20px 50px rgba(0,0,0,.35)",
          width: "100%", maxWidth: 300, overflowWrap:"anywhere", boxSizing:"border-box", maxHeight:"90dvh",overflow:"auto", padding: 20, position: "relative",
          fontFamily: "'Sora Variable', sans-serif",
          animation: "itinCardIn .22s cubic-bezier(.2,.9,.3,1.15) both",
        }}
      >
        <button
          type="button" onClick={() => setOpen(false)} autoFocus aria-label="Close"
          style={{
            position: "absolute", top: 12, right: 12, width: 26, height: 26,
            borderRadius: "50%", background: BLACK, color: "#fff", border: "none",
            fontSize: 14, cursor: "pointer", lineHeight: 1,
          }}
        >×</button>

        <div style={{
          display: "inline-block", background: BLACK, color: LIME, borderRadius: 999,
          padding: "3px 10px", fontSize: 9, fontWeight: 800, letterSpacing: ".08em",
          textTransform: "uppercase", marginBottom: 14,
        }}>
          Itin Score
        </div>

        <div style={{ textAlign: "center", margin: "2px 0 10px", animation: "itinCountIn .3s .05s both" }}>
          <span style={{ fontSize: 40, fontWeight: 900, color: BLACK, lineHeight: 1 }}>{score}</span>
        </div>

        <div style={{ textAlign: "center", fontSize: 14, lineHeight: 1.6, color: "#2e2e28", marginBottom: 14 }}>
          <strong>{username}</strong> has an Itin Score of <strong>{score}</strong>, ranked{" "}
          <span style={{
            display: "inline-block", background: style.bg, color: style.text,
            border: `1.5px solid ${style.border}`, borderRadius: 999,
            padding: "1px 10px", fontWeight: 800, fontSize: 12.5, letterSpacing: ".02em",
          }}>
            {tier.label}
          </span>.
        </div>

        <div style={{ textAlign: "center", fontSize: 11.5, color: "#8a8a80", lineHeight: 1.6 }}>
          Each unique profile view adds 10 points to the Itin Score.
        </div>
      </div>
    </div>
  );

  return (
    <>
      <style>{KEYFRAMES}</style>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Itin Score ${score}, ${tier.label} rank`}
        title={`Itin Score — ${tier.label}`}
        style={{
          display: "inline-flex", alignItems: "center", gap: 6,
          background: style.bg, color: style.text, border: `1.5px solid ${style.border}`,
          borderRadius: 999, padding: "6px 13px", fontSize: 12, fontWeight: 700,
          fontFamily: "'Sora Variable', sans-serif", cursor: "pointer",
          WebkitTapHighlightColor: "transparent",
          boxShadow: "0 1px 2px rgba(10,10,10,.03)",
          transition: "transform .18s cubic-bezier(.34,1.56,.64,1), box-shadow .2s",
          animation: "itinBadgeIn .4s cubic-bezier(.34,1.56,.64,1) both",
        }}
        onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-2px)"; }}
        onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; }}
      >
        <i className="fas fa-bolt" style={{ fontSize: 10, opacity: .8 }}/>
        {score}
      </button>

      {open && mounted && createPortal(modal, document.body)}
    </>
  );
}
