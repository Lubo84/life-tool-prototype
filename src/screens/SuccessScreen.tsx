import { PhoneCall, RotateCcw } from "lucide-react";
import { useLife } from "../AppContext";
import { Card, PrimaryButton, TextButton } from "../components/UI";

export function SuccessScreen() {
  const { go, openCallback, recommendation, resetJourney } = useLife();

  return (
    <div className="space-y-5 text-center">
      <div className="mx-auto grid h-24 w-24 animate-pop place-items-center rounded-2xl bg-hp-gold text-7xl font-black leading-none text-hp-navy shadow-card">
        +
      </div>
      <section>
        <h1 className="text-[32px] font-bold leading-10 text-hp-navy">You're set up</h1>
        <p className="mt-3 text-base leading-6 text-hp-dark">
          We've got everything we need. Here's what happens next.
        </p>
      </section>

      <Card title="What happens now" className="text-left">
        <ol className="grid gap-4 text-sm leading-6">
          <li>
            <strong className="text-hp-navy">In the next 3 working days</strong> — we'll set up your
            retirement product behind the scenes.
          </li>
          <li>
            <strong className="text-hp-navy">You'll get an email</strong> — confirming your set-up is
            complete, with instructions to log in to your retirement account online.
          </li>
          <li>
            <strong className="text-hp-navy">Your first income payment</strong> — within 7 working days
            of your account being set up. We'll let you know when it's on its way.
          </li>
        </ol>
      </Card>

      <Card title="Anything you want to change before then?" className="text-left">
        <p className="text-sm leading-6">
          You've got 7 days to change your mind, no questions asked. Just call us.
        </p>
        <PrimaryButton className="mt-4 sm:w-full" type="button" onClick={openCallback}>
          <PhoneCall className="mr-2 h-4 w-4" aria-hidden="true" />
          Talk to us
        </PrimaryButton>
      </Card>

      <Card title="Things to do later" className="text-left">
        <ul className="list-disc space-y-2 pl-5 text-sm leading-6">
          {recommendation.cohort === "PreAgePension" ? (
            <li>
              When you turn 67, come back to this tool. The Age Pension can change what you need from
              your savings.
            </li>
          ) : null}
          <li>Update your beneficiaries any time</li>
          <li>Check in on your retirement income at least once a year</li>
        </ul>
      </Card>

      <TextButton
        className="mx-auto"
        type="button"
        onClick={() => {
          resetJourney();
          go("/");
        }}
      >
        <RotateCcw className="h-4 w-4" aria-hidden="true" />
        Done
      </TextButton>
    </div>
  );
}
