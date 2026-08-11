import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { GripVertical, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { AdminButton, AdminLayout, AdminPageHeader, Field, inputClass } from "@/components/admin/AdminLayout";
import { HomepageImageSlot } from "@/components/admin/ImagePickers";
import { img } from "@/data/mock";
import { fetchMediaFn, fetchSiteSettingsAdminFn, updateSiteSettingsFn } from "@/lib/content";

export const Route = createFileRoute("/admin/pages/homepage")({
  loader: async () => {
    const [siteSettings, media] = await Promise.all([fetchSiteSettingsAdminFn(), fetchMediaFn()]);
    return { siteSettings, media };
  },
  head: () => ({
    meta: [
      { title: "Homepage | Stoica Admin" },
      { name: "description", content: "Edit homepage copy and photos." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Homepage | Stoica Admin" },
      { property: "og:description", content: "Edit homepage copy and photos." },
    ],
  }),
  component: HomepageEditor,
});

const sections = ["Hero", "Service introduction", "Connectivity feature", "Projects", "About", "Reviews", "FAQ", "Final CTA"];

function HomepageEditor() {
  const { siteSettings, media } = Route.useLoaderData();
  const [heroTitle, setHeroTitle] = useState(
    siteSettings?.homepageHeroTitle ?? "Practical solutions for a better home.",
  );
  const [heroIntro, setHeroIntro] = useState(
    siteSettings?.homepageHeroIntro ??
      "Home repairs, improvements, painting and practical jobs — plus Wi-Fi, Ethernet and home networking across Aberdeen.",
  );
  const [aboutIntro, setAboutIntro] = useState(siteSettings?.aboutIntro ?? "");
  const [heroImageUrl, setHeroImageUrl] = useState<string | null>(siteSettings?.homepageHeroImageUrl ?? null);
  const [gatewayHome, setGatewayHome] = useState<string | null>(siteSettings?.homepageGatewayHomeImageUrl ?? null);
  const [gatewayGarden, setGatewayGarden] = useState<string | null>(siteSettings?.homepageGatewayGardenImageUrl ?? null);
  const [gatewayConnectivity, setGatewayConnectivity] = useState<string | null>(
    siteSettings?.homepageGatewayConnectivityImageUrl ?? null,
  );
  const [connectivityFeature, setConnectivityFeature] = useState<string | null>(
    siteSettings?.homepageConnectivityFeatureImageUrl ?? null,
  );
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    try {
      await updateSiteSettingsFn({
        data: {
          homepageHeroTitle: heroTitle,
          homepageHeroIntro: heroIntro,
          aboutIntro: aboutIntro || null,
          homepageHeroImageUrl: heroImageUrl,
          homepageGatewayHomeImageUrl: gatewayHome,
          homepageGatewayGardenImageUrl: gatewayGarden,
          homepageGatewayConnectivityImageUrl: gatewayConnectivity,
          homepageConnectivityFeatureImageUrl: connectivityFeature,
        },
      });
      toast.success("Homepage saved.");
    } catch {
      toast.error("Could not save homepage content.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminLayout>
      <AdminPageHeader
        title="Homepage"
        subtitle="Edit hero copy and the photos shown on the public homepage."
        actions={
          <>
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-sm border border-border bg-surface px-4 text-[0.8rem] font-medium hover:bg-surface-2"
            >
              Preview
            </a>
            <AdminButton onClick={() => void save()}>{saving ? "Saving…" : "Save changes"}</AdminButton>
          </>
        }
      />
      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <section className="rounded-sm border border-border p-5">
          <h2 className="font-display text-lg tracking-[-0.02em]">Sections</h2>
          <p className="mt-1 text-sm text-muted-foreground">Section order is fixed in this build.</p>
          <ul className="mt-4 space-y-2">
            {sections.map((s, i) => (
              <li key={s} className="flex min-h-[48px] items-center gap-3 rounded-sm border border-border px-3">
                <GripVertical className="size-4 cursor-grab text-muted-foreground" />
                <span className="flex-1 truncate text-sm">{s}</span>
                {i === 6 ? <EyeOff className="size-4 text-muted-foreground" /> : <Eye className="size-4 text-muted-foreground" />}
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-6">
          <div className="space-y-5 rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">Hero copy</h2>
            <Field label="Headline">
              <input className={inputClass} value={heroTitle} onChange={(e) => setHeroTitle(e.target.value)} />
            </Field>
            <Field label="Supporting copy">
              <textarea
                rows={3}
                className={`${inputClass} resize-none`}
                value={heroIntro}
                onChange={(e) => setHeroIntro(e.target.value)}
              />
            </Field>
          </div>

          <div className="space-y-4 rounded-sm border border-border p-5">
            <div>
              <h2 className="font-display text-lg tracking-[-0.02em]">Homepage photos</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Replace any starter photo with an upload from Media. Reset restores the original default.
              </p>
            </div>
            <HomepageImageSlot
              label="Hero photo"
              hint="Large image on the right of the homepage hero."
              value={heroImageUrl}
              fallbackSrc={img.heroHome}
              media={media}
              onChange={setHeroImageUrl}
            />
            <HomepageImageSlot
              label="Home gateway"
              hint="Photo under “Home” in What can we help with?"
              value={gatewayHome}
              fallbackSrc={img.serviceHome}
              media={media}
              onChange={setGatewayHome}
            />
            <HomepageImageSlot
              label="Garden gateway"
              hint="Photo under “Garden”."
              value={gatewayGarden}
              fallbackSrc={img.workPergola}
              media={media}
              onChange={setGatewayGarden}
            />
            <HomepageImageSlot
              label="Connectivity gateway"
              hint="Photo under “Connectivity”."
              value={gatewayConnectivity}
              fallbackSrc={img.serviceConnectivity}
              media={media}
              onChange={setGatewayConnectivity}
            />
            <HomepageImageSlot
              label="Connectivity feature block"
              hint="Photo inside the dark Connectivity section."
              value={connectivityFeature}
              fallbackSrc={img.workWifi}
              media={media}
              onChange={setConnectivityFeature}
            />
          </div>

          <div className="space-y-5 rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">About intro</h2>
            <p className="text-sm text-muted-foreground">Used at the top of the About page.</p>
            <Field label="Intro paragraph">
              <textarea
                rows={4}
                className={`${inputClass} resize-none`}
                value={aboutIntro}
                onChange={(e) => setAboutIntro(e.target.value)}
                placeholder="Leave blank to use the default copy."
              />
            </Field>
          </div>

          <Link to="/admin/pages" className="block text-center text-sm underline underline-offset-4">
            Back to pages
          </Link>
        </section>
      </div>
    </AdminLayout>
  );
}
