export const DEMO_QUESTION = {
  title: "Power Cells",
  topic: "arrays",
  statement: "Calculate the total energy of all cells (the sum of the array).",
  inputFormat: "Line 1: n. Line 2: n integers (space separated).",
  outputFormat: "Sum",
  samples: [
    { input: "3\n1 2 3", output: "6" },
    { input: "2\n-5 10", output: "5" },
  ],
};

export const DEMO_TESTS = [
  ...DEMO_QUESTION.samples,
  { input: "1\n0", output: "0" },
  { input: "5\n10 20 30 40 50", output: "150" },
  { input: "4\n-1 -2 -3 -4", output: "-10" },
];
