import { NextResponse } from "next/server";
import { currentUser } from "@/auth";
import type { UserDoc } from "./db";
import { GameError } from "./game";

export async function withUser(handler: (user: UserDoc) => Promise<unknown>) {
  try {
    const user = await currentUser();
    if (!user) return NextResponse.json({ error: "Please log in first" }, { status: 401 });
    return NextResponse.json(await handler(user));
  } catch (e) {
    if (e instanceof GameError) return NextResponse.json({ error: e.message }, { status: e.status });
    console.error(e);
    return NextResponse.json({ error: "Server error. Please try again." }, { status: 500 });
  }
}
