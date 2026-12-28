import type { Difficulty } from "../lib/types";

export interface BankEntry {
  slug: string;
  title: string;
  difficulty: Difficulty;
  topic: string;
  statement: string;
  inputFormat: string;
  outputFormat: string;
  samples: { input: string; output: string }[];
  hidden: string[];
  solution: string; // Python reference, used by verify:bank to produce expected outputs
}

const q = (
  slug: string, title: string, difficulty: Difficulty, topic: string, statement: string,
  inputFormat: string, outputFormat: string, samples: [string, string][], hidden: string[], solution: string,
): BankEntry => ({
  slug, title, difficulty, topic, statement, inputFormat, outputFormat,
  samples: samples.map(([input, output]) => ({ input, output })), hidden, solution,
});

const ARRAY = "Line 1: n. Line 2: n integers (space separated).";

export const BANK: BankEntry[] = [
  q("array-sum", "Power Cells", "easy", "arrays", "Sab cells ki total energy (array ka sum) nikalo.", ARRAY, "Sum",
    [["3\n1 2 3", "6"], ["2\n-5 10", "5"]], ["1\n0", "5\n10 20 30 40 50", "4\n-1 -2 -3 -4"],
    "import sys\nd=sys.stdin.read().split()\nprint(sum(map(int,d[1:])))"),
  q("reverse-word", "Mirror Code", "easy", "strings", "Diye gaye word ko ulta print karo.", "Ek word", "Ulta word",
    [["hello", "olleh"], ["abc", "cba"]], ["a", "racecar", "Rescue123"],
    "print(input().strip()[::-1])"),
  q("count-vowels", "Signal Filter", "easy", "strings", "Line mein kitne vowels (a, e, i, o, u; chhote ya bade) hain?", "Ek line", "Count",
    [["Hello World", "3"], ["sky", "0"]], ["AEIOU", "Programming is fun", "xyz abc"],
    "print(sum(c in 'aeiouAEIOU' for c in input()))"),
  q("max-value", "Highest Signal", "easy", "arrays", "Array ka sab se bara number nikalo.", ARRAY, "Maximum",
    [["3\n4 9 2", "9"], ["2\n-8 -3", "-3"]], ["1\n7", "5\n5 5 5 5 5", "4\n-100 0 100 99"],
    "import sys\nd=sys.stdin.read().split()\nprint(max(map(int,d[1:])))"),
  q("palindrome", "Twin Password", "easy", "strings", "Agar word palindrome hai to YES warna NO print karo.", "Ek lowercase word", "YES ya NO",
    [["level", "YES"], ["code", "NO"]], ["a", "abba", "abca"],
    "s=input().strip()\nprint('YES' if s==s[::-1] else 'NO')"),

  q("two-sum", "Twin Keys", "medium", "hashing", "Do alag indexes (0 se) dhoondo jin ka sum target ho. Answer hamesha exactly ek hai.",
    "Line 1: n target. Line 2: n integers.", "Do indexes, chhota pehle",
    [["4 9\n2 7 11 15", "0 1"], ["3 6\n3 2 4", "1 2"]], ["2 6\n3 3", "5 -1\n4 -3 8 2 10", "6 100\n1 2 3 4 45 55"],
    "n,t=map(int,input().split())\na=list(map(int,input().split()))\nm={}\nfor i,x in enumerate(a):\n    if t-x in m:\n        print(m[t-x],i)\n        break\n    m[x]=i"),
  q("brackets", "Bracket Lock", "medium", "stack", "Brackets ()[]{} sahi tarah band hain to YES warna NO.", "Ek string", "YES ya NO",
    [["()[]{}", "YES"], ["(]", "NO"]], ["{[()]}", "(((", "([)]", "]"],
    "s=input().strip()\np={')':'(',']':'[','}':'{'}\nst=[]\nok=True\nfor c in s:\n    if c in p:\n        if not st or st.pop()!=p[c]:\n            ok=False\n            break\n    else:\n        st.append(c)\nprint('YES' if ok and not st else 'NO')"),
  q("unique-substring", "Clean Frequency", "medium", "sliding window", "Sab se lambi substring ki length batao jis mein koi character repeat na ho.", "Ek string", "Length",
    [["abcabcbb", "3"], ["bbbb", "1"]], ["pwwkew", "abcdef", "abba", "dvdf"],
    "s=input()\nseen={}\nl=b=0\nfor i,c in enumerate(s):\n    if c in seen and seen[c]>=l:\n        l=seen[c]+1\n    seen[c]=i\n    b=max(b,i-l+1)\nprint(b)"),
  q("max-subarray", "Energy Burst", "medium", "dynamic programming", "Lagataar (contiguous) non-empty subarray ka sab se bara sum nikalo.", ARRAY, "Maximum sum",
    [["9\n-2 1 -3 4 -1 2 1 -5 4", "6"], ["3\n-3 -1 -2", "-1"]], ["1\n5", "5\n5 4 -1 7 8", "6\n2 -8 3 -2 4 -10"],
    "input()\na=list(map(int,input().split()))\nb=c=a[0]\nfor x in a[1:]:\n    c=max(x,c+x)\n    b=max(b,c)\nprint(b)"),
  q("merge-intervals", "Shield Windows", "medium", "sorting", "Overlap ya touch karne wale intervals merge karo.",
    "Line 1: n. Agli n lines: start end.", "Merged intervals, har line par start end, sorted",
    [["3\n1 3\n2 6\n8 10", "1 6\n8 10"], ["2\n1 4\n4 5", "1 5"]], ["1\n5 7", "3\n6 8\n1 9\n2 4", "4\n10 12\n1 2\n5 6\n3 4"],
    "n=int(input())\nv=sorted(tuple(map(int,input().split())) for _ in range(n))\nr=[list(v[0])]\nfor s,e in v[1:]:\n    if s<=r[-1][1]:\n        r[-1][1]=max(r[-1][1],e)\n    else:\n        r.append([s,e])\nfor s,e in r:\n    print(s,e)"),

  q("lis", "Rising Levels", "hard", "dynamic programming", "Longest strictly increasing subsequence ki length nikalo.", ARRAY, "Length",
    [["8\n10 9 2 5 3 7 101 18", "4"], ["3\n7 7 7", "1"]], ["1\n1", "6\n0 1 0 3 2 3", "5\n5 4 3 2 1", "7\n1 3 6 7 9 4 10"],
    "import bisect\ninput()\nt=[]\nfor x in map(int,input().split()):\n    i=bisect.bisect_left(t,x)\n    t[i:i+1]=[x]\nprint(len(t))"),
  q("coin-change", "Fuel Coins", "hard", "dynamic programming", "Amount banane ke liye kam se kam kitne coins chahiye? Namumkin ho to -1. Coins unlimited hain.",
    "Line 1: n amount. Line 2: n coin values.", "Minimum coins ya -1",
    [["3 11\n1 2 5", "3"], ["1 3\n2", "-1"]], ["1 0\n1", "3 6\n1 3 4", "4 6249\n186 419 83 408", "2 30\n25 10"],
    "n,a=map(int,input().split())\nc=list(map(int,input().split()))\nd=[0]+[10**9]*a\nfor v in range(1,a+1):\n    d[v]=min([d[v-x]+1 for x in c if x<=v],default=10**9)\nprint(d[a] if d[a]<10**9 else -1)"),
  q("grid-path", "Escape Maze", "hard", "graphs", "Grid mein . khali aur # deewar hai. Top-left se bottom-right tak kam se kam moves (4 directions). Raasta na ho to -1.",
    "Line 1: rows cols. Agli lines: grid.", "Moves ya -1",
    [["3 3\n...\n##.\n...", "4"], ["2 2\n.#\n#.", "-1"]], ["1 1\n.", "3 4\n....\n.##.\n....", "3 5\n.#...\n.#.#.\n...#.", "2 3\n.##\n##."],
    "from collections import deque\nr,c=map(int,input().split())\ng=[input() for _ in range(r)]\nq=deque([(0,0,0)])\ns={(0,0)}\nans=-1\nwhile q:\n    y,x,d=q.popleft()\n    if (y,x)==(r-1,c-1):\n        ans=d\n        break\n    for a,b in ((y+1,x),(y-1,x),(y,x+1),(y,x-1)):\n        if 0<=a<r and 0<=b<c and g[a][b]=='.' and (a,b) not in s:\n            s.add((a,b))\n            q.append((a,b,d+1))\nprint(ans)"),
  q("rain-water", "Flood Tank", "hard", "two pointers", "Bars ki heights di hain. Barish ke baad kitne units paani jama hoga?", ARRAY, "Units",
    [["12\n0 1 0 2 1 0 1 3 2 1 2 1", "6"], ["6\n4 2 0 3 2 5", "9"]], ["1\n5", "3\n3 0 3", "5\n1 2 3 4 5", "7\n5 0 0 0 0 0 5"],
    "input()\na=list(map(int,input().split()))\nprint(sum(max(0,min(max(a[:i+1]),max(a[i:]))-x) for i,x in enumerate(a)))"),
  q("edit-distance", "DNA Repair", "hard", "dynamic programming", "Pehle word ko doosre mein badalne ke liye kam se kam insert, delete ya replace operations.",
    "Line 1: word a. Line 2: word b.", "Operations count",
    [["horse\nros", "3"], ["intention\nexecution", "5"]], ["abc\nabc", "a\nb", "kitten\nsitting", "abcdef\nazced"],
    "a=input().strip()\nb=input().strip()\np=list(range(len(b)+1))\nfor i,x in enumerate(a,1):\n    c=[i]\n    for j,y in enumerate(b,1):\n        c.append(min(p[j]+1,c[-1]+1,p[j-1]+(x!=y)))\n    p=c\nprint(p[-1])"),
];
