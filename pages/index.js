import Head from "next/head";
import { useEffect, useRef, useState } from "react";
// Linkitin • Pages Router homepage
// Browser-only operations stay inside effects and user actions.
const SITE = "https://linkitin.site";
const DESCRIPTION = "Create a free Linkitin page for your bio, social accounts, work, favourite Spotify track and more. Share it all with one short link.";
const STORE = "mws_v6";
const RESERVED = new Set(["api","create","admin","_next","dashboard","settings","login","signup","privacy","terms"]);
const examples = [
  {
    label: "Developer",
    handle: "samarth",
    intro: "I’m Samarth from Sagara. I build websites and take my camera on weekend hikes.",
    interests: "Web design, photography, hiking",
    work: "Explore my portfolio",
    action: "Book a website call",
    song: "Stay · King",
    icon: "code",
    network: "github",
    color: "#76539c"
  },
  {
    label: "Editor",
    handle: "mira",
    intro: "I’m Mira. I cut dance films, edit short reels and collect vintage lenses.",
    interests: "Dance, short films, vintage cameras",
    work: "Watch my latest reel",
    action: "Book a paid edit",
    song: "My editing playlist",
    icon: "film",
    network: "youtube",
    color: "#ae4c6e"
  },
  {
    label: "Artist",
    handle: "neel",
    intro: "I’m Neel. I make tiny watercolours of busy streets and ship prints from my studio.",
    interests: "Watercolour, street scenes, printmaking",
    work: "See my sketchbook",
    action: "Shop my prints",
    song: "My studio soundtrack",
    icon: "palette",
    network: "pinterest",
    color: "#915233"
  },
  {
    label: "Musician",
    handle: "tara",
    intro: "I’m Tara. I sing, write my own songs and play small venues around Bengaluru.",
    interests: "Live shows, vocals, songwriting",
    work: "Watch my live set",
    action: "Book a concert",
    song: "My latest single",
    icon: "microphone-lines",
    network: "youtube",
    color: "#435e9a"
  }
];
const networks = [
  [
    "Instagram",
    "instagram",
    "#b73d73",
    "Send people from your bio to a new reel or a booking page."
  ],
  [
    "WhatsApp",
    "whatsapp",
    "#247451",
    "Use a business number for enquiries if you want to keep your personal number private."
  ],
  [
    "Snapchat",
    "snapchat",
    "#292629",
    "Share your handle with friends who prefer quick updates."
  ],
  [
    "YouTube",
    "youtube",
    "#c23735",
    "Pair your channel with a direct link to your newest video."
  ],
  [
    "Telegram",
    "telegram",
    "#2976ad",
    "Give your community an easy way to find your channel."
  ],
  [
    "GitHub",
    "github",
    "#222222",
    "Show your repositories alongside a live project."
  ],
  [
    "LinkedIn",
    "linkedin",
    "#1767aa",
    "Connect your experience with your portfolio and contact information."
  ],
  [
    "X",
    "x-twitter",
    "#202020",
    "Make it easy to find the conversations you join."
  ],
  [
    "Discord",
    "discord",
    "#545bbb",
    "Share your community details with people who follow your work."
  ],
  [
    "Facebook",
    "facebook",
    "#386dbb",
    "Direct visitors to the page where you announce local events."
  ],
  [
    "Pinterest",
    "pinterest",
    "#b92c39",
    "Let people browse the boards that inspire your projects."
  ],
  [
    "Twitch",
    "twitch",
    "#8250ba",
    "Give viewers a way to find your next stream."
  ],
  [
    "TikTok",
    "tiktok",
    "#202020",
    "Help viewers find your short videos."
  ],
  [
    "Spotify",
    "spotify",
    "#252525",
    "Connect your music profile as well as your favourite song."
  ],
  [
    "Reddit",
    "reddit",
    "#b75524",
    "Link to the account you use for public discussions."
  ],
  [
    "Behance",
    "behance",
    "#295bb9",
    "Collect your design case studies in one place."
  ],
  [
    "Dribbble",
    "dribbble",
    "#b23b72",
    "Show visitors your recent design shots."
  ],
  [
    "Medium",
    "medium",
    "#151515",
    "Share longer stories with readers who want more detail."
  ],
  [
    "CodePen",
    "codepen",
    "#383338",
    "Give people a way to try your interactive experiments."
  ],
  [
    "Stack Overflow",
    "stack-overflow",
    "#b55f30",
    "Share the technical questions you have helped answer."
  ],
  [
    "Email",
    "envelope",
    "#725296",
    "Choose an inbox you are comfortable listing publicly."
  ]
];
const badges = [
  [
    "Developer",
    "code",
    "#754995"
  ],
  [
    "Editor",
    "film",
    "#ae4771"
  ],
  [
    "Traveller",
    "plane",
    "#376aa1"
  ],
  [
    "Student",
    "graduation-cap",
    "#8c5037"
  ],
  [
    "Photographer",
    "camera",
    "#495e9e"
  ],
  [
    "Creator",
    "video",
    "#754995"
  ],
  [
    "Gamer",
    "gamepad",
    "#ae4771"
  ],
  [
    "Musician",
    "music",
    "#376aa1"
  ],
  [
    "Designer",
    "pen-nib",
    "#8c5037"
  ],
  [
    "Artist",
    "palette",
    "#495e9e"
  ],
  [
    "Writer",
    "pen",
    "#754995"
  ],
  [
    "Teacher",
    "chalkboard-user",
    "#ae4771"
  ],
  [
    "Doctor",
    "stethoscope",
    "#376aa1"
  ],
  [
    "Chef",
    "utensil-spoon",
    "#8c5037"
  ],
  [
    "Streamer",
    "headset",
    "#495e9e"
  ],
  [
    "Engineer",
    "gear",
    "#754995"
  ],
  [
    "Architect",
    "compass-drafting",
    "#ae4771"
  ],
  [
    "Researcher",
    "microscope",
    "#376aa1"
  ],
  [
    "Journalist",
    "newspaper",
    "#8c5037"
  ],
  [
    "Dancer",
    "person-walking",
    "#495e9e"
  ],
  [
    "Pilot",
    "plane-departure",
    "#754995"
  ],
  [
    "Blogger",
    "blog",
    "#ae4771"
  ],
  [
    "Illustrator",
    "pencil",
    "#376aa1"
  ],
  [
    "Filmmaker",
    "clapperboard",
    "#8c5037"
  ],
  [
    "Athlete",
    "person-running",
    "#495e9e"
  ],
  [
    "Lawyer",
    "scale-balanced",
    "#754995"
  ],
  [
    "Marketer",
    "bullhorn",
    "#ae4771"
  ],
  [
    "Podcaster",
    "microphone",
    "#376aa1"
  ],
  [
    "Investor",
    "chart-line",
    "#8c5037"
  ],
  [
    "Animator",
    "wand-magic-sparkles",
    "#495e9e"
  ],
  [
    "Scientist",
    "flask",
    "#754995"
  ],
  [
    "Farmer",
    "tractor",
    "#ae4771"
  ],
  [
    "Volunteer",
    "hand-holding-heart",
    "#376aa1"
  ],
  [
    "Model",
    "camera-retro",
    "#8c5037"
  ],
  [
    "Mechanic",
    "wrench",
    "#495e9e"
  ],
  [
    "Entrepreneur",
    "briefcase",
    "#754995"
  ],
  [
    "Professor",
    "book-open",
    "#ae4771"
  ],
  [
    "Foodie",
    "pizza-slice",
    "#376aa1"
  ],
  [
    "Accountant",
    "calculator",
    "#8c5037"
  ],
  [
    "Manager",
    "people-group",
    "#495e9e"
  ],
  [
    "Nurse",
    "user-nurse",
    "#754995"
  ],
  [
    "Electrician",
    "bolt",
    "#ae4771"
  ],
  [
    "Pharmacist",
    "prescription-bottle-medical",
    "#376aa1"
  ],
  [
    "Comedian",
    "masks-theater",
    "#8c5037"
  ],
  [
    "Actor",
    "theater-masks",
    "#495e9e"
  ],
  [
    "Consultant",
    "comments",
    "#754995"
  ],
  [
    "Banker",
    "building-columns",
    "#ae4771"
  ],
  [
    "Real Estate",
    "house",
    "#376aa1"
  ],
  [
    "Event Manager",
    "calendar-days",
    "#8c5037"
  ],
  [
    "Nutritionist",
    "apple-whole",
    "#495e9e"
  ],
  [
    "Psychologist",
    "brain",
    "#754995"
  ],
  [
    "Data Scientist",
    "chart-column",
    "#ae4771"
  ],
  [
    "AI Engineer",
    "robot",
    "#376aa1"
  ],
  [
    "Web Developer",
    "laptop-code",
    "#8c5037"
  ],
  [
    "App Developer",
    "mobile-screen",
    "#495e9e"
  ],
  [
    "UI/UX Designer",
    "object-group",
    "#754995"
  ],
  [
    "DevOps",
    "server",
    "#ae4771"
  ],
  [
    "Copywriter",
    "feather",
    "#376aa1"
  ],
  [
    "Cyber Security",
    "shield-halved",
    "#8c5037"
  ],
  [
    "Lecturer",
    "person-chalkboard",
    "#495e9e"
  ]
];
const tips = [
  [
    "Profile",
    "Say your username out loud",
    "Can a friend type it after hearing it once?"
  ],
  [
    "Profile",
    "Check the photo crop",
    "Keep the important part of the picture near the centre."
  ],
  [
    "Profile",
    "Read the first line",
    "Tell a new visitor who you are and what you make."
  ],
  [
    "Profile",
    "Choose one badge",
    "Pick the role you most want someone to remember."
  ],
  [
    "Profile",
    "Verify your track",
    "Check the artist and version before saving your song."
  ],
  [
    "Links",
    "Lead with one action",
    "Move your most important link to the first position."
  ],
  [
    "Links",
    "Use specific labels",
    "Try “Book a portrait session” instead of “Click here”."
  ],
  [
    "Links",
    "Test destinations",
    "Open each address on your phone and check that it works."
  ],
  [
    "Links",
    "Review your handles",
    "Make sure each social account belongs to you."
  ],
  [
    "Links",
    "Remove old offers",
    "Check that event dates and booking windows are still current."
  ],
  [
    "Privacy",
    "Review your birthday",
    "Leave it blank if you prefer to keep your age private."
  ],
  [
    "Privacy",
    "Limit location details",
    "A city is usually enough. Leave out home and school addresses."
  ],
  [
    "Privacy",
    "Check contact details",
    "Use a public work email or a dedicated contact page."
  ],
  [
    "Privacy",
    "Keep editing access",
    "Keep cookies and site data in the browser you use to publish."
  ],
  [
    "Privacy",
    "Read as a stranger",
    "Check what your public page reveals before sending it widely."
  ],
  [
    "Sharing",
    "Copy your published address",
    "Use the link from your dashboard to avoid typing mistakes."
  ],
  [
    "Sharing",
    "Check the QR code",
    "Scan it on another device before printing it."
  ],
  [
    "Sharing",
    "Update your Instagram bio",
    "Paste your published address into the links section."
  ],
  [
    "Sharing",
    "Give your link context",
    "Mention what people will find when you send it in a chat."
  ],
  [
    "Sharing",
    "Review your activity",
    "After sharing, compare clicks with views in your dashboard."
  ]
];
const links = [
  ["Explore", ["Meet Linkitin","how"], ["Bio writer","bio"], ["Badges","badges"], ["Socials","socials"]],
  ["Features", ["Creators","creators"], ["Spotify","music"], ["Sharing","share"], ["Analytics","insights"]],
  ["Resources", ["Discovery","discovery"], ["Privacy","privacy"], ["Page tips","tips"], ["Claim a link","claim"]]
];
function Icon({name, brand = false}) {
  return <i aria-hidden="true" className={(brand ? "fab" : "fas") + " fa-" + name} />;
}
function clean(value) {
  return String(value || "").toLowerCase().replace(/[^a-z0-9_-]/g,"").slice(0,24);
}
function localIssue(name) {
  if (!name) return "empty";
  if (name.length < 3) return "short";
  if (RESERVED.has(name)) return "reserved";
  return "";
}
async function getJSON(path, signal) {
  const response = await fetch(path, { signal, cache: "no-store" });
  if (!response.ok) throw new Error("HTTP " + response.status);
  return response.json();
}

function useClaim() {
  const [name, setName] = useState("");
  const [answer, setAnswer] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    setName(clean(query.get("username")));
  }, []);

  useEffect(() => {
    if (localIssue(name)) return;
    let live = true;
    const controller = new AbortController();
    let timeout;
    const delay = setTimeout(async () => {
      timeout = setTimeout(() => controller.abort(), 8000);
      try {
        const data = await getJSON("/api/check-username?username=" + encodeURIComponent(name), controller.signal);
        if (typeof data.available !== "boolean") throw new Error("Invalid availability");
        if (live) setAnswer({name, state: data.available ? "available" : "taken"});
      } catch {
        if (live) setAnswer({name, state:"error"});
      } finally {
        clearTimeout(timeout);
      }
    }, 400);

    return () => {
      live = false;
      clearTimeout(delay);
      clearTimeout(timeout);
      controller.abort();
    };
  }, [name, attempt]);

  return {
    name,
    state: localIssue(name) || (answer?.name === name ? answer.state : "checking"),
    change(value) {
      const next = clean(value);
      if (next !== name) {
        setAnswer(null);
        setName(next);
      }
    },
    retry() {
      setAnswer(null);
      setAttempt(n => n + 1);
    }
  };
}

function Claim({model, id, owner}) {
  const field = useRef(null);
  const {name, state, change, retry} = model;
  const messages = {
    empty: "Completely free · No login required",
    short: "Choose at least 3 characters.",
    reserved: "That address is reserved. Try another.",
    checking: "Checking availability…",
    available: "@" + name + " is available!",
    taken: "That name is taken. Try a variation below.",
    error: "Couldn’t check this name."
  };
  function submit(event) {
    event.preventDefault();
    if (state === "available") {
      window.location.assign("/create?username=" + encodeURIComponent(name));
    } else {
      field.current?.focus();
      if (state === "error") retry();
    }
  }

  if (owner) return (
    <div className="owner">
      <a className="solid" href="/create">Manage my page</a>
      <a href={"/" + owner}>View @{owner}</a>
    </div>
  );

  return (
    <form className={"claim " + state} onSubmit={submit}>
      <div className="entry">
        <label>
          <span>linkitin.site/</span>
          <input
            id={id}
            ref={field}
            value={name}
            onChange={event => change(event.target.value)}
            placeholder="yourname"
            aria-label="Choose your Linkitin username"
            aria-describedby={id + "-hint"}
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            maxLength={24}
          />
          {state === "available" && <Icon name="circle-check"/>}
        </label>
        <button className="solid" disabled={state === "checking"}>
          <Icon name="fingerprint"/> Claim
        </button>
      </div>
      <div className="hint" id={id + "-hint"} role="status">
        {state === "empty" && <Icon name="check"/>}
        {messages[state]}
        {state === "error" && <button type="button" onClick={retry}>Retry</button>}
      </div>
      {state === "taken" && (
        <div className="options">
          {["_me", "_hq", "01"].map(suffix => {
            const suggestion = name.slice(0,24 - suffix.length) + suffix;
            return suggestion !== name && (
              <button type="button" key={suffix} onClick={() => change(suggestion)}>
                {suggestion}
              </button>
            );
          })}
        </div>
      )}
    </form>
  );
}

// Read only. Creating a profile and incrementing the count belong on the server.
function Count() {
  const [value, setValue] = useState(null);
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    let live = true;
    let request;
    async function update() {
      if (document.hidden || request) return;
      request = new AbortController();
      const timeout = setTimeout(() => request?.abort(), 8000);
      try {
        const result = await getJSON("/api/profile-count", request.signal);
        if (!Number.isSafeInteger(result.count) || result.count < 0) throw new Error("Invalid count");
        if (live) {
          setValue(result.count);
          setOffline(false);
        }
      } catch {
        if (live) setOffline(true);
      } finally {
        clearTimeout(timeout);
        request = null;
      }
    }
    update();
    const interval = setInterval(update, 20000);
    window.addEventListener("focus", update);
    window.addEventListener("pageshow", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      live = false;
      request?.abort();
      clearInterval(interval);
      window.removeEventListener("focus",update);
      window.removeEventListener("pageshow",update);
      document.removeEventListener("visibilitychange",update);
    };
  }, []);
  return (
    <div className="count">
      <div className="initials" aria-hidden="true">
        {Array.from("SARKM").map((letter,i) => (
          <b key={letter} style={{animationDelay: i * 110 + "ms"}}>{letter}</b>
        ))}
      </div>
      {value === null ? (
        <small>{offline ? "Join the Linkitin community." : "Loading profile count…"}</small>
      ) : (
        <div>
          <strong key={value}>{value.toLocaleString("en-US")}</strong> profiles created
          <small>{offline ? "Last available total" : "And still counting."}</small>
        </div>
      )}
    </div>
  );
}

function useSight() {
  const ref = useRef(null);
  const [visible, show] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node || !window.IntersectionObserver) {
      show(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      show(entry.isIntersecting && entry.intersectionRatio >= .2);
    }, {threshold:[0,.2]});
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return [ref,visible];
}

function Choices({items, index, onPick, label}) {
  return (
    <div className="options" role="group" aria-label={label}>
      {items.map((item,i) => (
        <button
          key={item}
          aria-pressed={index === i}
          onClick={() => onPick(i)}
        >
          {item}
        </button>
      ))}
    </div>
  );
}

// Each item follows its own curved route on a single shared timeline.
// The delayed arrivals have a common finish so nothing lingers after the merge.
function Meet({person, choose, paused}) {
  const [ref, visible] = useSight();
  const [replay, restart] = useState(0);
  const p = examples[person];
  const pieces = [
    [p.network,p.work,true,108,142,-5],
    ["instagram","Instagram",true,341,102,6],
    ["camera","My photos",false,68,223,-7],
    ["spotify",p.song,true,308,202,3],
    ["whatsapp","Chat with me",true,98,304,4],
    ["bag-shopping",p.action,false,321,285,-4],
    ["cake-candles","Birthday",false,175,366,-3],
    [p.icon,p.label,false,336,368,6]
  ];
  return (
    <section className="meet" id="how">
      <p className="kicker">Meet Linkitin</p>
      <h2>What is Linkitin?</h2>
      <p className="explain">
        Linkitin gives you a personal page with one short address.
        Put your bio, photos, socials, favourite song and work in one place.
        A friend can find your latest video, book you for a project or send you a message from the same link.
      </p>
      <Choices items={examples.map(item => item.label)} index={person} onPick={choose} label="Choose an example"/>
      <div className="scene" ref={ref} style={{"--accent":p.color}}>
        <p className="sr">{p.intro} {p.work}. {p.action}. Example address linkitin.site/{p.handle}</p>
        {visible && !paused ? (
          <svg key={person + "-" + replay} viewBox="0 0 440 440" aria-hidden="true">
            <g className="intro">
              <text x="220" y="32" fontWeight="700">{p.intro.split(". ")[0].replace(/\.$/, "")}.</text>
              <text x="220" y="57" fontSize="13">{p.interests}</text>
            </g>
            {pieces.map(([icon,title,brand,x,y,angle],i) => (
              <g key={title} transform={"translate(" + x + " " + y + ")"}>
                <g className="piece" style={{
                  "--dx":220-x+"px", "--dy":220-y+"px",
                  "--tilt":angle+"deg", "--n":i
                }}>
                  <foreignObject x="-100" y="-33" width="200" height="48">
                    <div className="glyph"><Icon name={icon} brand={brand}/></div>
                  </foreignObject>
                  <text y="29" fontSize="14">{title}</text>
                </g>
              </g>
            ))}
            <g className="join">
              <path d="M213 228l14-16m-21 7-5 5a12 12 0 0 0 17 17l8-8m8-12 5-5a12 12 0 0 0-17-17l-8 8" />
            </g>
            <g className="result">
              <text x="220" y="222" fontSize="31" letterSpacing="-1.6">linkitin.site/<tspan fontWeight="800">{p.handle}</tspan></text>
              <path d="M122 237Q225 225 318 239" />
            </g>
            <path className="trail" pathLength="1" d="M160 242C305 360 400 154 263 157C142 160 203 306 405 51"/>
            <g className="plane">
              <path d="M-20 -11L21 0L-20 11L-12 0Z" fill="currentColor"/>
              <path d="M-14 0H9" stroke="white" strokeWidth="2"/>
            </g>
          </svg>
        ) : (
          <div className="still">
            <p>{p.intro}</p>
            <div>{pieces.slice(0,5).map(([icon,title,brand]) => <Icon key={title} name={icon} brand={brand}/>)}</div>
            <b>linkitin.site/{p.handle}</b>
          </div>
        )}
      </div>
      <button className="replay" disabled={paused} onClick={() => restart(n=>n+1)}>
        <Icon name="rotate-right"/> {paused ? "Motion paused" : "Replay the story"}
      </button>
    </section>
  );
}

function Feature({id,label,title,copy,children}) {
  const [ref,visible] = useSight();
  return (
    <section ref={ref} id={id} className={"feature " + (visible ? "seen" : "")}>
      <div>
        <p className="kicker">{label}</p>
        <h2>{title}</h2>
        <p className="explain">{copy}</p>
      </div>
      <div className="demo">{children}</div>
    </section>
  );
}

function Bio({person}) {
  const [original, setOriginal] = useState(false);
  const [draft, setDraft] = useState("");
  const [feedback, setFeedback] = useState("");
  const [editing, setEditing] = useState(false);
  const p = examples[person];

  function openDraft() {
    setDraft(p.intro);
    setEditing(true);
    setFeedback("");
  }

  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(draft.trim());
      setFeedback("Bio copied.");
    } catch {
      setFeedback("Select the text above to copy it manually.");
    }
  }

  if (editing) {
    return (
      <div className="bio">
        <label htmlFor="scratchBio">Try rewriting this example</label>
        <textarea
          id="scratchBio"
          rows={5}
          value={draft}
          maxLength={300}
          onChange={event => {
            setDraft(event.target.value);
            setFeedback("");
          }}
        />
        <div className="bioTools">
          <small>{draft.length}/300</small>
          <button
            className="underline"
            onClick={() => setEditing(false)}
          >
            Close
          </button>
          <button
            className="underline"
            disabled={!draft.trim()}
            onClick={copyDraft}
          >
            Copy bio
          </button>
        </div>
        <small role="status">
          {feedback || "Practice only. Nothing here is saved."}
        </small>
      </div>
    );
  }

  return (
    <div className="bio">
      <small>{original ? "Notes" : "Example introduction"}</small>
      <p key={String(original)}>{original ? p.interests : p.intro}</p>
      <div className="bioTools">
        <button
          className="underline"
          onClick={() => setOriginal(value => !value)}
        >
          {original ? "Read the introduction" : "See the original notes"}
        </button>
        <button className="underline" onClick={openDraft}>
          Try editing
        </button>
      </div>
    </div>
  );
}

function Badges() {
  const [choice,select] = useState(0);
  const [query,search] = useState("");
  const [label,icon,color] = badges[choice];
  const results = badges.filter(([name])=>name.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <div className="badges">
      <strong key={label} style={{color}}><Icon name={icon}/>{label}</strong>
      <input
        type="search"
        aria-label="Search example badges"
        placeholder={"Explore " + badges.length + " sample badges"}
        value={query}
        onChange={event => search(event.target.value)}
      />
      <div className="options">
        {results.slice(0,8).map(item => (
          <button
            key={item[0]}
            onClick={()=>select(badges.indexOf(item))}
            aria-pressed={label===item[0]}
          >
            {item[0]}
          </button>
        ))}
      </div>
      {!results.length && <small>Try “Editor” or “Student”.</small>}
      <small>More badges are available in the editor.</small>
    </div>
  );
}

function Socials() {
  const [network,pick] = useState(0);
  const [title,icon,color,tip] = networks[network];
  return (
    <div className="socials">
      <div className="networkList">
        {networks.map(([name,logo,ink],i) => (
          <button
            key={name}
            aria-label={name}
            style={{color:ink}}
            onClick={() => pick(i)}
            aria-pressed={network===i}
          >
            <Icon name={logo} brand={name!=="Email"}/>
          </button>
        ))}
      </div>
      <div className="networkTip" key={title}>
        <b style={{color}}><Icon name={icon} brand={title!=="Email"}/> {title}</b>
        <p>{tip}</p>
      </div>
    </div>
  );
}

function Creator({person,choose}) {
  const p = examples[person];
  return (
    <div className="creator">
      <Choices items={examples.map(item=>item.label)} index={person} onPick={choose} label="Choose a creator"/>
      <div className="poster" key={p.handle} style={{"--accent":p.color}}>
        <small>LINKITIN.SITE/{p.handle.toUpperCase()}</small>
        <h3>{p.action}</h3>
        <p><Icon name={p.icon}/> {p.work}</p>
      </div>
    </div>
  );
}

function Sharing({owner}) {
  const url = SITE + (owner ? "/" + owner : "");
  const [message,say] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      say("Link copied.");
    } catch {
      say("Select the address above to copy it.");
    }
  }
  async function share() {
    if (!navigator.share) return copy();
    try {
      await navigator.share({title:"Linkitin",url});
    } catch (e) {
      if (e.name !== "AbortError") await copy();
    }
  }
  return (
    <div className="share">
      <small>{owner ? "Your public page" : "Share the Linkitin homepage"}</small>
      <p>{url}</p>
      <div className="networkList">
        <button onClick={copy} aria-label="Copy link"><Icon name="copy"/></button>
        <a aria-label="WhatsApp" href={"https://wa.me/?text="+encodeURIComponent(url)} target="_blank" rel="noreferrer"><Icon name="whatsapp" brand/></a>
        <a aria-label="Telegram" href={"https://t.me/share/url?url="+encodeURIComponent(url)} target="_blank" rel="noreferrer"><Icon name="telegram" brand/></a>
        <button onClick={share} aria-label="Share"><Icon name="share-nodes"/></button>
      </div>
      <small role="status">{message}</small>
    </div>
  );
}

function Chart() {
  const data = [
    [19,28,37,32,56,44,78],
    [7,12,15,8,19,21,25],
    [2,7,6,9,12,8,14],
    [1,2,2,4,3,6,8]
  ];
  const [metric,setMetric] = useState(0);
  const values = data[metric];
  const names = ["Views","Clicks","Plays","Shares"];
  return (
    <div className="chart">
      <small>Example week · Monday to Sunday</small>
      <h3>{values.reduce((a,b)=>a+b,0)} {names[metric].toLowerCase()}</h3>
      <div className="bars" key={metric}>
        {values.map((value,i)=>(
          <div key={i} style={{height:(value/Math.max(...values)*80)+"%","--n":i}}>
            <span>{value}</span>
            <small>{"MTWTFSS"[i]}</small>
          </div>
        ))}
      </div>
      <Choices items={names} index={metric} onPick={setMetric} label="View an example metric"/>
    </div>
  );
}

function Tips() {
  const [group,change] = useState(0);
  const [done,setDone] = useState([]);
  const categories = [...new Set(tips.map(item => item[0]))];
  const visible = tips.filter(item => item[0]===categories[group]);
  return (
    <section className="tips" id="tips">
      <p className="kicker">Before you share</p>
      <h2>Give your page a quick check.</h2>
      <Choices items={categories} index={group} onPick={change} label="Checklist category"/>
      <div className="checklist">
        {visible.map(([,title,body]) => (
          <label key={title}>
            <input
              type="checkbox"
              checked={done.includes(title)}
              onChange={()=>setDone(prev=>prev.includes(title)?prev.filter(t=>t!==title):[...prev,title])}
            />
            <span><b>{title}</b>{body}</span>
          </label>
        ))}
      </div>
      <small role="status">{done.length} of {tips.length} checked this visit</small>
      {done.length > 0 && <button className="underline" onClick={()=>setDone([])}>Reset checklist</button>}
    </section>
  );
}

function Footer() {
  return (
    <footer>
      <div className="footHead">
        <a href="#top" className="logo">Linkitin</a>
        <a href="#top">Back to top ↑</a>
      </div>
      <nav aria-label="Page sections">
        {links.map(([group,...items])=>(
          <div key={group}>
            <b>{group}</b>
            {items.map(([label,id])=><a href={"#"+id} key={id}>{label}</a>)}
          </div>
        ))}
      </nav>
      <div className="footEnd">
        <span>© {new Date().getFullYear()} Linkitin</span>
        <a href="https://samarthags.in" target="_blank" rel="noreferrer">Built by Samartha GS</a>
      </div>
    </footer>
  );
}

export default function Home() {
  const model = useClaim();
  const [owner,setOwner] = useState("");
  const [paused,pause] = useState(false);
  const [override, allow] = useState(false);
  const [person,choose] = useState(0);
  const p = examples[person];

  useEffect(()=>{
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    function syncMotion() { pause(preference.matches); allow(false); }
    function syncOwner() {
      try {
        const saved = JSON.parse(localStorage.getItem(STORE));
        const username = clean(saved?.username);
        setOwner(localIssue(username) ? "" : username);
      } catch {
        setOwner("");
      }
    }
    syncMotion();
    syncOwner();
    preference.addEventListener?.("change",syncMotion);
    window.addEventListener("storage",syncOwner);
    window.addEventListener("pageshow",syncOwner);
    return ()=>{
      preference.removeEventListener?.("change",syncMotion);
      window.removeEventListener("storage",syncOwner);
      window.removeEventListener("pageshow",syncOwner);
    };
  },[]);

  return (
    <>
      <Head>
        <title>Linkitin — Everything you are, in one link</title>
        <meta name="description" content={DESCRIPTION}/>
        <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"/>
        <meta name="theme-color" content="#f6edf3"/>
        <meta name="robots" content="index,follow,max-image-preview:large"/>
        <link rel="canonical" href={SITE+"/"}/>
        <link rel="icon" href="/icon.png"/>
        <link rel="manifest" href="/manifest.json"/>
        <meta property="og:title" content="Linkitin — Everything you are, in one link"/>
        <meta property="og:type" content="website"/>
        <meta property="og:url" content={SITE+"/"}/>
        <meta property="og:description" content={DESCRIPTION}/>
        <meta property="og:image" content={SITE+"/og-image.png"}/>
        <meta name="twitter:card" content="summary_large_image"/>
        <link rel="preconnect" href="https://fonts.googleapis.com"/>
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous"/>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"/>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"/>
        <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({
          "@context":"https://schema.org",
          "@type":"WebApplication",
          name:"Linkitin",
          url:SITE,
          description:DESCRIPTION,
          applicationCategory:"SocialNetworkingApplication",
          operatingSystem:"Any",
          offers:{"@type":"Offer",price:"0",priceCurrency:"INR"},
          creator:{"@type":"Person",name:"Samartha GS",url:"https://samarthags.in"}
        })}}/>
        <style dangerouslySetInnerHTML={{__html:CSS}}/>
      </Head>
      <main id="top" className={"li " + (paused ? "paused" : override ? "motionAllowed" : "")}>
        <section className="hero">
          <div className="heroMain">
            <h1 aria-label="Linkitin">
              {Array.from("Linkitin").map((letter,i)=>(
                <span key={i} aria-hidden="true" style={{"--n":i}}>{letter}</span>
              ))}
            </h1>
            <p>One link for who you are, what<br/>you do and everything you love.</p>
            <Claim id="username" model={model} owner={owner}/>
          </div>
          <div className="heroLower">
            <Count/>
            <a className="see" href="#how">See how it works <Icon name="chevron-down"/></a>
          </div>
        </section>

        <Meet person={person} choose={choose} paused={paused}/>

        <div className="features">
          <Feature
            id="bio"
            label="AI-assisted bio"
            title="Start with a few words."
            copy="Write down what you do and what you love. In the editor, AI can draft a short introduction that you can change before publishing."
          >
            <Bio person={person}/>
          </Feature>
          <Feature
            id="badges"
            label="Personal badges"
            title="Claim your badge."
            copy="Give visitors a quick way to recognise what you do. Try a few badges here, then choose yours in the editor."
          >
            <Badges/>
          </Feature>
          <Feature
            id="socials"
            label="Social connections"
            title="Find you everywhere."
            copy="Let friends choose where to follow you. Tap a platform to see how it can fit into your page."
          >
            <Socials/>
          </Feature>
          <Feature
            id="creators"
            label="For creators"
            title="What should people do next?"
            copy="Send a customer to your shop, a fan to your channel or a client to your booking form. Put your most important link first."
          >
            <Creator person={person} choose={choose}/>
          </Feature>
          <Feature
            id="music"
            label="Favourite song"
            title="The song you keep coming back to."
            copy="Search for your favourite track in the editor. Pick the right artist and give friends a song to discover on your page."
          >
            <div className="music">
              <Icon name="spotify" brand/>
              <small>Favourite song</small>
              <h3>Stay</h3>
              <p>King</p>
              <a className="underline" href="https://open.spotify.com/search/Stay%20King" target="_blank" rel="noreferrer">Find on Spotify</a>
            </div>
          </Feature>
          <Feature
            id="address"
            label="Your address"
            title={<>Easy to remember.<br/>Hard to forget.</>}
            copy="Use a name your friends already know. Try saying it out loud before adding it to your Instagram bio or business card."
          >
            <div className="address">
              <span>linkitin.site</span>
              <b>/{owner || model.name || p.handle}</b>
              <a className="underline" href="#claim">{owner ? "Manage your page" : "Choose your address"}</a>
            </div>
          </Feature>
          <Feature
            id="share"
            label="Sharing"
            title="From a chat to a QR code."
            copy="Copy your link for Instagram, send it to a friend or show the QR code from your dashboard when you meet someone in person."
          >
            <Sharing owner={owner}/>
          </Feature>
          <Feature
            id="insights"
            label="Analytics"
            title="See what gets a tap."
            copy="Compare profile views, clicks, song plays and shares. Your dashboard also shows your Itin score."
          >
            <Chart/>
          </Feature>
          <Feature
            id="discovery"
            label="Discovery"
            title="One place to find your work."
            copy="A public page gives search engines and AI services like Google, ChatGPT, Gemini and Perplexity a consistent address to discover. Each service decides what it indexes or displays."
          >
            <div className="search">
              <small>Example search listing</small>
              <p>linkitin.site/{p.handle}</p>
              <h3>{p.handle} · {p.label}</h3>
              <p>{p.intro}</p>
            </div>
          </Feature>
          <Feature
            id="privacy"
            label="Privacy and control"
            title="Choose what’s public."
            copy="Only share details you want visitors to see. Keep the browser data on the device you used to publish. Clearing cookies or site storage can remove editing access."
          >
            <ul className="privacy">
              <li>No email sign-up</li>
              <li>No ads on your page</li>
              <li>Optional birthday and location</li>
              <li>Editing access tied to your browser</li>
            </ul>
          </Feature>
        </div>

        <Tips/>
        <section id="claim" className="last">
          <p className="kicker">Grow yourself. Grow together.</p>
          <h2>Your link.<br/>Your world.</h2>
          <Claim id="bottomName" model={model} owner={owner}/>
        </section>

        <Footer/>
        <button
          className="motion"
          aria-label={paused ? "Resume animations" : "Pause animations"}
          onClick={()=>{ allow(paused); pause(value=>!value); }}
        >
          <Icon name={paused ? "play" : "pause"}/>
        </button>
      </main>
    </>
  );
}

const CSS = `
/* Base */
html {
  scroll-behavior: smooth;
  -webkit-text-size-adjust: 100%;
}

body {
  margin: 0;
  background: white;
}

.li,.li *,.li *::before,.li *::after {
  box-sizing: border-box;
}

.li {
  --accent: #8155a6;
  --muted: #68646c;
  --ink: #161417;
  --rule: #e9e6ea;
  --title: 'Plus Jakarta Sans',sans-serif;
  color: var(--ink);
  font: 400 17px/1.6 'DM Sans',sans-serif;
  overflow: clip;
  -webkit-font-smoothing: antialiased;
}

.li :is(h1,h2,h3,p,ul) {
  margin: 0;
}

.li :is(button,input) {
  font: inherit;
  color: inherit;
}

.li button {
  cursor: pointer;
  border: 0;
  background: transparent;
  padding: 0;
}

.li a {
  color: inherit;
  text-decoration: none;
}

.li :is(button,a) {
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: transform .2s,color .2s,background .2s;
}

.li button:disabled {
  cursor: default;
  opacity: .65;
}

.li :focus-visible {
  outline: 3px solid #9c70be;
  outline-offset: 4px;
}

.li button:active:not(:disabled) {
  transform: scale(.96);
}

.li :is(h1,h2,h3,.logo) {
  font-family: var(--title);
  font-weight: 800;
  letter-spacing: -.06em;
  line-height: 1.13;
}

.li h2 {
  font-size: clamp(36px,4.65vw,64px);
  text-wrap: balance;
}

.li h3 {
  font-size: clamp(25px,3.3vw,42px);
}

.li small {
  display: block;
  color: var(--muted);
  font-size: 13px;
}

.li .sr {
  position: absolute;
  clip-path: inset(50%);
  width: 1px;
  height: 1px;
  overflow: hidden;
}

.li .kicker {
  color: var(--accent);
  font-size: 15px;
  font-weight: 700;
  margin-bottom: 16px;
}

.li .explain {
  color: #615f64;
  line-height: 1.78;
  margin-top: 22px;
  letter-spacing: -.018em;
  font-size: clamp(16px,1.55vw,19px);
}

.li .underline {
  display: inline-block;
  color: var(--accent);
  font-size: 14px;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 5px;
  margin-top: 18px;
}

/* Welcome */
.li .hero {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  min-height: 100vh;
  min-height: 100svh;
  padding: 0 22px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.li .hero::before,.li .hero::after {
  content: "";
  position: absolute;
  inset: -8%;
  z-index: -1;
  pointer-events: none;
}

.li .hero::before {
  background: radial-gradient(ellipse at 85% 5%,#f7cdb8,transparent 52%),radial-gradient(ellipse at 7% 9%,#decef3,transparent 58%),radial-gradient(ellipse at 75% 40%,#f9ddeb,transparent 60%);
  animation: liDrift 16s ease-in-out alternate infinite;
}

.li .hero::after {
  background: linear-gradient(transparent 18%,#ffffff50 45%,white 79%);
}

.li .heroMain {
  margin-top: clamp(130px,23svh,265px);
  width: 100%;
  max-width: 600px;
  display: grid;
  justify-items: center;
}

.li h1 {
  font-size: clamp(68px,12.5vw,149px);
  letter-spacing: -.095em;
  padding-right: .09em;
  color: #111;
}

.li h1 span {
  display: inline-block;
  animation: liWave 6.8s ease-in-out infinite;
  animation-delay: calc(var(--n) * 90ms);
}

.li .heroMain>p {
  font-size: clamp(17px,1.8vw,22px);
  letter-spacing: -.03em;
  line-height: 1.65;
  color: #565257;
  margin-top: 24px;
}

.li .claim,.li .owner {
  width: 100%;
  max-width: 475px;
  margin-top: 29px;
}

.li .entry,.li .owner {
  display: flex;
  gap: 9px;
  justify-content: center;
}

.li .owner {
  align-items: center;
  flex-wrap: wrap;
  font-size: 14px;
  gap: 18px;
}

.li .entry label {
  display: flex;
  flex: 1;
  min-width: 0;
  align-items: center;
  padding: 0 15px;
  border-radius: 16px;
  border: 1px solid #dedbdf;
  background: white;
  transition: border-color .2s,box-shadow .2s;
}

.li .entry label>span {
  font-size: 16px;
  color: #78747a;
  letter-spacing: -.035em;
  white-space: nowrap;
}

.li .entry input {
  padding: 0;
  min-width: 0;
  flex: 1;
  width: 100%;
  background: transparent;
  outline: 0;
  border: 0;
  font-size: 16px;
  font-weight: 600;
}

.li .entry input::placeholder {
  color: #96939a;
  font-weight: 400;
}

.li .entry label:focus-within,.li .available label {
  border-color: #aa83cf;
  box-shadow: 0 0 0 3px #9469ba0c;
}

.li .entry label i {
  font-size: 13px;
  color: var(--accent);
}

.li .solid {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: #161516;
  color: white;
  min-height: 55px;
  padding: 0 20px;
  font-size: 16px;
  font-weight: 700;
  border-radius: 16px;
}

.li .solid i {
  font-size: 18px;
  transition: transform .22s;
}

.li .hint {
  font-size: 13px;
  color: var(--muted);
  margin-top: 12px;
  min-height: 23px;
  overflow-wrap: anywhere;
}

.li .hint i,.li .hint button {
  margin: 0 6px;
  color: var(--accent);
}

.li .available .hint {
  color: #754a9a;
  font-weight: 600;
}

.li :is(.error,.taken,.reserved) .hint {
  color: #a64242;
}

.li .heroLower {
  margin-top: auto;
  padding: clamp(52px,9svh,100px) 0 max(30px,env(safe-area-inset-bottom));
}

.li .count {
  min-height: 84px;
  color: var(--muted);
  font-size: 13px;
}

.li .count strong {
  display: inline-block;
  font-size: 19px;
  font-weight: 800;
  color: #181619;
  letter-spacing: -.045em;
  font-variant-numeric: tabular-nums;
  animation: liRise .48s ease;
}

.li .count small {
  font-size: 12px;
}

.li .initials {
  display: flex;
  justify-content: center;
  padding-left: 7px;
  margin-bottom: 8px;
}

.li .initials b {
  display: grid;
  place-items: center;
  width: 31px;
  height: 31px;
  margin-left: -7px;
  border: 2px solid white;
  border-radius: 50%;
  font-size: 11px;
  animation: liStack .52s ease both;
}

.li .initials b:nth-child(1) {
  background: #eadffc;
  color: #7745a8;
}

.li .initials b:nth-child(2) {
  background: #ffe3d5;
  color: #a75030;
}

.li .initials b:nth-child(3) {
  background: #deebff;
  color: #3c69af;
}

.li .initials b:nth-child(4) {
  background: #ffdfeb;
  color: #ac4570;
}

.li .initials b:nth-child(5) {
  background: #fff0c8;
  color: #92671b;
}

.li .see {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin-top: clamp(42px,7svh,78px);
  padding: 10px 0;
  font-weight: 600;
  color: #69656b;
  font-size: 14px;
  user-select: none;
}

.li .see i {
  font-size: 11px;
  animation: liDown 2.4s ease infinite;
}

@keyframes liWave {
  0%,9%,23%,100% {
    transform: none;
  }
  16% {
    transform: translateY(-.055em);
  }
}

@keyframes liDown {
  50% {
    transform: translateY(4px);
  }
}

@keyframes liDrift {
  to {
    transform: translate3d(3%,1%,0) scale(1.06);
  }
}

@keyframes liRise {
  from {
    opacity: .1;
    transform: translateY(14px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes liStack {
  from {
    opacity: 0;
    transform: translateX(14px) scale(.86);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

/* Story */
.li .meet,.li .tips,.li .last {
  text-align: center;
  margin: auto;
  max-width: 860px;
  padding: 100px 22px 50px;
}

.li .meet .explain {
  margin: 23px auto 26px;
  max-width: 660px;
}

.li .options {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: center;
  margin: 20px auto;
}

.li .options button {
  font-size: 13px;
  padding: 9px 15px;
  border: 1px solid var(--rule);
  border-radius: 50px;
  overflow-wrap: anywhere;
  line-height: 1.4;
  max-width: 100%;
}

.li .options [aria-pressed=true] {
  background: var(--ink);
  border-color: var(--ink);
  color: white;
}

.li .scene {
  width: min(100%,480px);
  aspect-ratio: 1;
  margin: 24px auto 0;
  position: relative;
  display: grid;
  place-items: center;
}

.li .scene svg {
  width: 100%;
  height: 100%;
  overflow: visible;
}

.li .scene text {
  text-anchor: middle;
  fill: var(--ink);
  font-weight: 500;
}

.li .scene .glyph {
  color: var(--accent);
  font-size: 27px;
  line-height: 48px;
  text-align: center;
}

.li .scene :is(.intro,.piece,.join,.result,.trail,.plane) {
  opacity: 0;
  animation-duration: 11s;
  animation-iteration-count: infinite;
  animation-timing-function: ease-in-out;
}

.li .scene .intro {
  transform-origin: 220px 45px;
  animation-name: liIntro;
}

.li .scene .piece {
  animation-name: liGather;
}

.li .scene .piece .glyph {
  animation: liBloom 11s ease-in-out infinite both;
  animation-delay: calc(var(--n) * .2s);
}

.li .scene .piece text {
  animation: liBloom 11s ease-in-out infinite both;
  animation-delay: calc(var(--n) * .2s + .09s);
}

.li .scene .join,.li .scene .result {
  transform-origin: 220px 220px;
}

.li .scene .join {
  animation-name: liJoin;
}

.li .scene .result {
  animation-name: liResult;
}

.li .scene :is(.join,.result,.trail) path,.li .scene .trail {
  fill: none;
  stroke: var(--accent);
  stroke-linecap: round;
  stroke-width: 3;
}

.li .scene .trail {
  animation-name: liTrail;
  stroke-width: 1.5;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
}

.li .scene .plane {
  color: var(--accent);
  animation-name: liPlane;
  offset-path: path("M160 242C305 360 400 154 263 157C142 160 203 306 405 51");
  offset-rotate: auto;
  offset-anchor: 0 0;
}

.li .still p {
  font-size: 20px;
  line-height: 1.65;
  max-width: 380px;
}

.li .still div {
  display: flex;
  justify-content: center;
  gap: 18px;
  color: var(--accent);
  font-size: 24px;
  margin: 24px auto;
}

.li .still b {
  font-size: 26px;
  letter-spacing: -.04em;
}

.li .replay {
  display: inline-flex;
  gap: 9px;
  align-items: center;
  color: #6d587f;
  font-size: 14px;
  font-weight: 600;
  padding: 10px;
}

@keyframes liIntro {
  0% {
    opacity: 0;
    transform: translateY(25px);
  }
  7%,35% {
    opacity: 1;
    transform: none;
  }
  48%,100% {
    opacity: 0;
    transform: translateY(175px) scale(.12);
  }
}

@keyframes liBloom {
  0%,7% {
    opacity: 0;
  }
  13%,54% {
    opacity: 1;
  }
  61%,100% {
    opacity: 0;
  }
}

@keyframes liGather {
  0%,8% {
    opacity: 0;
    transform: translateY(30px) scale(.85);
  }
  15%,35% {
    opacity: 1;
    transform: rotate(var(--tilt));
  }
  42% {
    opacity: 1;
    transform: translate(calc(var(--dx)*.24),calc(var(--dy)*.22)) rotate(0);
  }
  50%,100% {
    opacity: 0;
    transform: translate(var(--dx),var(--dy)) scale(.08);
  }
}

@keyframes liJoin {
  0%,45% {
    opacity: 0;
    transform: rotate(-28deg) scale(.1);
  }
  51%,55% {
    opacity: 1;
    transform: scale(1.3);
  }
  60%,100% {
    opacity: 0;
    transform: scale(.42);
  }
}

@keyframes liResult {
  0%,54% {
    opacity: 0;
    transform: scale(.7);
  }
  61%,74% {
    opacity: 1;
    transform: none;
  }
  80%,100% {
    opacity: 0;
    transform: scale(.9);
  }
}

@keyframes liTrail {
  0%,74% {
    opacity: 0;
    stroke-dashoffset: 1;
  }
  78% {
    opacity: .6;
  }
  94% {
    opacity: .6;
    stroke-dashoffset: 0;
  }
  100% {
    opacity: 0;
    stroke-dashoffset: 0;
  }
}

@keyframes liPlane {
  0%,74% {
    opacity: 0;
    offset-distance: 0%;
  }
  78% {
    opacity: 1;
  }
  93% {
    opacity: 1;
  }
  95%,100% {
    opacity: 0;
    offset-distance: 100%;
  }
}

@supports not (offset-path:path("M0 0L10 10")) {
  .li .scene .plane {
    animation-name: liSimpleFlight;
  }
  .li .scene .trail {
    display: none;
  }
}

@keyframes liSimpleFlight {
  0%,74% {
    opacity: 0;
    transform: translate(170px,250px) rotate(-30deg);
  }
  80% {
    opacity: 1;
  }
  96%,100% {
    opacity: 0;
    transform: translate(410px,32px) rotate(-30deg);
  }
}

/* Alternating feature spreads */
.li .features {
  max-width: 1150px;
  padding: 0 40px;
  margin: auto;
}

.li .feature {
  display: grid;
  grid-template-columns: repeat(2,minmax(0,1fr));
  gap: clamp(45px,7vw,95px);
  align-items: center;
  min-height: 490px;
  padding: 88px 0;
  scroll-margin-top: 18px;
}

.li .feature:nth-child(even)>div:first-child {
  order: 2;
}

.li .feature>div {
  min-width: 0;
}

.li .demo {
  min-height: 260px;
  display: grid;
  place-items: center;
  grid-template-columns: minmax(0,1fr);
}

.li .demo>div {
  width: 100%;
  max-width: 415px;
}

.li .feature.seen>div:first-child {
  animation: liRise .6s ease both;
}

.li .feature.seen .demo {
  animation: liRise .75s .08s ease both;
}

/* Writing example */
.li .bio {
  border-left: 2px solid #d4bfea;
  padding-left: 26px;
}

.li .bio small,.li .music small,.li .poster small {
  font-weight: 700;
  letter-spacing: .105em;
  text-transform: uppercase;
  font-size: 11px;
}

.li .bio p {
  font-size: clamp(20px,2.1vw,26px);
  line-height: 1.55;
  letter-spacing: -.03em;
  margin-top: 13px;
  min-height: 6em;
  animation: liRise .45s ease;
}

.li .bio .underline {
  margin-top: 14px;
}

/* Badge finder */
.li .badges {
  text-align: center;
}

.li .badges strong {
  display: inline-flex;
  align-items: center;
  gap: 11px;
  border: 1.5px solid currentColor;
  border-radius: 70px;
  font-size: 21px;
  font-weight: 700;
  letter-spacing: -.035em;
  line-height: 1.35;
  padding: 12px 23px;
  animation: liBadge .4s ease both;
}

.li .badges input {
  display: block;
  margin: 24px auto 15px;
  border-radius: 12px;
  outline-offset: 2px;
  border: 1px solid #e1dee3;
  max-width: 310px;
  width: 100%;
  font-size: 16px;
  padding: 12px 14px;
  background: white;
}

.li .badges .options {
  margin: 16px auto;
  min-height: 84px;
  align-content: flex-start;
}

.li .badges small {
  margin-top: 9px;
}

@keyframes liBadge {
  from {
    opacity: 0;
    transform: scale(.94) rotate(-3deg);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

/* Social directory */
.li .networkList {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 10px;
}

.li .socials .networkList {
  display: grid;
  grid-template-columns: repeat(7,minmax(0,1fr));
  justify-items: center;
  gap: 9px;
}

.li .networkList :is(a,button) {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 46px;
  height: 46px;
  font-size: 23px;
  border-radius: 14px;
  border: 1px solid transparent;
}

.li .networkList [aria-pressed=true] {
  border-color: currentColor;
}

.li .networkTip {
  text-align: center;
  margin: 24px auto 0;
  max-width: 330px;
  min-height: 110px;
  animation: liRise .4s ease both;
}

.li .networkTip b {
  font-size: 17px;
  font-weight: 700;
}

.li .networkTip p {
  font-size: 15px;
  line-height: 1.6;
  color: var(--muted);
  margin-top: 7px;
}

.li .networkTip i {
  margin-right: 3px;
}

/* Creator campaign */
.li .creator .options {
  margin: 0 auto 28px;
}

.li .poster {
  padding: 24px 0 18px;
  text-align: left;
  position: relative;
  border-block: 1px solid var(--accent);
  animation: liPoster .5s ease both;
}

.li .poster::after {
  content: "";
  position: absolute;
  width: 32px;
  height: 4px;
  background: var(--accent);
  left: 0;
  top: -2px;
}

.li .poster small {
  color: var(--accent);
}

.li .poster h3 {
  font-size: clamp(37px,4.5vw,60px);
  letter-spacing: -.065em;
  line-height: 1.09;
  margin: 22px 0 29px;
  text-wrap: balance;
}

.li .poster p {
  display: flex;
  gap: 10px;
  align-items: center;
  color: var(--accent);
  font-size: 16px;
  font-weight: 600;
}

@keyframes liPoster {
  from {
    clip-path: inset(0 0 100% 0);
    transform: translateY(6px);
  }
  to {
    clip-path: inset(0);
    transform: none;
  }
}

/* Track and address */
.li :is(.music,.address,.share) {
  text-align: center;
}

.li .music>i {
  font-size: 69px;
  color: var(--ink);
  margin-bottom: 18px;
}

.li .music h3 {
  margin: 7px 0;
  font-size: 38px;
}

.li .music p {
  color: var(--muted);
  font-size: 18px;
}

.li .address span {
  font-size: clamp(26px,3.6vw,39px);
  letter-spacing: -.055em;
  color: #79737e;
  font-weight: 500;
}

.li .address b {
  display: block;
  font: 800 clamp(36px,5vw,62px)/1.18 var(--title);
  letter-spacing: -.07em;
  overflow-wrap: anywhere;
}

.li .share p {
  font-size: clamp(20px,2.1vw,26px);
  font-weight: 700;
  letter-spacing: -.04em;
  overflow-wrap: anywhere;
  margin: 10px 0 20px;
  user-select: all;
}

.li .share .networkList>* {
  border-color: var(--rule);
  width: 52px;
  height: 52px;
}

.li .share .networkList a:nth-child(2) {
  color: #277954;
}

.li .share .networkList a:nth-child(3) {
  color: #286b9d;
}

.li .share small[role=status] {
  margin-top: 14px;
  min-height: 23px;
}

/* Analytics */
.li .chart h3 {
  margin-top: 6px;
  font-variant-numeric: tabular-nums;
  font-size: 34px;
}

.li .bars {
  height: 165px;
  display: flex;
  align-items: flex-end;
  gap: 12px;
  border-bottom: 1px solid var(--rule);
  margin: 16px 0 44px;
}

.li .bars>div {
  flex: 1;
  min-width: 0;
  background: #dcc9ec;
  border-radius: 6px 6px 0 0;
  position: relative;
  transform-origin: bottom;
}

.li .bars>div:last-child {
  background: #936bb9;
}

.li .seen .bars>div {
  animation: liGrow .65s ease both;
  animation-delay: calc(var(--n) * 55ms);
}

.li .bars small,.li .bars span {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  font-size: 12px;
  font-weight: 600;
}

.li .bars small {
  top: calc(100% + 6px);
}

.li .bars span {
  bottom: calc(100% + 4px);
}

.li .chart .options {
  margin-bottom: 0;
}

@keyframes liGrow {
  from {
    transform: scaleY(.04);
  }
  to {
    transform: scaleY(1);
  }
}

/* Search and privacy */
.li .search {
  border-top: 1px solid var(--rule);
  border-bottom: 1px solid var(--rule);
  padding: 23px 0;
}

.li .search p {
  font-size: 16px;
  line-height: 1.65;
  color: var(--muted);
}

.li .search p:first-of-type {
  margin-top: 19px;
  font-size: 13px;
}

.li .search h3 {
  font-size: 27px;
  color: #76519f;
  margin: 6px 0 12px;
  letter-spacing: -.035em;
}

.li .privacy {
  list-style: none;
  padding: 0;
  width: 100%;
  max-width: 400px;
}

.li .privacy li {
  display: flex;
  gap: 13px;
  align-items: center;
  font-size: 16px;
  font-weight: 500;
  padding: 18px 0;
  border-bottom: 1px solid var(--rule);
}

.li .privacy li::before {
  content: "✓";
  font-size: 18px;
  color: var(--accent);
  font-weight: 700;
}

/* Checklist */
.li .tips {
  max-width: 780px;
}

.li .tips h2 {
  font-size: clamp(34px,4.5vw,56px);
}

.li .tips .options {
  margin-top: 28px;
}

.li .checklist {
  max-width: 570px;
  margin: 23px auto;
  text-align: left;
  border-top: 1px solid var(--rule);
}

.li .checklist label {
  display: flex;
  align-items: flex-start;
  gap: 15px;
  padding: 15px 0;
  border-bottom: 1px solid var(--rule);
  cursor: pointer;
}

.li .checklist input {
  margin: 5px 0 0;
  width: 19px;
  height: 19px;
  flex-shrink: 0;
  accent-color: var(--accent);
}

.li .checklist b {
  display: block;
  color: var(--ink);
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 3px;
}

.li .checklist span {
  color: var(--muted);
  font-size: 14px;
  line-height: 1.6;
}

.li .checklist input:checked+span b {
  text-decoration: line-through;
  color: var(--accent);
}

.li .tips .underline {
  margin-top: 8px;
}

/* Closing */
.li .last {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 120px 22px 88px;
}

.li .last h2 {
  font-size: clamp(50px,8vw,98px);
  line-height: 1.07;
  letter-spacing: -.075em;
}

.li footer {
  max-width: 1100px;
  margin: auto;
  padding: 0 28px 58px;
  color: var(--muted);
  font-size: 14px;
}

.li .footHead,.li .footEnd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  border-top: 1px solid var(--rule);
  padding: 22px 0;
}

.li .logo {
  font-size: 32px;
  letter-spacing: -.085em;
  color: var(--ink);
}

.li footer nav {
  display: grid;
  grid-template-columns: repeat(3,minmax(0,1fr));
  gap: 15px;
  padding: 22px 0;
  border-top: 1px solid var(--rule);
}

.li footer nav div {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
}

.li footer b {
  font-size: 15px;
  color: var(--ink);
}

.li .footEnd {
  font-size: 13px;
}

.li .motion {
  position: fixed;
  z-index: 10;
  bottom: max(15px,env(safe-area-inset-bottom));
  right: 15px;
  display: grid;
  place-items: center;
  border: 1px solid var(--rule);
  border-radius: 50%;
  background: #fffffff0;
  color: #625e68;
  font-size: 13px;
  width: 42px;
  height: 42px;
}

@media(hover:hover) {
  .li .solid:hover {
    background: #302b32;
  }
  .li .solid:hover i {
    transform: scale(1.14);
  }
  .li .networkList :is(button,a):hover {
    transform: translateY(-3px);
    background: #f8f7fa;
  }
  .li .options button:hover {
    border-color: #95829e;
  }
  .li footer a:hover,.li .see:hover {
    color: var(--accent);
  }
  .li .underline:hover {
    text-decoration-thickness: 2px;
  }
  .li .motion:hover {
    transform: scale(1.07);
  }
}

/* Tablet */
@media(max-width:960px) {
  .li .features {
    padding-inline: 28px;
  }
  .li .feature {
    gap: 40px;
    padding: 70px 0;
    min-height: 430px;
  }
  .li .socials .networkList {
    gap: 4px;
  }
  .li .socials .networkList button {
    width: 40px;
    height: 42px;
    font-size: 21px;
  }
  .li .options button {
    padding-inline: 12px;
  }
  .li .creator .options,.li .chart .options {
    gap: 6px;
  }
}

/* Mobile */
@media(max-width:760px) {
  .li .heroMain {
    margin-top: clamp(135px,23svh,210px);
  }
  .li h1 {
    font-size: clamp(66px,17.8vw,91px);
  }
  .li .heroMain>p {
    font-size: 17px;
    margin-top: 20px;
  }
  .li .claim {
    max-width: 410px;
    margin-top: 26px;
  }
  .li .entry {
    gap: 8px;
  }
  .li .entry label {
    padding: 0 12px;
    border-radius: 15px;
  }
  .li .entry label>span {
    font-size: 15px;
  }
  .li .solid {
    min-height: 51px;
    border-radius: 15px;
    font-size: 14px;
    padding: 0 14px;
    gap: 6px;
  }
  .li .solid i {
    font-size: 17px;
  }
  .li .hint {
    font-size: 12px;
  }
  .li .heroLower {
    padding-top: 55px;
    padding-bottom: max(28px,env(safe-area-inset-bottom));
  }
  .li .see {
    margin-top: clamp(42px,8svh,80px);
    font-size: 13px;
  }
  .li .initials b {
    width: 29px;
    height: 29px;
    font-size: 10px;
  }
  .li .count {
    font-size: 12px;
  }
  .li .count strong {
    font-size: 18px;
  }
  .li .count small {
    font-size: 11px;
  }
  .li h2 {
    font-size: clamp(34px,8.7vw,46px);
    line-height: 1.16;
  }
  .li .kicker {
    font-size: 14px;
    margin-bottom: 13px;
  }
  .li .meet {
    padding: 82px 20px 33px;
  }
  .li .explain {
    margin-top: 17px;
    font-size: 16px;
    line-height: 1.78;
  }
  .li .meet .explain {
    margin: 19px auto 26px;
  }
  .li .options {
    gap: 6px;
  }
  .li .options button {
    padding: 9px 11px;
    font-size: 12px;
  }
  .li .scene {
    margin-top: 15px;
  }
  .li .scene .piece text {
    font-size: 15px;
  }
  .li .scene .glyph {
    font-size: 29px;
  }
  .li .features {
    padding: 0 22px;
    max-width: 570px;
  }
  .li .feature {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 32px;
    padding: 64px 0;
    min-height: 0;
  }
  .li .feature:nth-child(even)>div:first-child {
    order: 0;
  }
  .li .demo {
    min-height: 205px;
  }
  .li .bio {
    padding-left: 18px;
  }
  .li .bio p {
    font-size: 20px;
    min-height: 0;
  }
  .li .socials .networkList {
    gap: 6px 3px;
  }
  .li .networkTip {
    margin-top: 18px;
    min-height: 92px;
  }
  .li .poster h3 {
    font-size: 40px;
  }
  .li .music>i {
    font-size: 59px;
  }
  .li .address b {
    font-size: 44px;
  }
  .li .chart h3 {
    font-size: 30px;
  }
  .li .bars {
    gap: 9px;
    height: 145px;
  }
  .li .privacy li {
    font-size: 15px;
  }
  .li .tips {
    padding: 70px 22px 40px;
  }
  .li .checklist label {
    gap: 12px;
  }
  .li .last {
    padding: 80px 22px 65px;
  }
  .li .last h2 {
    font-size: clamp(49px,12vw,67px);
  }
  .li footer {
    padding: 0 21px 55px;
    font-size: 13px;
  }
  .li footer b {
    font-size: 14px;
  }
  .li footer nav {
    gap: 9px;
    padding: 18px 0;
  }
  .li footer nav div {
    gap: 11px;
  }
  .li .footHead,.li .footEnd {
    padding: 18px 0;
  }
  .li .footEnd {
    font-size: 12px;
  }
  .li .motion {
    width: 37px;
    height: 37px;
    right: 12px;
  }
}

@media(max-width:370px) {
  .li .hero {
    padding-inline: 15px;
  }
  .li .heroMain>p {
    font-size: 15px;
  }
  .li .entry label {
    padding-inline: 9px;
  }
  .li .entry label>span {
    font-size: 14px;
  }
  .li .solid {
    padding-inline: 11px;
    font-size: 13px;
  }
  .li .options button {
    font-size: 12px;
    padding-inline: 9px;
  }
  .li .socials .networkList {
    grid-template-columns: repeat(5,minmax(0,1fr));
  }
  .li .feature {
    padding: 54px 0;
  }
  .li .scene .piece text {
    font-size: 14px;
  }
  .li footer {
    font-size: 12px;
  }
  .li .footEnd {
    font-size: 11px;
  }
}

@media(max-height:680px) {
  .li .heroMain {
    margin-top: 16svh;
  }
  .li .heroLower {
    padding-top: 36px;
    padding-bottom: 18px;
  }
  .li .see {
    margin-top: 24px;
  }
}

.li.paused *,.li.paused *::before,.li.paused *::after {
  animation: none!important;
  transition: none!important;
}

html:has(.li.paused) {
  scroll-behavior: auto;
}

@media(prefers-reduced-motion:reduce) {
  html {
    scroll-behavior: auto;
  }
  .li:not(.motionAllowed) *,.li:not(.motionAllowed) *::before {
    animation: none!important;
    transition: none!important;
  }
}

/* Bio practice area */
.li .bio label {
  display: block;
  font-size: 16px;
  font-weight: 700;
  margin-bottom: 12px;
}

.li .bio textarea {
  font: inherit;
  font-size: 16px;
  line-height: 1.55;
  display: block;
  width: 100%;
  resize: vertical;
  border: 1px solid var(--rule);
  border-radius: 13px;
  padding: 13px;
  color: var(--ink);
  background: #fff;
}

.li .bioTools {
  display: flex;
  align-items: baseline;
  gap: 16px;
  flex-wrap: wrap;
  margin: 12px 0;
}

.li .bioTools .underline {
  margin-top: 0;
}

.li .bioTools small {
  margin-right: auto;
}

.li .bio small[role=status] {
  letter-spacing: normal;
  text-transform: none;
  font-size: 13px;
  font-weight: 400;
  line-height: 1.5;
}

`;
