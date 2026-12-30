import Head from "next/head";
import { useEffect, useRef, useState } from "react";

const visionRoot = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304";
const modelsRoot = "https://storage.googleapis.com/mediapipe-models/";
async function readPersona(src, signal) {
  const image = new Image();
  image.referrerPolicy="no-referrer";
  image.crossOrigin = "anonymous";
  image.src = src;
  await image.decode();
  signal.throwIfAborted();
  const input = document.createElement("canvas");
  const ratio = Math.min(1,1280/Math.max(image.width,image.height));
  const w = input.width = Math.max(1,Math.round(image.width*ratio));
  const h = input.height = Math.max(1,Math.round(image.height*ratio));
  const ctx = input.getContext("2d",{willReadFrequently:true});
  ctx.drawImage(image,0,0,w,h);
  
  try {
  const moduleURL = visionRoot+"/vision_bundle.mjs";
  const {FilesetResolver,FaceLandmarker} =
    await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ moduleURL);
  const files = await FilesetResolver.forVisionTasks(visionRoot+"/wasm");
  signal.throwIfAborted();
  const detector = await FaceLandmarker.createFromOptions(files,{
    baseOptions:{modelAssetPath:modelsRoot+"face_landmarker/face_landmarker/float16/1/face_landmarker.task"},
    numFaces:3, minFaceDetectionConfidence:.4, runningMode:"IMAGE"
  });
  let faces;
  try {
    signal.throwIfAborted();
    faces = detector.detect(input).faceLandmarks;
    // Retry distant faces in overlapping crops.
    if (!faces.length) {
      const side = Math.round(Math.min(w,h)*.68);
      const crop = document.createElement("canvas");
      crop.width = crop.height = side;
      for(const [x,y] of [[.5,.5],[.5,0],[.5,1],[0,0],[1,0],[0,.5],[1,.5]]) {
        signal.throwIfAborted();
        const x0 = Math.round((w-side)*x), y0 = Math.round((h-side)*y);
        crop.getContext("2d").drawImage(input,x0,y0,side,side,0,0,side,side);
        faces = detector.detect(crop).faceLandmarks.map(f=>f.map(p=>({
          x:(x0+p.x*side)/w,y:(y0+p.y*side)/h
        })));
        if(faces.length) break;
      }
    }
  } finally { detector.close(); }
  if (!faces.length) return null;
  const size = f => Math.hypot((f[10].x-f[152].x)*w,(f[10].y-f[152].y)*h);
  const face = faces.sort((a,b)=>size(b)-size(a))[0];
  const span=size(face);
  if(span<30)return null;
  const x=(face[234].x+face[454].x)*w/2,y=(face[10].y+face[152].y)*h/2;
  return [Math.max(0,(x-span*.93)/w),Math.max(0,(y-span*1.13)/h),Math.min(1,(x+span*.93)/w),Math.min(1,(y+span*.81)/h)];
  }catch{return null}
}
function PersonaStatus({profile}){
  const [info,update]=useState(null);
  const [message,say]=useState("");
  const [drawing,mark]=useState(false);
  const [attempt,bump]=useState(0);
  const [manual,request]=useState("");
  const username=profile.username;
  useEffect(()=>{
    let stop=false,timer;
    const controller=new AbortController();
    async function run(){
      try{
        const r=await fetch("/api/persona?action=status&username="+encodeURIComponent(username),{cache:"no-store",signal:controller.signal});
        if(!r.ok)throw Error("Couldn’t check Persona. Refresh your dashboard.");
        const row=await r.json();
        if(stop)return;
        if(typeof row.count!=="number")throw Error("Sign in again to manage Persona.");
        update(row);
        if(row.pending){mark(true);timer=setTimeout(run,3500);return}
        const redraw=manual==="regenerate"&&row.count===1;
        if(!redraw&&(row.count||!manual)){mark(false);return}
        mark(true);
        const crop=await Promise.race([readPersona(profile.avatar,controller.signal).catch(()=>null),
          new Promise(resolve=>{timer=setTimeout(()=>resolve(null),6500)})]);
        clearTimeout(timer);
        if(stop)return;
        const next=await post("/api/persona",{username,action:redraw?"regenerate":"generate",
          revision:row.revision,consent:true,crop});
        if(!stop){update(next);mark(false);say("")}
      }catch(e){if(!stop){mark(false);say(e.message||"Try again later.")}}
    }
    run();
    return ()=>{stop=true;clearTimeout(timer);controller.abort()};
  },[username,profile.avatar,attempt]);
  const done=info?.count>=2;
  const status=drawing?"Drawing your anime portrait…":message||(!info?"Checking Persona…":info.live?
    (done?"Persona is live. Redraw used.":"Persona is live. One redraw left."):
    done?"Redraw used. No portrait for this photo.":info.count?"Photo changed. Use your redraw for this photo.":"No portrait yet.");
  return <div className="personaStatus">
    <span role="status">{status}</span>
    {!drawing&&!done&&<button type="button" onClick={()=>{
      if(info?.count&&!window.confirm("Use your only redraw? The new portrait will replace the current one automatically."))return;
      if(!info?.count&&info&&!window.confirm("Send your saved photo to Cloudflare AI and show the result on your profile?"))return;
      say("");mark(true);request(info?.count?"regenerate":info?"generate":"");bump(n=>n+1)
    }}>{info?.count?"Redraw once":info?"Create anime":"Refresh"}</button>}
  </div>
}

const KEY = "mws_v6";
const DRAFT = "fraame_draft";

const EMPTY = {
  mood: "Calm",
  favouriteArtist: "",
  artistId: "",
  artistImage: "",
  greeting: true,
  username: "",
  name: "",
  dob: "",

  bio: "",
  aboutme: "",
  avatar: "",
  upiId: "",

  socialProfiles: {},
  links: [],
  favSong: "",
  favArtist: "",
  favSongUrl: "",
  favSongTrackId: "",
  favSongImage: "",
  interests: {
    role: "",
    hobbies: [],
    sports: [],
    music: [],
    vibes: [],
    passions: [],
    skills: [],
  },
};

const TITLES = [
  ["Introduce yourself.", "Start with the details visitors will see."],
  ["What makes you, you?", "Tell your story."],
  ["Stay connected.", "Add the platforms where people can find you."],
  ["Share your favourites.", "Promote your work, shop, videos and services."],
  [
    "Your page, at a glance.",
    "Check your details. Tap any row to make a change.",
  ],
];

import { roles as ROLES, PLAT, roleInfo, categories } from "../lib/design";
import QR from "../components/QR";
const SOCIALS = Object.entries(PLAT).map(([k, v]) => [k, v[3]]);
const INTERESTS = {
  skills: "Your skills",
  hobbies: "Your hobbies",
  sports: "Sports you follow",
  iplTeam: "Your favourite IPL team",
  food: "Your favourite food",
  music: "Music you love",
  movies: "Your favourite films",
  books: "Your favourite books",
  games: "Games you play",
  places: "Places you love",
  vibes: "Your personality",
  passions: "What matters to you",
  goals: "Your next goal",
};
const TEMPLATES = [
  ["My portfolio", "fas fa-briefcase"],
  ["Shop now", "fas fa-bag-shopping"],
  ["Watch my YouTube", "fab fa-youtube"],
  ["Book a paid edit", "fas fa-film"],
  ["Book a concert", "fas fa-microphone"],
  ["Work with me", "fas fa-handshake"],
  ["My photography", "fas fa-camera"],
  ["Join my community", "fas fa-users"],
  ["My latest project", "fas fa-code"],
  ["Subscribe", "fab fa-youtube"],
  ["Get tickets", "fas fa-ticket"],
  ["Download my résumé", "fas fa-file-lines"],
  ["Listen to my podcast", "fas fa-podcast"],
  ["Read my blog", "fas fa-pen"],
  ["Book a call", "fas fa-calendar"],
  ["Order food", "fas fa-utensils"],
  ["Browse my course", "fas fa-graduation-cap"],
  ["Get directions", "fas fa-location-dot"],
  ["Watch live", "fas fa-video"],
  ["Support my work", "fas fa-heart"],
  ["Get the app", "fas fa-mobile-screen"],
  ["Custom link", "fas fa-link"],
];

const NEW_LINK = {
  title: "",
  url: "",
  icon: "fas fa-link",
};

/* =========================================
   UTILITIES
========================================= */

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

function write(key, value) {
  try {
    if (value === null) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(
        key,
        JSON.stringify(
          key === KEY ? { username: value.username } : { ...value, upiId: "" },
        ),
      );
    }

    return true;
  } catch {
    return false;
  }
}

function clean(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "")
    .slice(0, 24);
}

function normalise(data) {
  const result = {
    ...EMPTY,
    ...data,
    username: clean(data?.username),
    links: Array.isArray(data?.links)
      ? data.links.filter(Boolean).map((v, i) => ({
          ...v,
          id: v.id || "saved-" + i,
          icon: typeof v.icon === "string" ? v.icon : "fas fa-link",
        }))
      : [],
    socialProfiles: { ...data?.socialProfiles },
    interests: {
      ...EMPTY.interests,
      ...data?.interests,
      personaEnabled: data?.interests?.personaEnabled !== false,
    },
  };

  delete result.location;
  result.dob = result.dob || "";
  for (const key of Object.keys(INTERESTS)) {
    if (!Array.isArray(result.interests[key])) {
      result.interests[key] = [];
    }
  }

  return result;
}

async function post(url, body) {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok || data?.success === false) {
    throw new Error(
      data?.error ||
        data?.message ||
        "Request failed (" + response.status + ").",
    );
  }

  if (!data || typeof data !== "object") {
    throw new Error("The server returned an invalid response.");
  }

  return data;
}

function safeUrl(value) {
  const input = value.trim().replace(/^\/\//, "https://");

  if (!input) throw new Error("Enter a web address.");

  if (/^[a-z][a-z0-9+.-]*:/i.test(input) && !/^https?:\/\//i.test(input)) {
    throw new Error("Use an HTTP or HTTPS address.");
  }

  const url = new URL(/^https?:\/\//i.test(input) ? input : "https://" + input);

  if (
    !["http:", "https:"].includes(url.protocol) ||
    !url.hostname.includes(".") ||
    url.username ||
    url.password
  ) {
    throw new Error("Enter a valid web address.");
  }

  return url.href;
}

function compressImage(file, size = 480) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith("image/")) {
      reject(new Error("Choose an image file."));
      return;
    }

    if (file.size > 12 * 1024 * 1024) {
      reject(new Error("Choose an image smaller than 12 MB."));
      return;
    }

    const image = new Image();
    const objectUrl = URL.createObjectURL(file);

    image.onload = () => {
      try {
        const canvas = document.createElement("canvas");

        canvas.width = size;
        canvas.height = size;

        const ctx = canvas.getContext("2d");

        const side = Math.min(image.naturalWidth, image.naturalHeight);

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, size, size);

        ctx.drawImage(
          image,
          (image.naturalWidth - side) / 2,
          (image.naturalHeight - side) / 2,
          side,
          side,
          0,
          0,
          size,
          size,
        );

        resolve(canvas.toDataURL("image/jpeg", 0.82));
      } catch {
        reject(new Error("Could not process this image."));
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);

      reject(new Error("This image format is unsupported."));
    };

    image.src = objectUrl;
  });
}

/* =========================================
   SPOTIFY
========================================= */

function artwork(track) {
  const value =
    track?.image?.url ||
    track?.image ||
    track?.albumArt ||
    track?.thumbnail ||
    track?.cover ||
    track?.album?.images?.[0]?.url ||
    track?.images?.[0]?.url ||
    "";

  return typeof value === "string" && value.startsWith("https://") ? value : "";
}

function Cover({ src }) {
  const [broken, setBroken] = useState(false);

  useEffect(() => {
    setBroken(false);
  }, [src]);

  return (
    <span className="cover">
      {src && !broken ? (
        <img src={src} alt="" onError={() => setBroken(true)} />
      ) : (
        <i className="fab fa-spotify" />
      )}
    </span>
  );
}

function SpotifyPaste({ url, choose }) {
  const match = url.match(
    /^https:\/\/open\.spotify\.com\/(?:intl-[a-z]+\/)?track\/([A-Za-z0-9]{22})(?:[?#].*)?$/i,
  );
  const [name, title] = useState(""),
    [artist, by] = useState("");
  if (!match)
    return (
      <p className="hint">Paste the track link from Spotify’s Share menu.</p>
    );
  return (
    <div>
      <label>
        Song name
        <input
          maxLength={150}
          value={name}
          onChange={(e) => title(e.target.value)}
        />
      </label>
      <label>
        Recording artist
        <input
          maxLength={100}
          value={artist}
          onChange={(e) => by(e.target.value)}
        />
      </label>
      <button
        className="textBtn"
        disabled={!name.trim() || !artist.trim()}
        onClick={() =>
          choose({
            name: name.trim(),
            artist: artist.trim(),
            id: match[1],
            url: "https://open.spotify.com/track/" + match[1],
          })
        }
      >
        Add song
      </button>
    </div>
  );
}
function Spotify({ form, patch }) {
  const [replacing, replace] = useState(false);
  const [query, setQuery] = useState("");
  const [tracks, setTracks] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (
      query.trim().length < 2 ||
      query.trim().startsWith("https://open.spotify.com/")
    ) {
      setTracks([]);
      setMessage("");
      return;
    }

    const controller = new AbortController();

    let current = true;

    setMessage("Searching Spotify…");
    setTracks([]);

    const timer = setTimeout(async () => {
      try {
        const response = await fetch(
          "/api/spotify-search?q=" + encodeURIComponent(query.trim()),
          { signal: controller.signal },
        );

        if (!response.ok) throw new Error();

        const data = await response.json();

        const items = Array.isArray(data.tracks)
          ? data.tracks
          : data.tracks?.items || [];

        if (current) {
          setTracks(items.slice(0, 8));

          setMessage(items.length ? "" : "No songs found.");
        }
      } catch {
        if (current) {
          setMessage(
            "Search is unavailable. Paste a Spotify track link instead.",
          );
        }
      }
    }, 450);

    return () => {
      current = false;
      controller.abort();
      clearTimeout(timer);
    };
  }, [query]);

  function choose(track) {
    patch({
      favSong: track?.name || "",
      favArtist:
        track?.artist || track?.artists?.map((a) => a.name).join(", ") || "",
      favSongTrackId: track?.id || "",
      favSongUrl: track?.url || track?.external_urls?.spotify || "",
      favSongImage: artwork(track),
    });

    replace(false);
    setQuery("");
    setTracks([]);
    setMessage("");
  }

  return (
    <div className="subsection songPicker">
      <h3>
        <i className="fab fa-spotify" />
        Favourite song
      </h3>

      <p className="hint">Choose a track. Visitors can open it in Spotify.</p>

      {form.favSong && !replacing ? (
        <div className="song">
          <Cover src={form.favSongImage} />

          <div className="grow">
            <b>{form.favSong}</b>
            <small>{form.favArtist}</small>
          </div>

          <button
            type="button"
            className="textBtn"
            onClick={() => replace(true)}
          >
            Change
          </button>
        </div>
      ) : (
        <>
          {replacing && (
            <PickerActions
              cancel={() => {
                replace(false);
                setQuery("");
              }}
              remove={() => choose(null)}
            />
          )}
          <input
            type="search"
            autoComplete="off"
            placeholder="Search songs or paste a Spotify link"
            aria-label="Search Spotify"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />

          {message && (
            <p className="hint" role="status">
              {message}
            </p>
          )}

          {query.trim().startsWith("https://open.spotify.com/") && (
            <SpotifyPaste url={query.trim()} choose={choose} />
          )}
          <div className="tracks">
            {tracks.map((track, i) => (
              <button
                type="button"
                key={track.id || i}
                className="song"
                onClick={() => choose(track)}
              >
                <Cover src={artwork(track)} />

                <span className="grow">
                  <b>{track.name}</b>

                  <small>
                    {track.artist ||
                      track.artists?.map((a) => a.name).join(", ")}
                  </small>
                  <small>
                    {[track.album !== track.name && track.album, track.year]
                      .filter(Boolean)
                      .join(" · ")}
                  </small>
                </span>
                <i className="fas fa-plus" />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/* =========================================
   INTEREST PICKER
========================================= */

function Modal({ title, close, children, topAction }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = before;
    };
  }, []);
  return (
    <dialog
      className="accessBox"
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <div className="between">
        {topAction || <i className="fas fa-lock" />}
        <button aria-label="Close" onClick={close}>
          <i className="fas fa-xmark" />
        </button>
      </div>
      <h2>{title}</h2>
      {children}
    </dialog>
  );
}
function PickerActions({ cancel, remove }) {
  return (
    <div className="pickerActions">
      <button type="button" onClick={cancel}>
        Cancel
      </button>
      <button type="button" onClick={remove}>
        Remove selection
      </button>
    </div>
  );
}
function ArtistPicker({ form, patch }) {
  const [replacing, replace] = useState(false);
  const [query, set] = useState(""),
    [results, found] = useState([]),
    [status, say] = useState("");
  useEffect(() => {
    const q = query.trim();
    found([]);
    say("");
    if (q.length < 2) return;
    const controller = new AbortController();
    say("Searching Spotify…");
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(
          "/api/spotify-search?type=artist&q=" + encodeURIComponent(q),
          { signal: controller.signal },
        );
        if (!response.ok) throw Error();
        const { artists = [] } = await response.json();
        if (!controller.signal.aborted) {
          found(artists);
          say(
            artists.length ? "" : "No artists found. Try a different spelling.",
          );
        }
      } catch {
        if (!controller.signal.aborted)
          say("Artist search is unavailable. Please try again later.");
      }
    }, 360);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);
  function pick(item) {
    replace(false);
    patch({
      favouriteArtist: item?.name || "",
      artistId: item?.id || "",
      artistImage: item?.image || "",
    });
    set("");
    found([]);
  }
  return (
    <section className="subsection artists">
      <h3>Favourite artist</h3>
      {form.favouriteArtist && !replacing ? (
        <div className="song">
          <Cover src={form.artistImage} />
          <div className="grow">
            <b>{form.favouriteArtist}</b>
            <small>
              {form.artistId
                ? "Spotify artist"
                : "Select an artist to add a photo"}
            </small>
          </div>
          <button
            type="button"
            className="textBtn"
            onClick={() => replace(true)}
          >
            Change
          </button>
        </div>
      ) : (
        <>
          {replacing && (
            <PickerActions
              cancel={() => {
                replace(false);
                set("");
              }}
              remove={() => pick(null)}
            />
          )}
          <input
            type="search"
            aria-label="Search Spotify artists"
            value={query}
            placeholder="Search artists or bands"
            autoComplete="off"
            maxLength={100}
            onChange={(e) => set(e.target.value)}
          />
          <p role="status" className="hint">
            {status}
          </p>
          <div className="tracks">
            {results.map((item) => (
              <button
                type="button"
                className="song"
                key={item.id}
                onClick={() => pick(item)}
              >
                <Cover src={item.image} />
                <span className="grow">
                  <b>{item.name}</b>
                  <small>{item.genres?.join(" · ") || "Spotify artist"}</small>
                </span>
                <i className="fas fa-plus" />
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
function Birthday({ value, change, invalid }) {
  const fields = useRef([]);
  const [parts, setParts] = useState(() =>
    value ? value.split("-").reverse() : ["", "", ""],
  );
  const [bad, setBad] = useState(false);
  function put(next) {
    setParts(next);
    const [d, m, y] = next;
    const date = new Date(+y, +m - 1, +d);
    const ok =
      next.every(Boolean) &&
      y.length === 4 &&
      +y >= 1900 &&
      date <= new Date() &&
      date.getMonth() === +m - 1 &&
      date.getDate() === +d;
    const problem = !ok && next.some(Boolean);
    invalid(problem);
    setBad(problem);
    change(ok ? [y, m.padStart(2, "0"), d.padStart(2, "0")].join("-") : "");
  }
  return (
    <fieldset className="birth">
      <legend>
        <i className="fas fa-cake-candles" aria-hidden="true" /> Birthday{" "}
        <span>Optional</span>
      </legend>
      <div>
        {["Day", "Month", "Year"].map((k, i) => (
          <label key={k}>
            {k}
            <input
              inputMode="numeric"
              placeholder={["DD", "MM", "YYYY"][i]}
              maxLength={i === 2 ? 4 : 2}
              ref={(el) => {
                fields.current[i] = el;
              }}
              value={parts[i]}
              aria-invalid={bad && parts[2].length === 4}
              autoComplete={["bday-day", "bday-month", "bday-year"][i]}
              onFocus={(e) => e.target.select()}
              onKeyDown={(e) => {
                if (e.key === "Backspace" && !parts[i] && i > 0) {
                  e.preventDefault();
                  fields.current[i - 1].focus();
                }
              }}
              onChange={(e) => {
                const v = e.target.value.replace(/[^0-9]/g, "");
                put(parts.map((prev, j) => (i === j ? v : prev)));
                if (
                  i < 2 &&
                  v.length === 2 &&
                  +v >= 1 &&
                  +v <= (i === 0 ? 31 : 12)
                )
                  fields.current[i + 1].focus();
              }}
            />
          </label>
        ))}
      </div>
      {parts.some(Boolean) && (
        <button
          type="button"
          className="clearDate"
          onClick={() => put(["", "", ""])}
        >
          Clear date
        </button>
      )}
      {bad && parts[2].length === 4 && (
        <small role="alert">Check the date and year.</small>
      )}
    </fieldset>
  );
}
function Activity({ stats, saved }) {
  const apps = {
    ...Object.fromEntries(
      Object.keys(saved.socialProfiles || {})
        .filter((k) => saved.socialProfiles[k])
        .map((k) => [k, 0]),
    ),
    ...stats.apps,
  };
  const fmt = (n) => Number(n || 0).toLocaleString();
  return (
    <section className="activityPanel">
      <dl>
        {[
          ["Views", stats.views],
          ["Link taps", stats.linkClicks],
          ["Social taps", stats.socialClicks],
          ["Song taps", stats.spotifyPlays],
          ["Shares", stats.shares],
          ["Itin Score", stats.itinScore],
        ].map(([label, n]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{fmt(n)}</dd>
          </div>
        ))}
      </dl>
      {!!Object.keys(apps).length && (
        <div className="appTotals" aria-label="Clicks by social app">
          {Object.entries(apps)
            .sort((a, b) => b[1] - a[1])
            .map(([k, n]) => (
              <span key={k} title={PLAT[k]?.[3] || k}>
                <i
                  aria-hidden="true"
                  className={PLAT[k]?.[0] || "fas fa-link"}
                />
                <span>{PLAT[k]?.[3] || k}</span>
                <b>{fmt(n)}</b>
              </span>
            ))}
        </div>
      )}
      {!!stats.destinations?.length && (
        <details>
          <summary>Clicks by link</summary>
          {stats.destinations.map((l, i) => (
            <p key={i}>
              {l.title} <b>{fmt(l.count)}</b>
            </p>
          ))}
        </details>
      )}
    </section>
  );
}
export default function Create() {
  const [mode, modeTo] = useState("login");
  const [password, pw] = useState(""),
    [confirm, again] = useState("");
  const [more, expand] = useState(false);
  function resetLogin(next) {
    modeTo(next);
    pw("");
    again("");

    setAccessMessage("");
  }
  const [form, setForm] = useState(() => normalise(EMPTY));
  const [localOnly, setLocalOnly] = useState(false);
  const [saved, setSaved] = useState(null);

  const [job,setJob]=useState({});
  const task=useRef(0);
  const allowPhoto=useRef(false);
  async function preparePhoto(photo){
    const seq=++task.current;
    const badge=form.interests.role||"";
    setJob({photo,badge,waiting:true});
    try{
      const cancel=new AbortController();
      const crop=await Promise.race([readPersona(photo,cancel.signal).catch(()=>null),new Promise(r=>setTimeout(()=>r(null),3800))]);
      cancel.abort();
      if(task.current!==seq)return;
      const result=await post("/api/persona",{action:"prepare",consent:true,photo,crop,role:badge});
      if(task.current===seq)setJob({photo,badge,token:result.token,until:Date.now()+3300000});
    }catch(e){if(task.current===seq)setJob({photo,badge,error:e.message||"Couldn’t draw the portrait."})}
  }
  const [view, setView] = useState("loading");
  const [step, setStep] = useState(0);

  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");

  const [search, setSearch] = useState("");
  const [socialSearch, setSocialSearch] = useState("");

  const [limit, setLimit] = useState(8);
  const [platform, setPlatform] = useState("");
  const [restoreName, setRestoreName] = useState("");

  const [restoreOpen, setRestoreOpen] = useState(false);
  const [dateError, setDateError] = useState(false);
  const [linkError, setLinkError] = useState("");

  const [expoError, expoFail] = useState("");
  const [accessMessage, setAccessMessage] = useState("");
  const passwords = (
    <>
      <label>
        Password
        <input
          type="password"
          id="account-password"
          name="password"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          value={password}
          onChange={(e) => pw(e.target.value)}
          required
        />
      </label>
      {mode !== "login" && (
        <>
          <label>
            Confirm password
            <input
              type="password"
              id="confirm-password"
              name="confirmation"
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => again(e.target.value)}
              required
            />
          </label>
          <p className="hint">
            Save your password somewhere safe. You’ll need it to sign in again.
          </p>
        </>
      )}
    </>
  );
  async function access(action, username, password, confirm) {
    setBusy("access");
    setAccessMessage("");

    setError("");
    try {
      const result = await post("/api/access", {
        username,
        action,

        password,
        confirm,
      });
      setLocalOnly(false);
      resetLogin("login");
      const data = normalise(result.profile);
      setForm(data);
      setSaved(data);
      setStats(null);
      setView("home");
      setRestoreOpen(false);

      setLink(NEW_LINK);
      setStep(0);
      setConfirmDelete(false);
      setNote(
        write(KEY, data)
          ? "Signed in."
          : "Signed in. This browser could not save the shortcut.",
      );
      window.scrollTo(0, 0);
    } catch (e) {
      setAccessMessage(e.message);
    } finally {
      setBusy("");
    }
  }

  const [link, setLink] = useState(NEW_LINK);
  const [stats, setStats] = useState(null);

  const [qr, setQr] = useState(false);
  const [draftStatus, setDraftStatus] = useState("");

  const [confirmDelete, setConfirmDelete] = useState(false);

  const [refreshStats, setRefreshStats] = useState(0);

  const [checkedName, setCheckedName] = useState("");

  const [retryCheck, setRetryCheck] = useState(0);

  const photoInput = useRef(null);

  const editing = Boolean(saved);

  const role =
    ROLES.find(([id]) => id === form.interests.role)?.[1] ||
    form.interests.role ||
    "";

  const url = saved
    ? (process.env.NEXT_PUBLIC_BASE_URL || "https://fraa.me").replace(
        /\/$/,
        "",
      ) +
      "/" +
      saved.username
    : "";

  const enc = encodeURIComponent(url);

  function patch(values) {
    setForm((previous) => ({
      ...previous,
      ...values,
    }));
  }

  function patchInterest(values) {
    setForm((previous) => ({
      ...previous,
      interests: {
        ...previous.interests,
        ...values,
      },
    }));
  }

  function go(index) {
    if (busy) return;

    setError("");
    setStep(index);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  /* INITIAL LOAD */

  useEffect(() => {
    const profile = read(KEY);

    const query = new URLSearchParams(window.location.search);
    if (profile?.username && !query.has("login")) {
      let active = true;
      post("/api/access", { username: profile.username, action: "resume" })
        .then((result) => {
          if (!active) return;
          setLocalOnly(result.needsPassword);
          const data = normalise(result.profile);
          setForm(data);
          setSaved(data);
          setView("home");
        })
        .catch(() => {
          if (active) {
            setView("form");
            setRestoreName(profile.username);
            setRestoreOpen(true);
          }
        });
      return () => {
        active = false;
      };
    }
    if (query.has("login")) {
      setRestoreName(profile?.username || "");
      setRestoreOpen(true);
    }
    const username = clean(query.get("username"));

    const draft = read(DRAFT);

    setForm(
      normalise({
        ...draft,
        ...(username ? { username } : {}),
      }),
    );

    setView("form");
  }, []);

  /* DRAFT AUTOSAVE */

  useEffect(() => {
    if (view !== "form" || editing || restoreOpen) return;

    let pending = true;
    function save() {
      if (!pending) return;
      const success = write(DRAFT, form);
      pending = !success;
      setDraftStatus(
        success
          ? ""
          : "Draft couldn't be saved. Check browser storage before leaving.",
      );
      if (success) {
        try {
          const url = new URL(window.location.href);
          if (url.searchParams.has("username")) {
            url.searchParams.delete("username");
            window.history.replaceState(window.history.state, "", url);
          }
        } catch {}
      }
    }
    function hide() {
      if (document.visibilityState === "hidden") save();
    }
    const timer = setTimeout(save, 200);
    window.addEventListener("pagehide", save);
    document.addEventListener("visibilitychange", hide);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pagehide", save);
      document.removeEventListener("visibilitychange", hide);
    };
  }, [form, view, editing, restoreOpen]);

  /* USERNAME CHECK */

  useEffect(() => {
    const username = form.username;

    if (editing || view !== "form") return;

    if (username.length < 3) {
      setStatus("short");
      setCheckedName("");
      return;
    }

    let active = true;

    const controller = new AbortController();

    setStatus("checking");
    setCheckedName("");

    const timer = setTimeout(async () => {
      const timeout = setTimeout(() => controller.abort(), 8000);

      try {
        const response = await fetch(
          "/api/check-username?username=" + encodeURIComponent(username),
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

        if (active) {
          setStatus(data.available ? "available" : "taken");
          setCheckedName(username);
        }
      } catch {
        if (active) setStatus("error");
      } finally {
        clearTimeout(timeout);
      }
    }, 400);

    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [form.username, editing, view, retryCheck]);

  useEffect(() => {
    if (view !== "home") return;
    const reload = () => {
      if (!document.hidden) setRefreshStats((v) => v + 1);
    };
    window.addEventListener("focus", reload);
    const timer = setInterval(reload, 60000);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", reload);
    };
  }, [view]);
  /* ANALYTICS */

  useEffect(() => {
    if (view !== "home" || !saved) return;

    const controller = new AbortController();

    fetch("/api/analytics?username=" + encodeURIComponent(saved.username), {
      cache: "no-store",
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error();

        return response.json();
      })
      .then((data) => {
        setStats(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setStats({ unavailable: true });
        }
      });

    return () => controller.abort();
  }, [view, saved, refreshStats]);

  /* PHOTO UPLOAD */

  async function upload(file, isLink = false) {
    if (!file || busy) return;

    setBusy("image");
    setError("");

    try {
      const data = await compressImage(file, isLink ? 100 : 820);

      if (isLink) {
        setLink((previous) => ({
          ...previous,
          icon: data,
        }));
      } else {
        patch({ avatar: data });
        allowPhoto.current=true;
        if(form.interests.personaEnabled&&(!editing||!saved?.avatar))preparePhoto(data);
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy("");
    }
  }

  /* AI BIO */

  async function generateBio() {
    if (
      (!form.bio.trim() &&
        !role &&
        !categories.some((k) => form.interests[k]?.length)) ||
      busy
    )
      return;

    expoFail("");
    setBusy("bio");
    setError("");

    try {
      const data = await post("/api/bio", {
        role,
        about: form.bio,
        interests: Object.fromEntries(
          categories.map((k) => [
            k,
            (form.interests[k] || [])
              .join(",")
              .split(",")
              .map((a) => a.trim())
              .filter(Boolean),
          ]),
        ),
      });

      if (!data.bio || typeof data.bio !== "string") {
        throw new Error("No biography received.");
      }

      patch({
        aboutme: data.bio.slice(0, 500),
      });
    } catch (e) {
      expoFail(
        "Expo is unavailable right now. Write your own About me or try again later.",
      );
    } finally {
      setBusy("");
    }
  }

  /* CUSTOM LINKS */

  function saveLink() {
    setLinkError("");

    if (
      (link.start || link.end) &&
      (!link.start || !link.end || link.start === link.end)
    ) {
      setLinkError("Choose two different times or clear both.");
      return;
    }
    if (!link.url.trim()) {
      setLinkError("Paste a website address first.");
      return;
    }

    try {
      const item = {
        ...link,
        title:
          link.title.trim() ||
          new URL(safeUrl(link.url)).hostname
            .replace(/^www\./, "")
            .slice(0, 60),
        url: safeUrl(link.url),
        id: link.id || Date.now(),
      };

      if (form.links.some((x) => x.id !== link.id && x.url === item.url)) {
        setLinkError("That link is already on your page.");
        return false;
      }
      const updated = link.id
        ? form.links.map((l) => (l.id === link.id ? item : l))
        : [...form.links, item];

      patch({ links: updated });

      setLink(NEW_LINK);
      setError("");
      return true;
    } catch {
      setLinkError(
        "Check the address. Try example.com or https://example.com/page.",
      );
    }
  }

  function moveLink(index, direction) {
    const links = [...form.links];

    const next = index + direction;

    if (next < 0 || next >= links.length) return;

    [links[index], links[next]] = [links[next], links[index]];

    patch({ links });
  }

  const validUsername =
    editing || (status === "available" && checkedName === form.username);

  const ready =
    validUsername && form.username.length >= 3 && form.name.trim().length > 0;

  const needsArt=!!(form.interests.personaEnabled&&form.avatar?.startsWith("data:")&&(!editing||!saved?.avatar));
  const artReady=!needsArt||(job.photo===form.avatar&&job.badge===(form.interests.role||"")&&!!job.token&&job.until>Date.now());
  function toggleArt(){
    const on=!form.interests.personaEnabled;
    patchInterest({personaEnabled:on});
    if(!on){task.current++;if(job.waiting)setJob({});return}
    if(allowPhoto.current&&form.avatar?.startsWith("data:")&&(!editing||!saved?.avatar)&&!(job.token&&job.photo===form.avatar&&job.badge===(form.interests.role||"")&&job.until>Date.now()))preparePhoto(form.avatar);
  }
  const artStatus=needsArt?<div className="artStatus" role="status">{artReady?"✓ Anime ready":job.waiting?"Drawing your anime… You can continue filling in your profile.":<>{job.error||(job.token?"Your badge or photo changed, or the artwork expired.":"Generate before saving or switch Persona off.")} <button type="button" onClick={()=>preparePhoto(form.avatar)}>Generate anime</button></>}</div>:null;
  /* PUBLISH */

  async function publish(password, confirm, skipPassword = false) {
    if (busy || !ready || !artReady) return;

    if (
      !editing &&
      !skipPassword &&
      (!password.trim() || password !== confirm)
    ) {
      setAccessMessage("Enter the same password in both fields.");
      return;
    }
    setAccessMessage("");
    setBusy("publish");
    setError("");

    try {
      const data = {
        ...form,
        greeting: true,
        name: form.name.trim(),
        aboutme: form.aboutme.trim(),
        bio: "",
        interests: { role: form.interests.role, personaEnabled: form.interests.personaEnabled !== false },
      };

      delete data.location;
      delete data.savedAt;
      delete data.publishedUrl;

      const result = await post("/api/create", {
        ...data,
        personaToken:needsArt?job.token:undefined,
        _isEditing: editing,
        ...(!editing ? { password, confirm, skipPassword } : {}),
      });

      const profile = normalise({
        ...data,
        ...result.profile,
        savedAt: new Date().toISOString(),
        publishedUrl:
          result.url || window.location.origin + "/" + data.username,
      });

      pw("");
      again("");
      if (!editing) setLocalOnly(skipPassword);
      const stored = write(KEY, profile);
      try {
        sessionStorage.removeItem("fraame_claim");
      } catch {}

      if (stored) {
        write(DRAFT, null);
      }

      setRestoreOpen(false);
      resetLogin("login");

      setSaved(profile);
      setForm(profile);

      setNote(
        !stored
          ? "Published, but this browser couldn't save your editing details."
          : editing
            ? "Your changes are live."
            : "Your Fraame is live!",
      );

      setStats(null);
      setView("home");

      window.scrollTo(0, 0);
    } catch (e) {
      if (editing) setError(e.message || "Publishing failed.");
      else setAccessMessage(e.message || "Publishing failed.");
    } finally {
      setBusy("");
    }
  }

  /* SHARING */

  function trackShare() {
    fetch("/api/track", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        username: saved.username,
        event: "share",
      }),
    }).catch(() => {});
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);

      setNote("Link copied!");

      trackShare();
    } catch {
      setNote("Copy this link manually: " + url);
    }
  }

  async function share() {
    if (!navigator.share) {
      await copy();
      return;
    }

    try {
      await navigator.share({
        title: saved.name,
        url,
      });

      trackShare();
    } catch (e) {
      if (e.name !== "AbortError") await copy();
    }
  }

  /* DELETE */

  async function remove() {
    if (!confirmDelete || busy) return;

    setBusy("delete");
    setError("");

    try {
      const response = await fetch("/api/delete", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: saved.username,
        }),
      });

      if (!response.ok) throw new Error();

      const data = await response.json().catch(() => ({}));

      if (data.success === false) throw new Error();

      write(KEY, null);
      write(DRAFT, null);


      setSaved(null);
      setStats(null);
      setForm(normalise(EMPTY));
      setConfirmDelete(false);
      setStep(0);
      setNote("");
      setView("form");
    } catch {
      setError("Couldn’t delete. Log in again and retry.");
    } finally {
      setBusy("");
    }
  }

  const filteredRoles = ROLES.filter(([, label]) =>
    label.toLowerCase().includes(search.toLowerCase()),
  );

  const shownRoles = filteredRoles.slice(0, limit);

  const platforms = SOCIALS.filter(([, label]) =>
    label.toLowerCase().includes(socialSearch.toLowerCase()),
  );

  return (
    <>
      <Head>
        <title>
          {view === "home" ? "My Fraame" : "Create your Fraame"}
        </title>

        <meta
          name="viewport"
          content="width=device-width,initial-scale=1,viewport-fit=cover"
        />

        <meta name="robots" content="noindex,nofollow" />

        <style dangerouslySetInnerHTML={{ __html: CSS }} />
      </Head>

      <main className="editor">
        <div className="editorBg" />

        <div className="wrap">
          <header>
            <a href="/" className="logo">
              Fraame
            </a>

            {view === "form" && !editing && (
              <button
                className="restoreTrigger"
                onClick={() => {
                  resetLogin("login");
                  setRestoreOpen(true);
                }}
              >
                Log in
              </button>
            )}
            {view === "home" && (
              <button
                className="restoreTrigger"
                disabled={!!busy}
                onClick={async () => {
                  try {
                    if (
                      localOnly &&
                      !window.confirm(
                        "Logging out without a password permanently removes your editing access. Log out anyway?",
                      )
                    )
                      return;
                    await post("/api/access", { action: "clear" });
                    write(KEY, null);
                    window.location.replace("/");
                  } catch {
                    setError("Could not log out. Try again.");
                  }
                }}
              >
                Log out
              </button>
            )}
          </header>
          {draftStatus && view === "form" && (
            <small role="status">{draftStatus}</small>
          )}
          {restoreOpen && (
            <Modal
              topAction={
                mode === "publish" ? (
                  <button
                    className="skipTop"
                    type="button"
                    disabled={!!busy}
                    onClick={() => publish("", "", true)}
                  >
                    Skip and publish
                  </button>
                ) : null
              }
              title={mode === "login" ? "Welcome back" : "Set your password"}
              close={() => {
                if (!busy) {
                  setRestoreOpen(false);
                  resetLogin("login");
                }
              }}
            >
              <form
                method="post"
                autoComplete="on"
                id={mode === "login" ? "sign-in" : "sign-up"}
                action={mode === "publish" ? "/api/create" : "/api/access"}
                onSubmit={(e) => {
                  e.preventDefault();
                  if (busy) return;
                  const fields = new FormData(e.currentTarget);
                  const uname = clean(fields.get("username") || "");
                  const pass = fields.get("password") || "",
                    repeat = fields.get("confirmation") || "";
                  if (mode === "publish") {
                    if (uname !== form.username) {
                      setAccessMessage(
                        "Use your chosen username, or close this window to edit your profile.",
                      );
                      return;
                    }
                    publish(pass, repeat);
                  } else access(mode, uname, pass, repeat);
                }}
              >
                <p>
                  {mode === "publish"
                    ? "A password lets you edit from any device. If you skip, only this browser can manage your page. Logging out, clearing cookies or letting them expire will remove access."
                    : mode === "setup"
                      ? "Use the browser where you created this profile."
                      : "Sign in to manage your page and see activity."}
                </p>
                <label>
                  Username
                  <input
                    id="account-username"
                    type="text"
                    name="username"
                    spellCheck={false}
                    autoCorrect="off"
                    autoComplete="username"
                    required
                    maxLength={24}
                    autoCapitalize="none"
                    value={restoreName}
                    onChange={(e) => setRestoreName(clean(e.target.value))}
                  />
                </label>
                {passwords}
                {accessMessage && (
                  <p role="alert" className="error">
                    {accessMessage}
                  </p>
                )}
                <button type="submit" className="primary" disabled={!!busy}>
                  {busy
                    ? "Please wait…"
                    : mode === "login"
                      ? "Log in"
                      : mode === "publish"
                        ? "Publish & open dashboard"
                        : "Save password"}
                </button>
                {mode !== "publish" && (
                  <button
                    className="textBtn"
                    type="button"
                    onClick={() =>
                      resetLogin(mode === "setup" ? "login" : "setup")
                    }
                  >
                    {mode === "setup"
                      ? "Back to login"
                      : "Set a password on this device"}
                  </button>
                )}
              </form>
            </Modal>
          )}
          {view === "loading" && (
            <div className="loading">Preparing your editor…</div>
          )}

          {/* OWNER DASHBOARD */}

          {view === "home" && saved && (
            <section className="dashboard">
              <div className="dashboardHead">
                {saved.avatar && (
                  <img src={saved.avatar} className="ownerPhoto" alt="" />
                )}

                <p className="eyebrow">YOUR DASHBOARD</p>

                <h1>{saved.name}</h1>

                <a className="profileUrl" href={url}>
                  {url.replace("https://", "")}
                </a>
              </div>

              {note && (
                <p className="notice" role="status">
                  {note}
                </p>
              )}

              {localOnly && (
                <div className="localInfo">
                  Only this browser can edit your profile.{" "}
                  <button
                    onClick={() => {
                      setRestoreName(saved.username);
                      resetLogin("setup");
                      setRestoreOpen(true);
                    }}
                  >
                    Add password
                  </button>
                </div>
              )}
              <div className="dashSupport">
                <i className="far fa-heart" />
                <span>
                  {saved.upiId ? "Sponsorships on" : "Accept support via UPI"}
                </span>
                <button
                  onClick={() => {
                    setForm(normalise(saved));
                    setView("form");
                    go(0);
                    setTimeout(() => {
                      const el = document.querySelector(".tipSettings");
                      if (el) {
                        el.open = true;
                        el.scrollIntoView({ block: "center" });
                      }
                    }, 200);
                  }}
                >
                  {saved.upiId ? "Manage" : "Set up"}
                </button>
              </div>
              <div className="dashSupport">
                <i className="fas fa-face-smile" aria-hidden="true"/>
                <span>Persona {saved.interests?.personaEnabled===false?"off":"on"}</span>
                <button type="button" aria-label="Manage Persona" onClick={()=>{
                  setForm(normalise(saved));setView("form");go(4);
                  setTimeout(()=>{const el=document.getElementById("persona-pref");el?.scrollIntoView({block:"center",behavior:"instant"});el?.querySelector("button")?.focus({preventScroll:true})},250)
                }}>Manage</button>
              </div>
              {saved.interests?.personaEnabled!==false&&saved.avatar&&
                <PersonaStatus key={saved.username} profile={saved}/>}
              <div className="dashboardActions">
                <a
                  className="primary openProfile"
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open <i className="fas fa-arrow-up-right-from-square" />
                </a>
                <button className="secondary" onClick={share}>
                  <i className="fas fa-share-nodes" />
                  Share
                </button>

                <button className="secondary" onClick={copy}>
                  <i className="far fa-copy" />
                  Copy
                </button>

                <button className="secondary" onClick={() => setQr(!qr)}>
                  <i className="fas fa-qrcode" />
                  QR code
                </button>

                <button
                  className="secondary"
                  onClick={() => {
                    setForm(normalise(saved));
                    setStep(0);
                    setView("form");
                    setError("");
                    setNote("");
                  }}
                >
                  <i className="fas fa-pen" />
                  Edit
                </button>
              </div>

              {qr && <QR url={url} mood={saved.mood} />}
              <div className="subsection">
                <div className="between">
                  <h2>All-time activity</h2>

                  <button
                    className="textBtn"
                    onClick={() => {
                      setStats(null);
                      setRefreshStats((n) => n + 1);
                    }}
                  >
                    Refresh
                  </button>
                </div>

                {!stats ? (
                  <p className="hint">Loading analytics…</p>
                ) : stats.unavailable ? (
                  <p className="hint">Analytics are temporarily unavailable.</p>
                ) : (
                  <Activity stats={stats} saved={saved} />
                )}
              </div>
              <div className="subsection">
                <h3>Manage profile</h3>
                {!confirmDelete ? (
                  <button
                    className="danger"
                    onClick={() => setConfirmDelete(true)}
                  >
                    Delete my page
                  </button>
                ) : (
                  <div className="deleteBox">
                    <h3>Delete your page?</h3>
                    <p>
                      Your profile, links and analytics will be permanently
                      removed. This cannot be undone.
                    </p>

                    <div className="inline">
                      <button
                        className="secondary"
                        onClick={() => setConfirmDelete(false)}
                      >
                        Cancel
                      </button>

                      <button
                        className="danger"
                        disabled={Boolean(busy)}
                        onClick={remove}
                      >
                        Delete permanently
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* PROFILE EDITOR */}

          {view === "form" && (
            <>
              <section key={step} className="stepBody">
                <h1>{TITLES[step][0]}</h1>

                <p className="description">{TITLES[step][1]}</p>

                {/* STEP 1 */}

                {step === 0 && (
                  <>
                    <details className="badgeBefore">
                      <summary>Badge · {role||"Choose before uploading"}</summary>
                    <div className="subsection first">
                      

                      {role && (
                        <div className="chosenBadge">
                          <i
                            className={
                              "fas fa-" + roleInfo(form.interests.role)[2]
                            }
                          />
                          {role}
                        </div>
                      )}

                      <input
                        placeholder={"Search " + ROLES.length + " badges"}
                        aria-label="Search badges"
                        value={search}
                        onChange={(e) => {
                          setSearch(e.target.value);
                          setLimit(8);
                        }}
                      />

                      <div className="chips">
                        {shownRoles.map(([id, name, icon]) => (
                          <button
                            key={id}
                            className={
                              "chip " +
                              (form.interests.role === id ? "selected" : "")
                            }
                            onClick={e=>{
                              patchInterest({role:form.interests.role===id?"":id});
                              e.currentTarget.closest("details").open=false;
                              setSearch("");
                            }
                            }
                          >
                            <i className={"fas fa-" + icon} /> {name}
                          </button>
                        ))}
                      </div>

                      {!filteredRoles.length && <p>Try another badge name.</p>}
                      {shownRoles.length < filteredRoles.length && (
                        <button
                          className="textBtn"
                          onClick={() => setLimit((n) => n + 12)}
                        >
                          Show more · {filteredRoles.length - shownRoles.length}{" "}
                          left
                        </button>
                      )}
                    </div>

                    </details>
                    <button type="button" role="switch" className="earlyArt" aria-checked={form.interests.personaEnabled} disabled={!!busy} onClick={toggleArt}>Anime Persona <b>{form.interests.personaEnabled?"On":"Off"}</b></button>
                    <p className="hint">{editing&&saved?.avatar?"Changing your photo hides the old anime. Use your one dashboard redraw for the replacement.":"Choose your badge first. When on, the photo, optional face crop and badge theme go to Cloudflare AI on upload. Only use photos you have permission to share."}</p>
                    <div className="portraitEdit photoFrame"
                      onDragOver={e=>e.preventDefault()}
                      onDrop={e=>{e.preventDefault();const file=e.dataTransfer.files[0];if(file&&!busy){if(!["image/jpeg","image/png","image/webp"].includes(file.type))return setError("Choose a JPG, PNG or WebP image.");upload(file)}}}>
                      <button
                        type="button"
                        className="pictureWell"
                        disabled={!!busy}
                        onClick={() => photoInput.current?.click()}
                        aria-label={form.avatar ? "Replace profile photo" : "Choose profile photo"} aria-busy={busy === "image"}
                      >
                        {form.avatar ? (
                          <img src={form.avatar} alt="" />
                        ) : (
                          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" aria-hidden="true">
                            <path d="M3 9a3 3 0 0 1 3-3h1l1.5-2h7L17 6h1a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3Z"/>
                            <circle cx="12" cy="13" r="4"/><path d="M17.8 9h.1"/>
                          </svg>
                        )}
                      </button>
                      <input
                        ref={photoInput}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        hidden
                        onChange={(e) => {
                          upload(e.target.files?.[0]);
                          e.target.value = "";
                        }}
                      />
                      <div>
                        <h3>Profile photo</h3>
                        <p>JPG, PNG or WebP<span className="dropText"> · Drop a photo here</span></p>
                        <div className="picActions">
                          <button
                            type="button"
                            onClick={() => photoInput.current?.click()}
                            disabled={!!busy}
                          >
                            {busy === "image"
                              ? "Preparing…"
                              : form.avatar
                                ? "Replace"
                                : "Choose photo"}
                          </button>
                          {form.avatar && (
                            <button
                              type="button"
                              disabled={!!busy}
                              onClick={() => patch({ avatar: "" })}
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                    {artStatus}
                    <label>
                      Full name
                      <input
                        value={form.name}
                        maxLength={70}
                        placeholder="Your name"
                        autoComplete="name"
                        onChange={(e) => patch({ name: e.target.value })}
                      />
                    </label>

                    <label>
                      Username
                      <div className="usernameInput">
                        <span>fraa.me/</span>

                        <input
                          value={form.username}
                          readOnly={editing}
                          maxLength={24}
                          autoComplete="off"
                          autoCapitalize="none"
                          spellCheck={false}
                          placeholder="yourname"
                          onChange={(e) =>
                            patch({
                              username: clean(e.target.value),
                            })
                          }
                        />
                      </div>
                    </label>

                    {!editing && (
                      <p
                        className={
                          "hint " + (status === "taken" ? "bad" : "purple")
                        }
                        role="status"
                      >
                        {status === "available" &&
                          checkedName === form.username &&
                          "Username available!"}

                        {status === "taken" && "This username is taken."}

                        {status === "checking" && "Checking availability…"}

                        {status === "short" && "Use at least 3 characters."}

                        {status === "error" && (
                          <>
                            Couldn't check username.
                            <button
                              className="textBtn"
                              onClick={() => setRetryCheck((n) => n + 1)}
                            >
                              Retry
                            </button>
                          </>
                        )}
                      </p>
                    )}

                    <Birthday
                      value={form.dob}
                      change={(dob) => patch({ dob })}
                      invalid={setDateError}
                    />
                    <div className="supportIntro">
                      <b>Let your audience chip in.</b>
                      <span>Just one UPI ID. No platform fee.</span>
                    </div>
                    <details className="tipSettings" open={!!form.upiId}>
                      <summary>
                        <i className="fas fa-heart" /> Accept sponsorships{" "}
                        <small>{form.upiId ? "On" : "Optional"}</small>
                      </summary>
                      <p>
                        Visitors choose ₹10–₹1,000 and pay you directly through
                        their UPI app. Fraame doesn’t handle the money or take
                        a cut.
                      </p>
                      <label>
                        UPI ID
                        <input
                          autoComplete="off"
                          autoCapitalize="none"
                          spellCheck={false}
                          value={form.upiId}
                          placeholder="Your UPI ID"
                          onChange={(e) =>
                            patch({ upiId: e.target.value.trim() })
                          }
                        />
                      </label>
                      <p>
                        Your ID stays off your profile. Anyone opening the
                        payment link can see it, and their app may show your
                        registered name. Check the ID carefully.
                      </p>
                      {form.upiId && (
                        <button
                          className="textBtn"
                          onClick={() => patch({ upiId: "" })}
                        >
                          Remove sponsorships
                        </button>
                      )}
                    </details>
                    <Spotify form={form} patch={patch} />
                    <ArtistPicker form={form} patch={patch} />
                  </>
                )}
                {/* STEP 2 */}

                {step === 1 && (
                  <>
                    <div className="subsection">
                      <h3>About me</h3>
                      <p className="hint">
                        Expo AI can turn a few details into a personal
                        introduction. Fill in any fields you like. Only your
                        finished bio appears on your page.
                      </p>
                      <div className="noteFields">
                        {Object.entries(INTERESTS).map(([k, example]) => (
                          <label key={k}>
                            <i
                              aria-hidden="true"
                              className={
                                "noteIcon fas fa-" +
                                ({
                                  skills: "code",
                                  hobbies: "palette",
                                  sports: "football",
                                  iplTeam: "trophy",
                                  food: "utensils",
                                  music: "headphones",
                                  movies: "film",
                                  books: "book-open",
                                  games: "gamepad",
                                  places: "map-pin",
                                  vibes: "sun",
                                  passions: "heart",
                                  goals: "bullseye",
                                }[k] || "pen")
                              }
                            />
                            {k === "iplTeam"
                              ? "IPL team"
                              : k[0].toUpperCase() + k.slice(1)}
                            <input
                              placeholder={example}
                              maxLength={100}
                              value={(form.interests[k] || []).join(", ")}
                              onChange={(e) =>
                                patchInterest({
                                  [k]: e.target.value ? [e.target.value] : [],
                                })
                              }
                            />
                          </label>
                        ))}
                      </div>
                      <label>
                        A short note (optional)
                        <input
                          value={form.bio}
                          maxLength={160}
                          placeholder="What would you like people to know?"
                          onChange={(e) => patch({ bio: e.target.value })}
                        />
                      </label>

                      <button
                        className="aiButton"
                        disabled={
                          Boolean(busy) ||
                          (!form.bio.trim() &&
                            !role &&
                            !categories.some((k) => form.interests[k]?.length))
                        }
                        onClick={generateBio}
                      >
                        <i className="fas fa-wand-magic-sparkles" />

                        {busy === "bio"
                          ? "Expo is writing…"
                          : "Write About me with Expo"}
                      </button>

                      {expoError && (
                        <p role="alert" className="error">
                          {expoError}
                        </p>
                      )}
                      <label>
                        Your About me
                        <textarea
                          rows={7}
                          readOnly={busy === "bio"}
                          maxLength={500}
                          value={form.aboutme}
                          placeholder="Write your introduction here"
                          onChange={(e) => {
                            expoFail("");
                            patch({ aboutme: e.target.value });
                          }}
                        />
                      </label>

                      <p className="characterCount">
                        {form.aboutme.length}/500
                      </p>

                      <p className="hint">
                        Leave this blank to publish without a bio.
                      </p>
                    </div>
                  </>
                )}

                {/* STEP 3 */}

                {step === 2 && (
                  <>
                    <input
                      value={socialSearch}
                      placeholder="Search platforms"
                      aria-label="Search social platforms"
                      onChange={(e) => setSocialSearch(e.target.value)}
                    />

                    <p className="hint">
                      {
                        Object.values(form.socialProfiles).filter(Boolean)
                          .length
                      }{" "}
                      platforms connected
                    </p>

                    <div className="platforms">
                      {platforms.map(([key, title]) => (
                        <button
                          key={key}
                          aria-pressed={platform === key}
                          onClick={() =>
                            setPlatform(platform === key ? "" : key)
                          }
                        >
                          <i
                            className={PLAT[key][0]}
                            style={{ color: PLAT[key][1] }}
                          />
                          {title}
                          {form.socialProfiles[key] && (
                            <i
                              aria-label="Added"
                              className="fas fa-circle-check"
                            />
                          )}
                        </button>
                      ))}
                    </div>
                    {platform && (
                      <div
                        className="socialEntry"
                        key={platform}
                        ref={(node) => {
                          if (
                            node &&
                            node.getBoundingClientRect().top > innerHeight
                          )
                            node.scrollIntoView({ block: "center" });
                        }}
                      >
                        <label>
                          {PLAT[platform][3]}
                          <input
                            autoFocus
                            autoCapitalize="none"
                            maxLength={180}
                            value={form.socialProfiles[platform] || ""}
                            onChange={(e) =>
                              patch({
                                socialProfiles: {
                                  ...form.socialProfiles,
                                  [platform]: e.target.value,
                                },
                              })
                            }
                            placeholder={
                              platform === "email"
                                ? "you@example.com"
                                : platform === "whatsapp"
                                  ? "Phone with country code"
                                  : platform === "mastodon"
                                    ? "https://server/@handle"
                                    : "Handle or full profile URL"
                            }
                          />
                        </label>
                        <div className="between">
                          <button
                            className="textBtn"
                            onClick={() => {
                              patch({
                                socialProfiles: {
                                  ...form.socialProfiles,
                                  [platform]: "",
                                },
                              });
                              setPlatform("");
                            }}
                          >
                            Remove
                          </button>
                          <button
                            className="secondary"
                            onClick={() => setPlatform("")}
                          >
                            Done
                          </button>
                        </div>
                      </div>
                    )}

                    {!platforms.length && (
                      <p className="hint">No platforms found.</p>
                    )}
                  </>
                )}

                {/* STEP 4 */}

                {step === 3 && (
                  <>
                    <div className="templateStrip" aria-label="Link shortcuts">
                      {[
                        TEMPLATES.at(-1),
                        ...TEMPLATES.slice(0, more ? -1 : 5),
                      ].map(([title, icon]) => (
                        <button
                          key={title}
                          aria-pressed={
                            link.icon === icon &&
                            (title === "Custom link" || link.title === title)
                          }
                          onClick={() => {
                            setLinkError("");
                            setLink({
                              ...link,
                              title: title === "Custom link" ? "" : title,
                              icon,
                            });
                          }}
                        >
                          <i className={icon} />
                          {title}
                        </button>
                      ))}
                    </div>
                    <button
                      className="textBtn"
                      aria-expanded={more}
                      onClick={() => expand(!more)}
                    >
                      {more
                        ? "Show fewer shortcuts"
                        : "Show all " + TEMPLATES.length + " shortcuts"}
                    </button>
                    <label>
                      Link title
                      <input
                        value={link.title}
                        maxLength={60}
                        placeholder="What should visitors see?"
                        onChange={(e) =>
                          setLink({
                            ...link,
                            title: e.target.value,
                          })
                        }
                      />
                    </label>

                    <label>
                      Website address
                      <input
                        inputMode="url"
                        value={link.url}
                        placeholder="Paste your link"
                        autoCapitalize="none"
                        onChange={(e) =>
                          setLink({
                            ...link,
                            url: e.target.value,
                          })
                        }
                      />
                    </label>

                    {(link.icon === "fas fa-link" ||
                      /^(data:|https:)/.test(link.icon)) && (
                      <label className="thumbCtl">
                        <span className="thumbPick">
                          {/^(data:|https:)/.test(link.icon) ? (
                            <img src={link.icon} alt="Thumbnail" />
                          ) : (
                            <i className="far fa-image" />
                          )}
                          <span>
                            {link.icon === "fas fa-link"
                              ? "Add a thumbnail"
                              : "Replace thumbnail"}
                            <small>Optional · Choose an image</small>
                          </span>
                          <i className="fas fa-upload" />
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            upload(e.target.files?.[0], true);
                            e.target.value = "";
                          }}
                        />
                      </label>
                    )}
                    {/^(data:|https:)/.test(link.icon) && (
                      <button
                        className="textBtn"
                        onClick={() =>
                          setLink({ ...link, icon: "fas fa-link" })
                        }
                      >
                        Remove thumbnail
                      </button>
                    )}
                    <details className="interest">
                      <summary>When to show this link</summary>
                      <label>
                        Screen size
                        <select
                          value={link.device || "all"}
                          onChange={(e) =>
                            setLink({ ...link, device: e.target.value })
                          }
                        >
                          <option value="all">Every screen</option>
                          <option value="mobile">Mobile · up to 767px</option>
                          <option value="desktop">Larger screens</option>
                        </select>
                      </label>
                      <div className="times">
                        {["start", "end"].map((k, i) => (
                          <label key={k}>
                            {i ? "Until" : "From"}
                            <input
                              type="time"
                              value={link[k] || ""}
                              onChange={(e) =>
                                setLink({ ...link, [k]: e.target.value })
                              }
                            />
                          </label>
                        ))}
                      </div>
                      <p className="hint">
                        Daily in the visitor’s local time. Leave both blank for
                        all day. This only changes visibility. All URLs are
                        public.
                      </p>
                    </details>

                    {linkError && (
                      <p className="error" role="alert">
                        {linkError}
                      </p>
                    )}
                    <div className="inline">
                      <button
                        className="primary"
                        disabled={Boolean(busy)}
                        onClick={saveLink}
                      >
                        {link.id ? "Save changes" : "Add link"}
                      </button>

                      {(link.id || link.url || link.title) && (
                        <button
                          className="secondary"
                          onClick={() => {
                            setLink(NEW_LINK);
                            setLinkError("");
                            setError("");
                          }}
                        >
                          Cancel
                        </button>
                      )}
                    </div>

                    <div className="subsection">
                      <h3>Your links · {form.links.length}</h3>
                      {!form.links.length && (
                        <p className="hint">
                          Your first link will appear here.
                        </p>
                      )}

                      {form.links.map((item, index) => (
                        <div key={item.id} className="linkItem">
                          <div className="linkTitle">
                            {/^(data:image|https:)/.test(item.icon || "") ? (
                              <img src={item.icon} alt="" />
                            ) : (
                              <i className={item.icon || "fas fa-link"} />
                            )}

                            <div className="grow">
                              <b>{item.title}</b>
                              <small>{item.url}</small>
                              <small>
                                {item.device === "mobile"
                                  ? "Mobile"
                                  : item.device === "desktop"
                                    ? "Desktop"
                                    : "All screens"}
                                {item.start
                                  ? " · " + item.start + " – " + item.end
                                  : ""}
                              </small>
                            </div>
                          </div>

                          <div className="linkActions">
                            <button
                              disabled={index === 0}
                              onClick={() => moveLink(index, -1)}
                            >
                              Up
                            </button>

                            <button
                              disabled={index === form.links.length - 1}
                              onClick={() => moveLink(index, 1)}
                            >
                              Down
                            </button>

                            <button
                              onClick={() => {
                                setLinkError("");
                                setLink(item);
                                window.scrollTo({
                                  top: 0,
                                  behavior: "smooth",
                                });
                              }}
                            >
                              Edit
                            </button>

                            <button
                              onClick={() => {
                                patch({
                                  links: form.links.filter(
                                    (l) => l.id !== item.id,
                                  ),
                                });

                                if (link.id === item.id) {
                                  setLink(NEW_LINK);
                                }
                              }}
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {/* STEP 5 */}

                {step === 4 && (
                  <>
                    <div className="pageCheck">
                      <button className="checkHero" onClick={() => go(0)}>
                        {form.avatar ? (
                          <img alt="" src={form.avatar} />
                        ) : (
                          <span>{form.name.slice(0, 1)}</span>
                        )}
                        <div>
                          <strong>{form.name}</strong>
                          <small>fraa.me/{form.username}</small>
                        </div>
                        <i className="fas fa-pen" />
                      </button>
                      {[
                        ["Birthday", form.dob, 0],
                        [
                          "Sponsor",
                          form.upiId ? "UPI · Supporters choose" : "Off",
                          0,
                        ],
                        ["Badge", role, 0],
                        ["About me", form.aboutme, 1],
                        [
                          "Song",
                          [form.favSong, form.favArtist]
                            .filter(Boolean)
                            .join(" · "),
                          0,
                        ],
                        ["Artist", form.favouriteArtist, 0],
                      ].map(([k, v, target]) => (
                        <button key={k} onClick={() => go(target)}>
                          <small>{k}</small>
                          <span>{v || "Add"}</span>
                          <i className="fas fa-chevron-right" />
                        </button>
                      ))}
                      <button onClick={() => go(2)}>
                        <small>Socials</small>
                        <span>
                          {Object.entries(form.socialProfiles)
                            .filter(([, v]) => v)
                            .map(([k, v]) => (
                              <span className="reviewSocial" key={k}>
                                <i className={PLAT[k]?.[0]} />
                                {PLAT[k]?.[3] || k} · {v}
                              </span>
                            ))}
                          {!Object.values(form.socialProfiles).some(Boolean) &&
                            "Add"}
                        </span>
                        <i className="fas fa-chevron-right" />
                      </button>
                      <button onClick={() => go(3)}>
                        <small>Links</small>
                        <span>
                          {form.links.length
                            ? form.links.map((l) => (
                                <span className="reviewLink" key={l.id}>
                                  <strong>{l.title}</strong>
                                  {l.url}
                                  <small>
                                    {l.device === "mobile"
                                      ? "Mobile"
                                      : l.device === "desktop"
                                        ? "Desktop"
                                        : "All screens"}
                                    {l.start
                                      ? " · " + l.start + " – " + l.end
                                      : ""}
                                  </small>
                                </span>
                              ))
                            : "Add"}
                        </span>
                        <i className="fas fa-chevron-right" />
                      </button>
                    </div>
                    <p className="hint">
                      Tap a row to edit it. Your Expo notes stay private.
                      Sponsors can see your UPI ID when they open the payment
                      link.
                    </p>
                    <div className="personaPref" id="persona-pref">
                      <button type="button" role="switch" aria-label="Show Persona on my profile"
                        aria-checked={form.interests.personaEnabled} aria-describedby="persona-info"
                        disabled={!!busy} onClick={toggleArt}>
                        <i aria-hidden="true" className="fas fa-face-smile"/>
                        <strong>Show Persona</strong>
                        <span>{form.interests.personaEnabled?"On":"Off"}</span><b aria-hidden="true"/>
                      </button>
                      <p id="persona-info">{form.interests.personaEnabled
                        ? "Your anime appears automatically when saved. You get one optional redraw per profile."
                        : "The Persona tab and portrait will be hidden. Your saved portrait stays available if you turn it back on."}</p>
                    </div>
                    {artStatus}
                    {!ready && (
                      <p className="error">
                        Add your full name and confirm an available username
                        before publishing.
                      </p>
                    )}
                  </>
                )}
              </section>

              {error && (
                <p className="error" role="alert">
                  {error}
                </p>
              )}

              <div className="bottomActions">
                {step > 0 && (
                  <button
                    className="secondary"
                    disabled={Boolean(busy)}
                    onClick={() => go(step - 1)}
                  >
                    Back
                  </button>
                )}

                {step < 4 ? (
                  <button
                    className="primary grow"
                    disabled={Boolean(busy)}
                    onClick={() => {
                      if (
                        step === 2 &&
                        form.socialProfiles.mastodon &&
                        !/^https?:\/\//i.test(
                          form.socialProfiles.mastodon.trim(),
                        )
                      ) {
                        setError("Use your full Mastodon URL.");
                        return;
                      }
                      if (
                        step === 0 &&
                        form.dob &&
                        form.dob > new Date().toISOString().slice(0, 10)
                      ) {
                        setError("Birthday cannot be in the future.");
                        return;
                      }
                      if (
                        step === 0 &&
                        form.upiId &&
                        !/^[a-z0-9._-]{2,128}@[a-z0-9]{2,64}$/i.test(form.upiId)
                      ) {
                        setError("Check the UPI ID or clear it to continue.");
                        return;
                      }
                      if (step === 0 && dateError) {
                        setError("Complete or clear the birthday.");
                        return;
                      }
                      if (step === 0 && !ready) {
                        setError("Enter your name and an available username.");
                        return;
                      }

                      if (
                        step === 3 &&
                        (link.title.trim() || link.url.trim())
                      ) {
                        if (!saveLink()) {
                          setError(
                            "Check the unfinished link above or cancel it.",
                          );
                          return;
                        }
                      }

                      go(step + 1);
                    }}
                  >
                    Continue
                    <i aria-hidden="true" className="fas fa-arrow-right" />
                  </button>
                ) : (
                  <button
                    className="primary grow"
                    disabled={Boolean(busy) || !ready || !artReady}
                    onClick={() => {
                      if (editing) return publish();
                      setError("");
                      write(DRAFT, form);
                      setRestoreName(form.username);
                      resetLogin("publish");
                      setRestoreOpen(true);
                    }}
                  >
                    <i className="fas fa-globe" />

                    {busy === "publish"
                      ? "Publishing…"
                      : editing
                        ? "Save changes"
                        : "Create profile"}
                  </button>
                )}
              </div>

              {editing && (
                <button
                  className="cancelEdit"
                  disabled={Boolean(busy)}
                  onClick={() => {
                    setForm(normalise(saved));
                    setError("");
                    setView("home");
                  }}
                >
                  Cancel editing
                </button>
              )}
            </>
          )}

          {view === "home" && error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
        </div>
      </main>
    </>
  );
}

/* =========================================
   EDITOR STYLES
========================================= */

const CSS = `
*{box-sizing:border-box}

body{
  margin:0;
  color:#171717;
  background:#fff;
  font-family:'DM Sans Variable',sans-serif;
  -webkit-font-smoothing:antialiased;
}

.editor{
  --accent:#8758b3;
  --heading:'Plus Jakarta Sans Variable',sans-serif;
  position:relative;
  isolation:isolate;
  min-height:100svh;
}

.editorBg{
  position:absolute;
  inset:0 0 auto;
  height:450px;
  z-index:-1;
  background:
    linear-gradient(to bottom,transparent,#fff 92%),
    radial-gradient(ellipse at 85% 0%,#f9dfd0,transparent 62%),
    radial-gradient(ellipse at 8% 0%,#e9dff5,transparent 65%);
}

.editor :is(h1,h2,h3,p){margin:0}
.editor a{color:inherit;text-decoration:none}

.editor button,.editor input,.editor textarea{
  font:inherit;
  color:inherit;
}

.editor button{
  border:0;
  background:none;
  cursor:pointer;
}

.editor button,.editor a{
  -webkit-tap-highlight-color:transparent;
  touch-action:manipulation;
}

.editor button:disabled{
  opacity:.48;
  cursor:default;
}

.editor button:focus-visible,.editor a:focus-visible{
  outline:2px solid #9466b9;
  outline-offset:4px;
}

.wrap{
  width:100%;
  max-width:720px;
  margin:auto;
  padding:0 25px;
}

.editor header{
  display:flex;
  justify-content:space-between;
  align-items:center;
  padding:30px 0;
  gap:12px;
}

.logo{
  font:800 32px/1.3 var(--heading);
  letter-spacing:-.085em;
  color:#131313!important;
}

.saved{
  display:flex;
  align-items:center;
  gap:7px;
  font-size:13px;
  color:#777;
}

.saved i{color:var(--accent)}

.editorTitle,.dashboardHead{
  text-align:center;
  padding:42px 0 34px;
}

.eyebrow{
  font-size:12px;
  letter-spacing:.15em;
  font-weight:700;
  color:var(--accent);
  margin-bottom:13px!important;
}

.editor h1{
  font:800 clamp(34px,6vw,52px)/1.2 var(--heading);
  letter-spacing:-.065em;
  text-wrap:balance;
}

.address,.profileUrl{
  display:flex;
  flex-wrap:wrap;
  align-items:center;
  justify-content:center;
  margin-top:17px!important;
  font-size:15px;
  color:#777;
  overflow-wrap:anywhere;
}

.address b{font-weight:500;color:#333}

.textBtn{
  color:var(--accent)!important;
  font-size:14px!important;
  font-weight:600!important;
  padding:5px 7px;
}

.steps{
  display:grid;
  grid-template-columns:repeat(5,minmax(0,1fr));
  align-items:center;
  margin-top:10px;
}

.steps button{
  display:flex;
  align-items:center;
  justify-content:center;
  flex-direction:column;
  gap:9px;
  padding:12px 2px;
  font-size:13px;
  font-weight:500;
  color:#8a8a8a;
  transition:.25s;
}

.steps i{font-size:19px}
.steps button.active{color:#171717;font-weight:700}
.steps button.active i{color:var(--accent)}

.progress{
  height:3px;
  width:100%;
  background:#eeeeee;
  border-radius:30px;
  overflow:hidden;
  margin-top:9px;
}

.progress div{
  height:100%;
  background:#a17ac5;
  border-radius:30px;
  transition:width .45s ease;
}

.stepBody{
  padding-top:34px;
  animation:stepEnter .4s ease both;
}

@keyframes stepEnter{
  from{opacity:.35;transform:translateY(12px)}
  to{opacity:1;transform:none}
}

.editor h2{
  font:800 clamp(27px,4vw,35px)/1.25 var(--heading);
  letter-spacing:-.055em;
}

.editor h3{
  display:flex;
  align-items:center;
  gap:10px;
  font:700 21px/1.35 var(--heading);
  letter-spacing:-.04em;
}

.editor h3 i{font-size:19px}

.description{
  color:#777;
  font-size:16px;
  line-height:1.65;
  margin:10px 0 26px!important;
}

.editor label{
  display:block;
  margin-top:22px;
  font-size:15px;
  font-weight:600;
}

.editor input:not([type=file]),
.editor textarea{
  display:block;
  width:100%;
  min-width:0;
  padding:15px 16px;
  margin-top:9px;
  font-size:16px;
  font-weight:400;
  border:1px solid #dedede;
  border-radius:15px;
  background:white;
  outline:none;
  transition:border-color .2s,box-shadow .2s;
}

.editor input:not([type=file]){
  min-height:53px;
}

.editor textarea{
  resize:vertical;
  line-height:1.6;
  min-height:125px;
}

.editor input::placeholder,
.editor textarea::placeholder{color:#aaa}

.editor input:not([type=file]):focus,
.editor textarea:focus{
  border-color:#aa86c9;
  box-shadow:0 0 0 3px #9469ba10;
}

.editor input[type=file]:not([hidden]){
  display:block;
  width:100%;
  margin-top:12px;
  color:#777;
  font-size:13px;
}

.editor input[type=file]::file-selector-button{
  background:#f5f2f8;
  border:0;
  color:#8155a7;
  padding:12px;
  border-radius:11px;
  margin-right:10px;
}

.usernameInput{
  display:flex;
  align-items:center;
  border:1px solid #dedede;
  border-radius:15px;
  padding:0 15px;
  margin-top:9px;
  background:white;
}

.usernameInput:focus-within{border-color:#aa86c9}

.usernameInput span{
  white-space:nowrap;
  font-size:16px;
  font-weight:400;
  color:#777;
}

.editor .usernameInput input{
  margin:0;
  padding:0;
  flex:1;
  min-width:0;
  border:0;
  box-shadow:none!important;
}

.hint{
  color:#777;
  font-weight:400;
  font-size:14px;
  line-height:1.65;
  margin-top:9px!important;
}

.purple{color:var(--accent)}
.bad{color:#b34d4d}

.photoArea{
  margin:32px 0 30px;
  display:flex;
  align-items:center;
  flex-direction:column;
  gap:12px;
}

.photo{
  width:134px;
  height:134px;
  border-radius:50%;
  background:#eee6f7!important;
  position:relative;
  display:grid;
  place-items:center;
  padding:0;
  color:#9366bb!important;
  font-size:45px!important;
  border:4px solid white!important;
  box-shadow:0 0 0 1px #e6e6e6;
  transition:transform .25s;
}

.photo:active{transform:scale(.96)}

.photo img{
  width:100%;
  height:100%;
  object-fit:cover;
  border-radius:50%;
}

.photo>span{
  position:absolute;
  right:0;
  bottom:1px;
  width:37px;
  height:37px;
  border:3px solid white;
  border-radius:50%;
  display:grid;
  place-items:center;
  color:white;
  background:#171717;
  font-size:14px;
}

.photoArea>b{font-size:15px;font-weight:600}

.subsection{
  border-top:1px solid #ededed;
  margin-top:34px;
  padding-top:29px;
}

.subsection.first{
  margin-top:0;
  border:0;
  padding:0;
}

.subsection h3{margin-bottom:13px}
.subsection>input{margin-top:16px!important}

.song{
  display:flex;
  align-items:center;
  gap:13px;
  text-align:left;
  width:100%;
  padding:13px 0;
  border-bottom:1px solid #eee!important;
}

.cover{
  display:grid;
  place-items:center;
  width:57px;
  height:57px;
  flex-shrink:0;
  overflow:hidden;
  border-radius:12px;
  background:#f4f4f4;
  font-size:24px;
}

.cover img{width:100%;height:100%;object-fit:cover}

.grow{flex:1;min-width:0;overflow-wrap:anywhere}

.song b,.linkTitle b{font-size:15px}

.song small,.linkTitle small{
  display:block;
  margin-top:5px;
  color:#888;
  font-size:13px;
  overflow-wrap:anywhere;
}

.tracks{
  max-height:340px;
  overflow:auto;
}

.chips,.shareRow{
  display:flex;
  flex-wrap:wrap;
  gap:9px;
  margin:17px 0;
}

.chip{
  display:inline-flex;
  align-items:center;
  gap:7px;
  border:1px solid #e1e1e1!important;
  border-radius:60px;
  padding:10px 14px;
  font-size:14px!important;
  line-height:1.3;
  background:white!important;
  transition:.2s;
}

.chip.selected{
  background:#f6f0fc!important;
  color:#8053ad!important;
  border-color:#b693d4!important;
}

.chip:active{transform:scale(.96)}

.chosenBadge{
  display:inline-flex;
  align-items:center;
  gap:9px;
  font-size:16px;
  font-weight:700;
  color:#8657ae;
  border:1px solid #ae88ce;
  border-radius:70px;
  padding:11px 19px;
  margin:5px 0 15px;
  animation:stepEnter .35s ease;
}

.aiButton{
  display:inline-flex;
  align-items:center;
  gap:9px;
  padding:13px 17px;
  border-radius:13px;
  background:#f5effb!important;
  color:#8253ad!important;
  font-size:14px!important;
  font-weight:600!important;
  margin-top:14px;
}

.characterCount{
  text-align:right;
  color:#888;
  font-size:12px;
  margin-top:6px!important;
}

.interest{
  border-bottom:1px solid #eee;
  padding:13px 0;
}

.interest summary{
  display:flex;
  justify-content:space-between;
  align-items:center;
  cursor:pointer;
  font-size:15px;
  font-weight:600;
  padding:6px 0;
}

.interest summary span{
  color:#888;
  font-size:13px;
  font-weight:400;
}

.interest summary::-webkit-details-marker{display:none}

.inline,.bottomActions,.between{
  display:flex;
  align-items:center;
  gap:12px;
  margin-top:17px;
}

.between{justify-content:space-between;margin:0}
.inline input{margin-top:0!important;flex:1;min-width:0}

.primary,.secondary{
  min-height:51px;
  border-radius:15px;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  padding:0 20px;
  gap:9px;
  font-size:15px!important;
  font-weight:600!important;
  transition:transform .2s;
}

.primary{background:#171717!important;color:white!important}
.secondary{border:1px solid #e4e4e4!important;background:white!important}
.primary:active,.secondary:active{transform:scale(.97)}

.linkItem{
  border-bottom:1px solid #eee;
  padding:19px 0;
}

.linkTitle{display:flex;align-items:center;gap:13px}
.linkTitle>i{width:30px;text-align:center;font-size:20px}
.linkTitle img{width:42px;height:42px;border-radius:11px;object-fit:cover}

.linkActions{
  display:flex;
  flex-wrap:wrap;
  gap:16px;
  margin-top:13px;
}

.linkActions button{
  padding:4px 0;
  font-size:13px;
  color:#7954a0;
}

.completion{
  display:flex;
  align-items:baseline;
  gap:12px;
  margin:25px 0 12px;
}

.completion strong{
  font:800 35px var(--heading);
  letter-spacing:-.055em;
}

.completion span{font-size:14px;color:#777}

.review{margin:23px 0}

.review button{
  width:100%;
  display:grid;
  grid-template-columns:85px minmax(0,1fr) 15px;
  align-items:center;
  text-align:left;
  gap:10px;
  padding:18px 0;
  border-bottom:1px solid #eee;
  font-size:14px;
}

.review span{color:#777;overflow-wrap:anywhere;line-height:1.6}
.review i{font-size:11px;color:#aaa}

.bottomActions{
  margin-top:34px;
  padding-top:24px;
  border-top:1px solid #eee;
}

.cancelEdit{
  display:block;
  margin:18px auto;
  color:#777!important;
  font-size:14px!important;
}

.error,.notice{
  font-size:14px;
  line-height:1.6;
  margin-top:18px!important;
  overflow-wrap:anywhere;
}

.error,.danger{color:#b34444!important}
.notice{color:#77509c;text-align:center}

.danger{
  padding:13px 0;
  font-size:14px!important;
  font-weight:600!important;
}

.ownerPhoto{
  width:106px;
  height:106px;
  border-radius:50%;
  object-fit:cover;
  margin-bottom:22px;
}

.dashboardActions{
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:11px;
  margin-top:23px;
}

.qr{text-align:center;margin:28px 0}
.qr img{max-width:100%;height:auto}
.qr p{font-size:14px;margin-top:10px;color:#888}

.stats{
  display:grid;
  grid-template-columns:repeat(3,1fr);
  gap:12px;
  margin-top:18px;
}

.stats>div{
  background:#f8f7fa;
  border-radius:16px;
  padding:19px 13px;
}

.stats strong{display:block;font-size:25px;letter-spacing:-.045em}
.stats small{display:block;margin-top:6px;color:#777;font-size:12px}

.editor footer{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:12px;
  border-top:1px solid #eee;
  padding:22px 0 max(35px,env(safe-area-inset-bottom));
  margin-top:50px;
  font-size:12px;
  color:#888;
}

.loading{padding:100px 0;text-align:center;color:#777}

@media(max-width:600px){
  .wrap{padding:0 20px}
  .editor header{padding:24px 0}
  .logo{font-size:28px}
  .saved{font-size:12px}
  .editorTitle{padding:31px 0 25px}
  .editor h1{font-size:35px}
  .address{font-size:14px}
  .steps button{font-size:11px;gap:8px}
  .steps i{font-size:17px}
  .stepBody{padding-top:29px}
  .editor h2{font-size:28px}
  .editor h3{font-size:20px}
  .description{font-size:15px}
  .photo{width:128px;height:128px}
  .photoArea{margin-top:29px}
  .chip{font-size:13px!important;padding:9px 12px}
  .primary,.secondary{padding:0 15px}
  .stats{grid-template-columns:repeat(2,1fr)}
  .dashboardActions{gap:9px}
}

@media(max-width:355px){
  .wrap{padding:0 15px}
  .editor h1{font-size:31px}
  .editor h2{font-size:25px}
  .steps button{font-size:10px}
  .primary,.secondary{padding:0 12px;font-size:14px!important}
}

@media(prefers-reduced-motion:reduce){
  .editor *{animation:none!important;transition:none!important}
}
.editor .wrap{padding-bottom:54px;max-width:620px}
.editor header{padding-top:max(22px,env(safe-area-inset-top))}
.editor .logo{letter-spacing:-.075em;line-height:1.25}
.editor .stepBody{padding-top:34px}
.editor .stepBody h1{text-align:center;font:800 clamp(30px,6vw,46px)/1.14 var(--heading);letter-spacing:-.055em;text-wrap:balance}
.editor .description{text-align:center;font-size:15px;text-wrap:balance}
.editor .photo{width:clamp(158px,44vw,192px);height:auto;aspect-ratio:1;border-radius:35px;background:linear-gradient(145deg,#fff9f6,#ede6fc)!important;box-shadow:0 12px 34px #624d8620;overflow:hidden}
.editor .photo img{border-radius:31px;position:absolute;inset:0;object-fit:cover}
.editor .photo i{font-size:30px;color:#72568f}
.editor .photoArea{margin-top:25px;gap:13px}
.editor .stepBody label{font-weight:600;font-size:14px}
.editor input:not([type=file]),.editor textarea,.editor select{background:#fbfafc;border:1px solid #e6e3eb;border-radius:16px;font-size:16px;min-width:0;max-width:100%;color:#211d28}
.editor .usernameInput input{background:transparent;border:none}
.editor select{padding:14px;display:block;width:100%;margin-top:9px}
.editor .switch{display:flex;justify-content:space-between;align-items:center;text-align:left;gap:8px;width:100%;margin-top:23px}
.switch span{width:44px;height:26px;border-radius:25px;background:#bbb;flex-shrink:0;padding:4px}
.switch span:after{content:"";display:block;background:white;width:18px;height:18px;border-radius:50%;transition:transform .2s}
.switch[aria-checked=true] span{background:#78519e}
.switch[aria-checked=true] span:after{transform:translateX(18px)}
.platforms,.times{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:20px 0}
.editor .platforms button{display:flex;align-items:center;gap:9px;padding:14px 10px;border:1px solid #ebe8ec;border-radius:15px;font-size:13px;text-align:left;font-weight:600}
.editor .platforms button[aria-pressed=true]{border-color:#79529c;background:#faf5ff}
.platforms i{font-size:19px;width:20px;text-align:center}
.platforms .fa-circle-check{margin-left:auto;color:#8758b3;font-size:12px}
.editor .socialEntry{position:sticky;bottom:12px;background:white;border-radius:22px;box-shadow:0 8px 46px #35263c2b;padding:17px;z-index:6}
.editor .socialEntry label{margin:0}
.editor .socialEntry .between{margin-top:12px}
.editor .chip{display:inline-flex;gap:7px;align-items:center}
.editor button:focus-visible{outline:3px solid #8960bd;outline-offset:2px}
@media(max-width:365px){.editor .platforms button{font-size:12px;gap:5px;padding:13px 7px}}
@media(prefers-reduced-motion:reduce){.editor *{animation:none!important;transition:none!important}}
.editor .restoreTrigger{display:flex;gap:8px;align-items:center;margin:0 0 0 auto;font-weight:650;color:#704693;font-size:14px;min-height:36px}
.editor header{padding-bottom:4px;height:auto}
.editor .accessBox{position:fixed;margin:auto;inset:0;width:min(calc(100vw - 32px),410px);padding:26px;border:0;border-radius:27px;max-height:90svh;overflow:auto;color:#201c27;background:linear-gradient(#faf6ff,#fff 45%);box-shadow:0 22px 90px #1f102440}
.accessBox::backdrop{background:#1e162765;backdrop-filter:blur(7px)}
.editor .accessBox h2{font:800 26px/1.22 var(--heading);letter-spacing:-.05em;margin:17px 0}
.editor .accessBox p{font-size:14px;line-height:1.55;color:#615969;margin:12px 0}
.accessBox .between>i{font-size:24px;color:#8059a9}
.accessBox .between button{width:38px;height:38px;border-radius:50%;background:white}
.editor .accessBox textarea{font:16px/1.5 monospace;overflow-wrap:anywhere;word-break:break-all}
.accessBox>button{width:100%;margin-top:9px}
.editor .photoArea{gap:9px;margin-top:22px}
.editor .photo{width:156px;height:156px;border-radius:28px;overflow:visible;background:white!important;border:1.5px dashed #b9acc5!important;box-shadow:0 4px 16px #34174509;transform:rotate(-3deg);transition:transform .25s}
.editor .photo:hover,.editor .photo:focus-visible{transform:rotate(0deg)}
.editor .photo img{border-radius:25px}
.editor .photo>i{font-size:40px;color:#756189}
.editor .photo .addPhoto{position:absolute;bottom:-5px;right:-6px;display:grid;place-items:center;width:41px;height:41px;border:3px solid white;background:#201e24}
.editor .addPhoto i{color:white;font-size:15px}
.editor .photoText{font-weight:700;padding-top:10px}
.photoArea small{color:#716b77}
.birth{border:none;margin:24px 0 12px;padding:0}
.birth legend{font-size:15px;font-weight:650}
.birth legend span{color:#766b7b;font-size:12px;margin-left:6px}
.birth>div{display:grid;grid-template-columns:1fr 1fr 1.35fr 32px;gap:10px;align-items:end}
.editor .birth label{font-size:12px;color:#62586b;margin-top:12px}
.birth button{height:50px}
.editor .birth input{text-align:center;padding-inline:4px}
.noteFields{display:grid;grid-template-columns:1fr 1fr;gap:0 12px}
.editor .noteFields label{min-width:0;margin-top:14px;font-size:13px}
.editor .noteFields input{padding:11px 10px;min-height:42px;height:auto;margin-top:5px;border-radius:12px}
.templateStrip{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x proximity;scrollbar-width:thin;padding:4px 2px 14px}
.editor .templateStrip button{display:grid;flex:none;align-content:center;justify-items:center;gap:10px;border-radius:18px;font-size:13px;font-weight:600;width:115px;min-height:96px;scroll-snap-align:start;padding:8px;background:#f6f4f8;color:#3e3943}
.templateStrip i{font-size:20px}
.editor .templateStrip button[aria-pressed=true]{background:#25212c;color:white}
.editor .linkItem{padding:18px 0}
.linkTitle .grow{min-width:0;overflow-wrap:anywhere}
.linkTitle small{display:block;font-size:13px;color:#645f6d;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
.editor .linkActions button{min-height:36px}
.editor .dashboardHead{padding:26px 0 15px;overflow-wrap:anywhere}
.dashboard .ownerPhoto{width:82px;height:82px;object-fit:cover;border-radius:26px}
.dashboard .openProfile{grid-column:1/-1}
.dashboard .dashboardActions{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.dashboard .secondary{padding-inline:9px}
.editor .stats{grid-template-columns:1fr 1fr;gap:10px}
.editor .stats>div{border-radius:18px;padding:18px;text-align:left;background:#f7f6f9;border:0}
.editor .stats>div:first-child{grid-column:1/-1;display:flex;justify-content:space-between;align-items:center;background:linear-gradient(120deg,#ede4fa,#fce9dc)}
.editor .stats strong{font-size:29px}
.editor .stats small{font-size:14px;color:#59505c}
.editor .renew{margin:16px 0 30px}
.editor{--accent:var(--toneAccent);--heading:"DM Sans Variable",sans-serif;color:#191d25}
.editor .editorBg{background:linear-gradient(#edf4fb,white);height:325px}
.editor .wrap{max-width:660px;overflow-wrap:anywhere}
.editor header{display:flex;align-items:center;justify-content:space-between;padding:24px 0}
.editor .restoreTrigger,.editor .textBtn{color:var(--toneAccent)}
.editor .restoreTrigger{padding:9px 18px;border-radius:40px;background:#fff;border:1px solid #dde4ed}
.editor .stepBody h1,.editor .dashboard h1{font:680 clamp(33px,7vw,48px)/1.09 var(--heading);letter-spacing:-.045em;text-wrap:balance}
.editor .accessBox{background:white}
.editor .accessBox form>button{display:block;width:100%;margin:14px auto 0;min-height:44px}
.editor .accessBox form>.primary,.editor .primary{background:var(--toneInk);color:white;box-shadow:none;border-radius:18px}
.editor .photo{transform:none;background:#f2f6fa!important;border:1px solid #dce4ed!important;box-shadow:none;border-radius:32px}
.editor .photo>i,.editor .accessBox i,.editor .aiButton{color:var(--toneAccent)}
.editor .aiButton{background:var(--soft);border-color:var(--edge)}
.editor .birth>div{grid-template-columns:1fr 1fr 1.3fr}
.editor .birth .clearDate{display:block;margin-left:auto;color:#295988;font-size:14px;height:40px}
.editor .templateStrip{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(150px,45%),1fr));overflow:visible}
.editor .templateStrip button{display:flex;align-items:center;text-align:left;width:100%;min-width:0;padding:14px 10px;min-height:60px;background:#f3f6f9;color:#29394e;border-radius:15px}
.editor .templateStrip i{width:24px;text-align:center;font-size:17px}
.editor .templateStrip button[aria-pressed=true]{background:#dceaff;color:#143f72}
.editor .stats{grid-template-columns:repeat(2,minmax(0,1fr))}
.editor .stats>div{background:#f3f6f9;border:0;box-shadow:none;text-align:left;border-radius:18px;padding:19px}
.editor .stats strong{font-size:clamp(24px,5vw,34px);font-weight:640;color:#152638}
.detailStats{margin-bottom:36px;text-align:left}
.countRow{display:grid;grid-template-columns:22px 1fr auto;align-items:center;gap:6px 10px;margin:16px 0;font-size:15px}
.countRow meter{width:100%;height:9px;grid-column:2/-1;appearance:none;background:#edf1f6;border:0;border-radius:8px}
.countRow meter::-webkit-meter-bar{background:#edf1f6;border:0}
.countRow meter::-webkit-meter-optimum-value{background:#426794;border-radius:9px}
.editor .danger{font-weight:650;color:#9c2623;min-height:46px;margin-top:15px;padding:10px 16px;background:#fff3f1;border-radius:16px}
.editor .deleteBox{background:#fff6f4;border-radius:22px;padding:20px;margin-top:22px;text-align:left}
.editor .deleteBox p{margin:10px 0 16px;color:#624744}
.editor .deleteBox .inline{display:flex;gap:8px;flex-wrap:wrap}
.editor .deleteBox .inline button{flex:1;margin:0;min-width:126px}
.editor .deleteBox .danger{background:#a22420;color:white!important}
@media(min-width:540px){.editor .stats{grid-template-columns:repeat(3,minmax(0,1fr))}}


.editor .portraitEdit{display:flex;align-items:center;gap:clamp(14px,4vw,24px);padding:6px 0 22px;border-bottom:1px solid #e4e8ef;text-align:left}
.editor .portraitEdit h3{font-size:18px;letter-spacing:-.03em}
.editor .portraitEdit p{font-size:13px;color:#646c78;margin:3px 0 12px}
.editor button.pictureWell{display:grid;place-items:center;flex:none;background:#eaf0f7;color:#41607e;width:clamp(104px,31vw,146px);aspect-ratio:1;border-radius:26px;overflow:hidden;padding:0}
.pictureWell img{width:100%;height:100%;object-fit:cover}
.editor .picActions{display:flex;flex-wrap:wrap;gap:4px}
.editor .picActions button{border-radius:18px;font-weight:620;padding:11px 15px;font-size:14px;background:var(--toneInk);color:white}
.editor .picActions button+button{color:#973428;background:transparent}
.editor .artists .cover{border-radius:50%;width:44px;height:44px;font-size:20px}
.editor .artists .textBtn{overflow-wrap:anywhere}
.editor .song{min-width:0}
.editor .stepBody label,.editor .accessBox label{color:var(--toneInk);font-weight:590;font-size:14px}
.editor .wrap input:not([type=file]),.editor .wrap textarea,.editor .wrap select,.editor .wrap .usernameInput{font:450 16px/1.45 "DM Sans Variable",sans-serif;padding:14px 15px;background:var(--surface);border-radius:15px;border:1px solid var(--edge);outline:0;min-width:0;max-width:100%;color:#352519;transition:border-color .2s,background .2s,box-shadow .2s}
.editor .wrap input:not([type=file]):focus,.editor .wrap textarea:focus,.editor .wrap select:focus,.editor .wrap .usernameInput:focus-within{background:white;border-color:var(--toneAccent);box-shadow:0 0 0 3px var(--soft)}
.editor .wrap :is(input,textarea)::placeholder{color:#78808b}
.editor .wrap .usernameInput{padding-block:0}
.editor .wrap .usernameInput input:not([type=file]){border:0;padding:0;background:transparent;margin:0}
.editor .wrap .birth input:not([type=file]){padding-inline:4px;font-variant-numeric:tabular-nums}
.editor .wrap :focus-visible:is(button,a){outline:3px solid var(--toneAccent);outline-offset:3px}
.editor .accessBox .error{color:#a33129!important}
.editor .accessBox .primary{display:flex;justify-content:center;align-items:center}
.editor .tracks .song:hover{background:#f4f7fa}
.editor .tracks .song{padding:10px 7px}
.editor .pictureWell:hover{background:#dfeaf8}
.editor .portraitEdit{flex-direction:column;align-items:center;gap:12px;text-align:center;padding-top:10px;padding-bottom:24px}
.editor button.pictureWell{position:relative;width:clamp(148px,43vw,176px);border-radius:32px;background:#edf1f6;color:#425065;box-shadow:inset 0 0 0 1px #dce2ea}
.portraitEdit .picActions{justify-content:center}
.editor .portraitEdit h3{margin-bottom:0}
.editor .songPicker .tracks,.editor .artists .tracks{max-height:360px;scrollbar-width:thin;overscroll-behavior:contain}
.editor .tracks .song,.editor :is(.artists,.songPicker)>.song{display:flex;align-items:center;gap:12px;padding:12px 6px;border-bottom:1px solid #e9edf1!important;line-height:1.3}
.editor .tracks .song:is(:hover,:focus-visible){background:#f5f7fa}
.editor .tracks .song:focus-visible{outline-offset:-3px}
.editor .song .grow{overflow:hidden;text-align:left}
.editor .song .grow :is(small,b){display:block;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
.editor .song .grow small{color:#616971;font-size:13px;margin-top:3px}
.editor .song .cover{width:48px;height:48px}
.editor .artists .cover{border-radius:50%}
.editor .song>i{display:grid;place-items:center;background:#f0f3f6;width:32px;height:32px;border-radius:50%;font-size:13px;flex:none}
.pickerActions{display:flex;justify-content:space-between;gap:8px}
.editor .pickerActions button{font-size:14px;min-height:44px;color:#234874}
.editor .pickerActions button+button{color:#932e25}
.editor .noteFields{grid-template-columns:repeat(auto-fit,minmax(min(100%,208px),1fr))}
.editor .aiButton{background:#1b2738!important;color:white!important;margin-top:18px}
.editor .chip.selected,.editor .chosenBadge{background:#edf2f8!important;color:#25394d!important;border-color:#b0bfd0!important}
.editor .dashboardHead{display:grid;grid-template-columns:auto 1fr;text-align:left;align-items:center;gap:3px 13px;padding:12px 0}
.editor .dashboardHead .eyebrow{display:none}
.editor .dashboardHead :is(h1,a){grid-column:2;margin:0!important;justify-self:start}
.editor .dashboardHead h1{font-size:clamp(23px,5vw,32px)}
.editor .dashboardHead .ownerPhoto{grid-row:1/3;width:54px;height:54px;margin:0;border-radius:50%}
.editor .dashboardHead:not(:has(img)){column-gap:0}
.editor .dashboard .notice{font-size:13px;color:#445060;text-align:left;margin:4px 0!important}
.editor .dashboard .dashboardActions{display:flex;flex-wrap:wrap;gap:4px;align-items:center;border-block:1px solid #e6e9ed;margin:15px 0 0;padding:8px 0;justify-content:space-between}
.editor .dashboard .dashboardActions :is(a,button){display:flex;flex:1 0 44px;flex-direction:column;gap:5px;min-height:52px;padding:4px 0;font-size:12px!important;white-space:nowrap;color:#283244!important;border:0!important;background:none!important;border-radius:12px}
.editor .dashboardActions i{font-size:16px;order:-1}
.editor .dashboard .dashboardActions :is(a,button):hover{background:#f1f4f7!important}
.editor .dashboard .subsection{padding-top:18px;margin-top:10px;border-top:0}
.editor .dashboard h2{font-size:21px;letter-spacing:-.025em}
.editor .activityPanel{margin-top:12px;text-align:left;background:#f5f7f9;border-radius:21px;padding:0 clamp(12px,4vw,22px)}
.activityPanel dl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:15px 8px;margin:0;padding:16px 0}
.activityPanel dt{font-size:12px;color:#525d69}
.activityPanel dd{font-size:clamp(18px,4.5vw,24px);font-weight:660;margin:3px 0 0;line-height:1.2;letter-spacing:-.03em;font-variant-numeric:tabular-nums}
.appTotals{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,135px),1fr));gap:12px 18px;padding:15px 0;border-top:1px solid #dde3e8}
.appTotals>span{display:flex;align-items:center;gap:7px;font-size:13px}
.appTotals i{width:19px;text-align:center;font-size:16px}
.appTotals b{margin-left:auto;font-variant-numeric:tabular-nums}
.activityPanel details{border-top:1px solid #dde3e8;padding:13px 0;font-size:14px}
.activityPanel summary{cursor:pointer;font-weight:600}
.editor .activityPanel p{display:flex;gap:8px;justify-content:space-between;margin-top:10px}
.editor .linkActions{gap:6px;margin-top:8px}
.editor .linkActions button{padding:7px 12px;background:#f2f5f8;border-radius:24px;color:#273645;font-size:13px}
.editor .linkActions button:disabled{opacity:.42}
.editor .linkActions button:last-child{color:#943c32}
.editor .templateStrip button{min-height:48px;font-size:13px;border-radius:13px}
.editor .templateStrip button[aria-pressed=true]{background:#202c39;color:white}
.personaStatus{margin:0 0 18px;display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;font-size:14px;color:#45435f;line-height:1.45}
.personaStatus span{flex:1 1 155px}
.personaStatus button{padding:11px 14px;border-radius:24px;background:#eee8ff;color:#493199;font-weight:700}
.badgeBefore summary{padding:14px 0;border-bottom:1px solid #dadde5;cursor:pointer;font-weight:700;text-align:left;overflow-wrap:anywhere}
.editor .earlyArt{display:flex;align-items:center;justify-content:space-between;width:100%;font-size:16px;font-weight:700;padding:10px 0}
.earlyArt b,.artStatus button{padding:7px 16px;border-radius:20px;color:white;background:#6951ac}
.earlyArt[aria-checked=false] b{background:#667}
.editor .artStatus{font-size:14px;padding:12px 0;color:#54418b;line-height:1.5}
.editor .personaPref{margin:18px 0 6px;border-top:1px solid #e4e6eb;padding:14px 0 0}
.editor .personaPref button{display:flex;align-items:center;gap:10px;min-height:46px;width:100%;color:#182844;text-align:left;background:none;font-size:16px;padding:0 2px}
.editor .personaPref button:focus-visible{outline:3px solid #8366df;outline-offset:3px;border-radius:8px}
.editor .personaPref span{margin-left:auto;font-size:13px;font-weight:600}
.editor .personaPref i{color:#6650bb;font-size:20px}
.editor .personaPref b{width:46px;height:27px;border-radius:24px;background:#70798b;padding:3px;box-sizing:border-box}
.editor .personaPref b:after{content:"";display:block;background:white;border-radius:50%;width:21px;height:21px}
.editor .personaPref [aria-checked=true] b{background:#563eae}
.editor .personaPref [aria-checked=true] b:after{transform:translateX(19px)}
.editor .personaPref p{font-size:14px;line-height:1.48;text-align:left;color:#546070;margin:3px 0 16px}
@media(prefers-reduced-motion:no-preference){.personaPref b:after{transition:transform .22s}}
.editor .pageCheck{margin:14px 0}
.editor .pageCheck button{display:grid;grid-template-columns:72px 1fr 14px;align-items:center;gap:10px;padding:15px 0;text-align:left;border-bottom:1px solid #e5e9ec;width:100%;overflow-wrap:anywhere;line-height:1.5;font-size:15px}
.editor .pageCheck button:hover{background:#f7f9fa}
.editor .pageCheck button>i{font-size:11px;color:#67717a}
.pageCheck small{color:#596674;display:block;font-size:13px}
.pageCheck .checkHero strong{font-size:21px;letter-spacing:-.03em}
.checkHero img,.checkHero>span{display:grid;place-items:center;width:62px;height:62px;object-fit:cover;background:var(--soft);border-radius:18px;font-weight:700;font-size:24px}
.reviewSocial,.reviewLink,.reviewLink strong{display:block}
.reviewSocial i{width:22px}
.reviewLink{font-size:13px;color:#536474}
.reviewLink strong{font-size:15px;color:#15273a}
.reviewLink+.reviewLink,.reviewSocial+.reviewSocial{margin-top:9px}


.editor .wrap .portraitEdit{padding-top:22px;margin-bottom:24px}
.editor .wrap input:not([type=file]),.editor .wrap textarea,.editor .wrap select{border-radius:15px;border:1px solid #dce0e5;background:#fcfcfd;transition:box-shadow .18s,border-color .18s}
.editor .wrap input:not([type=file]):focus,.editor .wrap textarea:focus,.editor .wrap select:focus{background:white;border-color:#66637a;box-shadow:0 0 0 3px #eeedf3;outline:none}
.noteIcon{color:#5f6071;font-size:13px;width:21px}
.tipSettings,.localInfo{margin:22px 0;padding:17px;border-block:1px solid #e1e3e8;text-align:left}
.tipSettings summary{cursor:pointer;font-weight:700;list-style:none}
.tipSettings summary i{margin-right:7px;color:#884753}
.tipSettings summary small{float:right;color:#675e79}
.tipSettings p,.localInfo{font-size:14px;line-height:1.55;color:#525662}
.tipSettings p{margin:12px 0}
.localInfo button,.skipPass{color:#434066;font-weight:650;text-decoration:underline;text-underline-offset:4px}
.skipPass{width:100%;min-height:48px;margin-top:8px;font-size:14px}
.thumbCtl{position:relative;cursor:pointer}
.editor .thumbCtl input[type=file]{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}
.thumbPick{display:grid;grid-template-columns:48px 1fr 19px;align-items:center;gap:12px;padding:13px;background:#f5f6f8;border-radius:16px;font-size:14px}
.thumbPick small{display:block;font-weight:400;color:#626674}
.thumbPick img,.thumbPick>i:first-child{width:48px;height:48px;object-fit:cover;background:white;border-radius:12px;display:grid;place-items:center;font-size:20px}
.thumbCtl:focus-within{outline:2px solid #66637a}
.editor .pageCheck button{grid-template-columns:69px minmax(0,1fr) 13px;padding:17px 5px;overflow-wrap:anywhere}
.editor .pageCheck .checkHero{background:#f5f5f7;padding:16px;border-radius:20px;border:0;margin-bottom:8px}
.editor .dashboard .dashboardActions{background:#f6f7f9;border:0;border-radius:20px;padding:8px}
.editor .dashboard .dashboardActions :is(a,button){border-radius:12px!important}

.editor .wrap .pictureWell{position:relative;overflow:visible;border:4px solid white;border-radius:26px;box-shadow:0 0 0 1px #dde1e6,0 12px 28px #1a233013;background:#edf0f4;transition:transform .25s}
.pictureWell:after{content:"↑";position:absolute;right:-7px;bottom:-6px;border:3px solid white;background:var(--toneInk);color:white;border-radius:13px;font:500 21px/36px system-ui;width:36px}
.editor .pictureWell img{border-radius:23px}
.pictureWell:hover{transform:translateY(-3px)}
.editor .supportIntro{display:grid;gap:4px;margin-top:28px;padding:19px 20px 0;background:var(--soft);border-radius:18px 18px 0 0;color:var(--toneInk)}
.supportIntro b{font-size:20px;letter-spacing:-.04em}.supportIntro span{font-size:14px}
.editor .tipSettings{margin-top:0;padding:16px 20px 20px;background:var(--soft);border:0;border-radius:0 0 18px 18px}
.editor .tipSettings summary{background:white;padding:14px 12px;border-radius:11px;font-size:14px;box-shadow:0 2px 4px #4c300707}
.tipSettings summary small:after{content:" ＋"}.tipSettings[open] summary small:after{content:" −"}
.dashSupport{display:flex;align-items:center;gap:10px;padding:14px;background:var(--soft);color:var(--toneInk);font-size:14px;border-radius:14px;margin:18px 0}
.dashSupport button{margin-left:auto;text-decoration:underline;text-underline-offset:3px;font-weight:650}
.editor .dashboard .dashboardActions{border-radius:14px;border:1px solid #e5e7eb;background:white;box-shadow:0 4px 14px #17213006}
.editor .dashboard .dashboardActions i{font-size:18px}
.editor .dashboardHead h1{font-size:clamp(30px,6vw,42px);letter-spacing:-.05em}
@media(max-width:370px){.editor .tipSettings summary small{display:none}}
.editor .accessBox .between .skipTop,.accessBox .between button.skipTop{font-size:14px;font-weight:650;color:var(--toneAccent);text-align:left;white-space:nowrap;width:auto;min-height:44px;padding:0 14px;border-radius:10px;background:var(--soft)}

@keyframes warmEnter{from{opacity:0;translate:0 10px}to{opacity:1;translate:none}}
@media(prefers-reduced-motion:no-preference){
:is(.editor,.fraame) :is(button,a,i,svg){transition-property:transform,background-color,box-shadow,scale,translate,color;transition-duration:.24s}
:is(.editor,.fraame) :is(button,a):active{scale:.97}
@media(hover:hover){:is(.editor,.fraame) :is(button,a):hover :is(i,svg){translate:0 -2px;scale:1.06}}
}

.editor{--heading:"Sora Variable",sans-serif;background:var(--surface);color:var(--toneInk)}
.editor .editorBg{height:385px;background:radial-gradient(ellipse at 78% -30%,var(--light),transparent 65%),linear-gradient(var(--soft),transparent)}
.editor .logo,.editor .stepBody h1{color:var(--toneInk);font-weight:800;letter-spacing:-.06em}
.editor .wrap .pictureWell{color:var(--toneAccent);background:var(--soft);box-shadow:0 0 0 1px var(--edge),0 8px 24px #65371513}
.editor .birth legend i{color:var(--toneAccent);margin-right:4px}
.editor .birth label{text-align:center}.editor .birth input{text-align:center}
.editor .birth input[aria-invalid=true]{border-color:#ae3726!important}
.editor .birth .clearDate{color:var(--toneAccent)}
.editor .restoreTrigger{border-color:var(--edge);background:var(--surface)}
.editor .wrap .primary{background:var(--toneInk)}
@media(prefers-reduced-motion:no-preference){
.editor .stepBody>:is(h1,p,.portraitEdit,label,.birth,.subsection,.supportIntro,.tipSettings),.editor header>*,.editor .dashboard>*{animation:warmEnter .48s backwards}
.editor .stepBody>:nth-child(2){animation-delay:60ms}.editor .stepBody>:nth-child(3){animation-delay:110ms}
.editor .stepBody>:nth-child(n+4){animation-delay:160ms}
.editor .stepBody :is(h3,legend,label,button) i{animation:warmEnter .5s .18s backwards}
.editor .wrap .birth input:focus{translate:0 -2px}
}
@media(prefers-reduced-motion:reduce){.editor *{animation:none!important;transition:none!important}}


#__next .editor .portraitEdit.photoFrame{margin:20px 0 24px;padding:16px;gap:18px;border:1px solid var(--edge);border-radius:24px;background:var(--surface);display:flex;flex-direction:row;text-align:left}
#__next .editor .photoFrame button.pictureWell{width:clamp(100px,28vw,142px);border:1.5px dashed var(--toneAccent);background:var(--soft);border-radius:18px;color:var(--toneAccent)}
#__next .editor .photoFrame button.pictureWell:has(img){border:0;box-shadow:0 0 0 3px white,0 4px 14px #172c4614}
#__next .editor .photoFrame .pictureWell img{position:absolute;inset:0}
#__next .editor .photoFrame .picActions{justify-content:flex-start;align-items:center;gap:6px}
#__next .editor .photoFrame .picActions button{min-height:42px;padding:8px 14px;font-size:14px;border-radius:12px}
#__next .editor .photoFrame .picActions button:first-child{background:var(--toneInk,#142d44);color:white}
#__next .editor .photoFrame .picActions button+button{padding-inline:5px}
#__next .editor .photoFrame button:focus-visible{outline:3px solid var(--toneAccent);outline-offset:3px}
@media(max-width:365px){#__next .editor .portraitEdit.photoFrame{flex-direction:column;text-align:center;gap:10px}#__next .editor .photoFrame .picActions{justify-content:center}}
`;
