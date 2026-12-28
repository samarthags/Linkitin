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

const BADGES = BADGE_GROUPS.flatMap(([icon, color, names]) =>
  names.split(",").map((name) => ({
    name,
    icon,
    color,
  })),
);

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
    if (name.length < 3 || RESERVED.includes(name)) {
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
    : name.length < 3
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

        {status === "short" && "Use at least 3 characters."}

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
  const [count, setCount] = useState(10943);

  const [display, setDisplay] = useState(null);

  const [offline, setOffline] = useState(true);
  const [received, setReceived] = useState(false);

  const previous = useRef(10943);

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

            <span>profiles created</span>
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
      <a href="/create">Enable on my page</a>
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
function MagicPrint({ active }) {
  const [edition, pick] = useState(0);
  const preview = PROFILES[edition];
  return (
    <div className="samplePrint">
      <div
        key={edition}
        style={{
          background: ["#20201f", "#243895", "#792f3e", "#483358"][edition],
        }}
      >
        <small>MAGIC　/　0{edition + 1}</small>
        <svg
          viewBox="-120 -120 240 240"
          aria-hidden="true"
          style={{ animationPlayState: active ? "running" : "paused" }}
        >
          {Array.from({ length: 46 }, (_, i) => (
            <ellipse
              key={i}
              cx={16 + edition * 3}
              rx={76 - i * 0.35}
              ry={36 + edition * 4}
              fill="none"
              stroke="currentColor"
              strokeWidth=".85"
              transform={"rotate(" + i * (4.8 + edition) + ")"}
            />
          ))}
        </svg>
        <strong>{preview.name}</strong>
        <small>fraa.me/{preview.username}</small>
      </div>
      <button onClick={() => pick((i) => (i + 1) % 4)}>↻ Remix print</button>
    </div>
  );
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
      setIndex((previous) => {
        const next = Math.floor(Math.random() * (BADGES.length - 1));

        return next >= previous ? next + 1 : next;
      });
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

  const name = username.length >= 3 ? username : "yourname";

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
            id="magic"
            label="Magic Studio"
            title={
              <>
                Your link, <br />
                in print.
              </>
            }
            description="Your username becomes a pattern. Remix the lines and colours, then save a poster with a QR code that opens your profile."
            paused={paused}
          >
            {(active) => <MagicPrint active={active} />}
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
            description="Understand what people enjoy about your page. Follow your views, link clicks, song opens, shares and Fraame score."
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

.samplePrint{text-align:center;width:100%;padding:14px}
.samplePrint>div{display:grid;width:min(245px,95%);margin:auto;color:ivory;text-align:left;padding:19px 20px;box-shadow:0 13px 21px #18141524;transform:rotate(-4deg)}
.feature .samplePrint small{font:11px monospace;color:#fff9ed}.samplePrint strong{font-size:36px;letter-spacing:-.06em}
.samplePrint svg{display:block;width:100%;animation:proofTurn 30s linear infinite}
.samplePrint button{margin-top:24px;padding:12px 20px;cursor:pointer;background:#f5f4f2;border:0;border-radius:10px;font:inherit;font-weight:600;color:#292929}
@keyframes proofTurn{to{transform:rotate(360deg)}}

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
