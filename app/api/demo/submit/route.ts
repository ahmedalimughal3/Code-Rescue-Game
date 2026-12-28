import { NextResponse } from "next/server";
import { DEMO_TESTS } from "@/lib/demo";
import { isLanguage } from "@/lib/languages";
import { judge } from "@/lib/runner";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const { code, language, final } = body;
    if (typeof code !== "string" || !code.trim() || code.length > 20_000 || !isLanguage(language)) {
      return NextResponse.json({ error: "Code ya language ghalat hai" }, { status: 400 });
    }

    const tests = final === true ? DEMO_TESTS : DEMO_TESTS.slice(0, 2);
    const verdict = await judge(code, language, tests);
    const hidden = final === true && verdict.failedIndex !== null && verdict.failedIndex >= 2;
    return NextResponse.json({
      ...verdict,
      output: hidden ? "" : verdict.output,
      error: hidden && verdict.error ? "Hidden test par error aaya" : verdict.error,
      solved: final === true && verdict.ok,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Demo server error. Dobara koshish karein." }, { status: 500 });
  }
}
