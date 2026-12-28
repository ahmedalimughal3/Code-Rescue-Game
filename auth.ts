import NextAuth from "next-auth";
import type { Provider } from "next-auth/providers";
import GitHub from "next-auth/providers/github";
import Google from "next-auth/providers/google";
import { ObjectId } from "mongodb";
import { collections } from "@/lib/db";

const providers: Provider[] = [];
if (process.env.AUTH_GITHUB_ID) providers.push(GitHub);
if (process.env.AUTH_GOOGLE_ID) providers.push(Google);

export const providerList = providers.map((p) => {
  const info = typeof p === "function" ? p({}) : p;
  return { id: info.id, name: info.name };
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers,
  session: { strategy: "jwt" },
  callbacks: {
    async jwt({ token, account, profile }) {
      if (account) {
        const { users } = await collections();
        const user = await users.findOneAndUpdate(
          { authId: `${account.provider}:${account.providerAccountId}` },
          {
            $setOnInsert: {
              name: String(token.name || profile?.name || "Player").slice(0, 40),
              email: token.email ?? "",
              stats: { xp: 0, score: 0, solved: 0, failed: 0, totalSolveMs: 0 },
              createdAt: new Date(),
            },
          },
          { upsert: true, returnDocument: "after" },
        );
        token.uid = user!._id.toString();
      }
      return token;
    },
    session({ session, token }) {
      if (typeof token.uid === "string") session.user.id = token.uid;
      return session;
    },
  },
});

export async function currentUser() {
  const session = await auth();
  const id = session?.user?.id;
  if (!id || !ObjectId.isValid(id)) return null;
  const { users } = await collections();
  return users.findOne({ _id: new ObjectId(id) });
}
