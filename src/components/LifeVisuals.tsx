import { ChevronDown, Info, Lock, Unlock } from "lucide-react";
import { ReactNode, useState } from "react";
import { useLife } from "../AppContext";
import {
  BUCKET_KEYS,
  BUCKET_META,
  bucketAmount,
  bucketSum,
  calculateIndicators,
  cohortLabel,
  flexibilityBand,
  indicatorBand,
} from "../lib/life";
import { formatCurrency, formatPercent } from "../lib/format";
import type { BucketKey, Buckets, InvestmentOption } from "../types";
import { Callout, Card, SelectField } from "./UI";

export function LifeHero() {
  const lifeLetters = ["L", "I", "F", "E"];

  return (
    <div className="relative overflow-hidden rounded-xl border border-hp-navy/10 bg-hp-navy p-5 text-white shadow-card">
      <div className="absolute -right-14 -top-14 h-44 w-44 rounded-full bg-hp-gold/20 blur-2xl" />
      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-black/20 to-transparent" />
      <div className="relative grid gap-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-hp-gold">Hostplus LIFE</p>
            <p className="mt-1 text-2xl font-bold leading-8">Retirement income, made simpler</p>
          </div>
          <span className="hostplus-cross" aria-hidden="true" />
        </div>

        <div className="flex gap-2" aria-label="LIFE">
          {lifeLetters.map((letter, index) => (
            <div
              className="grid h-20 min-w-0 flex-1 place-items-center rounded-lg border border-white/20 bg-white/10 backdrop-blur"
              key={letter}
            >
              <span
                className="text-[34px] font-black leading-none text-hp-gold sm:text-5xl"
                style={{ animationDelay: `${index * 80}ms` }}
              >
                {letter}
              </span>
            </div>
          ))}
        </div>
        <div className="relative h-14">
          <div className="absolute left-4 right-4 top-6 h-1 rounded-full bg-white/25" />
          {[0, 1, 2, 3].map((item) => (
            <span
              className="absolute top-4 h-5 w-5 rounded-full border-4 border-hp-navy bg-hp-gold shadow-[0_0_0_6px_rgba(255,208,0,0.18)]"
              key={item}
              style={{ left: `calc(${item * 30}% + 12px)` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export function CohortBadge({ cohort }: { cohort: ReturnType<typeof useLife>["recommendation"]["cohort"] }) {
  return (
    <div className="inline-flex rounded-lg bg-hp-lightBlue px-3 py-1.5 text-sm font-semibold text-hp-navy">
      Your situation: {cohortLabel(cohort)}
    </div>
  );
}

export function RecommendationCard({
  buckets,
  title = "Your retirement set-up",
  compact = false,
}: {
  buckets: Buckets;
  title?: string;
  compact?: boolean;
}) {
  const { profile, recommendation } = useLife();
  const nonZeroBuckets = BUCKET_KEYS.filter((key) => buckets[key] > 0.5);

  return (
    <Card title={title} className={compact ? "p-4 sm:p-5" : ""}>
      <BucketBar buckets={buckets} />
      <div className="mt-5">
        <p className="mb-3 text-sm font-semibold text-hp-navy">Your money goes into:</p>
        <div className="space-y-3">
          {nonZeroBuckets.map((key) => (
            <BucketExplainer
              key={key}
              bucketKey={key}
              amount={bucketAmount(profile.superBalance, buckets[key])}
            />
          ))}
        </div>
      </div>
      <div className="mt-5 rounded-xl bg-hp-lightBlue p-4 text-sm leading-6">
        <p className="font-semibold text-hp-navy">Inside Retirement Portfolios, your money is invested as:</p>
        <p className="mt-1">
          80% in our {recommendation.investmentMix.growthOption} option, 20% in CPIplus.
        </p>
      </div>
    </Card>
  );
}

function BucketBar({ buckets }: { buckets: Buckets }) {
  const visible = BUCKET_KEYS.filter((key) => buckets[key] > 0.5);
  return (
    <div className="overflow-hidden rounded-xl border border-hp-navy/10 bg-hp-lightGrey">
      <div className="flex h-20 w-full">
        {visible.map((key) => (
          <div
            className="relative flex min-w-[44px] flex-col justify-end overflow-hidden p-2 text-white"
            key={key}
            style={{
              width: `${buckets[key]}%`,
              backgroundColor: BUCKET_META[key].colour,
              color: key === "L" || key === "F" ? "#002855" : "#FFFFFF",
            }}
          >
            <span className="text-sm font-bold leading-none">{key}</span>
            <span className="mt-1 text-[11px] font-semibold leading-3">{formatPercent(buckets[key])}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function BucketExplainer({ bucketKey, amount }: { bucketKey: BucketKey; amount: number }) {
  const meta = BUCKET_META[bucketKey];
  const copy = {
    L: `${formatCurrency(amount)} in cash, ready for unexpected costs.`,
    I: `${formatCurrency(amount)} in Retirement Portfolios, paid to you as regular income.`,
    F: `${formatCurrency(amount)} set aside for later or for family.`,
    E: `${formatCurrency(amount)} in Hostplus Lifetime, paying you guaranteed income for life.`,
  }[bucketKey];

  return (
    <div className="grid grid-cols-[36px_1fr] gap-3">
      <span
        className="grid h-9 w-9 place-items-center rounded-lg text-sm font-bold"
        style={{
          backgroundColor: meta.colour,
          color: bucketKey === "L" || bucketKey === "F" ? "#002855" : "#FFFFFF",
        }}
      >
        {bucketKey}
      </span>
      <div>
        <p className="font-semibold leading-5 text-hp-navy">{meta.title}</p>
        <p className="text-sm leading-5 text-hp-dark">{copy}</p>
      </div>
    </div>
  );
}

export function WhatThisGivesYou() {
  const { recommendation } = useLife();
  const lifetimeText =
    recommendation.cohort === "PreAgePension"
      ? "Not yet — comes when you turn 67"
      : recommendation.buckets.E > 0
        ? "Yes — through the Age Pension and Hostplus Lifetime"
        : "Through the Age Pension";

  return (
    <Card title="What this gives you">
      <dl className="grid gap-3">
        <Figure label="Estimated income each year">
          {formatCurrency(recommendation.estimatedAnnualIncome)} from your super and the Age Pension
        </Figure>
        <Figure label="How long your super income lasts">
          To about age {recommendation.ageAtMoneyDepletion}
        </Figure>
        <Figure label="Lifetime guaranteed">{lifetimeText}</Figure>
      </dl>
    </Card>
  );
}

function Figure({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-hp-navy/10 bg-white p-3">
      <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-hp-grey">{label}</dt>
      <dd className="mt-1 text-base font-semibold leading-6 text-hp-navy">{children}</dd>
    </div>
  );
}

export function BucketSlider({ bucketKey }: { bucketKey: BucketKey }) {
  const { buckets, defaultRecommendation, lockedBuckets, profile, setBucket, toggleBucketLock } = useLife();
  const meta = BUCKET_META[bucketKey];
  const value = buckets[bucketKey];
  const defaultValue = defaultRecommendation.buckets[bucketKey];
  const amount = bucketAmount(profile.superBalance, value);
  const warning =
    bucketKey === "E" && value >= 50
      ? "You can put up to half your savings into Hostplus Lifetime. We don't recommend more — it locks money away you might want flexibility on."
      : bucketKey === "L" && value > 25
        ? "That's a lot in rainy-day money. Most people don't need this much in cash."
        : null;

  return (
    <div className="rounded-xl border border-hp-navy/10 bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold leading-6 text-hp-navy">
            {bucketKey} — {meta.title}. <span className="font-normal text-hp-dark">{meta.description}</span>
          </p>
          <p className="mt-1 text-sm font-semibold text-hp-navy">
            {formatCurrency(amount)} <span className="text-hp-grey">({formatPercent(value)})</span>
          </p>
        </div>
        <button
          className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg border transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-hp-gold ${
            lockedBuckets[bucketKey]
              ? "border-hp-navy bg-hp-navy text-white"
              : "border-hp-navy/30 bg-white text-hp-navy hover:bg-hp-lightBlue"
          }`}
          type="button"
          onClick={() => toggleBucketLock(bucketKey)}
          aria-label={`${lockedBuckets[bucketKey] ? "Unlock" : "Lock"} ${meta.title}`}
        >
          {lockedBuckets[bucketKey] ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
        </button>
      </div>
      <div className="relative mt-4">
        <input
          aria-label={`${meta.title} percentage`}
          className="life-range w-full"
          max={bucketKey === "E" ? 50 : 100}
          min={0}
          step={5}
          type="range"
          value={Math.round(value / 5) * 5}
          onChange={(event) => setBucket(bucketKey, Number(event.target.value))}
          style={{ ["--range-value" as string]: `${value}%` }}
        />
        <span
          className="pointer-events-none absolute top-[9px] h-4 border-l border-dashed border-hp-navy/40"
          style={{ left: `${defaultValue}%` }}
        />
      </div>
      {warning ? (
        <Callout className="mt-3" variant="warning">
          {warning}
        </Callout>
      ) : null}
    </div>
  );
}

export function TradeOffPanel() {
  const { buckets, defaultRecommendation, profile, recommendation } = useLife();
  const scores = calculateIndicators(buckets, recommendation.estimatedAgePension);
  const defaults = calculateIndicators(
    defaultRecommendation.buckets,
    defaultRecommendation.estimatedAgePension,
  );
  const leaveBehind = bucketAmount(profile.superBalance, buckets.F + Math.max(0, buckets.I - 70) * 0.35);

  return (
    <Card title="What changes when you move the sliders">
      <div className="space-y-4">
        <TradeOffIndicator
          label="Income today"
          score={scores.incomeToday}
          defaultScore={defaults.incomeToday}
          value={`${formatCurrency(recommendation.estimatedAnnualIncome)} per year`}
        />
        <TradeOffIndicator
          label="Income for life"
          score={scores.incomeForLife}
          defaultScore={defaults.incomeForLife}
          value={indicatorBand(scores.incomeForLife)}
        />
        <TradeOffIndicator
          label="Flexibility"
          score={scores.flexibility}
          defaultScore={defaults.flexibility}
          value={flexibilityBand(scores.flexibility)}
        />
        <TradeOffIndicator
          label="Leave behind"
          score={scores.leaveBehind}
          defaultScore={defaults.leaveBehind}
          value={`${formatCurrency(leaveBehind)} likely`}
        />
      </div>
    </Card>
  );
}

function TradeOffIndicator({
  label,
  score,
  defaultScore,
  value,
}: {
  label: string;
  score: number;
  defaultScore: number;
  value: string;
}) {
  const activeSegments = Math.max(1, Math.ceil(score / 20));
  const colours = ["#FFD000", "#A6C553", "#0071CE", "#005194", "#002855"];

  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <p className="font-semibold text-hp-navy">{label}</p>
        <p className="text-sm font-semibold text-hp-dark">{value}</p>
      </div>
      <div className="relative grid grid-cols-5 gap-1">
        {colours.map((colour, index) => (
          <span
            className="h-3 rounded-full transition"
            key={colour}
            style={{ backgroundColor: colour, opacity: index < activeSegments ? 1 : 0.2 }}
          />
        ))}
        <span
          className="absolute -top-1 h-5 border-l border-dashed border-hp-navy/45"
          style={{ left: `calc(${defaultScore}% - 1px)` }}
        />
      </div>
    </div>
  );
}

export function InvestmentOverride() {
  const { investmentMix, setInvestmentMix } = useLife();
  const [open, setOpen] = useState(false);

  function updateGrowthOption(growthOption: InvestmentOption) {
    setInvestmentMix({ ...investmentMix, growthOption });
  }

  return (
    <Card>
      <button
        className="flex w-full items-center justify-between gap-3 text-left font-semibold text-hp-navy focus-visible:rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-hp-gold"
        type="button"
        onClick={() => setOpen((current) => !current)}
      >
        Change how your money is invested (advanced)
        <ChevronDown className={`h-5 w-5 transition ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      {open ? (
        <div className="mt-4 grid gap-4">
          <Callout>
            These settings change the Retirement Portfolios part of your recommendation. The prototype keeps
            the CPIplus allocation at 20%.
          </Callout>
          <SelectField
            label="Investment option"
            value={investmentMix.growthOption}
            onChange={(event) => updateGrowthOption(event.target.value as InvestmentOption)}
          >
            <option>Growth</option>
            <option>Balanced</option>
            <option>Conservative</option>
          </SelectField>
        </div>
      ) : null}
    </Card>
  );
}

export function TotalIndicator({ buckets }: { buckets: Buckets }) {
  const total = bucketSum(buckets);
  const valid = Math.abs(total - 100) < 0.1;
  return (
    <div
      className={`rounded-xl px-4 py-3 text-sm font-semibold ${
        valid ? "bg-hp-lightBlue text-hp-navy" : "bg-red-50 text-hp-red"
      }`}
    >
      Total: {formatPercent(total)}
      {!valid ? <span className="ml-2 font-normal">Unlock a bucket or reset to balance the split.</span> : null}
    </div>
  );
}

export function HowThisWorks() {
  const [open, setOpen] = useState(false);
  return (
    <Card>
      <button
        className="flex w-full items-center justify-between gap-3 text-left font-semibold text-hp-navy focus-visible:rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-hp-gold"
        type="button"
        onClick={() => setOpen((current) => !current)}
      >
        <span className="inline-flex items-center gap-2">
          <Info className="h-4 w-4" aria-hidden="true" />
          How this works
        </span>
        <ChevronDown className={`h-5 w-5 transition ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      {open ? (
        <div className="mt-4 space-y-3 text-sm leading-6 text-hp-dark">
          <p>
            We split your super into simple jobs: cash for surprises, regular income, money for later
            or family, and lifetime income if it suits your situation.
          </p>
          <p>
            The recommendation uses what we know about your balance, age, household and likely Age Pension.
            You can keep it or adjust it before you accept the advice.
          </p>
        </div>
      ) : null}
    </Card>
  );
}
