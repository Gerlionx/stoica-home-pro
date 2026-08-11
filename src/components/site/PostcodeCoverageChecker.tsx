import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { checkPostcodeAgainstAreas, type CoverageArea } from "@/lib/coverage";

export function PostcodeCoverageChecker({ areas }: { areas: CoverageArea[] }) {
  const [postcode, setPostcode] = useState("");
  const [submitted, setSubmitted] = useState<string | null>(null);

  const result = submitted == null ? null : checkPostcodeAgainstAreas(submitted, areas);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitted(postcode.trim());
  }

  return (
    <div className="border border-border bg-background p-8 sm:p-10">
      <p className="eyebrow">Check my postcode</p>
      <h2 className="mt-3 font-display text-[1.45rem] tracking-[-0.02em]">Is your area covered?</h2>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        Enter a full UK postcode. We match it against the towns and postcode districts listed for each coverage area.
      </p>

      <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-3 sm:flex-row">
        <label className="sr-only" htmlFor="coverage-postcode">
          Postcode
        </label>
        <input
          id="coverage-postcode"
          value={postcode}
          onChange={(e) => setPostcode(e.target.value)}
          placeholder="e.g. AB15 9XX"
          autoComplete="postal-code"
          className="h-12 flex-1 rounded-sm border border-border bg-background px-4 text-sm outline-none focus:border-foreground"
        />
        <button
          type="submit"
          className="inline-flex h-12 items-center justify-center gap-2 rounded-sm bg-primary px-6 text-[0.8rem] font-medium tracking-[0.12em] text-primary-foreground uppercase transition-colors hover:bg-stone-deep"
        >
          Check
          <ArrowRight className="size-3.5" />
        </button>
      </form>

      {result && (
        <div
          className={
            result.status === "covered"
              ? "mt-5 border border-border bg-copper-soft/40 px-4 py-4 text-sm leading-relaxed"
              : result.status === "invalid"
                ? "mt-5 border border-border px-4 py-4 text-sm leading-relaxed text-muted-foreground"
                : "mt-5 border border-border px-4 py-4 text-sm leading-relaxed"
          }
          role="status"
        >
          <p>{result.message}</p>
          {(result.status === "outside" || result.status === "on_request") && (
            <p className="mt-3">
              <Link to="/quote" className="font-medium underline underline-offset-4">
                Send an enquiry
              </Link>{" "}
              so Alin can confirm whether your area can be covered.
            </p>
          )}
          {result.status === "covered" && (
            <p className="mt-3">
              <Link to="/quote" className="font-medium underline underline-offset-4">
                Request a quote
              </Link>{" "}
              for work at this postcode.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
