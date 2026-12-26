import Head from "next/head";
import { useEffect, useRef, useState } from "react";
import client from "../lib/mongodb";
import { publicUser } from "../lib/publicUser";
import { PLAT, socialUrl, roleInfo, visibleLink } from "../lib/design";
import QR from "../components/QR";

function symbol(l) {
  const t = l.title + " " + l.icon;
  if (/shop|buy|order|bag|store/i.test(t)) return "bag";
  if (/code|development|developer|web/i.test(t)) return "code";
  if (/video|youtube|watch|edit|film/i.test(t)) return "film";
  if (/ux|ui|design|art|portfolio|photography|project/i.test(t))
    return "design";
  if (/music|podcast|listen/i.test(t)) return "note";
  if (/contact|mail/i.test(t)) return "mail";
  return "link";
}
const paths = {
  mail: "M2 5h20v14H2zM2 5l10 8L22 5",
  code: "M2 4h20v16H2zM2 8h20M9 11l-3 3 3 3m6-6 3 3-3 3m-2-7-2 8",
  design: "M2 3h20v18H2zM5 6h9v12H5zM17 6h2m-2 4h2m-2 4h2M6 7l7 10M13 7 6 17",
  film: "M2 4h20v16H2zM2 8h20M5 4l3 4m3-4 3 4m3-4 3 4m-10 3 5 3-5 3z",
  share: "M12 15V2m-5 5 5-5 5 5M5 10H3v11h18V10h-2",
  arrow: "M5 19 19 5M6 5h13v13",
  bag: "M4 8h16l1 13H3L4 8Zm5 2V6a3 3 0 0 1 6 0v4",
  link: "M9 15l6-6m-5-3 2-2a5.7 5.7 0 0 1 8 8l-2 2M6 10l-2 2a5.7 5.7 0 0 0 8 8l2-2",
  play: "M7 4v16l12-8Z",
  close: "M5 5l14 14M5 19 19 5",
  note: "M9 17V5l11-2v12M9 17a3 3 0 1 1-6 0 3 3 0 0 1 6 0M20 15a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
  pin: "M12 22S4 14 4 10a8 8 0 1 1 16 0c0 4-8 12-8 12Zm3-12a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
};
function Icon({ id }) {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[id]} />
    </svg>
  );
}
function host(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "") || "Contact";
  } catch {
    return "";
  }
}
function ageOf(dob, d) {
  if (!dob || !d) return "";
  const b = new Date(dob + "T00:00:00");
  const years =
    d.getFullYear() -
    b.getFullYear() -
    Number(
      d.getMonth() < b.getMonth() ||
        (d.getMonth() === b.getMonth() && d.getDate() < b.getDate()),
    );
  return years > 0 ? years + " yrs" : "";
}

export default function Profile({ user: u, url }) {
  const [clock, setClock] = useState(null);
  const [query, search] = useState("");
  const [player, toggle] = useState(false);
  const [failed, fail] = useState(false);
  const [message, say] = useState("");
  const [score, setScore] = useState(null);
  const dialog = useRef(null);
  const name = u.name || u.username;
  const bio = u.aboutme || "";
  const role = roleInfo(u.interests?.role)[1];
  const track = (event) =>
    fetch("/api/track", {
      method: "POST",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: u.username, event }),
    }).catch(() => {});

  useEffect(() => {
    const mq = matchMedia("(max-width:767px)");
    const update = () => setClock({ date: new Date(), small: mq.matches });
    update();
    mq.addEventListener("change", update);
    const timer = setInterval(update, 15000);
    const controller = new AbortController();
    track("view")
      .then(() =>
        fetch("/api/itin-score?username=" + encodeURIComponent(u.username), {
          signal: controller.signal,
        }),
      )
      .then((r) => (r.ok ? r.json() : null))
      .then(setScore)
      .catch(() => {});
    return () => {
      clearInterval(timer);
      mq.removeEventListener("change", update);
      controller.abort();
    };
  }, [u.username]);

  const hour = clock?.date.getHours();
  const age = ageOf(u.dob, clock?.date);
  const socials = Object.entries(u.socialProfiles || {})
    .filter(
      ([k, v]) => Object.hasOwn(PLAT, k) && typeof v === "string" && v.trim(),
    )
    .map(([k, v]) => [PLAT[k][3], socialUrl(k, v)])
    .filter(([, v]) => /^(https?:\/\/|mailto:|tel:)/i.test(v));
  const links = (u.links || []).filter(
    (l) =>
      l &&
      /^(https?:\/\/|mailto:|tel:)/i.test(l.url) &&
      visibleLink(l, clock?.date, clock?.small),
  );
  const [copyValue, setCopyValue] = useState(url);
  const [copied, setCopied] = useState(false);
  const email = socials.find(([label]) => label === "Email")?.[1];
  const contacts = socials.filter(([k]) => ["Email", "WhatsApp"].includes(k));
  const networks = socials.filter(([k]) => !["Email", "WhatsApp"].includes(k));
  const cv = links.find((l) => /\b(cv|resume)\b|résumé/i.test(l.title));
  const primary = links.find((l) => l !== cv) || cv;
  const cards = links.filter((l) => l !== primary);
  const shown = cards.filter((l) =>
    (l.title + " " + host(l.url))
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  const headline =
    bio.trim().match(/^.{1,84}?[.!?](?=\s|$)/)?.[0] ||
    (bio.length <= 85 && bio.trim()) ||
    name;
  const rest = bio.startsWith(headline)
    ? bio.slice(headline.length).trim()
    : bio.trim();
  const subheading =
    rest ||
    (role
      ? name + " · " + role
      : cards.length
        ? "More from " + name
        : "Connect with " + name);
  const details = [
    u.greeting &&
      clock &&
      "Good " + (hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening"),
    rest && role,
    u.location,
    age,
    score?.score > 0 && score.score + " Itin",
  ].filter(Boolean);
  const external = (href) => ({
    href,
    target: "_blank",
    rel: "noopener noreferrer",
    onClick: () => track("link_click"),
  });
  const open = () => {
    setCopyValue(url);
    say("");
    dialog.current.showModal();
  };
  const title = name + " · Linkitin";
  const desc =
    bio.slice(0, 155) ||
    [name, role, u.location, "Links and socials"].filter(Boolean).join(" · ");
  const schema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url,
    mainEntity: {
      "@type": "Person",
      name,
      url,
      description: desc,
      image: u.avatar || undefined,
      sameAs: socials.map(([, v]) => v).filter((v) => v.startsWith("https://")),
    },
  };
  async function copy(value = url) {
    try {
      await navigator.clipboard.writeText(value);
      say("Copied");
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
      if (value === url) track("share");
    } catch {
      if (!dialog.current.open) open();
      const field = dialog.current.querySelector("input");
      setCopyValue(value);
      field.value = value;
      field.focus();
      field.select();
      say("Select Copy on your device.");
    }
  }
  async function share() {
    try {
      await navigator.share({ title, url });
      track("share");
    } catch (e) {
      if (e.name !== "AbortError") await copy();
    }
  }
  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content={desc} />
        <link rel="canonical" href={url} />
        <link rel="icon" href="/icon.png" />
        <meta property="og:type" content="profile" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={desc} />
        <meta property="og:url" content={url} />
        <meta
          property="og:image"
          content={u.avatar || "https://linkitin.site/og-image.png"}
        />
        <meta name="twitter:card" content="summary_large_image" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
          }}
        />
        <style>{css}</style>
      </Head>
      <main className="folio">
        <div className="paper">
          <header className="intro">
            <nav className="topline" aria-label="Profile shortcuts">
              <div>
                {email && <a href={email}>{email.slice(7)}</a>}
                <button onClick={() => copy(email ? email.slice(7) : url)}>
                  {copied ? "Copied" : "Copy"}
                </button>
                {cv ? (
                  <a className="cv" {...external(cv.url)}>
                    CV
                  </a>
                ) : (
                  <button onClick={open}>Share</button>
                )}
              </div>
              <div>
                {networks.slice(0, 3).map(([label, href]) => (
                  <a key={label} {...external(href)}>
                    {label}
                  </a>
                ))}
              </div>
            </nav>
            <div className="portrait">
              {u.avatar && !failed ? (
                <img alt={name} src={u.avatar} onError={() => fail(true)} />
              ) : (
                <b>{name.charAt(0)}</b>
              )}
              <span>
                {name} <em>👋🏻</em>
              </span>
            </div>
            <h1>{headline}</h1>
            {primary ? (
              <a className="action" {...external(primary.url)}>
                {primary.title || host(primary.url)} <Icon id="arrow" />
              </a>
            ) : (
              <a className="action" href="#contact">
                Get in touch <Icon id="arrow" />
              </a>
            )}
          </header>
          {!!networks.length && (
            <nav className="brands" aria-label="Social profiles">
              {networks.map(([label, href]) => (
                <a key={label} {...external(href)}>
                  {label}
                </a>
              ))}
            </nav>
          )}
        </div>
        <section className="work">
          <h2>{subheading}</h2>
          <div className="rule">
            <span>
              {cards.length
                ? cards.some((l) =>
                    /design|development|consult|edit|service|booking|ux|ui/i.test(
                      l.title,
                    ),
                  )
                  ? "Services"
                  : "Links"
                : "About"}
            </span>
          </div>
          {cards.length > 4 && (
            <input
              type="search"
              placeholder="Find a link"
              aria-label="Find a link"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          )}
          {cards.length > 0 && !shown.length && (
            <p role="status">No matching links.</p>
          )}
          <div className="tiles">
            {shown.map((l, i) => (
              <a key={l.id || i} {...external(l.url)}>
                {/^https:\/\//i.test(l.icon) ? (
                  <img src={l.icon} alt="" />
                ) : (
                  <Icon id={symbol(l)} />
                )}
                <b>{l.title || host(l.url)}</b>
                <small>
                  {host(l.url)}
                  {l.start && l.end ? " · " + l.start + " – " + l.end : ""}
                </small>
              </a>
            ))}
          </div>
          {!!details.length && (
            <p className="details">{details.join("   /   ")}</p>
          )}
          {/^[a-zA-Z0-9]+$/.test(u.favSongTrackId || "") && (
            <>
              <button
                className="song"
                aria-expanded={player}
                onClick={() => {
                  if (!player) track("spotify_play");
                  toggle(!player);
                }}
              >
                {u.favSongImage ? (
                  <img src={u.favSongImage} alt="" />
                ) : (
                  <Icon id="note" />
                )}
                <span>
                  {u.favSong || "Favourite song"}
                  <small>{u.favArtist || "Spotify"}</small>
                </span>
                <Icon id={player ? "close" : "play"} />
              </button>
              {player && (
                <iframe
                  title="Spotify player"
                  src={
                    "https://open.spotify.com/embed/track/" + u.favSongTrackId
                  }
                  allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                />
              )}
            </>
          )}
        </section>
        <footer id="contact">
          <div className="hands">
            <svg
              width="76"
              height="52"
              viewBox="0 0 90 54"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinejoin="round"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M2 11h14v26H2zM16 15l13-3 14 5m-27 15 14 7 16 10q5 2 6-3l-10-7m10 7q6 2 6-4l-12-8m12 8q6 2 6-4L51 29m13 9q6-1 4-5L48 19l-8 2q-8 10-14 5l12-12 13-4 22 5v18l-5 1" />
              <path
                d="M22 40q-4-3 3-8 6-2 4 4l-4 4q-2 1-3 0zm5 2q-2-2 4-7 5-1 4 4l-4 4q-3 2-4-1zm6 3q-2-2 4-7 5 0 3 5l-3 3q-3 2-4-1zm6 3q-2-2 3-6 5 0 3 4l-3 3q-2 1-3-1z"
                fill="#fff"
              />
              <path d="M74 10h14v28H74z" fill="currentColor" />
            </svg>
          </div>
          <h2>
            {contacts.length
              ? "Tell me about your next project."
              : "Share this profile."}
          </h2>
          <div className="reach">
            {contacts.map(([label, href]) => (
              <a key={label} className="action" {...external(href)}>
                {label === "Email" ? (
                  <>
                    <Icon id="mail" /> Email me
                  </>
                ) : (
                  label
                )}
              </a>
            ))}
            {!contacts.length && (
              <button className="action" onClick={open}>
                Share <Icon id="share" />
              </button>
            )}
          </div>
          <div className="end">
            <a href="/">Linkitin</a>
            <button onClick={open}>
              Share profile <Icon id="share" />
            </button>
          </div>
        </footer>
        <dialog ref={dialog} aria-label="Share profile">
          <button aria-label="Close" onClick={() => dialog.current.close()}>
            <Icon id="close" />
          </button>
          <h2>Share profile</h2>
          <input
            readOnly
            aria-label="Profile URL"
            value={copyValue}
            onFocus={(e) => e.target.select()}
          />
          <div>
            <button onClick={() => copy(copyValue)}>Copy link</button>
            {clock && typeof navigator !== "undefined" && navigator.share && (
              <button onClick={share}>Share</button>
            )}
          </div>
          <small role="status">{message}</small>
          <details>
            <summary>QR code</summary>
            <QR url={url} mood={u.mood} />
          </details>
        </dialog>
      </main>
    </>
  );
}

export async function getServerSideProps({ params }) {
  const username = params.username.toLowerCase();
  const fields =
    "username name avatar aboutme location dob interests.role socialProfiles links favSong favSongImage favSongTrackId favArtist greeting mood";
  const projection = {
    _id: 0,
    ...Object.fromEntries(fields.split(" ").map((k) => [k, 1])),
  };
  const db = (await client).db(process.env.DB_NAME);
  const user = await db
    .collection("users")
    .findOne(publicUser(username), { projection });
  if (!user) return { notFound: true };
  user.interests = { role: user.interests?.role || "" };
  const base = (
    process.env.NEXT_PUBLIC_BASE_URL || "https://linkitin.site"
  ).replace(/\/$/, "");
  return {
    props: {
      user: JSON.parse(JSON.stringify(user)),
      url: base + "/" + encodeURIComponent(username),
    },
  };
}

const css = `
body{margin:0;background:#d7d6d3}
.folio,.folio *{box-sizing:border-box}
.folio{--curve:clamp(66px,8.7vw,130px);position:relative;isolation:isolate;margin:0 auto;max-width:1440px;background:#f3f2f0;color:#1a1918;font:15px/1.45 "DM Sans Variable",sans-serif;overflow-wrap:anywhere;-webkit-font-smoothing:antialiased}
.folio:after{content:"";pointer-events:none;position:absolute;inset:0;z-index:3;opacity:.075;background:url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.88' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Cpath filter='url(%23n)' opacity='.96' d='M0 0h180v180H0z'/%3E%3C/svg%3E");mix-blend-mode:multiply}
.folio a,.folio button{font:inherit;color:inherit;text-decoration:none;cursor:pointer;transition:opacity .2s,transform .25s}
.folio button{border:0;background:none;padding:0}
.folio a:hover,.folio button:hover{opacity:.72}
.folio :focus-visible{outline:2px solid #585550;outline-offset:4px}
.paper,.intro{border-radius:0 0 var(--curve) var(--curve)}
.paper,.folio footer{background:#fff}
.intro{text-align:center;background:#f1f0ee;padding:clamp(40px,3.7vw,54px) 6% clamp(84px,7.8vw,115px)}
.topline,.topline>div,.reach,.end,.end button{display:flex;align-items:center}
.topline,.end{justify-content:space-between;gap:20px;font-size:clamp(12px,1vw,14px)}
.topline>div{gap:12px;min-width:0}
.topline>div:first-child>a:first-child{max-width:23vw}
.topline>div+div a+a:before{content:"/";margin-right:12px;color:#7b7975}
.topline button,.topline .cv{min-width:96px;background:white;padding:12px 20px;border-radius:40px;font-weight:600}
.portrait{width:clamp(106px,8.6vw,124px);aspect-ratio:1;position:relative;margin:clamp(68px,5.7vw,82px) auto 0;animation:rise .55s both}
.portrait img,.portrait>b{width:100%;height:100%;display:grid;place-items:center;border-radius:50%;border:4px solid white;object-fit:cover;filter:grayscale(1);background:#dfdedb;font-size:48px}
.portrait span,.rule span{display:inline-block;position:absolute;background:white;border-radius:40px;transform:rotate(-10deg);font-size:clamp(10px,.86vw,13px);font-weight:600;padding:11px 16px;line-height:1.3}
.portrait span{top:22%;left:81%;width:max-content;max-width:min(32vw,210px);animation:tag .5s .28s both}
.portrait em{font-style:normal}
.folio h1,.folio h2{font-family:"Plus Jakarta Sans Variable",sans-serif;text-align:center;letter-spacing:-.036em;text-wrap:balance;font-weight:570;line-height:1.24}
.folio h1{font-size:clamp(38px,3.6vw,54px);max-width:10.6em;margin:clamp(28px,2.5vw,38px) auto;animation:rise .55s .08s both}
.folio .action{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:56px;min-width:171px;padding:13px 28px;border-radius:50px;background:#222;color:#fff;font-size:13px;font-weight:550;max-width:100%}
.action svg,.end svg{width:16px;height:16px;flex:none}
.folio .action:hover{transform:translateY(-3px);opacity:1;background:#393836}
.brands{display:flex;align-items:center;justify-content:space-evenly;gap:30px;overflow-x:auto;padding:clamp(74px,8vw,112px) 6%;scrollbar-width:none;scroll-snap-type:x proximity}
.brands a{font-size:clamp(19px,1.8vw,27px);white-space:nowrap;letter-spacing:-.055em;font-weight:750;scroll-snap-align:center}
.brands a:nth-child(3n+2){font-weight:500;letter-spacing:-.035em}
.brands a:nth-child(3n){font-family:Georgia,serif;font-style:italic}
.work{width:min(68%,980px);margin:auto;padding:clamp(86px,7.3vw,106px) 0}
.work h2{font-size:clamp(28px,2.35vw,35px);max-width:18em;margin:auto;line-height:1.45}
.rule{position:relative;display:grid;place-items:center;border-top:1px solid #deddda;margin:clamp(65px,5vw,78px) 0}
.rule span{padding:12px 36px}
.tiles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:44px 6%}
.tiles a{min-width:0;font-size:16px;animation:rise .5s both}
.tiles a:hover{opacity:.65} .tiles a:hover svg{translate:0 -3px}.tiles svg{transition:translate .25s}
.tiles svg,.tiles img{display:block;width:32px;height:32px;object-fit:cover;margin-bottom:22px}
.tiles b{font-weight:600;letter-spacing:-.03em}
.folio small{display:block;color:#565553;font-size:13px;line-height:1.48;margin-top:12px}
.details{text-align:center;margin:42px 0 0;color:#676661;font-size:13px;white-space:pre-wrap}
.folio .song{margin:36px auto 0;display:flex;align-items:center;gap:16px;width:min(100%,440px);text-align:left;border-top:1px solid #dcdad7;padding:22px 0 0}
.song img{width:48px;height:48px;object-fit:cover;border-radius:6px;filter:grayscale(1)}
.song span{flex:1;min-width:0}
.song small{margin:2px 0}
.folio iframe{width:min(100%,440px);height:152px;display:block;margin:22px auto 0;border:0}
.folio footer{text-align:center;border-radius:var(--curve) var(--curve) 0 0;padding:clamp(55px,6vw,90px) 6% 26px}
.hands{width:118px;height:118px;display:grid;place-items:center;border-radius:50%;background:#f5f4f2;margin:0 auto 30px}
.folio footer h2{font-size:clamp(32px,4vw,56px);max-width:10em;margin:0 auto 32px}
.reach{justify-content:center;gap:12px;flex-wrap:wrap}
.reach .action+.action{background:white;border:1px solid #ddd;color:#222}
.end{border-top:1px solid #e5e4e1;margin-top:72px;padding-top:25px}
.end button{gap:9px}
.folio dialog{margin:auto;padding:28px;background:#fff;color:#222;border:0;border-radius:26px;width:min(90vw,390px);max-height:88svh}
.folio dialog>button{position:absolute;top:18px;right:18px;padding:5px}
.folio dialog::backdrop{background:#0006}
.folio input{box-sizing:border-box;width:100%;font:inherit;font-size:16px;background:white;border:1px solid #ddd;border-radius:22px;padding:12px 18px;margin-bottom:22px}
.folio dialog>div{display:flex;gap:12px}
.folio dialog>div button{flex:1;border-radius:25px;padding:12px;background:#222;color:white}
.folio summary{cursor:pointer;padding:12px 0}
@keyframes rise{from{opacity:0;translate:0 9px}to{opacity:1;translate:0 0}}
@keyframes tag{from{opacity:0;transform:rotate(0) scale(.84)}to{opacity:1;transform:rotate(-10deg)}}
@media(min-width:1441px){.folio{margin:5vh auto;border:2px solid white;border-radius:90px;overflow:hidden}}
@media(max-width:767px){
.folio{--curve:clamp(58px,19vw,84px)}
.topline{display:none}
.intro{padding:clamp(45px,13vw,60px) 7% clamp(68px,21vw,92px)}
.portrait{width:clamp(96px,30vw,122px);margin:0 auto}
.portrait span{max-width:29vw;font-size:10px;padding:10px 12px}
.folio h1{font-size:clamp(27px,8vw,38px);margin:26px auto 39px;max-width:10.6em;line-height:1.29}
.brands{padding:clamp(76px,24vw,103px) 7%;gap:0}
.brands a{flex:0 0 50%;text-align:center;font-size:clamp(18px,5vw,24px)}
.brands a:only-child{flex-basis:100%}
.work{width:90%;padding:clamp(64px,18vw,84px) 0}
.work h2{font-size:clamp(22px,6vw,29px);max-width:24ch}
.rule{margin:60px 0 74px}
.tiles{grid-template-columns:repeat(2,minmax(0,1fr));gap:35px 8%}
.tiles a:only-child{grid-column:1/-1;text-align:center}
.tiles a:only-child svg,.tiles a:only-child img{margin-inline:auto}
.tiles svg,.tiles img{margin-bottom:20px}
.tiles b{font-size:16px}
.reach .action{min-width:113px;padding:12px 17px;font-size:12px}
.end{margin-top:55px}
}
@media(prefers-reduced-motion:reduce){.folio *{animation:none!important;transition:none!important}}

`;
