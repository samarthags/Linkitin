import Head from "next/head";
import QR from "../components/QR";

import { useEffect, useRef, useState } from "react";

const SITE = "https://fraa.me";
const PORTFOLIO = "https://samarthags.in";

const DESCRIPTION =
  "Create a free Fraame profile. Share your social accounts, favourite music, personal badge, portfolio, products and everything you love through one memorable link.";

const USERNAMES = ["ux", "epic", "nanoooo", "urname"];

const RESERVED = [
  "api",
  "create",
  "admin",
  "_next",
  "dashboard",
  "settings",
  "login",
  "signup",
  "privacy",
  "terms",
];

const AVATARS = [
  ["S", "#eadffc", "#8052b1"],
  ["A", "#ffe3d5", "#b65d38"],
  ["R", "#dfebff", "#4475ba"],
  ["K", "#ffdfeb", "#b64d7c"],
  ["M", "#fff0ca", "#a37720"],
];

const PROFILES = [
  {
    name: "Muse",
    username: "muse",
    initial: "M",
    color: "#894573",
    background: "#ffdfef",
    role: "Video editor",
    bio: "I cut music videos and teach the little tricks behind each edit.",
    items: [
      ["fab fa-instagram", "#ce4269", "Follow"],
      ["fab fa-youtube", "#d91d32", "Subscribe"],
      ["fas fa-film", "#7543bc", "Paid edits"],
      ["fab fa-spotify", "#16845b", "Listen"],
      ["fas fa-bag-shopping", "#9b5821", "Buy presets"],
      ["fab fa-telegram", "#228bc2", "Join"],
      ["fas fa-play", "#42366d", "View now"],
    ],
  },
  {
    name: "Epic",
    username: "epic",
    initial: "E",
    color: "#394d93",
    background: "#dee7ff",
    role: "Developer",
    bio: "I build web apps, publish open source tools and teach JavaScript.",
    items: [
      ["fab fa-github", "#23262b", "Code"],
      ["fab fa-instagram", "#be3874", "Follow"],
      ["fas fa-laptop-code", "#81572e", "Live demo"],
      ["fab fa-youtube", "#db1424", "Subscribe"],
      ["fas fa-pen-nib", "#34396c", "Book me"],
      ["fab fa-whatsapp", "#1b7345", "Chat"],
      ["fas fa-book", "#8043a8", "Docs"],
    ],
  },
  ...[
    [
      "Echo",
      "Singer",
      "I write songs at midnight and sing them on stage. Hear my new single or book a show.",
      "#90384f",
      "#f8dce1",
      [
        "Listen",
        "Live sets",
        "Tickets",
        "Follow",
        "Lyrics",
        "Bookings",
        "Support",
      ],
    ],
    [
      "Mimo",
      "Dancer",
      "I teach hip-hop and choreograph dance films. Join my next class or learn a routine.",
      "#664e9b",
      "#eae3f8",
      ["Follow", "Reels", "Classes", "Chat", "Demos", "Shows", "Support"],
    ],
  ].map(([name, role, bio, color, background, labels], i) => ({
    name,
    role,
    bio,
    color,
    background,
    username: name.toLowerCase(),
    items: labels.map((l, j) => [
      (i
        ? [
            "fab fa-instagram",
            "fab fa-youtube",
            "fas fa-calendar",
            "fab fa-whatsapp",
            "fas fa-play",
            "fas fa-ticket",
            "fas fa-heart",
          ]
        : [
            "fab fa-spotify",
            "fab fa-youtube",
            "fas fa-ticket",
            "fab fa-instagram",
            "fas fa-music",
            "fas fa-envelope",
            "fas fa-heart",
          ])[j],
      color,
      l,
    ]),
  })),
];
function Portrait({ id }) {
  const hair = ["#553333", "#262538", "#251a2c", "#2b2434"][id],
    skin = ["#ffd0ab", "#bc7650", "#a55d40", "#e8a67d"][id];
  return (
    <svg viewBox="0 0 96 96" aria-hidden="true" style={{ borderRadius: "50%" }}>
      <rect width="96" height="96" fill={PROFILES[id].background} />
      {id === 2 && (
        <rect x="15" y="13" width="66" height="80" rx="31" fill={hair} />
      )}
      {id === 3 && <circle cx="60" cy="15" r="15" fill={hair} />}
      {id!==0 && <circle cx="48" cy="41" r="29" fill={hair} />}
      <path d="M9 100Q11 71 48 70Q85 71 87 100" fill={PROFILES[id].color} />
      <rect x="40" y="60" width="16" height="18" rx="8" fill={skin} />
      <rect x="24" y="22" width="48" height="47" rx="23" fill={skin} />
      <path
        fill={hair}
        d={
          id === 0
            ? "M21 44Q12 36 19 28Q12 18 30 16Q32 4 48 10Q65 1 70 17Q85 19 74 43L66 31L55 34L45 28L34 32L28 29Z"
            : id === 1
              ? "M21 42Q12 18 32 16Q40 3 54 12L73 8L68 18Q82 25 71 43L64 30L39 34L44 28L30 31Z"
              : id === 2
                ? "M20 50Q10 5 49 10Q85 11 76 50L59 28Q54 38 20 50"
                : "M21 47Q11 12 45 12Q82 12 74 44Q56 32 43 26Q39 39 21 47"
        }
      />
      <path
        d="M39 45v2m18-2v2m-14 9q5 4 10 0"
        stroke="#342129"
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {id === 0 && (
        <g stroke={hair} strokeWidth="3" fill="none">
          <circle cx="38" cy="46" r="9" />
          <circle cx="59" cy="46" r="9" />
          <path d="M47 45h3M21 43l8 1M68 44l7-1" />
        </g>
      )}
      {id === 1 && (
        <path
          d="M40 83l-6 5 6 4m16-9 6 5-6 4m-6-11-4 13"
          stroke="white"
          strokeWidth="2"
          fill="none"
        />
      )}
      {id === 2 && (
        <g stroke="#393143" strokeWidth="7" strokeLinecap="round">
          <path d="M64 60l12 22" />
          <circle cx="63" cy="59" r="5" />
        </g>
      )}
      {id === 3 && (
        <path
          fill="none"
          stroke="#fcdf90"
          strokeWidth="3"
          d="M26 48a6 7 0 1 0 2 10M70 48a6 7 0 1 1-2 10"
        />
      )}
    </svg>
  );
}
const SOCIALS = [
  ["instagram", "Instagram", "#d94678"],
  ["youtube", "YouTube", "#e53935"],
  ["whatsapp", "WhatsApp", "#25955c"],
  ["telegram", "Telegram", "#229ed9"],
  ["snapchat", "Snapchat", "#171717"],
  ["github", "GitHub", "#171717"],
  ["linkedin", "LinkedIn", "#1769aa"],
  ["discord", "Discord", "#5865f2"],
  ["x-twitter", "X", "#171717"],
  ["pinterest", "Pinterest", "#d52d42"],
  ["facebook", "Facebook", "#1877f2"],
  ["threads", "Threads", "#191919"],
  ["tiktok", "TikTok", "#171717"],
  ["spotify", "Spotify", "#171717"],
  ["twitch", "Twitch", "#8755ca"],
  ["reddit", "Reddit", "#ee5629"],
  ["behance", "Behance", "#245fdc"],
  ["dribbble", "Dribbble", "#dc518d"],
  ["medium", "Medium", "#171717"],
  ["codepen", "CodePen", "#171717"],
];

const BADGE_GROUPS = [
  [
    "code",
    "#8756b5",
    "Developer,Web Developer,Full Stack Developer,Frontend Developer,Backend Developer,App Developer,Coder,Software Engineer,AI Engineer,Programmer,DevOps Engineer,Data Scientist",
  ],
  [
    "camera",
    "#bc5d80",
    "Photographer,Filmmaker,Video Editor,Content Creator,YouTuber,Streamer,Vlogger,Director,Animator,Influencer,Digital Creator,Storyteller",
  ],
  [
    "palette",
    "#aa6844",
    "Artist,Designer,Illustrator,Graphic Designer,UI Designer,UX Designer,Digital Artist,Painter,Architect,Creative Director,3D Artist,Art Director",
  ],
  [
    "music",
    "#9557ab",
    "Musician,Singer,Guitarist,Pianist,Composer,Producer,Rapper,DJ,Songwriter,Dancer,Music Lover,Performer",
  ],
  [
    "graduation-cap",
    "#4976af",
    "Student,Teacher,Professor,Researcher,Scholar,Scientist,Lecturer,Educator,Mentor,Reader,College Student,Learner",
  ],
  [
    "plane",
    "#397fa8",
    "Traveller,Explorer,Adventurer,Hiker,Pilot,Backpacker,Travel Blogger,Mountain Lover,Nature Lover,Globetrotter,Beach Lover,Nomad",
  ],
  [
    "gamepad",
    "#685ab0",
    "Gamer,Esports Player,Game Developer,Game Designer,Pro Gamer,Mobile Gamer,PC Gamer,Chess Player,Speedrunner,Game Artist,Game Tester,Game Creator",
  ],
  [
    "briefcase",
    "#a46c44",
    "Entrepreneur,Founder,CEO,Freelancer,Consultant,Investor,Trader,Marketer,Manager,Business Owner,Strategist,Accountant",
  ],
  [
    "heart",
    "#c35b79",
    "Foodie,Chef,Pet Lover,Animal Lover,Volunteer,Dreamer,Optimist,Book Lover,Coffee Lover,Fitness Lover,Food Blogger,Gardener",
  ],
  [
    "person-running",
    "#567ea5",
    "Athlete,Cricketer,Footballer,Cyclist,Runner,Swimmer,Basketball Player,Badminton Player,Fitness Coach,Trainer,Sports Lover,Tennis Player",
  ],
  [
    "pen-nib",
    "#9163b5",
    "Writer,Author,Blogger,Journalist,Copywriter,Poet,Editor,Novelist,Screenwriter,Podcaster,Public Speaker,Reporter",
  ],
];

const groups=BADGE_GROUPS.map(([icon,color,names])=>names.split(",").map(name=>({name,icon,color})));
const BADGES=Array.from({length:Math.max(...groups.map(g=>g.length))},(_,i)=>groups.map(g=>g[i]).filter(Boolean)).flat();

const BIOS = [
  [
    "Coding, travelling and music",
    "A developer who loves building websites, exploring new places and discovering music. Always curious and always creating something new.",
  ],
  [
    "Photography and storytelling",
    "I capture everyday moments and turn them into stories through photography and creative video editing.",
  ],
  [
    "Fashion, lifestyle and content",
    "Sharing the outfits I love, everyday discoveries and a little of my life through creative content.",
  ],
  [
    "Gaming, streaming and friends",
    "A gamer who loves late-night streams, competitive matches and sharing unforgettable moments with friends.",
  ],
  [
    "Designer, art and creativity",
    "I turn ideas into thoughtful designs, explore different forms of art and find inspiration in the little things.",
  ],
];

const PROMOTIONS = [
  [
    "fas fa-bag-shopping",
    "Shop my collection",
    "Discover my latest products",
    "#a96b46",
    "#faeee6",
  ],
  [
    "fab fa-youtube",
    "Watch my YouTube",
    "Like, share and subscribe",
    "#db3939",
    "#fceaea",
  ],
  [
    "fas fa-clapperboard",
    "Book a paid edit",
    "Reels, videos and creative edits",
    "#8256ad",
    "#f1eafa",
  ],
  [
    "fas fa-microphone-lines",
    "Book a concert",
    "Live shows and performances",
    "#bd5c89",
    "#f9eaf2",
  ],
  [
    "fas fa-handshake",
    "Work with me",
    "Collaborations and partnerships",
    "#4976ad",
    "#eaf0fa",
  ],
  [
    "fas fa-laptop-code",
    "Build your website",
    "Web development and UI design",
    "#7958ab",
    "#f0ebf8",
  ],
  [
    "fas fa-users",
    "Join my community",
    "Connect, learn and grow together",
    "#4777a9",
    "#eaf2fc",
  ],
];

const ENGINES = [
  ["Google", "#4285f4"],
  ["ChatGPT", "#171717"],
  ["Gemini", "#537bd3"],
  ["Perplexity", "#367d85"],
  ["Copilot", "#8759b4"],
  ["Bing", "#347ca1"],
];

const HIGHLIGHTS = [
  ["fa-rectangle-ad", "No ads", "Your page stays focused on you."],
  ["fa-ban", "No junk", "Only the content you choose."],
  ["fa-user-check", "Private access", "Add a password whenever you like."],
  ["fa-bolt", "Easy setup", "Create your page in a few steps."],
];

const STRUCTURED_DATA = {
  "@context": "https://schema.org",

  "@graph": [
    {
      "@type": "Person",
      "@id": PORTFOLIO + "/#person",
      name: "Samartha GS",
      alternateName: ["Samartha G S", "Samartha Gs", "samarthags"],
      url: PORTFOLIO + "/",
      image: PORTFOLIO + "/me.png",
      jobTitle: "Full Stack Web Developer",
      description:
        "Samartha GS is a full stack web developer and student from Sagara, Karnataka, currently based in Bengaluru, India.",
      mainEntityOfPage: PORTFOLIO + "/",
      hasOccupation: {
        "@type": "Occupation",
        name: "Full Stack Web Developer",
        skills: "Next.js, React, Node.js, MongoDB, REST APIs",
      },
      homeLocation: {
        "@type": "City",
        name: "Bengaluru",
        containedInPlace: {
          "@type": "AdministrativeArea",
          name: "Karnataka",
        },
      },
      knowsAbout: [
        "Full Stack Development",
        "Next.js",
        "React",
        "JavaScript",
        "Node.js",
        "Express.js",
        "MongoDB",
        "Supabase",
        "Firebase",
        "REST APIs",
        "UI Design",
        "UX Design",
        "E-commerce Development",
      ],
      knowsLanguage: ["English", "Kannada", "Hindi"],
      sameAs: [
        "https://github.com/samarthags",
        "https://www.linkedin.com/in/samarthags",
        "https://x.com/samarthags",
        "https://t.me/samarthags",
      ],
    },
    {
      "@type": "WebSite",
      "@id": SITE + "/#website",
      name: "Fraame",
      alternateName: "fraa.me",
      url: SITE + "/",
      description: DESCRIPTION,
      inLanguage: "en",
      creator: {
        "@id": PORTFOLIO + "/#person",
      },
      publisher: {
        "@id": PORTFOLIO + "/#person",
      },
    },
    {
      "@type": "WebPage",
      "@id": SITE + "/#webpage",
      name: "Fraame — Life, beautifully framed.",
      url: SITE + "/",
      description: DESCRIPTION,
      inLanguage: "en",
      isPartOf: {
        "@id": SITE + "/#website",
      },
      author: {
        "@id": PORTFOLIO + "/#person",
      },
      mainEntity: {
        "@id": SITE + "/#application",
      },
    },
    {
      "@type": "WebApplication",
      "@id": SITE + "/#application",
      name: "Fraame",
      url: SITE + "/",
      description: DESCRIPTION,
      operatingSystem: "Any",
      applicationCategory: "SocialNetworkingApplication",
      isAccessibleForFree: true,
      creator: {
        "@id": PORTFOLIO + "/#person",
      },
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "INR",
      },
      featureList: [
        "Personal profile pages",
        "Social media links",
        "Personal badges",
        "Scheduled links",
        "Local greetings",
        "Branded QR codes",
        "Visitor greetings",
        "AI assisted biographies",
        "Spotify favourite songs",
        "Custom links",
        "Creator promotions",
        "QR code sharing",
        "Profile analytics",
      ],
    },
  ],
};

function cleanUsername(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "")
    .slice(0, 24);
}

function useVisible(threshold = 0.2) {
  const ref = useRef(null);

  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;

    if (!node) return;

    if (!window.IntersectionObserver) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(
          entry.isIntersecting && entry.intersectionRatio >= threshold,
        );
      },
      {
        threshold: [0, threshold],
      },
    );

    observer.observe(node);

    return () => observer.disconnect();
  }, [threshold]);

  return [ref, visible];
}

function useRotation(length, delay, active) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!active || length < 2) return;

    const timer = setInterval(() => {
      setIndex((previous) => (previous + 1) % length);
    }, delay);

    return () => clearInterval(timer);
  }, [length, delay, active]);

  return index;
}

function useUsername() {
  const [name, setName] = useState("");
  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    let initial = cleanUsername(params.get("username"));
    try {
      if (!params.has("username"))
        initial = cleanUsername(sessionStorage.getItem("fraame_claim"));
    } catch {}

    if (initial) {
      setName(initial);
    }
  }, []);

  useEffect(() => {
    if (name.length < 1 || RESERVED.includes(name)) {
      setResult(null);
      return;
    }

    let current = true;

    const controller = new AbortController();

    let timeout;

    const timer = setTimeout(async () => {
      timeout = setTimeout(() => {
        controller.abort();
      }, 8000);

      try {
        const response = await fetch(
          "/api/check-username?username=" + encodeURIComponent(name),
          {
            cache: "no-store",
            signal: controller.signal,
          },
        );

        if (!response.ok) throw new Error();

        const data = await response.json();

        if (typeof data.available !== "boolean") {
          throw new Error();
        }

        if (current) {
          setResult({
            name,
            state: data.available ? "available" : "taken",
          });
        }
      } catch {
        if (current) {
          setResult({
            name,
            state: "error",
          });
        }
      } finally {
        clearTimeout(timeout);
      }
    }, 400);

    return () => {
      current = false;

      clearTimeout(timer);
      clearTimeout(timeout);

      controller.abort();
    };
  }, [name, attempt]);

  const status = !name
    ? "empty"
    : name.length < 1
      ? "short"
      : RESERVED.includes(name)
        ? "reserved"
        : result?.name === name
          ? result.state
          : "checking";

  return {
    name,
    status,

    change(value) {
      const next = cleanUsername(value);

      if (next !== name) {
        try {
          if (next) sessionStorage.setItem("fraame_claim", next);
          else sessionStorage.removeItem("fraame_claim");
          const url = new URL(window.location.href);
          if (url.searchParams.has("username")) {
            url.searchParams.delete("username");
            window.history.replaceState(window.history.state, "", url);
          }
        } catch {}
        setName(next);
        setResult(null);
      }
    },

    retry() {
      setResult(null);
      setAttempt((n) => n + 1);
    },
  };
}

function Claim({ user, id, profile }) {
  const field = useRef(null);

  const [busy, setBusy] = useState(false);

  const { name, status, change, retry } = user;

  useEffect(() => {
    function reset() {
      setBusy(false);
    }

    window.addEventListener("pageshow", reset);

    return () => {
      window.removeEventListener("pageshow", reset);
    };
  }, []);

  function submit(event) {
    event.preventDefault();

    if (busy) return;

    if (status !== "available") {
      field.current?.focus();

      if (status === "error") {
        retry();
      }

      return;
    }

    setBusy(true);

    window.location.assign("/create?username=" + encodeURIComponent(name));
  }

  if (profile) {
    return (
      <div className="ownerActions">
        <a href="/create">Manage my page</a>

        <a href={"/" + profile}>View @{profile}</a>
      </div>
    );
  }

  return (
    <div className="claimArea">
      <form className={"claimForm " + status} onSubmit={submit}>
        <label className="usernameInput" htmlFor={id}>
          <span className="domain">fraa.me/</span>

          <input
            ref={field}
            id={id}
            value={name}
            placeholder="yourname"
            aria-label="Choose a username"
            aria-describedby={id + "-status"}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={24}
            onChange={(event) => change(event.target.value)}
          />

          {status === "available" && <i className="fas fa-circle-check" />}

          {status === "taken" && <i className="fas fa-circle-xmark" />}

          {status === "checking" && <span className="spinner" />}
        </label>

        <button
          type="submit"
          className="claimButton"
          disabled={busy || status === "checking"}
        >
          {busy ? (
            <span className="spinner white" />
          ) : (
            <>
              <i className="fas fa-fingerprint" />
              <span>Claim</span>
            </>
          )}
        </button>
      </form>

      <div
        className={"claimStatus " + status}
        id={id + "-status"}
        role="status"
      >
        {status === "empty" && (
          <>
            <i className="fas fa-check" />
            Completely free
            <span>·</span>
            No login required
          </>
        )}

        {status === "short" && "Enter a username."}

        {status === "checking" && "Checking availability…"}

        {status === "available" && "@" + name + " is available!"}

        {status === "taken" && "That username is already taken."}

        {status === "reserved" && "This username is reserved."}

        {status === "error" && (
          <>
            Couldn't check availability.
            <button type="button" onClick={retry}>
              Retry
            </button>
          </>
        )}
      </div>

      {status === "taken" && (
        <div className="suggestions">
          {["_me", "01", "_in"].map((suffix) => {
            const suggestion = name.slice(0, 24 - suffix.length) + suffix;

            if (suggestion === name) return null;

            return (
              <button
                key={suffix}
                type="button"
                onClick={() => change(suggestion)}
              >
                @{suggestion}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ProfileCount({ paused }) {
  const [count, setCount] = useState(null);

  const [display, setDisplay] = useState(null);

  const [offline, setOffline] = useState(true);
  const [received, setReceived] = useState(false);

  const previous = useRef(null);

  useEffect(() => {
    let active = true;

    let request;

    async function refresh() {
      if (request || document.hidden) return;

      request = new AbortController();

      const timeout = setTimeout(() => request?.abort(), 8000);

      try {
        const response = await fetch("/api/profile-count", {
          cache: "no-store",
          signal: request.signal,
        });

        if (!response.ok) throw new Error();

        const data = await response.json();

        if (!Number.isSafeInteger(data.count) || data.count < 0) {
          throw new Error();
        }

        if (active) {
          setReceived(true);
          setCount(data.count);
          setOffline(false);
        }
      } catch {
        if (active) {
          setOffline(true);
        }
      } finally {
        clearTimeout(timeout);
        request = null;
      }
    }

    refresh();

    const timer = setInterval(refresh, 20000);

    window.addEventListener("focus", refresh);
    window.addEventListener("pageshow", refresh);

    document.addEventListener("visibilitychange", refresh);

    return () => {
      active = false;

      request?.abort();

      clearInterval(timer);

      window.removeEventListener("focus", refresh);
      window.removeEventListener("pageshow", refresh);

      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  useEffect(() => {
    if (count === null) return;

    const from =
      previous.current === null ? Math.max(0, count - 80) : previous.current;

    previous.current = count;

    if (paused) {
      setDisplay(count);
      return;
    }

    const start = performance.now();

    let frame;

    function tick(now) {
      const progress = Math.min(1, (now - start) / 1300);

      const ease = 1 - (1 - progress) ** 4;

      setDisplay(Math.round(from + (count - from) * ease));

      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    }

    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
  }, [count, paused]);

  return (
    <div className="profileCount">
      <div className="avatars" aria-hidden="true">
        {AVATARS.map(([letter, bg, color], index) => (
          <span
            key={letter}
            style={{
              background: bg,
              color,
              animationDelay: index * 110 + "ms",
            }}
          >
            {letter}
          </span>
        ))}
      </div>

      {count !== null ? (
        <>
          <div className="countLine">
            <strong>{(display ?? count).toLocaleString("en-US")}</strong>

            <span>frames created</span>
          </div>

          <small>
            {offline ? (received ? "Last available total" : "Starting count") : "And still counting."}
          </small>
        </>
      ) : (
        <small>
          {offline ? "Join the Fraame community." : "Loading profile count…"}
        </small>
      )}
    </div>
  );
}

function SupportDemo() {
  const [price, pick] = useState(100);
  return (
    <div className="demoPay">
      <small>Try a sponsorship · Example</small>
      <strong key={price}>₹{price}</strong>
      <div>
        {[50, 100, 250, 500].map((n) => (
          <button key={n} aria-pressed={n === price} onClick={() => pick(n)}>
            ₹{n}
          </button>
        ))}
      </div>
    </div>
  );
}
function MeetFraame({ paused }) {
  const [ref, visible] = useVisible(0.18);
  const [person, choose] = useState(0);
  const [cycle, replay] = useState(0);
  const info = PROFILES[person];
  return (
    <section ref={ref} className="meet" id="how">
      <p className="kicker">Meet Fraame</p>
      <h2>What is Fraame?</h2>
      <p className="meetText">
        It’s a personal page with one short address. Share it in a chat or put
        it in your bio so people can find your work, follow you and hear your
        favourite song.
      </p>
      <div className="cast" aria-label="Example profiles">
        {PROFILES.map((p, i) => (
          <button
            key={p.name}
            aria-pressed={i === person}
            onClick={() => {
              choose(i);
              replay((n) => n + 1);
            }}
          >
            <Portrait id={i} />
            {p.name}
          </button>
        ))}
      </div>
      <div
        className={"streamScene " + (visible && !paused ? "streaming" : "")}
        key={cycle + ":" + person + ":" + visible}
        style={{ "--tint": info.background, "--tone": info.color }}
      >
        <div className="storyFace">
          <Portrait id={person} />
          <b>{info.name}</b>
          <small>{info.role}</small>
        </div>
        <p className="storyNote">{info.bio}</p>
        <svg
          aria-hidden="true"
          className="tracksMap"
          viewBox="0 0 360 142"
          preserveAspectRatio="none"
        >
          {[0, 1, 2, 3, 4].map((i) => (
            <path
              key={i}
              d={
                "M" +
                (36 + 72 * i) +
                " 8 C" +
                (36 + 72 * i) +
                " 94 180 38 180 136"
              }
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
            />
          ))}
        </svg>
        <div className="strands">
          {info.items.slice(0, 5).map(([icon, hue, label], i) => (
            <div
              key={label}
              style={{ "--lane": i, "--dx": (2 - i) * 100 + "%" }}
            >
              <span>
                <i className={icon} style={{ color: hue }} />
              </span>
              <small>{label}</small>
            </div>
          ))}
        </div>
        <div className="storyLink">
          <i className="fas fa-link" />
          fraa.me/{info.username}
        </div>
        <i
          onAnimationIteration={(e) => {
            if (e.animationName === "sendAddress" && visible && !paused)
              choose((p) => (p + 1) % PROFILES.length);
          }}
          className="storyPlane fas fa-paper-plane"
          aria-hidden="true"
        />
      </div>
      <button
        className="sceneReplay"
        onClick={() => replay((n) => n + 1)}
        disabled={paused}
      >
        <i className="fas fa-rotate-right" /> Replay
      </button>
    </section>
  );
}
function ClearDevice() {
  const [busy, set] = useState(false);
  const [message, say] = useState("");
  async function clear() {
    if (
      !window.confirm(
        "Clear all local and session storage for this site, including drafts, and sign out of every Fraame profile in this browser? Profiles without a password will lose editing access. Published profiles will stay online.",
      )
    )
      return;
    set(true);
    try {
      const response = await fetch("/api/access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "clear" }),
      });
      if (!response.ok) throw Error();
      localStorage.clear();
      sessionStorage.clear();
      window.location.replace("/?cleared=1");
    } catch {
      say("Could not complete sign-out and clearing. Try again.");
      set(false);
    }
  }
  useEffect(() => {
    if (new URLSearchParams(location.search).has("cleared"))
      say("Local data cleared. You’re signed out.");
  }, []);
  return (
    <div className="deviceTools">
      <button onClick={clear} disabled={busy}>
        {busy ? "Clearing…" : "Clear local data"}
      </button>
      <small role="status">{message}</small>
    </div>
  );
}
function EchoDemo({active}){
  return <div className={"echoDemo"+(active?" showing":"")}>
    <div className="echoHalo"/>
    <img loading="lazy" alt="Illustrated developer with a laptop" src="data:image/webp;base64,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"/>
    <span aria-hidden="true" className="echoTrace"/>
    <small>Fraame/muse · Developer</small>
  </div>
}
function Feature({ id, label, title, description, children, paused }) {
  const [ref, visible] = useVisible(0.15);

  const [entered, setEntered] = useState(false);

  useEffect(() => {
    if (visible) setEntered(true);
  }, [visible]);

  return (
    <section
      id={id}
      ref={ref}
      className={"feature " + (entered ? "entered" : "")}
    >
      <div className="featureCopy">
        <p className="kicker">{label}</p>

        <h2>{title}</h2>

        <p className="featureText">{description}</p>
      </div>

      <div className="featureVisual">
        {typeof children === "function"
          ? children(visible && !paused)
          : children}
      </div>
    </section>
  );
}

function AiAnimation({ active }) {
  const [index, setIndex] = useState(0);

  const [typed, setTyped] = useState("");

  const [writing, setWriting] = useState(false);

  const [prompt, output] = BIOS[index];

  useEffect(() => {
    if (!active) {
      setTyped(output);
      setWriting(false);
      return;
    }

    let position = 0;

    let interval;
    let next;

    setTyped("");
    setWriting(true);

    const timer = setTimeout(() => {
      interval = setInterval(() => {
        position += 1;

        setTyped(output.slice(0, position));

        if (position >= output.length) {
          clearInterval(interval);

          setWriting(false);

          next = setTimeout(() => {
            setIndex((previous) => (previous + 1) % BIOS.length);
          }, 2800);
        }
      }, 30);
    }, 850);

    return () => {
      clearTimeout(timer);
      clearInterval(interval);
      clearTimeout(next);
    };
  }, [active, output]);

  return (
    <div className="aiExample">
      <small>YOUR IDEA</small>

      <p className="aiPrompt" key={prompt}>
        {prompt}
      </p>

      <div className="aiWriting">
        <i className="fas fa-wand-magic-sparkles" />

        {writing ? "Writing your bio…" : "AI bio example"}
      </div>

      <div className="aiOutput">
        {typed}

        {writing && <span className="cursor" />}
      </div>
    </div>
  );
}

function BadgeAnimation({ active }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!active) return;

    const timer = setInterval(() => {
      setIndex(previous=>(previous+1)%BADGES.length);
    }, 2400);

    return () => clearInterval(timer);
  }, [active]);

  const badge = BADGES[index];

  return (
    <div className="badgeDemo">
      <div className="badgeStage">
        <div
          key={badge.name}
          className="animatedBadge"
          style={{
            color: badge.color,
            borderColor: badge.color,
          }}
        >
          <i className={"fas fa-" + badge.icon} />

          {badge.name}
        </div>
      </div>

      <div className="badgeTotal">
        <strong>1,000+</strong> badges
      </div>

      <small>Find the one that feels like you.</small>
    </div>
  );
}

function SocialAnimation({ active }) {
  return (
    <div className="socialWindow">
      {[SOCIALS.slice(0, 10), SOCIALS.slice(10)].map((row, index) => (
        <div
          key={index}
          className="socialTrack"
          style={{
            animationPlayState: active ? "running" : "paused",
          }}
        >
          {[...row, ...row].map(([icon, name, color], i) => (
            <div
              className="socialItem"
              key={name + i}
              aria-hidden={i >= row.length}
            >
              <i className={"fab fa-" + icon} style={{ color }} />

              <span>{name}</span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function CreatorAnimation({ active }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!active) return;

    const timer = setTimeout(() => {
      setIndex((previous) => (previous + 1) % PROMOTIONS.length);
    }, 3500);

    return () => clearTimeout(timer);
  }, [active, index]);

  const [icon, name, description, color, bg] = PROMOTIONS[index];

  return (
    <div className="creatorDemo">
      <div className="promotion" key={name}>
        <div
          className="promotionIcon"
          style={{
            color,
            background: bg,
          }}
        >
          <i className={icon} />
        </div>

        <h3>{name}</h3>

        <p>{description}</p>
      </div>

      <div className="promotionControls">
        {PROMOTIONS.map(([symbol, title, , ink, background], i) => (
          <button
            key={title}
            aria-label={title}
            aria-pressed={index === i}
            onClick={() => setIndex(i)}
            style={{
              background: index === i ? background : "transparent",
              color: index === i ? ink : "#999",
            }}
          >
            <i className={symbol} />
          </button>
        ))}
      </div>
    </div>
  );
}

function SpotifyExample() {
  return (
    <div className="spotifyExample">
      <i className="fab fa-spotify spotifyLogo" />

      <small>FAVOURITE SONG</small>

      <h3>Stay</h3>

      <p>King</p>

      <a
        href="https://open.spotify.com/search/Stay%20King"
        target="_blank"
        rel="noopener noreferrer"
      >
        Open in Spotify
        <i className="fas fa-arrow-up-right-from-square" />
      </a>
    </div>
  );
}

function AddressAnimation({ active }) {
  const index = useRotation(USERNAMES.length, 2600, active);

  return (
    <div className="addressDemo">
      <span>fraa.me</span>

      <strong key={USERNAMES[index]}>/{USERNAMES[index]}</strong>

      <a href="#claim">Choose your address</a>
    </div>
  );
}

function SharingExample({ profile }) {
  const [qr, setQR] = useState(false);
  const [message, setMessage] = useState("");

  const url = profile ? SITE + "/" + profile : SITE;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);

      setMessage("Link copied!");
    } catch {
      setMessage("Select the address above to copy.");
    }
  }

  async function share() {
    if (!navigator.share) {
      await copy();
      return;
    }

    try {
      await navigator.share({
        title: "Fraame",
        url,
      });
    } catch (error) {
      if (error.name !== "AbortError") {
        await copy();
      }
    }
  }

  return (
    <div className="sharingDemo">
      <h3>{url.replace("https://", "")}</h3>

      <div className="shareIcons">
        <button
          aria-expanded={qr}
          aria-label="Show QR"
          onClick={() => setQR(!qr)}
        >
          <i className="fas fa-qrcode" />
        </button>
        <button aria-label="Copy link" onClick={copy}>
          <i className="far fa-copy" />
        </button>

        <a
          href={"https://wa.me/?text=" + encodeURIComponent(url)}
          target="_blank"
          rel="noreferrer"
          aria-label="WhatsApp"
        >
          <i className="fab fa-whatsapp" style={{ color: "#25955c" }} />
        </a>

        <a
          href={"https://t.me/share/url?url=" + encodeURIComponent(url)}
          target="_blank"
          rel="noreferrer"
          aria-label="Telegram"
        >
          <i className="fab fa-telegram" style={{ color: "#229ed9" }} />
        </a>

        <button aria-label="Share" onClick={share}>
          <i className="fas fa-share-nodes" />
        </button>
      </div>

      <small role="status">
        {message || "Copy your link, download a QR code or share it directly."}
      </small>
      {qr && <QR url={url} />}
    </div>
  );
}

function AnalyticsAnimation({ active, paused }) {
  const [index, setIndex] = useState(0);

  const metrics = [
    [
      "Profile views",
      "2,846",
      [22, 35, 29, 48, 55, 43, 67, 78, 65, 85, 76, 98],
    ],
    ["Link clicks", "428", [18, 28, 37, 29, 45, 54, 48, 66, 75, 69, 82, 91]],
    ["Song opens", "186", [13, 25, 38, 46, 33, 65, 52, 73, 85, 68, 95, 88]],
    ["Shares", "92", [14, 23, 31, 44, 56, 35, 67, 76, 65, 84, 77, 96]],
  ];

  const [title, number, bars] = metrics[index];

  return (
    <div className="analyticsDemo">
      <small>EXAMPLE PROFILE ACTIVITY</small>

      <h3 key={number}>{number}</h3>

      <p>{title}</p>

      <div className="chart" key={index}>
        {bars.map((height, i) => (
          <span
            key={i}
            style={{
              height: height + "%",
              transform: active || paused ? "scaleY(1)" : "scaleY(.08)",
              transitionDelay: i * 50 + "ms",
            }}
          />
        ))}
      </div>

      <div className="chartControls">
        {["Views", "Clicks", "Opens", "Shares"].map((name, i) => (
          <button
            key={name}
            aria-pressed={index === i}
            onClick={() => setIndex(i)}
          >
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}

function DiscoveryAnimation({ active, username }) {
  const index = useRotation(ENGINES.length, 4500, active);

  const [engine, color] = ENGINES[index];

  const [query, setQuery] = useState("");

  const name = username.length >= 1 ? username : "yourname";

  const fullQuery = "Who is " + name + "?";

  useEffect(() => {
    if (!active) {
      setQuery(fullQuery);
      return;
    }

    let position = 0;

    setQuery("");

    const timer = setInterval(() => {
      position += 1;

      setQuery(fullQuery.slice(0, position));

      if (position >= fullQuery.length) {
        clearInterval(timer);
      }
    }, 75);

    return () => clearInterval(timer);
  }, [active, index, fullQuery]);

  const complete = query === fullQuery;

  return (
    <div className="discoveryDemo">
      <div className="engineName" key={engine}>
        {engine === "Google" ? (
          <div className="googleLogo">
            <span style={{ color: "#4285f4" }}>G</span>
            <span style={{ color: "#ea4335" }}>o</span>
            <span style={{ color: "#fbbc05" }}>o</span>
            <span style={{ color: "#4285f4" }}>g</span>
            <span style={{ color: "#34a853" }}>l</span>
            <span style={{ color: "#ea4335" }}>e</span>
          </div>
        ) : (
          <span style={{ color }}>{engine}</span>
        )}
      </div>

      <div className="searchField">
        <i className="fas fa-magnifying-glass" />

        <span>
          {query}

          {!complete && <b className="cursor" />}
        </span>
      </div>

      <div className={"searchResult " + (complete ? "show" : "")}>
        <div className="resultSource">
          <span>L</span>

          <div>
            <b>Fraame</b>

            <small>fraa.me/{name}</small>
          </div>
        </div>

        <h4>{name} — Fraame</h4>

        <p>
          Discover {name}'s personal profile, social links, favourite music,
          work and interests in one place.
        </p>
      </div>

      <small className="resultNote">Example of how a profile may appear</small>
    </div>
  );
}

function Highlights() {
  const [ref, visible] = useVisible(0.12);

  return (
    <section ref={ref} className="highlights" id="privacy">
      <p className="kicker">Simple by design</p>

      <h2>
        Less noise.
        <br />
        More you.
      </h2>

      <p className="highlightDescription">
        Your own page, your own choices. Share what matters and keep personal
        details private when you prefer.
      </p>

      <div className="highlightGrid">
        {HIGHLIGHTS.map(([icon, title, text], index) => (
          <div
            key={title}
            className={"highlightItem " + (visible ? "entered" : "")}
            style={{
              animationDelay: index * 120 + "ms",
            }}
          >
            <i className={"fas " + icon} />

            <h3>{title}</h3>

            <p>{text}</p>
          </div>
        ))}
      </div>

      <small>Add a password if you want to edit from other devices.</small>
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="footerBrand">
        <a href="#top">Fraame</a>

        <span>Life, beautifully framed.</span>
      </div>

      <div className="footerColumns">
        <div>
          <h4>Explore</h4>
          <a href="#how">How it works</a>
          <a href="#badges">Badges</a>
          <a href="#socials">Socials</a>
          <a href="#creators">Creators</a>
        </div>

        <div>
          <h4>Features</h4>
          <a href="#ai">AI bio</a>
          <a href="#music">Spotify</a>
          <a href="#analytics">Analytics</a>
          <a href="#share">Sharing</a>
        </div>

        <div>
          <h4>More</h4>
          <a href="#privacy">Privacy</a>
          <a href="#discovery">Discovery</a>
          <a href="/create">My page</a>
          <a href="#top">Back to top</a>
        </div>
      </div>

      <div className="footerCredit">
        <p>
          Designed &amp; developed by{" "}
          <a href={PORTFOLIO} target="_blank" rel="noopener noreferrer">
            Samartha GS
          </a>
        </p>

        <small>© 2027 Fraame</small>
      </div>
    </footer>
  );
}

export default function Home() {
  const user = useUsername();

  const [paused, setPaused] = useState(false);

  const [profile, setProfile] = useState("");

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");

    function syncMotion() {
      setPaused(preference.matches);
    }

    function restore() {
      try {
        const saved = JSON.parse(localStorage.getItem("mws_v6"));

        setProfile(cleanUsername(saved?.username));
      } catch {
        setProfile("");
      }
    }

    restore();
    syncMotion();

    preference.addEventListener?.("change", syncMotion);

    window.addEventListener("storage", restore);
    window.addEventListener("pageshow", restore);

    return () => {
      preference.removeEventListener?.("change", syncMotion);

      window.removeEventListener("storage", restore);
      window.removeEventListener("pageshow", restore);
    };
  }, []);

  function scrollToHow(event) {
    event.preventDefault();

    document.getElementById("how")?.scrollIntoView({
      behavior: paused ? "auto" : "smooth",
      block: "start",
    });
  }

  return (
    <>
      <Head>
        <title>Fraame — Life, beautifully framed.</title>

        <meta name="description" content={DESCRIPTION} />

        <meta name="author" content="Samartha GS" />

        <meta name="creator" content="Samartha GS" />

        <meta name="application-name" content="Fraame" />

        <meta
          name="viewport"
          content="width=device-width,initial-scale=1,viewport-fit=cover"
        />

        <meta name="theme-color" content="#f1f8ff" />

        <meta
          name="robots"
          content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1"
        />

        <link rel="canonical" href={SITE + "/"} />

        <link rel="author" href={PORTFOLIO} />

        <link rel="icon" href="/icon.png" />

        <link rel="apple-touch-icon" href="/icon.png" />

        <link rel="manifest" href="/manifest.json" />

        <meta property="og:site_name" content="Fraame" />

        <meta
          property="og:title"
          content="Fraame — Life, beautifully framed."
        />

        <meta property="og:description" content={DESCRIPTION} />

        <meta property="og:type" content="website" />

        <meta property="og:url" content={SITE + "/"} />

        <meta property="og:locale" content="en_IN" />

        <meta property="og:image" content={SITE + "/og-image.png"} />

        <meta
          property="og:image:alt"
          content="Fraame personal profile and link sharing platform"
        />

        <meta name="twitter:card" content="summary_large_image" />

        <meta name="twitter:creator" content="@samarthags" />

        <meta
          name="twitter:title"
          content="Fraame — Life, beautifully framed."
        />

        <meta name="twitter:description" content={DESCRIPTION} />

        <meta name="twitter:image" content={SITE + "/og-image.png"} />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(STRUCTURED_DATA).replace(/</g, "\\u003c"),
          }}
        />

        <style dangerouslySetInnerHTML={{ __html: CSS }} />
      </Head>

      <main id="top" className={"fraame " + (paused ? "paused" : "")}>
        <section className="hero">
          <div className="heroBackground">
            <div className="cloudA" />
            <div className="cloudB" />
            <div className="cloudC" />
            <div className="cloudD" />
          </div>

          <div className="heroMain">
            <div className="frameMark" aria-hidden="true"><i/><i/><i/><i/></div>
            <h1 aria-label="Fraame">
              {"Fraame".split("").map((letter, index) => (
                <span
                  key={index}
                  aria-hidden="true"
                  style={{
                    animationDelay: index * 105 + "ms",
                  }}
                >
                  {letter}
                </span>
              ))}
            </h1>

            <p className="tagline">Life, beautifully framed.</p>
            <p className="fraameIntro">One page for your links, music and work.</p>
            <Claim user={user} id="heroUsername" profile={profile} />
          </div>

          <div className="heroBottom">
            <ProfileCount paused={paused} />

            <a href="#how" className="howLink" onClick={scrollToHow}>
              See how it works
              <i className="fas fa-chevron-down" />
            </a>
          </div>
        </section>

        <MeetFraame paused={paused} />

        <div className="features">
          <Feature
            id="echo"
            label="Introducing Echo"
            title={<>Another version<br/>of you.</>}
            description="Your photo becomes an anime portrait with details drawn from your badge and interests. Show it on your profile or hide it from your dashboard."
            paused={paused}
          >
            {(active) => <EchoDemo active={active} />}
          </Feature>
          <Feature
            id="support"
            label="Direct UPI support"
            title={
              <>
                A little support.
                <br />
                Straight to you.
              </>
            }
            description="Add your UPI ID once. Visitors choose ₹10 to ₹1,000 and pay you directly in their app or scan a QR code. Fraame keeps no cut."
            paused={paused}
          >
            <SupportDemo />
          </Feature>
          <Feature
            id="ai"
            label="Expo AI"
            title={
              <>
                A few words.
                <br />A better introduction.
              </>
            }
            description="Tell us a little about yourself. AI can turn your interests, skills and ideas into a personal introduction. Edit it until it sounds like you."
            paused={paused}
          >
            {(active) => <AiAnimation active={active} />}
          </Feature>

          <Feature
            id="badges"
            label="Personal badges"
            title={
              <>
                Claim your
                <br />
                badge.
              </>
            }
            description="Developer, editor, traveller or something completely different. Give people a little clue about who you are."
            paused={paused}
          >
            {(active) => <BadgeAnimation active={active} />}
          </Feature>

          <Feature
            id="socials"
            label="Social connections"
            title={
              <>
                Find you
                <br />
                everywhere.
              </>
            }
            description="Bring Instagram, Snapchat, WhatsApp, Telegram, YouTube and your favourite platforms together in one place."
            paused={paused}
          >
            {(active) => <SocialAnimation active={active} />}
          </Feature>

          <Feature
            id="creators"
            label="Creators and businesses"
            title={
              <>
                Turn followers
                <br />
                into customers.
              </>
            }
            description="Take bookings, sell prints or promote a new video. Show your shop during opening hours or an app link on phones."
            paused={paused}
          >
            {(active) => <CreatorAnimation active={active} />}
          </Feature>

          <Feature
            id="music"
            label="Favourite song"
            title={
              <>
                Your page
                <br />
                has a sound.
              </>
            }
            description="Share the Spotify track you have on repeat. Sometimes a favourite song says more about you than a hundred words."
            paused={paused}
          >
            <SpotifyExample />
          </Feature>

          <Feature
            id="address"
            label="Personal address"
            title={
              <>
                Easy to remember.
                <br />
                Hard to forget.
              </>
            }
            description="Choose a short username that feels like yours. Say it out loud, add it to your Instagram bio or print it on a business card."
            paused={paused}
          >
            {(active) => <AddressAnimation active={active} />}
          </Feature>

          <Feature
            id="share"
            label="Sharing"
            title={
              <>
                One tap.
                <br />
                Anywhere.
              </>
            }
            description="Send your link through a chat, add it to your social profiles or let someone scan your personal QR code."
            paused={paused}
          >
            <SharingExample profile={profile} />
          </Feature>

          <Feature
            id="analytics"
            label="Profile analytics"
            title={
              <>
                See what
                <br />
                connects.
              </>
            }
            description="Understand what people enjoy about your page. Follow your views, link clicks, song opens, shares and Itin Score."
            paused={paused}
          >
            {(active) => <AnalyticsAnimation active={active} paused={paused} />}
          </Feature>

          <Feature
            id="discovery"
            label="Search and AI discovery"
            title={
              <>
                Be easier
                <br />
                to discover.
              </>
            }
            description="Give your name, work and social accounts one consistent public address. Help search engines and AI platforms understand who you are and what you do."
            paused={paused}
          >
            {(active) => (
              <DiscoveryAnimation
                active={active}
                username={profile || user.name}
              />
            )}
          </Feature>
        </div>

        <Highlights />

        <section className="finalSection" id="claim">
          <p className="kicker">Grow yourself. Grow together.</p>

          <h2>
            Your link.
            <br />
            Your world.
          </h2>

          <p className="finalDescription">
            Give everything you do one place to live.
          </p>

          <Claim user={user} id="bottomUsername" profile={profile} />
        </section>

        <ClearDevice />
        <Footer />

        <button
          className="motionButton"
          aria-label={paused ? "Resume animations" : "Pause animations"}
          aria-pressed={paused}
          onClick={() => setPaused((value) => !value)}
        >
          <i className={paused ? "fas fa-play" : "fas fa-pause"} />
        </button>
      </main>
    </>
  );
}

const CSS = `
*{
  box-sizing:border-box;
}

html{
  scroll-behavior:smooth;
  -webkit-text-size-adjust:100%;
}

body{
  margin:0;
  background:#fff;
  color:#151515;
  font-family:'DM Sans Variable',sans-serif;
  -webkit-font-smoothing:antialiased;
  -moz-osx-font-smoothing:grayscale;
}

.fraame{
  --purple:var(--toneAccent);
  --heading:'Plus Jakarta Sans Variable',sans-serif;
  --muted:#696669;
  --line:#eae8eb;
  width:100%;
  overflow:clip;
}

.fraame h1,
.fraame h2,
.fraame h3,
.fraame h4,
.fraame p{
  margin:0;
}

.fraame a{
  text-decoration:none;
  color:inherit;
}

.fraame button,
.fraame input{
  font:inherit;
  color:inherit;
}

.fraame button{
  border:0;
  background:none;
  padding:0;
  cursor:pointer;
}

.fraame button:disabled{
  opacity:.62;
  cursor:default;
}

.fraame button,
.fraame a{
  touch-action:manipulation;
  -webkit-tap-highlight-color:transparent;
}

.fraame button:focus-visible,
.fraame a:focus-visible{
  outline:2px solid #a17bc1;
  outline-offset:4px;
}

.fraame small{
  font-size:13px;
  color:#777;
}

.fraame ::selection{
  background:#eadcf8;
  color:#171717;
}

.hero{
  position:relative;
  isolation:isolate;
  overflow:hidden;
  min-height:100vh;
  min-height:100svh;
  display:flex;
  flex-direction:column;
  align-items:center;
  padding:0 23px;
  text-align:center;
}

.heroBackground{
  position:absolute;
  inset:0;
  z-index:-1;
  overflow:hidden;
  pointer-events:none;
  background:#faf5f9;
  animation:backgroundTone 32s ease-in-out infinite;
}

.heroBackground>div{
  position:absolute;
  border-radius:50%;
  pointer-events:none;
  transform:translateZ(0);
}

.cloudA{
  width:120%;
  height:108%;
  left:-50%;
  top:-45%;
  background:radial-gradient(
    ellipse,
    #d8c2ef,
    #e6d7f3 37%,
    transparent 71%
  );
  animation:cloudA 26s ease-in-out infinite alternate;
}

.cloudB{
  width:118%;
  height:108%;
  right:-45%;
  top:-47%;
  background:radial-gradient(
    ellipse,
    #f6c3aa,
    #f8d8ca 39%,
    transparent 71%
  );
  animation:cloudB 30s ease-in-out infinite alternate;
}

.cloudC{
  width:130%;
  height:95%;
  left:-12%;
  top:-22%;
  background:radial-gradient(
    ellipse,
    rgba(249,203,222,.48),
    transparent 68%
  );
  animation:cloudC 22s ease-in-out infinite alternate;
}

.cloudD{
  width:105%;
  height:88%;
  left:-38%;
  top:-30%;
  background:radial-gradient(
    ellipse,
    rgba(205,222,249,.5),
    transparent 69%
  );
  animation:cloudD 34s ease-in-out infinite alternate;
}

.heroBackground:after{
  content:"";
  position:absolute;
  inset:0;
  background:linear-gradient(
    180deg,
    transparent 12%,
    rgba(255,255,255,.15) 35%,
    rgba(255,255,255,.65) 58%,
    white 82%
  );
}

@keyframes backgroundTone{
  0%,100%{background:#faf4f8}
  33%{background:#f6f3fb}
  66%{background:#fcf5ee}
}

@keyframes cloudA{
  0%{transform:translate3d(0,0,0) scale(1)}
  50%{transform:translate3d(15%,7%,0) scale(1.08)}
  100%{transform:translate3d(31%,2%,0) scale(1.04)}
}

@keyframes cloudB{
  0%{transform:translate3d(0,0,0)}
  50%{transform:translate3d(-16%,8%,0)}
  100%{transform:translate3d(-32%,4%,0)}
}

@keyframes cloudC{
  0%{opacity:.45;transform:translateX(-10%)}
  100%{opacity:1;transform:translateX(19%)}
}

@keyframes cloudD{
  0%{opacity:.13;transform:translateX(0)}
  100%{opacity:.82;transform:translateX(45%)}
}

.heroMain{
  width:100%;
  max-width:650px;
  margin-top:clamp(165px,26svh,295px);
  display:flex;
  flex-direction:column;
  align-items:center;
}

.hero h1{
  font-family:var(--heading);
  font-size:clamp(82px,13.5vw,168px);
  font-weight:800;
  line-height:1.13;
  letter-spacing:-.095em;
  white-space:nowrap;
  padding-right:.09em;
  color:#101010;
}

.hero h1 span{
  display:inline-block;
  animation:letterWave 7s ease-in-out infinite;
}

@keyframes letterWave{
  0%,10%,25%,100%{
    transform:translateY(0);
  }
  17%{
    transform:translateY(-.055em);
  }
}

.tagline{
  font-size:clamp(17px,2vw,23px);
  color:#555;
  line-height:1.65;
  letter-spacing:-.035em;
  margin-top:25px!important;
}

.claimArea{
  width:100%;
  max-width:490px;
  margin-top:31px;
}

.claimForm{
  display:flex;
  align-items:center;
  width:100%;
  gap:7px;
  min-height:65px;
  background:rgba(255,255,255,.92);
  border:1px solid rgba(40,25,50,.10);
  border-radius:100px;
  padding:6px 6px 6px 22px;
  box-shadow:
    0 3px 8px rgba(30,20,40,.025),
    0 12px 32px rgba(40,25,50,.045);
  backdrop-filter:blur(16px);
  -webkit-backdrop-filter:blur(16px);
  transition:
    border-color .25s,
    box-shadow .25s,
    transform .25s;
}

.claimForm:focus-within{
  border-color:#bb9cd7;
  box-shadow:
    0 0 0 4px rgba(143,91,184,.055),
    0 12px 32px rgba(40,25,50,.04);
}

.claimForm.available{
  border-color:#ad8acd;
}

.claimForm.taken{
  border-color:#d79696;
}

.usernameInput{
  min-width:0;
  flex:1;
  display:flex;
  align-items:center;
  text-align:left;
}

.domain{
  white-space:nowrap;
  color:#787578;
  font-size:16px;
  letter-spacing:-.035em;
}

.usernameInput input{
  flex:1;
  width:100%;
  min-width:0;
  background:transparent;
  border:0;
  outline:0;
  padding:0;
  height:43px;
  font-size:16px;
  font-weight:600;
  color:#171717;
  letter-spacing:-.025em;
}

.usernameInput input::placeholder{
  color:#aaa;
  font-weight:400;
}

.usernameInput>i{
  flex-shrink:0;
  color:var(--purple);
  font-size:13px;
  margin-left:4px;
}

.claimForm.taken .usernameInput>i{
  color:#bd5353;
}

.claimButton{
  flex-shrink:0;
  min-width:109px;
  min-height:51px;
  padding:0 19px!important;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:8px;
  border-radius:100px;
  background:#151515!important;
  color:#fff!important;
  font-size:15px!important;
  font-weight:700!important;
  transition:transform .23s,background .23s;
}

.claimButton i{
  font-size:18px;
  transition:transform .25s;
}

.claimButton:hover{
  background:#2a292b!important;
}

.claimButton:hover i{
  transform:scale(1.15);
}

.claimButton:active{
  transform:scale(.94);
}

.claimStatus{
  min-height:23px;
  display:flex;
  justify-content:center;
  align-items:center;
  flex-wrap:wrap;
  gap:7px;
  margin-top:14px;
  color:#707070;
  font-weight:500;
  font-size:13px;
  line-height:1.5;
}

.claimStatus i{
  color:var(--purple);
  font-size:12px;
}

.claimStatus.available{
  color:#8153ad;
  font-weight:600;
}

.claimStatus.error,
.claimStatus.taken,
.claimStatus.reserved{
  color:#a64444;
}

.claimStatus button{
  text-decoration:underline;
}

.spinner{
  display:inline-block;
  width:15px;
  height:15px;
  border:2px solid #e6dbef;
  border-top-color:#8456ae;
  border-radius:50%;
  flex-shrink:0;
  animation:spin .75s linear infinite;
}

.spinner.white{
  border-color:#666;
  border-top-color:#fff;
}

@keyframes spin{
  to{transform:rotate(360deg)}
}

.suggestions{
  display:flex;
  justify-content:center;
  flex-wrap:wrap;
  gap:8px;
  margin-top:10px;
}

.suggestions button{
  padding:7px 12px;
  border:1px solid #e6dbee;
  border-radius:100px;
  color:#8053a8;
  font-size:12px;
  overflow-wrap:anywhere;
}

.ownerActions{
  display:flex;
  justify-content:center;
  align-items:center;
  flex-wrap:wrap;
  gap:20px;
  margin-top:30px;
  font-size:14px;
}

.ownerActions a:first-child{
  background:#171717;
  color:white;
  border-radius:100px;
  padding:16px 24px;
  font-weight:600;
}

.ownerActions a:last-child{
  color:var(--purple);
}

.heroBottom{
  display:flex;
  flex-direction:column;
  align-items:center;
  margin-top:auto;
  width:100%;
  padding-top:clamp(60px,10svh,115px);
  padding-bottom:max(26px,env(safe-area-inset-bottom));
}

.profileCount{
  min-height:82px;
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
}

.avatars{
  display:flex;
  justify-content:center;
  align-items:center;
  padding-left:7px;
  margin-bottom:10px;
}

.avatars span{
  width:31px;
  height:31px;
  border:2px solid white;
  border-radius:50%;
  display:grid;
  place-items:center;
  margin-left:-7px;
  font-size:11px;
  font-weight:700;
  animation:avatarMerge .6s ease both;
}

@keyframes avatarMerge{
  from{
    opacity:0;
    transform:translateX(16px) scale(.8);
  }
  to{
    opacity:1;
    transform:none;
  }
}

.countLine{
  display:flex;
  align-items:baseline;
  justify-content:center;
  gap:6px;
}

.countLine strong{
  font-size:19px;
  font-weight:800;
  letter-spacing:-.045em;
  font-variant-numeric:tabular-nums;
}

.countLine span{
  font-size:13px;
  color:#666;
}

.profileCount small{
  font-size:12px;
  color:#858585;
  margin-top:5px;
}

.howLink{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:9px;
  width:fit-content;
  margin-top:clamp(36px,6svh,68px);
  padding:10px 0;
  background:transparent!important;
  font-size:14px;
  font-weight:600;
  color:#737373!important;
  user-select:none;
}

.howLink i{
  font-size:11px;
  animation:downMotion 2.4s ease-in-out infinite;
}

@keyframes downMotion{
  50%{transform:translateY(4px)}
}

.fraame h2{
  font-family:var(--heading);
  font-size:clamp(37px,5vw,66px);
  font-weight:800;
  line-height:1.15;
  letter-spacing:-.063em;
  text-wrap:balance;
}

.fraame h3{
  font-family:var(--heading);
  font-size:26px;
  font-weight:800;
  line-height:1.3;
  letter-spacing:-.045em;
}

.kicker{
  font-size:15px;
  color:#8457a9;
  font-weight:600;
  line-height:1.5;
  margin-bottom:15px!important;
}

.meet{
  max-width:900px;
  margin:auto;
  padding:100px 23px 55px;
  text-align:center;
}

.meetText{
  max-width:680px;
  font-size:clamp(16px,1.7vw,19px);
  line-height:1.8;
  color:#646164;
  letter-spacing:-.018em;
  margin:22px auto 0!important;
}

.meetText+.meetText{
  margin-top:11px!important;
}

.story{
  width:100%;
  max-width:480px;
  height:430px;
  margin:20px auto 0;
  position:relative;
  display:grid;
  place-items:center;
  overflow:hidden;
  isolation:isolate;
}

.movingStory{
  position:relative;
  width:100%;
  height:100%;
  overflow:hidden;
  contain:layout paint;
}

.storyPaths{
  pointer-events:none;
  position:absolute;
  inset:0;
  width:100%;
  height:100%;
  overflow:visible;
}

.storyIntro,
.storyCore,
.storyAddress,
.storyDestination{
  position:absolute;
  top:50%;
  left:50%;
  transform:translate(-50%,-50%);
  opacity:0;
  pointer-events:none;
  will-change:transform,opacity;
}

.storyIntro{
  width:90%;
  max-width:355px;
  text-align:center;
}

.storyAvatar{
  width:86px;
  height:86px;
  display:grid;
  place-items:center;
  border-radius:50%;
  margin:0 auto 17px;
  font-family:var(--heading);
  font-size:32px;
  font-weight:800;
  border:3px solid #fff;
  box-shadow:0 0 0 1px #eae5ec;
}

.storyIntro h3{
  font-size:30px;
  letter-spacing:-.055em;
}

.storyBadge{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  border:1px solid;
  border-radius:100px;
  padding:7px 15px;
  font-size:13px;
  font-weight:600;
  margin-top:12px;
}

.storyIntro p{
  font-size:16px;
  color:#666;
  line-height:1.7;
  margin-top:16px;
}

.travellingIcon{
  position:absolute;
  top:0;
  left:0;
  display:grid;
  place-items:center;
  width:38px;
  height:38px;
  font-size:27px;
  line-height:1;
  opacity:0;
  pointer-events:none;
  will-change:transform,opacity;
  backface-visibility:hidden;
}

.travellingIcon i{
  position:static;
  display:block;
  text-align:center;
  line-height:1;
}

.storyCore{
  font-size:52px;
  display:grid;
  place-items:center;
  width:73px;
  height:73px;
  background:#fff;
  border-radius:50%;
}

.storyNote{
  position:absolute;
  bottom:5px;
  left:50%;
  transform:translateX(-50%);
  font-size:12px;
  color:#918994;
  opacity:0;
  letter-spacing:.02em;
  white-space:nowrap;
}

.storyAddress{
  font-size:clamp(24px,4.5vw,36px);
  letter-spacing:-.055em;
  white-space:nowrap;
  color:#888;
}

.storyAddress strong{
  font-weight:800;
  color:#171717;
}

.storyUnderline{
  width:145px;
  height:2px;
  margin:11px auto 0;
  border-radius:100px;
  opacity:.55;
}

.storyPlane{
  display:grid;
  place-items:center;
  position:absolute;
  top:0;
  left:0;
  width:44px;
  height:44px;
  font-size:33px;
  opacity:0;
  will-change:transform,opacity;
}

.storyDestination{
  display:flex;
  align-items:center;
  justify-content:center;
  gap:23px;
  font-size:29px;
}

.staticStory{
  width:100%;
  text-align:center;
}

.staticStory h3{
  font-size:27px;
}

.staticStory p{
  color:#777;
  margin-top:8px;
  font-size:15px;
}

.staticSocials{
  display:flex;
  align-items:center;
  justify-content:center;
  gap:20px;
  margin:23px 0;
  font-size:24px;
}

.staticStory strong{
  font-size:23px;
  font-weight:700;
  letter-spacing:-.045em;
}

.replay{
  display:inline-flex;
  justify-content:center;
  align-items:center;
  gap:8px;
  padding:10px!important;
  color:#8055a5!important;
  font-size:14px!important;
  font-weight:600!important;
}

.replay i{
  transition:transform .4s;
}

.replay:hover i{
  transform:rotate(180deg);
}

.features{
  width:100%;
  max-width:1140px;
  margin:auto;
  padding:0 38px;
}

.feature{
  display:grid;
  grid-template-columns:minmax(0,1fr) minmax(0,1fr);
  align-items:center;
  gap:85px;
  padding:90px 0;
  min-height:480px;
  scroll-margin-top:15px;
}

.feature:nth-child(even) .featureCopy{
  order:2;
}

.featureCopy,
.featureVisual{
  min-width:0;
}

.feature.entered .featureCopy{
  animation:sectionEnter .7s ease both;
}

.feature.entered .featureVisual{
  animation:sectionEnter .8s .08s ease both;
}

@keyframes sectionEnter{
  from{
    opacity:.15;
    transform:translateY(24px);
  }
  to{
    opacity:1;
    transform:none;
  }
}

.featureText{
  font-size:18px;
  color:#666;
  line-height:1.82;
  letter-spacing:-.018em;
  margin-top:22px!important;
  max-width:490px;
}

.featureVisual{
  min-height:270px;
  display:flex;
  align-items:center;
  justify-content:center;
}

.aiExample{
  width:100%;
  max-width:425px;
}

.aiExample>small,
.analyticsDemo>small,
.spotifyExample small{
  font-size:11px;
  font-weight:700;
  letter-spacing:.13em;
  color:#858185;
}

.aiPrompt{
  margin-top:10px!important;
  color:#666;
  font-size:19px;
  line-height:1.6;
  animation:sectionEnter .45s ease;
}

.aiWriting{
  display:flex;
  align-items:center;
  gap:10px;
  margin:25px 0;
  color:#8758b1;
  font-size:14px;
  font-weight:600;
}

.aiWriting i{
  font-size:20px;
  animation:wandMotion 2s ease-in-out infinite;
}

@keyframes wandMotion{
  50%{transform:rotate(-9deg) scale(1.12)}
}

.aiOutput{
  min-height:165px;
  font-size:21px;
  color:#272527;
  line-height:1.65;
  letter-spacing:-.025em;
}

.cursor{
  display:inline-block;
  width:2px;
  height:1em;
  background:#9568bc;
  margin-left:3px;
  vertical-align:middle;
  animation:blink .75s steps(1) infinite;
}

@keyframes blink{
  50%{opacity:0}
}

.badgeDemo{
  width:100%;
  text-align:center;
}

.badgeStage{
  min-height:95px;
  display:flex;
  align-items:center;
  justify-content:center;
}

.animatedBadge{
  display:inline-flex;
  justify-content:center;
  align-items:center;
  gap:11px;
  padding:14px 24px;
  max-width:100%;
  border:1.5px solid;
  border-radius:100px;
  font-size:22px;
  line-height:1.4;
  font-weight:700;
  letter-spacing:-.035em;
  animation:badgeEnter .5s cubic-bezier(.2,.8,.3,1) both;
}

@keyframes badgeEnter{
  from{
    transform:translateY(10px) scale(.91);
    opacity:0;
  }
  to{
    transform:none;
    opacity:1;
  }
}

.badgeTotal{
  font-size:17px;
  color:#555;
  margin:18px 0 8px;
}

.badgeTotal strong{
  font-size:22px;
  font-weight:800;
  color:#171717;
  letter-spacing:-.045em;
}

.socialWindow{
  width:100%;
  overflow:hidden;
  display:flex;
  flex-direction:column;
  gap:34px;
  padding:25px 0;
  mask-image:linear-gradient(
    90deg,
    transparent,
    black 12%,
    black 88%,
    transparent
  );
  -webkit-mask-image:linear-gradient(
    90deg,
    transparent,
    black 12%,
    black 88%,
    transparent
  );
}

.socialTrack{
  display:flex;
  width:max-content;
  animation:socialScroll 33s linear infinite;
}

.socialTrack:nth-child(2){
  animation-direction:reverse;
  animation-duration:38s;
}

.socialItem{
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  flex-shrink:0;
  width:105px;
  gap:10px;
}

.socialItem i{
  font-size:32px;
}

.socialItem span{
  font-size:12px;
  color:#777;
}

@keyframes socialScroll{
  from{transform:translate3d(0,0,0)}
  to{transform:translate3d(-50%,0,0)}
}

.creatorDemo{
  width:100%;
  text-align:center;
}

.promotion{
  min-height:210px;
  animation:sectionEnter .55s ease both;
}

.promotionIcon{
  width:83px;
  height:83px;
  border-radius:27px;
  display:grid;
  place-items:center;
  font-size:35px;
  margin:0 auto 23px;
}

.promotion h3{
  font-size:26px;
}

.promotion p{
  color:#777;
  font-size:15px;
  margin-top:9px;
}

.promotionControls{
  display:flex;
  align-items:center;
  justify-content:center;
  flex-wrap:wrap;
  gap:9px;
}

.promotionControls button{
  width:43px;
  height:43px;
  display:grid;
  place-items:center;
  border-radius:14px;
  font-size:18px;
  transition:.25s;
}

.promotionControls button:active{
  transform:scale(.9);
}

.spotifyExample{
  width:100%;
  text-align:center;
}

.spotifyLogo{
  display:block;
  font-size:72px;
  color:#171717;
  margin-bottom:20px;
}

.spotifyExample small{
  display:block;
}

.spotifyExample h3{
  font-size:39px;
  margin:7px 0;
}

.spotifyExample p{
  font-size:18px;
  color:#777;
}

.spotifyExample a{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:8px;
  margin-top:21px;
  color:#555;
  font-size:14px;
  font-weight:600;
}

.spotifyExample a i{
  font-size:11px;
}

.addressDemo{
  width:100%;
  text-align:center;
}

.addressDemo>span{
  display:block;
  color:#999;
  font-size:clamp(28px,4vw,40px);
  font-weight:500;
  letter-spacing:-.055em;
}

.addressDemo strong{
  display:block;
  font-family:var(--heading);
  font-size:clamp(42px,5.5vw,66px);
  font-weight:800;
  letter-spacing:-.07em;
  line-height:1.25;
  animation:nameChange .55s ease both;
}

@keyframes nameChange{
  from{
    opacity:0;
    transform:translateY(12px);
  }
  to{
    opacity:1;
    transform:none;
  }
}

.addressDemo a{
  display:inline-block;
  margin-top:21px;
  color:#8154a8;
  font-size:14px;
  font-weight:600;
}

.sharingDemo{
  width:100%;
  text-align:center;
}

.sharingDemo h3{
  font-size:25px;
  overflow-wrap:anywhere;
  user-select:all;
}

.shareIcons{
  display:flex;
  justify-content:center;
  align-items:center;
  gap:12px;
  margin:25px 0 18px;
}

.shareIcons button,
.shareIcons a{
  display:grid;
  place-items:center;
  width:51px;
  height:51px;
  border:1px solid #e7e7e7;
  border-radius:16px;
  font-size:22px;
  transition:transform .22s;
}

.shareIcons button:hover,
.shareIcons a:hover{
  transform:translateY(-4px);
}

.analyticsDemo{
  width:100%;
  max-width:390px;
}

.analyticsDemo h3{
  font-size:46px;
  margin-top:10px;
  letter-spacing:-.065em;
  animation:sectionEnter .45s ease;
}

.analyticsDemo p{
  font-size:15px;
  color:#777;
}

.chart{
  display:flex;
  align-items:flex-end;
  width:100%;
  height:140px;
  gap:8px;
  border-bottom:1px solid #eee;
  margin:25px 0 22px;
}

.chart span{
  flex:1;
  border-radius:6px 6px 0 0;
  background:#ddceed;
  transform-origin:bottom;
  transition:transform .8s cubic-bezier(.2,.75,.25,1);
}

.chart span:nth-last-child(-n+3){
  background:#a580c6;
}

.chartControls{
  display:flex;
  justify-content:space-between;
  align-items:center;
  gap:8px;
}

.chartControls button{
  padding:8px 0;
  font-size:14px;
  color:#777;
}

.chartControls button[aria-pressed=true]{
  color:var(--toneAccent);
  font-weight:700;
}

.discoveryDemo{
  width:100%;
  max-width:390px;
}

.engineName{
  display:flex;
  align-items:center;
  justify-content:center;
  min-height:62px;
  font-size:34px;
  font-weight:800;
  letter-spacing:-.055em;
  animation:sectionEnter .5s ease both;
}

.googleLogo{
  font-size:43px;
  letter-spacing:-.065em;
  font-weight:600;
}

.searchField{
  display:flex;
  align-items:center;
  gap:13px;
  min-height:53px;
  padding:15px 19px;
  border:1px solid #e3e3e3;
  border-radius:100px;
  background:white;
  box-shadow:0 3px 12px rgba(0,0,0,.04);
  margin:18px 0 24px;
  font-size:16px;
  color:#333;
}

.searchField i{
  font-size:15px;
  color:#999;
}

.searchField>span{
  min-width:0;
  overflow-wrap:anywhere;
}

.searchResult{
  opacity:0;
  transform:translateY(8px);
  transition:opacity .5s,transform .5s;
  min-height:157px;
}

.searchResult.show{
  opacity:1;
  transform:none;
}

.resultSource{
  display:flex;
  align-items:center;
  gap:11px;
}

.resultSource>span{
  display:grid;
  place-items:center;
  width:35px;
  height:35px;
  flex-shrink:0;
  background:#191919;
  color:white;
  border-radius:50%;
  font-family:var(--heading);
  font-size:18px;
  font-weight:800;
}

.resultSource b{
  font-weight:500;
  font-size:14px;
  display:block;
}

.resultSource small{
  display:block;
  color:#777;
  font-size:12px;
  overflow-wrap:anywhere;
}

.searchResult h4{
  font-size:20px;
  color:#2655ac;
  font-weight:500;
  margin:11px 0 7px;
  letter-spacing:-.025em;
  overflow-wrap:anywhere;
}

.searchResult p{
  color:#666;
  font-size:14px;
  line-height:1.65;
  overflow-wrap:anywhere;
}

.resultNote{
  display:block;
  text-align:center;
  font-size:11px!important;
  color:#888!important;
  margin-top:14px;
}

.highlights{
  width:100%;
  max-width:1100px;
  text-align:center;
  margin:auto;
  padding:100px 25px 65px;
}

.highlightDescription{
  max-width:560px;
  margin:23px auto 0!important;
  font-size:18px;
  line-height:1.8;
  color:#666;
}

.highlightGrid{
  display:grid;
  grid-template-columns:repeat(4,minmax(0,1fr));
  gap:28px;
  margin:55px 0 35px;
}

.highlightItem{
  text-align:center;
}

.highlightItem.entered{
  animation:sectionEnter .65s ease both;
}

.highlightItem>i{
  display:block;
  color:#885ab2;
  font-size:28px;
  margin-bottom:17px;
}

.highlightItem h3{
  font-size:20px;
  letter-spacing:-.04em;
}

.highlightItem p{
  font-size:14px;
  color:#777;
  line-height:1.65;
  margin-top:8px;
}

.highlights>small{
  max-width:450px;
  display:block;
  margin:auto;
  line-height:1.65;
}

.finalSection{
  display:flex;
  flex-direction:column;
  align-items:center;
  text-align:center;
  padding:120px 22px 95px;
}

.finalSection h2{
  font-size:clamp(62px,9vw,118px);
  line-height:1.07;
  font-weight:800;
  letter-spacing:-.075em;
}

.finalDescription{
  color:#777;
  font-size:19px;
  line-height:1.65;
  margin-top:25px!important;
}

.footer{
  max-width:1080px;
  margin:auto;
  padding:0 27px 40px;
}

.footerBrand{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:14px;
  padding:25px 0;
  border-top:1px solid var(--line);
}

.footerBrand>a{
  font-family:var(--heading);
  font-size:32px;
  font-weight:800;
  letter-spacing:-.085em;
}

.footerBrand>span{
  color:#777;
  font-size:14px;
}

.footerColumns{
  display:grid;
  grid-template-columns:repeat(3,minmax(0,1fr));
  gap:20px;
  padding:23px 0;
  border-top:1px solid var(--line);
  border-bottom:1px solid var(--line);
}

.footerColumns>div{
  display:flex;
  flex-direction:column;
  align-items:flex-start;
  gap:13px;
}

.footerColumns h4{
  font-size:15px;
  font-weight:700;
  margin-bottom:3px;
}

.footerColumns a{
  font-size:14px;
  color:#777;
  transition:color .2s;
}

.footerColumns a:hover{
  color:#171717;
}

.footerCredit{
  padding:28px 0 15px;
  text-align:center;
}

.footerCredit p{
  font-size:14px;
  color:#777;
  line-height:1.6;
}

.footerCredit p a{
  color:#171717;
  font-weight:700;
}

.footerCredit small{
  display:block;
  font-size:12px;
  margin-top:8px;
  color:#929292;
}

.motionButton{
  position:fixed;
  z-index:20;
  right:17px;
  bottom:max(17px,env(safe-area-inset-bottom));
  display:grid;
  place-items:center;
  width:38px;
  height:38px;
  border-radius:50%;
  border:1px solid #e6e6e6!important;
  background:rgba(255,255,255,.93)!important;
  backdrop-filter:blur(12px);
  -webkit-backdrop-filter:blur(12px);
  color:#777!important;
  font-size:12px!important;
  transition:transform .2s;
}

.motionButton:active{
  transform:scale(.9);
}

.fraame.paused *,
.fraame.paused *:before,
.fraame.paused *:after{
  animation:none!important;
  transition:none!important;
}

.fraame.paused .spinner{
  animation:spin .75s linear infinite!important;
}

@media(max-width:950px){
  .features{
    padding:0 28px;
  }

  .feature{
    gap:45px;
    padding:75px 0;
  }

  .featureText{
    font-size:17px;
  }

  .promotionControls{
    gap:6px;
  }

  .promotionControls button{
    width:37px;
    height:37px;
  }
}

@media(max-width:760px){
  .hero{
    padding:0 21px;
  }

  .heroMain{
    margin-top:clamp(155px,26svh,245px);
  }

  .hero h1{
    font-size:clamp(76px,20.2vw,108px);
    letter-spacing:-.093em;
  }

  .tagline{
    font-size:17px;
    margin-top:23px!important;
    line-height:1.65;
  }

  .claimArea{
    max-width:420px;
    margin-top:28px;
  }

  .claimForm{
    min-height:58px;
    padding:5px 5px 5px 16px;
    gap:6px;
  }

  .domain{
    font-size:15px;
  }

  .usernameInput input{
    height:42px;
    font-size:16px;
  }

  .claimButton{
    min-width:88px;
    min-height:46px;
    padding:0 14px!important;
    font-size:14px!important;
    gap:6px;
  }

  .claimButton i{
    font-size:17px;
  }

  .claimStatus{
    font-size:12px;
    margin-top:13px;
  }

  .heroBottom{
    padding-top:clamp(55px,9svh,90px);
    padding-bottom:max(25px,env(safe-area-inset-bottom));
  }

  .avatars span{
    width:29px;
    height:29px;
    font-size:10px;
  }

  .countLine strong{
    font-size:18px;
  }

  .countLine span{
    font-size:12px;
  }

  .profileCount small{
    font-size:11px;
  }

  .howLink{
    margin-top:clamp(35px,6svh,65px);
    font-size:13px;
  }

  .fraame h2{
    font-size:clamp(34px,8.8vw,45px);
    line-height:1.16;
    letter-spacing:-.06em;
  }

  .kicker{
    margin-bottom:14px!important;
    font-size:14px;
  }

  .meet{
    padding:80px 21px 35px;
  }

  .meetText{
    font-size:16px;
    line-height:1.8;
    margin-top:19px!important;
  }

  .meetText+.meetText{
    margin-top:11px!important;
  }

  .story{
    width:100%;
    height:365px;
    margin-top:15px;
  }

  .storyAvatar{
    width:75px;
    height:75px;
    font-size:29px;
  }

  .storyIntro h3{
    font-size:27px;
  }

  .storyIntro p{
    font-size:15px;
    max-width:290px;
    margin:16px auto 0;
  }

  .travellingIcon{
    font-size:24px;
    width:34px;
    height:34px;
  }

  .storyCore{
    width:62px;
    height:62px;
    font-size:44px;
  }

  .storyAddress{
    font-size:clamp(24px,6.8vw,30px);
  }

  .storyDestination{
    font-size:25px;
    gap:19px;
  }

  .storyPlane{
    font-size:30px;
  }

  .replay{
    font-size:13px!important;
  }

  .features{
    max-width:570px;
    padding:0 22px;
  }

  .feature{
    display:flex;
    flex-direction:column;
    align-items:stretch;
    min-height:0;
    gap:34px;
    padding:65px 0;
  }

  .feature:nth-child(even) .featureCopy{
    order:0;
  }

  .featureText{
    margin-top:19px!important;
    font-size:16px;
    line-height:1.8;
  }

  .featureVisual{
    min-height:210px;
  }

  .aiPrompt{
    font-size:17px;
  }

  .aiWriting{
    margin:23px 0;
  }

  .aiOutput{
    min-height:170px;
    font-size:18px;
    line-height:1.7;
  }

  .badgeStage{
    min-height:82px;
  }

  .animatedBadge{
    font-size:20px;
    padding:13px 22px;
  }

  .badgeTotal{
    margin-top:16px;
    font-size:16px;
  }

  .socialItem{
    width:90px;
  }

  .socialItem i{
    font-size:29px;
  }

  .socialItem span{
    font-size:11px;
  }

  .socialWindow{
    gap:30px;
  }

  .promotion{
    min-height:195px;
  }

  .promotion h3{
    font-size:24px;
  }

  .promotionControls{
    gap:6px;
  }

  .promotionControls button{
    width:39px;
    height:39px;
    font-size:17px;
  }

  .spotifyLogo{
    font-size:65px;
  }

  .spotifyExample h3{
    font-size:35px;
  }

  .addressDemo strong{
    font-size:47px;
  }

  .sharingDemo h3{
    font-size:23px;
  }

  .chart{
    height:120px;
    gap:7px;
  }

  .analyticsDemo h3{
    font-size:42px;
  }

  .engineName{
    font-size:31px;
  }

  .googleLogo{
    font-size:39px;
  }

  .searchResult h4{
    font-size:19px;
  }

  .highlights{
    padding:75px 22px 40px;
  }

  .highlightDescription{
    font-size:16px;
    line-height:1.75;
  }

  .highlightGrid{
    grid-template-columns:repeat(2,minmax(0,1fr));
    gap:35px 20px;
    margin:43px 0 32px;
  }

  .highlightItem h3{
    font-size:18px;
  }

  .highlightItem p{
    font-size:13px;
  }

  .highlightItem>i{
    font-size:25px;
  }

  .finalSection{
    padding:90px 21px 72px;
  }

  .finalSection h2{
    font-size:clamp(55px,14vw,78px);
    line-height:1.07;
    letter-spacing:-.075em;
  }

  .finalDescription{
    font-size:16px;
    margin-top:23px!important;
  }

  .footer{
    padding:0 21px 48px;
  }

  .footerBrand{
    padding:22px 0;
  }

  .footerBrand>a{
    font-size:29px;
  }

  .footerBrand>span{
    font-size:12px;
    text-align:right;
  }

  .footerColumns{
    gap:12px;
    padding:22px 0;
  }

  .footerColumns h4{
    font-size:14px;
  }

  .footerColumns a{
    font-size:13px;
  }

  .footerCredit p{
    font-size:13px;
  }

  .footerCredit small{
    font-size:11px;
  }

  .motionButton{
    width:36px;
    height:36px;
    right:13px;
    bottom:max(15px,env(safe-area-inset-bottom));
  }
}

@media(max-width:365px){
  .hero{
    padding:0 15px;
  }

  .heroMain{
    margin-top:23svh;
  }

  .hero h1{
    font-size:clamp(68px,20vw,77px);
  }

  .tagline{
    font-size:15px;
  }

  .claimForm{
    padding-left:13px;
    gap:4px;
  }

  .domain{
    font-size:14px;
  }

  .claimButton{
    min-width:77px;
    padding:0 10px!important;
    font-size:13px!important;
  }

  .claimButton i{
    font-size:15px;
  }

  .claimStatus{
    font-size:11px;
  }

  .travellingIcon{
    font-size:22px;
  }

  .story{
    height:330px;
  }

  .promotionControls button{
    width:34px;
    height:34px;
  }

  .animatedBadge{
    font-size:18px;
    padding:12px 18px;
  }

  .footerColumns a{
    font-size:12px;
  }

  .finalSection h2{
    font-size:50px;
  }
}

@media(max-height:700px){
  .heroMain{
    margin-top:18svh;
  }

  .heroBottom{
    padding-top:35px;
    padding-bottom:20px;
  }

  .howLink{
    margin-top:25px;
  }
}

@media(prefers-reduced-motion:reduce){
  html{
    scroll-behavior:auto;
  }
}

.storyIntro h3,.storyIntro p,.storyIntro .storyAvatar,.storyIntro .storyBadge{animation:meetEnter .48s cubic-bezier(.2,.7,.25,1) both}
.storyIntro p{animation-delay:.44s}
.storyIntro .storyAvatar{animation-delay:.92s}
.storyIntro .storyBadge{animation-delay:1.2s}
.storyAvatar{overflow:hidden}
@keyframes meetEnter{from{transform:translateY(11px) scale(.92);opacity:0}to{opacity:1;transform:none}}
.movingStory .travellingIcon{height:auto;width:auto;gap:4px;text-shadow:0 1px 3px white;font-size:clamp(20px,5vw,26px)}
.travellingIcon small{font-size:clamp(10px,2.5vw,12px);font-weight:700;white-space:nowrap;letter-spacing:-.02em}
.storyNote{font-weight:600}
@media(prefers-reduced-motion:reduce){.storyIntro *{animation:none!important}}

.moodDemo{width:100%;text-align:center}
.moodDemo>div{height:240px;display:flex;flex-direction:column;justify-content:center;gap:10px;animation:meetEnter .42s both}
.moodDemo strong{font:800 clamp(42px,6vw,66px)/1.2 var(--heading);letter-spacing:-.07em}
.moodDemo span{font-size:14px}
.moodDemo nav{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}
.moodDemo nav button{width:clamp(30px,9vw,42px);height:auto;aspect-ratio:1;border:none;border-radius:50%;cursor:pointer}
.moodDemo nav button[aria-pressed=true]{outline:1px solid;outline-offset:3px}
.sharingDemo .shareIcons{flex-wrap:wrap}
.weave{max-width:620px;width:100%;margin:26px auto 0;text-align:center;isolation:isolate}
.strand{height:366px;position:relative;overflow:hidden;display:flex;align-items:center;flex-direction:column;justify-content:center;gap:30px;background:radial-gradient(ellipse 52% 48% at 50% 46%,var(--wash),transparent)}
.weavePerson{width:100%;max-width:340px;display:flex;flex-direction:column;align-items:center;gap:9px}
.weavePerson>div{width:84px;height:84px;border:3px solid white;box-shadow:0 9px 24px #29143712;border-radius:50%}
.weavePerson h3{font:800 33px/1 var(--heading);letter-spacing:-.065em}
.weavePerson p{padding:0 12px;font-size:16px;line-height:1.5;color:#49414e;text-wrap:balance}
.stream{position:absolute;inset:0;overflow:hidden;mask-image:linear-gradient(90deg,transparent,black 12% 88%,transparent);pointer-events:none}
.stream svg{position:absolute;top:40%;left:0;width:100%;height:46%;color:var(--tone);opacity:0}
.stream>span{display:grid;place-items:center;gap:6px;position:absolute;left:0;top:0;width:90px;opacity:0;transform:translate(-50%,-50%)}
.stream i{font-size:29px;text-shadow:0 3px 10px white}
.stream b{font-size:13px;white-space:nowrap;color:#312937}
.resolve{font-size:clamp(21px,5vw,32px);font-weight:500;color:#695f6d;letter-spacing:-.045em;display:flex;align-items:center;gap:10px}
.resolve b,.resolve i,.sendIt{color:var(--tone)}
.strand>.sendIt{position:absolute;top:46%;left:45%;font-size:36px;opacity:0}
.tickLine{position:absolute;bottom:0;width:100%;height:2px;background:var(--tone);opacity:0;transform-origin:left}
.weaveControls{display:flex;align-items:center;justify-content:center;gap:10px;padding-top:15px}
.weaveControls button{padding:10px 14px;font-weight:600;font-size:14px;background:transparent;border:0;border-radius:30px;color:#655d69;cursor:pointer}
.weaveControls button[aria-pressed=true]{background:var(--wash);color:var(--tone)}
.weaveControls button:last-child{margin-left:12px}
.running .tickLine{opacity:.28;animation:passTime 12s linear infinite}
.running .weavePerson{animation:foldIn 12s both}
.running .weavePerson>*{animation:weaveIn .58s both}
.running .weavePerson p{animation-delay:.38s}
.running .weavePerson>div{animation-delay:.86s}
.running .stream svg{animation:thinLine 12s both}
.running .stream>span{animation:weavePath 3.9s linear calc(2.25s + var(--i)*.68s) both}
.running .resolve{position:absolute;top:44%;animation:joinName 12s both}
.running .sendIt{animation:flyOut 12s both}
@keyframes passTime{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes weaveIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes foldIn{0%,15%{transform:none}26%,52%{transform:translateY(-89px) scale(.84);opacity:1}66%,100%{transform:translateY(2px) scale(.15);opacity:0}}
@keyframes thinLine{0%,18%,73%,100%{opacity:0}30%,60%{opacity:.29;stroke-dashoffset:-45}}
@keyframes weavePath{
 0%{left:-15%;top:65%;opacity:0}
 12%{left:5%;top:57%;opacity:1}
 24%{left:23%;top:52%}
 35%{left:40%;top:54%}
 50%{left:62%;top:62%}
 61%{left:80%;top:66%}
 70%{left:89%;top:63%;opacity:1}
 80%{left:85%;top:52%;opacity:.7;transform:translate(-50%,-50%) scale(.64)}
 100%{left:50%;top:48%;opacity:0;transform:translate(-50%,-50%) scale(.05)}
}
@keyframes joinName{0%,65%{opacity:0;transform:scale(.45)}73%,89%{opacity:1;transform:none}93%,100%{opacity:0;transform:scale(.15)}}
@keyframes flyOut{0%,89%{opacity:0;transform:scale(.2)}93%{opacity:1;transform:scale(1)}100%{opacity:0;transform:translate(190px,-135px) rotate(12deg)}}


.cast,.deviceTools{display:flex;justify-content:center;align-items:center;gap:8px;flex-wrap:wrap;margin:24px auto 0}
.cast button,.sceneReplay,.deviceTools button,.deviceTools a{border:0;border-radius:28px;background:#f2f4f8;font:600 14px/1.4 "DM Sans Variable",sans-serif;padding:12px 18px;cursor:pointer;color:#34383d}
.cast button{display:flex;align-items:center;gap:9px;padding:6px 16px 6px 7px}
.cast svg{width:32px;height:32px}
.cast button[aria-pressed=true]{background:#19202a;color:white}
.deviceTools{margin:0 auto 32px}.deviceTools small{width:100%;text-align:center}
.streamScene{position:relative;width:min(100%,475px);height:432px;margin:26px auto 0;isolation:isolate;overflow:clip}
.storyFace{display:grid;justify-content:center;justify-items:center;line-height:1.25}
.storyFace svg{width:76px;height:76px;margin-bottom:7px}
.storyFace b{font-size:24px;letter-spacing:-.05em}
.storyFace small{font-size:13px;color:var(--tone);font-weight:600}
.streamScene .storyNote{position:static;transform:none;opacity:1;white-space:normal;letter-spacing:0;margin:9px auto!important;max-width:38ch;line-height:1.4;font-size:14px;color:#454a54;text-wrap:balance}
.strands,.tracksMap{position:absolute;inset:233px 0 auto;width:100%;height:142px}
.tracksMap{color:var(--tone);opacity:.21;z-index:-1}
.strands{display:flex}
.strands>div{width:20%;height:50px;display:grid;justify-items:center;align-content:start}
.strands span{display:grid;place-items:center;height:42px;width:42px;border-radius:50%;background:white;box-shadow:0 2px 12px #18223712;font-size:22px}
.strands small{font-size:clamp(9px,2.55vw,12px);font-weight:600;background:white;padding:4px 1px;line-height:1.2}
.storyLink,.streamScene .storyPlane{display:flex;justify-content:center;align-items:center;gap:10px;position:absolute;bottom:18px;left:50%;translate:-50% 0;color:var(--tone);background:var(--tint);border-radius:40px;padding:14px 24px;font-weight:680;letter-spacing:-.035em;font-size:20px;white-space:nowrap}
.streamScene .storyPlane{top:auto;bottom:18px;padding:0;opacity:0;background:none;font-size:37px}
.sceneReplay{color:#596174;background:none}
.sceneReplay i{margin-right:6px}
@media(prefers-reduced-motion:no-preference){
.streaming .storyFace,.streaming .storyNote,.streaming .strands>div,.streaming .tracksMap,.streaming .storyLink,.streaming .storyPlane{animation:faceDrop 9s cubic-bezier(.22,.65,.25,1) infinite both}
.streaming .storyNote{animation-delay:.25s}
.streaming .strands>div{animation-name:floatLane;animation-delay:calc(.6s + var(--lane)*.18s)}
.streaming .tracksMap{animation-name:drawRoutes;stroke-dasharray:250}
.streaming .storyLink{animation-name:foldAddress}
.streaming .storyPlane{animation-name:sendAddress}
}
@keyframes faceDrop{0%,64%,100%{opacity:0;transform:translateY(12px)}8%,48%{opacity:1;transform:none}62%{transform:translateY(170px) scale(.24);opacity:0}}
@keyframes floatLane{0%{opacity:0;transform:translateY(-18px)}7%,38%{opacity:1;transform:none}45%{transform:translateY(42px);opacity:1}56%,100%{transform:translate(var(--dx),135px) scale(.15);opacity:0}}
@keyframes drawRoutes{0%,22%{opacity:0;stroke-dashoffset:250}44%,55%{opacity:.23;stroke-dashoffset:0}69%,100%{opacity:0}}
@keyframes foldAddress{0%,56%{opacity:0;transform:scale(.45)}66%{opacity:1;transform:none}73%,86%{opacity:1;transform:translateY(-135px) scale(1.05)}91%,100%{opacity:0;transform:translateY(-135px) scale(.2)}}
@keyframes sendAddress{0%,88%{opacity:0;transform:translateY(-135px) scale(.2)}92%{opacity:1;transform:translateY(-135px)}100%{opacity:0;transform:translate(155px,-316px) rotate(12deg)}}

.cast{display:grid;grid-template-columns:repeat(4,max-content)}
@media(max-width:520px){.cast{grid-template-columns:repeat(2,1fr);max-width:270px}.cast button{border-radius:14px}}
.demoPay{text-align:center;width:100%;padding:26px 0}.demoPay strong{display:block;font-size:60px;letter-spacing:-.06em;animation:paymentRise .35s both}
.demoPay button,.demoPay a{display:inline-block;font:inherit;font-weight:600;font-size:14px;padding:12px 13px;margin:3px;border-radius:12px;border:0;cursor:pointer;background:#f6f3f1;color:#382822}
.demoPay button[aria-pressed=true]{background:#292428;color:white}.demoPay a{background:none;text-decoration:underline;text-underline-offset:5px;margin-top:14px}
@keyframes paymentRise{from{opacity:.3;transform:translateY(7px)}}

.echoDemo{position:relative;width:min(100%,350px);padding:10px 0 34px;mix-blend-mode:multiply;text-align:center}
.echoDemo img{display:block;width:94%;margin:auto;mix-blend-mode:multiply;mask-image:linear-gradient(black 90%,transparent);-webkit-mask-image:linear-gradient(black 90%,transparent)}
.echoHalo{position:absolute;inset:7% 1% 12%;border-radius:52% 48% 45% 55%;background:linear-gradient(135deg,#e2daff,#ffe5d9);z-index:-1}
.echoDemo small{position:absolute;bottom:2px;left:0;width:100%;font-weight:650;font-size:13px}
.echoTrace{position:absolute;left:5%;width:90%;height:2px;opacity:0;background:linear-gradient(90deg,transparent,#fff,transparent)}
@media(prefers-reduced-motion:no-preference){
.echoDemo.showing img{animation:drawEcho 1.4s ease both,floatEcho 5s 1.4s infinite ease-in-out}
.echoDemo.showing .echoTrace{animation:traceLine 1.4s ease both}
@keyframes drawEcho{from{clip-path:inset(0 0 100%);opacity:.15}to{clip-path:inset(0);opacity:1}}
@keyframes floatEcho{50%{translate:0 -6px}}
@keyframes traceLine{0%{top:5%;opacity:0}35%,70%{opacity:.95}100%{top:90%;opacity:0}}
}
@keyframes warmEnter{from{opacity:0;translate:0 10px}to{opacity:1;translate:none}}
@media(prefers-reduced-motion:no-preference){
:is(.editor,.fraame) :is(button,a,i,svg){transition-property:transform,background-color,box-shadow,scale,translate,color;transition-duration:.24s}
:is(.editor,.fraame) :is(button,a):active{scale:.97}
@media(hover:hover){:is(.editor,.fraame) :is(button,a):hover :is(i,svg){translate:0 -2px;scale:1.06}}
}

.fraame{--purple:var(--toneAccent);--heading:"Sora Variable",sans-serif;--muted:var(--sub);--line:var(--edge);color:var(--toneInk);background:var(--surface)}
.fraame .heroBackground{background:var(--surface);animation:none}
.heroBackground .cloudA{background:radial-gradient(ellipse,var(--light),transparent 70%)}
.heroBackground .cloudB{background:radial-gradient(ellipse,var(--light),transparent 68%)}
.heroBackground .cloudC{background:radial-gradient(ellipse,var(--light),transparent 70%)}
.heroBackground .cloudD{background:radial-gradient(ellipse,var(--light),transparent 70%)}
.fraame .heroBackground:after{background:linear-gradient(transparent 8%,transparent 47%,var(--surface) 90%)}
.fraame .hero h1{color:var(--surface);-webkit-text-stroke:.038em var(--toneInk);paint-order:stroke fill;text-shadow:0 .035em var(--toneInk),0 .064em var(--toneInk),0 .095em var(--toneInk);letter-spacing:-.079em;line-height:1.24}
.fraame .hero h1 span{paint-order:stroke fill}
.fraame .tagline{color:var(--sub)}
.fraame .claimForm{border-color:var(--edge);box-shadow:0 7px 22px #5833150e}
.fraame .claimButton{background:var(--toneInk)!important}
.fraame .claimForm:focus-within{border-color:var(--toneAccent);box-shadow:0 0 0 4px #8c5e3017}
.fraame .featureCopy .kicker{color:var(--toneAccent)}
.fraame .featureCopy h2{letter-spacing:-.058em;text-wrap:balance}
@media(prefers-reduced-motion:no-preference){
.fraame .hero .tagline,.fraame .hero .claimArea,.fraame .hero .howLink,.fraame .feature.entered .featureCopy>*{animation:warmEnter .6s .08s backwards}
.fraame .hero .claimArea,.fraame .feature.entered .featureCopy h2{animation-delay:.17s}
.fraame .hero .howLink,.fraame .feature.entered .featureText{animation-delay:.26s}
}

`;
