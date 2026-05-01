import { FormEvent, useMemo, useState } from "react";
import { CheckCircle2, Plus } from "lucide-react";
import { useLife } from "../AppContext";
import { Callout, Card, InputField, PrimaryButton, SectionComplete, SelectField, TextButton, ToggleField } from "../components/UI";
import type { DetailsState } from "../types";

export function DetailsScreen() {
  const { details, go, profile, setDetails } = useLife();
  const [submitted, setSubmitted] = useState(false);
  const errors = useMemo(() => validateDetails(details), [details]);
  const valid = Object.keys(errors).length === 0;

  function update(patch: Partial<typeof details>) {
    setDetails({ ...details, ...patch });
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    setSubmitted(true);
    if (valid) go("/review");
  }

  const bankComplete = !errors.bsb && !errors.accountNumber && !errors.accountName;
  const beneficiariesComplete = !errors.beneficiaries;

  return (
    <form className="space-y-5" onSubmit={submit}>
      <section>
        <h1 className="text-2xl font-bold leading-8 text-hp-navy">A few details to set you up</h1>
        <p className="mt-2 text-base leading-6 text-hp-dark">
          We need to confirm who you are, where to send your income, and who to leave it to if
          anything happens.
        </p>
      </section>

      <Card title="Confirm who you are">
        <div className="space-y-4">
          <div className="rounded-xl bg-hp-lightBlue p-4 text-sm leading-6">
            <p className="font-semibold text-hp-navy">{profile.firstName} {profile.lastName}</p>
            <p>{profile.address}</p>
          </div>
          <SelectField
            label="Choose how you want to verify your ID"
            value={details.idType}
            onChange={(event) => update({ idType: event.target.value as typeof details.idType, idVerified: false })}
          >
            <option>Driver's licence</option>
            <option>Passport</option>
            <option>Medicare card</option>
          </SelectField>
          <InputField
            label={`${details.idType} number`}
            value={details.idNumber}
            onChange={(event) => update({ idNumber: event.target.value, idVerified: false })}
          />
          {details.idVerified ? (
            <SectionComplete>ID verified</SectionComplete>
          ) : (
            <TextButton type="button" onClick={() => update({ idVerified: true })}>
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Verify ID
            </TextButton>
          )}
          {submitted && errors.idVerified ? <Callout variant="warning">{errors.idVerified}</Callout> : null}
        </div>
      </Card>

      <Card title="Where to send your income">
        <div className="grid gap-4">
          <InputField
            label="BSB"
            value={details.bsb}
            error={submitted ? errors.bsb : undefined}
            onChange={(event) => update({ bsb: event.target.value.replace(/[^\d]/g, "").slice(0, 6) })}
          />
          <InputField
            label="Account number"
            value={details.accountNumber}
            error={submitted ? errors.accountNumber : undefined}
            onChange={(event) => update({ accountNumber: event.target.value.replace(/[^\d]/g, "").slice(0, 10) })}
          />
          <InputField
            label="Account name"
            value={details.accountName}
            error={submitted ? errors.accountName : undefined}
            onChange={(event) => update({ accountName: event.target.value })}
          />
          <p className="text-xs leading-[18px] text-hp-grey">
            This is the account we'll deposit your retirement income into.
          </p>
          {bankComplete ? <SectionComplete>Payment account ready</SectionComplete> : null}
        </div>
      </Card>

      <Card title="Who you want to leave your super to">
        <div className="space-y-4">
          <ToggleField
            label="Do you want to nominate beneficiaries?"
            value={details.nominateBeneficiaries ? "yes" : "no"}
            options={[
              { label: "Yes", value: "yes" },
              { label: "Not now", value: "no" },
            ]}
            onChange={(value) => update({ nominateBeneficiaries: value === "yes" })}
          />
          <p className="text-sm leading-6 text-hp-dark">
            If you don't nominate, your super will be paid to your estate when you pass away. You can
            change beneficiaries at any time.
          </p>
          {details.nominateBeneficiaries ? (
            <div className="space-y-4">
              {details.beneficiaries.map((beneficiary, index) => (
                <div className="rounded-xl border border-hp-navy/10 bg-white p-4" key={index}>
                  <div className="grid gap-4">
                    <InputField
                      label="Name"
                      value={beneficiary.name}
                      onChange={(event) => updateBeneficiary(index, { name: event.target.value })}
                    />
                    <InputField
                      label="Relationship"
                      value={beneficiary.relationship}
                      onChange={(event) => updateBeneficiary(index, { relationship: event.target.value })}
                    />
                    <InputField
                      label="Percentage"
                      type="number"
                      min={0}
                      max={100}
                      value={beneficiary.percentage}
                      onChange={(event) => updateBeneficiary(index, { percentage: Number(event.target.value) })}
                    />
                  </div>
                </div>
              ))}
              <TextButton
                type="button"
                onClick={() =>
                  update({
                    beneficiaries: [
                      ...details.beneficiaries,
                      { name: "", relationship: "", percentage: 0 },
                    ],
                  })
                }
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add another beneficiary
              </TextButton>
              {submitted && errors.beneficiaries ? <Callout variant="warning">{errors.beneficiaries}</Callout> : null}
            </div>
          ) : (
            <SectionComplete>Beneficiaries set to not now</SectionComplete>
          )}
          {details.nominateBeneficiaries && beneficiariesComplete ? (
            <SectionComplete>Beneficiary nominations add to 100%</SectionComplete>
          ) : null}
        </div>
      </Card>

      <div className="sticky bottom-14 z-20 -mx-4 bg-gradient-to-t from-white via-white to-white/70 px-4 pb-4 pt-3 sm:static sm:mx-0 sm:bg-none sm:px-0 sm:pb-0">
        <PrimaryButton className="sm:w-full" type="submit">
          Continue
        </PrimaryButton>
      </div>
    </form>
  );

  function updateBeneficiary(index: number, patch: Partial<(typeof details.beneficiaries)[number]>) {
    update({
      beneficiaries: details.beneficiaries.map((beneficiary, itemIndex) =>
        itemIndex === index ? { ...beneficiary, ...patch } : beneficiary,
      ),
    });
  }
}

function validateDetails(details: DetailsState) {
  const errors: Record<string, string> = {};
  if (!details.idVerified) errors.idVerified = "Choose an ID type and verify it before continuing.";
  if (!/^\d{6}$/.test(details.bsb)) errors.bsb = "Enter a 6 digit BSB.";
  if (!/^\d{6,10}$/.test(details.accountNumber)) {
    errors.accountNumber = "Enter a 6 to 10 digit account number.";
  }
  if (!/^[A-Za-z ]{2,}$/.test(details.accountName.trim())) {
    errors.accountName = "Enter the account name.";
  }
  if (details.nominateBeneficiaries) {
    const hasMissingFields = details.beneficiaries.some(
      (beneficiary) => !beneficiary.name.trim() || !beneficiary.relationship.trim(),
    );
    const total = details.beneficiaries.reduce((sum, beneficiary) => sum + beneficiary.percentage, 0);
    if (hasMissingFields || total !== 100) {
      errors.beneficiaries = "Enter each beneficiary and make sure the percentages add to 100%.";
    }
  }
  return errors;
}
