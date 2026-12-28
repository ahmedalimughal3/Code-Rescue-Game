import Link from "next/link";
import { auth, providerList, signIn, signOut } from "@/auth";

export default async function Home() {
  const session = await auth();
  return (
    <section className="hero">
      <h1>Write code. <span>Save lives.</span></h1>
      <p>Every mission has a new situation, two characters, and only five minutes.</p>
      {session ? (
        <div className="row center">
          <Link className="btn" href="/play">Start mission</Link>
          <Link className="btn ghost" href="/demo">Try demo</Link>
          <form action={async () => { "use server"; await signOut(); }}>
            <button className="btn ghost">Logout</button>
          </form>
        </div>
      ) : (
        <div className="row center">
          {providerList.map((p) => (
            <form key={p.id} action={async () => { "use server"; await signIn(p.id, { redirectTo: "/profile" }); }}>
              <button className="btn">Log in with {p.name}</button>
            </form>
          ))}
          <Link className="btn ghost" href="/demo">Try demo</Link>
          {!providerList.length && <p>Set at least one login provider in .env.local.</p>}
        </div>
      )}
    </section>
  );
}
