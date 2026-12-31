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

    <img loading="lazy" alt="A smiling developer balancing a tiny laptop on one sneaker" src="data:image/webp;base64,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"/>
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
            description="See yourself as a pocket-sized caricature. Add a badge for a personal touch, or use just your badge for an original character. Show it on your profile or hide it from your dashboard."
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
