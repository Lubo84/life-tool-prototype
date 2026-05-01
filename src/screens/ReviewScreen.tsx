import { Edit3 } from "lucide-react";
import { ReactNode } from "react";
import { useLife } from "../AppContext";
import { CoachButton } from "../components/Chrome";
import { RecommendationCard } from "../components/LifeVisuals";
import { Card, Callout, PrimaryButton, TextButton } from "../components/UI";
import { formatCurrency, maskAccount } from "../lib/format";

export function ReviewScreen() {
  const {
    details,
    go,
    journeyPath,
    profile,
    recommendation,
    showToast,
    submitApplication,
    submitting,
  } = useLife();

  return (
    <div className="space-y-5">
      <section>
        <h1 className="text-2xl font-bold leading-8 text-hp-navy">Let's check everything before we set you up</h1>
        <p className="mt-2 text-base leading-6 text-hp-dark">
          Have a look through the summary. If anything looks off, you can go back and change it.
        </p>
      </section>

      {submitting ? (
        <Callout variant="info">
          <span className="inline-flex items-center gap-2">
            <span className="h-3 w-3 animate-pulse rounded-full bg-hp-blue" />
            Setting up your retirement...
          </span>
        </Callout>
      ) : null}

      <RecommendationCard
        buckets={recommendation.buckets}
        title="Your retirement set-up"
        compact
      />
      <TextButton type="button" onClick={() => go(journeyPath === "custom" ? "/customise" : "/recommendation")}>
        <Edit3 className="h-4 w-4" aria-hidden="true" />
        Edit retirement set-up
      </TextButton>

      <Card title="Your details">
        <dl className="grid gap-3 text-sm leading-6">
          <Summary label="Name">{profile.firstName} {profile.lastName}</Summary>
          <Summary label="ID">{details.idType} verified</Summary>
          <Summary label="Payment account">{maskAccount(details.accountNumber)}</Summary>
          <Summary label="Beneficiaries">
            {details.nominateBeneficiaries
              ? details.beneficiaries.map((item) => `${item.name} ${item.percentage}%`).join(", ")
              : "Not now"}
          </Summary>
        </dl>
        <TextButton className="mt-3" type="button" onClick={() => go("/details")}>
          <Edit3 className="h-4 w-4" aria-hidden="true" />
          Edit details
        </TextButton>
      </Card>

      <Card title="What happens next">
        <p className="text-sm leading-6 text-hp-dark">
          We'll set up your retirement product behind the scenes. It usually takes 3 working days.
          Your first income payment is estimated at {formatCurrency(recommendation.estimatedAnnualIncome / 12)} a month.
        </p>
      </Card>

      <div className="sticky bottom-14 z-20 -mx-4 bg-gradient-to-t from-white via-white to-white/70 px-4 pb-4 pt-3 sm:static sm:mx-0 sm:bg-none sm:px-0 sm:pb-0">
        <div className="grid gap-3">
          <PrimaryButton className="sm:w-full" type="button" loading={submitting} disabled={submitting} onClick={submitApplication}>
            Set me up
          </PrimaryButton>
          <TextButton
            type="button"
            onClick={() => showToast("We've saved your progress. We'll email you to remind you to come back.")}
          >
            Save and finish later
          </TextButton>
          <CoachButton label="Talk to us before setting up" />
        </div>
      </div>
    </div>
  );
}

function Summary({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-hp-navy/10 bg-white p-3">
      <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-hp-grey">{label}</dt>
      <dd className="mt-1 font-semibold text-hp-navy">{children}</dd>
    </div>
  );
}
