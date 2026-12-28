import Head from "next/head";
import CarbonSculpture from "../../components/CarbonSculpture";
import client from "../../lib/mongodb";
import { publicUser } from "../../lib/publicUser";
export async function getServerSideProps({ params }) {
  const db = (await client).db(process.env.DB_NAME);
  const user = await db
    .collection("users")
    .findOne(publicUser(params.username), {
      projection: { _id: 0, name: 1, username: 1, aboutme: 1 },
    });
  return user ? { props: { user } } : { notFound: true };
}
export default function Magic({ user }) {
  return (
    <main>
      <Head>
        <title>{user.name} · Magic</title>
        <meta name="robots" content="noindex" />
      </Head>
      <CarbonSculpture opening={false} />
      <a href={"/" + user.username}>← Profile</a>
      <section>
        <small>MAGIC®</small>
        <h1>{user.name}</h1>
        {user.aboutme && <p>{user.aboutme}</p>}
      </section>
      <style>{`
body{margin:0;background:#080808;color:#fff;font-family:system-ui,sans-serif}
main{min-height:100svh;display:flex;align-items:end;isolation:isolate}
canvas{position:fixed;inset:0;z-index:-1;width:100%;height:100%}
a{position:fixed;top:22px;left:22px;padding:12px 20px;background:white;color:#111;border-radius:100px;text-decoration:none;font-size:14px}
section{padding:12vh 7vw 8vh;width:100%;box-sizing:border-box;background:linear-gradient(transparent,#050505ed);overflow-wrap:anywhere}
h1{font-size:clamp(50px,10vw,140px);letter-spacing:-.07em;line-height:1;margin:16px 0}
small{letter-spacing:.22em}p{max-width:560px;color:#ddd;line-height:1.6}
`}</style>
    </main>
  );
}
