import type {
  BucketKey,
  Buckets,
  Cohort,
  IndicatorScores,
  InvestmentMix,
  MemberProfile,
  Recommendation,
} from "../types";

export const BUCKET_KEYS: BucketKey[] = ["L", "I", "F", "E"];

export const BUCKET_META: Record<
  BucketKey,
  { title: string; shortTitle: string; description: string; colour: string }
> = {
  L: {
    title: "Life happens",
    shortTitle: "Life",
    description: "Cash for unexpected costs.",
    colour: "#FFD000",
  },
  I: {
    title: "Income for today",
    shortTitle: "Income",
    description: "Regular income from your savings.",
    colour: "#0071CE",
  },
  F: {
    title: "Future and family",
    shortTitle: "Future",
    description: "Money set aside for later or to leave behind.",
    colour: "#72A9D8",
  },
  E: {
    title: "Everlasting income",
    shortTitle: "Lifetime",
    description: "Guaranteed income for life through Hostplus Lifetime.",
    colour: "#002855",
  },
};

export const REFERENCE_DATE = new Date("2026-05-01T00:00:00+10:00");

export function calculateAge(dateOfBirth: string, at = REFERENCE_DATE) {
  const dob = new Date(`${dateOfBirth}T00:00:00`);
  let age = at.getFullYear() - dob.getFullYear();
  const monthDelta = at.getMonth() - dob.getMonth();
  if (monthDelta < 0 || (monthDelta === 0 && at.getDate() < dob.getDate())) {
    age -= 1;
  }
  return age;
}

function householdBalance(member: MemberProfile) {
  return member.superBalance + (member.spouseSuperBalance ?? 0);
}

function pensionThresholds(member: MemberProfile) {
  const couple = member.hasSpouse;
  const homeowner = member.homeownerStatus !== "renter";

  if (couple && homeowner) return { lower: 481500, upper: 1085000 };
  if (couple && !homeowner) return { lower: 739500, upper: 1343000 };
  if (!couple && homeowner) return { lower: 321500, upper: 722000 };
  return { lower: 579500, upper: 980000 };
}

export function assignCohort(member: MemberProfile): Cohort {
  const age = calculateAge(member.dateOfBirth);
  if (age < 67) return "PreAgePension";

  const { lower, upper } = pensionThresholds(member);
  const balance = householdBalance(member);

  if (balance < lower) return "FullAgePension";
  if (balance < upper) return "PartAgePension";
  return "SelfFunded";
}

export function cohortLabel(cohort: Cohort) {
  switch (cohort) {
    case "PreAgePension":
      return "Approaching retirement";
    case "FullAgePension":
      return "Likely full Age Pension";
    case "PartAgePension":
      return "Likely part Age Pension";
    case "SelfFunded":
      return "Self-funded retirement";
  }
}

export function estimateAgePension(member: MemberProfile) {
  const age = calculateAge(member.dateOfBirth);
  if (age < 67) return null;

  const { lower, upper } = pensionThresholds(member);
  const balance = householdBalance(member);
  const maximumAnnual = member.hasSpouse ? 1810.4 * 26 : 1200.9 * 26;

  if (balance <= lower) return Math.round(maximumAnnual);
  if (balance >= upper) return 0;

  const range = upper - lower;
  const remaining = 1 - (balance - lower) / range;
  return Math.round(maximumAnnual * Math.max(0, Math.min(1, remaining)));
}

export function defaultBuckets(cohort: Cohort): Buckets {
  if (cohort === "PartAgePension" || cohort === "SelfFunded") {
    return { L: 5, I: 75, F: 0, E: 20 };
  }
  return { L: 5, I: 95, F: 0, E: 0 };
}

export function defaultInvestmentMix(cohort: Cohort): InvestmentMix {
  if (cohort === "FullAgePension") {
    return { growthOption: "Conservative", growthPercent: 80, cpiPlusPercent: 20 };
  }
  if (cohort === "PartAgePension") {
    return { growthOption: "Balanced", growthPercent: 80, cpiPlusPercent: 20 };
  }
  return { growthOption: "Growth", growthPercent: 80, cpiPlusPercent: 20 };
}

function ageBasedMinimumDrawdown(age: number) {
  if (age < 65) return 0.04;
  if (age < 75) return 0.05;
  if (age < 80) return 0.06;
  if (age < 85) return 0.07;
  if (age < 90) return 0.09;
  if (age < 95) return 0.11;
  return 0.14;
}

export function calculateIllustrativeFigures(
  member: MemberProfile,
  buckets: Buckets,
  investmentMix: InvestmentMix,
) {
  const age = calculateAge(member.dateOfBirth);
  const balance = member.superBalance;
  const iAmount = balance * (buckets.I / 100);
  const eAmount = balance * (buckets.E / 100);
  const drawdownRate = ageBasedMinimumDrawdown(age);
  const investmentLift =
    investmentMix.growthOption === "Growth"
      ? 0.004
      : investmentMix.growthOption === "Balanced"
        ? 0.002
        : 0;

  const annualIncomeFromI = iAmount * (drawdownRate + 0.005 + investmentLift);
  const annualIncomeFromE = eAmount * 0.055;
  const annualAgePension = estimateAgePension(member) ?? 0;
  const estimatedAnnualIncome = annualIncomeFromI + annualIncomeFromE + annualAgePension;
  const yearsOfIncomeFromSuper = annualIncomeFromI > 0 ? Math.round(iAmount / annualIncomeFromI) : 0;

  return {
    estimatedAnnualIncome: Math.round(estimatedAnnualIncome),
    yearsOfIncomeFromSuper,
    ageAtMoneyDepletion: age + yearsOfIncomeFromSuper,
  };
}

export function buildRecommendation(
  member: MemberProfile,
  buckets = defaultBuckets(assignCohort(member)),
  investmentMix = defaultInvestmentMix(assignCohort(member)),
): Recommendation {
  const cohort = assignCohort(member);
  return {
    cohort,
    buckets,
    investmentMix,
    estimatedAgePension: estimateAgePension(member),
    ...calculateIllustrativeFigures(member, buckets, investmentMix),
  };
}

export function calculateIndicators(
  buckets: Buckets,
  estimatedAgePension: number | null,
): IndicatorScores {
  const { L, I, F, E } = buckets;
  const hasAgePension = Boolean(estimatedAgePension && estimatedAgePension > 0);

  const incomeToday = Math.min(100, I * 0.9 + E * 0.6 + (hasAgePension ? 15 : 0));
  const incomeForLife = Math.min(100, E * 2.5 + (hasAgePension ? 35 : 0) + (I < 70 ? 10 : 0));
  const flexibility = Math.min(100, L * 4 + I * 0.8 + F * 0.7 - E * 1.2);
  const leaveBehind = Math.min(100, F * 2.5 + Math.max(0, I - 70) * 0.8);

  return {
    incomeToday: Math.max(0, Math.round(incomeToday)),
    incomeForLife: Math.max(0, Math.round(incomeForLife)),
    flexibility: Math.max(0, Math.round(flexibility)),
    leaveBehind: Math.max(0, Math.round(leaveBehind)),
  };
}

export function indicatorBand(score: number) {
  if (score >= 72) return "Strong";
  if (score >= 42) return "Moderate";
  return "Light";
}

export function flexibilityBand(score: number) {
  if (score >= 72) return "High";
  if (score >= 42) return "Moderate";
  return "Low";
}

export function bucketAmount(balance: number, percent: number) {
  return balance * (percent / 100);
}

export function bucketSum(buckets: Buckets) {
  return BUCKET_KEYS.reduce((sum, key) => sum + buckets[key], 0);
}

function normaliseFloating(next: Buckets, changedKey: BucketKey, absorbers: BucketKey[]) {
  const rounded = BUCKET_KEYS.reduce((acc, key) => {
    acc[key] = Number(next[key].toFixed(2));
    return acc;
  }, {} as Buckets);

  const correction = Number((100 - bucketSum(rounded)).toFixed(2));
  const correctionKey = absorbers[absorbers.length - 1] ?? changedKey;
  rounded[correctionKey] = Number((rounded[correctionKey] + correction).toFixed(2));
  return rounded;
}

export function rebalanceBuckets(
  current: Buckets,
  changedKey: BucketKey,
  requestedValue: number,
  locked: Record<BucketKey, boolean>,
): Buckets {
  const value =
    changedKey === "E"
      ? Math.min(50, Math.max(0, requestedValue))
      : Math.min(100, Math.max(0, requestedValue));
  const delta = value - current[changedKey];
  const next = { ...current, [changedKey]: value };

  if (Math.abs(delta) < 0.01) return next;

  const absorbers = BUCKET_KEYS.filter((key) => key !== changedKey && !locked[key]);
  if (absorbers.length === 0) return next;

  if (delta > 0) {
    const totalAvailable = absorbers.reduce((sum, key) => sum + current[key], 0);
    if (totalAvailable < delta) return next;
    absorbers.forEach((key) => {
      next[key] = Math.max(0, current[key] - delta * (current[key] / totalAvailable));
    });
  } else {
    const totalRoom = absorbers.reduce((sum, key) => sum + (100 - current[key]), 0);
    if (totalRoom < Math.abs(delta)) return next;
    absorbers.forEach((key) => {
      next[key] = Math.min(100, current[key] + Math.abs(delta) * ((100 - current[key]) / totalRoom));
    });
  }

  return normaliseFloating(next, changedKey, absorbers);
}

export function hasMissingPartnerBalance(member: MemberProfile) {
  return member.hasSpouse && member.spouseSuperBalance === null;
}

export function differsFromDefault(current: Buckets, defaults: Buckets) {
  return BUCKET_KEYS.some((key) => Math.abs(current[key] - defaults[key]) > 0.5);
}
