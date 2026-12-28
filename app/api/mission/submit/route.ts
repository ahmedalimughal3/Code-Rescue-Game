import { withUser } from "@/lib/api";
import { GameError, submit } from "@/lib/game";
import { isLanguage } from "@/lib/languages";

export const maxDuration = 60;

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  return withUser(async (user) => {
    const { code, language, final } = body;
    if (typeof code !== "string" || !code.trim() || code.length > 20_000 || !isLanguage(language)) {
      throw new GameError("Code ya language ghalat hai");
    }
    return submit(user._id, code, language, final === true);
  });
}
