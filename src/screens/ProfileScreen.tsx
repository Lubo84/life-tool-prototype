import { FormEvent, useMemo, useState } from "react";
import { useLife } from "../AppContext";
import { hasMissingPartnerBalance } from "../lib/life";
import { formatCurrency, formatDate, homeLabel } from "../lib/format";
import type { HomeownerStatus, MemberProfile } from "../types";
import { Callout, Card, CurrencyField, InputField, PrimaryButton, SelectField, ToggleField } from "../components/UI";

function stateFromPostcode(postcode: string) {
  if (/^4/.test(postcode)) return "QLD";
  if (/^3/.test(postcode)) return "VIC";
  if (/^2/.test(postcode)) return postcode.startsWith("26") ? "ACT" : "NSW";
  if (/^5/.test(postcode)) return "SA";
  if (/^6/.test(postcode)) return "WA";
  if (/^7/.test(postcode)) return "TAS";
  if (/^0/.test(postcode)) return "NT";
  return "";
}

export function ProfileScreen() {
  const { profile, setProfile, go } = useLife();
  const [submitted, setSubmitted] = useState(false);

  const errors = useMemo(() => validate(profile), [profile]);
  const valid = Object.keys(errors).length === 0;

  function update(patch: Partial<MemberProfile>) {
    setProfile({ ...profile, ...patch });
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    setSubmitted(true);
    if (valid) go("/recommendation");
  }

  const missingPartner = hasMissingPartnerBalance(profile);

  return (
    <form className="space-y-5" onSubmit={submit}>
      <section>
        <h1 className="text-2xl font-bold leading-8 text-hp-navy">What we know about you</h1>
        <p className="mt-2 text-base leading-6 text-hp-dark">
          We've filled in what we have. Please check it's right and add anything missing.
        </p>
      </section>

      <Card title="About you">
        <div className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <InputField label="First name" value={profile.firstName} sourceLabel="From your Hostplus account" onChange={(event) => update({ firstName: event.target.value })} />
            <InputField label="Last name" value={profile.lastName} sourceLabel="From your Hostplus account" onChange={(event) => update({ lastName: event.target.value })} />
          </div>
          <InputField label="Date of birth" value={formatDate(profile.dateOfBirth)} readOnly sourceLabel="From your Hostplus account" />
          <InputField label="Email" type="email" value={profile.email} error={submitted ? errors.email : undefined} sourceLabel="From your Hostplus account" onChange={(event) => update({ email: event.target.value })} />
          <InputField label="Phone" value={profile.phone} error={submitted ? errors.phone : undefined} sourceLabel="From your Hostplus account" onChange={(event) => update({ phone: event.target.value })} />
          <div className="grid gap-4 sm:grid-cols-[1fr_110px]">
            <InputField
              label="Postcode"
              value={profile.postcode}
              error={submitted ? errors.postcode : undefined}
              sourceLabel="From your Hostplus account"
              onChange={(event) => {
                const postcode = event.target.value.replace(/[^\d]/g, "").slice(0, 4);
                update({ postcode, state: stateFromPostcode(postcode) || profile.state });
              }}
            />
            <InputField label="State" value={profile.state} readOnly />
          </div>
        </div>
      </Card>

      <Card title="Your super">
        <div className="grid gap-4">
          <InputField label="Hostplus balance" value={formatCurrency(profile.superBalance)} readOnly sourceLabel="From your Hostplus account" />
          <InputField label="Current investment option" value={profile.currentInvestmentOption} readOnly sourceLabel="From your Hostplus account" />
        </div>
      </Card>

      <Card title="Your household">
        <div className="grid gap-4">
          <ToggleField
            label="Do you have a partner?"
            value={profile.hasSpouse ? "yes" : "no"}
            options={[
              { label: "Yes", value: "yes" },
              { label: "No", value: "no" },
            ]}
            onChange={(value) =>
              update({
                hasSpouse: value === "yes",
                spouseName: value === "yes" ? profile.spouseName ?? "" : null,
                spouseSuperBalance: value === "yes" ? profile.spouseSuperBalance : null,
              })
            }
          />
          {profile.hasSpouse ? (
            <>
              <InputField
                label="Partner's first name"
                value={profile.spouseName ?? ""}
                onChange={(event) => update({ spouseName: event.target.value })}
              />
              <CurrencyField
                label="What's your partner's super balance (across all funds)?"
                helper="This helps us work out if you'll get the Age Pension and how much."
                value={profile.spouseSuperBalance}
                onValueChange={(value) => update({ spouseSuperBalance: value })}
                error={submitted ? errors.spouseSuperBalance : undefined}
              />
              {missingPartner ? (
                <Callout variant="warning">
                  Without your partner's balance, we can't give you a complete recommendation. You can
                  come back to this.
                </Callout>
              ) : null}
            </>
          ) : null}
          <SelectField
            label="Your home"
            value={profile.homeownerStatus}
            onChange={(event) => update({ homeownerStatus: event.target.value as HomeownerStatus })}
          >
            {(["owner_outright", "owner_mortgage", "renter"] as HomeownerStatus[]).map((status) => (
              <option key={status} value={status}>
                {homeLabel(status)}
              </option>
            ))}
          </SelectField>
        </div>
      </Card>

      <p className="text-sm leading-5 text-hp-grey">
        We use this to give you the right recommendation. Your details stay private.
      </p>

      <div className="sticky bottom-14 z-20 -mx-4 bg-gradient-to-t from-white via-white to-white/70 px-4 pb-4 pt-3 sm:static sm:mx-0 sm:bg-none sm:px-0 sm:pb-0">
        <PrimaryButton className="sm:w-full" type="submit">
          Continue
        </PrimaryButton>
      </div>
    </form>
  );
}

function validate(profile: MemberProfile) {
  const errors: Record<string, string> = {};
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) errors.email = "Enter a valid email address.";
  if (!/^(\+?61|0)[2-478](\s?\d){8}$/.test(profile.phone.replace(/-/g, ""))) {
    errors.phone = "Enter an Australian phone number.";
  }
  if (!/^\d{4}$/.test(profile.postcode)) errors.postcode = "Enter a 4 digit postcode.";
  if (profile.hasSpouse && profile.spouseSuperBalance !== null && profile.spouseSuperBalance < 0) {
    errors.spouseSuperBalance = "Enter an amount of $0 or more.";
  }
  return errors;
}
