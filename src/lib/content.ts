import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const familySchema = z.enum(["Home", "Garden", "Connectivity"]);
const contentStatusSchema = z.enum(["Published", "Draft", "Hidden"]);
const projectStatusSchema = z.enum(["Published", "Draft"]);
const ratioSchema = z.enum(["tall", "wide"]);
const areaPrioritySchema = z.enum(["Primary", "Secondary", "On request"]);
const preferredContactSchema = z.enum(["Phone", "WhatsApp", "Email"]);
const enquiryStatusSchema = z.enum([
  "New",
  "Contacted",
  "Quote needed",
  "Quoted",
  "Booked",
  "Completed",
  "Closed",
]);

async function requireAdmin() {
  const { requireAdminSession } = await import("@/lib/admin-guard");
  return requireAdminSession();
}

// ---------------------------------------------------------------------------
// Public reads
// ---------------------------------------------------------------------------

export const fetchPublishedServicesFn = createServerFn({ method: "GET" }).handler(async () => {
  const { listPublishedServices } = await import("@/lib/content.server");
  return listPublishedServices();
});

export const fetchServiceContentFn = createServerFn({ method: "GET" })
  .validator((slug: string) => slug)
  .handler(async ({ data: slug }) => {
    const { getServiceContentBySlug } = await import("@/lib/content.server");
    return getServiceContentBySlug(slug);
  });

export const fetchPublishedProjectsFn = createServerFn({ method: "GET" }).handler(async () => {
  const { listPublishedProjects } = await import("@/lib/content.server");
  return listPublishedProjects();
});

export const fetchProjectFn = createServerFn({ method: "GET" })
  .validator((slug: string) => slug)
  .handler(async ({ data: slug }) => {
    const { getProjectBySlug } = await import("@/lib/content.server");
    return getProjectBySlug(slug);
  });

export const fetchBusinessFn = createServerFn({ method: "GET" }).handler(async () => {
  const { getBusiness } = await import("@/lib/content.server");
  return getBusiness();
});

export const fetchPublishedReviewsFn = createServerFn({ method: "GET" }).handler(async () => {
  const { listPublishedReviews } = await import("@/lib/content.server");
  return listPublishedReviews();
});

export const fetchActiveAreasFn = createServerFn({ method: "GET" }).handler(async () => {
  const { listActiveAreas } = await import("@/lib/content.server");
  return listActiveAreas();
});

export const fetchSiteFaqsFn = createServerFn({ method: "GET" }).handler(async () => {
  const { listSiteFaqs } = await import("@/lib/content.server");
  return listSiteFaqs();
});

export const fetchSiteSettingsFn = createServerFn({ method: "GET" }).handler(async () => {
  const { getSiteSettings } = await import("@/lib/content.server");
  return getSiteSettings();
});

// ---------------------------------------------------------------------------
// Enquiries — public write, admin reads/writes
// ---------------------------------------------------------------------------

const createEnquirySchema = z.object({
  name: z.string().min(1),
  problem: z.string().min(1),
  area: z.string().optional(),
  postcode: z.string().optional(),
  town: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional(),
  preferredContact: preferredContactSchema.optional(),
  serviceLabel: z.string().optional(),
  photoUrls: z
    .array(
      z
        .string()
        .regex(
          /^\/uploads\/[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(jpg|jpeg|png|webp)$/i,
          "Invalid photo URL",
        ),
    )
    .max(8)
    .optional(),
});

export const createEnquiryFn = createServerFn({ method: "POST" })
  .validator(createEnquirySchema)
  .handler(async ({ data }) => {
    const { createEnquiry } = await import("@/lib/content.server");
    const { filterSafeUploadUrls } = await import("@/lib/media.server");
    const enquiry = await createEnquiry({
      ...data,
      email: data.email || undefined,
      photoUrls: filterSafeUploadUrls(data.photoUrls),
    });

    if (enquiry) {
      const { sendEnquiryNotification } = await import("@/lib/email");
      // Fire-and-forget — the enquiry is already saved, a missing/misconfigured
      // SMTP setup must never block or fail the customer-facing submission.
      void sendEnquiryNotification({
        id: enquiry.id,
        name: enquiry.name,
        problem: enquiry.problem,
        area: enquiry.area,
        postcode: enquiry.postcode,
        town: enquiry.town,
        email: enquiry.email,
        phone: enquiry.phone,
        preferredContact: enquiry.preferredContact,
        serviceLabel: enquiry.serviceLabel,
      }).catch((error) => console.error("[email] enquiry notification failed", error));
    }

    return enquiry;
  });

export const fetchAllEnquiriesFn = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdmin();
  const { listEnquiries } = await import("@/lib/content.server");
  return listEnquiries();
});

export const fetchEnquiryFn = createServerFn({ method: "GET" })
  .validator((id: string) => id)
  .handler(async ({ data: id }) => {
    await requireAdmin();
    const { getEnquiry } = await import("@/lib/content.server");
    return getEnquiry(id);
  });

export const updateEnquiryStatusFn = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string(), status: enquiryStatusSchema }))
  .handler(async ({ data }) => {
    await requireAdmin();
    const { updateEnquiryStatus } = await import("@/lib/content.server");
    return updateEnquiryStatus(data.id, data.status);
  });

export const updateEnquiryNotesFn = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string(), notes: z.string() }))
  .handler(async ({ data }) => {
    await requireAdmin();
    const { updateEnquiryNotes } = await import("@/lib/content.server");
    return updateEnquiryNotes(data.id, data.notes);
  });

export const fetchDashboardStatsFn = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdmin();
  const { getDashboardStats } = await import("@/lib/content.server");
  return getDashboardStats();
});

export const fetchNewEnquiryCountFn = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdmin();
  const { countNewEnquiries } = await import("@/lib/content.server");
  return countNewEnquiries();
});

// ---------------------------------------------------------------------------
// Business settings (admin)
// ---------------------------------------------------------------------------

const businessSettingsSchema = z.object({
  name: z.string().min(1),
  ownerName: z.string().min(1),
  domain: z.string().min(1),
  phone: z.string().min(1),
  phoneLabel: z.string().min(1),
  email: z.string().min(1),
  whatsapp: z.string().min(1),
  areaSummary: z.string().min(1),
  addressLine1: z.string().nullable().optional(),
  addressCity: z.string().nullable().optional(),
  addressPostcode: z.string().nullable().optional(),
  addressCountry: z.string().nullable().optional(),
  mapLat: z.string().nullable().optional(),
  mapLng: z.string().nullable().optional(),
  hours: z.array(z.object({ day: z.string(), time: z.string() })),
  insuranceText: z.string().nullable().optional(),
  qualificationsText: z.string().nullable().optional(),
  membershipsText: z.string().nullable().optional(),
});

export const updateBusinessSettingsFn = createServerFn({ method: "POST" })
  .validator(businessSettingsSchema)
  .handler(async ({ data }) => {
    await requireAdmin();
    const { updateBusinessSettings } = await import("@/lib/content.server");
    return updateBusinessSettings(data);
  });

// ---------------------------------------------------------------------------
// Services (admin)
// ---------------------------------------------------------------------------

export const fetchAllServicesAdminFn = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdmin();
  const { listAllServices } = await import("@/lib/content.server");
  return listAllServices();
});

export const fetchServiceAdminBySlugFn = createServerFn({ method: "GET" })
  .validator((slug: string) => slug)
  .handler(async ({ data: slug }) => {
    await requireAdmin();
    const { getServiceAdminBySlug } = await import("@/lib/content.server");
    return getServiceAdminBySlug(slug);
  });

const serviceBodySchema = z.object({
  heroEyebrow: z.string(),
  heroTitle: z.string(),
  heroIntro: z.string(),
  heroImageKey: z.string(),
  problemTitle: z.string(),
  problemBody: z.string(),
  problemBullets: z.array(z.string()),
  explainTitle: z.string(),
  explainBody: z.array(z.string()),
  included: z.array(z.string()),
  scenarios: z.array(z.object({ title: z.string(), body: z.string() })),
  galleryKeys: z.array(z.string()),
});

const upsertServiceSchema = z.object({
  id: z.string().optional(),
  slug: z.string().min(1),
  title: z.string().min(1),
  family: familySchema,
  shortDescription: z.string().min(1),
  imageKey: z.string().min(1),
  status: contentStatusSchema,
  featured: z.boolean(),
  priceLabel: z.string().min(1),
  sortOrder: z.number().int(),
  seoTitle: z.string().nullable().optional(),
  seoDescription: z.string().nullable().optional(),
  body: serviceBodySchema,
  faqs: z.array(z.object({ question: z.string(), answer: z.string() })),
  relatedServiceSlugs: z.array(z.string()),
});

export const upsertServiceFn = createServerFn({ method: "POST" })
  .validator(upsertServiceSchema)
  .handler(async ({ data }) => {
    await requireAdmin();
    const { upsertService } = await import("@/lib/content.server");
    return upsertService(data);
  });

export const setServiceStatusFn = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string(), status: contentStatusSchema }))
  .handler(async ({ data }) => {
    await requireAdmin();
    const { setServiceStatus } = await import("@/lib/content.server");
    return setServiceStatus(data.id, data.status);
  });

export const deleteServiceFn = createServerFn({ method: "POST" })
  .validator((id: string) => id)
  .handler(async ({ data: id }) => {
    await requireAdmin();
    const { deleteService } = await import("@/lib/content.server");
    await deleteService(id);
    return { ok: true };
  });

// ---------------------------------------------------------------------------
// Projects (admin)
// ---------------------------------------------------------------------------

export const fetchAllProjectsAdminFn = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdmin();
  const { listAllProjects } = await import("@/lib/content.server");
  return listAllProjects();
});

export const fetchProjectAdminBySlugFn = createServerFn({ method: "GET" })
  .validator((slug: string) => slug)
  .handler(async ({ data: slug }) => {
    await requireAdmin();
    const { getProjectAdminBySlug } = await import("@/lib/content.server");
    return getProjectAdminBySlug(slug);
  });

const upsertProjectSchema = z.object({
  id: z.string().optional(),
  slug: z.string().min(1),
  title: z.string().min(1),
  family: familySchema,
  location: z.string().min(1),
  outcome: z.string().min(1),
  coverImageKey: z.string().min(1),
  galleryKeys: z.array(z.string()),
  projectDateLabel: z.string().min(1),
  status: projectStatusSchema,
  featured: z.boolean(),
  ratio: ratioSchema,
  summary: z.string(),
  problem: z.string(),
  result: z.string(),
  whatWeDid: z.array(z.string()),
  testimonialBody: z.string().nullable().optional(),
  testimonialName: z.string().nullable().optional(),
  seoTitle: z.string().nullable().optional(),
  seoDescription: z.string().nullable().optional(),
  serviceSlugs: z.array(z.string()),
});

export const upsertProjectFn = createServerFn({ method: "POST" })
  .validator(upsertProjectSchema)
  .handler(async ({ data }) => {
    await requireAdmin();
    const { upsertProject } = await import("@/lib/content.server");
    return upsertProject(data);
  });

export const setProjectStatusFn = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string(), status: projectStatusSchema }))
  .handler(async ({ data }) => {
    await requireAdmin();
    const { setProjectStatus } = await import("@/lib/content.server");
    return setProjectStatus(data.id, data.status);
  });

// ---------------------------------------------------------------------------
// Reviews (admin)
// ---------------------------------------------------------------------------

export const fetchAllReviewsFn = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdmin();
  const { listAllReviews } = await import("@/lib/content.server");
  return listAllReviews();
});

const reviewSourceUrlSchema = z
  .string()
  .trim()
  .max(2000)
  .nullable()
  .optional()
  .transform((v) => {
    const value = v?.trim() ?? "";
    return value.length ? value : null;
  })
  .refine(
    (v) => {
      if (v == null) return true;
      try {
        const parsed = new URL(v);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "Source link must be a full http(s) URL." },
  );

const upsertReviewSchema = z.object({
  id: z.string().optional(),
  authorName: z.string().min(1),
  area: z.string().min(1),
  source: z.string().min(1),
  sourceUrl: reviewSourceUrlSchema,
  rating: z.number().int().min(1).max(5),
  body: z.string().min(1),
  serviceLabel: z.string().nullable().optional(),
  featured: z.boolean(),
  status: contentStatusSchema,
});

export const upsertReviewFn = createServerFn({ method: "POST" })
  .validator(upsertReviewSchema)
  .handler(async ({ data }) => {
    await requireAdmin();
    const { upsertReview } = await import("@/lib/content.server");
    return upsertReview(data);
  });

export const setReviewStatusFn = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string(), status: contentStatusSchema }))
  .handler(async ({ data }) => {
    await requireAdmin();
    const { setReviewStatus } = await import("@/lib/content.server");
    return setReviewStatus(data.id, data.status);
  });

export const setReviewFeaturedFn = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string(), featured: z.boolean() }))
  .handler(async ({ data }) => {
    await requireAdmin();
    const { setReviewFeatured } = await import("@/lib/content.server");
    return setReviewFeatured(data.id, data.featured);
  });

const submitPublicReviewSchema = z.object({
  authorName: z.string().trim().min(2).max(80),
  area: z.string().trim().min(2).max(80),
  rating: z.number().int().min(1).max(5),
  body: z.string().trim().min(20).max(2000),
  serviceLabel: z.string().trim().max(120).nullable().optional(),
  /** Honeypot — bots that fill this are rejected silently. */
  website: z.string().optional(),
});

export const submitPublicReviewFn = createServerFn({ method: "POST" })
  .validator(submitPublicReviewSchema)
  .handler(async ({ data }) => {
    if (data.website && data.website.trim().length > 0) {
      return { ok: true as const };
    }
    const { submitPublicReview } = await import("@/lib/content.server");
    await submitPublicReview({
      authorName: data.authorName,
      area: data.area,
      rating: data.rating,
      body: data.body,
      serviceLabel: data.serviceLabel || null,
    });
    return { ok: true as const };
  });

export const fetchPendingReviewCountFn = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdmin();
  const { countPendingReviews } = await import("@/lib/content.server");
  return countPendingReviews();
});

// ---------------------------------------------------------------------------
// Areas (admin)
// ---------------------------------------------------------------------------

export const fetchAllAreasFn = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdmin();
  const { listAllAreas } = await import("@/lib/content.server");
  return listAllAreas();
});

const upsertAreaSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1),
  priority: areaPrioritySchema,
  active: z.boolean(),
  description: z.string(),
  postcodePrefixes: z.string().optional(),
  mapSouth: z.string().nullable().optional(),
  mapWest: z.string().nullable().optional(),
  mapNorth: z.string().nullable().optional(),
  mapEast: z.string().nullable().optional(),
  sortOrder: z.number().int(),
});

export const upsertAreaFn = createServerFn({ method: "POST" })
  .validator(upsertAreaSchema)
  .handler(async ({ data }) => {
    await requireAdmin();
    const { upsertArea } = await import("@/lib/content.server");
    return upsertArea(data);
  });

export const setAreaActiveFn = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string(), active: z.boolean() }))
  .handler(async ({ data }) => {
    await requireAdmin();
    const { setAreaActive } = await import("@/lib/content.server");
    return setAreaActive(data.id, data.active);
  });

// ---------------------------------------------------------------------------
// Site FAQs (admin)
// ---------------------------------------------------------------------------

export const fetchSiteFaqsAdminFn = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdmin();
  const { listSiteFaqs } = await import("@/lib/content.server");
  return listSiteFaqs();
});

export const upsertSiteFaqFn = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string().optional(), question: z.string().min(1), answer: z.string().min(1) }))
  .handler(async ({ data }) => {
    await requireAdmin();
    const { upsertSiteFaq } = await import("@/lib/content.server");
    return upsertSiteFaq(data);
  });

export const deleteSiteFaqFn = createServerFn({ method: "POST" })
  .validator((id: string) => id)
  .handler(async ({ data: id }) => {
    await requireAdmin();
    const { deleteSiteFaq } = await import("@/lib/content.server");
    await deleteSiteFaq(id);
    return { ok: true };
  });

export const replaceSiteFaqsFn = createServerFn({ method: "POST" })
  .validator(z.array(z.object({ question: z.string().min(1), answer: z.string().min(1) })))
  .handler(async ({ data }) => {
    await requireAdmin();
    const { replaceSiteFaqs } = await import("@/lib/content.server");
    return replaceSiteFaqs(data);
  });

// ---------------------------------------------------------------------------
// Media (admin)
// ---------------------------------------------------------------------------

export const fetchMediaFn = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdmin();
  const { listMedia } = await import("@/lib/content.server");
  return listMedia();
});

export const updateMediaAltFn = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string(), alt: z.string() }))
  .handler(async ({ data }) => {
    await requireAdmin();
    const { updateMediaAlt } = await import("@/lib/content.server");
    return updateMediaAlt(data.id, data.alt);
  });

export const deleteMediaFn = createServerFn({ method: "POST" })
  .validator((id: string) => id)
  .handler(async ({ data: id }) => {
    await requireAdmin();
    const { deleteMedia } = await import("@/lib/content.server");
    return deleteMedia(id);
  });

// ---------------------------------------------------------------------------
// Site settings (admin)
// ---------------------------------------------------------------------------

export const fetchSiteSettingsAdminFn = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdmin();
  const { getSiteSettings } = await import("@/lib/content.server");
  return getSiteSettings();
});

const updateSiteSettingsSchema = z.object({
  homepageSeoTitle: z.string().nullable().optional(),
  homepageSeoDescription: z.string().nullable().optional(),
  homepageHeroTitle: z.string().nullable().optional(),
  homepageHeroIntro: z.string().nullable().optional(),
  homepageHeroImageUrl: z.string().nullable().optional(),
  homepageGatewayHomeImageUrl: z.string().nullable().optional(),
  homepageGatewayGardenImageUrl: z.string().nullable().optional(),
  homepageGatewayConnectivityImageUrl: z.string().nullable().optional(),
  homepageConnectivityFeatureImageUrl: z.string().nullable().optional(),
  aboutIntro: z.string().nullable().optional(),
  ownerPhotoUrl: z.string().nullable().optional(),
  pagesJson: z
    .object({
      about: z.object({ heroTitle: z.string().optional(), heroIntro: z.string().optional() }).optional(),
      contact: z
        .object({
          heroTitle: z.string().optional(),
          heroIntro: z.string().optional(),
          bodyIntro: z.string().optional(),
          experience: z.array(z.object({ title: z.string(), body: z.string() })).optional(),
        })
        .optional(),
      faq: z.object({ heroTitle: z.string().optional(), heroIntro: z.string().optional() }).optional(),
      areas: z.object({ heroTitle: z.string().optional(), heroIntro: z.string().optional() }).optional(),
    })
    .optional(),
  navigationJson: z.array(z.object({ label: z.string(), to: z.string() })).optional(),
});

export const updateSiteSettingsFn = createServerFn({ method: "POST" })
  .validator(updateSiteSettingsSchema)
  .handler(async ({ data }) => {
    await requireAdmin();
    const { updateSiteSettings } = await import("@/lib/content.server");
    return updateSiteSettings(data);
  });

// ---------------------------------------------------------------------------
// Prices & quotes (admin)
// ---------------------------------------------------------------------------

const priceUnitSchema = z.enum(["job", "hour", "item", "metre"]);

export const fetchAllPriceItemsFn = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdmin();
  const { listPriceItems } = await import("@/lib/quotes.server");
  return listPriceItems({ includeInactive: true });
});

const upsertPriceItemSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1),
  description: z.string().optional(),
  unit: priceUnitSchema,
  unitAmountPence: z.number().int().min(0),
  serviceId: z.string().nullable().optional(),
  active: z.boolean(),
  sortOrder: z.number().int().optional(),
});

export const upsertPriceItemFn = createServerFn({ method: "POST" })
  .validator(upsertPriceItemSchema)
  .handler(async ({ data }) => {
    await requireAdmin();
    const { upsertPriceItem } = await import("@/lib/quotes.server");
    return upsertPriceItem(data);
  });

export const deletePriceItemFn = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data }) => {
    await requireAdmin();
    const { deletePriceItem } = await import("@/lib/quotes.server");
    return deletePriceItem(data.id);
  });

export const fetchAllQuotesFn = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdmin();
  const { listQuotes } = await import("@/lib/quotes.server");
  return listQuotes();
});

export const fetchQuoteFn = createServerFn({ method: "GET" })
  .validator(z.string())
  .handler(async ({ data }) => {
    await requireAdmin();
    const { getQuote } = await import("@/lib/quotes.server");
    return getQuote(data);
  });

export const fetchQuotesForEnquiryFn = createServerFn({ method: "GET" })
  .validator(z.string())
  .handler(async ({ data }) => {
    await requireAdmin();
    const { listQuotesForEnquiry } = await import("@/lib/quotes.server");
    return listQuotesForEnquiry(data);
  });

const quoteLineSchema = z.object({
  id: z.string().optional(),
  priceItemId: z.string().nullable().optional(),
  description: z.string().min(1),
  unit: priceUnitSchema,
  quantity: z.number().int().min(1),
  unitAmountPence: z.number().int().min(0),
});

const upsertQuoteSchema = z.object({
  id: z.string().optional(),
  enquiryId: z.string().nullable().optional(),
  status: z.enum(["Draft", "Ready"]),
  customerName: z.string().min(1),
  customerEmail: z.string().nullable().optional(),
  customerPhone: z.string().nullable().optional(),
  customerArea: z.string().optional(),
  customerPostcode: z.string().nullable().optional(),
  jobSummary: z.string().optional(),
  intro: z.string().optional(),
  notes: z.string().optional(),
  validUntil: z.string().nullable().optional(),
  lines: z.array(quoteLineSchema).min(1),
});

export const upsertQuoteFn = createServerFn({ method: "POST" })
  .validator(upsertQuoteSchema)
  .handler(async ({ data }) => {
    await requireAdmin();
    const { upsertQuote } = await import("@/lib/quotes.server");
    return upsertQuote(data);
  });

export const createQuoteFromEnquiryFn = createServerFn({ method: "POST" })
  .validator(z.object({ enquiryId: z.string() }))
  .handler(async ({ data }) => {
    await requireAdmin();
    const { createQuoteFromEnquiry } = await import("@/lib/quotes.server");
    return createQuoteFromEnquiry(data.enquiryId);
  });

export const deleteQuoteFn = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data }) => {
    await requireAdmin();
    const { deleteQuote } = await import("@/lib/quotes.server");
    return deleteQuote(data.id);
  });
