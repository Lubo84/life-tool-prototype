import { Banknote, CheckCircle2, ClipboardCheck, HeartHandshake, UserRoundCheck } from "lucide-react";
import { useLife } from "../AppContext";
import { CoachButton } from "../components/Chrome";
import { LifeHero } from "../components/LifeVisuals";
import { Card, PrimaryButton } from "../components/UI";

export function StartScreen() {
  const { go } = useLife();

  return (
    <div className="space-y-5">
      <LifeHero />
      <section>
        <h1 className="text-[32px] font-bold leading-10 text-hp-navy">Hostplus LIFE</h1>
        <p className="mt-3 text-base leading-6 text-hp-dark">
          Plan your retirement, your way. This tool helps you turn your super into income for
          retirement. We'll show you what we recommend, and you can adjust it to suit you.
        </p>
      </section>

      <Card title="What you'll do">
        <div className="grid gap-3">
          <Step icon={<UserRoundCheck />} text="Confirm what we know about you (1 minute)" />
          <Step icon={<ClipboardCheck />} text="See what we recommend, and adjust if you want (5 minutes)" />
          <Step icon={<CheckCircle2 />} text="Set up your retirement product (3 minutes)" />
        </div>
      </Card>

      <Card title="What you'll need">
        <div className="grid gap-3">
          <Step icon={<HeartHandshake />} text="If you have a partner, their super balance" />
          <Step icon={<Banknote />} text="Your bank account details for income payments" />
          <Step icon={<ClipboardCheck />} text="Names of any people you want to nominate as beneficiaries" />
        </div>
      </Card>

      <p className="rounded-xl bg-hp-lightGold p-4 text-sm font-semibold leading-6 text-hp-navy">
        You can stop and come back at any point. Nothing is final until you accept it.
      </p>

      <div className="sticky bottom-14 z-20 -mx-4 bg-gradient-to-t from-white via-white to-white/70 px-4 pb-4 pt-3 sm:static sm:mx-0 sm:bg-none sm:px-0 sm:pb-0">
        <div className="grid gap-3">
          <PrimaryButton className="sm:w-full" type="button" onClick={() => go("/profile")}>
            Get started
          </PrimaryButton>
          <CoachButton label="Talk to a Retirement Coach instead" />
        </div>
      </div>
    </div>
  );
}

function Step({ icon, text }: { icon: JSX.Element; text: string }) {
  return (
    <div className="grid grid-cols-[36px_1fr] items-center gap-3">
      <span className="grid h-9 w-9 place-items-center rounded-lg bg-hp-lightBlue text-hp-navy">
        {icon}
      </span>
      <span className="text-sm leading-5 text-hp-dark">{text}</span>
    </div>
  );
}
