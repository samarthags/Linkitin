import Head from "next/head";
import { useEffect, useState } from "react";

const DESC =
  "One link for your photo, bio, badge, social links and favourite song. Free, with no sign-up form.";

const FAQS = [
  ["Is Linkitin free?", "Yes. Creating and sharing your Linkitin page is free."],
  [
    "Do I need an account?",
    "No. Editing access is saved in the browser you use to create your page. If you clear your browser data, you may lose that access.",
  ],
  [
    "Who can see my analytics?",
    "Only the owner, on the device that holds the editing access.",
  ],
  ["Who built Linkitin?", "Linkitin is an independent project by Samartha GS."],
];

const SAMPLE_LINKS = [
  ["fab fa-instagram", "Instagram", "instagram.com"],
  ["fas fa-globe", "My portfolio", "avery.design"],
  ["fab fa-youtube", "YouTube", "youtube.com"],
];

function Icon({ name, className = "" }) {
  return <i className={name + " " + className} aria-hidden="true" />;
}

function Brand() {
  return (
    <a className="li-brand" href="/" aria-label="Linkitin home">
      <span className="li-brand-mark">
        <Icon name="fas fa-link" />
      </span>
      <span>linkitin<span className="li-brand-dot">.</span></span>
    </a>
  );
}

function Claim({ id, dark = false }) {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (busy) return;

    const username = name.trim();

    if (!username) {
      window.location.href = "/create";
      return;
    }

    if (username.length < 3) {
      setMessage("Use at least 3 characters for your username.");
      return;
    }

    setBusy(true);
    setMessage("");

    try {
      const response = await fetch(
        "/api/check-username?username=" + encodeURIComponent(username),
        { cache: "no-store" }
      );

      if (response.ok) {
        const result = await response.json();

        if (result.available === false) {
          setMessage("That username is taken. Try another.");
          setBusy(false);
          return;
        }
      }
    } catch {
      // Keep the original flow: the creation route can validate the username
      // if the optional availability check cannot be reached.
    }

    window.location.href =
      "/create?username=" + encodeURIComponent(username);
  }

  return (
    <div className={"li-claim-block" + (dark ? " li-claim-dark" : "")}>
      <form className="li-claim" onSubmit={submit}>
        <label className="li-claim-field" htmlFor={id}>
          <span className="li-claim-domain">linkitin.site/</span>
          <input
            id={id}
            name="username"
            value={name}
            placeholder="yourname"
            maxLength={24}
            aria-label="Choose your username"
            aria-describedby={id + "-status"}
            aria-invalid={Boolean(message)}
            disabled={busy}
            autoCapitalize="none"
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => {
              setName(
                event.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, "")
              );
              if (message) setMessage("");
            }}
          />
        </label>
        <button className="li-button li-button-primary" type="submit" disabled={busy}>
          {busy ? "Checking…" : "Claim my link"}
          {!busy && <Icon name="fas fa-arrow-right" />}
        </button>
      </form>
      <p
        id={id + "-status"}
        className={"li-claim-status" + (message ? " li-status-error" : "")}
        role="status"
        aria-live="polite"
      >
        {message || (
          <>
            <Icon name="fas fa-check" /> Free to create
            <span className="li-meta-dot" />
            No sign-up required
          </>
        )}
      </p>
    </div>
  );
}

function ProfilePreview() {
  return (
    <div className="li-preview-stage" aria-label="Example Linkitin profile">
      <div className="li-stage-top">
        <span><span className="li-live-dot" /> Profile preview</span>
        <span className="li-stage-icon">Example</span>
      </div>

      <div className="li-browser">
        <div className="li-browser-bar">
          <div className="li-browser-dots"><span /><span /><span /></div>
          <span className="li-browser-url">
            <Icon name="fas fa-lock" /> linkitin.site/avery
          </span>
          <div className="li-browser-right"><Icon name="fas fa-ellipsis" /></div>
        </div>
        <div className="li-profile">
          <div className="li-profile-cover">
            <div className="li-cover-ring li-cover-ring-one" />
            <div className="li-cover-ring li-cover-ring-two" />
            <span>AM</span>
          </div>

          <div className="li-profile-avatar">A</div>
          <h2>Avery Morgan <span className="li-profile-badge"><Icon name="fas fa-star" /></span></h2>
          <p>Designer, maker & lover of good music.</p>

          <div className="li-profile-links">
            {SAMPLE_LINKS.map(([icon, label, host]) => (
              <div className="li-profile-link" key={label}>
                <span className="li-profile-link-icon"><Icon name={icon} /></span>
                <span className="li-profile-link-copy">
                  <strong>{label}</strong>
                  <small>{host}</small>
                </span>
                <Icon name="fas fa-arrow-up-right-from-square" className="li-link-arrow" />
              </div>
            ))}
          </div>

          <div className="li-profile-track">
            <span className="li-track-art"><Icon name="fas fa-music" /></span>
            <span className="li-track-copy"><strong>On repeat</strong><small>Favourite song · Spotify</small></span>
            <span className="li-play-icon"><Icon name="fas fa-play" /></span>
          </div>
          <div className="li-profile-signature"><Icon name="fas fa-link" /> Made with Linkitin</div>
        </div>
      </div>

    </div>
  );
}

function EditorPreview() {
  return (
    <div className="li-editor-ui" aria-hidden="true">
      <div className="li-ui-head">
        <span><Icon name="fas fa-user-pen" /> Edit profile</span>
        <span className="li-ui-muted">Preview</span>
      </div>
      <div className="li-editor-person">
        <span className="li-editor-avatar">A</span>
        <div><strong>Profile photo</strong><small>Make it yours</small></div>
        <span className="li-ui-outline">Change</span>
      </div>
      <div className="li-editor-field">
        <span>Display name</span>
        <div>Avery Morgan</div>
      </div>
      <div className="li-editor-field li-bio-field">
        <span>Bio <span className="li-ai-label"><Icon name="fas fa-wand-magic-sparkles" /> AI assist</span></span>
        <div>Designing things and sharing what I love.</div>
      </div>
      <div className="li-editor-badge">
        <span className="li-badge-sample"><Icon name="fas fa-star" /> Your badge</span>
        <span className="li-ui-muted">Personalise</span>
      </div>
    </div>
  );
}

function LinksPreview() {
  return (
    <div className="li-links-ui" aria-hidden="true">
      <div className="li-ui-head">
        <span><Icon name="fas fa-link" /> Your links</span>
        <span className="li-ui-outline"><Icon name="fas fa-plus" /> Add link</span>
      </div>
      {SAMPLE_LINKS.map(([icon, label, host]) => (
        <div className="li-sortable-link" key={label}>
          <span className="li-sortable-icon"><Icon name={icon} /></span>
          <div><strong>{label}</strong><small>{host}</small></div>
          <Icon name="fas fa-arrow-up-right-from-square" className="li-link-arrow" />
        </div>
      ))}
    </div>
  );
}

function MusicPreview() {
  return (
    <div className="li-music-ui" aria-hidden="true">
      <span className="li-record-art">
        <span className="li-record-disc"><span /></span>
        <Icon name="fas fa-music" />
      </span>
      <div className="li-music-copy">
        <span className="li-spotify-label"><Icon name="fab fa-spotify" /> SPOTIFY</span>
        <strong>Your favourite song</strong>
        <small>Let visitors listen on your page.</small>
        <div className="li-music-progress"><span /></div>
      </div>
      <span className="li-music-play"><Icon name="fas fa-play" /></span>
    </div>
  );
}

const DEMO_BARS = [34, 54, 42, 76, 61, 100, 81];

function AnalyticsPreview() {
  return (
    <div className="li-analytics-ui" aria-label="Illustrative analytics dashboard with demo data">
      <div className="li-ui-head">
        <span><Icon name="fas fa-chart-simple" /> Overview</span>
        <span className="li-time-range">Last 7 days <Icon name="fas fa-chevron-down" /></span>
      </div>
      <div className="li-metrics">
        <div><small>Profile views</small><strong>1,284</strong></div>
        <div><small>Link clicks</small><strong>386</strong></div>
        <div><small>Itin score</small><strong>82<span>/100</span></strong></div>
      </div>
      <div className="li-chart-heading"><strong>Profile activity</strong><span>Example data</span></div>
      <div className="li-chart" aria-hidden="true">
        {DEMO_BARS.map((height, i) => (
          <span
            key={i}
            style={{ height: height + "%" }}
            className={i === 5 ? "li-bar-active" : ""}
          />
        ))}
      </div>
      <div className="li-chart-axis"><span>Mon</span><span>Wed</span><span>Fri</span><span>Sun</span></div>
      <div className="li-chart-footer">
        <span><Icon name="fas fa-music" /> Song plays</span>
        <span><Icon name="fas fa-share-nodes" /> Shares</span>
      </div>
    </div>
  );
}

function SharePreview() {
  return (
    <div className="li-share-ui" aria-hidden="true">
      <div className="li-share-url">
        <Icon name="fas fa-link" />
        <strong>linkitin.site/avery</strong>
        <span><Icon name="far fa-copy" /></span>
      </div>
      <div className="li-share-options">
        <div><span><Icon name="fas fa-share-nodes" /></span><strong>Share</strong></div>
        <div><span><Icon name="fas fa-qrcode" /></span><strong>QR code</strong></div>
        <div><span><Icon name="fas fa-copy" /></span><strong>Copy link</strong></div>
      </div>
    </div>
  );
}

const CSS = `
:root { color-scheme: light; }
* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body { margin: 0; background: #f8f9f6; }
.li-site {
  --li-bg: #f8f9f6;
  --li-white: #fff;
  --li-ink: #17251e;
  --li-muted: #66736a;
  --li-border: #dfe5dc;
  --li-green: #d7f778;
  --li-dark: #183c2c;
  --li-radius: 22px;
  min-height: 100vh;
  background: var(--li-bg);
  color: var(--li-ink);
  font: 400 16px/1.65 'Manrope', Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  overflow: clip;
}
.li-site h1, .li-site h2, .li-site h3, .li-site p { margin: 0; }
.li-site a { color: inherit; text-decoration: none; }
.li-site button, .li-site input { font: inherit; }
.li-site button { cursor: pointer; }
.li-site a, .li-site button, .li-site input { -webkit-tap-highlight-color: transparent; }
.li-site :focus-visible { outline: 3px solid #479c68; outline-offset: 4px; }
.li-site section[id] { scroll-margin-top: 100px; }
.li-shell { width: min(1180px, calc(100% - 80px)); margin-inline: auto; }
.li-skip { position: fixed; z-index: 100; top: 8px; left: 8px; padding: 12px; color: #fff !important; background: var(--li-dark); transform: translateY(-150%); }
.li-skip:focus { transform: translateY(0); }

.li-header {
  position: sticky; top: 0; z-index: 20;
  background: rgba(248,249,246,.94);
  border-bottom: 1px solid rgba(31,55,39,.09);
  backdrop-filter: blur(16px);
}
.li-nav { min-height: 76px; display: flex; align-items: center; justify-content: space-between; gap: 24px; }
.li-brand { display: inline-flex; align-items: center; gap: 10px; font-size: 25px; font-weight: 800; letter-spacing: -.075em; line-height: 1; white-space: nowrap; }
.li-brand-mark { width: 34px; height: 34px; display: grid; place-items: center; color: var(--li-green); background: var(--li-dark); border-radius: 9px; font-size: 16px; letter-spacing: 0; }
.li-brand-dot { color: #408356; }
.li-nav-links { display: flex; gap: 32px; align-items: center; font-size: 14px; font-weight: 650; color: #536159; }
.li-nav-links a { transition: color .18s ease; }
.li-nav-links a:hover { color: #15271d; }
.li-button {
  display: inline-flex; justify-content: center; align-items: center; gap: 10px;
  border: 1px solid transparent; border-radius: 10px;
  min-height: 50px; padding: 0 21px; font-size: 14px; font-weight: 800;
  white-space: nowrap; transition: background .18s ease, transform .18s ease, box-shadow .18s ease;
}
.li-button:hover { transform: translateY(-1px); }
.li-button:active { transform: translateY(0); }
.li-button:disabled { transform: none; cursor: wait; opacity: .65; }
.li-button-nav { background: var(--li-dark); color: #fff !important; min-height: 43px; padding: 0 19px; }
.li-button-nav:hover { background: #28563d; }
.li-button-primary { color: #18261c; background: var(--li-green); }
.li-button-primary:hover { background: #c6ed5b; box-shadow: 0 6px 15px rgba(40,75,20,.13); }

.li-hero { padding: 75px 0 88px; }
.li-hero-grid { display: grid; grid-template-columns: minmax(0,1fr) minmax(0,1fr); align-items: center; gap: min(7vw,86px); }
.li-hero-copy { padding-top: 8px; }
.li-eyebrow { display: inline-flex; align-items: center; gap: 8px; color: #3f654c; font-size: 13px; font-weight: 800; }
.li-eyebrow::before { content: ""; width: 7px; height: 7px; background: #68a76e; border-radius: 50%; }
.li-hero h1 { margin-top: 0; max-width: 640px; font-size: clamp(52px, 5.6vw, 78px); font-weight: 800; line-height: 1.03; letter-spacing: -.078em; }
.li-hero h1 em { font-style: normal; color: #40764f; }
.li-hero-description { margin-top: 25px !important; max-width: 475px; font-size: clamp(16px, 1.5vw, 18px); line-height: 1.75; color: #647168; }
.li-claim-block { margin-top: 32px; width: 100%; max-width: 580px; }
.li-claim { display: flex; gap: 8px; width: 100%; }
.li-claim-field { display: flex; align-items: center; flex: 1; min-width: 0; gap: 0; padding: 0 14px; border: 1px solid #d7ded4; border-radius: 10px; min-height: 54px; background: #fff; transition: border-color .2s, box-shadow .2s; cursor: text; }
.li-claim-field:focus-within { border-color: #589667; box-shadow: 0 0 0 3px rgba(88,150,103,.16); }
.li-claim-domain { font-size: 14px; color: #758078; white-space: nowrap; }
.li-claim input { width: 100%; min-width: 48px; border: 0; padding: 12px 0; background: transparent; color: var(--li-ink); outline: none !important; font-size: 14px; font-weight: 750; }
.li-claim input::placeholder { color: #a2aaa3; font-weight: 600; }
.li-claim-status { margin-top: 12px !important; display: flex; align-items: center; flex-wrap: wrap; gap: 7px; min-height: 23px; font-size: 12px; color: #66756a; }
.li-claim-status i { color: #4b8558; }
.li-meta-dot { width: 3px; height: 3px; background: currentColor; border-radius: 100%; }
.li-status-error { color: #a53927 !important; font-weight: 700; }
.li-hero-more { display: inline-flex; align-items: center; gap: 8px; margin-top: 30px; font-size: 14px; font-weight: 700; color: #525f56 !important; }
.li-hero-more i { transition: transform .18s; }
.li-hero-more:hover i { transform: translateY(3px); }

.li-preview-stage { display: flex; flex-direction: column; align-items: center; gap: 22px; position: relative; isolation: isolate; border-radius: 27px; background: #e5eddd; border: 1px solid #d8e1d2; padding: 25px 26px 22px; min-width: 0; }
.li-preview-stage::before { content: ""; position: absolute; z-index: -1; width: 72%; aspect-ratio: 1; background: rgba(255,255,255,.5); border-radius: 50%; filter: blur(5px); top: 12%; right: 14%; }
.li-stage-top, .li-stage-bottom { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 11px; color: #5e705f; font-weight: 650; }
.li-stage-top>span:first-child, .li-stage-bottom>span:first-child { display: flex; gap: 8px; align-items: center; }
.li-live-dot { width: 7px; height: 7px; border-radius: 50%; background: #74a76b; box-shadow: 0 0 0 4px rgba(99,154,91,.13); }
.li-stage-icon { color: #6b7e6a; font-size: 12px; }
.li-browser { width: 100%; max-width: 340px; border: 1px solid #abbaa5; border-radius: 16px; overflow: hidden; background: #fcfdfb; box-shadow: 0 20px 42px -21px rgba(24,47,27,.35), 0 3px 10px rgba(31,54,34,.05); }
.li-browser-bar { display: flex; align-items: center; gap: 10px; justify-content: space-between; padding: 11px 12px; background: #fff; border-bottom: 1px solid #e2e6de; font-size: 10px; color: #788479; }
.li-browser-dots { display: flex; gap: 3px; }
.li-browser-dots span { display: block; width: 5px; height: 5px; background: #d4dad0; border-radius: 50%; }
.li-browser-url { display: flex; gap: 7px; align-items: center; }
.li-browser-url i { font-size: 8px; }
.li-profile { position: relative; overflow: hidden; text-align: center; padding: 0 18px 15px; }
.li-profile-cover { height: 88px; margin: 0 -18px; background: #33543b; position: relative; overflow: hidden; display: flex; align-items: center; justify-content: flex-end; padding-right: 26px; }
.li-profile-cover>span { font-size: 48px; font-weight: 800; color: rgba(212,245,120,.22); letter-spacing: -.1em; }
.li-cover-ring { position: absolute; border: 1px solid rgba(214,245,150,.2); border-radius: 50%; width: 230px; height: 230px; }
.li-cover-ring-one { top: -152px; left: -25px; }
.li-cover-ring-two { top: -120px; left: 9px; }
.li-profile-avatar, .li-editor-avatar { display: grid; place-items: center; border: 3px solid #fff; background: #ccefa5; color: #31513b; font-weight: 800; letter-spacing: -.05em; border-radius: 50%; }
.li-profile-avatar { position: relative; margin: -35px auto 8px; width: 69px; height: 69px; font-size: 29px; box-shadow: 0 3px 8px rgba(23,47,24,.12); }
.li-profile h2 { display: flex; justify-content: center; align-items: center; gap: 7px; font-size: 19px; line-height: 1.3; letter-spacing: -.04em; font-weight: 800; }
.li-profile-badge { display: grid; place-items: center; width: 17px; height: 17px; font-size: 8px; border-radius: 50%; background: #dceabf; color: #4e7039; }
.li-profile>p { margin-top: 5px; color: #748077; font-size: 11px; }
.li-profile-links { display: grid; gap: 7px; margin-top: 21px; }
.li-profile-link { display: flex; align-items: center; gap: 10px; padding: 8px 10px; background: #fff; border-radius: 8px; border: 1px solid #e0e6df; text-align: left; }
.li-profile-link-icon { display: grid; place-items: center; width: 28px; height: 28px; flex: none; border-radius: 6px; background: #edf2e8; color: #47634c; font-size: 13px; }
.li-profile-link-copy, .li-track-copy { display: grid; gap: 0; flex: 1; min-width: 0; line-height: 1.4; }
.li-profile-link-copy strong, .li-track-copy strong { font-size: 11px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.li-profile-link-copy small, .li-track-copy small { font-size: 9px; color: #818b82; }
.li-link-arrow { font-size: 9px; color: #6d8270; }
.li-profile-track { margin-top: 9px; display: flex; align-items: center; gap: 10px; padding: 8px; border-radius: 9px; text-align: left; background: #edf3e6; border: 1px solid #e0e7db; }
.li-track-art { display: grid; place-items: center; width: 33px; height: 33px; border-radius: 6px; background: #577454; color: #f1fbdb; flex: none; font-size: 12px; }
.li-play-icon { display: grid; place-items: center; width: 29px; height: 29px; border-radius: 50%; color: #fff; background: #385640; font-size: 10px; flex: none; }
.li-profile-signature { margin-top: 17px; font-size: 9px; color: #8a9689; font-weight: 650; }

.li-features { background: #fff; border-block: 1px solid var(--li-border); padding: 96px 0; }
.li-section-heading { display: flex; align-items: flex-end; justify-content: space-between; gap: 40px; margin-bottom: 36px; }
.li-section-heading h2, .li-insights-copy h2, .li-faq-heading h2 { max-width: 620px; font-size: clamp(36px,4.1vw,58px); line-height: 1.1; letter-spacing: -.065em; font-weight: 800; }
.li-section-heading p, .li-insights-copy>p, .li-faq-heading p { color: var(--li-muted); max-width: 390px; font-size: 16px; line-height: 1.75; }
.li-feature-grid { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 18px; }
.li-feature-card { display: flex; flex-direction: column; min-width: 0; overflow: hidden; min-height: 420px; border: 1px solid var(--li-border); border-radius: var(--li-radius); background: #f8faf6; }
.li-feature-copy { padding: 30px 30px 25px; }
.li-feature-copy>span { display: inline-grid; place-items: center; width: 40px; height: 40px; border-radius: 10px; background: #e4ecdf; color: #376048; font-size: 16px; margin-bottom: 17px; }
.li-feature-copy h3 { font-size: 25px; letter-spacing: -.05em; font-weight: 800; line-height: 1.25; }
.li-feature-copy p { margin-top: 9px; max-width: 370px; color: var(--li-muted); line-height: 1.7; font-size: 14px; }
.li-feature-visual { display: grid; place-items: center; min-height: 0; flex: 1; padding: 0 25px 30px; }
.li-feature-link-card { background: #f5f7f9; border-color: #e2e8e7; }
.li-feature-link-card .li-feature-copy>span { background: #e3eae8; }
.li-editor-ui, .li-links-ui, .li-analytics-ui { background: #fff; border: 1px solid #dfe5dc; border-radius: 13px; box-shadow: 0 9px 24px -18px rgba(27,47,31,.25); padding: 15px; width: 100%; max-width: 365px; }
.li-ui-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 11px; font-weight: 800; padding-bottom: 11px; border-bottom: 1px solid #e8ece6; }
.li-ui-head>span:first-child { display: flex; gap: 6px; align-items: center; }
.li-ui-head>span:first-child i { color: #579568; }
.li-ui-muted { color: #809084; font-size: 10px; font-weight: 600; }
.li-editor-person { display: flex; align-items: center; gap: 10px; padding: 13px 0; }
.li-editor-avatar { width: 42px; height: 42px; font-size: 17px; border-width: 2px; box-shadow: 0 0 0 1px #dbe6d6; flex: none; }
.li-editor-person>div, .li-sortable-link>div { display: grid; gap: 1px; flex: 1; min-width: 0; line-height: 1.45; }
.li-editor-person strong, .li-sortable-link strong { font-size: 11px; }
.li-editor-person small, .li-sortable-link small { color: #839085; font-size: 9px; }
.li-ui-outline { border: 1px solid #dfe5db; padding: 4px 8px; border-radius: 5px; color: #48614e; font-size: 10px; white-space: nowrap; font-weight: 700; }
.li-editor-field { margin-bottom: 9px; }
.li-editor-field>span { display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px; font-size: 10px; font-weight: 750; }
.li-editor-field>div { padding: 7px 9px; border: 1px solid #e1e6dc; border-radius: 6px; font-size: 11px; background: #fafbf9; }
.li-bio-field>div { line-height: 1.6; }
.li-ai-label { color: #588847; font-size: 9px; font-weight: 650; }
.li-editor-badge { display: flex; justify-content: space-between; align-items: center; gap: 10px; }
.li-badge-sample { padding: 3px 7px; border-radius: 4px; background: #eaf3da; color: #56743c; font-size: 10px; font-weight: 700; }
.li-sortable-link { display: flex; align-items: center; gap: 8px; padding: 12px 0; border-bottom: 1px solid #e8ece6; }
.li-sortable-link:last-child { border-bottom: 0; padding-bottom: 5px; }
.li-grip { color: #b0b9b0; font-size: 11px; }
.li-sortable-icon { width: 31px; height: 31px; display: grid; place-items: center; border-radius: 7px; color: #4a6550; background: #eef3eb; font-size: 13px; flex: none; }
.li-toggle { width: 27px; height: 15px; border-radius: 99px; background: #86b77e; padding: 2px; display: flex; justify-content: flex-end; flex: none; }
.li-toggle>span { display: block; width: 11px; height: 11px; border-radius: 50%; background: #fff; }
.li-feature-wide { grid-column: 1 / -1; min-height: 255px; flex-direction: row; align-items: center; background: #eff2e9; }
.li-feature-wide .li-feature-copy { flex: 1; }
.li-feature-wide .li-feature-visual { flex: 1; padding: 28px 32px 28px 0; }
.li-music-ui { position: relative; width: 100%; max-width: 390px; min-height: 115px; padding: 15px; display: flex; align-items: center; gap: 13px; border-radius: 14px; border: 1px solid #3c5543; background: #233f30; color: #fff; box-shadow: 0 9px 24px -16px rgba(25,49,28,.35); }
.li-record-art { display: grid; place-items: center; position: relative; background: #a7c86d; overflow: hidden; color: #23603a; border-radius: 8px; width: 76px; height: 76px; flex: none; }
.li-record-art>i { position: relative; color: #cfeda0; font-size: 12px; }
.li-record-disc { position: absolute; display: grid; place-items: center; width: 63px; height: 63px; border: 1px solid #698b4d; border-radius: 50%; background: repeating-radial-gradient(circle,#325138 0,#325138 3px,#3d6548 4px,#325138 5px); }
.li-record-disc>span { width: 18px; height: 18px; border-radius: 50%; background: #a7c86d; border: 3px solid #64834c; }
.li-music-copy { flex: 1; display: grid; gap: 3px; line-height: 1.4; min-width: 0; }
.li-spotify-label { font-size: 9px; font-weight: 800; color: #a9d879; letter-spacing: .04em; }
.li-music-copy strong { font-size: 13px; letter-spacing: -.02em; }
.li-music-copy small { font-size: 10px; color: #b9cabb; }
.li-music-progress { height: 3px; border-radius: 99px; background: #536e5d; margin-top: 7px; overflow: hidden; }
.li-music-progress span { width: 40%; height: 100%; display: block; background: #d7f778; }
.li-music-play { display: grid; place-items: center; width: 35px; height: 35px; color: #193023; background: #d7f778; border-radius: 50%; font-size: 12px; flex: none; }

.li-insights { padding: 94px 0; }
.li-insights-grid { display: grid; grid-template-columns: minmax(0,.88fr) minmax(0,1.12fr); gap: 65px; align-items: center; }

.li-insights-copy>p { margin-top: 19px; max-width: 460px; }
.li-insight-list { display: grid; gap: 13px; list-style: none; padding: 0; margin: 25px 0 0; font-size: 14px; font-weight: 700; }
.li-insight-list li { display: flex; align-items: center; gap: 10px; }
.li-insight-list i { color: #54815a; width: 16px; text-align: center; }
.li-analytics-stage { border-radius: var(--li-radius); border: 1px solid #dbe6d6; background: #e6eddf; padding: 27px; }
.li-analytics-ui { margin: auto; min-width: 0; max-width: 480px; padding: 18px; }
.li-time-range { display: flex; align-items: center; gap: 7px; font-size: 10px; color: #768577; font-weight: 650; }
.li-time-range i { font-size: 8px; }
.li-metrics { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 7px; margin: 13px 0 20px; }
.li-metrics>div { display: flex; flex-direction: column; gap: 3px; border: 1px solid #e4e9e0; background: #f9fbf7; border-radius: 7px; padding: 9px 10px; }
.li-metrics small { font-size: 10px; color: #788379; font-weight: 650; line-height: 1.3; }
.li-metrics strong { font-size: clamp(17px,2vw,26px); letter-spacing: -.07em; line-height: 1.35; font-weight: 800; }
.li-metrics strong span { font-size: 11px; letter-spacing: -.03em; font-weight: 650; color: #748074; }
.li-chart-heading { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 11px; }
.li-chart-heading strong { font-size: 12px; }
.li-chart-heading span { font-size: 9px; color: #829183; }
.li-chart { height: 112px; display: grid; grid-template-columns: repeat(7,minmax(0,1fr)); align-items: end; gap: 8px; border-bottom: 1px solid #dce4d9; background: repeating-linear-gradient(to top,transparent 0,transparent calc(25% - 1px),#edf1eb calc(25% - 1px),#edf1eb 25%); padding-inline: 4px; }
.li-chart>span { border-radius: 3px 3px 0 0; background: #c3d7b8; }
.li-chart>span.li-bar-active { background: #4c7953; }
.li-chart-axis { display: flex; justify-content: space-between; color: #859184; font-size: 9px; padding-top: 7px; }
.li-chart-footer { display: flex; gap: 10px; justify-content: space-between; padding-top: 16px; font-size: 10px; color: #6d7e70; }
.li-chart-footer i { margin-right: 4px; color: #69936c; }

.li-share { padding: 0 0 95px; }
.li-share-band { display: flex; align-items: center; justify-content: space-between; gap: 40px; border: 1px solid var(--li-border); background: #fff; border-radius: var(--li-radius); padding: 42px; }
.li-share-copy { flex: 1; max-width: 440px; }
.li-share-copy h2 { font-size: clamp(27px,3vw,38px); line-height: 1.2; letter-spacing: -.055em; font-weight: 800; }
.li-share-copy>p { margin-top: 12px; color: var(--li-muted); line-height: 1.7; font-size: 15px; }
.li-share-ui { width: 100%; max-width: 335px; border-radius: 12px; background: #f4f7f1; padding: 15px; border: 1px solid #e0e7da; }
.li-share-url { display: flex; gap: 9px; align-items: center; font-size: 12px; background: white; border: 1px solid #e2e7df; border-radius: 7px; padding: 9px 10px; }
.li-share-url>i { color: #68876a; }
.li-share-url>strong { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.li-share-url>span { color: #648269; }
.li-share-options { display: grid; grid-template-columns: repeat(3,1fr); margin-top: 13px; gap: 10px; }
.li-share-options>div { display: grid; gap: 4px; text-align: center; justify-items: center; font-size: 10px; color: #64756a; }
.li-share-options>div>span { display: grid; place-items: center; border-radius: 8px; width: 34px; height: 34px; background: #e1eade; color: #42654a; font-size: 13px; }

.li-faq { background: #fff; border-block: 1px solid var(--li-border); padding: 84px 0; }
.li-faq-grid { display: grid; grid-template-columns: minmax(0,.8fr) minmax(0,1.2fr); align-items: start; gap: 75px; }
.li-faq-heading p { margin-top: 17px; }
.li-faq-list { border-top: 1px solid var(--li-border); min-width: 0; }
.li-faq-list details { border-bottom: 1px solid var(--li-border); }
.li-faq-list summary { list-style: none; display: flex; align-items: center; justify-content: space-between; gap: 18px; padding: 20px 0; cursor: pointer; font-size: 15px; font-weight: 800; }
.li-faq-list summary::-webkit-details-marker { display: none; }
.li-faq-list summary i { color: #66856d; font-size: 11px; transition: transform .18s; }
.li-faq-list details[open] summary i { transform: rotate(45deg); }
.li-faq-list details p { color: var(--li-muted); font-size: 14px; padding: 0 22px 20px 0; line-height: 1.75; }

.li-cta { padding: 76px 0 0; }
.li-cta-panel { background: var(--li-dark); color: #fff; text-align: center; padding: 65px 20px; display: flex; flex-direction: column; align-items: center; border-radius: var(--li-radius); }
.li-cta-panel h2 { max-width: 750px; font-size: clamp(36px,5.2vw,62px); line-height: 1.08; letter-spacing: -.07em; font-weight: 800; }
.li-cta-panel>p { margin-top: 17px; color: #c2d3c7; font-size: 16px; }
.li-cta-panel .li-claim-block { margin-top: 26px; max-width: 510px; }
.li-claim-dark .li-claim-field { border-color: #b6c7b9; }
.li-claim-dark .li-claim-status { justify-content: center; color: #b8cdbd; }
.li-claim-dark .li-claim-status i { color: #d7f778; }
.li-claim-dark .li-status-error { color: #ffd0c6 !important; }
.li-footer { padding: 35px 0; display: flex; align-items: center; justify-content: space-between; gap: 18px; color: #748075; font-size: 12px; }
.li-footer .li-brand { color: var(--li-ink); font-size: 21px; }
.li-footer .li-brand-mark { width: 28px; height: 28px; font-size: 12px; border-radius: 7px; }
.li-footer a:not(.li-brand) { color: #405d48; font-weight: 700; }
.li-footer a:not(.li-brand):hover { text-decoration: underline; }
.li-footer small { font-size: 12px; }

@media (max-width: 1050px) {
  .li-shell { width: calc(100% - 56px); }
  .li-hero-grid { gap: 35px; }
  .li-hero h1 { font-size: clamp(48px,6vw,65px); }
  .li-stage-bottom>span:last-child { display: none; }
  .li-insights-grid { gap: 40px; }
}
@media (max-width: 780px) {
  .li-shell { width: calc(100% - 36px); }
  .li-nav { min-height: 66px; }
  .li-nav-links { display: none; }
  .li-hero { padding: 51px 0 58px; }
  .li-hero-grid, .li-insights-grid, .li-faq-grid { grid-template-columns: 1fr; gap: 33px; }
  .li-hero-copy { padding-top: 0; }
  .li-hero h1 { max-width: 590px; font-size: clamp(48px,9vw,67px); }
  .li-hero-description { margin-top: 19px !important; }
  .li-hero-more { margin-top: 21px; }
  .li-preview-stage { max-width: 550px; margin: auto; width: 100%; }
  .li-stage-bottom>span:last-child { display: block; }
  .li-section-heading { display: grid; gap: 15px; margin-bottom: 27px; }
  .li-section-heading p { max-width: none; }
  .li-features, .li-insights, .li-faq { padding: 61px 0; }
  .li-feature-grid { gap: 13px; }
  .li-feature-card { min-height: 380px; }
  .li-feature-copy { padding: 22px 19px 18px; }
  .li-feature-copy h3 { font-size: 22px; }
  .li-feature-copy p { font-size: 13px; }
  .li-feature-visual { padding: 0 15px 20px; }
  .li-feature-wide { min-height: 220px; }
  .li-feature-wide .li-feature-visual { padding: 20px; }
  .li-insights-copy>p { margin-top: 13px; }
  .li-insight-list { margin-top: 17px; }
  .li-analytics-stage { max-width: 570px; width: 100%; }
  .li-share { padding-bottom: 61px; }
  .li-share-band { padding: 27px; gap: 24px; }
  .li-faq-grid { gap: 20px; }
  .li-faq-heading p { margin-top: 12px; }
  .li-cta { padding-top: 49px; }
  .li-cta-panel { padding: 50px 20px; }
}
@media (max-width: 560px) {
  .li-shell { width: calc(100% - 32px); }
  .li-nav { gap: 12px; }
  .li-brand { font-size: 23px; gap: 8px; }
  .li-brand-mark { width: 31px; height: 31px; }
  .li-button-nav { min-height: 39px; padding: 0 14px; font-size: 12px; }
  .li-hero { padding-top: 42px; }
  .li-hero h1 { font-size: clamp(46px,11vw,60px); }
  .li-hero-description { font-size: 16px; }
  .li-claim-block { margin-top: 24px; }
  .li-claim { flex-direction: column; gap: 9px; }
  .li-claim .li-button { min-height: 52px; }
  .li-claim-field { min-height: 53px; }
  .li-claim input { font-size: 16px; }
  .li-claim-status { justify-content: flex-start; }
  .li-preview-stage { padding: 18px 16px 17px; gap: 17px; border-radius: 18px; }
  .li-stage-top,.li-stage-bottom { font-size: 10px; }
  .li-stage-bottom>span:last-child { display: none; }
  .li-browser { max-width: 320px; }
  .li-feature-grid { grid-template-columns: 1fr; }
  .li-feature-card { min-height: 0; }
  .li-feature-copy { padding: 22px 20px 19px; }
  .li-feature-visual { padding: 0 20px 22px; }
  .li-feature-wide { grid-column: auto; flex-direction: column; align-items: stretch; }
  .li-feature-wide .li-feature-visual { padding: 0 16px 22px; }
  .li-record-art { width: 60px; height: 60px; }
  .li-record-disc { width: 52px; height: 52px; }
  .li-music-ui { padding: 11px; gap: 9px; min-height: 96px; }
  .li-music-play { width: 30px; height: 30px; }
  .li-analytics-stage { padding: 14px; border-radius: 16px; }
  .li-analytics-ui { padding: 12px; }
  .li-metrics { gap: 5px; }
  .li-metrics>div { padding: 8px 6px; }
  .li-metrics small { font-size: 9px; }
  .li-chart { gap: 5px; }
  .li-share-band { display: grid; padding: 24px 20px; gap: 24px; }
  .li-share-ui { max-width: none; min-width: 0; }
  .li-cta-panel { padding: 42px 17px; border-radius: 17px; }
  .li-cta-panel>p { font-size: 14px; }
  .li-footer { flex-wrap: wrap; justify-content: flex-start; gap: 13px 20px; padding: 25px 0; }
  .li-footer small { margin-left: auto; }
}
@media (max-width: 360px) {
  .li-shell { width: calc(100% - 24px); }
  .li-hero h1 { font-size: 42px; }
  .li-preview-stage { padding-inline: 10px; }
  .li-profile { padding-inline: 12px; }
  .li-profile-cover { margin-inline: -12px; }
  .li-feature-visual { padding-inline: 12px; }
  .li-music-ui { gap: 7px; }
  .li-music-copy strong { font-size: 12px; }
  .li-footer small { margin-left: 0; }
}
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  .li-site *, .li-site *::before, .li-site *::after { transition: none !important; animation: none !important; }
}
`;

export default function Home() {
  const [me, setMe] = useState(null);

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("mws_v6") || "null");
      if (
        stored &&
        typeof stored.username === "string" &&
        /^[a-z0-9_-]{3,24}$/i.test(stored.username)
      ) {
        setMe(stored);
      }
    } catch {
      // The landing page remains usable when local storage is unavailable.
    }
  }, []);

  const pageHref = me?.username ? "/" + encodeURIComponent(me.username) : "/create";

  return (
    <>
      <Head>
        <title>Linkitin | Everything you are, on one page</title>
        <meta name="description" content={DESC} />
        <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover" />
        <meta name="theme-color" content="#f8f9f6" />
        <link rel="canonical" href="https://linkitin.site" />
        <link rel="icon" href="/icon.png" />
        <link rel="manifest" href="/manifest.json" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Linkitin" />
        <meta property="og:description" content={DESC} />
        <meta property="og:url" content="https://linkitin.site" />
        <meta property="og:image" content="https://linkitin.site/og-image.png" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Linkitin" />
        <meta name="twitter:description" content={DESC} />
        <meta name="twitter:image" content="https://linkitin.site/og-image.png" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap" />
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" />
        <style>{CSS}</style>
      </Head>

      <div className="li-site">
        <a className="li-skip" href="#main-content">Skip to content</a>
        <header className="li-header">
          <nav className="li-shell li-nav" aria-label="Main navigation">
            <Brand />
            <div className="li-nav-links">
              <a href="#features">Features</a>
              <a href="#analytics">Analytics</a>
              <a href="#faq">FAQ</a>
            </div>
            <a className="li-button li-button-nav" href={pageHref}>
              {me?.username ? "My page" : "Get started"} <Icon name="fas fa-arrow-right" />
            </a>
          </nav>
        </header>

        <main id="main-content">
          <section className="li-hero">
            <div className="li-shell li-hero-grid">
              <div className="li-hero-copy">
                <h1>One link.<br /> <em>All of you.</em></h1>
                <p className="li-hero-description">
                  Your links, your personality and your favourite song, together on a page that feels like you.
                </p>
                <Claim id="hero-username" />
                <a className="li-hero-more" href="#features">
                  Explore Linkitin <Icon name="fas fa-arrow-down" />
                </a>
              </div>
              <ProfilePreview />
            </div>
          </section>

          <section className="li-features" id="features">
            <div className="li-shell">
              <div className="li-section-heading">
                <h2>More than a list<br /> of links.</h2>
                <p>Give people a little more of who you are, not just where to find you.</p>
              </div>
              <div className="li-feature-grid">
                <article className="li-feature-card">
                  <div className="li-feature-copy">
                    <span><Icon name="fas fa-user" /></span>
                    <h3>A page that feels like you.</h3>
                    <p>Add your photo, name and badge. Turn one line into a bio with AI assistance.</p>
                  </div>
                  <div className="li-feature-visual"><EditorPreview /></div>
                </article>

                <article className="li-feature-card li-feature-link-card">
                  <div className="li-feature-copy">
                    <span><Icon name="fas fa-link" /></span>
                    <h3>Everything worth sharing.</h3>
                    <p>Socials, portfolios, projects and videos. Keep them together at one address.</p>
                  </div>
                  <div className="li-feature-visual"><LinksPreview /></div>
                </article>

                <article className="li-feature-card li-feature-wide">
                  <div className="li-feature-copy">
                    <span><Icon name="fab fa-spotify" /></span>
                    <h3>Set the mood with music.</h3>
                    <p>Add a favourite song from Spotify and let visitors play it directly from your page.</p>
                  </div>
                  <div className="li-feature-visual"><MusicPreview /></div>
                </article>
              </div>
            </div>
          </section>

          <section className="li-insights" id="analytics">
            <div className="li-shell li-insights-grid">
              <div className="li-insights-copy">
                <h2>Know what people connect with.</h2>
                <p>See how visitors interact with your page, so you know which links and content matter most.</p>
                <ul className="li-insight-list">
                  <li><Icon name="fas fa-eye" /> Profile views and link clicks</li>
                  <li><Icon name="fas fa-music" /> Song plays and shares</li>
                  <li><Icon name="fas fa-chart-line" /> Your Itin score</li>
                  <li><Icon name="fas fa-lock" /> Analytics visible only to you</li>
                </ul>
              </div>
              <div className="li-analytics-stage"><AnalyticsPreview /></div>
            </div>
          </section>

          <section className="li-share">
            <div className="li-shell">
              <div className="li-share-band">
                <div className="li-share-copy">
                  <h2>Go wherever your link takes you.</h2>
                  <p>Copy your link, share it in any app or let someone scan your QR code.</p>
                </div>
                <SharePreview />
              </div>
            </div>
          </section>

          <section className="li-faq" id="faq">
            <div className="li-shell li-faq-grid">
              <div className="li-faq-heading">
                <h2>Good to know.</h2>
                <p>Quick answers before you create your page.</p>
              </div>
              <div className="li-faq-list">
                {FAQS.map(([question, answer]) => (
                  <details key={question}>
                    <summary>{question}<Icon name="fas fa-plus" /></summary>
                    <p>{answer}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>

          <section className="li-cta">
            <div className="li-shell">
              <div className="li-cta-panel">
                <h2>Make your corner of the internet yours.</h2>
                <Claim id="footer-username" dark />
              </div>
            </div>
          </section>
        </main>

        <footer className="li-shell li-footer">
          <Brand />
          <small>© {new Date().getFullYear()} Linkitin</small>
          <span>Built by <a href="https://samarthags.in" target="_blank" rel="noopener noreferrer">Samartha GS</a></span>
        </footer>
      </div>
    </>
  );
}
