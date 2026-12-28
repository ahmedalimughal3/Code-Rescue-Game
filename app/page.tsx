import Link from "next/link";
import { auth, providerList, signIn, signOut } from "@/auth";

export default async function Home() {
  const session = await auth();
  return (
    <section className="hero">
      <h1>Code likho. <span>Zindagi bachao.</span></h1>
      <p>Har mission nayi situation, do characters, aur sirf 5 minute.</p>
      {session ? (
        <div className="row center">
          <Link className="btn" href="/play">Mission shuru karo</Link>
          <Link className="btn ghost" href="/demo">Demo try karein</Link>
          <form action={async () => { "use server"; await signOut(); }}>
            <button className="btn ghost">Logout</button>
          </form>
        </div>
      ) : (
        <div className="row center">
          {providerList.map((p) => (
            <form key={p.id} action={async () => { "use server"; await signIn(p.id, { redirectTo: "/profile" }); }}>
              <button className="btn">{p.name} se login</button>
            </form>
          ))}
          <Link className="btn ghost" href="/demo">Demo try karein</Link>
          {!providerList.length && <p>.env.local mein kam se kam aik login provider set karein.</p>}
        </div>
      )}
    </section>
  );
}
