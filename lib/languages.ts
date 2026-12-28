import type { Language } from "./types";

interface LanguageInfo {
  label: string;
  monaco: string;
  judge0Id: number; // Judge0 CE ids; confirm on your instance with GET /languages
  starter: string;
}

export const LANGUAGES: Record<Language, LanguageInfo> = {
  javascript: {
    label: "JavaScript",
    monaco: "javascript",
    judge0Id: 93,
    starter: `const input = require("fs").readFileSync(0, "utf8").trim();
const lines = input.split("\\n");

// apna solution yahan likho aur console.log se answer print karo
`,
  },
  typescript: {
    label: "TypeScript",
    monaco: "typescript",
    judge0Id: 94,
    starter: `declare const require: any;
const input: string = require("fs").readFileSync(0, "utf8").trim();
const lines: string[] = input.split("\\n");

// apna solution yahan likho aur console.log se answer print karo
`,
  },
  python: {
    label: "Python",
    monaco: "python",
    judge0Id: 71,
    starter: `import sys
lines = sys.stdin.read().strip().split("\\n")

# apna solution yahan likho aur print() se answer do
`,
  },
  java: {
    label: "Java",
    monaco: "java",
    judge0Id: 62,
    starter: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        // apna solution yahan likho
    }
}
`,
  },
  cpp: {
    label: "C++",
    monaco: "cpp",
    judge0Id: 54,
    starter: `#include <bits/stdc++.h>
using namespace std;

int main() {
    // apna solution yahan likho
    return 0;
}
`,
  },
};

export function isLanguage(value: unknown): value is Language {
  return typeof value === "string" && Object.hasOwn(LANGUAGES, value);
}
