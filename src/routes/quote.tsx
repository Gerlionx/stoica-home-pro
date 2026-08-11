import { createFileRoute, Link } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, ImagePlus, Loader2, X } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { ButtonLink } from "@/components/site/blocks";
import { quoteOptions } from "@/data/mock";
import { createEnquiryFn } from "@/lib/content";
import { normalizeImageFiles } from "@/lib/normalize-image";

type PreferredContact = "Phone" | "WhatsApp" | "Email";

export const Route = createFileRoute("/quote")({
  head: () => ({
    meta: [
      { title: "Request a Quote — Stoica Home Services, Aberdeen" },
      { name: "description", content: "Tell Alin what you need in a few short steps. Describe the problem, add a postcode and photos, and choose how you'd like to be contacted." },
      { property: "og:title", content: "Request a quote | Stoica Home Services" },
      { property: "og:description", content: "You don't need to know what the job is called. Describe the problem and go from there." },
    ],
  }),
  component: QuotePage,
});

const steps = ["What can we help with?", "Tell us about the job", "Where is the job?", "Show us if you can", "How should we contact you?", "Review your request"];
const field = "min-h-[48px] w-full rounded-sm border border-border bg-background px-4 py-3 text-[1rem] outline-none transition-colors focus:border-primary";

function QuotePage() {
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const [done, setDone] = useState(false);
  const [jobDescription, setJobDescription] = useState("");
  const [postcode, setPostcode] = useState("");
  const [town, setTown] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [cname, setCname] = useState("");
  const [cphone, setCphone] = useState("");
  const [cemail, setCemail] = useState("");
  const [contact, setContact] = useState<PreferredContact>("Phone");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const toggle = (o: string) => setPicked((p) => (p.includes(o) ? p.filter((x) => x !== o) : [...p, o]));

  async function handlePhotosSelected(files: FileList | null) {
    if (!files || !files.length) return;
    setUploading(true);
    setUploadError(null);
    try {
      const normalized = await normalizeImageFiles(files);
      const formData = new FormData();
      normalized.forEach((file) => formData.append("file", file));
      const res = await fetch("/api/enquiry-photos/upload", { method: "POST", body: formData });
      const data = (await res.json()) as { urls?: string[]; error?: string };
      if (!res.ok || !data.urls) {
        setUploadError(data.error ?? "Could not upload those photos.");
        return;
      }
      setPhotos((p) => [...p, ...data.urls!]);
    } catch {
      setUploadError("Could not upload those photos — check your connection and try again.");
    } finally {
      setUploading(false);
    }
  }

  async function handleFinalSubmit() {
    if (!cname.trim()) {
      setSubmitError("Please add your name before sending.");
      setStep(4);
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    try {
      await createEnquiryFn({
        data: {
          name: cname.trim(),
          problem: jobDescription.trim() || (picked.length ? `Interested in: ${picked.join(", ")}` : "No description provided"),
          postcode: postcode.trim() || undefined,
          town: town.trim() || undefined,
          area: town.trim() || undefined,
          phone: cphone.trim() || undefined,
          email: cemail.trim() || undefined,
          preferredContact: contact,
          serviceLabel: picked.length ? picked.join(", ") : undefined,
          photoUrls: photos,
        },
      });
      setDone(true);
    } catch {
      setSubmitError("Something went wrong sending your request. Please try again or call directly.");
      setStep(5);
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <SiteLayout>
        <section className="shell flex min-h-[70vh] flex-col items-center justify-center py-24 text-center">
          <div className="grid size-14 place-items-center rounded-full bg-primary text-primary-foreground">
            <Check className="size-6" />
          </div>
          <p className="eyebrow mt-8">Request sent</p>
          <h1 className="display-lg mt-4 max-w-[16ch]">Thank you. Your request is with Alin.</h1>
          <p className="mt-6 max-w-[46ch] text-[1.05rem] leading-relaxed text-muted-foreground">
            Your enquiry has been received and Alin will be in touch using your preferred contact method.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <ButtonLink to="/projects" variant="outline">Explore our work</ButtonLink>
            <ButtonLink to="/">Back to home</ButtonLink>
          </div>
        </section>
      </SiteLayout>
    );
  }

  return (
    <SiteLayout>
      <div className="shell py-12 md:py-16">
        <nav aria-label="Breadcrumb" className="mb-10 flex items-center gap-2 text-xs text-muted-foreground">
          <Link to="/" className="hover:text-foreground">Home</Link>
          <span aria-hidden>/</span>
          <span className="text-foreground">Request a quote</span>
        </nav>

        <div className="grid gap-12 lg:grid-cols-[0.6fr_1.4fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className="eyebrow">Request a quote</p>
            <h1 className="display-lg mt-4 max-w-[12ch]">Tell Alin what you need.</h1>
            <ol className="mt-10 space-y-1">
              {steps.map((s, i) => (
                <li key={s}>
                  <button
                    type="button"
                    onClick={() => setStep(i)}
                    className={`flex min-h-[44px] w-full items-center gap-4 border-l-2 py-2 pl-4 text-left text-[0.95rem] transition-colors ${
                      i === step ? "border-copper text-foreground" : "border-border text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <span className="font-display text-xs">0{i + 1}</span>
                    {s}
                  </button>
                </li>
              ))}
            </ol>
          </div>

          <div className="border border-border bg-surface p-6 md:p-10">
            <p className="eyebrow">Step {step + 1} of 6</p>
            <h2 className="display-md mt-3">{steps[step]}</h2>

            <div className="mt-8">
              {step === 0 && (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {quoteOptions.map((o) => {
                    const on = picked.includes(o);
                    return (
                      <button
                        key={o}
                        type="button"
                        aria-pressed={on}
                        onClick={() => toggle(o)}
                        className={`flex min-h-[92px] flex-col justify-between rounded-sm border p-4 text-left transition-colors ${
                          on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background hover:border-foreground/40"
                        }`}
                      >
                        <span className="font-display text-[1.05rem] tracking-[-0.02em]">{o}</span>
                        <span className="text-[0.7rem] tracking-[0.12em] uppercase opacity-70">{on ? "Selected" : "Select"}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {step === 1 && (
                <div>
                  <label htmlFor="job" className="eyebrow">In your own words</label>
                  <textarea
                    id="job"
                    rows={8}
                    className={`${field} mt-3 resize-none`}
                    placeholder="Tell Alin what's happening or what you'd like done. You don't need to know the technical name for it."
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                  />
                  <p className="mt-3 text-sm text-muted-foreground">Several jobs? List them all — they can usually be grouped into one visit.</p>
                </div>
              )}

              {step === 2 && (
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="postcode" className="eyebrow">Postcode</label>
                    <input
                      id="postcode"
                      className={`${field} mt-3`}
                      placeholder="AB15 …"
                      value={postcode}
                      onChange={(e) => setPostcode(e.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="town" className="eyebrow">Town or area</label>
                    <input
                      id="town"
                      className={`${field} mt-3`}
                      placeholder="Cults, Aberdeen"
                      value={town}
                      onChange={(e) => setTown(e.target.value)}
                    />
                  </div>
                  <p className="text-sm text-muted-foreground sm:col-span-2">
                    Used to confirm coverage and travel.
                  </p>
                </div>
              )}

              {step === 3 && (
                <div>
                  <div className="grid min-h-[180px] place-items-center rounded-sm border border-dashed border-border bg-background p-10 text-center">
                    <div>
                      <ImagePlus className="mx-auto size-6 text-muted-foreground" />
                      <p className="mt-4 font-display text-[1.1rem]">Add photos of the job</p>
                      <p className="mt-1 text-sm text-muted-foreground">or</p>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={(e) => {
                          void handlePhotosSelected(e.target.files);
                          e.target.value = "";
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploading}
                        className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-sm border border-foreground/25 px-5 text-[0.78rem] font-medium tracking-[0.12em] uppercase disabled:opacity-60"
                      >
                        {uploading && <Loader2 className="size-3.5 animate-spin" />}
                        {uploading ? "Uploading…" : "Choose photos"}
                      </button>
                      <p className="mt-4 text-xs text-muted-foreground">Optional, but a couple of photos usually helps.</p>
                      {uploadError && <p className="mt-2 text-xs text-destructive">{uploadError}</p>}
                    </div>
                  </div>
                  <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                    {photos.map((p, i) => (
                      <div key={p} className="media-frame group relative aspect-square">
                        <img src={p} alt="" loading="lazy" className="size-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setPhotos((list) => list.filter((_, k) => k !== i))}
                          aria-label="Remove photo"
                          className="absolute top-2 right-2 grid size-8 place-items-center rounded-full bg-background/90"
                        >
                          <X className="size-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-5">
                  <div>
                    <label htmlFor="cname" className="eyebrow">Name</label>
                    <input
                      id="cname"
                      className={`${field} mt-3`}
                      placeholder="Your name"
                      value={cname}
                      onChange={(e) => setCname(e.target.value)}
                    />
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="cphone" className="eyebrow">Phone</label>
                      <input
                        id="cphone"
                        className={`${field} mt-3`}
                        placeholder="07…"
                        value={cphone}
                        onChange={(e) => setCphone(e.target.value)}
                      />
                    </div>
                    <div>
                      <label htmlFor="cemail" className="eyebrow">Email</label>
                      <input
                        id="cemail"
                        type="email"
                        className={`${field} mt-3`}
                        placeholder="you@example.co.uk"
                        value={cemail}
                        onChange={(e) => setCemail(e.target.value)}
                      />
                    </div>
                  </div>
                  <fieldset>
                    <legend className="eyebrow">Preferred contact</legend>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {(["Phone", "WhatsApp", "Email"] as const).map((c) => (
                        <button
                          key={c}
                          type="button"
                          aria-pressed={contact === c}
                          onClick={() => setContact(c)}
                          className={`min-h-[44px] rounded-sm border px-5 text-[0.78rem] font-medium tracking-[0.12em] uppercase transition-colors ${
                            contact === c ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background"
                          }`}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                </div>
              )}

              {step === 5 && (
                <div>
                  <dl className="divide-y divide-border border-y border-border">
                    {[
                      ["Services", picked.length ? picked.join(", ") : "Not selected"],
                      ["Job description", jobDescription.trim() || "Not provided"],
                      ["Location", [postcode, town].filter(Boolean).join(" · ") || "Not provided"],
                      ["Photos", `${photos.length} attached`],
                      ["Contact", `${cname.trim() || "Not provided"} · Preferred: ${contact}`],
                    ].map(([k, v]) => (
                      <div key={k} className="grid gap-1 py-4 sm:grid-cols-[10rem_1fr]">
                        <dt className="eyebrow pt-1">{k}</dt>
                        <dd className="text-[1rem]">{v}</dd>
                      </div>
                    ))}
                  </dl>
                  {submitError && <p className="mt-4 text-sm text-destructive">{submitError}</p>}
                  <button
                    type="button"
                    onClick={() => void handleFinalSubmit()}
                    disabled={submitting}
                    className="mt-8 inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-sm bg-primary px-6 text-[0.8rem] font-medium tracking-[0.12em] text-primary-foreground uppercase transition-colors hover:bg-stone-deep disabled:opacity-60"
                  >
                    {submitting && <Loader2 className="size-4 animate-spin" />}
                    {submitting ? "Sending…" : "Send my request"}
                  </button>
                </div>
              )}
            </div>

            <div className="mt-10 flex items-center justify-between border-t border-border pt-6">
              <button
                type="button"
                disabled={step === 0}
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                className="inline-flex min-h-[44px] items-center gap-2 text-[0.78rem] font-medium tracking-[0.12em] uppercase disabled:opacity-30"
              >
                <ArrowLeft className="size-3.5" /> Back
              </button>
              {step < 5 && (
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.min(5, s + 1))}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-sm bg-primary px-5 text-[0.78rem] font-medium tracking-[0.12em] text-primary-foreground uppercase"
                >
                  Continue <ArrowRight className="size-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </SiteLayout>
  );
}
