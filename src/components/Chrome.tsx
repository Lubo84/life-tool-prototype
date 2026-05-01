import { ArrowLeft, Check, MessageCircle, X } from "lucide-react";
import { FormEvent, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import logoUrl from "../assets/hostplus-logo.png";
import { useLife } from "../AppContext";
import { PrimaryButton, SecondaryButton, TextButton } from "./UI";

const routes = [
  "/",
  "/profile",
  "/recommendation",
  "/customise",
  "/advice",
  "/details",
  "/review",
  "/success",
];

function currentStep(pathname: string) {
  const index = routes.indexOf(pathname);
  return index >= 0 ? index + 1 : 1;
}

function backPath(pathname: string, journeyPath: "default" | "custom") {
  if (pathname === "/profile") return "/";
  if (pathname === "/recommendation") return "/profile";
  if (pathname === "/customise") return "/recommendation";
  if (pathname === "/advice") return journeyPath === "custom" ? "/customise" : "/recommendation";
  if (pathname === "/details") return "/advice";
  if (pathname === "/review") return "/details";
  return "/";
}

export function AppHeader() {
  const location = useLocation();
  const { go, journeyPath } = useLife();
  const step = currentStep(location.pathname);
  const showProgress = step >= 2 && step <= 7;
  const showBack = step >= 2 && step <= 7;

  return (
    <header className="sticky top-0 z-30 border-b border-hp-navy bg-white/95 backdrop-blur">
      <div className="mx-auto grid h-14 max-w-life grid-cols-[1fr_auto_1fr] items-center gap-2 px-3 sm:h-16 sm:px-0">
        <button
          className="flex items-center justify-self-start rounded-md p-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-hp-gold"
          type="button"
          onClick={() => go("/")}
          aria-label="Hostplus LIFE home"
        >
          <img src={logoUrl} alt="Hostplus" className="h-8 w-auto sm:h-9" />
        </button>

        {showProgress ? <ProgressDots currentStep={step} /> : <span />}

        {showBack ? (
          <button
            className="inline-flex items-center gap-1 justify-self-end rounded-md px-2 py-2 text-sm font-semibold text-hp-navy transition hover:bg-hp-lightBlue focus-visible:outline focus-visible:outline-2 focus-visible:outline-hp-gold"
            type="button"
            onClick={() => go(backPath(location.pathname, journeyPath))}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </button>
        ) : (
          <span />
        )}
      </div>
    </header>
  );
}

function ProgressDots({ currentStep }: { currentStep: number }) {
  const { go, journeyPath } = useLife();

  return (
    <div className="flex items-center justify-center gap-2" aria-label={`Step ${currentStep} of 8`}>
      {routes.map((route, index) => {
        const step = index + 1;
        const isCurrent = step === currentStep;
        const isComplete = step < currentStep;
        const isSkipped = journeyPath === "default" && step === 4 && currentStep > 4;
        const canNavigate = isComplete && !isSkipped;
        return (
          <button
            aria-label={`Go to step ${step}`}
            className={`relative h-3 w-3 rounded-full border border-hp-navy transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hp-gold ${
              isCurrent
                ? "bg-hp-gold"
                : isComplete && !isSkipped
                  ? "bg-hp-navy"
                  : "bg-white"
            } ${canNavigate ? "cursor-pointer" : "cursor-default"}`}
            disabled={!canNavigate}
            key={route}
            type="button"
            onClick={() => canNavigate && go(route)}
          >
            {isSkipped ? (
              <span className="absolute left-1/2 top-1/2 h-[1px] w-4 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-hp-navy" />
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

export function CallbackModal() {
  const { callback, closeCallback, confirmCallback, profile } = useLife();
  const [phone, setPhone] = useState(profile.phone);
  const [preferredTime, setPreferredTime] = useState("this afternoon");
  const [reason, setReason] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    confirmCallback(preferredTime);
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-hp-navy/40 px-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-[480px] rounded-xl bg-white p-5 shadow-modal sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold leading-7 text-hp-navy">Talk to a Retirement Coach</h2>
            <p className="mt-1 text-sm leading-5 text-hp-grey">They'll call you back at a time that suits.</p>
          </div>
          <button
            className="rounded-md p-2 text-hp-navy hover:bg-hp-lightBlue focus-visible:outline focus-visible:outline-2 focus-visible:outline-hp-gold"
            type="button"
            onClick={closeCallback}
            aria-label="Close"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {callback.confirmed ? (
          <div className="rounded-xl border-l-4 border-hp-green bg-hp-lightGreen p-4 text-sm leading-6">
            <p className="font-semibold text-hp-navy">Booked.</p>
            <p>
              We'll call you {preferredTime}. Your reference number is{" "}
              <span className="font-semibold">{callback.reference}</span>.
            </p>
            <PrimaryButton className="mt-5 sm:w-full" type="button" onClick={closeCallback}>
              Done
            </PrimaryButton>
          </div>
        ) : (
          <form className="space-y-4" onSubmit={submit}>
            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-hp-navy">Phone number</span>
              <input
                className="w-full rounded-lg border border-hp-navy/55 px-3 py-3 outline-none focus:ring-2 focus:ring-hp-gold"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
              />
            </label>
            <fieldset>
              <legend className="mb-2 text-sm font-semibold text-hp-navy">Preferred time</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {["this morning", "this afternoon", "tomorrow", "a different time"].map((time) => (
                  <label
                    className={`rounded-lg border px-3 py-3 text-sm font-semibold transition ${
                      preferredTime === time
                        ? "border-hp-navy bg-hp-lightBlue text-hp-navy"
                        : "border-hp-navy/30 bg-white text-hp-dark"
                    }`}
                    key={time}
                  >
                    <input
                      className="sr-only"
                      type="radio"
                      name="preferredTime"
                      checked={preferredTime === time}
                      onChange={() => setPreferredTime(time)}
                    />
                    {time}
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-hp-navy">Brief reason</span>
              <textarea
                className="min-h-24 w-full rounded-lg border border-hp-navy/55 px-3 py-3 outline-none focus:ring-2 focus:ring-hp-gold"
                placeholder="Optional"
                value={reason}
                onChange={(event) => setReason(event.target.value)}
              />
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <PrimaryButton className="sm:flex-1" type="submit">
                Book my call
              </PrimaryButton>
              <TextButton className="sm:px-4" type="button" onClick={closeCallback}>
                Cancel
              </TextButton>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export function Toast({ message }: { message: string }) {
  return (
    <div className="fixed bottom-20 left-1/2 z-50 flex w-[calc(100%-32px)] max-w-life -translate-x-1/2 items-center gap-2 rounded-xl bg-hp-navy px-4 py-3 text-sm font-semibold text-white shadow-modal">
      <Check className="h-4 w-4 text-hp-gold" aria-hidden="true" />
      {message}
    </div>
  );
}

export function DevMemberSwitch() {
  const { allMembers, memberKey, go } = useLife();
  const location = useLocation();
  const enabled = import.meta.env.DEV;
  const options = useMemo(
    () =>
      Object.entries(allMembers)
        .filter(([key]) => ["linda", "tom", "margaret"].includes(key))
        .map(([key, member]) => ({
          key,
          label: member.firstName === "Tom" ? "Tom & Susan" : `${member.firstName}`,
        })),
    [allMembers],
  );

  if (!enabled) return null;

  return (
    <div className="fixed bottom-3 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1 rounded-full border border-hp-navy/10 bg-white/95 p-1 text-xs shadow-card backdrop-blur">
      <span className="hidden pl-2 pr-1 font-semibold text-hp-grey sm:inline">Demo member</span>
      {options.map((option) => (
        <button
          className={`rounded-full px-3 py-2 font-semibold transition ${
            option.key === memberKey ? "bg-hp-navy text-white" : "text-hp-navy hover:bg-hp-lightBlue"
          }`}
          key={option.key}
          type="button"
          onClick={() => go(location.pathname, option.key)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function CoachButton({ label = "Talk to a Retirement Coach" }: { label?: string }) {
  const { openCallback } = useLife();
  return (
    <TextButton type="button" onClick={openCallback}>
      <MessageCircle className="h-4 w-4" aria-hidden="true" />
      {label}
    </TextButton>
  );
}
