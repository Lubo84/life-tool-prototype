import { useLife } from "../AppContext";
import { CoachButton } from "../components/Chrome";
import {
  BucketSlider,
  InvestmentOverride,
  TotalIndicator,
  TradeOffPanel,
} from "../components/LifeVisuals";
import { Callout, Card, PrimaryButton, SecondaryButton } from "../components/UI";
import { BUCKET_KEYS, bucketSum, hasMissingPartnerBalance } from "../lib/life";

export function CustomiseScreen() {
  const { buckets, go, profile, recommendation, resetBuckets, setJourneyPath } = useLife();
  const valid = Math.abs(bucketSum(buckets) - 100) < 0.1;

  function continueWithChanges() {
    setJourneyPath("custom");
    go("/advice");
  }

  return (
    <div className="space-y-5">
      <section>
        <h1 className="text-2xl font-bold leading-8 text-hp-navy">Customise your set-up</h1>
        <p className="mt-2 text-base leading-6 text-hp-dark">
          Move the sliders to change how your money is split. Watch the meters to see what changes.
        </p>
      </section>

      {hasMissingPartnerBalance(profile) ? (
        <Callout variant="warning">
          Your partner's super balance is missing. Add it to make sure your recommendation is right
          for your household.
        </Callout>
      ) : null}

      {recommendation.cohort === "PreAgePension" ? (
        <Callout title="Come back when you turn 67" variant="warning">
          You'll be able to apply for the Age Pension when you turn 67. The Age Pension can change how
          much you need to draw from your own savings — most people who get the Age Pension can ease
          back on their personal income to make their savings last longer. Set up your retirement now.
          Then come back to this tool when you turn 67, and we'll help you adjust.
        </Callout>
      ) : null}

      <Card title="Your buckets">
        <div className="space-y-4">
          {BUCKET_KEYS.map((key) => (
            <BucketSlider bucketKey={key} key={key} />
          ))}
          <TotalIndicator buckets={buckets} />
        </div>
      </Card>

      <TradeOffPanel />
      <InvestmentOverride />

      <div className="sticky bottom-14 z-20 -mx-4 bg-gradient-to-t from-white via-white to-white/70 px-4 pb-4 pt-3 sm:static sm:mx-0 sm:bg-none sm:px-0 sm:pb-0">
        <div className="grid gap-3">
          <PrimaryButton className="sm:w-full" type="button" disabled={!valid} onClick={continueWithChanges}>
            Continue with these changes
          </PrimaryButton>
          <SecondaryButton className="sm:w-full" type="button" onClick={resetBuckets}>
            Reset to recommendation
          </SecondaryButton>
          <CoachButton />
        </div>
      </div>
    </div>
  );
}
