import Head from "next/head";
import { useEffect, useRef, useState } from "react";

import client from "../lib/mongodb";
import { publicUser } from "../lib/publicUser";

import {
  PLAT,
  socialUrl,
  roleInfo,
  moods,
  visibleLink,
} from "../lib/design";

import QR from "../components/QR";

const paths = {
  share:
    "M12 15V2m-5 5 5-5 5 5M5 10H3v11h18V10h-2",

  arrow:
    "M5 19 19 5M6 5h13v13",

  bag:
    "M4 8h16l1 13H3L4 8Zm5 2V6a3 3 0 0 1 6 0v4",

  link:
    "M9 15l6-6m-5-3 2-2a5.7 5.7 0 0 1 8 8l-2 2M6 10l-2 2a5.7 5.7 0 0 0 8 8l2-2",

  play:
    "M7 4v16l12-8Z",

  close:
    "M5 5l14 14M5 19 19 5",

  note:
    "M9 17V5l11-2v12M9 17a3 3 0 1 1-6 0 3 3 0 0 1 6 0M20 15a3 3 0 1 1-6 0 3 3 0 0 1 6 0",

  pin:
    "M12 22S4 14 4 10a8 8 0 1 1 16 0c0 4-8 12-8 12Zm3-12a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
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
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[id]} />
    </svg>
  );
}

function host(url) {
  try {
    return (
      new URL(url).hostname.replace(/^www\./, "") ||
      "Contact"
    );
  } catch {
    return "";
  }
}

function ageOf(dob, date) {
  if (!dob || !date) return "";

  const birthday = new Date(
    dob + "T00:00:00"
  );

  const years =
    date.getFullYear() -
    birthday.getFullYear() -
    Number(
      date.getMonth() < birthday.getMonth() ||
        (
          date.getMonth() === birthday.getMonth() &&
          date.getDate() < birthday.getDate()
        )
    );

  return years > 0 ? years + " yrs" : "";
}

export default function Profile({
  user: u,
  url,
}) {
  const [clock, setClock] = useState(null);

  const [query, search] = useState("");

  const [player, toggle] = useState(false);

  const [failed, fail] = useState(false);

  const [message, say] = useState("");

  const [score, setScore] = useState(null);

  const dialog = useRef(null);

  const name = u.name || u.username;

  const bio = u.aboutme || "";

  const role = roleInfo(
    u.interests?.role
  )[1];

  const track = (event) =>
    fetch("/api/track", {
      method: "POST",

      keepalive: true,

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        username: u.username,
        event,
      }),
    }).catch(() => {});

  useEffect(() => {
    const mq = window.matchMedia(
      "(max-width:767px)"
    );

    const update = () =>
      setClock({
        date: new Date(),
        small: mq.matches,
      });

    update();

    mq.addEventListener("change", update);

    const timer = setInterval(
      update,
      15000
    );

    const controller = new AbortController();

    track("view")
      .then(() =>
        fetch(
          "/api/itin-score?username=" +
            encodeURIComponent(u.username),
          {
            signal: controller.signal,
          }
        )
      )
      .then((response) =>
        response.ok
          ? response.json()
          : null
      )
      .then(setScore)
      .catch(() => {});

    return () => {
      clearInterval(timer);

      mq.removeEventListener(
        "change",
        update
      );

      controller.abort();
    };
  }, [u.username]);

  const hour = clock?.date.getHours();

  const age = ageOf(
    u.dob,
    clock?.date
  );

  const socials = Object.entries(
    u.socialProfiles || {}
  )
    .filter(
      ([key, value]) =>
        Object.hasOwn(PLAT, key) &&
        typeof value === "string" &&
        value.trim()
    )
    .map(([key, value]) => [
      PLAT[key][3],
      socialUrl(key, value),
    ])
    .filter(([, value]) =>
      /^(https?:\/\/|mailto:|tel:)/i.test(
        value
      )
    );

  const links = (u.links || []).filter(
    (link) =>
      link &&
      /^(https?:\/\/|mailto:|tel:)/i.test(
        link.url
      ) &&
      visibleLink(
        link,
        clock?.date,
        clock?.small
      )
  );

  const shown = links.filter((link) =>
    (
      link.title +
      " " +
      host(link.url)
    )
      .toLowerCase()
      .includes(
        query.trim().toLowerCase()
      )
  );

  const title = name + " · Linkitin";

  const desc =
    bio.slice(0, 155) ||
    [
      name,
      role,
      u.location,
      "Links and socials",
    ]
      .filter(Boolean)
      .join(" · ");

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

      sameAs: socials
        .map(([, value]) => value)
        .filter((value) =>
          value.startsWith("https://")
        ),
    },
  };

  async function copy() {
    try {
      await navigator.clipboard.writeText(
        url
      );

      say("Link copied");

      track("share");
    } catch {
      dialog.current
        .querySelector("input")
        .select();

      say("Select Copy on your device.");
    }
  }

  async function share() {
    try {
      await navigator.share({
        title,
        url,
      });

      track("share");
    } catch (error) {
      if (error.name !== "AbortError") {
        await copy();
      }
    }
  }

  return (
    <>
      <Head>
        <title>{title}</title>

        <meta
          name="description"
          content={desc}
        />

        <link
          rel="canonical"
          href={url}
        />

        <link
          rel="icon"
          href="/icon.png"
        />

        <meta
          property="og:type"
          content="profile"
        />

        <meta
          property="og:title"
          content={title}
        />

        <meta
          property="og:description"
          content={desc}
        />

        <meta
          property="og:url"
          content={url}
        />

        <meta
          property="og:image"
          content={
            u.avatar ||
            "https://linkitin.site/og-image.png"
          }
        />

        <meta
          name="twitter:card"
          content="summary_large_image"
        />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(
              schema
            ).replace(/</g, "\\u003c"),
          }}
        />

        <style>{css}</style>
      </Head>

      <main
        className="folio"
        style={{
          "--tone":
            moods[u.mood]?.[2] ||
            "#403f3d",
        }}
      >
        <header>
          {u.avatar && !failed ? (
            <img
              src={u.avatar}
              alt={name}
              onError={() => fail(true)}
            />
          ) : (
            <strong>
              {name.slice(0, 1)}
            </strong>
          )}

          <button
            aria-label="Share profile"
            onClick={() => {
              say("");

              dialog.current.showModal();
            }}
          >
            <Icon id="share" />
          </button>
        </header>

        <article>
          {u.greeting && clock && (
            <small className="hello">
              Good{" "}
              {hour < 12
                ? "morning"
                : hour < 17
                ? "afternoon"
                : "evening"}
            </small>
          )}

          <h1>{name}</h1>

          <div className="facts">
            {role && (
              <b>{role}</b>
            )}

            {u.location && (
              <span>
                <Icon id="pin" />

                {u.location}
              </span>
            )}

            {age && (
              <span>{age}</span>
            )}

            {score?.score > 0 && (
              <span title={score.tier}>
                {score.score.toLocaleString(
                  "en-US"
                )}{" "}
                Itin
              </span>
            )}
          </div>

          {bio && (
            <p>{bio}</p>
          )}

          {!!socials.length && (
            <nav aria-label="Social profiles">
              {socials.map(
                ([label, href]) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      track("link_click")
                    }
                  >
                    {label}

                    <Icon id="arrow" />
                  </a>
                )
              )}
            </nav>
          )}

          {links.length > 3 && (
            <input
              type="search"
              placeholder="Find a link"
              aria-label="Find a link"
              value={query}
              onChange={(event) =>
                search(
                  event.target.value
                )
              }
            />
          )}

          {!!links.length &&
            !shown.length && (
              <p role="status">
                No matching links.
              </p>
            )}

          <div className="links">
            {shown.map((link, index) => (
              <a
                className="row"
                href={link.url}
                key={link.id || index}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  track("link_click")
                }
              >
                {/^https:\/\//i.test(
                  link.icon
                ) ? (
                  <img
                    src={link.icon}
                    alt=""
                  />
                ) : (
                  <Icon
                    id={
                      /shop|buy|order|store/i.test(
                        link.title
                      )
                        ? "bag"
                        : /video|watch/i.test(
                            link.title
                          )
                        ? "play"
                        : "link"
                    }
                  />
                )}

                <span>
                  <b>
                    {link.title ||
                      host(link.url)}
                  </b>

                  <small>
                    {host(link.url)}

                    {link.start &&
                    link.end
                      ? " · " +
                        link.start +
                        " – " +
                        link.end
                      : ""}
                  </small>
                </span>

                <Icon id="arrow" />
              </a>
            ))}
          </div>

          {/^[a-zA-Z0-9]+$/.test(
            u.favSongTrackId || ""
          ) && (
            <>
              <button
                className="row song"
                aria-expanded={player}
                onClick={() => {
                  if (!player) {
                    track("spotify_play");
                  }

                  toggle(!player);
                }}
              >
                {u.favSongImage ? (
                  <img
                    src={u.favSongImage}
                    alt=""
                  />
                ) : (
                  <Icon id="note" />
                )}

                <span>
                  <b>
                    {u.favSong ||
                      "Favourite song"}
                  </b>

                  <small>
                    {u.favArtist ||
                      "Spotify"}
                  </small>
                </span>

                <Icon
                  id={
                    player
                      ? "close"
                      : "play"
                  }
                />
              </button>

              {player && (
                <iframe
                  title="Spotify player"
                  src={
                    "https://open.spotify.com/embed/track/" +
                    u.favSongTrackId
                  }
                  allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                />
              )}
            </>
          )}

          <footer>
            <a href="/create">
              Create your own Linkitin

              <Icon id="arrow" />
            </a>
          </footer>
        </article>

        <dialog
          ref={dialog}
          aria-label="Share profile"
        >
          <button
            aria-label="Close"
            onClick={() =>
              dialog.current.close()
            }
          >
            <Icon id="close" />
          </button>

          <h2>Share profile</h2>

          <input
            readOnly
            aria-label="Profile URL"
            value={url}
            onFocus={(event) =>
              event.target.select()
            }
          />

          <div>
            <button onClick={copy}>
              Copy link
            </button>

            {clock &&
              typeof navigator !==
                "undefined" &&
              navigator.share && (
                <button onClick={share}>
                  Share
                </button>
              )}
          </div>

          <small role="status">
            {message}
          </small>

          <details>
            <summary>
              QR code
            </summary>

            <QR
              url={url}
              mood={u.mood}
            />
          </details>
        </dialog>
      </main>
    </>
  );
}

export async function getServerSideProps({
  params,
}) {
  const username =
    params.username.toLowerCase();

  const fields =
    "username name avatar aboutme location dob interests.role socialProfiles links favSong favSongImage favSongTrackId favArtist greeting mood";

  const projection = {
    _id: 0,

    ...Object.fromEntries(
      fields
        .split(" ")
        .map((key) => [key, 1])
    ),
  };

  const db = (await client).db(
    process.env.DB_NAME
  );

  const user = await db
    .collection("users")
    .findOne(
      publicUser(username),
      {
        projection,
      }
    );

  if (!user) {
    return {
      notFound: true,
    };
  }

  user.interests = {
    role: user.interests?.role || "",
  };

  delete user.bio;

  const base = (
    process.env.NEXT_PUBLIC_BASE_URL ||
    "https://linkitin.site"
  ).replace(/\/$/, "");

  return {
    props: {
      user: JSON.parse(
        JSON.stringify(user)
      ),

      url:
        base +
        "/" +
        encodeURIComponent(username),
    },
  };
}

const css = `
body {
  margin: 0;
  background: #fcfbf8;
}

.folio,
.folio * {
  box-sizing: border-box;
}

.folio {
  max-width: 570px;
  margin: auto;
  color: #201f1c;
  font: 16px/1.45 "DM Sans Variable", sans-serif;
  overflow-wrap: anywhere;
  -webkit-font-smoothing: antialiased;
}

.folio a,
.folio button {
  color: inherit;
  font: inherit;
  text-decoration: none;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.folio button {
  border: 0;
  background: none;
  padding: 0;
}

.folio :focus-visible {
  outline: 2px solid var(--tone);
  outline-offset: 3px;
}

.folio header {
  position: relative;
  margin: 12px;
  aspect-ratio: 1.12;
  overflow: hidden;
  border-radius: 16px;
  background: #ebe9e3;
  display: grid;
  place-items: center;
}

.folio header img {
  width: 100%;
  height: 100%;
  position: absolute;
  object-fit: cover;
  object-position: center 35%;
  animation: develop .85s ease-out;
}

.folio header strong {
  font: italic 100px Georgia, serif;
  color: var(--tone);
}

.folio header button,
.folio dialog > button {
  position: absolute;
  right: 14px;
  top: 14px;
  background: #fcfbf8;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  transition: transform .2s ease;
}

.folio header button:active,
.folio dialog > button:active {
  transform: scale(.92);
}

.folio article {
  padding: 12px clamp(21px, 6vw, 34px) 28px;
  animation: arrive .52s ease-out;
}

.folio small {
  display: block;
  font-size: 13px;
  color: #716e66;
}

.folio .hello {
  font: italic 17px Georgia, serif;
  color: var(--tone);
  min-height: 20px;
}

.folio h1 {
  font: 500 clamp(40px, 11vw, 62px)/1.1
    "Plus Jakarta Sans Variable", sans-serif;
  letter-spacing: -.064em;
  margin: 6px 0 13px;
  text-wrap: balance;
}

.facts,
.facts span,
.folio nav,
.folio nav a,
.folio footer a {
  display: flex;
  align-items: center;
}

.facts,
.folio nav {
  flex-wrap: wrap;
  gap: 6px 16px;
}

.facts {
  font-size: 14px;
  color: #67645e;
}

.facts b {
  color: var(--tone);
  font-weight: 650;
}

.facts span {
  gap: 4px;
}

.facts svg,
.folio nav svg,
.folio footer svg {
  width: 15px;
  height: 15px;
}

.folio p {
  line-height: 1.62;
  color: #484641;
  white-space: pre-line;
  margin: 18px 0;
}

.folio nav {
  margin: 10px 0 16px;
  gap: 0 21px;
}

.folio nav a {
  min-height: 44px;
  gap: 4px;
  font-weight: 600;
  font-size: 15px;
}

.folio nav a svg {
  transition: transform .25s ease;
}

.folio nav a:hover svg {
  transform: translate(2px, -2px);
}

.folio .row {
  border-top: 1px solid #dedcd6;
  display: flex;
  align-items: center;
  gap: 15px;
  width: 100%;
  padding: 18px 0;
  text-align: left;
  animation: arrive .4s ease-out;
  transition:
    color .25s ease,
    opacity .2s ease;
}

.folio .row:active {
  opacity: .6;
}

.row > span {
  flex: 1;
  min-width: 0;
}

.folio .row b {
  font-size: 18px;
  letter-spacing: -.025em;
  font-weight: 600;
}

.folio .row small {
  margin-top: 3px;
}

.folio .row img {
  width: 46px;
  height: 46px;
  border-radius: 6px;
  object-fit: cover;
}

.folio .row svg {
  flex: none;
  transition: transform .25s;
}

.folio .row:hover svg:last-child {
  transform: translate(2px, -2px);
}

.folio a:hover {
  color: var(--tone);
}

.folio iframe {
  border: 0;
  width: 100%;
  height: 152px;
  border-radius: 12px;
  animation: arrive .35s ease-out;
}

.folio footer {
  border-top: 1px solid #dedcd6;
  padding: 24px 0;
  font-size: 14px;
  color: #67645e;
}

.folio footer a {
  justify-content: center;
  gap: 6px;
}

.folio dialog {
  border: none;
  border-radius: 20px;
  width: min(380px, 92vw);
  padding: 24px;
  color: inherit;
  background: #fcfbf8;
  max-height: 88svh;
}

.folio dialog[open] {
  animation: arrive .28s ease-out;
}

.folio dialog::backdrop {
  background: #17151170;
}

.folio h2 {
  margin: 0 0 18px;
  letter-spacing: -.04em;
}

.folio input {
  width: 100%;
  font: inherit;
  background: white;
  border: 1px solid #dedcd6;
  border-radius: 10px;
  padding: 12px;
  margin-bottom: 14px;
}

.folio dialog > div {
  display: flex;
  gap: 10px;
}

.folio dialog > div button {
  flex: 1;
  background: #22211f;
  color: white;
  padding: 12px;
  border-radius: 10px;
}

.folio dialog > small {
  margin-top: 10px;
}

.folio summary {
  cursor: pointer;
  margin-top: 18px;
}

@keyframes develop {
  from {
    opacity: .45;
    transform: scale(1.025);
  }

  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes arrive {
  from {
    opacity: 0;
    transform: translateY(8px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (min-width: 940px) {
  .folio {
    max-width: 1090px;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 50px;
    padding: 60px 34px;
    align-items: start;
  }

  .folio header {
    position: sticky;
    top: 40px;
    margin: 0;
    aspect-ratio: .9;
  }

  .folio article {
    padding: 24px 0;
  }
}

@media (max-width: 360px) {
  .folio header {
    margin: 9px;
    border-radius: 14px;
  }

  .folio article {
    padding-inline: 18px;
  }

  .folio h1 {
    font-size: 37px;
  }

  .folio .row {
    gap: 12px;
    padding: 16px 0;
  }

  .facts {
    gap: 6px 12px;
    font-size: 13px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .folio * {
    animation: none !important;
    transition: none !important;
  }
}
`;
