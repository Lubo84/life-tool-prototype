export type Cohort =
  | "PreAgePension"
  | "FullAgePension"
  | "PartAgePension"
  | "SelfFunded";

export type HomeownerStatus = "owner_outright" | "owner_mortgage" | "renter";

export type BucketKey = "L" | "I" | "F" | "E";

export type Buckets = Record<BucketKey, number>;

export type InvestmentOption = "Growth" | "Balanced" | "Conservative";

export type InvestmentMix = {
  growthOption: InvestmentOption;
  growthPercent: number;
  cpiPlusPercent: number;
};

export type MemberProfile = {
  memberId: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  email: string;
  phone: string;
  postcode: string;
  state: string;
  address: string;
  superBalance: number;
  currentInvestmentOption: string;
  hasSpouse: boolean;
  spouseName: string | null;
  spouseSuperBalance: number | null;
  homeownerStatus: HomeownerStatus;
};

export type Recommendation = {
  cohort: Cohort;
  buckets: Buckets;
  investmentMix: InvestmentMix;
  estimatedAnnualIncome: number;
  yearsOfIncomeFromSuper: number;
  ageAtMoneyDepletion: number;
  estimatedAgePension: number | null;
};

export type IndicatorScores = {
  incomeToday: number;
  incomeForLife: number;
  flexibility: number;
  leaveBehind: number;
};

export type DetailsState = {
  idType: "Driver's licence" | "Passport" | "Medicare card";
  idNumber: string;
  idVerified: boolean;
  bsb: string;
  accountNumber: string;
  accountName: string;
  nominateBeneficiaries: boolean;
  beneficiaries: Array<{
    name: string;
    relationship: string;
    percentage: number;
  }>;
};
