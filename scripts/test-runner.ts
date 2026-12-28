import { LANGUAGES } from "../lib/languages";
import { judge, runCode } from "../lib/runner";
import { difficultyFor, levelFor, scoreFor, xpForLevel } from "../lib/scoring";
import type { Language } from "../lib/types";

process.env.JUDGE_PROVIDER = "local";
let failed = 0;
const check = (name: string, ok: boolean, extra = "") => {
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"} ${name} ${extra}`);
};

const solutions: Record<Language, string> = {
  javascript: `const a=require("fs").readFileSync(0,"utf8").trim().split(/\\s+/).map(Number);console.log(a[0]+a[1]);`,
  typescript: `declare const require: any;\nconst a: number[]=require("fs").readFileSync(0,"utf8").trim().split(/\\s+/).map(Number);console.log(a[0]+a[1]);`,
  python: `a,b=map(int,input().split());print(a+b)`,
  java: `import java.util.*;public class Main{public static void main(String[] x){Scanner s=new Scanner(System.in);System.out.println(s.nextInt()+s.nextInt());}}`,
  cpp: `#include <iostream>\nint main(){int a,b;std::cin>>a>>b;std::cout<<a+b;}`,
};

async function main() {
  const tests = [{ input: "2 3", output: "5" }, { input: "10 -4", output: "6" }];
  for (const lang of Object.keys(LANGUAGES) as Language[]) {
    const v = await judge(solutions[lang], lang, tests);
    check(`${lang} correct solution`, v.ok, v.error ?? "");
    const s = await runCode(LANGUAGES[lang].starter, lang, "1 2");
    check(`${lang} starter runs`, !s.error, s.error ?? "");
  }
  const wrong = await judge("print(0)", "python", tests);
  check("wrong answer rejected", !wrong.ok && wrong.failedIndex === 0);
  const loop = await judge("while True: pass", "python", tests);
  check("infinite loop stopped", !loop.ok && loop.error === "Time limit exceeded");
  process.env.SECRET_PROBE = "hidden";
  const env = await runCode(`import os;print(os.environ.get("SECRET_PROBE"))`, "python", "");
  check("secrets not visible to player code", env.stdout.trim() === "None");

  check("score", scoreFor("easy", 0) === 200 && scoreFor("hard", 5 * 60000) === 300);
  check("levels", levelFor(0) === 1 && levelFor(100) === 2 && levelFor(399) === 2 && xpForLevel(3) === 400);
  check("difficulty", difficultyFor(1) === "easy" && difficultyFor(3) === "medium" && difficultyFor(5) === "hard");
  console.log(failed ? `${failed} FAILED` : "ALL PASSED");
  process.exit(failed ? 1 : 0);
}
main();
