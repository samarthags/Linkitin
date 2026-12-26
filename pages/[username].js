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
  const [, role, roleIcon] = roleInfo(u.interests?.role);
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
    .map(([k, v]) => [PLAT[k][3], socialUrl(k, v), PLAT[k][0]])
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
  const cv = links.find((l) => /\b(cv|resume)\b|résumé/i.test(l.title));
  const primary = links.find((l) => l !== cv) || cv;
  const cards = links.filter((l) => l !== primary);
  const shown = cards.filter((l) =>
    (l.title + " " + host(l.url))
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  const songAvailable = /^[a-zA-Z0-9]+$/.test(u.favSongTrackId || "");
  const greeting =
    u.greeting &&
    clock &&
    "Good " + (hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening");
  const photo = !!u.avatar && !failed;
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
            <div className={photo ? "cover" : "cover initial"}>
              {photo ? (
                <>
                  <img
                    className="ambient"
                    src={u.avatar}
                    alt=""
                    aria-hidden="true"
                  />
                  <img
                    className="original"
                    src={u.avatar}
                    alt={name}
                    onError={() => fail(true)}
                    fetchPriority="high"
                  />
                </>
              ) : (
                <b>{Array.from(name.trim())[0]}</b>
              )}
            </div>
            <nav className="shortcuts" aria-label="Profile shortcuts">
              <button onClick={() => copy(email ? email.slice(7) : url)}>
                <i className="far fa-copy" aria-hidden="true" />
                {copied ? "Copied" : email ? "Copy email" : "Copy link"}
              </button>
              {cv && (
                <a {...external(cv.url)}>
                  CV <Icon id="arrow" />
                </a>
              )}
              <button
                className="shareTop"
                onClick={open}
                aria-label="Share profile"
              >
                <Icon id="share" />
              </button>
            </nav>
            <div className="identity">
              <h1>{name}</h1>
              <div className="badges">
                {role && (
                  <span className="role">
                    <i className={"fas fa-" + roleIcon} aria-hidden="true" />
                    {role}
                  </span>
                )}
                {u.location && (
                  <span>
                    <i className="fas fa-location-dot" aria-hidden="true" />
                    {u.location}
                  </span>
                )}
                {age && (
                  <span>
                    <i className="fas fa-cake-candles" aria-hidden="true" />
                    {age}
                  </span>
                )}
                {Number.isFinite(score?.score) && (
                  <span
                    title={"Itin score · " + score.tier}
                    aria-label={score.score + " Itin points"}
                  >
                    <i className="fas fa-bolt" aria-hidden="true" />
                    {score.score.toLocaleString("en-US")}
                  </span>
                )}
              </div>
              {bio && <p className="introBio">{bio}</p>}
              {primary ? (
                <a className="action" {...external(primary.url)}>
                  {primary.title || host(primary.url)} <Icon id="arrow" />
                </a>
              ) : (
                <a className="action" href="#contact">
                  Get in touch <Icon id="arrow" />
                </a>
              )}
            </div>
          </header>
          {!!socials.length && (
            <nav className="socialBar" aria-label="Social profiles">
              {socials.map(([label, href, icon]) => (
                <a
                  key={label}
                  aria-label={label}
                  title={label}
                  {...external(href)}
                >
                  <i className={icon} aria-hidden="true" />
                </a>
              ))}
            </nav>
          )}
        </div>
        {(cards.length > 0 || songAvailable) && (
          <section className="work">
            {cards.length > 0 && (
              <>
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
                <div
                  className="tiles"
                  style={{ "--count": Math.min(4, shown.length) || 1 }}
                >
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
                        {l.start && l.end
                          ? " · " + l.start + " – " + l.end
                          : ""}
                      </small>
                    </a>
                  ))}
                </div>
              </>
            )}
            {songAvailable && (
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
        )}
        <footer id="contact">
          {greeting && <p className="greeting">{greeting}</p>}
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
            {contacts.length ? "Let’s get in touch." : "Share this profile."}
          </h2>
          <div className="reach">
            {contacts.map(([label, href, icon]) => (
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
.intro{text-align:center;background:#f2f1ef;position:relative;padding-bottom:48px}
.cover{height:48vh;height:clamp(295px,49svh,550px);position:relative;overflow:hidden;mask-image:linear-gradient(#000 52%,rgba(0,0,0,.84) 67%,transparent 100%);-webkit-mask-image:linear-gradient(#000 52%,rgba(0,0,0,.84) 67%,transparent 100%)}
.cover img{width:100%;height:100%;position:absolute;inset:0;object-fit:cover;object-position:center 32%}
.cover .ambient{display:none}
.cover.initial{height:220px;display:grid;place-items:center;background:#e7e6e2}
.initial b{color:#333;font:600 84px/1 'Plus Jakarta Sans Variable',sans-serif}
.shortcuts,.shortcuts button,.shortcuts a,.reach,.end,.end button,.socialBar,.badges,.badges span{display:flex;align-items:center}
.shortcuts{position:absolute;left:4%;right:4%;top:26px;gap:8px}
.shortcuts button,.shortcuts a{gap:8px;padding:0 18px;min-height:44px;font-size:13px;letter-spacing:-.02em;font-weight:600;background:white;color:#1f1f1e;border-radius:50px;box-shadow:0 2px 12px #0000000b}
.shortcuts svg{width:15px;height:15px}
.shortcuts .shareTop{margin-left:auto;justify-content:center;width:44px;padding:0}
.shareTop svg{width:20px;height:20px;stroke-width:1.7px}
.identity{position:relative;margin:-50px auto 0;padding-inline:5%;max-width:860px;animation:rise .55s ease-out}
.identity h1{font-size:clamp(38px,8.7vw,62px);font-weight:650;line-height:1.16;letter-spacing:-.055em;margin:0 0 17px}
.badges{justify-content:center;gap:9px;flex-wrap:wrap;margin:0 auto}
.badges span{font-size:13px;gap:6px;font-weight:550;padding:6px 13px;border-radius:24px;border:1px solid #d5d4d1;color:#343433;max-width:100%;line-height:1.35}
.badges .role{background:white;border-color:white;color:#151515;font-weight:650}
.badges i{font-size:.92em}
.badges:not(:empty){margin-bottom:21px}
.introBio{max-width:48ch;margin:22px auto 28px;font-size:clamp(17px,1.5vw,21px);letter-spacing:-.018em;line-height:1.55;color:#474643;text-wrap:pretty;white-space:pre-line}
.socialBar{justify-content:center;flex-wrap:wrap;gap:8px 24px;max-width:990px;margin:auto;padding:40px 24px}
.socialBar a{display:grid;place-items:center;width:46px;height:46px;font-size:26px;line-height:1;color:#191918;border-radius:50%}
.socialBar a:hover,.socialBar a:focus-visible{opacity:1;background:#f2f1ef;transform:translateY(-3px)}
.socialBar a:active{transform:scale(.94)}
.rule span{display:inline-block;position:absolute;background:white;border-radius:40px;transform:rotate(-10deg);font-size:13px;font-weight:600;line-height:1.3}
.end{justify-content:space-between;gap:20px;font-size:14px}
@media(min-width:680px){
.cover .ambient{display:block;filter:blur(32px) saturate(.45);transform:scale(1.2);opacity:.65}
.cover .original{max-width:790px;margin:auto;mask-image:linear-gradient(90deg,transparent,black 22%,black 78%,transparent);-webkit-mask-image:linear-gradient(90deg,transparent,black 22%,black 78%,transparent)}
}
.folio h1,.folio h2{font-family:"Plus Jakarta Sans Variable",sans-serif;text-align:center;letter-spacing:-.036em;text-wrap:balance;font-weight:570;line-height:1.24}
.folio .action{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:56px;min-width:171px;padding:13px 28px;border-radius:50px;background:#222;color:#fff;font-size:13px;font-weight:550;max-width:100%}
.action svg,.end svg{width:16px;height:16px;flex:none}
.folio .action:hover{transform:translateY(-3px);opacity:1}
.work{width:min(80%,980px);margin:auto;padding:20px 0 86px}
.work h2{font-size:clamp(28px,2.35vw,35px);max-width:18em;margin:auto;line-height:1.45}
.rule{position:relative;display:grid;place-items:center;border-top:1px solid #deddda;margin:clamp(65px,5vw,78px) 0}
.rule span{padding:12px 36px}
.tiles{display:grid;grid-template-columns:repeat(var(--count),minmax(0,1fr));gap:44px 6%}
.tiles a{min-width:0;font-size:16px;animation:rise .5s both}
.tiles a:only-child{text-align:center}.tiles a:only-child svg,.tiles a:only-child img{margin-inline:auto}.tiles a:hover{opacity:.65} .tiles a:hover svg{translate:0 -3px}.tiles svg{transition:translate .25s}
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
.greeting{font-size:15px;color:#686765;margin:0 0 20px}.folio footer h2{font-size:clamp(32px,4vw,56px);max-width:10em;margin:0 auto 32px}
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
.folio{--curve:clamp(40px,13vw,70px)}
.intro{padding-bottom:36px}
.folio .action{min-height:51px;min-width:150px}
.socialBar{padding:21px 14px 25px;gap:3px 5px}
.socialBar a{font-size:23px}
.socialBar:has(a:nth-child(7)):not(:has(a:nth-child(11))){max-width:285px;column-gap:14px}
.socialBar:has(a:nth-child(9)):not(:has(a:nth-child(11))){max-width:325px}
.identity .introBio{font-size:16px;line-height:1.57;margin:18px auto 22px}
.badges{gap:6px}
.badges span{font-size:12px;padding:6px 10px}
.shortcuts{top:max(14px,env(safe-area-inset-top));left:15px;right:15px}
.tiles{justify-content:center}
.work{width:88%;padding:1px 0 54px}
.work h2{font-size:clamp(22px,6vw,29px);max-width:24ch}
.rule{margin:50px 0 48px}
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
