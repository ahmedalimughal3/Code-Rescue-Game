import { writeFileSync } from "node:fs";
import { BANK } from "../data/bank";
import { runCode } from "../lib/runner";

process.env.JUDGE_PROVIDER = "local";

async function main() {
  const expected: Record<string, string[]> = {};
  let failures = 0;
  for (const item of BANK) {
    for (const [i, s] of item.samples.entries()) {
      const r = await runCode(item.solution, "python", s.input);
      if (r.error || r.stdout.trimEnd() !== s.output) {
        failures++;
        console.error(`FAIL ${item.slug} sample ${i}: got ${JSON.stringify(r.stdout)} ${r.error ?? ""}`);
      }
    }
    expected[item.slug] = [];
    for (const input of item.hidden) {
      const r = await runCode(item.solution, "python", input);
      if (r.error) {
        failures++;
        console.error(`FAIL ${item.slug} hidden: ${r.error}`);
      }
      expected[item.slug].push(r.stdout.trimEnd());
    }
  }
  if (failures) process.exit(1);
  writeFileSync(new URL("../data/expected.json", import.meta.url), JSON.stringify(expected, null, 1));
  console.log(`OK: ${BANK.length} questions verified`);
}
main();
