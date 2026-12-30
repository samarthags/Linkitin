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
    <img loading="lazy" alt="An illustrated designer with headphones and a sketchbook" src="data:image/webp;base64,UklGRrLqAABXRUJQVlA4IKbqAABwlAKdASpYAlgCPkUejESioaEjp1W7sHAIiU3fjPSYoGSbeQ/wP+5612QfRf6//IfuH/jveQ437Z/Y/37/N/8P/A+7v/x94vYnmxeb/un/R/yX+b/ab5v/8D/0f5b3b/1D/Xf+P/Kfv/9Av6w/9T/Hf5j9rPqp/3f2u9237r+oL+tf5v/1/6b9//mB/5P/t/2fu2/u3/J/9X+x/vnyBf1f/Jf+T8//jl9kD/U/93/5e4V/Vv9R/5/XW/b//l/KJ/Yv9z/+P+B/uP//9C/9S/x//s/03+x////j+gD/uf//2AP/F///YA/7Hsn9mf956PfmH8H/ofy8/xXqP5Z/XH8J/lP9n/f/26+3/8zyp9lX/D+zXsZ/KvvZ+d/vP7l/4X92vvn/V/9D/TflN6T/NP/e/y35P/IL+Tf0H/Of379v/8L+8/vG/7PcJW2/9f+09gj3d+vf6n/Jf6H/sf5n42fp/+f/l/VT+D/zX/O/N7/N/YD/QP63/pf8J+6X+K////O+NT/z+NP+O/4//h/3/5VfYJ/PP7X/sP8D/p//H/mP///+PyC/uf/F/o/9j+5XuV+l/+1/nf9d+132GfzP+t/7f+9f57/1f6H////T7z//P7lf3D/+vum/sL/3Pz//8hzJr2Aqc4Si2nw++QsQfDOX+II6rf9gl53ms9rJBvxQgc5aj8+20OuJQPIJr2Aqc4SibPA15kLpWY2yueii6yZJmwgsJJ+6dV90+W8tsDQPw6sz1rDU8WPGCf107zOpeLunu1XzpOBZwVObO5QPIJr2Aqc4Si2nui45acw/onsMaCTWedx+/+cNyFdOVWdXxyow6v6KvggELu7TW4mrGEi5PPqg/DJA5503zwTqQpsudsUcGasGw0KDIJr2Aqc4Si2n8Xz7EdIACRQfCZvGw6xtZk6DYV8HaMI/yFYgY/Q6zNjt1XxJ/gIE4T/yjmrvdlt345j8Rizinc1RioNSTEf4h7viNfbfY+9wWWRzIQsEwozuK2OeIoSXsGQTXsBU4RSNeWKr77lPGa2NfkIFYYU5QZeot8NP/SfjwhGuo92MJ6akKY7TKAZmnjXR6pk9NcgR0msomZ/1+Ht6+bDNqw8cNeciNYnkUxoYQoq//bKDDlyyVWGR1NKBNePnSFzl1E+g92Lk6CjrX4HonrAJ9g6kQ2jqKP5RGr0dkgZFi6Bzjq7vDfWBTM3axCeaAiRMNuIYKqOT9qq92wrCtZKRI5b0vuGstFfwf0CmCb27BI7OCPRh98fmZlg15cYr/FU2GRECx9tvZirW0GuwJWOX9X5FpXPpKLIi/xF44VaoESwuUtupD+7hUy4Gg17B+PIEbFc0B0LWXPLk3r2r+zVSrmgU4vFGQoalnn+Bpp1MbaCX86Mib5eyf6R8FWi9+NZmeO6OU+Mt63DNfDV3wjlJOIwjkIl40GBy4k1MBujYurwHt2abNqApkbkKVzZbZNn/52Z2/f2V87AxYx9VAjArvzweBmlDSZEwHlnRHIkXiuocja1gbAv43Enr//sOvRKBkFPbuuPHS4t/UNkV3X6wINWmOmZ9b79n5an/ceURx6+b73nPOvEKeC4Zz3Cwo/BV5nqXtoDHXGKt+OAHJ3VXvO38DycKWRzbsAVCa8iLQFH2QNRegc8/5WI/6H1hkxmCFD5PLXFBxGd/F0x2vBFi5a6Gm+8zfOpENiuociGxS+bf1LV1QsHibTy1gQnmi4efH/9M3hE25Kofkbj695M15K6NrZFZq0/opVps+ihMfyZY3ak0+XLhjyyc5MlmPW6XfI/AM3uukPsuf0bb+u6XPJHXLgBo/8g90CmTZ/fQ/leR8ZpFmu8bffz/SqNfIccQiNs4WRJ6uYiRhUr5eGZ3PgvwmODRSHupENi3/G8mWQjDh260TJPonu74d6LI+wK96ilz0X2yjIaYUTqUeylBCg167sOLGnqXD3fje0VsqPiWmPmenBfNVdwqaXwdu4OL6s+LAqn2IMKztBu9VImoVumMtS/PgdMXz3hJC9AdNrWFhJjcnNxE2HQ47KlD5bp9pjKzdRqGmM3kUYyxNlkFO8GgHb9JL1+uo/jBr9F+OZ4W0PnuQ+FAMxgWmwJJ0jXyhdrJE8g22eVhCt5k6w4v67aD0HnihRDwX6Si5CYNYyztsPRkgY76HyIl41w//4tJJpwfwgFb6NX4CKyBObAFoZbev41pwGvW92L+TZpnGD7xaV/UePC09nvHAlZjIAjjIl2wdEc32xIcFJt+++3TZpTBw11DSqIZ2a1l2g2UxlCzrXR2YzZtso7g55PN2Bj89kxib/1tPq6hiv/TstOj3J7Wg5x4n96DrHrYv7U/xKYGqWsWjWs/8T5l04scDfxtB+NdTHsD2eXeJFtvaHxGJY2lEMCJDEFXDqLlh103xjnbs4djrd/P7OdIe31Crhb60+C7I/trm96mK6rx1+uaqREXOndeff6M3qm1YvU6C+UOOAuyO71yWe4/GXIuCvlUKNe7qeEqLqOGPN/VnHvCbBIRnM+FUNo5vRaYOfcHeJ8V9zAe22FEhBdpFHvuG1F4MLRqQuSPa71+TBqilC9h0XDAbDiy9NE6S8DF2rualNAosh2KQwD0pFViUqULAynm1zSmDhqvdSNH/qRiCRNT22DFPpAB1lQfzIWFT9iJKd+A9pV2xyNNjm/EFDyqngkZH8lU+59i8ht8TWq+n+M94OfrxpVqlm8ef7b/bhs32VI+8rCfxxS3RbGrzPuYb/reoAHf0jO05q0lO6lps5RjK3ozS4WotgLFxqFwxV+/QLkv3JJF4FlMHDXYzqrxzelTlmZTGcD2EVzOWV7gi6MCtnPOJD8kDxq7xn4V+/5zxP0qmEv+9TRH9UljEIG0TJX5U+hN0+hQNQmTrPXi1BtrNimdOGWPqwMBd3acz6V5OOcuA1kyYT3p2Bm+zN1XYFbMB30NP4ORijhp2QO5Y0eP4wCMeT+kJAsDXsHUiIu+DqRqv5ca3GoUi/wUSzHTlrjdj/5+efa78iC39ulazdx6142WG2EWOea5mlJVHbFZs3RrI/7QBP2/SeCimHQyXpYpEC3yVa5iDdiGauWAx7zs1Bn87fjbs1aA9mx6kwLiYa6xzmzuT9Dh0eZrekfL2zRpSrnpopLX66j+MTWFhxrqeM/zgTD8iKdCjFzOrLw7hGf4ZUd48PzRtp8ac1b7krqwB+I+hWtXEsbJN6RN4487V/54ap8f4WKeDAbbnKhUX7wteRZzZUvO3tPJzD69VQVDEjm8Ebjoo+YuF8L2uKyE3B5W3pqh4wa9g/HjA1+29BO3KkWhMCelVwkdDjzfZhssriw/7/tU1FYGLG+putHfkJZmVoZ4qrWKqIKh4MRXN2SuaE6z8SMb7aLLd3UQLwg+lKvvj6yceCuGfbJA5MCQ6mxTgs8F0V3ngQhkLe9Hpgrqsty4t3LNyy5t9kieW/wCwDY7zZVFJkrHOYXsHUiIu+DqpuuUVTyx6P9j9fYIAyzOTsLbMBSZxpAFI8nZgj9Snz4XB0Tkc2CF+Bzn31r3es0GLGuTz9QwNG0NXjipXp3sCtW+TUnF2z2i9K85K+4bqGIaJMC+aIASAc3whGbrPcm+QtD80KdhSD1Be8zME57JbfMTjeMSbKGWars6onp7mwqKWNO/1FwdVmx69eS7/u0Nnl6xv8RB0foepaAhOPb/HxoRpwdITfkI/N2MkFOfsC0A2WCt7P2J6MvzVlGAgI13fBzmZGZZohl7uovK+OoNFpMT7QsqMbx2HQnAPzKDp3JDHsbs9iWdNBbtpv8P2Htfydi8w8rOdMuavnAnptGSVwEcSggfKHiuocjasGzIUSL2K6orqHCngVfUyvz/hlJ/dxjbtHoWBdIJ3K96+2MKApKx/zbR/bukNnl2osVzxnyHsqxgjHJQrtwQFZcIsQVorUbNaDJUHHrFFcUc+VAkQbZg/0e0xSZOwlghhn692fE9e7ZqeNn7bCRJcmuJz33BgYbYlmBihDQQ5seXauociGuQonkP7GyYm4jGrOX4dx19GSvPI46XV+poSBZdZ5NGR+flbxg519r+St9zONayd0wUXdeSj/IakaKVdMRGTnSzcS7rWoo6rgvo63NnpaL2AJtPohYPU1ZnrqGRsIUE4oETRl6drvS2wklHYFhNL/2h2C7DzZsXQs5JBLiJA3FU63MHpl6VKhRvpsJDtXUfxiafEqJCMqvmI+hhP2TLfPc0qowclAosZDW8xjPGI4CoaBUc8XAk8ufyeVEp19Ihp5vZCZfh6DVYEwCNBt8GLwtMIclm9bMpfxO1vK4t8SD0fXsPfNg1XXyPgiUIIStXczfyhaLDM6KC0oqugnyFQeDBp/6x68ghCAuRbxk4JPZ5u2PtNJjdq/I/sx2VzSqI2KIsB6Zq6WswQkWcHwpeQdR5vd6fxW0MFpaQ2SJN08fMe6QLxGwxDbhMY8RJD1tosNI5K28b40L4OMFl0CRgVb7wEkEYrLyQqxQjmBU05dqTt1RqeEKoSC7cGN98aBbo8n3Cfha3LkFXTqZpJ4GE6A2ZZVfHx97DAjlrSWrQ9M/i3OHhxBm40g17HjWGWWpDc62Zn/Z+7/rimY7WoYVQpOk+3pMlgkX92y8fa2N82yrChJJ3cHzy/iwAm2d9DHu/w85FFhSAD7s+ur22MrsJ+MpR6DuI+ZV75v6gqhgxNiDRlQBKV1GVARiUPwk/qstkXBDu7fYxdi9RFvNoaSQboqI1J18idt2V2OMRxcAFZsNybb71VP279cH0NIL/xyoD/t+VfBfAgfDo+2JNJJjLDOlENEEJ1k7rS/BiseYCpb8XbfROkWXhaPm7RbeBuAgD+o9a7Aq/6xoAlc42Re7v8qdN8BYY7iHfMpl9N/kPSlEYd+HA+XLa5zP4enI2+S8YAex16kA//jVtLUa4zucosyQAyYmCejvu8azmqiNorj/bBzFC+1MFwPBeXnLFpm6F02kDPXwnCOncNDR5dheKzO++2gRBN0GT1va/B/7JirbGf//+x5/y2JjGUQZUGLvKpzkjcsUPy6CHs0XwJtfCOVosaXu6qPKeZTN73eZSoyN33VBPO4rREeDBR9WpfbtDdFpuvkhjUCvjMB2YEbufkEs3rh+IAeMHDT0rS+8R9A4GYlmnqxqAO3258vA6Runc0gT7jxo7bw1hmfGubmZG7w6qftT8QF1SGICKkULVaQ3qH+ljcGNN0r25lBr2Dc5G+gQ7N66uyY/KrypgdysZTkzd07DZgu6ewKj6h9kpHH8eqs+Ebq+phFT/+7aKD6kYgiXC5HHQjbHnaN1m2tnqAppfS2p/yQ+k7FL1ODxv3w5djTjxEo+3BnnMrHMegg4PBDk2h+HUVwDGEDAVmAJiudRg4ieRdngn/+rf9UgrguB4Ad5fCyzN0/1D8ka0zfedoYCYQF4X4U2G4gcK4f9GQoAJx4ekX/0/EccDjGQ4k+oKnl6O5Cr5lRRVp6+5FY9K2cxymQ4/e9HYfVLFBdVtndAweUaCngeKFMfKYjkMAX0nk+SL/+1w38JF8ubJEX+6mzlMr8QcedpYBFg3e2kVetX3CIe828cT6Bu1bj0YlTWs/U99s3cNaLdTrUUxXlw5uA9wq1RS3/1HfJrsdAxZmt12g8zWcfuRhweI17Ks/CFPR9jgdJh5RwCZDIEZKnahtonpV6GuCoOXqRgMLZcqbkYWPkuyovQfw0Tm4Kzc7RKOwTbyubWV9ZiyDn3FDOs/3Bbiotnqqh3ZEz/u+hPYl0tBCuGuowUBmerf94EfvEftE7sfAOOUQeMwKp+SgNmaymvUM3p4P2CmJJscha6GYfhWB/1Fb8G4wgwJ7WdlCTZKGAYy+1ZjMDXeM6XBuAofgGNA7bHhyQ4uLM9GXIV6y6MI2GjqbhosFLWEoIp1my09zz8kVzlFmDAcfsqHqP0Ky9Xb8s4GLcNyhwHbpJSjnL8Sv9P6gvH9/DrNFj9TSAfaXmI1yj7d6vxB2fGMTNSA7G10EiolxUYjCWVJFdG9zyTc3jytTfHEOLOZcU3Jzxis3SWNh7ObpFfb/qyrVDwmAZIi/gGOv65ud9fVZJJx7fvDtKyL9sDKX4TmxgxJc7E7zkUJBvzGgjl+KVLNjhVVWJCU29as8NOHa6V08troThg1qcX0DKJvqu9rdwGZa63SaPyxz3H4zdHDV9k6w3/5Mm4hRekfKq+z3GDeL1V/2tyW+z6T67ASsmKKrjLyclOgBr++ddbRj7vie5E/XWtt9GHAXvCG3lc49sr0mHNAxb+ksGqbgtO21YX2Yascb2Oco0rNWLC4NXd90SQ0Vrxfvy4Sq6+7vNAVCm7stJUx/qFlnYHEwps6MkJ3Jrbl4rpM2KfND3ddsQk2hXhEPeGrK5RIYM83Ed1Rnwbz5c6GEuHGIMwvaTDe+OWuM2Fftd1HNKnpzy3+LrPN1CDuCp23mfWUA0wRASAu7WTu80lsh9Lvq7a6jZCymxVglYRvQLXU6eL2OO6w0/N1zoXB+S6Xu99kwNz2wLIwpZ48UEURXj2F9bLAHg3Jv5bEengRhgoFCi1E7DzUhhHMD+AxFS1GBAePe+poTiIUbb20en4AzMgZxl19pDqsExffepAjW2y7Ok/XqpN0UCFs5THc3exlg1EUCg9hnkdAQclpPfU6zxC5lG3tf/bl90xigfRhJpOMQASM4Frb0gxnmE4baeMkBL+Q6jXLIafMd3OZAE75KX6aYZn2vMu5jyGabwaKm7+lXN+Ke2S+elEUu0Co5c7DorhdIn2gYgeGqtrH0u3VZnjN6+21hzRGunENjiczscfFNjR0VlWqomwR5klZRPeMEhEliEHd8JQtzw/nmprWZlv7aJsxtBVgNlXUUlG20/lqodOr6gAsNhMmUilGgM82eB/aAfxwqMq/PMSmuHV+uvwG/bqbNECLWQ2YfVJ1p9HLyZ+BPh5zG0dj+SNsyuwx2C9dbxSGpJaRblv7d5q8iIMzctJwc1jvQm7P2dg+Vzx9KbFT2cU7bOSdKMMP71W7ZTwMH88zda0b23GYcIiN45m/Z1vjmj0ou5wlCwAA/v5Jo1kpNLdeuZHFpQjU50LdMSMol/N3vQSiohL1s/OjJR/vNDa4ib3Kbcy34kDD6Vfb4krdHW6ALchuDv2ezlfiIKoovNt9f7/JDs4NIciM0PUWjz3+sOe1kTO6bDUVU0F+XjTyvW3/J5lGJGYaU9F7+aC9DpmSf2ymyCwM7FAKqYWa8iNu0j/9ym/qXYxApENDe+JGeVxYdMRkVYaaqG96HfoXF0xxFzYXuAbpEtTBsI10QYzLumVrW2VX5wu+n6mZUTJUWb9j0XvlG7ESoBkb3L4/JZ6dJ9qw9HfBulDh3xwRHKML2i/Nfob7gJ1yGns1pPhwCxj7JWErzxvbR/QOv1Ql3wW/7W7xwf4nSB8qdV85yWNayuuTmZeCT0R+paRX0aDO+KcxAXtTg+t2o5lJVLHFR9sjmKGV3Kf+P0qxBZ/f69j0xAItYpskWKdqhM5iAmILbjUpclDbO8Qo5r81D5KhBaAAxFmFjW62ry7oH3KXAD07icNTuoK2q1r2E9MyudAae0m4ZtBJ6ljrFCuOXFzYYmyEl9ej2J92gcAcCt9KQCHAUs/SjmsK25979xdh7mcTsGiUTy+WdqsBOu0YHuAf5EbGHJIV/P81xd0+KmPg4Eh0198i8XD5/U3Oe0OhIEX6U+33XBGIwwRpoP/OVjgu2AINMY15NVyjqEzKXcD7W4pyYEe5tX2yvw5bTCYab/Q3ZHyIFg0TjkcgdkN3x6lKO0yzgAI1SpwzluOcIqLeVf0HHQ8Uo0GZ0Bjn96KrEMc+4gy5ppcItR8vh7X9QRX55DplSFCktVTeswkIYXExnwQ2Nyo/g7UTeDES2AF46XYRO/Qphg7YCVeQeZPXhrDsFngGNT6FhQuBoPLLPwsx/l074kIeRwkZvYKlHFRV6D3wiLW/g/jQag7scThYag3ZnmNH5o1t+NDkBl1qqzZqjnjWNcZQjRRdKGMMiGXdXuVJ4lB2JIWBLpqJCKqPH/0pZHYjsQwxd/s3s0ApRK5iX7kosdZZYI5Eugdy80gMGxLrz/T0RkFnC6LaBQmYPK3T+0mlv/GaRYQFC9CQIsoDf3j/1OpeTib5YlXGkk6gN2yTaX+U9vmnPm/szrQlz20ah1FDrZwWKm5JdMYDUy4Nw9k9S3oQIS7aS5KWnI+ykhxlayiEhEcQX6y3tKDcmYV8QCuqJc3rMePLxQLnmZSHgbgvpjHJflYuPRJTf1RQnTjAl3UfMxogCOC+ElJJK07gPG1X4MNqy99q3Iv5FzxcDUYQQO1elGt57GhqZN61UV4tM2CR7xeaTUdNH21XY8loiBaOHzqO8u5v9ugzlkXy29IU8EAGVyMiFtgxouo/MX9mLiCFP6f/C3sZlavDBhVsRXtySnLFNlu2VwdY5XDvNG5JvUhzjk//k8CwV6TjfxUO3jIzbcT8Vea1VwEl2dUqvE9NYUGKXVUqG9AH+hneO9buM7TA1IJrBhejrq0fckyV8GKMXoLfN32p9+Rvt1aBiZyjoTcRwPlnN+r72S1fIbCIJ0PFSHS2fXKOs1MK0X2rbm12Q/Ph4LseZEx4xvFFqaFJ2Sp/wsMwBeN9FVQpX4HcvYwGdfJEpiuShaJI1S5WMbyAhFn5mgkqqRxuRH9FTVXnC2JctnfL8IF+V2ZA4l1H3GEiIrzaauLGOpUtrH7p1EdGrXlyGfeqQjr8aQN/yUDZhF/c7CfjOFYk6RqvvCmi7EEQrqCZLk7QOdj8LsHOdVREBwORS5+rKqEH5rDwg3aSqr2XgN/V9kmSO+eYr5KWkdpqZt0VRAXn8Ilt3WosSAx4kvYzjOq6vxEi2m3Rp8OFeDVBOZTyxfDHoQGIkawUmHjro4a7F/Z8s/DferCrvADJqqlEHexiiNIpLcveagZPOxsSwDUv03PU3oPJndmjQMKN5SpcxgboiF5B/cq+PhUAg7Y4nQHGK2H7NF3hNO9B2rMX16fF4T2GWCXL8CgXxmYX/LBsKPGMcP+5oPc1GBkVVqXiHvqPJS9oqAKFUQZbmtwvwJKQsQ304Cwlmm0UigJxI/NgoGrR3WYcA0+qiGyUW4FJAel8QmLTzF4RQIMlsEOA39pBX/x2yUkUOusMDyX6XKy2cePeUD744+1F8fuPyufH/oS44YVTJwmQTS5u059PZfJaLIzignOzUcFlAUZzifb78yhXXdG5X+jxok4Bp++9uUJimi8EAGhEITdvO8fLj4nc6av+AE2SeujlY0SG/nybpQXbk4f2jPaTqd21tKskrjjX4+AJJ7QVZlQksuQiYmDJtUocwU1XOgePh+xZbqNXa/bkCEVWSsAR8uNyXx1zLyKoNAHwvafCwB3y8vL9tRVSgJxXRpvch0+0FKKBay3KQB5NxbX3Ck339BGMw8cYMWUaCEkrvaDsPcYBtWO0+PCp1t+LlxPyeNZ5dDjqpZHK0NqQ/SSc/1qAXHJVxxjNyLPUhpL6rQ0vBwiNMcrxUo3+LJ4d9TSsMdKtaw9kfVHoSayrpz5uIy21R2WEQ9ciCGV2Bh68e0emDlzuw5T6/IIurOpHe8rHbOG30Ye9ssdobEG1qnchWYALs/bh189SLb0jOrtT1i8kDJdOOKs+aAmEJgHxRNLk5zQvpxboKpWL81DjDPJDFFg/VcQw3QTUwIpr7m74e3I2zMlGGv1IEv+MIDySvVWfn85UtlKFK+DA5oszX9/+MdnPMyu0MqomrjoGj6NosThVPHk2wjEbxdPO/Ejt8Tkp1n1C/2foEsBj+0KOtNTIK3/hrZcvNovw8goW16dAENOEbd4RYITSpJWP2GFK2KgHoU8edYJOUWFpD1TgwZuD7a3Whv7oO+z3ajlp56K4y9/ujl6xNWiN48v9aeGon05quZns8OWJOY/FDk4ZcKyDev695k6Z+U8HPv+kIl9T6F8r7j1oqk4uI0GJ2OZEiNyBz4CpBDFvRB/oKlDK3sQQ5ik1PchvlIbVHv/jTCRMeF/osi+Mcrxy+dUhIBz2Mish2afEmwdofbQ0SZOAB9e+B2NBDxjSibg5FofeYHWpNNVsQRDzsVIc5eEdQdjD3OC7s+TZtSIk3fZwAGucnuswqij5lbDowkF06KeuRP8DtabdIZ8GYQ+eH4gpvn0PUMx8zLoSRM8KQ22ysr/AC4BIkcebopvpFERmcqq+EZ1Msveoc4o7plkP1+/w6hrvTWEcuDNMTRVS+Ox6gJ4SUwQKF15jVGCZel7ZHnV+WvwVRMknlTR2isj2yr4y3xRR8BhylVW1iTPFzjnljYjNpZKqAGKj3Kz2RCTbishqrl779kmHE/TZdD+O7LiN1FijGSYHL01O1j+oQysllTp69MGWovp+WlSkc4xvRBwRFBU5e+/6JCvta7Qyj5dO5Ml+pl+u+3C2SdyaWwxR7fJYzwAVM/4DmdCrFYsMTmFLjKn8p0xW/kMeSCXossPHHD/ls4yLWfNKKbCGpxwhuv6ye+gBzQ0iOJojNOjyvKMfeyR7jBop/JzXClfR23BC3Is4JBGktpj3tN+FsnrHoFhR/qhNxIkGEnjv07Y3JYCNmSoE77hMTOuI2IZa+FkSgD+VzFPriVh3E76ToOBHs4XChljYXj1ewFb7D6ehpeXDWJqR+9kJXpe7DK0DRpVxWLNrMWiS+Va+Dnr7jQZvI7l6sTk6i6Cue7sZVqAvCCvEbP/iHnNUkZlhadx/1h6VLVrqYoSIWEFMtafXZKTlLcy2neGXZzhXx1UpMryoP0aZnaugOsDpzFV44vX2dGv84Sza7qYWwqunQJFzH/DLHGdE4E5CykiOsqNjVabtllbVgmUz9/23uqSUSezYaNZi6bxxeRy1cV+pF/IO/AwtFDKgPtIsGUf182B6l6lqGbBk+XyPLVOu4kj3YEUMgkM8LiI03usLNiyQ824ya/+oCMQHwsmj1cs9AloHeGUlr7XvQQGhuljkPFvEiDHIA+nhhxgbnqKhNFPohEGfUX9tdkS55y/YS1h9O9vsCO6g7VzfN/7PeQJ+cvfRmxMA3373PzTeTRn4f+fQIAASbOUhqE3IS7NLy+L8yb7aAVaxJJEjdCDwG3l8BWHBY7mJJj2bZdMHTs7W9kJWHe93es1CeHzfX2IarDQsihbDGTLLmCVAglQN/Hdz3BuVORFKvYpNFF3oZWtd25ZbScWTmnv9tj+6QLtQxOCcyIKL7MOl+QBUZYOdxDA676n0Imkm6EWuExErPYOTtv1pVowWMa/YCZWMHGXkWJtswImh3gGTAwp81YClQ17RC1y6oKNhWfa8CUvt2TGoFvznMhYud9q67y0QNPI1WFcxcfymgHFT05Jh676NIZX4bWVTxC4LLa/GFEmx0WBMC5VPzJbN6eUd24YN35s1rSLD3JtGtuUmTNGzkWw2ZNOov0RaI8OL27Hlrj2DdALQwYq1cHkrLD/LsPYaMaXNbscD3lp6WcekV7H5o5sncRelst6zoK3tMTAs1jo1aKKAocjHyM8UeyEqWEf7fuDl5AHgiFoS0JivRMe7PnDL/eaOYi3ZFrHBIKtAi3Ayh8KLPB/nrEvLS0mrDL9HK60iyVODKSkquPCKvxzb9drh98XQ4BnkV6nLi0asqC98LlivzXwwfox2E6tKZDtRtSSqJthKvlL+I68Z69TtCDARgAcSztnLwg8FWPH2xavydf8QH2CS1qUAQMPVBiGOOI4oFdfhHYEk4BHOQBjQjKGiw1bWu++c7JmIh5EOrzGaF7dviNOcen/r1oVeb1HozVd+pLC5kE4Pgi2A5IWYuAx4MB6hg7icb4M7je8tLBMixt82TzrAaPIO0axxyCepQGW29P6JL41HdYk+jcTkTKfEMp6yCuEJK5xWARWUFrXJUCMOz3frG20ARvgBeiERYF3PI2TaIUXQSjBD7Z5M7GvMHDM8Yrtjx2g8WAtN48fsYf7/lJqS5oXPdyoDXKLZ2S16/8TqSP5Qe2F0hzBDAijLSEHOAJzH3IxM2hFWf1HZ+h9aAZJ9QYB9KV/QpJYblE1YGkWbfipW8mIlsZxrNgKe887KEX0bIYN6tIISzVDB8WP9kZahyuFS5YRJ4UUX9gLVjuSRFNcEbTmIo1YuFKqOm4rYq1j9woVHOuAhqL5iaaSQr8DyCVyI+hz9VHN32fEFQjy1A2zuAFhs95qMF/3rjg+aNIDY3c1z9ROksgVkUGPg8r3GQJmdlMrXZqh1l29Z+e6TR2aqyI3t/97Oqx5MS9A27IGwOTCmJAV9VZ0Pv/HngBdaYDQc7CeIeP+Q9EF0wj0UgEDfjh8AbXGKgZybkHY+d82DD5ig+ArMQ9lzKHN4yXOgBkWyBtLK1YHICT4esa8p0FrThKhqyWPUk/G+NsvP2+4mz4IwMXXnKph+V2Qpuvcsx3+yAB4SQVu3ztWwNId1n4xBpX9G8y2h+UisB6CO6J3SaOWSiIt9IxDjVA9d/h6t1UrxFPqu7u+Dyw0mR5aQjvp9FhbhWw9IsYjoJgD8ua15FLHVHU5woD5MAKkbj9Jw/uyAaIs7rSG8VTdDxgnH3F9nUPYd6Iw35KLABo/m5c2E8ZRtWWoiDCoWRyKcNuy7dyBcxifSRxTpgUiP8SE7zu29zFz1JdvwC/CBu38DPcE4I1woW14iV50aPbFBf7Er//0dSf1N/pnRg78sMt3rNmesMD/q47wFgDPWbdMiZ2BH9Yn4pKGKJ0l0WXbqQ6nvyscJI29rvdVbKt8JZ2XhVcB9RYQXu5GbxXGlGIOdfVVTwK1hf9HoXh3UmYz4Udqg/kphnotNlPOJsmC7fOA6jCJ3TyMi/IHVeLQ8nRKrHtAwZkAn+dA3wHZfDm17QbJFWStbPwKA/RG716/jDVmKpLwxmVoD3OkbJNwHBhPoUKtaWjrJotBKlGSFJE9nwCIMamEeuISe/09nMTp5LY4IGxRr/Hf3OiYo74tLxIsZMAnMcnZKyOhLvhKT3nZYmKATfMMwh66Iy2YI9+HVQxXBdpe+YgoNOTPIX5NSWIA9IKyOphwuS5nD/h/d5cYTsolCNK8T9h0VKcpexNjvmYC5KfdHD5LbWXf9dPR/qMKrOC693WruT2igaKe7Y3Qu0sLjRRDjMjquclZuVGdWoav3Z8rkdhQrz8UQ1Y8CSi2xVyV4aaYsAAAAAAErqVFOp/GISrbWr9hCGVfiO1SUZYdsOXI1+xIG6A8w+oKlEzfdSu+wYRL+5geDGdct/VszvthTRHX7kap7l7JeJnXpKF4idsoHqr67Wu22V6UNKaOLGz8qKxEBb7H14PPUjLEka77VzR/e4XI0mu4hK6As1LjN+Oy9ZkY2d8qgEBXW2lisqicgLORrHYHEz1PYjrrO+vkNybqbT/hGGgW14ZD4wLvACtl8GtabjWyv0HWILlSC7LG291EvpbcI6BTKpcojXKsgXTFnUH4GVfsCWsea/9lwDQyganXVu1Y0auEMkXvXkS7ZCk1yDbjyo5M68qekWITz4rgKPQz+FyBZFfekvGuKpl/P5tBR9V137TEq8nUVkNje7bn3Fo9f9fFfiRaVQV17VulsxXrLQNerJuUfE3ppFModIhhku9khzauvi/XEgGZ9xplWuY0lr5pnVUI3DfWoHjWbMcLzC0Q1MuZe4UY/m9GTFjsmst2/OaIhqUPdIRtW9Uxevich8aGruXWVHoWEnZ+TcmYH7P5CJXteLllKaxAxs273tgsqEgf8T0A2H5uXkSOBgsXMmv5MKewAdBPt+TmddndI9k9xqX8PcS75kzPFiQRp5pJ0qEubbEl/hqOiCOloBI4kU1sw9EYMVGZzLMwP+hkOPRn91TlLLYq2KYb3NHQUhQikbVPTVevcJ6dHmxRz596WwsnB57cdHY/Jx8L4N2hmpNGZwiGoXVD3RMSovwCw8XJBtSkaNmB/y6mxMEHZvlGCU6cj2VEs96kHzDcRakz9PiPTMyO+2FmnpGQmNwVEbZM9LC1Z/KS1QnGhN9aQi9QS3BvhZ+vAz+GBOyAqV1bxu79cHnz7wO2l29N5MbNd4kDgTJ2ImDNh6z6AQDDxmmg4+YI8JKu6w9yPPbVN2sBmPd1vfeUORJg2aWD8cIidsAQjl8obI3RWYXjPX/IIQuoxnR60J41mQClvzYktMW5Sx8rbDrJC6vVYNWew3+5CRGDUg0y4bBJYmSYvwgfUC8lgLQK+35Nzy5H8JSVFvhV6DBLkeh5kn5sGX8W8NxxE1+hRbcIy+3tlWn0LdXqC/RS7SztALUJNmKc2PWD5sE4duyOqh3kt5YzbiiiH3EACiJIdYS4fZsUfHLaAwuT/BoXm6pVqYKxeFOBojl0+F+6d3RPpF/jam6MkQC6+pH9WcG9M/ohc2G4jbVy7BMvcSoSeNL+RO04jz8TUTP6USPkk9e7R6wbYtupwBoNNFjUs7HNH/61lFpDOUxwu+4VQf/rlZVBJRFwxNTVHYYrpugZUpQ7RP8QF+UTLTir3iRZhVU+KwJTPoydFdAUUIKRociUJrXQDdjrU97tORd8dzXK9eaC41Dvbmf5l+vSUA8CHU7h+2DfvpAK0ilKvCeCYRbkhc5UW/eRqqE+KiJrPwM+SwaGLgfbCP8QuDrSCze3nmEf6kUxg3cGTexniJI2pzDtD0DnJ4bOav/CXVox3zoCqk1WAoYOXIip7xIuV7893khd6n6F6W9hU37xlgGeaiBc8zwwunbY/yOCJugiRUtQd0vcf6PVqCEYJ3otZpYumrFoT4vPWJfx2U+Ol3lNrO2s+pI7dxQjoQM5JUEmQOEX2yQbSLstF1Pi1GB5g8KF1r8a7EoJxymaTQ6g9uXJSdEI9N8T64eEAtySDVTwGY0rjroO90QWrLkpjIg5Lu/+XsQ1/p8yJ5nkPX4GN/SFhhJdCXEDPHQP7LYNo4nf9xo+ox1gRTcxpwH3oXg9pLDOXreKg5wAs03titdAOdS7KXUHDQj6fBKdhWmA8ly7ffk742EoD8QYP9Y/sGFVgG26ym5OiGE/dDvYHugaWGw5oL6J8RuAdG5qaLK75KxqPY81ZuYr9hR4SQ7GPvU7T2tF5xUp5OfkS30jW2zfCU7OAATTgAD3yWc9OXyGNfbGaQHZsdWXOsC0DSFkMtcbUGCHK/iijOJ48TM/nmKOIxSmqDwkozbBgyCpEV9vxGdl4ItoFjFGDjrRGxDJ9ZmhH83FJHPMhWoJvBS/k6c7Cls4z9I4dEefxNtK5DNMOUIb75lpri3z6HDF6Y9kfTT0un/aGURA5XafQZTb/dx9iJ67ZJha2yxBf3oVYjZ2jJfnr8F9ueS/yrnFCNaR/Yvd6vow5sy3negGdoCu7HKFXBzhtN12/TxvoihC+/Gc3sPXFbDGPjl+vprHdSFfXm57csN4dawUe2ydL8jDLwMWbDeS5UwBfzK71epFN/bw+YDuny18AJ1CBqOFUdgshRogdjTW9SJ6h4xXT+GnCTN2/z/BLyOm2j5cE/8qmzQXi9C/ZneAnkDxcm4sEy5UhSHePttWt/Kxm7LqR94SG7fPPJwDADHmSW/Gnj06F90j7LwuDCoshDjZic8O/IKTQJ4l+Ifu6drJpUWbm/o6nJWRyyAlz9P3fZ725ohJr0vZ+nr0cy9sSw9ILJzrwa6aUmxfCkdCq36kCYX3vzvhFC1eS9tQpg+ByLhV22Nl4KJOrze9QLF4qrTqV5UXHfpDuAhj7WxEcDwKhA4REBm/PzOsVwCSSP7g9aqNJuhoyQczL2eQVeBXEZQ0EJ3SrdyLjYoQnQUsTatlgQy5QZpe75dEUbaloPg5e1zHR8Gc/Aqe2Lpuz32VPtxzM/DqAFTE/GgbB19tb64ArYqR6W7v0bDybDkGHt829/4hi9cT9T9B8yPi3142ziMrhFSAFoD63LotJWhgVpFlB7Zc+Ma9PqFwLURweQPhhP0IUFxUJjhwN5W6Tbjb+qYeZLeH9kBidIZDHbjC5/GGQpF/fr/8FoD//FSekz82oM6ACus/X2BvWxJ66EqCpY9tsU799MVVJY4kxKQzK/RtrR6bJpugElkHrlfzRf8Zg5byIJT1cx/sA/5PnBfDfAeWqIW0aMChUixQyQ+9QAoUnd5GZIyXGJwsjeaT6jmGpD+DJvLMiot6PK7jYzbEr/CBun/0onchJbzRunWX4YKW/foZMnPfdLZuLBPuCr0mX/4UYjkw093J+CARxNQv6wh/hd7xzzyJH1/7vWsw8j9y2iLJCL8ZvlNxBNgatpBwQobc53/DAnuSwLNO35McWz1rtbGO/3hcCWZIeBTWNit60xr/YWcsCaZBP3FhVJuz31EjZVEqNQf2S6IYhAMeLWNmhn8quawSx9Kcr+7CBU0XTt3ulPKNFNe6DqXcNt8wU03NRjGWZyi156tcPaQc5ZAepy8CocDLEhNWQ2Vn3RC8/wWDvZGCqa2bE+p//H9EPz3HH/36j2rjSjIJEbwkjSCXYVtTEtbEB5AfpFB4DvCICt3XzkrXOvcbzJVwA0TGJFcEfLzO2gEMdMHYdEMVyzYpu0HrkYnik9p/fXk3APNaVECOjk9f4j10XgOhxVocIpq6U7KYIs95mWyyWpT2nIabdj1U62oLpqfTIqaNGc+Xmir3PZLVgXXWcmMzC35v5pBGia7hxWFv/UFmu7PYeRXxmouC3HDPmlipCKMHbtK4GsUqTlHWZCKt46ixne2x3kT7mEfrFLgwQAi/ZcWDqTK4/MmTrBcIFLKykZzys2ApK6LEFLMkuXPIj1AmbclpIjCZ9MjWGkhLVJoKgMTdu+VPC55j+wnoGFmA3npVT9yGRXCVy4mytahjJSZA2haFAaYdqPWN7wz3hebISZMjGjgux/X9vBq/or9NVOBSXGMrj85UycRv9P9DBohJzAVtrgtqMA6bnehgZ4qc/O0bXgWrZsL7DktGo30LFk+xMua0MHsmFhIDhk2zdW4MOwluN+pzqoihDvBxsTH9dg4GcGi/prWy8ZmotTdrT71iDefwvsNFSr1EElO0P6Y4+haCHef7Zh6ccdb58ufCRqh/fMwCjXgnK/q66hsRyCPY8jfBw+PCpk53809Tn+dnVBJb7ppp14V5AayYvsqjqru3ti67gvwaqBtCxUdMWr3113TKlEF1v0NRy61eHiRXf2gGiPnHqnbsscy5Rvz6C1l61rf9028f0Lw+IrgB0qrao0xhXac4aj2/Dc6LsjF9mRJZPoytvizaZvzTHnlH4DSGCObOm04RdMoxUBXVPkjpq4WUtb5DCoxbuxqzh5TKsmmgDBHNnwRyVFPdwe/o/ZPNt4F62STqJ2qSW7kbKWnx5JjsF+WEhkI4XSS6wLEKL689Q3rYe5JQ8HgiY+soLocgQRsUuAiCbUxxdElwFkJ1FBl4cpvRxXfI+V2RArob69jv9kMAMFVRNSCydxkAJeROaghGLQgQpFi7gimRhTTZvnO13PDnYVdoFJ3fgl/ljsgg/KHfe2ZfXXlL8/yDHAzEwAMqNu2xpW6ZaU9Uw0nmin0xSHe/0vCbpGC2a1HLwY/QfeGQ7RTyuRsiAmaC3XCdAAvhlp2s4xgZyd9t3DsqMJ624Ut+wH2RM2gAsvG5OYRImCtp4nht5+hLoeSKj1o1F8Rw72Bp5YJcpRY7nZcHa+4Qa7IM5urEqCiJvM7bOS6HB8m2xuRekZCQVvBk3aQULowbef/LTGiTFBVnMLL9Llw1zMgIFavsVXdVh8E9Nlm4MgUBfQ+YCh3jzvABBAlVxRmBNnmytlTaZ3ZJgxu//UFYcksg8P7MMw2vRkHLlDF8RUaElDbzySkFB+4XLScFxvn/+hrb5Lapba13ieRyfCOaeJ2uqQ3XVZ3miFKNOZ6EOy4B+U723+mK9EG00545RGpBeLohJksqVfQbCX4df+5Gjk4nmHqeavG4eYsxZiJdyOIuHXRYb9X2prJ2YgaaynN8nucw0kDK3KET9zm1asN8KNLcQl2LYhP0PID1Op09JsvIMo+li3ifn0oLOdfhPBo2qSVJHpKcm9NfYmPNxBf/RKnij4MN7rBS0fpseVpPumzkMCyv7JRe0XQVbFMTfB7T19ZevrxgITZK0NRllqme+oibU53+iKMeG5dI5Q0oGYpai9QqbUW7+C/rVAheqAsUi79GfNejfH0yZtt0VEwlh7mOA+9k7q0uOWos9UQDUUQxzU7SwPpvPtmcQcxhZg+l59q11HvXtdcVmU2WWLhxtMT3CmF6t3tKlWI8v5zGaZCkaUGMuZKRQtyMjjllFTHSDtSazu8DnY5lAt3DHX6yrqToONHgF0IRz/Tz7ewWbphmhdX4Sjyp71o/W9kw9kb0EvTRVFKJ47LaYAmGbbrqRvpe7eQpVZ0nQ/DUp1ad/rNiECoG2QXbo8Jo3NpCJyre+DoVvJ6KYHgSx5I6yKuS5B81PJrIXbQlSliuPLa79wsDp6fK9QSbCohBieTOleK0lylFjaTWWssLRsrhQWHfEoHw/GTiqMpJRhmJOLYE4Sja8lZcyJpahxpS6HjHq06/CDNSnexx60JMjerwqeW3VtIUQ7lIZ8RJx6MtQeyqoLNnk706pI2ZftRVMP+l0j0eXs5MQislqqKGnP+G1oNXanTO3jcNMinFvWhQpW0ES7qiPWSlMr2Wvdp0rEl9wcUO85bc51c27zd3p6C1ZbTVttdfs1N97yL7/4knAnv22T6j1sQoMppTLp4wp/0akq60xe5dn4xtl6WUWvYPahdM4x3xCZEPf8rqbzlpYWeS/okHcjDks28WrZO0rYgTQMYkTtdX8DlOTauaa2S6+XsCFj/WxNr1rSprfd9/8He8IQ1rs54qe+v/DAXLK1TJuYF7l6/lS/BvITdWwQNF/HTKDObAjRIkmV0PU+YMMsp1CDKlflt3gXFNyaTd592MGkwHqoYeHIJcgKG3+59E2wuhrO5Wm8Pf1NEKZKn/7QiqxPpTj46mfDCVlSuz6UO2Z0drVrQlOPozLPUr7O7WSCpf9KYgDPeV0lURfM43kUit/aMauvTfy+M5aM1h8mkjjT0tYYLc2TxeUG7B9QIS0dsug6TDuvXQjgMCSHQoLmHg0iT5d6wElpLUufhOZ2CyNJjXqGS6JGMoyaFjExYduTHzGKxFZHyU48jlEMHeIA6XwDomCI4ZME19Yl6YJkgna2tgxVJnKeJ3JyCX+MhLkS+CFJ8fSrMSXtC5Cespkk+hLm2KpPHluTezHSj36DdnQ4KfquC0gFxjq/gzWwsn/Fc0mNw/kcbLGG1kqYFLyT+t2JY6MOMwKdNn0MlZAqTmskAsKpsX0D52Bvl9ytSx+qqp2JFI64hcjXIwpdqb7YNsIgIYNomajRJolCe3BNVOnQRIU95fH8LLcu36InKI3YbAZCZXf3F/Sbd6ZM8Ru5KqPQeodyolcX1LuE/NpXgBLgBU+/pVOIgbvSTUIh/M/AFiDD4iuX+xy3aPMFS4hySVWqcsjcmQhZasx93t6l6nc16e6p4vmrMWyr1j3CtTe0Akpdu/e9kCdWIip06EA60IKK3UV+yADE7FmFrC8vH9CuL6pEpn4eq3/kAc1JGRAbAcLd3Cp6e6f7/AguM0D9CFtnXv8tmv7YyaJPgkG+irHsdTn/A79yGWnwQcdjHKXe685rImyU7go8ky62X+Q54CogUVGeYLI8AIU6fv0urwiIaHM5aEpmt3whFVIbR+HxuuclX1P0JW7Dm+BSOCablqSPlbfz2/kMu/eNJhTgjIHq1pjP/TOd7vaWAD6EOy4b+t68G6rX1r7mudEZMpOlb449onLUrvSzFhOcDCJMtOO/hjDXuytdSbXFoAAAAADdA/LWkIqAjxxqts1RVVTAd/45CiY6Jzi/mNlFoCrXSc+jXIw/9ctrKuV14To7dMaAvIvQ6QChKC8MrZuxCRp/e5bYFiFRtinqXb0mAUcj8sWhKkzRDCoodYiJ5FMOn1jvkyB9r5aNv782Hm1E4p9frWOZ1X8ScnxGyLPuLofViO+AHlEdilYA6oZHs8KTZMRR3KKL4RHHU15bgSqoFmugNoTVbvLxeZw4/EWP8Z7g5RYHBpF8+HoEK7ta6legGbQvSZlp5JtqUltGeidEbAyqRKn9xENBeCIK7Nv2In7cgRlYwpHouiTUsy6Vp6hWSo75EFrWD7V16qRGN0ufS4V39s7VN2J3fBdMBvOazaWo+PYB8WrecweFwYPsRRrLuHoRd3Sd0MTGatd5+CE5QFqGZzO+f/UOGhr+OZMuTkdyxuV4obYUCPddhLHEobZcOC83IQ/97/+5FKV5Zedl3CcNY2LRZQZryh7qp0BEaa2WKvNqyBszhKPkv7WIqmalFiuL5hGSjzqM7W/LoaV46kcWQJhkmi6ihuF4e8Nr2+5CGQ1UAFUnZ90Gn87ndZQ+GMtP7vyWl3qTASu30xlYKaBkofPLO4w/cH2eEMp5/y0rzSO/9QupbCEyXuCPSBFLJcYl7ex+xHT6J32Ku0CrRUje/812W3HSLJxTaZIE80KxsQonu7M1rDstnFZddszaoNlkhn1pGFHnLdlJnNPaQb/Sw/PZPWLLP8EEhKo2/eLr/a2DOwIjZo3Q0n0ur0HVD8PU59GAA5cX/Hnj3ZkfXyTWmAE/XyTNlRQx7HiKRbo2SKsQfwljOw0Agq4x7BkT9/zCRsaHpX9PfvH/UzkZmts663l1WHUV6P4hKV+WNyW+l+b/KMSdhi94pIAEHbjw8tp9kTtLhcDzrZcNBDQHUUzjvfzr7eLEj0hhILL+DSBgZvPi9x350gp2g+blWPON+mSZh+/pk202hoNWyB8IM4CtVeyzndJRkjmniFNX8U01Q5SftyBFFqjamQZlhjiXKqvGDdOFWQR6GtYAcHg7hT8VDvCgCUn0pSJtmOJTL8uuGLzPLvdI527XLHLqTUoi5mhTeKABwp6Dhat6+6EbTYjCgZk3FsBBvD7qMayFXFfQx2k2tQ/OSJvUtxfYC9uf/0FgCNwwJsMSKqz4wpEaSlXa5/NyBoIIzE6lRtsnMARbQXukKhK5hTFVfRJnmJ0KzRtTBnmA53s3AmDN5Qo+FAYlUSK4n9oWr6yt0s5aRPWdYsNmOmCnPkxq+Q9USAYvbjxd0D5MHmeZQVcZLKoX9D1sVOU9xTwI2JFtlK0aZKFPC+RTWJ8SzsAVIp/+uNGbcYUQXPS27VgSoSf9/vPZcCJCXy7/y//vL4BKsUjFrhtEVDpzffmYHoeCULZBrFjQgl8afmOszN5AhbEAXlzqfXRhUD0ClF0th0acq8v8oDfqHx+tQGuFpLtJG7yRc/Q11z+OE5DFuLZL/b+mkhlj/YZdiMb+HZDE/FSNXBltb2mx89rwMGoOB6Xdom4NiBj80T0D0OBQVBr4xB/3+kJUqBed/0nNQKRzsuSSvBjxjojKaaChX5AVjmMBhFbCuzgoOVBw8dmGU9J1YZzoywEZkW/daUVPfwQYzy8c+qlj4JUe1ElKlLxLbrZC/Qaeb1OhK0pnIxC0HvnPD2X1qIcvhEDhckcbwD6MtivJ1Imi1yJRpWP37mfMfXaVckuC10ZXjibSO8mGBViw5R9PwqulKGH4n23eMpsoWKquGIB55VMcATpjXRYUHVnbEe1CXjCi/HDmEunNXv4pxM4+IxzWNYBs9xLfcY0XLKNqCgsxUm2vnYt5nL+41N+52KIqjiKg0VxqHRC7SeQAzAGiI/OA2ElEBVZny194Bxg3J4+6R/abSVgv23idoZTTLF3lmtxMVCK7Js9zV5L+rtcfDGOOb8oUAFHP6msECNefzQsn67Dq1samVguTZOM6+eM/YV30gd+AtVqgYUQ+9LvwG+YLPQ0ZviENMH7DCoiN17zfI8ZjPftArTu1UZjadkfCJUZdJ+a+Thz5E4owvTCYpKqrFg1TGu3V2R+0d+Sd+ERd/ZNkf600pOtGIGfBz4UWGcjliA/5PffUxvxmHqmoiHNim+7sQT9RLQrLt4eylJNfxTysUvcxXy/6ga3fe9BKsNmqYaLYNgWJv0CN2oEUEZb0IpKVWAnRL9WPmW6eVvldk+c2F9TZkwufx5TAoYSHEhC68568r8eNyQCEK/UhMcS9x5kfy3jJJqP/nSy+5nE//Nha0Vt8bgkhgiz8rNkjICPkII9XWbvHVNiiETtKiUAQeqvqZ+BPJejp+ESz+BZIr2m3hnKfFLKPnLbO5zUrTNXJRZmGCA0DMuJhec0JILYV8aEktSNxFGcjxEZ5Q8qvCPS5ocAAAAH9D8xoikNXxP9q7c/6pFDZ9m2oGel8dGB34xw2t4qzy5LYbM2oTSZ0SJd0t98xKopcoiV6kloeezD0ICMbMeRIX2O6lmEI7NXotcRQrhno5W9CzIhngueon/gtwxRa/Vif37StiWGVtVaY8TZgVII4VMWAzS27CoyaNwOrIeEqrLikymY+53/VIyeA6REHgFFNGvTl73XgSYrG+ldtpG8m+3rv1yLC/kDtvu7JJdwmZB1ke2a/jmsf5OKYJUvp/W7YOGjsRXPrzsPtn2x8cdR2kDu8YnK88DnaNCIFMtCOapmOqRzwbIOb/TsR4ciLLa9wQqm8i/ml5ZAM67B5fxSwAqi1s91VcEbRRxIyYJSn9VTgb9oBt4ctBduvCUwshbcLMMSZakhdiaKNsjCupDmZMH+v87FsfMmKrChiQhKRoUGAa2jAMUcT0tlewlHZun1hVns4GxciS4W/MIlzBOeEs+iNfVB2VEx6tKXxXHiVT0GjSCQ7en9/kVKV+C3CxPgG8qkike2EH3jqcD+ciPGC02yB7mqymYa6K8vsLGxf4DmoEcKZ98YdSAjZ9ZAtmt2P2b1oU8jdlSFALpVGPzNGlVFs+qP6YntC96zzclBtBDEehpSxDRnbPHIXvB0RI9HnQBjH3Td4KE8FPgdYdpvX81rg8cxsDtbDJXQ+V4SF0HAidqblT1wP/cra8FdTErBix6PlCGNrVj8doudg0tbz+UgjJK94khNHphvszL2DUpiTdqVi6mDnKghPqqbnP9cmlQ1RxMpNHXWiTVSiGzWS8m9QEc21nkg4B/lXaUOSeJ+45w4nMIM1uUcWoytONVTq9Exzt+rno/+cbWmzncoSvjNSjFlOcBn9R4uH4RIZTMTL0sRqWTyJ49pZyxg/iUbNP4F7pN4HJkbWia3Fc4oaL0jV91cMcXwug3WGky3uPVgm7MyL9kOz8Y12hFGkInyxI+5P37QmPQklxQPVS/f7fq5B4p1zUc9JMuo17GDoBGVW8xTQqTeSr/5ysaCL1t/axK8pJ67EMB3Rgkof77d1Dl2PpwCNHODvP01gAeku/wQSHfnI0mNuB1Ov/5ve00xSLiqRfNSOdyaYNHE0tA1AFIa+8ZTR06+Th0ZGxZjh5nBsI1om0O49Vk2vUZ1t3NlpJ8CrdHOXyhHDwfbRdG7v9khonDjLDxPmLJ18no2y8eyXr2SIRVw0Br33DwxhbJGPGPv9NmGwh1xMyIxLDVwJLFSQNmlzquErH+ZIA4DrnFLvPkeLmt1mUxhVLz2K7TkOdUA0/Lvc8VDpoHzIvAsayVn/K7lfKq2ULOhZPn/mm/8oj1J3y+mXIOX28O+q2WW2AHsK6wTxg4DeHScZOw0MYyT73+57VBLN+AL7cQdASdzN2i5vqNIxLEugxOv0XCh8SQyIbap5dHuIfJ1HiG4zdKcVWJ2TPNHPvQlwRH/ckjibbCDYqH8omMyQYyQljB2qlZYe7ZnTNP2RFLXCw/bvay0Q3gX1XdpJWKkFUsjiblHQJY9o0LE/tNBAuXrvUHWyvsXJ4FRIL55AMbrUBpPGd51cxzk4WiD5K+sNgJaYI6d6cXvUOHL/a57t1M2BE1q3NiqtEnfoTsQhPGjlRf42NVoNkDPk8mQD3HRfnYNYDL4QkUJtYgvNSbD/WeOS8jRN3tW93pr2p+EzD1p/wbb9bu8G7OsCNwGqXkeOuu9bBG5fTvgM3OyoMviTBagLWzUyJVHN70BGI58YxhlAb9JMCEDcvsPFtCQj9srNq+L0p7OxuH8Q0pN8ObM2hGnYFEFOHF8FDBqK0AH9b+3hliHB2Heo2zrPYqEO+mdl4o1Y9Z1nRgrp0RB1RlqJ9XroNAUWOKA9nb1KzvErbs9bJ2/BYigStwY5DPzSldptUyrhONtCEW3vXyc+31W9ZQ4+bSeDPZz+eawWdjF0SHX5eN6VPXhtaqCV3OcfNxSLWupNhkjYxGYzzLaIk43qi3/dY8z8qbwHt2LsOVTDEJx+CmqksmJoQOZYSlL385tEQ+d2UBHNDhCQeTt+ffh1l5QUWkpEgYyNEiweehExE7o5mxD0dbLacXl0pPUOFGAhIka7GibiIPfIx6lSuJoW7Nf/1S+9t9wPorgiN8UJaCGnCKScn8MLMzYLJzOCHMHMNRPG3sK1LDy3nJdcmi3glIWu68K0bbRPnNwmiKZVoC0Bf47JH8dZg6hfF9uQ9khaRJlDb0VRWrEmUbhNCOXvjvDt2h1eRURAPgktOoEER+gsgyy5vYurqDzS1vpPF9kZ1+m+wIphWziaSJsrmUbwu5Vs4bQrBbRzENTLnViCb9cbOFKfw38zxUwJ5jOFjHUei8ayx1pANNk9q5+uZVV3/e6YQ9ulVGjLGcR53ytSRuObS/zj/u9qPEJKYUPakstXJvdgREpAA5Wi66FfXxkcAtkCLGZF1hVggPEUzHTAzq0AAEPLWiF+r+ys/nLk2wMKS0PF6lzL0N6vXYQHPf7w9hGYpwHt2J+Dw6gn4glvxe159FwBRmJW9iws9Y1j1mdLTislj04yWL/cTZ2B+oXkn9SO3ieUZ2hp2YyHwFXBd7CPg5zf7uTfke46c5/Js+oyuWrJlAhXLY7cfgpaJ9+cSPolJub/t9X7hA8ke+8Fj9RUxba/mkr868vA98qxsv6vVWLM7jJdcEjkoiUtf/KPwl5RrcqlCtRKYHkFvLGqsYaN7jp5S2Rjk8QlFy0/oZ0um4mLKraNIY0gH6bhVUsU+4YwdCH9mhdp6cLtZPAjs02pSpVdKAnUjqmQjf3tJ9BymQHzXpsRaCeqAZOHFFElinLXV2H5MlareYOSt6dmdV8aGNNWFSxFup1VWvoipi2UDFs9WCUKaD+6cKyLIO7ZA5B9E+2YUgE90Tc8xBLAESbhUCPMdpbzvQmV7mzAKCbWRd8EXOoHY+XElTsEKBMuthu7z1k1Bb4GPYN/QzmqvpkDnvLqxzcK4soJ8k+CSvvVBUk38nCzC+tpXpQOKdat7WYYp67cgiS0ruWSB7bfVeg+pACGJ6aMc6I9mfY1zWvGBSr6bkvJ8t5J928iH55uXpllk8v1ykd18ruvgXF//H+85jPfk3n9kz2Hzo5jfumMRHDERgPikbu88PJo6DQkqrg8aZFogn39ou/+gJwl7g6KwpGksxD71DuGBpLfp39UKSydLMvA0jZs5Pu9Bq7TTh5GDXp1tBnqnLav2YJaGzgOO0OBL7Txmjrtu1ersWBntryDNZyYe7/i4Y3gDUALYfoMQaS8QZC5U76pqwR429jypxEzT9bVTccpn13FBnFHUIW5fcNbKLjj+R5Tts0fuJZCMW5BOm4zNEnO+ixMH10AizZrb4gyaN2zbh60wVo8hqIAg/n9g1e6EghuFUTAQ3nkAANPSMfeZmz+p3a9lwF7kQ93zo4/P7lTphhMubd8Yb/2gqwcdXsEE56/OxWIrjepyOy4Fhd1xHWW0JAUbeIGx1JTk4blhriM6FQO/PRM7zrbjD/CYrDXjrgxUnNi7i2KGQmUD8iL1Cjd+I1rePKgRv1O3LKh/xnH/3OXgbVPaR2bAIfNHZITdpx5pRipEC0Hjyx/DOzJN6qs+2+Hj8bjumhOvarKfx3YXQAafi4L/5KNPCw8hCoVY/ILykLgzsJVC85sECKjVQ1DYleVD7wc+h/wKXUjOJ5zjc7n0eHKawTv4r6ENVPFvL0aWf7E+Jt5Do3TKDCuSkwsdW57icuYyKQR5BBqzklq1NiULYv2oRLJ/mhS+04gEGsMAgOKhNyuIS6f4WMRAWdvceawB7XiF6g+7vOjFCihMvp+9wGXPEGwF7nxVsucvb2IDoJ3gbrdcqarbWkjEqlwmMwQr0vv7maYhoO4iWI+I8ABOM2VLCkx5bb9AdNH4rFeuP6/6OV1bBgdoMuP4cuTPkqUZXCnq2oeAUcnn8fYYbbbvd1k9NmmVwN4RbICL/7dlzApnKEIXBriPIPCdoSvDH+cN5rne98ln7BAU6BAA5y1h1kQ3Ny5+LVJ6H/JDOkUCJdjUl1BAmI6Mche0jK0itGDmxnwPch7SUcFrqP+q97q4dIyLBLmYwLUlg7vIbVLHJC2b/NJyqxVPzvqIM2pcz1up4Z/kvv24B8j0CKgMev6OupiM4jb/HjZ7DxD5pZ8vFhxxFBpjsOlH+5WpnMnNygX+U+gUtKefEPZQUcR3T5ZBqfqVkDQPbdmIwVVKTW96vdkDMQbAvvs8EADN1WtdQqqoVGGvCy/6hrWhT6ckRiiLg7mtWXhu5WqPIcYkyfnyjZytmhA5sA6cOx+maQIZ/5FceIUQ0xGuc0Xgf4ABOCBQ4FfMkMAP8MKwxfhdcYxQOdvhWMgkX0F5NPrVgIKJ1ba+dx6vrsrAGbyXmKIOod+vMOzyfAcUoUPLxZdAT8QIGpDnh0HnaOjvZgrY6k3AqJycXeEP0k9H8xkgMw+Y99jtd3ulnLzXgvTligbXZn0694W0I9bdm2+tszuI/SWtoym6FwWA8rAIXMNPmYB53C7SytWZCIdLDiIOfrFMdzRNWPZqJ2pc1nyf18gCu2FUJ+GLXnI4wyhja9NoYIATKRQmw3fRpdsYBC0FdSYbhHZ6XFfGusR4ARFpBflj5q6oNKHraFVBxYzjEqcxnNmsVhPPtAGmrrvi59Dbmoj9DLHbuS3QTVb+WDvDLCAdcQTwuy4Oyg6jsMPCqBB8wghxq+SfYLAkziL6OmWxOCymevkmTy02N8w+ZvsHrc1lrTBStAthCRIHMnaLSgTkIz5twMnJB04guGicaM5dWn/wv1B59LDNdYnY8suZqsPrKheQdBbOuBfQAhsw8qvFZa1vAAAAAEFHdwM6Pz8fa4EY3A/tD2pTj5WMTYmHyE1hDB6u+AaAp3K5iiT521MNCAXX1u7O3/amkMMkY3KcWQruAXlIR0hTSAOadrlGkuWhXBJHgULbSMKH++37nzBvfrHt3y9KewOckCWa5YLsBHBkR/wygQAs2O7n63qWk4sH5MLdx9qipmez6VqQssqPsI840xT60flFZX0xEjjepw1642FygdjeDVuL9jIiIhU+LyfRZrKCtq63wUOMrVF/pc9ayS+zScsOLbvJ8mgteUrs493oAMeRxy6rlBil7n/ltkLnDNx520GGJ8fQfl0FauIq6Wl0+Pl/rsuHw/rG2tAx9L3wmvy63uYqler2sQdBGYbiZy9XWrpVW7BAnlbQpKf/5GgQFbrgGZUzRFgEUOQz5ZsaeQI21y9xatjsXHbrLNtMtw7AHuy1j1hm4w0zD0MoiGYdQ90bYy/A5D8q6j3Q3TyrEqHj/CrJGBHbiE89OtL1nyIcaTYY7zetlVaq2NcFi2jX5YAoxBoI5uk77u2C8CdQV7HG3ZOeymn+FB0EVOKyf1zA1f4w4+s9s6g6LaNERChGThf+IBPaGz+Ud7ZXZhdxJ4JvccOKM1uUKH8aPYbAd4RBLmnJpKV8oSdT49NbF8iD6CpcDP3Pwe56II6/csPDh/rKOS2EM8S+qOgjMrOOf6fHqStmsw77q2KKLoMPa2mDvyYDpf3a1gVA/hihkmVjlPmvWWqzgISCECMNAJqYoujThscmqNejucV702taPX6VkIhcLRMnyfB8mw/A+LHzFrJ0J9KsGEwS8zWlyUVQAyCgeh2wk3Cr0LsuS4hhOM01VhOGgpe0+28je3HlMJf8W/QJikZFAiWidrksVOu8dEfMMLLQz2YMNNpt/Iz14m9Ot7vQMCpsd5MwENln3AnLMi7HUy9qfc2jh+Gv991UpEQb/pQi/Z1xkrajYlyRMTk4ATkZL0Jjjcsj/CGw/nk5dxSHMHhpUir6yJUBko00REt/sJGrR0Wz0Xx30eYMJ6XWAb9um1KAurJA/wuwmATvo+oHVUA824dK0aoOv3d9ixKOOA0mKwNyZPGFidg3Pq750gRcURM4K71mMRePvdVd5CYfZA/VoRNOC0TuvclRAqx1IBR3ADi6F0SBaql2WBa5zl7RfhgSmDyUNr4CZPGTm3LliSJ/kLsYvvgY/hWBwdg61f05CP/uyNLze3F0D3w2QtM8XTzCYH+BwS4OaB1DR/YCWbnYaQwuhA49eLdFbKiyclFZtIFLzMEgPXqQeBGgF+FHfeTXdYly0UMRsUXdjKwyEP8UWMGwv9Xkp2OXH0QOP+G4juWLT/3JGwLZPmqyCHHzcJkXaUt85BwvOATxstG2mWHO/pTQnwqDiWTbCg+/p/19+KC3Jef0pqjai/ptRzObsla0BbSmpqzLGawFH0ElqIt9UyHTs5X8T3hW41O5H8bSvfeJeWPEskAIT5lljEh3aFOdUUTF3tyraKJpfrHQbNaBkqfvTljOS+paZOXPE1GO5BpUufwmZ9NxN0IuJM68BJVHp+Jps69QfSFfAMFfFqDHzFelhqfLFpsNrM4RursRcIR6f2yuA12q2nrRiz4eaDKsRudKrRs9QTJMiyN+jsoVDUfNDQAPDUIRJdQdkhiMQcIxeyR4/F5F72TRMKW4WpN7C+Dw7JHyspAPm/D2SCRM3KXMXm3FFcZcmJxHBwCflv6nXfv6yFck2sWbW6UcuO7A1SxWenoTZV0sE0JaHWqSvOl5kz4qSng1Mr8xt+MZ/enC5KiGoo/W1MYG59hQlvpNtW3wrbSh1rVqY8oLdEE4PtBjplkNnmxjLJwsdpBM8SBON1k65Vm2KiBs87RPZDO7CiRehrWk7nLMjlJ1qv1QAzeNGt81s4mZo3rZ7F65VF3pvEhoJsz6ihrfW2dLg9HfwQA6vx8JRKXCHGh8i1nNZ9uO034Napdhr5G4SyGj/2ToKs+HG+9VfnVCMMjQaREDPX91ygtr7S/v9SHn8oZSZP9pU315xIM52MvbVTb4el2ITGhVluYlfipEmeg/uAhYyLAJccQIs719lTi75CtFbUTuRhkxzAeMjPI8ClBP9BWPFSaoOYRiJY/xutF9loAbZaBgfr3t1ATnbmBvt+YOtO54ByZR8HbeRPlFsprvqwhswoT4RabKdUS6ESYVe+EiWCIkommopS7i5CyKLs8+dXHzd0Qrs1lTmmJ9e6KjR3vB2qXSZBjoRFgD1AAs577w+LLP8LJ4KJqC0nROyHCBOOQacXPoaoCzapymwU+NydcyT3emvQs99S3rMbfzsDK80gfjnD3upyt/mZkCASqUWS/hX9xfe48WPljuRsgUjd91AZuX9244vu1CiTktDJWcBA3EwkdSxfx/bkoZuhhermb/AC0aMyi7jx5nL2nCwWfRUl8lJfA4klP4O4ktBpBQQ0R+T/OW95BXqgkzZte0v5JWU9WojRDYWi9MfLx8P5FFvDFC0Y6kFdBb6iB5mmJlzwLcoCvGpJPFR+IX5Vyo2jKWKQuWR/mWk8uQhbxFHJLtgWBCqGUJRNJ36mv1wZ6z3ZC6XK4XjWORqVL1TMJHm8XDNnnPNe52raG1/rg/hX9KtVhDvLruKZkiEOtJhKZ3zv2ruGy+NagbL35fviHFgAJm2stWiKF1AePxy6JOJB9E7EVS1rMfGTPel/r8iTzSbb/EK/hnRUReA0JY22/OURlKl3w39Z4LVOeS3mNodznYiwtSXrvbAsC9DN0kIDZ3doSasama1y1W4gDZNgiCcwsNGiWwz2dW2n8Frkqu6xJFeSqKlxcQW5CNDlMzbzPviNj4uSIevio5Ok7AtKRPTk4OgF79A9Ot21xFGm27Cm6FDc7gXzbUes9bTapyBubuAVwZA3Khr/QkiP6APrfoWhVXlQlwYKUgBn/D08XEVTCFsfIJ16pO3N1nSB0IRx4R3f9jlqzus57kD+GjfR/gv042NH/uEQqOkozePQ27g111tzXhXDHEgnXarwtFVNQlK3xoc6/2vPt5e35mRAthaJdtpRmd53Eg+3wkJS1Y2i47MGvjbhUjFeRbfPDC7SiDY+jIIdUd3jSazh3PaNE0Yke2QIP9yCzWHMAVrQornxq/25cqUty1zc6wqAQbFtbA1p2K5NV5VRb/qFJis4DKjsg5+twS/sEKb1fevL/KXvdL1ojlmCmitPpif0XdoWzlq4WTO83R9i3Z19tKJ8rnMICjWecpyDsMQSbe9Ayk9v6N/Fe3JTrCbsOLpxMnXrC5SXrYZXHXEdw0pZ/DID9OxBHKbSXD6VcS04QGy+qoG67VuchR9o8rQkDDB5UdHacXoW/x73Hksn8ESn0k2cD9VqGk6kNZ5Bu6Ne44XqGEKqOQx+cazx7E+ZBvCG6AwGl3UepI045b5KEXy35A+osKvqVVGjdjnlHqAjuAo9cB8yuNiNnf/uInT9gmxYeR4EmDXZnfc9JrqTb03zkBs0shC9pJrqPtQ+BONXp05E61Xn11K9EaJRRt7d5qf0tWdnpMZn4rbypwdKRofhZfDfvChjBm3sjMEZ31juFtZQ8TDOXOAU177UEomGmGbWncKsHRySSyUiBCECinXMluYaukA/XXDMKn+ufh3LqRb744qCXpITJ0EyGnkrV6h74kobKom6iX7e/joDqdvQ+/nnA4dzLxZfQF6BfZGR9JQDOzp0WN2k2sd4Kqs+8mJxOyOwFR5YyAk+T+95sutCLM9IGI7R5AZ0z86evRqPxZbaJpM+2Vqbea3vqikB7T6WOBcT4I8hRIm3X73ORJq1Cp4O9tVYzM7ask6iuJqAhun5wSFk547pZFLFQXPZim41CnwYSrQ70B7WOblj17nMemYAAWK4PgVWDq14Rzee1uc/6woDJp2jWs89MOjJA/NS+pSstI7p8xyWvEJe5JoZ4+vFgAfQXbGKzZtDLVPpiNciqCM6SeVQOp7VOKgrkCOsZEOLlU6X/JRCVUz4r3aIHn9UF0eaPcBEgvRkBDt5nt7y3tsSdBP99d9V3vQLj4GKqpT6CdvPX5V5yjO/H+0J/1PlMniibacb4C2RNSTemg126wx2PD4T08MLkGJgqSDhK9Z4/l1rpB+U/ay+rktjYu9+lYgf9zRIhsBLZ+9ffDSCgOUuqQsLPSplzqGz3P1IcVkY+owXTgrGEzxZ6xtI5W/enwtjrU4JUXpUZcJiwrbWFk18HguWz3K4rzE9og7MMJ4unZMy0oqRRZa74AOsDSFwVXIdRa/pkiweQEP1OROKdHRScbz4MD47VuMst+83fAAACBwEDNteztGQnZ9ymvhVIm6nJaKe1I9cXLxG84vJCHVVpoKmm+fRgH/eUx3cV4b/DImZsktda/0z82P8ojxhAz91OMW/pwMPAmqNZuNzK9vGfFrWSMjbBra5q2qJ2RTApp+Y/3J2JVQwnw4ci3+7cabYWEztEEkLKuxIz1tPPn5iNCXSjSUQX+HZcd+laY83yVZj3w5alSyMLWtPxVKW8Unws94Cz/hW84kwrpn2QY32V8EUHHSanmO1r8HL+XdSgFBcyr5VfGkEQQzV+0GDZnpBAl7W+uJL9FUcCieavjNRNVjUM/GmM/nhubwPW6cuY/FxtpaIeUjLLk7/YHmEikiVLNgMo2i9uXRMNSB3xJKYwXdXL9nA/wEdKwNWm5wnH9SSb40cmwwuHSt0y70lo1eJ5SVdSJ2DiEIp26La2Pch0iM0wbjMt2lX1UQ8SC/0nCTijsFhTHd6gbOP/gJoJ8lTDhnw37RgeiGF8FUDVV5QDPj5T+aDjOMAEdDhmc88Xcm8uWS29tlUwsP/eLmJYhhjZAPv0K6WnLOiFQvA06ULjLoJLaKULlUcsvFMHouS9Ay7wf1GPLGUJ6H+6yM9R+65DtNIduGtxyfyPH9dFZ0nTiagMT8gguQf/qAIFxrUal3A/C3/idJjvkJWSuIyxZ7cjWAPx7ymWArjaKHqPQkjgDsxRJ6O7Q51LryXWQjaPz1jT+SzV98nAN4mud+fOh7yB4YxAJLTvTu1LyUh7/gTjia6vbQPwemn16JIXx/gaSvMoypYHDD32ehCkp3MBRJYZdwaUJxktaWVdEoa+BCgfYhRZgLN1gu/8c17CfNUXdkLUyepf7PuesKg23TfIBt/1EEHLVgR/IMpSVDsfpvfu1QEynf87GqCwk0fBjCSpjP8Vs/qQXDHj7uFQn4DrQy+0/9zmwI6aJR24PM9upgKh3FRlxp3WaB1s//5Vwn3Qnac+oZlLjHvYUiPAFeP/g+7Xb9GED6OSD9V3z9wKmxkeYXFtwmIHRHeNIT0Rg9qD6ZWhaM+PKYuP+pQnNLZJqSsGqilGT0oL0VBV8DPwN23jud4q5bbN5A5S9Uah9MdCBecB8G7L68QUa9XVvmBPtf70XwDATpAa7FuhWuHsdF2lOhJfPlVfrPMEN+uFJiNteRvWQNEkr8MEGmDYYrt7jU3fOpqHpeiq3sZGvfqF1V+Pk6PkM0SQ4SbnorW2aRBCpQqgsft8dR1d3IOGLW+UqFP0FLlsjlLbKvYi0Cgt9pM1sSO+xNVHyvXe8taY3b6rFJXOlo8AJE5ZbRKypiA/kxb/G2S2kq0jI3kdZjnNVMpG6dYhOQTbTTn88tpGq18uyNjxBblUyJExDtH3dIqVaarUrNIdTYUL+3lG59vVbqZSjk6EWnyIKUM3X6bAGb9Qm0HkKHgCtMoLPbuEGXPir08MWk9wviRVbagntxwBo6kzJplSEEQWWlzgaKB2wqt7pHAfou27C5EfnHa7oEkrpcr8t5QlOI09D5isC4Q8iZbWHEQh7765YiZz+LNocKyiH692mxGyMrXP4y6NnpGRptGPei9mWwEgpkm10uhJkiFVrFXkTHIo+YKNggXngOQ9+1J+XQUHZZI4bgDa/L6ctKxOR6xXeHMlb3bbAJR2Jjp7oatTVYKmnjoB0S/7y2WWRF1sRCSfMx9RbXANNXXZjIpKRhf8nFfOgSjYv8GEADKZ2idXk2MNZvC+6iM++zrR/fSg2B02pUPLXDKijd6NgCGYV2Gre1RjWJmzAnWzwhAsA77A0WmEsRBrdO7M7QYmNAdRS7hcQONWo/V8HK+D4mGIluLDmHt0GVEknd7jfgYpYmFYv+gzu3CbxNKIulTo7QX02v32St35+ceQUWgdyjTOcS0gzE08IKJTZcRaBNtpEzOuQI+ZEE+1t4z0RxTfXGwgvijAS3XWZ1rmREqKvNgT7CFuXNTeDuAiXCimgWYyETGZbNLpRsQ+3RqV1TOoj70bvMuPInxUpEcddNEWAKU2aWa/MsFC1LVFJ+Vbd8naRsNfA4nB7WLWRO8D+NT79nI/E1Vnhjf+yZ8UbQ/WxAXD1GgU+W5PIMrwCNm/I02eN9Ztep/4FbAwd4KKCPMCX6DWUp27npAACnAJlPvkIXkiMi0Vbk4rAMSQfCOc7O0ZOxot+Uek95WF1MZxQPiwnjZJRPNjrtfvc0teq+FEBUKeQSIbfVuC1vOVxM24QSVmQOXmgXE0pV4D8/cJTOWs3G8EjrjLHX9ZFkrb3HIOh6lZR7sUc9CrOhY6ZfgbJvbf18g/TtUZpImR792sumhPGUSXhBO9arzZ5hmDnc4eiVD67679gSF5XKLGwoLDTN916eYYwptEW7i/MHcpqRrkewSvK466ehU8ASCF6zeOdN/64a/mh8CmJjs2k/sP7Dh5mbvHlzCkqQPQJxZV1ZH9fP6f1Zu+kUsM0bUZAeSyjScArOXPOtNCxlNVveAr224d6fkVajCAO9b09mSRX3WWqGX0Jfc8js+ycnDYoAAIif6DjIN0q/q4VdJ8Wy8MFvQ9uiUZzfmIUCRjLRm7BkU78mu49affs9Nlz/y1zJC6Td2DKWWMZz83kolEZWRXutLo0bpcOotE7Uuj64fJ8f7NpyqN9rLZqUcMSrz0XCwx3wmhnYIVFaWNy1p9NfuqpjLLA8YnK2UVMXkc6qQqdQr88XsE/pxGX6GXW8QRvdHJkccOyiugrKpLLUJYdCdd3NQfLJAnsB/HDAf4ufO+proL+79IesZE/T8X/hAYdmTVwFWLzd2ErfvTh/Gl3vYc+Gzx8TZuuhKPh5Y+xBa6ewz5ugfbMuMu2sKbI2gfXOf+Aug9fpFdl20LyeYTbAwZ0mYBiEQ9+HQUGwU+UeiXlLDV/E2AdZG2zgwZ+/WUnCSFvoQrjIGIkzc+PCJKtHqvzi0zTxwPON9btmgdX6yh+eSHw3yTWSXBTq66w7yz0cnMyon91zWSc6X3KQlveXpbMKvAb//NN9VDuBS05Ed0/Ssu8ThtZKL1bfAPbGiuhZSSV6g58xq/p+VbZfEKZxuFmxDxOa3kkJ1XeiY25wARcQNiyKcT4SQiZQ/eON6oU0r6E8dVEDYn8wR0qGekiLepFJ8R90Abflb2ict0gMLtmUAZobn+fNB2TnDuszVmP07Kad8+ndeCPn1JZ9iq5boxp06+zTLvDny2t+Npam8za7J9+pz1fuXotO0dPH5fAZTgtDyYCLkuJg7GrHfksTvnmgLVSQXR6JStzKj19rr8TWW+VzV4wYbT+MPMQhRIdYqwtoJTwMYzyVJylaNz+ujywQtWcHIFzqqrjc2tUsSv0CQ3WyQfhrhFvWEY1US6tP9D7tb4eGuCIi2UTZFaFHG/RMWtXuT4pSSAGEYX+vgrzN1dLMot46RakQGwMe9gd6GgGm1sW5jb1HhgUvWSr+5wg+mxkT94zNwyJ+y2pk2K+5gspXjTUDXLiuBnCpXg+xClZTX62nV1XpSne8/93c/wxQIHBqwW31kbtmKUwPfOyK3i1KrSDhxhnuvHW9H4XRz19sY2lgCAAnmNIsBKLj33LUpYU36rfa/V4tC1wi7mFIAnNoNfVv/rsj4OTrr6bG2llnmh6lTaJJU1TEOoiqZ8M1fwU8HWYkrBPnXIPfGFg3UyUgDmQ8sHlPDlc7XqyQmjv8Je8H7O1AacGIlaFoO94gDi8PsO8CSEQ+J4PA2mCJ4S/FtaLE5TkZvZxrarsKayxOWngWJLPq2IUq7zJajREuF6wIO5Y+m7eD4521JNNSxMZceMVhr1hAdicMlEBU/craJ0coqbw6uaSmGwkPnU0FycYUqGnAb+BJj4cZ5G+kqNLhen5JJIFCuUFAhNaQEhbTBz+eWvoi7YJUhr4xk0/qiYXu9bPqAMdAgh/FsZ898MsrZNUNE9IbjaSHEEK6rH5sEmRZktt7lt48+bCm9X45+wvpX+JaaiaxPt6XeIN2mRWSffOrdqUd01fD4DG/TbGjUzsfLcI8HMipbJ2riHMZ1zHdJvrCUyKHV++PhsRLFhs8FouQFqh6D+nq3AcZQL0Lnb+zQPUnZRL7iy2rKs1DC6iUvYWXONkRg7ccJo/9VFvsCFAUHS3FAPZFkxspyI94RnaTdQ1w3zDVQD81q9CTUyxEy97iIBhAW8g+ZxQxJ5NIThWLHIY/argOQAAAAAAFf2QM0NPtfVS6yEd7zUZd+m5pwA1OBMjdZdPCjmz5/xMDkuf8q8EljNIU+7y768rHM1su0Zm8PktfQbJ1RTeBzlXdecqDo1dcLkDS8Bfh7r6rpUXZJLoKkE011MB57giGnWZsYrWW7tzcV4E5e7SsQ5eZtms0hBh3TutOKTC5kmoWXfertfAT4bQ/HoxmKyCk6DQRf/YMI8IqpE2wC+aak2G5Ug6CulV1RtYmY0CDJsU1MRxjAyPZOqvGCnLJsbSkW9AS08kFcDIE6AVbiMhBZ2i+wPGTbTELpJyyJTzUsfheTnDDwirr+cI15X8YhielwtuURWhrnj0sgNYHJkW6v7YQvdL5AfEkB8XvpcQcVYqiV51pQJ8Qz6bXqsPMWeCSOXijjQEo+6meEHj9QqRV6O1NeYUZ4QRgvPidKNP+TnNup+fXQqE0nZWM+GcU8QtANJNsgomKMmvNVZU8gF/ISssX6ZMR1llvJ8bREBqO4ka7zmPzDyo0DP1hFCS9qFoD9sRPkXEa/HvoKZL7NOjFvNSmNxHd5vz87kqGlKQFKK/tafHPRYvE6u5uZpvIqvjAVZbl32USNwcJUnLKWrYt7dXB+F5JbsWcmHom0BADNjXCMHAFRpdEkJ2tj4u/lQ/ZQYc9VbVe67THmf3toHmq5iIo7LMRAhW9Kfa9+fHLpxobh6iqwMG1EwC02+PvH4PnARqs1CK7+ZKRLx1mVHd0yfC758F8Y6RH3l55td/D/jl3c6z1lT/O/1UPvVM337TG3DMixQNor89yuAsl8VxApAaT3BCHISu7VYIQhhGd2T2Mkb75ZXD8VoezI10Bff3/hkuDqAwU8rmAndDqolxWLS0atxxbUCCRq8nQwsFEpoW5E4n85Y78p9kPTTz1HcqR3cjgTFacpHzwAZVGs1QHTkv16sfVO0dvMbozbiYbnaLMpy8JKCUhEfStwuo3edOt66s8Ku5qX0BW/FLy5/Xu0RR4OCigpyTUUyFdRJa3zoUsnmcLQV0VzfbXcLxS5Ltz+HEz7NGt7AxUpnqsHOBoj1xNMuR/oUPkhal4oloo2ynStM4TxL+An/fmf0zr41DMtexYMiorwiSzxbwC+vOmojs738vtAk5EPxhBClAhk7h7+dxsw5Lm9XImSHUYflUlggjCYvhMkFmEHddg41kUKJVrDGgUv9mC8oFvIVr2++w5XP3iPmDLmCFdvxatRkUaO91Lpj+k+f0hjqCmQYXgL0Whj6MUrkSbnlV5IpnKDhv7nKJiT/vjwHEMUg5QITeR3ttvOWiKxXj3lW7RtuRip/e2VPmUo6qjn3hk+c5y0CvCGZL0M/OXrzFiCIbDaeOpXDQ8OBbQCgeKvI0ti1R//pm/kbmYPnNUjyO8ULrPefH1cwmYeN+Foim0+l+mbtKwG7JMeomW49ni5po/dl9UgrNkY+hBwv6oCSQ85WJhcMhhDjxPX8fK7/tBBH6d+D6jz1eQ349rViw0PLNxNKNhawXnYcabtR9XNzMCtzv+YY+gImOx2bS/ocbHuLGLCe9BP3bSdiPdnEKxAXAvUNeqeQY0Hb4F10BDUl7h3t2r/8ORNE3Q4XdUQfxdbTpF4r4ymBshzl066TI2XSrHlu3I/kOUdrwtzxsv8GXC4FTGKiABRhLxo320lBz3IoGtJ8Ykkz6Ot7H41HlU/eWYlBtk+DNykWvoOsR4OQSUmovhxkeI5A+Ugbzrem0gw1OkfTLrAXmx/w9HbvxP0bmytmt4PP/V+8clrxT1dG9iwaF55qZMT7OHLRs6fgGbhGB+Mm17wiEHOOO2pKKLGAqZjDEToTRFd0ORjtiiS6RIsWS/9lk6+B5bI+e2nhlzAi/dZMt4kBdnK4QTWXcc8k277CWUPFWrAz0KNv6oHH3p2teWqavMx1uQsYu7Px9kMBijdn8y6qbFUVDBCww1ycBguWXvAQ+ESPbuNIOgenAOI3GCskWfpETFIlpRaAHJjFlyQRAIzCe919/R4d9KLFLQ6GCMKDYDaNdfNsU4ks6+X0vNI/DtvJDzciE6vJ1DS82a//HXWtwmMBB+H2ARO4Ye338/jdUEH3SmUD3MVeKgt8c6XXuoF5F3uvW3aCtMimjxRCYL6nrZ3Nep2LudwD1eUA6hjKWXjPgn/N0JyPtWb5wJoyeFie3Inq8RJSXABrdmQ/+SAx4fxir/pb4H7sFNhaT67JfRBuxgJ1DzywmGWnQjEJAdR4NYL+J+y7Y9zRQ5GmS/oX3xo1jNNy4cYqOrZd+on9J7u+74RaAcSfbrGb/ItSVYTnZebd2tRub4LlSDSzk/T/BLsVihoLZzxEe274ieQWGTWVt1u1Ma2JoK6rp2R5CMkVJ7MBFnXsjqhCUzukv1mHUwl78I824FmkQwEBEPvwsb7FkzpHiVHYCUvHELUXnXVpOIpdio15yX4vMu+QqfhLgnc8lOg7kT9vY2WPBdH4AmIiferdPhUl/wMEHCNuaQEW6rcsILhJ20GjvzyOAxY1I6QR2rAH5NqNJ33golAqQ/zbQ0319znAaSKkZRHOmgVgP3NT1E2qkEJb5+oRFHVSLnMAKhagANk6fLv4pDPuV85mfLnSdCPTzV2Wimp5QErc9E9ubUYzePneDII+eHo4386mf8uIj5xBzs/NUuh70DsVZheOsypgaK50WBvsDLPlpylWH3xEdyGPdh7bJs4fuKydFan8kO2xOXzstnT448KCeIYGWV9qLRkeZRZ/atZKji0J+aLSBxNILlXq1VyWkF9VkW08nJvHPa9LSotya+z/b9fR87x2/0HBv5IzVvq7zCFvgO6P79tbgem6b2WaE/xqWhlo2mUKhEL6w0ycMKipNAUpLjWV8xTSy84KDa6hBaTvJQ+FC/Qr0qG1uEsRi177O+HkIXBdrBTsKAPhVubDUPa1aFqPo1dya0MqSZhIpoIQ9ZnLUoRD6rR0W7kngyrt0NHy4vnreFFOlpymz0xxr1ZX7w6PDsoo3K5Ar0bS5WtsIxjBP8YYjsS97lzFjZUt8QHMPfa1MnK8YYvq4R/F5XO2o4FaEktPoAogPuCFCQPGPilsll2HDAzW7loBfqeleTEvjEmCpKI484jLYIzli7HixS0wG782FlkwzRLDTfbQRQgaR+xwaggv5dYRuKNaV+UI9mXgHX6EwCn+jrY5LYis8FIs6q/sM+yjDtreSBhs7wF0LKABqgcQGSKJNpAHzoNRjtfKeGDLyyOACRjROPK2x8Esa4fmXzEVzdyQPUDxRHqyqfJY6dFt2e72e3+xqIm47VbjyP017LHtTwL5xI7uqPN9l3DkDy0vmsLbaX+tqPBufiq5oqpX5yFvS+XBTspP0rDxmYa+/2gZ+QevhC5qZarTK1MxynAAAAV8AUs9rrrYF8OwU5WaLz1xRPnpza3fmkkK2YbxL5349dNxdTjyBFVZlSAcnJM+z+8lwnBEZKnVZRsg56ZqcTX/Svc03BmlOOzUrGbB8JhYylz3iYWV6Lz1ZTlu0bJj6Ic0SyahfWTfKz2Ld3wXClTHHkj0YxAhRr6mtWWOdse5EGNLmvoL57076iGPv54n3FI5kOpuhAXk2h2Q0G3s2+UsN1OepQ/MpFxE0LSWmnOS3+W2ebaNb4NJ6t2BkkCnmF5OK9MUmJYAdPlV/CAGnitzmAz1L8pud/2wZYXCazy3J+6KZEpxx9eKPx9u2hOrw6fs7hhtJoMV9E5EzM/PBej0E6RfZLTTRK6VVozEKhQKARDFoRQAua2QyQ0BciXUS8X6twRNtyqzuTDn/y5p/ENDnjSYlAzavH4HFkYx9iZXxlw4bFcK4EpnyTEZcRyzsHVQ3Fov2r1viuXH50GtLBKmaXy/jxs6ecnxqd6YZX8Qb2KlMZRu4M+2kpFhf11YkuLNAVOqdpfWaE5/4Arlc0VOqqIb9tS2K2H7Y6mqVA67htPb1eAyZBrUJAIrb7qytRWakymoqPSklc7a7KV7/5UEtbckpsXlYwzsKnjFOIA7kDOCmOxv5wP91OVlHL8szKuKncIlAPN1/s5CDDDpvmxoRAjAMxVgqBEifDH076hCxraIIkeUfEbsWw9evUJDq3DJP9mr3vvAAgO+66vHj33n5920sbTxjefoImIkC4EfnjxHxDR8v3bcKgvm+oi+apQTU05HdyBIH4CS1E9wEInYFZJcDrfgQbLwhfIjfVeR0RymUJm74ST4ItTXNNaavFV6iyzohSQ2mNYrAViJ6ALkX4K9yca1pgJv14OJbvi3skTTZ6r2CI3YwlEgnWsn0MgQWnuvvHVVstWko+Fbd2p8W/kiozjKlHPPXmtHqYgkwiCZJ1gXBeErjKbGhOuwlPpSKZhbjxOVaV4eVwSKUNFz51+a5LAszHGMEy3a0SupK0vKNJtSA8lMBp8M1iYJO2D8bFX+B4+MkoOucXEmh6iZNmMTI+/WJWtdKk8VcCtcwgPcaviiAg+AQntSTDr3EqL3w+x3eHI3NfZxGORVFVdVgrlo1a6pKFZXwbjZe5kurDWbPBMzRgL4Go+v9e8+FE3xyImAHJvhTvgI/VcpYUrvY/1DmYY/lpGRQGhzr4E9b8leNmSGpUhCVKccSkwVx49t/9hS4lImoYnSYWL70bKQp7SKC/dnMp5CVeXacYIsilVzif3PT3+jNpd256OH45rCdGIgubbKyFSqj6D/CmUZdUjjZ6edF6CHQwL6cjO2/jExeeJUnyk0aIdfElA53CUSB9LGS2JMT08FUwHTl4ip4hOUBVRIvQKZbfmgvB0PXP0A/+0IMgZdW9jk9hULymcnmDexpkP5uQndSVTiiLaCdC/tirF+Rdi9VKBm1DQBVx8kZhaQROZlG7To0ox5oYa3YSjLwwatpMaDuBVmxgsSv4lC7nDiiQizJnI95NIoQ4DcqGbbXUn2ftRsaC5uuGvtvuSqCZ9WGbLDmOknC7O2QP4+9ISw9czgtpSuGDtg2NJ1waLh1Fz1gCGdbSlZY2WMs1bfodgpRUNShH4noF95GjIRzDacebY2JoNbLYdcTUbfXemjuskd0ENda+DO0eaq3+6R79cPsxYOwIduh4yhqC5XnKqFJG6YTjiRdMQh+xg4R/7TSO7nUVSGwOP4o0S0XqiGaRdDRlFegxNlpRZxz09fGAYn1U6H7hGyIaDtKGigGaq1XgI93KZKGyrFveuv0UTdYj/pc0PW/4efwX0il7ZZPd4aJy3Jbv6M50yfwcTQ/XF/RmgEsY9S1IhSNtsn9La3Tvuu6jaKAGhlVhiQNX0SRjJEop7sK9eeHiMnt6oR1d18IqLy5grdTK0hPqVxQOVAdY2Kb8sWb0LHRvU/2QwCK9ORIfsuT8g+FBqSYAKuB2FHrdBOxOJTTLcVpz1dD8lo7Eds/C8a6eg/BLUuLMvF4+sRngIF2DcIgTqPYWV5weCwAAAAAcbKnRP1C009dt/s2dAHBr5RIp0wcB0iaYrAApserLkLmJUlYxl5UOa0cFrY0JWFUv3czRrLdHAgC8JKGAT2iej2CBEajOhQPN2NkSThBgJpUk+v9e5cp+xpWvJIrdrc7/Z/obi+x6IaU3Z49CzggMGkbX+L2yYyGI0+yxwKMqNT6vgTtGsIWKvtS9yub0M5oFWwTOKbzUwKNB0sl5EiIARGoMKkn/UqctijisaBDL+JKgt65v8t5hVzS1qewJkeH/hxSPjgt8mtMep2NT7Q1skYvpGksH/6gB+dT+yhN8cHDGnzhNC0V7IPKPBkMJlEQs8UwIkKQ/QZb0UPNhbVOcFyHYKhmoKfwRL9pfqZbgWbqmU5Zn6LHPRU3gcFyYLUXaduNZWEJ5lWsvdbRh3uwIr2DGfIszknIGaSYXFTZY/iPi+VOWG8cu1a0mot8jHxCTbvW5Mo3AuWlInqOUvGzPfvqDa/+c9aM6GMtiM017OA6oaR94iUFRp5J3mntD37mBNpD8k1wRrw7T+lNzsBREgMpmeEGfF19beHnwZTGZ/0sWdS2imi0WNGltP/6nns7kCtb47xKsRH6nklpOsfiv7PwkvlglE6on/TNW8gN97w3Vad4yx3u5q0LS+0k58OA1lQACaDZWKPSlH6fpuQEnm2qOrRQ7cYNuWc1U5hP+qzTcE1/KdzJh+VdvpynWZQrQ64xyoGcJW7xw8/wsKK/jK6ZsC30pc1uejyGwYvfc+lfngIWJBZzn1D6E6246YiiybW3MMFhoDFG3N1NIVo6XYqpYVGgWCstHFj2abR8y5X84fXfrE/3sfWVm4p2xiQIekqHgs4O1gffkRrMiwLr3xsk22umgo1C/YAMqRWjFplGQqJWg80DNLkLY974lS1g1LIwiCtMKQk6ibDt8tvcCc13CZHTzac8CM1pCzNbnhoOSb3uaJHwjqbvVWsfbSjKeEjR+vCYByFdv2CplSuII7v3NbLejs+EXtb54nmxxIJjgyDK7nOgC4vU08giN3A6Nm70o6UsabTOQjW4b93c56etSLf6D0U/7r7d/8tZJw8J+VDzDdRuyCNnx16enRjGa9YpLyatAXTemafY6arwX+IhlL+KsmKIuhzUnMnLffVdJfSVpFP26b6vh7aX+9oZ2e+k9x5/nvKudN3u/9w5nNY3I/gJvz2Ji/6/+twYzWryg+zwqVkboyzPQEAocUqL32yyGGEaMN8LIkni3Wbou34ZhY/ksaqWcG90SxjJXeZyL864QUsIUrlU9Pyr2bQ7/+oFvXLKf3XziCVrkBkurTDdUn8J1PGV/z0Gjaw12uWGBLgguYcjEWlAVvBaWltqgcxdcgDZLdJeMb6su8rxRW9da4dz2kDrMFnSX2msrVIZEkzNW1klNzwCg+zO93UPnfMbcsgYxv45dS33Yl3YsSZ6S4F1gRmmoPYleVndq5FHpUCGevd3jxvnxqKt4shAeT0kpPkgpby+IDS35Tt/FxmGXQ6gSlyVz/pTfSyWUIKEm/g3Pj+VJJ14++semhicj6wlyDtlawfq7xEeW7QDYInmleMGJ1+k5RrYqpaYIxOWgKkGh62ZnFoO0s2ls6Ex6Wlyw6qXrHFo8Kb5oIxPUWdyrloxRowvaZz4eLSoNptBf8GewljPn7kn8rBjIl2snR939fRWZ/HsO83Q601YrIh4KquNrqWdKv21viQptIoaikHlmx0oG1rjczu+sdlya5AAOfdIMj8bOu6nQDI9tdz7svcdTT+28nJUnezBsHTc1DMB50DtFUZfsV80FWLLHXKLM+UOvbwdWBsLNjuyDk2NYNPnDZG2OnQ+WIOvdsKPtzPyW4RsmQrmiGcqK8RNo3N45mJcfNZh4eFncsVQsrKTbKhAnyubsrsylElQWR1dv9M0czG1RmiiCk9pFjXslpzyRKZDaXEfziSoyfN52lRiiGZ+s5akG16oIBEtdifApigS4ULEk/Kv+rWF4DkvPVSFwIb5qkW5eC6n1qNthBbnejsqqnRQajpz0hCD0Q/IFXPtyO/YYT/VD1xUtYr6v9tXCQGKCY91mWyuikKb1c2p62Tk9EbBVO84pbxTDKsBFqrjifDgXFs3XOnfWUFvC7HbzzFfjK5qybALG72meBjmoJ3mglE0urPKaNuQupWYNvH1NStO+ZAfl0sJqwPVCsKY13v/wqcnFoyizCJO+V8yHgAAAeUDgJufYlgPfv8bmq15lK7FmM5dibO4aFUn5N/3t/fJnDndYGabF77G2DnfiiOOJbxHlHHqmMwMTM1M1KCn0YDPhPLetylbPyKEeoUXZUl6FQpplZ1e6WIwtQ0JnIYNDyfadzpjOVF4I3VU/6QCT0j8iZH9SgxWtFPby4c+kyqLE/IWsLv3xNRnhAbEbuwfAOYZZs2vVC+ubylyJ2ALQjHqsdC5Rbi4uGUJZzJ1I2ttdMBUVFmG7Rgn398uvrG53gzXwTlC3aFquX2Mt2ahw29ZZ6JNBYIH2Rm4vS18euDMOqjGCsRgO50KV5xjFjVkYYRy+8+J9nOH7Svgacnt+e+726f3+bmSJ2m2F+83OFk6Y6iCQVSBANiqtzyPBrUuU8l1eG8Wd56n02c05kVNnFApL2FKr+0uOOPF/5BXx+0xrYLOHp4gm5XNiy3D9pOZRiBl1+5Mi6+zOH/qbHQlurNO18ldGDt7h97lPYcXIMOVMsM6JHwFLI4n+dZLSbGSS54m52vnWm4hLuYTrzWZKdgC8VWDT/6Fr4bmG9M0AW2udCf2MHQ9R7/Sc26/YfcfmSD0pdUdnZAQzoaBq3rRZkZfzW2W0TcsX6iGqGUN5T9lPNaJxnlTAoAoWu4/1+Gb5QSoqJ1CX/iTgGlmwxQL5zzDERR/oIw4qWarVlTFbV9tQwcLMHm7Cgmk+yVr9S4q3k6LRGdcikeeqV9HmBNI8BCqVg6AE4UUpuVOpUikhINbYeI96xpJTTas1IIIw4O8qMLtZbhVP9VaSm1t3BRdAOoTu2yw+cgz6gU935K6R0kdPWi96TTqivbd4N5TrlKcvY2TptyNBkm32wAX7qyDMDuyK8rhGNcKLilSc/d8qoQrjMG/0XdkDkEqMxJbZq2loah3wkGknSO9xNpVPLJCIIAdI6JrSfy3ZlIuK0AyqLbgEuIbg7DR1ZEn2TlzKkXnG+Xvx9E2WCq8z9mzjtj+qPOeTW/Qkz5Y8DrQiX7IdKcdkGXZ6tGWZ9PxIkcJaso73EvNUv5tIvEPw+6lNfclKC31f380owP6yCa24NAPvFVlwjcOVbnDGE84SN2KJAmnK4eLxjf0s8gdQwrwZepO7YX51LpCGX19++lY4vv0cJ7TFgKu3wv3K6soYto38JQgMFFWNbR7zmMq4Tq6/+4fYDipf90/feoyOpLorehe1k7Q5Ej4dYIeaxg7G/VpYX232Zmnvg6XGWGhwyptQrfvXt/JBLMUO06DPiranSZJF80QZyVBt666G0ZLYh9WpyZcYdxoj07JzMwqNmPvIiXESLFeYyXoDkPDLFg9Y0d0WhOajiYxy9+rHw9So5wNxfdD41LpypBkUUUE/h/CC+9YeOE4M0REfIt94n4OoseOzolw6telO5HFc8JkEs3oZo5pJ420D50bFnNI+hk64w627hN7WZiAcMZzg+JqNOkqsMZr9hbQNXTIBZ42eKMLqiPcjzeu3cKFCIv1jAZ8kyDlOtIhlXwRZsUqHS7n37oHIZK6klodBEAa0axVg+WMGI6JQ6Ra3UDkhAXGcCBSvBxv2sB7+eqGooI7EI/PKgrgJpbtwbCiCj84iVyThLAZkpaC/IKxgepFX1dKKdvmNh7TWfQLlCRBxSva9E13XQLIQBFddGe/oHS/MfgPJo/SKiPRLqLGcP3sfStHnAAGAK6pr9j12tUSG7Z3Ilme+llihBIUg44dSXpNDHQZoq7uHSpz6e/Bb4C5Mdok9j/U+nG/23ZfS2xUJ1vEFe/zH1YmdWvIVOiZQSP9oQksKGaQTWSG3fjbn8BrxUNyttcUUrGD3pXed2LNXRqZyZRSzPrjsPdRgQ1byGg9fzIhOYkZhVCN/ePfSiAuCSmKJEczhbFBevgjd1YvFYOXsFULTIZOzS6ltvIEx7RIJ9DzjV6jmRMfilafV1hepBJD1Ox69tRq/18+jUwgfazt17ZdYqcHVDKo5vAHVSHfhVeDliht0cRH9dwPdkhR5kSqX5OpPKa1Mm1vPNRyTVYLidbCPy8zliPCQH1X4eddpilylvZPySu7YRTswYxpNSd00xIO0UrS5FsxcsMDa9R6FwTOYPRXuiZ3tb4DdJtWVTZeJEGf1wVO5AMafYuptQABDJ7TQpqmxfV39ib9sM7oEG5K2XYTfnarggNh43uSyBCqbzgX1BI1vRLPtIrZg0OW+jYrShqbjb10v1iau/6BJUPGws4enmhzHU5HFFzmma7c2MVgE+Gz8tinDIt3jW7hJb3jrrFvbyDlLu994jCQdsRsB08CFqylh+QTXEyCSuTZPTUdd3e1E/I3wSyJpq0MRPADdx/pHp1Q0W+c1+hGLZpzbTHNkz98kAtH9sG9PIW3TwC3Bx6qY+nI/bfliDnTqmSY4GXbHC1pfl4k014T2/T9ZPzlS1olTWHAvZ0TjHV2QQmW3orhh0b+TK0Ov2HJVaEsU77L42KnhNskrjK2xrWIs0D9umShBe13kcIc9w5eK8jmKlCo9k5qqOZmRrDVmToJqlepaHW/lUiDl9ks54wAtjAcoTkJGcf6Cu7a3VPprp5U17dQpyIHGmHNACrCLZAf+Z+y96AvfvkebWBbo1lJ4FKkLAuD1Z33jfFGjMd9woVbCEaCPj27Csd59U00g9kagimUcMDyQP3JUX6UOU1i0jTuEngj217RJ73apwcBgW1dmIboq+Mfe1sP3BYHhJcJIpZmuC1p1fk9xhzfvHmYW9FQ1Uq9smKmSGIT8VF9QtuPKdOnjiR7h+jOPNWxqYEMcXixkk1lYkq0QHfkL6D3HXPcMC3nHZXxp0g6iVIraURfeOtMSxJa+MHX+/JvG6oZlsS++ZcENHK/OQBPz4jHw6zhi6qJdTyw4wK87Ve4jqO7sA8B4y1apPj6ng+f5OWEPzjJEALbeLY9w+g1OLUZpJ8NoRKAS7gSHdXLiJjVccRTahJoCDqMASzNH9+8nOE9ypOfiQPc9pEmUdJ4/Lc8pnZhupH18yedwstr4WWCcyg2rHKn0o6IBAchszudtxRB2UqaLnoHk0KvU7Pcyaj7Ql+t7iSE6QBhAJcb94igrHiUXFT9YpWg5oBgmrvFImp7tlq3QZ53cndZMjbsDnRZoBZ3LQ9gi1jEgAOneLVkr/RGMYIKwJkfN3VnEUBrQdntj6yQ4HsiiKotIymtDkw68AhKO+NftpGyS/LcYXebCwWWA0022deVBVWCdeRNeuUZaUx1AdyzQVWvTBXCpafbSbjV5zPr7hKibvnCBZIWLfb3BrRTqlDaln0q2jYttY/RXng5FgkDRZ2tCw3ixzvkyuhVhYy23+YDipVpGzDJxH02k9CipyUwQq7MfAkw9gjFFNTMxrNNDEgIHh2gw2KTLXpUOtM5wOGiDjru4VJH2RgA7xoJYNfkX06qdiLkdQvK63w40ouM+TH1lBtQizpJe7XGtxHFF0PSlKRjDy5b3R6xIJMb6q2r/nlg138GD0RSpxbUrE2Xh/IoGpB1W9bI1JWIkNaKWIwGqHTvgZO7pIoJtRbbQKnalhWIYmKh+BD28aQ1hLOdEs4DtSbhPrQdViBqugtHrooAaRCxgP+x33U5Hg/WerQg9O6CBrDnqw2sCftMaObNsavs+q+t2FReXD1uaE9IZ5hoc3F0Zk1WX4MU4M8HqFOEfaQWChl9MoifOfCtj7MDToXb9Ym01UWy3lraRfIcXsWYfnPjlefBmyOv4Pt9daCEoy6hACbZXAUxIL4SlkjhbMkuDX1hwixlGXPeHOvUE+ZbG1lZMalhDBY6gHaWQOuMQQStvCIFCp14DcabYPUm5VALJmdyHiJ0jnn51xbjgu0o5RyBxnFSilzeOh67mVSiOn7dxOJEQ5B7qmTTPUr8xoQOebWQnP4EKxJo95j4lFkZe27M7/DGZYL1lHq3OT3+Y1zm9AO3LJVzUZQF20AhVsvRuVhiYbiCCkQ1UaxnzoOAT1hjP+/3hg5WgMsBK8nLeXPrCh/VegdBd7mKvqL2CcG7LNXi4A3wn8vlTecQ87xpepFKE6IAQq50H2R5ktHAmAAABG4m0nL9ygXTGltbcDXNfwEfaGKKqYuSvxZMyLWN28JHoMgVmeQADMvZFndHaEBVDqKugqbJCuFfZCiYTlFjrbigTmgP3DaHB5WQ43SBtWCCGiMehQGBvsNHijZA7tMqOD64/w2G0LZpQ0aKwTKn5z3qXgad0otW0nlQxMsFtxuAHkmVRKs3Z9n6QIlD5N9ecJ8it5FeRClfHfzOBuq80nsIf2aUDbiyj49oHRGQ60ZdILnlZaxXdxJYONNUtmTeBWIy6xztAbUlUbAcYlpIgl7qzpudyevb5B8iwmR735/fjzDRHoQV9LSj6/OcxYhUjnRWviIKyN3iAsInsa5dn44guh6WA9oLvSJI41PbQ5OUEHKGuK7VsOrb7EtOt/zyt6iifPrBZRflqT7fq/+KQ0tjrl7teTWgt65Rt87hw5QuSM+i94S5qSlCTevTfIiLYNnWoQvx0mFulLoGi/u0zTvB1AgPniDGzUAX1dpxrAMWaLi9FLP1xKqRfra1lb2j+aJwRoZkFT16uAAM0FQ0YOlcd6U4AvRkBebJGdyCFdyfC0IPAf+UDHCoyW7LWsTdIDx1KN7z04RNNtC81uTSMQFZsiNluPJ4SYdpInniMBsqCDhdnQ7ANMd9JUuEgsYxylmraCOETogFDexMiCmLHFB3Q2rwEOt2CrnUp9LeGBN1cdjBMZFF+gPGvD23NPsrC0uYA4WWI3OBA4LUbwj+jxB1dBLNTb2P55zJ6VHNu4E0nm3yYaEs2/psti6ERrW/HayUHg/W09nrEpxp0GN9K74RsKyHKYiHpxGxMaj2BxZ8Os6KTXodjxffQTqx9Unp8a62VU7rYAc3E5opG9W04FuDNS27pwYaewZkOrQVh/l/7gxpbbgrxhd9UqipcCFcuuBzwaSL/aj/yJPCYUHr9ukoedpbSjfjnzo/bc62F/AfGD7BAr0LWoHF5aK8riD0AuftwN6edHOq/oqw2x4ZAwK/DNAvz7ckR2nYCv6G23+yPjg2e7BHKOPpQR4FGVdcqzkrNLxQe5RQ6oenKuOE6sqlmTBwn33nCQOl+pzsvPq/kpkJL4SSc9n3QsBPq77wT2VUA8z+U0AhpopU5r4++5EqpuCuzE2agaBAizvqZRm5hYvsShL9crHH+04OTc99Wqti6AYtPUaT4h9knvAUOYnb55nVcwj2JDswa+WtYvzyB2ud8Y4GkzFWnxiK0dLROCOgEGFX7HcOI/AYAdCiWxtmaML59NhH9iIu+SgkRRyj9pUu45RhEygEOL79WeuAC4rwr2e6zyN273CrgxbDmom5M93+KchcMf6g8E4eZt5jPukqGdle5hqoRh2Qq561G3w49IeKgVN20Hm96Z0vy12cEpemb6+nZKpAasFXj+7xXoDhFStoxcwWsaBGklfbbUzjDsJr79wxy0iSJC63BDhA0UrtO7tLvOBKC/N5AuDEOQ/6PMIxxs1ATxQ0PGlYpPgDEX7tnv22VANXcY8p09Lz03wRrENGlKE4KggNXDLnAC5TEgQrs2IWW5lqech0lI8+vDk5vvA8HCij/VpcCAXZZQ9ZEHi/VxvX4k/CSnlJ/VXyGJGZpo/X3UW8WCZ6nT3zlj3VIpo7VuQOQymT0FsqKlfxCDfqUEUAPP+4/g95KtGx2XUu1JdTcJJ+/HkwCDk56EqxRXpGOuPgbEdu3zKQjUfjSjde7NbU2k3K/+mmD2H0qEqltXU2g4xr2Hzdk5W/b+pSlD17dZJ9aodJM21OLmUs6xR9am7+UStOsxrkIC8HsL3wlhV0bYyDKIBjaoK4YaKtmjAMZG5bQfI/xkdD77bz1XkCEorkg54uooNiYbgDfNHfFxPv7QqNP+dWWDzOffqXb0GE6bJ4HM8baHDhGVb9XPH7UOu5POe86x3pI8hHUu4hgYQ/22spPAzsNzQGJQwNq48lwPwp+GBhEVos8zK+zm8GrworjpWxGb5TIZnvjM8DR2R+G04ry1jpfHB9wnxC5TBYVs8ebM8C1VS+2b6n/H9+LRieZ+NZlb0L9vvLjOJNeSHHcIpNy/aoCgu3b3it+Mspx4Tvzv/E0yIDDJJuA4C7H5SEwmYsAt1lNG4t4gpK2Vk04yyYxPn9sby7lLe3ac3hany+oMLEBtDAZ1pkmSKI7VgEgZo9trhr7aI9E/WmI2BbeYTAJhoE29KiRsoNy6ndZEt3B25bDvHbJDutriCMkTLN3zXjFVoNnSxhRNUK+IfnjMZAzMgaq7txOQasG6qMZ+Ig77pVJ/ev4h7klOWIRvrGUe+vgViGpXy94EbySmt475xVVR3yPcXSKHlP4v9TikYPMKp380yPB4hh8aqQvAYhL2aIpnfNNJARjmp2q/3TzevCJ2PkFDcLxB53OeY4O8zS1kaLKvnrqfRfJYCh0/YE8jVuHLQ8oZ8rjHzdC2hn7Yal959JdJrQ0tw4AOdTrAsc5/kjueZCY8FuTOTGUiM5b5iQKOcHPLhDC8G84zA2pTcHlCPrzVlmRSQvSA40P+zV5uQnGuRJa3u0VH7gcGDm2dowBf+0qRXvCkwkjHHohF7cE3LGPJXE9a6mw86F/W/HzNVySCGkwFh+SHlPUhXuWcA14CswbW4culFcvOGRxZHSit+pg/E9qTuP45GAR4SpCSLB5x+Nil5Bm4FVDdUABpkOk2pbdfaO4ojjGr2j+affDOb3GU5ErTURXQTdsY62zwLsNZW1jrCXJB9mZiLh87ygWUfqH3CK7qpwB6nQpWEix2isrbUYCXJE6GH1n7viAqNKWr0RU3FO/MPkyu8aRZ4wT8r50wNXU//WPUG27ZMfAUx6FQK7HJY14D4C1gzmFZ6X+g2mDbo2t3+DeSY2Csb1TfD7vWnUAry7jOdtOWMdPM3TXEU30JV0xELGLtQ/TxEW4/DtGkWIc5gHlYOBIkbJ13r4DECP/do5aCUGyzZ/5xHahsdQewoiIE+aLnxPRcs4OApvqT3IBc+oNz5dmaPupojl39lsUeneBCMFc3qzpzEotbNAX54pzWI/Uv7Yq+Oir67RSAaUj47hB4HXdMSaX11sqbRGq5FWdLwdtYnu4oZQ7pWs8VZWSQMCubMtiPWMQMh5kPk9U27peDSvQF4uWwitnQojPrlsRRHksxcrVAGzL3BHJM4a0eRQbut64U2KyvTwvSE0OSvlLTJngUDaR4ZKT4qDachXK1dZSiVapUU7jvgukRo/jHxp1hX/o+6gvFs5HBy3T6OoD7aqRVNIrjiCoBAKS/MVzOPYVwATIxeKDi8GH6Q99iqZuxTehyFxKzOTHMyXOjl+pvo4VgPWZKqRu6Ds5ZvWvY5Xvdcq53B9edbTbpkuHGiyzMlY2UJP8WrOMpSosw1X6KB9q2idoMVWzDn5hOAol2D0vpmZI/lS4jPRUvuTyzQfKTLQVElv4AzPXK1lf7xFT+/A9C8BiecAg9UhqsN07ZohDx3FYBkhCGFQSISgAaB3W8vTp5rKae+4jC0+lKZY41j4nhKDai+kIiGVsxSSoXIFPEBoY/TWZ21HabAoh/fUnGMjl5pPr7zu/hMX8Ej6IC98FUmuQnY6ieQpEe3xltirZ5zZ0U6cvj/9mmc048YXMFcaGSU020yqYHxz2tDyT905gDlqcetNwDgnSgDJ4VDbqsxnu1qIZGzw5btuwCSKAIYT07n7EJJNxymeDST9yZPTPJF1D59ebsQa3sth+Fqyg2J/u5vLxh1lW+FlmvYbTvPSUzN2bivIdCP+tq+pcvQj0MNIqDyEXsOkjTx3ZRvO13Tu8xR1OP83LhA/09fZMno0FbyozTAqEH/9mbmhSkXsuqRDdVLh8+BAeSEhQpwu8CNrGbb/msACVkyEvG4COGKZcYCQfel9s0BYM46K5H2f4hJpPt3lKlYu1MqO5CLpIqSKDD1cDuUZ9hFlcczXGI9xVom5USuY2Z3pL2IhroTGhP0p71MTMOzE6iY7wuPjvGSDdFMbL17WlNCvrz2xz7ZZT0KJ4p/ZFW7weR2LQVuiCBAN5LMGmVY7iMtCV1/qSZdkDfY2Eal7g1ZUcBeZPw/6y5MgfduinWX9rS8poSd4bZNbdxTOZJj+JCIuXxAVQQ7265IkThxgkcroOf76/biaYSLFHnwBqu5f32oYH2n1oEIsuv/xsCqJwyRZADUL+pg/N16NnaS+7Q/CwUC56F1xoZr8MQdsNQ6FJcwyn5/tLV3TlKkoeSzYUrjjqe7tWsy06BAdk8QFQH2xS/IgTV1mthnnvqW5IHVHPI41zA2UkIOY367v3xPnDc8ZJUVrAAAAAMHz9jM5KkBPr37o7LAaL8MDHiXGwoEoIp0mZC8yxvv+GsU1dnAvyV1rxWdSWKX7ZeFfLlGLtt/b6nJPt6K4VPDS67jAZuOy8Dy/OnLWHdTcTnpeDRRUqpy1m7PcbIlKi0l6aTtn+OD14sip6Pp6wivpwD/+Kr5QySMVsITN5foR37/9+5m+gs/yzB4s4lAr716ASfNWF6Ss2x77/KMhoZvCkqtyPNmSXiZxrXlTyEFPzeiG+yw7Xit4lghNAdJ7xktY5itV00KTGUmUdatI3LLZMdCQB7LYEvE9BXYJKxcDwMEbvYWyEUvETzHgh2uF4OXrU96oO9i+O2ULJVrr5TwTWPK6jTEGCmX4ZCRPlJzwYTYmeS11WDuLJB9+J9uVtbNBnfbNrnX8DcsX6BsDomoXpqcexMVXK/3BVBetUk1qLEs15bYD4wULSAVnad9KxbCuAnilZmQw3KPPjWJadGIFMvZBGTKsUydbQoUnl5X/GZUWpq8OKtI09twAMHq2pDDLA1yfVLMz9/m0TWOlAK7oyZCf4V7Fcdf25erMIhbHveMyRjThGXajPFnQ1eeJIpR9PhE9NmXKAaa1BnHFnAJ79oKWFc9fNvAF7R2PyndVPm1pJIDCqswXg1oy4pQr7kpfMlpA/R6s5HvnpwgdTIP2wQQc0Yke0hA7o7+jepoE1BQbnEqKdKzSMqPADcDDdZ7XIaqFPoPFiZ+8MpoRQ4kgVFqR3APjLbM59u6RAGOeGstZDlo4YaUTxjjs7ZPMa1y+GDj5EnTz4Ta8+JvJGBD5ckyHaLrH5Z+Zds4TJWOQLG6MRGrHtxoOyqHzrez1d9o3q1S6cz5udgd73EWHY43wM8Tk9n80XjxbDLquVjjUadWWd4HmpFuPq3WvLknJh9pv/PNWPVxKBoKKkBii7YmDmKyvft4rEKYSbp8NkT2uc/FwVkt8U/ooXr8EgKmiriBnwQ/CdZEXxXA1I4EV+uLW4nqPGGbbzBw23FEAAbNXVhnYfg5vmI7NmHQuy6IgOiLvjrGdiiV0m1iMqveLjlHNH6RHMWAB7x7Y9mkLn5ptSr2WEnqAi9Ex/SCYaCIFMsbe4IlOz4+S15S1hjEL1mfgtx975YEXpZ1e6YSgBSq0P/16Pnu7/gsAl8xX8yM2VbSUr9p4EE6dlS1e3D8DyM7gjunB2prGSsTGPUDRP99bs/iM0HyJj8cplwmueLJCJVkOaQYwdZgxVNmdSx7l6l/Q/MVexWN6IrkUIHfzK0IpmSRHcFRDCrUXHn/6mnXVn+Ze2MNSKVSoCRjIs1IjjwBfEizNcWpG95YHoHks93yO1quhXz/segeilNV2Jc6mBXCS+7BVbJy+QviwLR4QuPceHkzKGMi7en6rT+biMzl9NCcoTS5iojQksRIgrbzOrXhpyr6wJk9OK+E45jHN/Av/X1WNw2Yb6esV2Ru9ZIM+z7ok+/l4Tey6OIHYLd9qBN/VgkmHHqzHnE8m6bqTe++XsVMSWCJYJPMzjmcrYAgkAXbGJmaC047j0nK8EC3NQFcDya2K7U3wfCx8JqwqmlgoSP2jHMdHDNJaYcQDuzWGI75+EVgFhbq/8JSovoweY1mEarwt9KRXCsU2l3J4F3DCcyGp2GdXSrdxfsJsDl/Umj8MbQ9jmbesCmPCiHMqyDooPuabdwIDMCwQoKkKTlWmZpYdMFkrZljmqJY0gHXQBjHU/VQ8TmNQO20SpCV8bY7queMa9drSx3BpFzra1fO6g/1vPiv754ldqjjGTGXGK1Ri/osMiPFD/zGTj6p2PGffDM8c3l0lOCMyznR5lw9rU+Ec7aX3cl2aNmG3nMJBW2GDw8HpwyQM+5XvxPC/GW8RjBRCF0NikQ+P0SDdI96Iu1kbZmu7xygGFXHZxmAOWZ+pVIJVmJ9X9pcp/R0EtLcd8PLB5GTdOn9AuglnJgLfQVABej1LyYH15WXTpcHN9DQFD2RC9qTuhT0Lm6I9mzP+fY4qwgX3fl6cGDoPgduW6HlHL6ZGqQkSSjWYKlsDxyG/Ot5L54CBZnC+1Z6SmQVG/KXAAAAV2O/cIciQ493Z+K/WIy6PyoIOM6+nSwcB4ixYdGELuSNEbqWSz5hNahUzR3UTVqerFgW7mEar268M44psN0PybsnHdg+rWxkc+nKVv3Ri4ZbDWIwicQIPztUyyVJcfTJIPsALHh860MelTKckzDXQkOhTXmL2ONxrQdXrPTb7mYr+qWfqepetm807ic5E9bhzPm7P55a8OznP6zZlRm5eveMDgz1A7DSsQE1BRRGCO5sCPsEAO4fmoAbaWNFZ5a5tUpMMP9pPpMCxhjkmBXV9jwBY3CnWHtp1d7Qut5R3V8YjbXrwABfKfq2ubMM2+1X5EuXLoAzcimXD4AIJscaJcCmLokgiYBzZuiqf0IETPhGaO7l7YiyoE8aRoimlYu36cqA1dflsHK5owIkGNPEIHrKanGKYi4uPmXoTI/C/apCUXIhrU1C3qdbXHx+LcH5xBYu2vWugyauuLAElG5EylH1ZTPchKjLMvsGWlQKDu1v3DcF9FW28wDQGB5B+qVOKRUOH8BSotN7IYDoQSsOFRi8AdpZ9cf15fiu16uC1cTdjGh4+8KioANaFAiyFIEm1SGGZw0Ij9TViG1a7vPtn+VVsV5zyF0gCW/EItfAv6LKmf+YDWq2/DIXZv1rY4Qiu+yilWtIZ7BHVgGMTy2dgEAps/Jq82Z7NI+QepAFChUplL4Qx4fYl0ZKc1RrHqUVhYH6YD8hENnkLj9jcFFA5PavT+fCzuLwcsmR4Wrb/zK3T63UKCyvX2BxPIyKNSbuS4why4njfNTbaN8jzC1/1NxzEb0eQEtIOn0QLDy8XZjw33ql+gTQBBDdt4aq1kPvUsAKC0ZSmlpYK9xxbOKGXx3pycXu71HX4inceRXQfBrafhmpI3vCcZ7GqMlH7+Z0HEqOOl9y9f2jvuiEl//o+uZySrk9bqiI6FQ+6z9uY1taRM/91KKopSgYZ3BdZkqLjtI/4yKBQS2/LW97p5aNIMnhJNCX3Xsn3xkVB9o559Egfdbum87yw82inSvHopwJ4DdKZ6VjK6FjWD6aYhgBkkuBZttSsxiuzGu5eL2EWwqGmP4pdQulLm6/pAkVlb2Td5/SrAwoAbLvG4zAYgvlUoBklHLAWVbvxQk2AwAsSQskfoCOqfa0Ny+4x3IKRjXEOOJKM3EJqNvxiygw9mMCdE1iCVPxrghNxy593p5vqSJKpcXZb6Fto1dNEK1MyUlMRa5TYu9ccMGd4a2OMMA8EbOv+B2zCEpCwpj0UUxDwU13dc+uRID86EHi+BH4NKvWIKczGknW/vu+UYvTIvegwGVl+qQG8Mp893wMnhAdWTBmvqq+2c2Q1C5xN7jG6dEd26Ib476khYd1Y6iKTrB8V/IHe4xwQ4xTnD4osbYtmOShq1atmfLOxIPFoyiTpR5pH7lZfzhxiT5m9z4fSGlM/ok8wzcyq+Er99ndtXz87CI8cVZM5XdGN9XoFHxuTM4yqv2yZNCgm5OWnr8MKGew8Qdwf+GPUV6E56cMdm9N0ojMZdzgtmpmVlf5OdwORGYHDA37JxWRUtVT+mgZ/x9Tn+yMf3aSewKSuJ9gHy9AOT7j0FG+J348eiSEHMTqMwIHo7TLAVO3xKNE9frObQEJQZ7EJC68WtXQHNVjhRcUWqO3VJCeVTP4aX2zMx0SaTjSFItqjeVEnEKzMLeNR7JZxAO14EsAf6PDPtXKaXc65V+rYMmpS9M9TttlQ8zGesm/KhC5+tWL8wncQ70fnBtBqnVXmz3FXVkzWLihLgTBKcW8t6JAPtP8eYC6d0RHpdmFtJRe199Awz1ibQPWAlOj3jLa0xTcrJJa/xlB5Z4jbZhzJpL7XWZQmi6qttmiqvGe7Yrud0ygJfQAHTDEE9h/IQJEqUY/lkheyECYUS7DKSOEd7dAEFRlOMXSAQG8CJQgXL1/hoNSenPXIKRHmMZZfrxDZQVHens8ZxzUbAp0NY510XLp7nqkBbreiuvhYAzZYE1Ha/9+bj75ufbQC2vQeDatblmCos+6Kwdhz98yYNU1TQr14UgPsCRWaM5GBg5SU7O8O2BBp4HaTNcK1bM+DFazAXozITTSC0zrYSdsbjpu285obaUzno/NEhzzOMt7qyGbEG22ozCAXahEWx9xbMOvuu0nWOa/a82nXKUkvPVKXvShVcKuAtS1Zj8flCTKV2tA5a6pjNEnzT2UMHATk23rz1wLWVUema7ywlK3kpFfg73DYNXr85GfkXLbWraFgKHrkPVRJJiRkkWyYIYxxmDkijxJ1GG7MC8t5a4+QR9K+LDNUPOQxE4hOo66Rf1daJfhXIKYDyBQQeCfqCtIQIo4sLQfAVAOCWWr39xbQeku6ZdxRZV/1NtAnJ4kioQQd4vBCFG78SAl2YunWfYO6mejArYwWATskf7OT5BaRrXra0RI4OnMBKvsxmXp/+OmPeF1lbWbxqxarFGZ0/OsimG37HpHWOVV8WyMgJzc0uG3lSGgVGWU3UgvTCt0DyxiXcdadhJzXtJE4pDTA42vyObff1tEC8vrxKEghVTgbjMmGK8/WE3YM3iTstUWCJcflhW9PZu4gjbFvUY38VYUxJhAUf8ZZ7oeCE+D/DWdZ5nVp5CdGOtJRR78V9sFZR2M3NdIVPr+IY97sx/4LnJ5C+wD+7QooRbTYNtx/lVSXCI7O/XSE+ZTGwtOLAMT65NaHMM+N51H1qaSLAbKu4hISqtCs6w6ky0zdbYmFu8kmNlVkn9DHancI/uDbt/VFjBKvIg57EMZGL9TZNOAsdTTPEJuRSa/ZR7SC5VbxODaIA7Dvrt7m7N2b7w0dOd/W+tPbINTTlNgszRAdlAarSsFwaF2w8PqdUmBJoPeTRjBHk8FQE6DYPMUdzas0P94rqNi8240Z355V1glyxSOnEzJA8ZKTyeKqx2UIyiQuIDaAMVP0qaxk8/TjSnQPoTlHenIoNMDgjSdFB8SciOdqD5dGAB0Z6kfzd4XvmxFhyM3GEDVbRAN9VEdWqIB2LcvOoRBzzxz2xXwGeag4lVEMPrZldYciyXKWke0DJIwpKj0ZuvLn/qEzoo9No5AL0WEgRoUfrIgKczA0/lzDDb2gA89LJA2dJkgSpVgEJPRYXMKeAQgrg1jemlGxtc+PiUuRsj+EMz+J29/0PmTkYPYkGgRRZbeq4DTm8WCeZcaYEB2tD5FLJyx3uC3IDHVy12Vt7KgVaYQo24Spj0cCA8tdICreu9IDGMyMAuYEvCmAqwpeiyJmXO6T8t8eL07wv5oxkSus/zqc7C1kdH/pg8gcDn9Zt/Cxy0C3WRF7uvLkGYjSimzGXW+U1CF5B0Qxj3s8YsnF8Ada4DkU8czfzfxYV7TIT0OHsSdpkOk/JowqN1qacV5UGe/s4mSpGn9AbVf/cBgGG+RXwR5MDWnj/IOlg5VaFxGJJNZOHjZy912aTwzu9EQl21DE2IaBUsWrrNMOJcBRAeOASj2eLGQcWxHfuYo5jK56ijwd+6dMDbmuJdTe6lbbE4mX78fGFYE7NzRy3fjSvSuLqYBHP2TpZnQJJUxJAz+5SU+nbIL1qccp1FjWFysIw+F5Smv9ciaQD8LNKM0CW42TlOwuA++JJRz2/CAolFyMwTwW5RqWJ/kIbmct6kV6hjYkZ2FIf6WtqukOvdTsMTHwL9PMP/s/T2DjF/nF3pZKvLcRothUVqgaZ3TbmWpMJ9nMSX3+hJc7P7mOCXCFH9jChgi5f1fHBMKdTv0NIsOiMqM5B5Rtvjy7YCNATB7/sGMUwO/c4/Q8NGCZpeME6MgTDyJvotFIeZ6QybnifruI1QEPI8iGIxWmFwKoues5K17EyfSh1vBQOOwnDDUfU1P0jm6ugbwiEBewi/r2bhOJ72zr5pRERQYa+P1LC0dF0vfBF8YjZciTtXhuh0CzKIKh962zhp3aidjSel2t7QkvYGxwMrn7Rl1eSUP0uGMw0841rI6uYDpqqGDRSb1WOOJT6cAbMrKPTkMAwgBoNsF2jrmNl7HOowo7Q5zoCm/pe6hpfgracfEmLVnEyo8p3c+ApszXvIeFuLZjMkJ30+vY0w9qKMolObFvXvyInm1ucdlRLfcuAXGgalAbwX08raHY7LcI+qixpTlZlkc+rms2dezDNj3sooj+2JcAADVUCJIiRihX00ikwbeUOtxDrtKnzqaCGd/LOTQoQXfzHyNOaDpNicz9Y28heVpR2ett2KZncTj0g+3KCLFJbSbIUABBmnJaB8ZdWyNmE5Kr9irct+5zB9H4TNh3DFUZQSNeX51WMoG4nbPC1P8koceJ063TowtksjP7wkNH37z7H8EJRdLmggcxxDP/TMuFPKQR0vLQsn+03pOzdeWJvICzxRAPvqcXAgHR9gPRmQk0VGhWOJ2zPewR9VUZ1tm/vSi6FUX7uxQHByGwpUV1HONMexbZAYh2yob/AGrx2lKGEUcrogQP2E5e0urliceWUALcNOZKny1J651nk+HQoPoYULJ4Ok0Jl6kExq+OUYw8Ko1d1tQnCN0quaAR/5s7LwwXFMmYtZc6yRwvsA6fMMowKBrqI1FTd/CiNgLOpO69trnby01zO3P6AqcnEq3wkv0qkA05S0/q/sUm8S2CTmYsShE3azWdefOIHm5iHbT1gssrCWULPA6VCcG+VZqfBOsE8hBNhG4MJgS+qGPV5aO2lcnSPRP23hchNd758q+0IQH+Fg+VxGX50gBmd1FTOv78PgMyiWOAmpcBFxOqMh9ikDelRmBVfkVaIVNtMHG3OjwQk3Qj4GYTzPCGZTBCH6scnTh/Jf2RvuDURXN+v7vZSaWnz4/sCMeNdm6M00hfPpj3Y3F63a701Es3hEyrzKZmwtl7ivuSEZjeCS+NPf4KgqiPBlWBp9RDubh69Of6WilM3hQR7wIJnYb53G0laAl8j1WSgsnEaJoQY8ga81pHQRndlIwF1QlVgeDvIbwqJZADy9Z/cgbDhMw1kcgNL645oyQFIchA/cux5x7Db6SiJxQRJQ6iY+gkLkDxkR2RDBHErJBeF5IwiGl+bxBDdCAySHTHXmUACIgKgDgzEhh8C06rXi+FF09L7TwgK6UgrEyQLy/pLTGoF6tqCnKg6//t0b5K6fk4qmreWOPVJkssBgEmpQhO05X9X7IyVsGiodo0K7G+OmgGtMHMzIkrSkpEAPKKmasfo2UKke7QJPYrEhR3BVW/89i42W7h6U6NnzKL8T+Tx7jUnuGaiYCzgzAE8Nqj0MWLl520bZmNbJNcC8d1HP4qRIrsJVuqYIfwkQkhSqQzkBpVrxOVzqQ9ZFIEdbhdXKtgfFeNReXHpq6B1IZ5V28PFJ2ohw62AhDzO2/z9kUL3cHX9zVWiK1dW+TX8QCurScfjwqLQqYmCPOTDmVX5Rmhej7GCwJpEOW3z+xxmVEQWjQCW7I0+9G1bYfDV/Pr38g+lPLooxBeDcA2fmTNEdAUHr5jD9Cq+CWD7dpmw6LmFSSsLP8fdegkmcBSybq42+hTNITt2/vjeQyqHKisZCyjJYTxfSQXnT62BRft75AuBB7yZdCFM6Tg5vz8GZ2KGVPlZo7WtB75TkpolDkSzXV4Dg4XTI9HPhAB92P3I7VHcGugEwUVZzbmhAQSiP9NJjBb26Aa7lcfmRPh9soXZYZLEQ6E4zgLEFHZUEUM5xvWF1mq3K3oF8lRFxpseIa34XpVPjPnYuSeKdfHgja8FXSkdL0h9/+B7kTUC8EV8GFwo8gYNk42AfUBapEqlmCmGMm02D7q99d6XI732by0wviaogbGwYkHvj7ft65dv0kYu9xh3EUUPBD07YR9RzWdPM584ldtoOEQF1JWNBGlM68aCTDTQJP9ryGyA4L6LUJMXBjmUd6YKIvgd4Tke6z9KRCKNXHJ55xKR1WLURVv/3nFiGFBAxLNHZYInDU0LOFSiuU6wU+YXGAGNL5ORxihIcJtgNSmsyYMTRCBcCXrru3aJTA5ErDQYWA4K1U1dXFVm7rASefFabHwtE+Bn3Ysoz3h3uKJhvcXvSTR3pAcbGIG0093grrfwIfZYvLfYhXjWnfUtUxN7CHdz5Vds+R5mg2XjEacDhBS3UaZGrN1etAU+OFHeRBTiZgTIFEyj3cAISCJ/Rc8PhAoH/BJ86KlwwYjIDUg6Xvmt1BO75bpNOJYs5VNAAAMGcA22cUOl85/YqXH5V8S43W2vkxmT2+6TFQEqYiwDWgt10UnufbZ+q67Vb8cC0v6V4etbvpqL6PQurLmErEmqFxCbC54I7KIJ3dK/O/suaLch3uywRqR+5FC6k/u7QpJrBTLlPowuuFE4YS65/0KXoriiOq4bidptHIPd5nhXEDsl8vscqD5btgw7r7N+zVNTPYTDXqnDd47d6/hGo+KSok9B6Ei+1bDTbJPfeQEsSkY1+Xvh+BeypOUkQgtytoDLHeGe1TK/cZeO2bOZr/MJM+00E6xK5VLjdxWeqawq568NcatN1D/SuyYB5ynwpov8evkLYM2xqQqoFHUWshkkIATGUUlFH+dkXO3qXmkJBYRX2WoK0NgpgF0lzZGgHyy0E3L55DUT6dQRrjzUHeYKbCa82XiDvnm4LVnx/GMWZpcVg1qB2zi6qnihQwEer8lJxq3pC0+3PSP6UAVi5E/stj9DiLJ/1CfJlJRduRcLHoEmQwz/BomPAA0rkONYg/bgBVC7qa3VR+1YYyxb9i2sovpUryg7UrTKdzTrFZk9ctNDi5IQGVtMO6iJ+iO1+oD0S7zhVJTcXCUwVsodXU7nOp9dakPfaRZcGq4sGKifCfUdDJp5P9JGUPPCFbKsTh2Ufgn05uMa+CiLJ/v1VJC78njzjczlU0HfVhzcgle66sDUN8MvjPFX3P0ixAZMHZbaRlzJDbI4chJdJHwTOQ0iA78vmAo8QaBERR2QqzZw38B/stI8ZPTS+Qc6/LInlqlrSjCILsLKiO82nvSGhwE/22YRpTkXZEq1bGAfSokpmECCHScP+ppIfWwAkiHmcPUTOOGp6sms4NvQDViSTVpDyh4oERd/8vsyc1hMGb61pXyThauYvBiQX9f2evXTsuOQBz+iqzHrp0xaXCBbK+JKah08cdTYlZZftmYndV4o2ERmRK2Kxrhh/uMj3wS588kAB29RtIZOMOVlbcPhnaYDAlL/tQH5y3J1tMqthi0Ow7UdESczMkYnsiZE4WuTm2Dkz7i3h1fy/tY1TLxS3cUvMMDuQxaYiUufK4V/ejwfflKl5r+uRytf93YEzNu3cJ70IAtmIVynIfz8lGRn8bwMt5qHhEf+vFlXx6cJeG1jpOb8ErLjtDYDV17u3XdWseXfMc23a43C3M45WK+yWlvHbtTL4bWwVs5xWxqtybGKfvM0n1MmnoD6zgSf9uvJmYBueIil6wNxIP5xBaQuvjgrRmwN+AGEGwTDh8zfeDyuEzzxP7PCn9QEK7IUZmD0TvtZCPZ4vFLpiyn8IGGVOca4+n3sQenwHGe2hUj6BVyZ9ehmzRCikXMbvyvhra4IFBgfBcq8EHOJGRY13XZC/LkxAIogj3O5M9LONE3PHASWen4ZPl9zSzCC9etyzR9SBAKvPqvO8m9Bcq8xUxUVQ5y0Wnsiym32OW9UtbVLxgZ/1JRR/tPKWUhAh5FA7w2j8EPZzp2aLzCQtV2Xk9mwjdwfiloyACH4xBMsfrNsCiG5u+X0vkGIu/3cZ3TENLjHNibfhrTlyF55fi0k8/qk1rgbsZKEtRXn2qqhzFJkE2KnBeyiCCvcCVhGdHjehkuwaMUo5d4lrRtkalg215AhAriKicFpuAhR/ACx/ZkV++42mMhw65bA0+AgLig/9ezePokKd6sgPcQAMydobo4OGv4IvUMQjC/fxULHsHSiZpUg21W677wdfMzDhyzLCQRLppGnzE4R+e++JUpKHIAa8G9nOX0SZqFLdB2njbngufZdjUvbUO0XWj1GcspoBoA92v6g8SGt7nG0ttBhrL3mGFnE4Pa8tf0NGdEQWEApvTEPJmc5ywtFmQTfqXuYwDDhxMoqnRNpDwukmdGx4+TZBgeFHrWSr2I/Frm7vZ+2rnXMSN1+v+TLwdQilwk51KP65M8/P23wl4tk+s2Osb34zoCVOmfYHvNTwMAlMdghklWK2oA9jC7SLLZPIabKAMlYEbd30DKT4XsJxZ7fAd4HaIYnWB6QkaxBHT9KXqbphAXnx1sMH2g76Lw1ZMpFqZcAdnZLqKZmi6zgTLMlBBpVJYQSWK1I9qojwo4qcp2AJRviAtDWy3RVL+pF5pZbCRCzkL61L0m13ANlByFdvoo6fkqCMbhlTXPS72J0hdqvvRP8TvbibgU3DipHIGpyKHIz1GVvu9YQAd3wQAZG8qsY8PFeIPFggeaV5fz8zfrDrXH7nSlVhj6pWFmP9THhpZF4MUPgjOKkyiseh9ZuiT2j545YKKGL/bmqOKka3Cuu8l44ZveQSXJVp2iE6WFvy5UkCIPRqiFyj7q8LZkhcGIO0Kei5aL/pvQ9N/gIODBXH5dCxeA+dQLLn77FBw9SVZClCTlCIbMp/RmpVKfb0EXRlC+B6PJ+7SFqT5H6R629njb9asvp5tc558ueHdr/tjPhzPMmueWwU6aSrKHyJOkskp3Qp/1WqF1ZSlS5PAtBU4w6da0KIHlW1nyL3lqF0nudJ0qVbE2Z1k+Z3bnAnFqsu3zt/5ZTEo9jnZTFMX9jcEmmH59bgye8+ahAw60ieOFtHTC9Z8OIFi9nV/uHBjAzgwKG8Yt80g+C+Bl5Sy0MKV+7+/x/87/0DiMybGgch8nxIrixXqgJIyhCNE+aae1JydmiQxEZtOM8vo5x19DO3yikAUIxHQJdblQC/huLHApliJfrwkBQONWGHO6U7d5Y/2B+JxoDHgmnLEJ5ibn/v6/ztvlxQH1rDt8F93XmlkaNakZ/e3Qh0tWwRe2lbJmv6lJiKnZ6UflIU9ZYRG62EX0T/xeJ9peR86aX+GeWE4YVPaL5zmxIfP9edrbKdJhXeGtCxchWb9aEMPx9Cy4Q3s8077vyd3uqOMrT3dVqRL3G4facVb/2Ph++MqUEN/ybWFm3bqFtkJPI/TOEWcGOlquKD/bBEJVM4vFNQLjeqJDn9IjeQqgKn/gOS8s9Tr+ePKhKi/0gkabDLUi6PWMHJqVHgv8HI4zr/QTIf5b6bH4542z4LTHKELA+wRVd15iAd5hY9mBbkuHVqVv0XK3wiUpXRgBo2G1Wkvm6OENPul49W+cKuz5cUd3hIrsRpXNV/4c9+UVwX5afFo/PcGtVOD0goYbWDylpCoWjYfDAWHh1UwlSLqfzyRAyjQCgzbtKstmOtYbjM/hsP8EjTrVX6J3PCe62IxVcNegWbZ8cmj4ckAepyQi5qCVtaNYpWu76lnMs6Su6+c++Vwmbf9oT2GO5iY5sS0kV9C6Luk7A5wdIVGmX3W5jiuAOoKJw/qhdbNVvz3t8rWCZL6B8JdktuCuWWUBakHmse11o5Qnsqsoiwh++SiINoOysQWuDCua49IWoMwwHlAd+01r1a8SEPBOmEjAHRVYxwfDZELmdwmFyFtTRmM7x3XV/zKl9Xi/HSr3QtY1z3ijdl/ghb4hqua/YmKVNcyAcqzBg5Kbimguej5Ugwk2AcxzAojRzM5fvFllfibDzRW0y1eDj9kaDFSyrq5MUiQGE4piJX9SOVtgSh+mHehI+sQ2K8TAIwS5EuHKHCkT3jZFcvdvq5MhK0d9T+vlk+YWEvyA9k7bX6HrW4WMwZ0vVXCspTitBxdBgn85++08Y4K+6SiMCc8/us1AHXVEIFpJk3uTtSHBvDfl0WnjhgGmJZsFD7GgWQtbFFlaq73A98/0h04GNaxPtsImdmJqeJXI0Rd8Ok7PVlxTDiMq58IleiH8BgUrdv8v0SR5maMTBTML905oVrSvpYoMNgOrwPHOr7JNcWIPKb1nmqnJYF4gAqP9SoafGLvX+kp+rGDEOlZZZa1l/NnEyyJo5kWdh+IpSbsY4JMEBYkjD7ONC1bFcc1FhMjC3NSjF2tLAJvEkRSM3NQb3VaPrJdSXCIDN9D5MkP2g23bMFXKGpwtWIk9g5eZgkueLEE94aq2ZiaR3Fakav0qJXObY2UxQ2dJ9Ysmo5Y3JCTKPr5PMmipBKsSJgzTYRxK90NVMTqNxeiOH874QdJ2Ey5yS+7Fu1G/aKVTk0u4vXGZl3lBeXagidJLAg2QiP08L5lpgaQTAjhwlmtqGACEmkkBGF1uF2FiWQSP8gjKV1m5BZUZFg2zo8QlT103WF1wv4alMrd7CZMm/hwtQ85sqxNZGdlKbsDXQ7LETCRibFNNUf4xHAVsdGmJbHkv/D90tcrUSc+CbretJtukATiCeCZO/qOImDEjHKmvpIlxbFRNkLrvq2feHTVgWxMunp/73oD/cC0jQyqDhMPzDTZ2ML8uR/zyCNPTbHPPv0Aa2H1QphF4AHNiCGubkdO3GSMIE1186a/2fGlsOUnywUUOnXz7Ghs0UOBNhV0CDl8bjhjGq9ojJB29cXNiRdr/hs3y08sMxu09C/yvrymde6afT6E/aEh8vVL6W0RWPmJ3wcXB8eozyU0p4TOpAoSHnINVJOO7CsQGK8C4I4EEs7IrghDkGeqBBmo1XuiJteyph5+oQSAgDevCXGpBRTfs8BOu61WYypj5HwTqC9N/l+hwNTe6Pv1q+LDom1BaEi9ECiKvqFiQTswWDyyksHBLUvFKeyzbOECejdgOpMSFOFnmnMf9axTVgIvTC7Jr08WBJAjFvVur65E1ejJfXgrBZmpAf408aNXw0L/g8UEAviFKBj3EIZeX2ntSUtLWWYQEr4SqjMYm/SWdy0KAPIbP41j/MCmPyFieFE4xAgnS56Hy0R8I21pbgBjE/Mn2yto6XEAjFmZH3JARjGCxpydb41Q5j7gbZM6Tdiyxbi7trV9FW7axOb6Wbc74gtmMEXeHfLQQSsV+zI9bB0/oaE2Tn2QvaWQuBr3abMAnPM+01zCZtxER+J4O1pVeX8d+fiQC2e3MJbrAqEYBlwz3A9aZbGlcu2w7yAe8SMi2Fg18bhFh3iMhdQnmtRYHTZ/OSRMvTx/JlTBpXEnMCJqeaK1sPFB9Po6bkmsGZeKbqwwsdn/AUSdgOMWPdxIfm2yo4HzjdmMk7YuA/eNkd3ht6LqIE7WtkUfjyy14NdMcwstd5lEceTqH2767XFVitaL5RNGzYVv7bWsMHq3fq6NQ5JjMLGP5tEUaBY9e1i3MHQQADPKylgDiSaSU1cZU7T/hP22+w07Nb2cnyvWfDMnXMm/OJlc3B0pYGS8XnZNnmt+LDmaTyXCHcqmQQQ6nwTyu8AbBR+0oNwqfXrKOH+3qIvSbhYOtPos5/JxQI1PeawCmgSlZxCdAO9GV0s9tx6T50gz5vt5Y9RYAv5Lo7dZP2MtQpNCVtGUarXToNn49E7mf3QsbcERzmF2RP7usCTUU77/Ef3UHanx8VAI4uFBtqh4QRt+9aUNgDw8C1V0Y76RHrx4zzXDuolwqHrgyq2Je3ghYEllD1QWrbbNoXDrpzm8vqc+RIDRj/+wEOdSaYH6+g2KgYciI9KUS9yyrk+L5+c6vTzgspGaA/hbQZIscm/BpZxWN5rAPJhG5z2+Nxb9NyK+u8zngjLfldxejp/8kHxHgtNtdPAUShQdCHFb+ZKmDoEevsF4Kiq+e3CY1kTDna2ntAxCU5sFQVbvNch5quxOLelx7H5ZTJFPP9tTHgiujimO9D5Ak0M4o4HFVND2Ydwdodnt5l7CwevtVx6j9Co/ZtGgbf7cbFIXsfg26vfruZTQGo5oFpv7tTPDNvJGWIAlioTzsb1mbc+KggcCzGW25ZCjjM3+T18y/yK5pF0kdWiZslwABxrvFhi8VvQHXSj3jAUXgu0B1q0k6WNuP3EkgAyUdDvGc5I7fBrhjMiAQtRy5hb+pec6MvvGh6Mf4N7DneaunvNJOwpUovCJHtCwxFAmJfo3n4g0eW+gdABfcLnnthgxNwSHu9y2wthxmX6iDySKjzEXsm6AJf+KYXKYkk+eQW2fukBZCi2wDLUd710fBMjjA1PP97MEjDOkkXx60/jxcaTu/SUAqQAWtRBD4i7rYuXTcH6evGoUtetUn+vMb3ONXmdGltNyoxkmLV8htjeWWfDCnXYqILGpwCToCg+bLALy9RDZ3IltgnKtUEZ2ZAXISfz2zCH4QWrKjgVFtwIWgu8JthHRHRytfnyBnItrXwhYEYDUfntO2MCSfktRlextRQ85W1AsbnEkLxHYm/edCPFeuumAm4zdepnniZeolYungnrwSvHdnugADiB+y4a4rKJKAwbtiJlTBg0SJl4oVBYyI57Lj/n0OsLcAT2kKaN51vJ0na/Yn6UU0u7m1K1D95p2WUTBKG4t/bazgaRuXPw35QuQx/7spiA+srb2UAcLO8MUe16I5QTm6QnNGlTeMqF+sXj3NNyk+d8ZB7Mv8ddkClEVsttSgeFTQWNaywHYilc3KcCWlh8h1SqCHP1gfBPA7wPLXTxIQxF/RrjNVtEOUcGDE7DKb54nRe74wmdotJ+M0IoN2dbaaYsB+hHKV+vtMD97Yr2h+QXhuWLzY83IylJBJKaWvuorAxRcisBcQdPeSaM3eeoV1PXSB/RU4oLX2NR8y+uBOwvD+0y3dIvf5Z4OzEzXb3d/tUrpY1UQRliEQbjuP2Zf+aj4UBknPN7xoSzmNOX8f8oTQYSOwHVzMNtzwi/bjLNwhKoRh4syy7aGjtOIoSmNxyNfmSKyOwKtwZ8gqA8prcmzBt/HzO/TwbOO6S8TTtuTiyb62LW0m8zr6mMoC6uOiBC1nPv2IwnVjtB8SvDS00AQXI07EmvhzE6obRjTq91sHfzE0NU+QkQYhHXE+n2p5lzrEoqVnEonNDTHPkFhXhTvllVyaMeHGQ+73AwQyJlaDfUO4jys66U5lUzTjUqWJNP94Uf5plCIeUw9fh1SGlQEvRaGaIFSwJ6pt1o9l8x/mbarBfKpXnEU+JPTz/lJsfYTQ81HZsudrFZipC9Pa9hUxUfWxuqjz1x/sPD3qw6CaboYP6HS+BBsVKdzv1+X+MIBJa6GjRiG9DZhtlynPah2RSFhfgIxFAvupKB74DMjwidAqx8fJs9bInz4zaf6pwZsrRVUsD/qzW9LMO8vAR0L8LVYez0Kaaw1rmQoYpL+jpuRTOmT75t3EqMZ8u2JIp2A/edBiMFoZny4u8utuisFIJUU1D7bJ2GM63ObvJm6k02fUfMRWFxtokAXxaMp0KBtvplXjROuhQSf3SQhDZS5N8XlHp7q+XPbIEwa1bUBwcImlB2SbQB48fPfP1Y5htRNxbjLGzS2oQ0z9DMoMGnJuhUP6gxXUaK15AZoFbte9b5FN1WPu9AihA2yeBfsiXVlMtjbPHmBzwos8Uw0qWeaETlPsybQ9P+I6xn4Hth/uj17dfrLl5JCLdxsb8AJgJX+vvijo7U49LBA7rNzw/IhTOgUutmOuL+WePOVpraylwIkXzBUPeUBbsMQVKT+L38FoSYCQudVVL+6kF0drX6wyivJkPeRuWrTf847FSfMdu0tumC90JzhhgtXZC7FDGHX/T2xmpcR+PNZwEQjtSr0xSgD/IY+CIA+xHvPeYh35tTwLt/zglGeFVMh2jbTFFHp9cuoxljf/1a0Zn2ZG0X8N7o7M+VjDWSIDMX5W7OF0yl5+p6Xt/NtxyQyFLW03i+RqF1JDXJw2MQ7/JEQSJS19qOAJ70s+/6UBtqfsM3AEWaA+XaiHSUV9omx63l7EREl5FknvcInJhPel4RiyYmV1s73kZUdnmf7ego618ulvyYDTE3REAhto2Ckui62VnLL30YMZjMIX9ac5rYIywAZrKw9bkJ7s+3w+JPebS4ZGOqdIp2Y+hY85mO1I99xcx7z8qipRhs6nOw9555kMKDL4u4W4eeepOqPw82xSIBS3lwXsUeOISutRzpkpD9YR1JFdIq96vtZz/crF8L8aoxAHQ1CYSKiuI2K5QwtBsWigCxGuGUpZWNVAf8JJyzwMAFIdhqyoRwfZkuV54KFzlfTF/vAfnRiTXqImyCt5t1i8c6AEIOZ9b855Q9qVpEjVR8itbHrwhWmGbXhSzROIp+bc37DqCRzwDei2UmH79TBDeDEO8jPvclQ5neslLhhBYscF0WGgnjyNZ1sHEPCosurrePTr7C+zWT+l9nyE8/dEGjpkeHB1cQ9ujqo11G+Bl0gpDUWXm6QO9PQ27cFNBh/6UZ3uNcGUHM78fvtseNDULKZB4Wt0gaOcJY+h+zumPjdzbfaFiQsBumcvkWcG6SskoNHNuerLz5Q/1AxStzfJsqd3rkLvw+hyAWZ3k9ixEO1N+x0sS7dkzuE80vgU8I5knRN36p0QsXfDbAOtZKUn9R0TLRZCvGSWmpF7wjfXRW81BoyCSZ6YOs52LIGxzsEvQm3D/EJRwuLuEi/ZBkboAc28RychS3EaHBaqSv8rAtgIgbsk37AUk5WTWIU/Og2ILmnnyddLgvA5asIIAxdRu9G3myPm493f8fayQ+k2pnEsvaUEJujH8kEGOFKkBAccqJITbu4qfvWe/sf3Hvgs7uPbszOujwRTOXol6aGmDuMghjucOoXaazskUgovphkEvwermqzqNuGnRiGYlwXv6rz4hxB9AfI3wcPLt1TfaOtN5tWPt0Wj2U18qHbFhZ1KojxyWuHcm+yddmSNYUrMp9CtVoUjylVpF9pVZnhfCflUihiRTNmaTucZFfvZNwgi06WKNrjoMOXgROFYUCIbTBt9MUXXHU0pXdWz5vdR/hLmNZCmUznbTBEJ6Hu6DLXluZryaURQfQ5bc3ZX/BJoqVVfFpM2Wx43IubidLM9myxT7wbq2iqxzqWD+D83gzqSr5/Rmc3dQcb6DGSrxIQOM3LsGdtxnFBNwTdbAEKe11GnvGrkJ6gCufe5RguQ0bB8d9z+1aCFuo5n+kZiHCEqSuCkxt4G45EHYVNHWBbm2+7+4I5DSsDUxwVa7qPvAiQi6g1oyags6yD3Yvg++h6A14U7mo44rj+iONDz4juZP2AbB4JBAYZfuHHrbacoR5GaKoZdA82m3oRyqs1rGxAirqhLeUYVhZW56oMhuki6Yko6knFSNO0MKoVxsrAKI3BNcnRZPF8nsMKbEzGuhein+31ZkjVzkZrHuiYb02KWQtkPNYOVP56H7Vu4c9YLxhmKyhZu94VCM1U7pXlBmRnnvGwi4ZJI5nsveMQ5tYhlsTG85A+/Ebwc0nK6SYw4yJjL5v7oe4DSE0mfW9OSwXPCvsFdMpaYzu885wA6JTg80HTmkSS4zTGfUpdF5P7ZEMbJtpQ1ryvSPCKq7S6esqrpLXujepdn5G7l5OTGYQJ7jfMJ3NE7YPd4uZou7oLpnKpSpwxmPAOy5pouQIQhUeDBslaVFnN410LNSA6k/CvPxglx1I19t6ubcuysITVglGvOv8M1akIVOuvZDDW+AkZwG0JDevNrWhXUCXs8augO7Whvv7qdF4jlutAJMs/+dslFOs+O+Nb6ei+5yCNAbplLmJP6GUiSUP1FOlXBAHraEe6w/XhVeqJVF/OThe0nfAzHmsjqkNiyt00678FTzpXzvZlTI+eJv++Zg/KfwfKWMJqs4UA2HWiYm9NP2ufcPCEohb+o4U8YEvnQEb5FQWqY0qa7FE8y9z+W0aXORlEZOPYem+DSu7sUKYZGz/KOk+5C25Fy27nkB7yCSikWmkNpjxtgznrjpATidNlA8+ziWAX607sPS86RAQ67IvkpXowvvyUiXaPsxzDGRdKmLuRIC+TeVyidKqS55uKcEIdt25+dkm3TBc2UfhdIO4EFLTXNqcmNCA+6NwM0GnyAqn8FRPd+392vH5+KMdwH60C+mz8YElkPiYfhbHDw7BcHAefZ+gx+EY4W8hYjz/DJru7YGaIcad8CGLEJMCBqICMRNFnSYKdmB5DI5T5x03t7uS8Y9yXeA8XTuUMtuVWqkm+pU/hQLlcrp1Gi/wqEu/u6xNj/Ma/fdGxXdNVSLC1UQe+B+lHR/aBkgnrmDCtwJPUs9+a9DCcpR3mBgTYqJlq/A/4raZv701vyNlumsxMAEs6IWyp8L8PXwNZ6YjEgBQKGEpBUh6h7VtlfgdIB+Ozck0cnrqPDPzmaoKFEkbfkI6HVR1Zf4NXlvLiuG/fojbqtHRGB2iWoS6xjebw/zROVmvWWZoHBJfP9FbJ9wda9++1E1Rp8wgJE5mBjvP0+fw22MFb5PuROYybVcZmdulOYMlcwj3yVoDHp0UEQA2oi+l32GuXeiYwCv3leLF3ycgyA6X7CvNV4JtLrwgFEkkMzSfAoqc/S9VktQK5eH2xBvVVygOeS5Bsuf1ZGPy1AqeioQPxRNx/+1fG7+1QGwpAMJBGfvPHF7CIc4Nbwag8Mfnly15oxlY3ndc59OfIskJg1Xn+l06YUjZZ5l9aj5w5UFRg+Ka9Mwyz7iidDxP5xLCJ1fPPzmia7vSfYB3DVheuZCZIGT9whIqkEijmNIQNjpOIDO4ubdLNZDykWcNEThokrexu1aA+WfDmtcM57+sx/2kolEk+P7EubyAicQuxVBjhqp3xQiQpzQPzUyqEX+Tk8NzYZx5LQFhYwgsIq0CFKf2Ro3Njh61G18n7g1CadadadWWxmFfaEpG69EKHfrQ9IFDVt0WVOLNXzbuBUhLhi/0eojntmbnMLmd660mB08GU0lUazv79x0Oog8a7q121WVbATduET1x2VHwnevCq/e3LFAKoC8IsRhwPtQ+HbaphwiS0/vbd+8b2FCNUdFa3KnN3/o+JR0MC6f+PDXB9l9jRMwI32QqAI61e6hUWH/+sSAV0Q48ep6N4WxMl+Xr8fSUE6qUVnqsnmVOCVhKCf9rDSNfBd0hzJ8nj/EtszfAgOYucS/tUkVavIqGIkTccoLyEsqmzM9EOl0PkbN0/w2tzlLPVXtgzJw4zio6COzC/F8rJhGNaVu+AWittSS9AbgkJwk9Ex7CrIa5r8AGtiGTb6tZY4RmWSC3BycAmaw2zETXwXtrT7nSpckFHYUN+d0YeFkyBQtn4FMxx2VVoQp1lp0enq4dPkyISchW+wZ4knTK6lkvmNsZgv3izQUzg1smfVoYuEhqAZ9DD3r3r0823HNQQppZ1XQp7+mUA7AN6D9ZN3XjfRE/BvFLEcSi/qneF2hyB0pwtM77ZJbuh28L84o+6hUbQendRpfj5ofJLmafe8rPTEFbBqLxDfpcAT/OEDQubV3A7ED0l1jkPYnuuULggDEC/aEig2tFhMmW8Q+IwnpZAMxMBKwEo+4s2mm9EfzVQwZm/sv7xd6gRnjPBdn4r4N6R7opbvbulz8Y+aGpyG9f0AQX0PYOImO3KZrIkM3C70ZuyPLSHvXlTHYqsekakTPUNgAJSZ66nLTcs6DuA2a97ZQ8UosHzWJW8vVfP37l9Bn+PX3dNmZfj1N9BmiijpEv90Z5PZge7mOy6FlcjdxLqJ1z5mWEGQJRqa1PC8VK4p/JdEnnetI1Jy4vTKl3PB6aGi0g1kEwAW+N38x9MVB1208mP5UcyX21ctIklbSMJKl5nxQFi5jYJIJVAY2KNEuSMI1VJ71QCMIvZ09Oocv6lWZMlxTXW0QBAHqi8lXNUlr/e62ZNMrI74gjOyX/3Hzg9L4NXLQuyFMGX7zc5M5Pi0Zu0XVu96PXr1l8R6L0przigort6zVDX6HA/b2HBIvilCiNMg6izYRFGknZ21DTKMGcXlEo/6uiE9JtdTrAlsyn6QKR/10KMMOTt/3UuGoWYOEqFDYRD85BiAbb1Xx4/XsAFc7M6dr+0Z04r3VwoRS1jO0DIdCQYrIrKP+m3ROLftUxgfaSTWbcQn2htlgI5dFyc7iRfahrj59msaMHhg1OgSLDgSD6o5k3KVlmdvwibpJUTj3vCvDkTBjevnDcM3aLQNvPb7A594m67khbYRUBe27CWG8uMIPXYhjnCTl6hMWnUraDBhHJR7Ly8mUGT5WWwikn0f89E5glKfdPog4yyQ16Ra0OmsTXu5umj4uYfqKqJuKaLvAFD7bqowv+TIPjF72wjyCbWkaHJ/WKLSJM2ijj/D7LXo2BY0rN6U6arSoddfByxgu1OZPmMdeTURaMlhUsrvGB4UI1exisTFHW+f9sr7jxfiKFPZbJrWtIi6WlttL6UoK0ZFXICeQdq44z9GsHO8wUHPHIllHw3UZS5neR62nfkdbeqt+kcwF+fxaE5AgSGxMJnIwDR59bDQHr5Vc1Sf+3TtolyjtbONRsuf9vYZyqtVdVDpYt4egGbmokWUH4EjB1ob3J3hKgih895CDZVzzbp1VaWWdGnDY5TfzkEVGISvxi6yDM7vX4cY1PiQy5eR86BvI2suSp0UVZF7LyjtoD1gqYrT9vvdEtwzY+Zar1/e509ZD5j1GaWbedDe+SJQC2kDzGTPznSFaG3X4/xFR2wuUCIdoo03OzE4+HbtNuOmV33d+0TWrcHOyCQd/edSotoU95jldUk7QnJLjLTXGCfVqb3EH4VK8tnUHOtG0BKNKNNJP5Tf9oAlpvLxD//857oxV1SsWAPY4n3oHHntNs5Vb2/Jo8gcGqMQjXgmGn3j4I5eQ6fC6DDDjm+CDtE4Pw0kktJ5o8GIOk7KD8b0Hhx/UhFbr5wS7jWd+0lq2kPB4/l8OtbbnDqwEAAWRlNKdPgIdsIOIJpdv87e4NTNVuLztLRRsr4HRnv4BnMxSFrt+p48vadRlJvTwkchln8d6JJnXZrt6josw44tJrxh2Cyi0gQPfJa+3sndchCc9aLJWRf+6iTl1y9er88iym2wzIx4z6PR4LLXRL/6+u1PIdF9Ufak3WfaoV1jaKQxnTzO9DwmFzEYeQ5LdoXTSV8u01ZXhhr4Aau7xB/Gn44YSsAB2Pm078mWQ72NnoyCmahoW8T3sd+duy5yKn3KW1opIK/5ISwIOQ+Xaub4IbH4Ge3egEmDQLasW0y8KUQVzv2BInNDXRbhQV8X0kDARFV2zWGW3ZUbgbRdCRHhrI5aFfLdEeYTtSoyIiVDw05ThO5NqZnlfd4cg63UD7Y8IMZSYK+jqKpsASGVsQs6e33CDDpKGRHJETczc8BbO9LrzOZucLxRaONLAsm9ACIS9u4khK4zHqGw69rRaR+hDyHAwyWpF5QEXu6rUq99ctmTaDDRaK3t5zu690bI2yRbTT0P0Gp57rb4nXmukXXYICnW1DyHHAHrvBBW9bvWWDfQWpvH8Y/LWSqu65dRNOTFSs/zyYb8RT1iThsQxGdWyAYiBLutxNVzNyhUm71epLU3ZgjIG/PGwg/4a97iaChhf87sIS/CGZ7UYk3DhAN4JKFztoperfvFnc9g0Bt903urQZXriQXoy9A1Ka9+BkOcjckIstoJj0pnIGsBr4RGfe8WzH8KF/aQpd/DTlU+yY3uB4rQpXuO8FKQw11f0v4+NiHLl6scKzwXVc3fMCm8QiyAD+AcEcIF3BDuLQN3Wr0f916pZYBZugWBtxP4kJLBlZaSVBH0/JJMIu52KZQ7SsweH/soXM/uxcvwgyTQ3Wqo/i+1hDEw/0OVQm9BRYE3AiZbTVKsZIB966tX3oPmKR26BMDA+EeLflLgnvFr//zni/JliOabHYD7GTyDeGIDzJbp8v7bdHYtEqhFXI8ZMA7a0tkqnb9OzEgu/e6TAOnLMpPCEGoMCoyy+Ojr+MYYHHX5ULddJ7sARs5j+wt05nJVa1MZbXRYd8UOEVhpBt+JvsER+OPYGbzXaprkX9WMwNZOhkfOvCiWdPNRPd42ZznZ+jrFChXrXrg93vE1jlV0Q+OUEUklBFB+XqN0j1/VrCsTykGecSmMuAV5FwaILWLdvZfjIFJGbwqbSk/oREtWrITP+m8g2yJkhAawSZDGNrC6lb0+8nO2wSdHOplIMxeJNrZ4EOluS/lSwpoUdfJY655LdcABlhFAqdS3jkjiyEaPEW3mwt6Pz4e316W3U1TpMKjNAbqrE7H6JjIIY537sd0EwB97+ixO2JE4zv7/LCbsmdplDOH4MZIoml8L5L7IjeXzXY0IBbWZMhn3YCabSgn+Hi0VhK9iscjR+5P+1WOgAuk1wSbiCGSpFGyE7DR95E6c8kQnImJLwM/DLO+jJn5HnB066Sd6yPnB3OdEaAMA+5ZKDyN2vI64AwCdOpw6LGQFqszSJZrFXZLer8RhUjlAYT944bEnpXUyx1klUh9H8sPpQ8pfxXyt0mEGEKhA5pvpVy8xTYQtiuoRsUYecQEG0E087+wwnw8ejEEhtFFKURmNCvwkLL+NRg1cudXLtpP0ujGTn7BDaVpSFEpPD/PqHQdZ04pdUKqFE8Bd7UIIyT0QxNQPa2t2aZ4KN7cRbmPm9FccJdN+kPsO300o1kbMm3DJyV1RcW5KGb5Vdwt3BEVHy2Ne+PdQTfDpvHfScwAySDl1ox86FngRiuypgl5yMK2HSWth+sYtGB0+lSR4AD/H8y3vvd+jH3ijdmgPq+HYaM0x6x9Hr9sDglhSMUJBDcQxLhhA18GnTaofBavmilSQu4PwC+6oDJDnauB2s3d5C/NaJ40Br0Q1NPKQl+yvrSQ/NtZp0kFo+EtXOICOO+7mCIIChY5G2Y6F+Fb5d9qKx4K0KOT9LwRujW2gvs0TXgJ9S4IGwbIyYjX3YW079VW0X6MLBkirUM2n009X0z5KQP8AmYBU2j6/XQ9wawxvr32JPcfQ30Zv9QeRLgwYW55rSD6tzOkKnq9gqcPgS0f2bPebApJwcN97NoFWAqrjNvgn613F6ehr7Yx7tkbYEqAj3CEom46gswB8D6K/8JHwwyBfw3f8qumQroyR3/ZchX4rDGYjKHbaVTRKhv8cr8w/R28xRx8I2f6lJSpag96ObfTnVJLmDEhpOy0Ne6sNRfpHrPayjuzHkxn+CkJ2a2MwsgN9X/PpUGjk6BvLqzf2koNVNYUt0dbs8bnVZwehR9QHRrZH2yvE4WKP7QstyUvaGCkCH6SeCVd3iDyueWTelBecmLShcievzhjG7FmWwoyAugp4nxwGgZKKM1xF6gdybaTfmYTL9AMSyk56MgciLd/thFri8eGJ4mVlAX9DrQJ6dyYsRI3kYF+ZyQfcQP08/HFY9sDyNVp3C8UQFV1/K2dHY04q75nJli1Kxe2vkZlGBkgmefq4s7S3pWJM/99j3H6QddVg/wxUOeFEAAc/l1D6RDuKbSLu0KkPLsAtiwhvozFp52imVDmprYUr/Z/S5ajt7NdNSvWoDYl0C7t6NaQC0u6OCjU77fK659Sod8AxA+hh8RXnwK4MhUdwiog7tPctzOcLQJtTxxUyvLozhOMP85JLRDPGoxTFOZf9xRfvoYI5wyqJTrSVgveD7DXPGsyB85F5cVkbdeup8MVOf8elSY8FShXf43mpnr2Ed+IGpNmSd1EYJj7DmC5oaSPHc7b/kQ5YN70+X/fG8a5GH55dGMiOBq8PEUwGK+Ns5qa2G54XGo6FTLJffmKKAJqgifIhCirPfLZX7ii9rOvj8/Zk21PKNGc6QVWMD5NcNJcYBNUZwvjWgsj+G9CTyJkB6wXsaGDkiPXK+xbjZJ5h1uYXy9qAAYFLP9OCMNur0JHSLrhlSLj9MEQEf0l6DFupXfM0vk0KIpd9f11M8RF0Bar99mIxGuXQGWvScxSSqswEW+coRBuJCrFLy+Yt9TE86SjfDh4Q4OKZh6lWapJDmCh0GU3oOD6/d5sY6jzUBAa0/frwa/zIgHzztWTVAHbLOpWzT8FDHLSQaMwg4p5zVPaz7olPz6WpFXgjZRe4oY8vxn9IA/M30OsUvGcKD7qgsmyrfZtHZroSu/atFDcuFbrQZOTNl9B3a4raQeNoh7CMKpgSoJ5PWOLHZ5Dz3KJIAJHGEuOxT1FlSyJHyw360iuO5XUVrzADCkj4m82ZJeXCQn3c2psCwk+jKAHkDAz+OWrG3t/ZZMMgBSyhw03j4O/4StYS9KqBkD3mWPPcAhG3QBJTXyHuI028VB24a9Yo+Li56bhjQcLIkSxwmMO8SHa4ptVcoBjheeKdVtsGJa6ipIEQuhKbxt4mQqmGhpkpkX52rfgrkKcyh0vq3Cx6DZvabd9If5v5S8scXMEZBGcTL/5vsC9fIHBK6J7El/hbi8ob0A1IMAC6viXi5QVdp8sHiAndm7iQpNEDD9XAR/6JrTk6xDOeRagAGXtZGObOPidDjCGN22O7o+4tj8MFQWDLXUh8jPfubcjB3BnBR52DZgyqZB2V3RwWsb/DP8MTXVuYjuPvUoZHd/CQwNkkZweC1FK/WHkimB+5YM0rEky90gO2uFb41H+tFHhVlCH8HR25DSVHl1lbf0L/4b5ZNLfdpM1RD1JN3bbWKRVASS5cgGSOAp35SeOaE4prOYUTJwRuSBmwPp9riTKJ8oYvYvXo6QRgZ4YzKoeOZIhwyRgFr7GvZw7WZtLbg1w+LKv+K5t0sRT9t46rjoMhpb0F9qnjUhZjesLXeYY9hKP053sIg195Mj3aH7ewIeszFeeOBGjqqmj1VWStUEUNzGolVCbeOxyuJ2X6nfB6K2w5MGDmYwk1/Z/GKH3PF/thj4LLW8H6d1ozMVJD8UOIvFwx6xMC6F1wRgnFG2VEIhlqTDkYEFu5KzQXaZBE3VH+3+ke4EtZhJc0FwCcMx3kHuTwDDSFeuJ9gRLWrLj4zoDEOb76qs/Ce0lekO4Yp0x5Mbw9rie4VT9sFt/3hpkRrxYQw7O4hGALM3OlRESUjphjxyUg8rilLV79ORjfy6bimqAEFJmRmOQeXjttQMIz8k2wwGFQ8q+XT32W7ADtDST9zs1225CNKMCeyj4CYVJJqEm703spzH6kp02Bg3ZqWBQs2sZkrZ5Eo2bZFIPk6tnwJDo6efYnxMtJHHl1yfHJpscyfOjgObjTr81Dj4WQtr2fkGJcga9v1VCmPpYRWEAtLTBI62DqKlsyAaO5WXX5otJKgRjET2M7vZ7y85kNtB3YkiLsN1FtVQ4FqwfxrV32a3+W5bk5pgy0zc6DG5oTAWun7I9ns0oYFFKDMSnf+GsYSAUNqo4oPtLzSzwtxdgkfAXISsxBlg5YVB5iN5DHeiYyUTewLPaW500BxrtJ7BCiLd4Gwke1LvlIBOvoon9sTJEsgK0GV6VkA10Y+2oQ7yTT+SJ4YV0lnCsa1MfHxFLnqBok47iorcA2a5XTRShIPzdwpuqwbnbnsxzrEQToI33gVF6/liNt91LpEwnXgx3M7u8jWcsT9AkyJDH73HSBxXJPhsPa2/h32o4fSGAzTeLiWETZpjSOLDHXQFl2bwv2FSquIpl8yqCZ+eOInw0v6vAtx2lU/JqWOHi4guuhFN94v5E/hoHJeu3XfRYLJK0YrSqa569k/lDFOFeVEwzY/MiJM8XKqOzWQPlx91xILZA85pkF9KAG5PFA87UozZkBe0UA8IBAqdeII8YlUPttHnwjmHptwJPYpL3DH9vZyZqXnK384K8xiAsbTa9JAjtukwHv3UbtPiCPYsvzPgFcRTli0sDLTXAX+ib6Gpi2R9LSZmsVbSPsIwvyMEvMOj/tlW5q9nOajlIg8PMHkFU26S0SGeR8YHeq714F/dmgxgrnvMvAPKuGgvuDiKtQcfdrjEfNKo8YMW7baQkHbLuFQzIls8LRxve2seyFtS76oJMIhoc+4rv75a2VZF23xc3tAFuf6XpiFX0CdlSqMsR0lnFF7bi4UKfTrNHntRw3HK8YwJMJuQ291BAzQmSVj3Tx8xP5liAt+Wovz9CkTs4kNYDyQFp+v544vgWif1gd/kUI5NiivSbc5cLIGppexUp4XGNWQWnudQs7seRsh7nJjFtbfV0GZ+CnxDeuHfeWg8i+BBoBeCY2+yyXW6AudJU/hFDfiXtls3zaAlxokn5LjObxiP9hzmGig5SzJwxlzXs3FDc+UZy1X+SKNRFBFEcqg/aX8LWtEGtunOE5sQmIoN8XOWEnhJ32q+2eqLc1/J63xYhVjnnV832YEh64Brx4aEZepJQ8195zh/hk0JauxrfSXwnQ37XA2fuAsTEO9f/6atPUVZVtBI1sb5vBu9JaWS7aTavwE2hzh9OIAAFd3MiVlfhfIy2akuGQOxUDgEMqhiKMr0nS7Xe1EtCebsQQhdvxvnFh1qcQYubfA2VOecuHYAG5nkvdtJML7QxYE1Idlq2EKW2+igoyM+sLgvaxwe1u9Qcrj8XB+93tZMU/1aRvDdOJk40QzV2y/zzFovzDV6LMDkQJJpBAF7Zx/hNxPcq/5v/hOmz4F9Kfelu4pDfR2qX3bF1cNi9U0/bSEzXf8RfaQ/ztLAkRIZugffsnDpPsm/gcc0oorcOdJapmOmHbwqTzwb7rACtg4ygkL8eahYPEIu0glCPJZDsM7qILseLJbC6Am0jTa6keaW13UY4MVF1e7NiYDDS+iwZDyjr/7qzxl182X8o4I7DxKMS+C9bu4yTOK/DrXdp3K66wJWX0yMDhfHoNgUC1h1/AnSfj2qfZ5huJ6QwL9Yn/ovw/flKPFwtGyevu4ccO0gJRcEGP2fQ3e7n9au9lMIH5cXFCoYKQoJLoesQ/huCZj/v4cGWxE1Xq8Vuryqk0YCmW6AQ5KJk2IWOakHnuBq2KPrEDb5QX9/yP2KZsbO+HIsYk97zbkgR8uG74xvUZaYo7jKR7H+RR8fSprqOfxsZU+rNt+3h7idZBRZ7lk64y1ofuBOHYQjIRGjhFJ6ov1BXjWe4UCBV6gjDtWTVu6CPVu3BF0VEKGAudXJ8rvNAmAc/7kZM1IuxjDxHYOIxtitNShWdpmGHnkNGUhwfTeR0ZaCLCtOphwFIXitZSeIPZOtnt+xnN/XPx9xEzIopgnQDvmuoCpzx5ErhTjC9jon0cNmaKGuQqFXHuoK73cFSSLXXnFuSJh681vE/iVO2nsdw2MLHOFABngo0LEmlw9L6ArDjhdE+wOOFWGuJRKNuWDXRp8bCwZ7erxW2v+rGsd9T1emnGDPaPLydPWuqE2jYoo9uWBoQufWoOX4zFOtsRA/+ACG0cIxIyVXr/f5HLe09+9ijMqpJ8WrHOR+MwFL9aT6XsTtrlwc/7J+imX1jJBTxuS1GBKaXemQvZp0A2EsqSuuz04lCmfEjrTL9CS6wkxcbRc2KEVdMP1fOs2saGgDhtDuVDi6eknF/Kr7AK/2b9s1UvEv8PGLzfpfCVXJM973u7wDe+GIdrCf5aFL61Uw+FN3jXK6V0zFM17uLVIccLJ8DWs3p1WQ2YpXGria5e4ubb1kymmb9p/O0E1PKQKHpLPMbkWU013VImLNa2Seq3U6busI0UEhvnqY/tLqte3H/MUuE2p2WU0z2XMn/DAoLd5brGy3tkiAM/P0+9XRaxYmgDFzEYuI0RGlb6fl8t1cp9WutOW84haLX0NwGAFFY/to86aMD2CMbW0BgDMUozcQ04AspGPm6FXMgTB6R0HpMlTL4Q156y4YgCkk5Ur3bqUg3OujhkQaW3gjfKBa7//2qqg7Xw2QSBaFXndDSejHMgJ4aN6LI/41WPtgmDle6F2GUXS8x+pxxKbITJHhWO2EW7okNccbgbu2pYFU9DHLver1pWAJ7cL1ggfX41AbzF0xERdZZ9z5RMFijZwUxEBuKAzX46ZWIcQEH3UEGRC99eo+xzy2ntxa8H47Q30YB+gdyjbPtjmu2SZaugx+T0emvWlyPbMGdLtmTa7mr+YNq3nvdetm2kOj46SKeYdRlqQW/pkeBFnYvRwsH6m8sNMcMNSRTDfQKNQGzAvD43Ci0QL+PSCyUKu/8pI3RRhYg0mfY4aV2u92uTOVHj+5yPNz2SoIAACbECKY8cXyQki1mO3iCXsm78I3Bs/xrmhvXEQ8dm2hdVoNXANG6hdNH+252w+fxj9/eKU10hB89Zs8CIoum9i1j90m+cgFoucZSBjR2HDBHkzuDPLBY6MIEq9gLTy/qo2NtRwC8gNo7OBwf+iyflBrfWgyaI8Gh5VZMTIaxMudFattqzp5jdOoMHE4WCt/WkYS+pbNECt/4ELLbNFjTpYgs1DG3Pm4raC9+oFH+37QjLxw889XyeiZozOrjTSn8B9n31XXZLElZghYWvK2n1AQdxMraMoz5Ntd7ix3idtuC2eo4DExVWhXrw57PY1dQy3VsJRjnOl9wg94/HgaHsPedLC7abq/dvTdbVLQdMjSumryl/3+44NLVIcjxehIIFd+usi5+PoAQISSMCPN6sD8MiSocKTEH0ohHG3/OaSrEZPcmr0AFrfm8D4l4ATaGbgGOFt+HMdpoOd/qILO288ZrjHR7M1LX/naGf7plUBYl9YekJlpBISUD/wmE6MeVjFFmltT2rAUpWtct9+HtWlPx0cnwtj0OKthX0UZ/2YYoOZo2JN5oeljJ6tctEJYEkpagWfAZV4B7PDuyuQtrG/LHorqlVozFpUyT5g2gWRtnkxx4cTcMwj5tOWhnwewmSgmwSllgh3+4kZhJTih8RvwUJIR3Du6PLoxY7CKVuDxuADcF+AA"/>
    <span aria-hidden="true" className="echoTrace"/>
    <small>Fraame/muse · Designer</small>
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
