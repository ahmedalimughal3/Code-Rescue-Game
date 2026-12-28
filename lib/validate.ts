function link(value: unknown, domain?: string): string | null {
  const text = typeof value === "string" ? value.trim() : "";
  if (!text) return "";
  try {
    const url = new URL(text);
    const okHost = !domain || url.hostname === domain || url.hostname.endsWith(`.${domain}`);
    return url.protocol === "https:" && okHost && text.length <= 200 ? url.href : null;
  } catch {
    return null;
  }
}

type Parsed =
  | { error: string }
  | { value: { name: string; email: string; linkedin: string; github: string; portfolio: string } };

export function parseProfile(body: Record<string, unknown>): Parsed {
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  if (name.length < 2 || name.length > 40) return { error: "Name must be between 2 and 40 characters" };
  if (email.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Enter a valid email address" };
  const linkedin = link(body.linkedin, "linkedin.com");
  const github = link(body.github, "github.com");
  const portfolio = link(body.portfolio);
  if (linkedin === null) return { error: "LinkedIn link must be https://linkedin.com/..." };
  if (github === null) return { error: "GitHub link must be https://github.com/..." };
  if (portfolio === null) return { error: "Portfolio link must start with https://" };
  return { value: { name, email, linkedin, github, portfolio } };
}
