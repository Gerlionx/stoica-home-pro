import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { AdminButton, AdminLayout, AdminPageHeader, Field, inputClass } from "@/components/admin/AdminLayout";
import { business as fallbackBusiness } from "@/data/mock";
import { fetchBusinessFn, updateBusinessSettingsFn } from "@/lib/content";

export const Route = createFileRoute("/admin/settings")({
  loader: async () => {
    const business = await fetchBusinessFn();
    return { business };
  },
  head: () => ({
    meta: [
      { title: "Business details | Stoica Admin" },
      { name: "description", content: "Manage business contact details and hours." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Business details | Stoica Admin" },
      { property: "og:description", content: "Manage business contact details and hours." },
    ],
  }),
  component: AdminSettings,
});

const verification = ["insuranceText", "qualificationsText", "membershipsText"] as const;
const verificationLabels: Record<(typeof verification)[number], string> = {
  insuranceText: "Public liability insurance",
  qualificationsText: "Qualifications",
  membershipsText: "Trade memberships",
};

function AdminSettings() {
  const { business: dbBusiness } = Route.useLoaderData();
  const [name, setName] = useState(dbBusiness?.name ?? fallbackBusiness.name);
  const [ownerName, setOwnerName] = useState(dbBusiness?.ownerName ?? fallbackBusiness.owner);
  const [domain, setDomain] = useState(dbBusiness?.domain ?? fallbackBusiness.domain);
  const [areaSummary, setAreaSummary] = useState(dbBusiness?.areaSummary ?? fallbackBusiness.area);
  const [addressLine1, setAddressLine1] = useState(dbBusiness?.addressLine1 ?? fallbackBusiness.addressLine1);
  const [addressCity, setAddressCity] = useState(dbBusiness?.addressCity ?? fallbackBusiness.addressCity);
  const [addressPostcode, setAddressPostcode] = useState(dbBusiness?.addressPostcode ?? fallbackBusiness.addressPostcode);
  const [addressCountry, setAddressCountry] = useState(dbBusiness?.addressCountry ?? fallbackBusiness.addressCountry);
  const [mapLat, setMapLat] = useState(dbBusiness?.mapLat ?? fallbackBusiness.mapLat);
  const [mapLng, setMapLng] = useState(dbBusiness?.mapLng ?? fallbackBusiness.mapLng);
  const [phoneLabel, setPhoneLabel] = useState(dbBusiness?.phoneLabel ?? fallbackBusiness.phoneLabel);
  const [phone, setPhone] = useState(dbBusiness?.phone ?? fallbackBusiness.phone);
  const [email, setEmail] = useState(dbBusiness?.email ?? fallbackBusiness.email);
  const [whatsapp, setWhatsapp] = useState(dbBusiness?.whatsapp ?? fallbackBusiness.whatsapp);
  const [hours, setHours] = useState(dbBusiness?.hours ?? fallbackBusiness.hours);
  const [verificationText, setVerificationText] = useState<Record<string, string>>({
    insuranceText: dbBusiness?.insuranceText ?? "",
    qualificationsText: dbBusiness?.qualificationsText ?? "",
    membershipsText: dbBusiness?.membershipsText ?? "",
  });
  const [saving, setSaving] = useState(false);

  function setHourTime(day: string, time: string) {
    setHours((h) => h.map((x) => (x.day === day ? { ...x, time } : x)));
  }

  async function save() {
    setSaving(true);
    try {
      await updateBusinessSettingsFn({
        data: {
          name,
          ownerName,
          domain,
          phone,
          phoneLabel,
          email,
          whatsapp,
          areaSummary,
          addressLine1,
          addressCity,
          addressPostcode,
          addressCountry,
          mapLat,
          mapLng,
          hours,
          insuranceText: verificationText["insuranceText"] || null,
          qualificationsText: verificationText["qualificationsText"] || null,
          membershipsText: verificationText["membershipsText"] || null,
        },
      });
      toast.success("Business details saved.");
    } catch {
      toast.error("Could not save business details.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminLayout>
      <AdminPageHeader
        title="Business details"
        subtitle="Used across the website footer, contact page and structured data."
        actions={<AdminButton onClick={() => void save()}>{saving ? "Saving…" : "Save changes"}</AdminButton>}
      />
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="space-y-5 rounded-sm border border-border p-5">
          <h2 className="font-display text-lg tracking-[-0.02em]">Business</h2>
          <Field label="Business name"><input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} /></Field>
          <Field label="Owner"><input className={inputClass} value={ownerName} onChange={(e) => setOwnerName(e.target.value)} /></Field>
          <Field label="Domain"><input className={inputClass} value={domain} onChange={(e) => setDomain(e.target.value)} /></Field>
          <Field label="Service area"><input className={inputClass} value={areaSummary} onChange={(e) => setAreaSummary(e.target.value)} /></Field>
          <Field label="Address line"><input className={inputClass} value={addressLine1 ?? ""} onChange={(e) => setAddressLine1(e.target.value)} /></Field>
          <Field label="City"><input className={inputClass} value={addressCity ?? ""} onChange={(e) => setAddressCity(e.target.value)} /></Field>
          <Field label="Postcode"><input className={inputClass} value={addressPostcode ?? ""} onChange={(e) => setAddressPostcode(e.target.value)} /></Field>
          <Field label="Country"><input className={inputClass} value={addressCountry ?? ""} onChange={(e) => setAddressCountry(e.target.value)} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Map latitude"><input className={inputClass} value={mapLat ?? ""} onChange={(e) => setMapLat(e.target.value)} /></Field>
            <Field label="Map longitude"><input className={inputClass} value={mapLng ?? ""} onChange={(e) => setMapLng(e.target.value)} /></Field>
          </div>
        </section>
        <section className="space-y-5 rounded-sm border border-border p-5">
          <h2 className="font-display text-lg tracking-[-0.02em]">Contact</h2>
          <Field label="Phone label"><input className={inputClass} value={phoneLabel} onChange={(e) => setPhoneLabel(e.target.value)} /></Field>
          <Field label="Phone number"><input className={inputClass} value={phone} onChange={(e) => setPhone(e.target.value)} /></Field>
          <Field label="Email"><input className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
          <Field label="WhatsApp"><input className={inputClass} value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} /></Field>
        </section>
        <section className="space-y-4 rounded-sm border border-border p-5">
          <h2 className="font-display text-lg tracking-[-0.02em]">Operating hours</h2>
          {hours.map((h) => (
            <div key={h.day} className="grid gap-3 sm:grid-cols-2">
              <input className={inputClass} value={h.day} disabled />
              <input className={inputClass} value={h.time} onChange={(e) => setHourTime(h.day, e.target.value)} />
            </div>
          ))}
        </section>
        <section className="rounded-sm border border-border p-5">
          <h2 className="font-display text-lg tracking-[-0.02em]">Verification</h2>
          <p className="mt-1 text-sm text-muted-foreground">Left blank until confirmed — nothing is published until you add it here.</p>
          <div className="mt-4 space-y-4">
            {verification.map((v) => (
              <Field key={v} label={verificationLabels[v]} hint="Shown in the footer once provided.">
                <input
                  className={inputClass}
                  placeholder="Not yet provided"
                  value={verificationText[v] ?? ""}
                  onChange={(e) => setVerificationText((t) => ({ ...t, [v]: e.target.value }))}
                />
              </Field>
            ))}
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}
