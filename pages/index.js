import Head from "next/head";
import { useEffect, useRef, useState } from "react";

const SITE_URL   = "https://linkitin.site";
const OG_IMAGE   = `${SITE_URL}/og-image.png`;
const AUTHOR_URL = "https://samarthags.in";

/* ---------- content ---------- */

const DEMO = [
  { role: "Designer", bio: "I design calm, useful interfaces and brand systems for small teams." },
  { role: "Coder",    bio: "I build fast web apps and ship small tools people actually use." },
  { role: "Trader",   bio: "I trade the Nifty and write down every lesson from the day." },
  { role: "Editor",   bio: "I cut short films and reels that hold attention to the last frame." },
  { role: "Singer",   bio: "I sing covers on weekends and write original songs on weeknights." },
  { role: "Artist",   bio: "I paint in watercolour and sell prints from my small studio." },
];

const features = [
  { icon: "fas fa-link",                title: "Link in bio",        desc: "One clean URL with your photo, socials, links and story in a single page." },
  { icon: "fas fa-id-badge",            title: "Identity badge",     desc: "Coder, designer, trader, editor, singer, artist. Show what you do at a glance." },
  { icon: "fab fa-spotify",             title: "Spotify song",       desc: "Pin the song you are playing on repeat, right on your profile." },
  { icon: "fas fa-wand-magic-sparkles", title: "AI bio writer",      desc: "Write one sentence about yourself and get a full bio in your own voice." },
  { icon: "fas fa-share-nodes",         title: "Share anywhere",     desc: "WhatsApp, Instagram, Telegram or X. The same link works in all of them." },
  { icon: "fas fa-chart-line",          title: "Simple analytics",   desc: "See how many people visit and which of your links they tap." },
];

const steps = [
  { t: "Pick a username",   d: "No sign-up needed. Choose a name and your page is ready to edit." },
  { t: "Build your page",   d: "Add your photo, badge, links and Spotify song. Let AI write your bio." },
  { t: "Share your link",   d: "Go live at linkitin.site/yourname and paste it into every bio." },
];

const faqs = [
  { q: "Is Linkitin free?",               a: "Yes, completely free. No plans, no credit card, no catch." },
  { q: "Do I need to sign up?",           a: "No. Pick a username and start. Your profile is saved on this device and browser, so you can edit it anytime." },
  { q: "Does it work on mobile?",         a: "Yes. Linkitin is designed for phones first, so you can build and share from your phone." },
  { q: "What is a link in bio?",          a: "It is one URL you put in your Instagram or X bio that opens a page with all your important links." },
  { q: "Can I change my username later?", a: "Yes. You can update your username and profile details anytime from your dashboard." },
  { q: "Who built Linkitin?",             a: "Linkitin is an independent project built by Samartha GS, a student and full-stack web developer." },
];

/* ---------- hooks ---------- */

function useReveal(threshold = 0.2) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") { setShown(true); return; }
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect(); } },
      { threshold, rootMargin: "0px 0px -8% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, shown];
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const fn = (e) => setReduced(e.matches);
    mq.addEventListener ? mq.addEventListener("change", fn) : mq.addListener(fn);
    return () => (mq.removeEventListener ? mq.removeEventListener("change", fn) : mq.removeListener(fn));
  }, []);
  return reduced;
}

/* ---------- hero demo phone ---------- */

function PhoneDemo({ reduced }) {
  const [idx, setIdx]   = useState(0);
  const [typed, setTyped] = useState("");
  const phoneRef = useRef(null);
  const item = DEMO[idx];

  // type the bio, then move to the next profile
  useEffect(() => {
    if (reduced) { setTyped(item.bio); return; }
    setTyped("");
    let i = 0, hold;
    const type = setInterval(() => {
      i += 1;
      setTyped(item.bio.slice(0, i));
      if (i >= item.bio.length) {
        clearInterval(type);
        hold = setTimeout(() => setIdx((n) => (n + 1) % DEMO.length), 2600);
      }
    }, 34);
    return () => { clearInterval(type); clearTimeout(hold); };
  }, [idx, reduced, item.bio]);

  // gentle pointer tilt on devices with a real pointer
  useEffect(() => {
    const el = phoneRef.current;
    if (!el || reduced || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const move = (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width / 2)) / window.innerWidth;
      const y = (e.clientY - (r.top + r.height / 2)) / window.innerHeight;
      el.style.setProperty("--ry", `${x * 14}deg`);
      el.style.setProperty("--rx", `${y * -10}deg`);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [reduced]);

  return (
    <div className="stage" aria-hidden="true">
      <div className="chip chip-a"><i className="fas fa-wand-magic-sparkles" /> Bio written by AI</div>
      <div className="chip chip-b"><i className="fab fa-spotify" /> Song pinned</div>

      <div className="phone" ref={phoneRef}>
        <div className="screen">
          <div className="notch" />
          <div className="p-head">
            <div className="p-avatar">A</div>
            <div className="p-name">Aarav Rao</div>
            <span className="p-badge" key={item.role}>{item.role}</span>
          </div>

          <p className="p-bio">
            {typed}
            <span className="caret" />
          </p>

          <div className="p-links">
            <div className="p-link"><i className="fas fa-globe" /> Portfolio</div>
            <div className="p-link"><i className="fab fa-instagram" /> Instagram</div>
            <div className="p-link"><i className="fab fa-youtube" /> YouTube</div>
          </div>

          <div className="p-song">
            <div className="p-disc"><i className="fab fa-spotify" /></div>
            <div className="p-song-t">
              <b>On repeat</b>
              <span>Pinned from Spotify</span>
            </div>
            <div className="eq"><i /><i /><i /><i /></div>
          </div>

          <div className="p-url">linkitin.site/aarav</div>
        </div>
      </div>
    </div>
  );
}

/* ---------- FAQ ---------- */

function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <div className="faq-list">
      {faqs.map((f, i) => {
        const isOpen = open === i;
        return (
          <div key={i} className={`faq-item ${isOpen ? "open" : ""}`}>
            <h3>
              <button
                type="button"
                className="faq-q"
                aria-expanded={isOpen}
                aria-controls={`faq-a-${i}`}
                id={`faq-q-${i}`}
                onClick={() => setOpen(isOpen ? -1 : i)}
              >
                <span>{f.q}</span>
                <span className="faq-ico" aria-hidden="true" />
              </button>
            </h3>
            <div className="faq-a" id={`faq-a-${i}`} role="region" aria-labelledby={`faq-q-${i}`}>
              <div><p>{f.a}</p></div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- page ---------- */

export default function Landing() {
  const reduced = usePrefersReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [username, setUsername] = useState("");

  const [featRef, featShown]   = useReveal(0.12);
  const [stepsRef, stepsShown] = useReveal(0.25);
  const [faqRef, faqShown]     = useReveal(0.12);
  const [ctaRef, ctaShown]     = useReveal(0.25);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  const claim = (e) => {
    e.preventDefault();
    const clean = username.trim().toLowerCase().replace(/[^a-z0-9._-]/g, "");
    window.location.href = clean ? `/create?username=${encodeURIComponent(clean)}` : "/create";
  };

  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Samartha GS",
    url: AUTHOR_URL,
    image: "https://samarthags.in/me.png",
    jobTitle: "Full Stack Web Developer",
    description: "Student and full-stack web developer building independent web projects including Linkitin.",
    sameAs: ["https://www.linkedin.com/in/samarthags", "https://github.com/samarthags", AUTHOR_URL],
    knowsAbout: ["Web Development", "Full Stack Development", "Next.js", "React", "SEO"],
    worksFor: { "@type": "Organization", name: "Linkitin", url: SITE_URL },
  };

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: "Linkitin",
      url: SITE_URL,
      description: "Create your personal link-in-bio page. Add your photo, badge, socials, Spotify song and an AI-written bio at one URL.",
      applicationCategory: "SocialNetworkingApplication",
      operatingSystem: "Web",
      inLanguage: "en",
      isAccessibleForFree: true,
      featureList: features.map((f) => f.title),
      screenshot: OG_IMAGE,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      author: { "@type": "Person", name: "Samartha GS", url: AUTHOR_URL },
      publisher: {
        "@type": "Organization",
        name: "Linkitin",
        url: SITE_URL,
        logo: { "@type": "ImageObject", url: `${SITE_URL}/icon.png` },
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "Linkitin",
      url: SITE_URL,
      description: "A free link in bio builder with AI bio writing, Spotify pinning and profile badges.",
      inLanguage: "en",
    },
    person,
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: "How to create a Linkitin profile",
      description: "Set up your free Linkitin link in bio page in three steps.",
      step: steps.map((s) => ({ "@type": "HowToStep", name: s.t, text: s.d })),
    },
  ];

  return (
    <>
      <Head>
        <title>Linkitin | Free Link in Bio Page Builder</title>
        <meta name="description" content="Create your free link in bio page. Add your photo, badge, social links, Spotify song and an AI-written bio, all at one URL." />
        <meta name="keywords" content="link in bio, free link in bio, linktree alternative, bio link page, personal profile page, linkitin, instagram bio link, AI bio generator, spotify profile link, Samartha GS" />
        <meta name="author" content="Samartha GS" />
        <link rel="author" href={AUTHOR_URL} />
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content="#eef0f4" />
        <link rel="canonical" href={SITE_URL} />

        <link rel="icon" type="image/png" sizes="32x32" href="/icon.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/icon.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/icon.png" />
        <link rel="shortcut icon" href="/icon.png" />

        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Linkitin" />
        <meta property="og:title" content="Linkitin | Free Link in Bio Page Builder" />
        <meta property="og:description" content="One URL for your socials, links, Spotify song and AI-written bio. Free." />
        <meta property="og:url" content={SITE_URL} />
        <meta property="og:image" content={OG_IMAGE} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content="Linkitin: create your free link in bio page" />
        <meta property="og:locale" content="en_US" />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@linkitin" />
        <meta name="twitter:title" content="Linkitin | Your free link in bio" />
        <meta name="twitter:description" content="One URL for your socials, links, Spotify and AI bio. Free." />
        <meta name="twitter:image" content={OG_IMAGE} />

        {jsonLd.map((schema, i) => (
          <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
        ))}

        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,600;12..96,700;12..96,800&family=Instrument+Sans:wght@400;500;600&display=swap" rel="stylesheet" />
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" />

        <style>{`
          :root {
            --mist: #eef0f4;
            --paper: #ffffff;
            --ink: #101828;
            --ink-2: #475467;
            --ink-3: #7a8497;
            --line: #d9dde5;
            --blue: #2f45c4;
            --blue-soft: #e3e8fb;
            --dark: #0c1322;
            --ease: cubic-bezier(.22,.8,.24,1);
            --gutter: clamp(20px, 5vw, 56px);
            --display: 'Bricolage Grotesque', 'Instrument Sans', system-ui, sans-serif;
            --body: 'Instrument Sans', system-ui, -apple-system, 'Segoe UI', sans-serif;
          }
          *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
          html { -webkit-text-size-adjust: 100%; scroll-behavior: smooth; scroll-padding-top: 84px; }
          body {
            font-family: var(--body);
            background: var(--mist);
            color: var(--ink);
            line-height: 1.6;
            -webkit-font-smoothing: antialiased;
            overflow-x: hidden;
          }
          * { -webkit-tap-highlight-color: transparent; }
          a { color: inherit; text-decoration: none; }
          button, input { font: inherit; color: inherit; }
          button { cursor: pointer; background: none; border: 0; }
          :focus-visible { outline: 2px solid var(--blue); outline-offset: 3px; border-radius: 6px; }
          .skip {
            position: absolute; left: 12px; top: -60px; z-index: 200;
            background: var(--ink); color: #fff; padding: 10px 14px; border-radius: 8px;
          }
          .skip:focus { top: 12px; }

          .container { width: 100%; max-width: 1160px; margin: 0 auto; padding-inline: var(--gutter); }

          /* ---------- nav ---------- */
          .nav {
            position: sticky; top: 0; z-index: 100;
            padding-top: env(safe-area-inset-top, 0px);
            background: rgba(238,240,244,.82);
            -webkit-backdrop-filter: saturate(1.4) blur(14px);
            backdrop-filter: saturate(1.4) blur(14px);
            border-bottom: 1px solid transparent;
            transition: border-color .3s var(--ease), background .3s var(--ease);
          }
          .nav.scrolled { border-bottom-color: var(--line); background: rgba(238,240,244,.94); }
          .nav-in { display: flex; align-items: center; justify-content: space-between; height: 64px; gap: 16px; }
          .logo { font-family: var(--display); font-weight: 800; font-size: 20px; letter-spacing: -.03em; display: inline-flex; align-items: center; gap: 9px; }
          .logo-mark {
            width: 26px; height: 26px; border-radius: 8px; background: var(--ink);
            display: grid; place-items: center; color: #fff; font-size: 12px;
          }
          .nav-links { display: none; gap: 30px; font-size: 14.5px; font-weight: 500; color: var(--ink-2); }
          .nav-links a { position: relative; padding: 6px 0; transition: color .2s; }
          .nav-links a::after {
            content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 1.5px;
            background: var(--ink); transform: scaleX(0); transform-origin: left; transition: transform .3s var(--ease);
          }
          .nav-links a:hover { color: var(--ink); }
          .nav-links a:hover::after { transform: scaleX(1); }

          .btn {
            display: inline-flex; align-items: center; justify-content: center; gap: 10px;
            min-height: 48px; padding: 0 24px; border-radius: 999px;
            font-weight: 600; font-size: 15px; letter-spacing: -.005em;
            background: var(--ink); color: #fff;
            transition: transform .25s var(--ease), background .25s, box-shadow .25s;
          }
          .btn:hover { background: #1c2740; transform: translateY(-2px); box-shadow: 0 10px 24px -10px rgba(16,24,40,.45); }
          .btn:active { transform: translateY(0); }
          .btn .arr { display: inline-block; transition: transform .3s var(--ease); }
          .btn:hover .arr { transform: translateX(4px); }
          .btn-sm { min-height: 40px; padding: 0 18px; font-size: 14px; }
          .btn-light { background: #fff; color: var(--ink); }
          .btn-light:hover { background: #f2f4f8; box-shadow: 0 10px 24px -10px rgba(0,0,0,.5); }

          /* ---------- hero ---------- */
          .hero { padding: clamp(36px, 7vw, 88px) 0 clamp(56px, 9vw, 112px); }
          .hero-grid { display: grid; grid-template-columns: 1fr; gap: clamp(40px, 8vw, 72px); align-items: center; }
          .hero-copy { max-width: 600px; }
          .hero h1 {
            font-family: var(--display);
            font-weight: 700;
            font-size: clamp(40px, 9.4vw, 78px);
            line-height: 1.02;
            letter-spacing: -.035em;
            text-wrap: balance;
          }
          .hero-sub {
            margin-top: 22px; max-width: 460px;
            font-size: clamp(16px, 4.2vw, 18.5px); color: var(--ink-2); line-height: 1.65;
          }
          .hero-cta { margin-top: 32px; display: flex; flex-wrap: wrap; align-items: center; gap: 14px 22px; }
          .hero-note { font-size: 14px; color: var(--ink-3); }
          .facts { margin-top: 44px; display: flex; flex-wrap: wrap; gap: 10px 26px; font-size: 14px; color: var(--ink-2); font-weight: 500; }
          .facts span { display: inline-flex; align-items: center; gap: 8px; }
          .facts i { color: var(--blue); font-size: 12px; }

          /* load sequence: one orchestrated moment */
          .rise { opacity: 0; transform: translateY(18px); animation: rise .9s var(--ease) forwards; animation-delay: calc(var(--d, 0) * 1ms); }
          @keyframes rise { to { opacity: 1; transform: none; } }

          /* ---------- phone demo ---------- */
          .stage {
            position: relative; display: grid; place-items: center;
            padding: 8px 0; perspective: 1200px;
          }
          .stage::before {
            content: ""; position: absolute; inset: 6% 4%;
            background: var(--blue-soft); border-radius: 36px; transform: rotate(-3deg);
          }
          .phone {
            --rx: 0deg; --ry: 0deg;
            position: relative; width: min(300px, 78vw);
            aspect-ratio: 300 / 600;
            border-radius: 46px; padding: 9px;
            background: #0b1220;
            box-shadow: 0 40px 70px -30px rgba(16,24,40,.55), 0 0 0 1px rgba(255,255,255,.06) inset;
            transform: rotateX(var(--rx)) rotateY(var(--ry));
            transition: transform .25s ease-out;
            animation: phoneIn 1.1s .25s var(--ease) both;
          }
          @keyframes phoneIn { from { opacity: 0; transform: translateY(40px) rotate(2deg); } to { opacity: 1; transform: rotateX(var(--rx)) rotateY(var(--ry)); } }
          .screen {
            position: relative; height: 100%; border-radius: 38px; overflow: hidden;
            background: #f8f9fb; padding: 46px 20px 18px;
            display: flex; flex-direction: column; text-align: center;
          }
          .notch { position: absolute; top: 10px; left: 50%; width: 78px; height: 22px; border-radius: 99px; background: #0b1220; transform: translateX(-50%); }
          .p-head { display: flex; flex-direction: column; align-items: center; gap: 8px; }
          .p-avatar {
            width: 66px; height: 66px; border-radius: 50%; background: var(--ink); color: #fff;
            display: grid; place-items: center; font: 700 26px var(--display);
          }
          .p-name { font: 700 19px var(--display); letter-spacing: -.02em; }
          .p-badge {
            font-size: 11.5px; font-weight: 600; padding: 4px 12px; border-radius: 99px;
            background: var(--blue-soft); color: var(--blue);
            animation: badgeIn .5s var(--ease) both;
          }
          @keyframes badgeIn { from { opacity: 0; transform: translateY(6px) scale(.92); } to { opacity: 1; transform: none; } }
          .p-bio { margin-top: 14px; min-height: 76px; font-size: 13px; line-height: 1.55; color: var(--ink-2); }
          .caret { display: inline-block; width: 1.5px; height: 1em; margin-left: 2px; background: var(--blue); vertical-align: -2px; animation: caret 1s steps(1) infinite; }
          @keyframes caret { 50% { opacity: 0; } }
          .p-links { display: grid; gap: 8px; margin-top: 6px; }
          .p-link {
            display: flex; align-items: center; justify-content: center; gap: 8px;
            padding: 11px; border-radius: 13px; background: #fff; border: 1px solid var(--line);
            font-size: 13px; font-weight: 600;
          }
          .p-link i { font-size: 13px; color: var(--ink-2); }
          .p-song {
            margin-top: 12px; display: flex; align-items: center; gap: 10px; text-align: left;
            padding: 10px 12px; border-radius: 14px; background: var(--ink); color: #fff;
          }
          .p-disc { width: 32px; height: 32px; border-radius: 50%; background: rgba(255,255,255,.12); display: grid; place-items: center; font-size: 16px; flex-shrink: 0; }
          .p-song-t { flex: 1; min-width: 0; display: flex; flex-direction: column; line-height: 1.25; }
          .p-song-t b { font-size: 12.5px; font-weight: 600; }
          .p-song-t span { font-size: 10.5px; color: rgba(255,255,255,.6); }
          .eq { display: flex; align-items: flex-end; gap: 2.5px; height: 16px; }
          .eq i { width: 3px; border-radius: 2px; background: #fff; height: 100%; transform-origin: bottom; animation: eq 1s ease-in-out infinite; }
          .eq i:nth-child(2) { animation-delay: -.3s; } .eq i:nth-child(3) { animation-delay: -.6s; } .eq i:nth-child(4) { animation-delay: -.15s; }
          @keyframes eq { 0%,100% { transform: scaleY(.25); } 50% { transform: scaleY(1); } }
          .p-url { margin-top: auto; padding-top: 10px; font-size: 11px; color: var(--ink-3); font-weight: 500; }

          .chip {
            position: absolute; z-index: 2; display: none; align-items: center; gap: 8px;
            padding: 9px 14px; border-radius: 99px; background: #fff; border: 1px solid var(--line);
            font-size: 12.5px; font-weight: 600; box-shadow: 0 14px 30px -16px rgba(16,24,40,.35);
            animation: float 6s ease-in-out infinite;
          }
          .chip i { color: var(--blue); }
          .chip-a { top: 14%; left: -2%; }
          .chip-b { bottom: 16%; right: -2%; animation-delay: -3s; }
          @keyframes float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-9px); } }

          /* ---------- sections ---------- */
          .section { padding: clamp(56px, 9vw, 104px) 0; }
          .section-white { background: var(--paper); }
          .sec-head { max-width: 560px; margin-bottom: clamp(32px, 6vw, 56px); }
          .sec-head h2 {
            font-family: var(--display); font-weight: 700;
            font-size: clamp(30px, 6.6vw, 48px); line-height: 1.06; letter-spacing: -.03em; text-wrap: balance;
          }
          .sec-head p { margin-top: 14px; color: var(--ink-2); font-size: clamp(15.5px, 4vw, 17px); max-width: 480px; }

          .io { opacity: 0; transform: translateY(22px); }
          .io.shown { animation: rise .8s var(--ease) forwards; animation-delay: calc(var(--d, 0) * 1ms); }

          /* features */
          .feat-list { display: grid; grid-template-columns: 1fr; border-top: 1px solid var(--line); }
          .feat {
            display: grid; grid-template-columns: 44px 1fr; gap: 6px 18px; align-items: start;
            padding: 22px 4px; border-bottom: 1px solid var(--line);
            transition: background .3s, padding .3s var(--ease);
          }
          .feat:hover { background: var(--mist); padding-inline: 16px; }
          .feat-ico {
            grid-row: span 2; width: 44px; height: 44px; border-radius: 13px;
            display: grid; place-items: center; font-size: 17px;
            background: var(--blue-soft); color: var(--blue);
            transition: background .3s, color .3s, transform .4s var(--ease);
          }
          .feat:hover .feat-ico { background: var(--blue); color: #fff; transform: rotate(-6deg) scale(1.05); }
          .feat h3 { font-family: var(--display); font-size: 19px; letter-spacing: -.02em; line-height: 1.25; padding-top: 2px; }
          .feat p { color: var(--ink-2); font-size: 15px; line-height: 1.6; max-width: 46ch; }

          /* steps */
          .steps { position: relative; display: grid; grid-template-columns: 1fr; gap: 28px; counter-reset: s; }
          .steps::before {
            content: ""; position: absolute; left: 19px; top: 8px; bottom: 8px; width: 2px;
            background: var(--line); transform-origin: top; transform: scaleY(0);
            transition: transform 1.2s .1s var(--ease);
          }
          .steps.shown::before { transform: scaleY(1); }
          .step { position: relative; padding-left: 62px; }
          .step::before {
            counter-increment: s; content: counter(s);
            position: absolute; left: 0; top: 0; width: 40px; height: 40px; border-radius: 50%;
            display: grid; place-items: center; font: 700 16px var(--display);
            background: var(--mist); border: 2px solid var(--line); color: var(--ink);
            transition: background .5s, color .5s, border-color .5s;
            transition-delay: calc(var(--d, 0) * 1ms + 200ms);
          }
          .steps.shown .step::before { background: var(--ink); color: #fff; border-color: var(--ink); }
          .step h3 { font-family: var(--display); font-size: 21px; letter-spacing: -.02em; line-height: 1.25; padding-top: 7px; }
          .step p { margin-top: 6px; color: var(--ink-2); max-width: 36ch; }

          /* faq */
          .faq-wrap { display: grid; grid-template-columns: 1fr; gap: 8px; }
          .faq-list { display: grid; gap: 10px; }
          .faq-item { background: var(--paper); border: 1px solid var(--line); border-radius: 16px; transition: border-color .25s, box-shadow .25s; }
          .faq-item.open { border-color: var(--ink); box-shadow: 0 12px 28px -20px rgba(16,24,40,.5); }
          .faq-q {
            width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 16px;
            padding: 18px 20px; text-align: left; min-height: 60px;
            font: 600 16px/1.35 var(--display); letter-spacing: -.01em;
          }
          .faq-ico { position: relative; width: 18px; height: 18px; flex-shrink: 0; }
          .faq-ico::before, .faq-ico::after {
            content: ""; position: absolute; left: 50%; top: 50%; width: 14px; height: 2px; margin: -1px 0 0 -7px;
            background: var(--ink); border-radius: 2px; transition: transform .4s var(--ease);
          }
          .faq-ico::after { transform: rotate(90deg); }
          .faq-item.open .faq-ico::after { transform: rotate(0deg); }
          .faq-a { display: grid; grid-template-rows: 0fr; transition: grid-template-rows .45s var(--ease); }
          .faq-a > div { overflow: hidden; }
          .faq-item.open .faq-a { grid-template-rows: 1fr; }
          .faq-a p { padding: 0 20px 20px; color: var(--ink-2); font-size: 15.5px; max-width: 60ch; }

          /* cta */
          .cta { padding: 0 0 clamp(56px, 9vw, 104px); }
          .cta-box {
            position: relative; overflow: hidden; background: var(--dark); color: #fff;
            border-radius: clamp(24px, 4vw, 36px); padding: clamp(36px, 7vw, 72px) clamp(24px, 5vw, 64px);
            display: grid; gap: 28px;
          }
          .cta-box::after {
            content: ""; position: absolute; right: -80px; bottom: -120px; width: 320px; height: 320px;
            border-radius: 50%; border: 1px solid rgba(255,255,255,.1);
            box-shadow: 0 0 0 48px rgba(255,255,255,.025), 0 0 0 96px rgba(255,255,255,.02);
            pointer-events: none;
          }
          .cta-box > * { position: relative; z-index: 1; }
          .cta-box h2 { font-family: var(--display); font-weight: 700; font-size: clamp(30px, 6.8vw, 52px); line-height: 1.05; letter-spacing: -.03em; max-width: 14ch; text-wrap: balance; }
          .cta-box p { color: rgba(255,255,255,.66); max-width: 44ch; margin-top: 12px; }
          .claim {
            display: flex; flex-direction: column; gap: 10px; width: 100%; max-width: 520px;
          }
          .claim-field {
            display: flex; align-items: center; background: rgba(255,255,255,.08);
            border: 1px solid rgba(255,255,255,.16); border-radius: 16px; padding: 0 16px; min-height: 56px;
            transition: border-color .25s, background .25s;
          }
          .claim-field:focus-within { border-color: #fff; background: rgba(255,255,255,.12); }
          .claim-field span { color: rgba(255,255,255,.55); font-size: 15.5px; white-space: nowrap; }
          .claim-field input {
            flex: 1; min-width: 0; background: transparent; border: 0; outline: 0;
            color: #fff; font-size: 16px; font-weight: 500; padding: 14px 0 14px 2px;
          }
          .claim-field input::placeholder { color: rgba(255,255,255,.35); }
          .claim .btn { width: 100%; }

          /* ---------- footer ---------- */
          .footer { background: var(--dark); color: #fff; padding: clamp(48px, 8vw, 80px) 0 calc(28px + env(safe-area-inset-bottom, 0px)); }
          .ft-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 36px 24px; }
          .ft-brand { grid-column: 1 / -1; max-width: 340px; }
          .ft-brand .logo-mark { background: #fff; color: var(--ink); }
          .ft-brand p { margin-top: 14px; color: rgba(255,255,255,.6); font-size: 15px; line-height: 1.65; }
          .ft-col h4 { font: 600 13.5px var(--body); color: rgba(255,255,255,.5); margin-bottom: 14px; }
          .ft-col ul { list-style: none; display: grid; gap: 4px; }
          .ft-col a { display: inline-block; padding: 6px 0; font-size: 15px; color: rgba(255,255,255,.88); transition: color .2s, transform .25s var(--ease); }
          .ft-col a:hover { color: #fff; transform: translateX(3px); }
          .ft-bar {
            margin-top: clamp(40px, 7vw, 64px); padding-top: 22px; border-top: 1px solid rgba(255,255,255,.12);
            display: flex; flex-direction: column; gap: 8px; font-size: 13.5px; color: rgba(255,255,255,.5);
          }
          .ft-bar a { color: rgba(255,255,255,.85); text-decoration: underline; text-underline-offset: 3px; text-decoration-color: rgba(255,255,255,.3); }
          .ft-bar a:hover { text-decoration-color: #fff; }

          /* ---------- breakpoints ---------- */
          @media (min-width: 560px) {
            .chip { display: inline-flex; }
            .claim { flex-direction: row; }
            .claim .btn { width: auto; flex-shrink: 0; }
            .claim-field { flex: 1; }
            .ft-bar { flex-direction: row; justify-content: space-between; }
          }
          @media (min-width: 720px) {
            .nav-links { display: flex; }
            .feat-list { grid-template-columns: 1fr 1fr; column-gap: 48px; }
            .steps { grid-template-columns: repeat(3, 1fr); gap: 32px; }
            .steps::before { left: 40px; right: calc(33.3% - 40px); top: 19px; bottom: auto; width: auto; height: 2px; transform: scaleX(0); transform-origin: left; }
            .steps.shown::before { transform: scaleX(1); }
            .step { padding: 56px 0 0; }
            .ft-grid { grid-template-columns: 1.6fr 1fr 1fr 1fr; }
            .ft-brand { grid-column: auto; }
          }
          @media (min-width: 960px) {
            .hero-grid { grid-template-columns: 1.05fr .95fr; }
            .faq-wrap { grid-template-columns: .8fr 1.2fr; gap: 64px; }
            .faq-wrap .sec-head { margin-bottom: 0; position: sticky; top: 100px; align-self: start; }
            .cta-box { grid-template-columns: 1fr 1fr; align-items: center; gap: 48px; }
            .claim { max-width: none; }
          }
          @media (min-width: 1100px) {
            .feat-list { grid-template-columns: repeat(3, 1fr); column-gap: 36px; }
            .feat { grid-template-columns: 1fr; padding: 28px 4px; }
            .feat:hover { padding-inline: 4px; background: transparent; }
            .feat-ico { grid-row: auto; margin-bottom: 14px; }
          }
          @media (max-width: 380px) {
            .hero-cta .btn { width: 100%; }
            .faq-q { font-size: 15px; padding: 16px; }
            .faq-a p { padding: 0 16px 16px; }
          }
          @media (prefers-reduced-motion: reduce) {
            html { scroll-behavior: auto; }
            *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; transition-delay: 0ms !important; }
            .rise, .io { opacity: 1; transform: none; }
            .steps::before { transform: none; }
          }
        `}</style>
      </Head>

      <a href="#main" className="skip">Skip to content</a>

      <header className={`nav ${scrolled ? "scrolled" : ""}`}>
        <div className="container nav-in">
          <a href="/" className="logo" aria-label="Linkitin home">
            <span className="logo-mark"><i className="fas fa-link" aria-hidden="true" /></span>
            Linkitin
          </a>
          <nav className="nav-links" aria-label="Primary">
            <a href="#features">Features</a>
            <a href="#how">How it works</a>
            <a href="#faq">FAQ</a>
          </nav>
          <a href="/create" className="btn btn-sm">Create profile</a>
        </div>
      </header>

      <main id="main">
        {/* hero */}
        <section className="hero">
          <div className="container hero-grid">
            <div className="hero-copy">
              <h1 className="rise" style={{ "--d": 60 }}>One link for everything you are.</h1>
              <p className="hero-sub rise" style={{ "--d": 180 }}>
                Build a personal page with your photo, badge, links and favourite song.
                Put it in your Instagram, WhatsApp or X bio and let people find you in one tap.
              </p>
              <div className="hero-cta rise" style={{ "--d": 300 }}>
                <a href="/create" className="btn">Create your profile <span className="arr" aria-hidden="true">&rarr;</span></a>
                <span className="hero-note">Free. No sign-up needed.</span>
              </div>
              <div className="facts rise" style={{ "--d": 420 }}>
                <span><i className="fas fa-check" aria-hidden="true" /> Free forever</span>
                <span><i className="fas fa-check" aria-hidden="true" /> Made for phones</span>
                <span><i className="fas fa-check" aria-hidden="true" /> AI-written bio</span>
              </div>
            </div>
            <PhoneDemo reduced={reduced} />
          </div>
        </section>

        {/* features */}
        <section id="features" className="section section-white" aria-labelledby="feat-h">
          <div className="container" ref={featRef}>
            <div className={`sec-head io ${featShown ? "shown" : ""}`}>
              <h2 id="feat-h">Everything you need on one page</h2>
              <p>Simple tools that show people who you are, wrapped in a single shareable link.</p>
            </div>
            <div className="feat-list">
              {features.map((f, i) => (
                <article key={f.title} className={`feat io ${featShown ? "shown" : ""}`} style={{ "--d": 120 + i * 70 }}>
                  <div className="feat-ico"><i className={f.icon} aria-hidden="true" /></div>
                  <h3>{f.title}</h3>
                  <p>{f.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* steps */}
        <section id="how" className="section" aria-labelledby="how-h">
          <div className="container">
            <div className="sec-head">
              <h2 id="how-h">Live in three steps</h2>
              <p>From empty page to shareable link in a couple of minutes.</p>
            </div>
            <div className={`steps ${stepsShown ? "shown" : ""}`} ref={stepsRef}>
              {steps.map((s, i) => (
                <div key={s.t} className={`step io ${stepsShown ? "shown" : ""}`} style={{ "--d": 200 + i * 160 }}>
                  <h3>{s.t}</h3>
                  <p>{s.d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* faq */}
        <section id="faq" className="section section-white" aria-labelledby="faq-h">
          <div className="container faq-wrap" ref={faqRef}>
            <div className="sec-head">
              <h2 id="faq-h">Questions, answered</h2>
              <p>Short, honest answers about how Linkitin works.</p>
            </div>
            <div className={`io ${faqShown ? "shown" : ""}`} style={{ "--d": 100 }}>
              <Faq />
            </div>
          </div>
        </section>

        {/* cta */}
        <section className="section cta" aria-labelledby="cta-h">
          <div className="container" ref={ctaRef}>
            <div className={`cta-box io ${ctaShown ? "shown" : ""}`}>
              <div>
                <h2 id="cta-h">Claim your link today</h2>
                <p>Pick a username and start building. Your profile is saved on this device and you can edit it anytime.</p>
              </div>
              <form className="claim" onSubmit={claim}>
                <label className="claim-field">
                  <span>linkitin.site/</span>
                  <input
                    type="text"
                    inputMode="text"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck="false"
                    maxLength={24}
                    placeholder="yourname"
                    aria-label="Choose a username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                </label>
                <button type="submit" className="btn btn-light">Get started <span className="arr" aria-hidden="true">&rarr;</span></button>
              </form>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container">
          <div className="ft-grid">
            <div className="ft-brand">
              <a href="/" className="logo" aria-label="Linkitin home">
                <span className="logo-mark"><i className="fas fa-link" aria-hidden="true" /></span>
                Linkitin
              </a>
              <p>A free link in bio page for your photo, links, badge and favourite song.</p>
            </div>
            <nav className="ft-col" aria-label="Product">
              <h4>Product</h4>
              <ul>
                <li><a href="#features">Features</a></li>
                <li><a href="#how">How it works</a></li>
                <li><a href="#faq">FAQ</a></li>
                <li><a href="/create">Create profile</a></li>
              </ul>
            </nav>
            <nav className="ft-col" aria-label="Creator">
              <h4>Creator</h4>
              <ul>
                <li><a href={AUTHOR_URL} target="_blank" rel="noopener noreferrer">Portfolio</a></li>
                <li><a href="https://github.com/samarthags" target="_blank" rel="noopener noreferrer">GitHub</a></li>
                <li><a href="https://www.linkedin.com/in/samarthags" target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
              </ul>
            </nav>
            <nav className="ft-col" aria-label="Get started">
              <h4>Start</h4>
              <ul>
                <li><a href="/create">Build your page</a></li>
                <li><a href={SITE_URL}>linkitin.site</a></li>
              </ul>
            </nav>
          </div>
          <div className="ft-bar">
            <span>&copy; {new Date().getFullYear()} Linkitin. All rights reserved.</span>
            <span>Built by <a href={AUTHOR_URL} target="_blank" rel="noopener noreferrer">Samartha GS</a></span>
          </div>
        </div>
      </footer>
    </>
  );
}
