import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, ImagePlus, X } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { ButtonLink } from "@/components/site/blocks";
import { img, quoteOptions } from "@/data/mock";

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
  const [photos, setPhotos] = useState([img.workMounting, img.serviceHome]);
  const [contact, setContact] = useState("Phone");

  const toggle = (o: string) => setPicked((p) => (p.includes(o) ? p.filter((x) => x !== o) : [...p, o]));

  if (done) {
    return (
      <SiteLayout>
        <section className="shell flex min-h-[70vh] flex-col items-center justify-center py-24 text-center">
          <div className="grid size-14 place-items-center rounded-full bg-primary text-primary-foreground">
            <Check className="size-6" />
          </div>
          <p className="eyebrow mt-8">Request prepared</p>
          <h1 className="display-lg mt-4 max-w-[16ch]">Thank you. Your request is ready for Alin.</h1>
          <p className="mt-6 max-w-[46ch] text-[1.05rem] leading-relaxed text-muted-foreground">
            In production this enquiry will be sent to the business and appear in the admin centre. For this
            prototype nothing has been submitted.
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
                  />
                  <p className="mt-3 text-sm text-muted-foreground">Several jobs? List them all — they can usually be grouped into one visit.</p>
                </div>
              )}

              {step === 2 && (
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="postcode" className="eyebrow">Postcode</label>
                    <input id="postcode" className={`${field} mt-3`} placeholder="AB15 …" />
                  </div>
                  <div>
                    <label htmlFor="town" className="eyebrow">Town or area</label>
                    <input id="town" className={`${field} mt-3`} placeholder="Cults, Aberdeen" />
                  </div>
                  <p className="text-sm text-muted-foreground sm:col-span-2">
                    Used to confirm coverage and travel. Nothing is stored in this prototype.
                  </p>
                </div>
              )}

              {step === 3 && (
                <div>
                  <div className="grid min-h-[180px] place-items-center rounded-sm border border-dashed border-border bg-background p-10 text-center">
                    <div>
                      <ImagePlus className="mx-auto size-6 text-muted-foreground" />
                      <p className="mt-4 font-display text-[1.1rem]">Drag photos here</p>
                      <p className="mt-1 text-sm text-muted-foreground">or</p>
                      <button
                        type="button"
                        onClick={() => setPhotos((p) => [...p, img.workEthernet])}
                        className="mt-3 min-h-[44px] rounded-sm border border-foreground/25 px-5 text-[0.78rem] font-medium tracking-[0.12em] uppercase"
                      >
                        Add photos
                      </button>
                      <p className="mt-4 text-xs text-muted-foreground">Prototype only — no files are uploaded.</p>
                    </div>
                  </div>
                  <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                    {photos.map((p, i) => (
                      <div key={i} className="media-frame group relative aspect-square">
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
                    <input id="cname" className={`${field} mt-3`} placeholder="Your name" />
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="cphone" className="eyebrow">Phone</label>
                      <input id="cphone" className={`${field} mt-3`} placeholder="07…" />
                    </div>
                    <div>
                      <label htmlFor="cemail" className="eyebrow">Email</label>
                      <input id="cemail" type="email" className={`${field} mt-3`} placeholder="you@example.co.uk" />
                    </div>
                  </div>
                  <fieldset>
                    <legend className="eyebrow">Preferred contact</legend>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {["Phone", "WhatsApp", "Email"].map((c) => (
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
                      ["Job description", "Example: Wi-Fi doesn't reach the garden office and I'd like a wired connection if possible."],
                      ["Location", "AB15 · Cults, Aberdeen"],
                      ["Photos", `${photos.length} attached`],
                      ["Contact", `Sample Customer · Preferred: ${contact}`],
                    ].map(([k, v]) => (
                      <div key={k} className="grid gap-1 py-4 sm:grid-cols-[10rem_1fr]">
                        <dt className="eyebrow pt-1">{k}</dt>
                        <dd className="text-[1rem]">{v}</dd>
                      </div>
                    ))}
                  </dl>
                  <button
                    type="button"
                    onClick={() => setDone(true)}
                    className="mt-8 inline-flex min-h-[52px] w-full items-center justify-center rounded-sm bg-primary px-6 text-[0.8rem] font-medium tracking-[0.12em] text-primary-foreground uppercase transition-colors hover:bg-stone-deep"
                  >
                    Send my request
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
