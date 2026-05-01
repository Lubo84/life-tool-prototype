import {
  createContext,
  PropsWithChildren,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useLocation, useNavigate } from "react-router-dom";
import members from "./data/members.json";
import type { BucketKey, Buckets, DetailsState, InvestmentMix, MemberProfile } from "./types";
import {
  assignCohort,
  buildRecommendation,
  defaultBuckets,
  defaultInvestmentMix,
  differsFromDefault,
  rebalanceBuckets,
} from "./lib/life";

type JourneyPath = "default" | "custom";

type CallbackState = {
  open: boolean;
  confirmed: boolean;
  reference: string | null;
};

type Toast = { id: number; message: string } | null;

type AppContextValue = {
  memberKey: string;
  allMembers: Record<string, MemberProfile>;
  profile: MemberProfile;
  setProfile: (profile: MemberProfile) => void;
  defaultRecommendation: ReturnType<typeof buildRecommendation>;
  recommendation: ReturnType<typeof buildRecommendation>;
  buckets: Buckets;
  setBucket: (key: BucketKey, value: number) => void;
  resetBuckets: () => void;
  lockedBuckets: Record<BucketKey, boolean>;
  toggleBucketLock: (key: BucketKey) => void;
  investmentMix: InvestmentMix;
  setInvestmentMix: (mix: InvestmentMix) => void;
  customised: boolean;
  setCustomised: (value: boolean) => void;
  journeyPath: JourneyPath;
  setJourneyPath: (path: JourneyPath) => void;
  adviceAccepted: boolean;
  setAdviceAccepted: (accepted: boolean) => void;
  details: DetailsState;
  setDetails: (details: DetailsState) => void;
  callback: CallbackState;
  openCallback: () => void;
  closeCallback: () => void;
  confirmCallback: (preferredTime: string) => void;
  toast: Toast;
  showToast: (message: string) => void;
  submitting: boolean;
  submitApplication: () => void;
  resetJourney: () => void;
  go: (path: string, nextMemberKey?: string) => void;
};

const memberFixtures = (members as MemberProfile[]).reduce<Record<string, MemberProfile>>(
  (acc, member) => {
    const key = member.firstName.toLowerCase();
    acc[key] = member;
    if (member.firstName === "Tom") acc.tom = member;
    return acc;
  },
  {},
);

const initialLocks: Record<BucketKey, boolean> = {
  L: false,
  I: false,
  F: false,
  E: false,
};

function detailsFor(profile: MemberProfile): DetailsState {
  return {
    idType: "Driver's licence",
    idNumber: `${profile.state} ${profile.memberId.slice(-4)} 91`,
    idVerified: false,
    bsb: "062000",
    accountNumber: "12345678",
    accountName: `${profile.firstName} ${profile.lastName}`,
    nominateBeneficiaries: false,
    beneficiaries: [{ name: "", relationship: "", percentage: 100 }],
  };
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: PropsWithChildren) {
  const navigate = useNavigate();
  const location = useLocation();
  const query = new URLSearchParams(location.search);
  const requestedMember = query.get("member")?.toLowerCase() ?? "linda";
  const memberKey = memberFixtures[requestedMember] ? requestedMember : "linda";
  const selectedFixture = memberFixtures[memberKey];

  const [profile, setProfile] = useState<MemberProfile>(selectedFixture);
  const [buckets, setBuckets] = useState<Buckets>(() =>
    defaultBuckets(assignCohort(selectedFixture)),
  );
  const [investmentMix, setInvestmentMix] = useState<InvestmentMix>(() =>
    defaultInvestmentMix(assignCohort(selectedFixture)),
  );
  const [lockedBuckets, setLockedBuckets] = useState(initialLocks);
  const [customised, setCustomised] = useState(false);
  const [journeyPath, setJourneyPath] = useState<JourneyPath>("default");
  const [adviceAccepted, setAdviceAccepted] = useState(false);
  const [details, setDetails] = useState<DetailsState>(() => detailsFor(selectedFixture));
  const [callback, setCallback] = useState<CallbackState>({
    open: false,
    confirmed: false,
    reference: null,
  });
  const [toast, setToast] = useState<Toast>(null);
  const [submitting, setSubmitting] = useState(false);

  function resetJourneyFor(member: MemberProfile) {
    setProfile(member);
    const cohort = assignCohort(member);
    setBuckets(defaultBuckets(cohort));
    setInvestmentMix(defaultInvestmentMix(cohort));
    setLockedBuckets(initialLocks);
    setCustomised(false);
    setJourneyPath("default");
    setAdviceAccepted(false);
    setCallback({ open: false, confirmed: false, reference: null });
    setSubmitting(false);
    setDetails(detailsFor(member));
  }

  useEffect(() => {
    resetJourneyFor(selectedFixture);
  }, [selectedFixture]);

  const defaultRecommendation = useMemo(() => buildRecommendation(profile), [profile]);
  const recommendation = useMemo(
    () => buildRecommendation(profile, buckets, investmentMix),
    [buckets, investmentMix, profile],
  );

  function go(path: string, nextMemberKey = memberKey) {
    navigate(`${path}?member=${nextMemberKey}`);
  }

  function setBucket(key: BucketKey, value: number) {
    setBuckets((current) => rebalanceBuckets(current, key, value, lockedBuckets));
    setCustomised(true);
    setJourneyPath("custom");
  }

  function resetBuckets() {
    const defaults = defaultRecommendation.buckets;
    setBuckets(defaults);
    setInvestmentMix(defaultRecommendation.investmentMix);
    setLockedBuckets(initialLocks);
    setCustomised(false);
  }

  function toggleBucketLock(key: BucketKey) {
    setLockedBuckets((current) => ({ ...current, [key]: !current[key] }));
  }

  function openCallback() {
    setCallback({ open: true, confirmed: false, reference: null });
  }

  function closeCallback() {
    setCallback({ open: false, confirmed: false, reference: null });
  }

  function confirmCallback() {
    const reference = `HP-${Math.floor(100000 + Math.random() * 900000)}`;
    setCallback({ open: true, confirmed: true, reference });
  }

  function showToast(message: string) {
    const id = Date.now();
    setToast({ id, message });
    window.setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 3500);
  }

  function submitApplication() {
    setSubmitting(true);
    window.setTimeout(() => {
      setSubmitting(false);
      go("/success");
    }, 1500);
  }

  function resetJourney() {
    resetJourneyFor(selectedFixture);
  }

  useEffect(() => {
    const defaultChanged = differsFromDefault(buckets, defaultRecommendation.buckets);
    if (!defaultChanged && customised) setCustomised(false);
  }, [buckets, customised, defaultRecommendation.buckets]);

  const value = useMemo<AppContextValue>(
    () => ({
      memberKey,
      allMembers: memberFixtures,
      profile,
      setProfile,
      defaultRecommendation,
      recommendation,
      buckets,
      setBucket,
      resetBuckets,
      lockedBuckets,
      toggleBucketLock,
      investmentMix,
      setInvestmentMix,
      customised,
      setCustomised,
      journeyPath,
      setJourneyPath,
      adviceAccepted,
      setAdviceAccepted,
      details,
      setDetails,
      callback,
      openCallback,
      closeCallback,
      confirmCallback,
      toast,
      showToast,
      submitting,
      submitApplication,
      resetJourney,
      go,
    }),
    [
      adviceAccepted,
      buckets,
      callback,
      customised,
      defaultRecommendation,
      details,
      investmentMix,
      journeyPath,
      lockedBuckets,
      memberKey,
      profile,
      recommendation,
      submitting,
      toast,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useLife() {
  const value = useContext(AppContext);
  if (!value) throw new Error("useLife must be used inside AppProvider");
  return value;
}
