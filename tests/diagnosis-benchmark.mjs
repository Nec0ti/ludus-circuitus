import fs from "node:fs";
import {
  DIAGNOSIS_EXAMPLES,
  measureDiagnosis,
} from "../assets/js/diagnosis.mjs";

const measurements = DIAGNOSIS_EXAMPLES.map(({ blueprint }) =>
  measureDiagnosis(blueprint),
);
const dir = new URL("../research/quality/", import.meta.url);
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(
  new URL("diagnosis-results.json", dir),
  `${JSON.stringify({ method: "exhaustive binary truth table; all single AND/OR/XOR substitutions and healthy hypothesis", measurements }, null, 2)}\n`,
);
const fields = [
  "exampleId",
  "inputCount",
  "faultCount",
  "hypothesisCount",
  "distinguishableFaultCount",
  "worstCaseFixedGreedyQueries",
  "meanFixedGreedyQueries",
  "worstCaseAdaptiveQueries",
  "meanAdaptiveQueries",
  "fixedOptimalQueries",
  "fixedAllInputQueries",
];
const csv =
  [
    fields.join(","),
    ...measurements.map((m) =>
      fields.map((k) => JSON.stringify(m[k] ?? "")).join(","),
    ),
  ].join("\n") + "\n";
fs.writeFileSync(new URL("diagnosis-results.csv", dir), csv);
console.log(
  measurements
    .map(
      (m) =>
        `${m.exampleId}: ${m.inputCount} inputs, ${m.faultCount} faults, ${m.indistinguishableGroups.length} indistinguishable groups`,
    )
    .join("\n"),
);
