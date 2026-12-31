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

    <img loading="lazy" alt="A cartoon red panda coding on a laptop" src="data:image/webp;base64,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"/>
    <span aria-hidden="true" className="echoTrace"/>
    <small>Echo mascot · Developer</small>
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
            description="Turn your photo into an illustrated portrait. Add a badge for a personal touch, or use just your badge for an original character. Show it on your profile or hide it from your dashboard."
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
            description="Start with a badge or a short note. Expo can turn it into an introduction in your own voice. Edit it until it sounds like you."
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

.echoDemo{position:relative;width:min(100%,344px);margin:auto;padding:10px 0 34px;text-align:center}
.echoDemo img{display:block;width:100%;height:auto;max-height:420px;object-fit:contain;margin:auto}
.echoDemo small{position:absolute;bottom:2px;left:0;width:100%;font-weight:650;font-size:13px}
.echoTrace{position:absolute;left:5%;width:90%;height:2px;opacity:0;background:linear-gradient(90deg,transparent,#fff,transparent)}
@media(prefers-reduced-motion:no-preference){
.echoDemo.showing img{animation:drawEcho 2.2s ease both,floatEcho 6s 2.2s infinite ease-in-out}
.echoDemo.showing .echoTrace{animation:traceLine 2.2s ease both}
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
