// One record per bilingual pair. The first number is the total across all stages.
export const totals = {
  care: [1989, 507, 456, 420, 606],
  plan: [18679, 2710, 4075, 4600, 7294],
  lookup: [18679, 2664, 4723, 3748, 7544],
} as const;

// Older links used #care for both individual questions and combined plans.
export const legacyPlanPrefixes = [
  "MG1-f0e68a",
  "MG1-7f3fa4",
  "MG2-d4392c",
  "MG2-502396",
  "MG2-f7a186",
  "MG3-00e13e",
  "MG3-4ea140",
  "MG3-5c546b",
  "MG3-0b203c",
  "MG4-dc10be",
  "MG4-a6f4e3",
  "MG4-20c825",
  "MG4-807366",
  "MG4-0f6053",
  "MG4-9a9562",
  "MG4-154ef3",
  "MG4-2f1fc7",
  "MG4-17396d",
  "MG4-0544dd",
  "MG4-f14617"
] as const;
