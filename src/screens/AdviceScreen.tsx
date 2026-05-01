import { ReactNode, useMemo, useState } from "react";
import { useLife } from "../AppContext";
import { RecommendationCard } from "../components/LifeVisuals";
import { Callout, Card, PrimaryButton, SecondaryButton, TextButton } from "../components/UI";
import { BUCKET_KEYS, BUCKET_META, differsFromDefault, hasMissingPartnerBalance } from "../lib/life";
import { formatCurrency } from "../lib/format";

export function AdviceScreen() {
  const {
    adviceAccepted,
    defaultRecommendation,
    go,
    journeyPath,
    profile,
    recommendation,
    setAdviceAccepted,
    openCallback,
  } = useLife();
  const [showTerms, setShowTerms] = useState(false);
  const customised = differsFromDefault(recommendation.buckets, defaultRecommendation.buckets);
  const givingUp = useMemo(() => buildGivingUpCopy(defaultRecommendation.buckets, recommendation.buckets), [
    defaultRecommendation.buckets,
    recommendation.buckets,
  ]);

  if (hasMissingPartnerBalance(profile)) {
    return (
      <div className="space-y-5">
        <section>
          <h1 className="text-2xl font-bold leading-8 text-hp-navy">Your Statement of Advice</h1>
          <p className="mt-2 text-base leading-6 text-hp-dark">
            This is our advice for you. Read it through, and accept it when you're ready.
          </p>
        </section>
        <Callout title="Before we give you our advice" variant="warning">
          Before we give you our advice, we need your partner's super balance. This makes sure the
          recommendation matches your real situation.
        </Callout>
        <PrimaryButton className="sm:w-full" type="button" onClick={() => go("/profile")}>
          Return to what we know about you
        </PrimaryButton>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <section>
        <h1 className="text-2xl font-bold leading-8 text-hp-navy">Your Statement of Advice</h1>
        <p className="mt-2 text-base leading-6 text-hp-dark">
          This is our advice for you. Read it through, and accept it when you're ready.
        </p>
      </section>

      <Card title="Statement of Advice">
        <div className="space-y-5 text-sm leading-6 text-hp-dark">
          <SoaSection title="Your situation">
            You're {ageText(profile.dateOfBirth)}, {profile.hasSpouse ? `with ${profile.spouseName || "your partner"}` : "single"}, and {homeSituation(profile.homeownerStatus)}. You have{" "}
            {formatCurrency(profile.superBalance)} in your Hostplus super
            {profile.hasSpouse
              ? ` and ${profile.spouseName || "your partner"} has ${formatCurrency(profile.spouseSuperBalance ?? 0)} in theirs.`
              : "."}{" "}
            You're likely to be in the {recommendation.cohort === "PartAgePension" ? "part Age Pension" : recommendation.cohort === "FullAgePension" ? "full Age Pension" : recommendation.cohort === "SelfFunded" ? "self-funded" : "approaching retirement"} group.
          </SoaSection>

          <SoaSection title="Our recommendation">
            We recommend this split for your Hostplus balance:{" "}
            {BUCKET_KEYS.filter((key) => recommendation.buckets[key] > 0.5)
              .map((key) => `${BUCKET_META[key].title} ${Math.round(recommendation.buckets[key])}%`)
              .join(", ")}
            . That gives you about {formatCurrency(recommendation.estimatedAnnualIncome)} a year from
            your super and the Age Pension.
          </SoaSection>

          <SoaSection title="Why this suits you">
            <ul className="list-disc space-y-2 pl-5">
              <li>It keeps a small amount available for unexpected costs.</li>
              <li>
                It turns most of your balance into regular retirement income, so you can plan month to month.
              </li>
              <li>
                {recommendation.buckets.E > 0
                  ? "It adds Hostplus Lifetime for extra income that is designed to last for life."
                  : "It keeps your savings flexible while your Age Pension position becomes clearer."}
              </li>
            </ul>
          </SoaSection>

          {customised ? (
            <SoaSection title="What you might be giving up">
              <p>{givingUp}</p>
            </SoaSection>
          ) : null}

          <SoaSection title="Things to keep in mind">
            <ul className="list-disc space-y-2 pl-5">
              {recommendation.cohort === "PreAgePension" ? (
                <li>
                  When you turn 67, come back to this tool. The Age Pension can change what you need from
                  your savings.
                </li>
              ) : null}
              <li>Your payments can change if investment markets rise or fall.</li>
              <li>This prototype uses illustrative figures. Your final documents will show confirmed amounts.</li>
            </ul>
          </SoaSection>

          <SoaSection title="Costs and fees">
            <p>
              For this prototype, we've allowed for a flat pension account administration fee of $234 a
              year, plus estimated administration costs paid from the fund reserve. Investment costs depend
              on the options you choose and are reflected in returns.
            </p>
          </SoaSection>

          <SoaSection title="What happens next">
            You'll set up your details, then we'll create your retirement product. It usually takes 3
            working days.
          </SoaSection>
        </div>
      </Card>

      <RecommendationCard buckets={recommendation.buckets} title="Advice summary" compact />

      <label className="flex items-start gap-3 rounded-xl bg-white p-4 shadow-card">
        <input
          className="mt-1 h-5 w-5 rounded border-hp-navy text-hp-navy focus:ring-hp-gold"
          type="checkbox"
          checked={adviceAccepted}
          onChange={(event) => setAdviceAccepted(event.target.checked)}
        />
        <span className="text-sm leading-6">
          I've read this advice and I accept it{" "}
          <button className="font-semibold text-hp-blue" type="button" onClick={() => setShowTerms(true)}>
            full T&Cs
          </button>
        </span>
      </label>

      {showTerms ? (
        <Card title="Full T&Cs">
          <p className="text-sm leading-6 text-hp-dark">
            This prototype confirms that you've read the advice, understand the figures are illustrative,
            and want to continue to the retirement product setup. Production terms would include the
            full product disclosure, privacy, identity verification and advice acknowledgement wording.
          </p>
          <TextButton className="mt-3" type="button" onClick={() => setShowTerms(false)}>
            Close
          </TextButton>
        </Card>
      ) : null}

      <div className="sticky bottom-14 z-20 -mx-4 bg-gradient-to-t from-white via-white to-white/70 px-4 pb-4 pt-3 sm:static sm:mx-0 sm:bg-none sm:px-0 sm:pb-0">
        <div className="grid gap-3">
          <PrimaryButton className="sm:w-full" type="button" disabled={!adviceAccepted} onClick={() => go("/details")}>
            Accept and continue
          </PrimaryButton>
          <SecondaryButton className="sm:w-full" type="button" onClick={openCallback}>
            Talk to a Retirement Coach about this
          </SecondaryButton>
          <TextButton type="button" onClick={() => go(journeyPath === "custom" ? "/customise" : "/recommendation")}>
            Go back and adjust
          </TextButton>
        </div>
      </div>
    </div>
  );
}

function SoaSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-1 text-base font-semibold text-hp-navy">{title}</h2>
      <div>{children}</div>
    </section>
  );
}

function ageText(dateOfBirth: string) {
  const dob = new Date(`${dateOfBirth}T00:00:00`);
  const today = new Date("2026-05-01T00:00:00");
  let age = today.getFullYear() - dob.getFullYear();
  if (today.getMonth() < dob.getMonth() || (today.getMonth() === dob.getMonth() && today.getDate() < dob.getDate())) {
    age -= 1;
  }
  return age;
}

function homeSituation(status: string) {
  if (status === "owner_outright") return "you own your home outright";
  if (status === "owner_mortgage") return "you're paying a mortgage";
  return "you rent";
}

function buildGivingUpCopy(defaults: Record<string, number>, current: Record<string, number>) {
  const incomeDelta = current.I - defaults.I;
  const lifetimeDelta = current.E - defaults.E;
  const futureDelta = current.F - defaults.F;
  const flexibilityDelta = current.L - defaults.L;
  if (incomeDelta > 0 && lifetimeDelta < 0) {
    return "You've put more money into income today and less into income for life. This means your income now is higher, but your savings may run out sooner.";
  }
  if (lifetimeDelta > 0) {
    return "You've put more money into income for life. This can make your long-term income stronger, but it leaves less money available for flexible withdrawals.";
  }
  if (futureDelta > 0) {
    return "You've set money aside for later or for family. This can help with future choices, but it may reduce the income you receive now.";
  }
  if (flexibilityDelta > 0) {
    return "You've kept more money in cash for unexpected costs. This gives you more flexibility, but less of your balance is working as regular income.";
  }
  return "Your changes move away from the default recommendation. The trade-off meters showed how that affects income, flexibility and what may be left later.";
}
