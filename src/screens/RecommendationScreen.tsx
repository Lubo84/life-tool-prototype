import { useLife } from "../AppContext";
import { CoachButton } from "../components/Chrome";
import { CohortBadge, HowThisWorks, RecommendationCard, WhatThisGivesYou } from "../components/LifeVisuals";
import { Callout, PrimaryButton, SecondaryButton } from "../components/UI";
import { hasMissingPartnerBalance } from "../lib/life";

export function RecommendationScreen() {
  const {
    go,
    profile,
    recommendation,
    resetBuckets,
    setCustomised,
    setJourneyPath,
  } = useLife();

  function acceptDefault() {
    resetBuckets();
    setCustomised(false);
    setJourneyPath("default");
    go("/advice");
  }

  function customise() {
    setJourneyPath("custom");
    go("/customise");
  }

  return (
    <div className="space-y-5">
      <section className="space-y-3">
        <h1 className="text-2xl font-bold leading-8 text-hp-navy">What we recommend for you</h1>
        <CohortBadge cohort={recommendation.cohort} />
        <p className="text-base leading-6 text-hp-dark">
          Based on what we know about you and people like you, here's what we'd recommend.
        </p>
      </section>

      {hasMissingPartnerBalance(profile) ? (
        <Callout variant="warning">
          Your partner's super balance is missing. Add it to make sure your recommendation is right
          for your household.
        </Callout>
      ) : null}

      <RecommendationCard buckets={recommendation.buckets} />
      <HowThisWorks />
      <WhatThisGivesYou />

      {recommendation.cohort === "PreAgePension" ? (
        <Callout title="When you turn 67" variant="warning">
          You'll likely get some Age Pension when you turn 67. That can change what you need from your
          own savings. Set up your retirement now. Then come back to this tool when you turn 67 — we'll
          help you adjust your set-up so your savings last as long as they need to.
        </Callout>
      ) : null}

      <div className="sticky bottom-14 z-20 -mx-4 bg-gradient-to-t from-white via-white to-white/70 px-4 pb-4 pt-3 sm:static sm:mx-0 sm:bg-none sm:px-0 sm:pb-0">
        <div className="grid gap-3">
          <PrimaryButton className="sm:w-full" type="button" onClick={acceptDefault}>
            Continue with this recommendation
          </PrimaryButton>
          <SecondaryButton className="sm:w-full" type="button" onClick={customise}>
            I want to customise it
          </SecondaryButton>
          <CoachButton label="Talk to a Retirement Coach about this" />
        </div>
      </div>
    </div>
  );
}
