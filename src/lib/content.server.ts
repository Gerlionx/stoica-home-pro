import { randomUUID } from "node:crypto";
import { asc, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import {
  businessSettings,
  enquiries,
  mediaAssets,
  projectServices,
  projects,
  reviews,
  serviceAreas,
  serviceBodies,
  serviceFaqs,
  serviceRelations,
  services,
  siteFaqs,
  siteSettings,
} from "@/db/schema";
import { resolveAsset, resolveAssets } from "@/lib/assets";
import type { Family, Project, Service } from "@/data/mock";
import type { ServiceContent } from "@/data/serviceContent";

export type PublicService = Service;
export type PublicProject = Project & {
  summary: string;
  problem: string;
  did: string[];
  result: string;
  servicesUsed: string[];
  testimonial?: { body: string; name: string } | undefined;
};

function mapService(row: typeof services.$inferSelect): PublicService {
  return {
    slug: row.slug,
    title: row.title,
    family: row.family as Family,
    short: row.shortDescription,
    image: resolveAsset(row.imageKey),
    status: row.status,
    featured: row.featured,
    price: row.priceLabel,
    updated: row.updatedAt.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }),
  };
}

export async function listPublishedServices(): Promise<PublicService[]> {
  const rows = await db
    .select()
    .from(services)
    .where(eq(services.status, "Published"))
    .orderBy(asc(services.sortOrder), asc(services.title));
  return rows.map(mapService);
}

export async function listAllServices(): Promise<PublicService[]> {
  const rows = await db.select().from(services).orderBy(asc(services.sortOrder), asc(services.title));
  return rows.map(mapService);
}

export async function getServiceBySlug(slug: string): Promise<PublicService | null> {
  const [row] = await db.select().from(services).where(eq(services.slug, slug)).limit(1);
  if (!row || row.status !== "Published") return null;
  return mapService(row);
}

export async function getServiceContentBySlug(slug: string): Promise<ServiceContent | null> {
  const [svc] = await db.select().from(services).where(eq(services.slug, slug)).limit(1);
  // Public pages only — drafts and hidden pages must not leak.
  if (!svc || svc.status !== "Published") return null;

  const [body] = await db.select().from(serviceBodies).where(eq(serviceBodies.serviceId, svc.id)).limit(1);
  if (!body) return null;

  const faqs = await db
    .select()
    .from(serviceFaqs)
    .where(eq(serviceFaqs.serviceId, svc.id))
    .orderBy(asc(serviceFaqs.sortOrder));

  const related = await db
    .select({ slug: services.slug })
    .from(serviceRelations)
    .innerJoin(services, eq(services.id, serviceRelations.relatedServiceId))
    .where(eq(serviceRelations.serviceId, svc.id))
    .orderBy(asc(serviceRelations.sortOrder));

  return {
    slug: svc.slug,
    hero: {
      eyebrow: body.heroEyebrow,
      title: body.heroTitle,
      intro: body.heroIntro,
      image: resolveAsset(body.heroImageKey),
    },
    problem: {
      title: body.problemTitle,
      body: body.problemBody,
      bullets: body.problemBullets ?? [],
    },
    explain: {
      title: body.explainTitle,
      body: body.explainBody ?? [],
    },
    included: body.included ?? [],
    scenarios: body.scenarios ?? [],
    gallery: resolveAssets(body.galleryKeys),
    faqs: faqs.map((f) => ({ q: f.question, a: f.answer })),
    related: related.map((r) => r.slug),
    meta: {
      title: svc.seoTitle ?? `${svc.title} | Stoica Home Services`,
      description: svc.seoDescription ?? svc.shortDescription,
    },
  };
}

export async function listPublishedProjects(): Promise<PublicProject[]> {
  const rows = await db
    .select()
    .from(projects)
    .where(eq(projects.status, "Published"))
    .orderBy(asc(projects.title));
  return Promise.all(rows.map(hydrateProject));
}

export async function listAllProjects(): Promise<PublicProject[]> {
  const rows = await db.select().from(projects).orderBy(asc(projects.title));
  return Promise.all(rows.map(hydrateProject));
}

export async function getProjectBySlug(slug: string): Promise<PublicProject | null> {
  const [row] = await db.select().from(projects).where(eq(projects.slug, slug)).limit(1);
  if (!row) return null;
  if (row.status !== "Published") return null;
  return hydrateProject(row);
}

async function hydrateProject(row: typeof projects.$inferSelect): Promise<PublicProject> {
  const linked = await db
    .select({ slug: services.slug })
    .from(projectServices)
    .innerJoin(services, eq(services.id, projectServices.serviceId))
    .where(eq(projectServices.projectId, row.id));

  return {
    slug: row.slug,
    title: row.title,
    category: row.family as Family,
    location: row.location,
    outcome: row.outcome,
    image: resolveAsset(row.coverImageKey),
    gallery: resolveAssets(row.galleryKeys),
    date: row.projectDateLabel,
    status: row.status,
    ratio: row.ratio,
    summary: row.summary,
    problem: row.problem,
    did: row.whatWeDid ?? [],
    result: row.result,
    servicesUsed: linked.map((l) => l.slug),
    testimonial: isRealProjectTestimonial(row.testimonialBody, row.testimonialName)
      ? { body: row.testimonialBody!.trim(), name: row.testimonialName!.trim() }
      : undefined,
  };
}

function isRealProjectTestimonial(body: string | null | undefined, name: string | null | undefined) {
  if (!body?.trim() || !name?.trim()) return false;
  const hay = `${body}\n${name}`.toLowerCase();
  if (hay.includes("sample review")) return false;
  if (hay.includes("placeholder testimonial")) return false;
  if (hay.includes("replace before launch")) return false;
  if (hay.includes("example customer")) return false;
  if (hay.includes("sample customer")) return false;
  return true;
}

export async function getBusiness() {
  const [row] = await db.select().from(businessSettings).where(eq(businessSettings.id, "default")).limit(1);
  return row;
}

export type UpdateBusinessSettingsInput = {
  name: string;
  ownerName: string;
  domain: string;
  phone: string;
  phoneLabel: string;
  email: string;
  whatsapp: string;
  areaSummary: string;
  addressLine1?: string | null | undefined;
  addressCity?: string | null | undefined;
  addressPostcode?: string | null | undefined;
  addressCountry?: string | null | undefined;
  mapLat?: string | null | undefined;
  mapLng?: string | null | undefined;
  hours: { day: string; time: string }[];
  insuranceText?: string | null | undefined;
  qualificationsText?: string | null | undefined;
  membershipsText?: string | null | undefined;
};

export async function updateBusinessSettings(input: UpdateBusinessSettingsInput) {
  const [row] = await db
    .insert(businessSettings)
    .values({ id: "default", ...input, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: businessSettings.id,
      set: { ...input, updatedAt: new Date() },
    })
    .returning();
  return row;
}

export async function listPublishedReviews() {
  return db
    .select()
    .from(reviews)
    .where(eq(reviews.status, "Published"))
    .orderBy(desc(reviews.createdAt));
}

export async function listAllReviews() {
  return db.select().from(reviews).orderBy(desc(reviews.createdAt));
}

export type UpsertReviewInput = {
  id?: string | undefined;
  authorName: string;
  area: string;
  source: string;
  sourceUrl?: string | null | undefined;
  rating: number;
  body: string;
  serviceLabel?: string | null | undefined;
  featured: boolean;
  status: "Published" | "Draft" | "Hidden";
};

export async function upsertReview(input: UpsertReviewInput) {
  const sourceUrl = normalizeReviewSourceUrl(input.sourceUrl);
  if (input.id) {
    const [row] = await db
      .update(reviews)
      .set({
        authorName: input.authorName,
        area: input.area,
        source: input.source,
        sourceUrl,
        rating: input.rating,
        body: input.body,
        serviceLabel: input.serviceLabel ?? null,
        featured: input.featured,
        status: input.status,
      })
      .where(eq(reviews.id, input.id))
      .returning();
    return row;
  }
  const [row] = await db
    .insert(reviews)
    .values({
      id: randomUUID(),
      authorName: input.authorName,
      area: input.area,
      source: input.source,
      sourceUrl,
      rating: input.rating,
      body: input.body,
      serviceLabel: input.serviceLabel ?? null,
      featured: input.featured,
      status: input.status,
    })
    .returning();
  return row;
}

/** Accept http(s) review links only; blank clears the field. */
export function normalizeReviewSourceUrl(raw: string | null | undefined): string | null {
  const value = raw?.trim() ?? "";
  if (!value) return null;
  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    throw new Error("Review source link must be a full URL (https://…).");
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("Review source link must start with http:// or https://.");
  }
  return parsed.toString();
}

export async function setReviewStatus(id: string, status: "Published" | "Draft" | "Hidden") {
  const [row] = await db.update(reviews).set({ status }).where(eq(reviews.id, id)).returning();
  return row;
}

export async function setReviewFeatured(id: string, featured: boolean) {
  const [row] = await db.update(reviews).set({ featured }).where(eq(reviews.id, id)).returning();
  return row;
}

export type SubmitPublicReviewInput = {
  authorName: string;
  area: string;
  rating: number;
  body: string;
  serviceLabel?: string | null | undefined;
};

/** Customer-submitted reviews always land as Draft for admin moderation. */
export async function submitPublicReview(input: SubmitPublicReviewInput) {
  const [row] = await db
    .insert(reviews)
    .values({
      id: randomUUID(),
      authorName: input.authorName,
      area: input.area,
      source: "Website",
      rating: input.rating,
      body: input.body,
      serviceLabel: input.serviceLabel ?? null,
      featured: false,
      status: "Draft",
    })
    .returning();
  return row;
}

export async function countPendingReviews(): Promise<number> {
  const rows = await db.select({ id: reviews.id }).from(reviews).where(eq(reviews.status, "Draft"));
  return rows.length;
}

export async function listActiveAreas() {
  return db
    .select()
    .from(serviceAreas)
    .where(eq(serviceAreas.active, true))
    .orderBy(asc(serviceAreas.sortOrder));
}

export async function listAllAreas() {
  return db.select().from(serviceAreas).orderBy(asc(serviceAreas.sortOrder));
}

export type UpsertAreaInput = {
  id?: string | undefined;
  name: string;
  priority: "Primary" | "Secondary" | "On request";
  active: boolean;
  description: string;
  postcodePrefixes?: string | undefined;
  mapSouth?: string | null | undefined;
  mapWest?: string | null | undefined;
  mapNorth?: string | null | undefined;
  mapEast?: string | null | undefined;
  sortOrder: number;
};

export async function upsertArea(input: UpsertAreaInput) {
  const postcodePrefixes = input.postcodePrefixes?.trim() ?? "";
  const mapSouth = emptyToNull(input.mapSouth);
  const mapWest = emptyToNull(input.mapWest);
  const mapNorth = emptyToNull(input.mapNorth);
  const mapEast = emptyToNull(input.mapEast);
  if (input.id) {
    const [row] = await db
      .update(serviceAreas)
      .set({
        name: input.name,
        priority: input.priority,
        active: input.active,
        description: input.description,
        postcodePrefixes,
        mapSouth,
        mapWest,
        mapNorth,
        mapEast,
        sortOrder: input.sortOrder,
      })
      .where(eq(serviceAreas.id, input.id))
      .returning();
    return row;
  }
  const [row] = await db
    .insert(serviceAreas)
    .values({
      id: randomUUID(),
      name: input.name,
      priority: input.priority,
      active: input.active,
      description: input.description,
      postcodePrefixes,
      mapSouth,
      mapWest,
      mapNorth,
      mapEast,
      sortOrder: input.sortOrder,
    })
    .returning();
  return row;
}

function emptyToNull(value: string | null | undefined) {
  const trimmed = value?.trim() ?? "";
  return trimmed.length ? trimmed : null;
}

export async function setAreaActive(id: string, active: boolean) {
  const [row] = await db.update(serviceAreas).set({ active }).where(eq(serviceAreas.id, id)).returning();
  return row;
}

export async function listSiteFaqs() {
  return db.select().from(siteFaqs).orderBy(asc(siteFaqs.sortOrder));
}

export type UpsertSiteFaqInput = {
  id?: string | undefined;
  question: string;
  answer: string;
  sortOrder?: number | undefined;
};

export async function upsertSiteFaq(input: UpsertSiteFaqInput) {
  if (input.id) {
    const [row] = await db
      .update(siteFaqs)
      .set({ question: input.question, answer: input.answer, ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}) })
      .where(eq(siteFaqs.id, input.id))
      .returning();
    return row;
  }
  const existing = await db.select().from(siteFaqs);
  const [row] = await db
    .insert(siteFaqs)
    .values({
      id: randomUUID(),
      question: input.question,
      answer: input.answer,
      sortOrder: input.sortOrder ?? existing.length,
    })
    .returning();
  return row;
}

export async function deleteSiteFaq(id: string) {
  await db.delete(siteFaqs).where(eq(siteFaqs.id, id));
}

export async function replaceSiteFaqs(list: { question: string; answer: string }[]) {
  await db.delete(siteFaqs);
  if (!list.length) return [];
  return db
    .insert(siteFaqs)
    .values(list.map((f, i) => ({ id: randomUUID(), question: f.question, answer: f.answer, sortOrder: i })))
    .returning();
}

// ---------------------------------------------------------------------------
// Services (admin)
// ---------------------------------------------------------------------------

export type ServiceAdminDetail = {
  id: string;
  slug: string;
  title: string;
  family: Family;
  shortDescription: string;
  imageKey: string;
  status: "Published" | "Draft" | "Hidden";
  featured: boolean;
  priceLabel: string;
  sortOrder: number;
  seoTitle: string | null;
  seoDescription: string | null;
  body: {
    heroEyebrow: string;
    heroTitle: string;
    heroIntro: string;
    heroImageKey: string;
    problemTitle: string;
    problemBody: string;
    problemBullets: string[];
    explainTitle: string;
    explainBody: string[];
    included: string[];
    scenarios: { title: string; body: string }[];
    galleryKeys: string[];
  };
  faqs: { question: string; answer: string }[];
  relatedServiceSlugs: string[];
};

export async function getServiceAdminBySlug(slug: string): Promise<ServiceAdminDetail | null> {
  const [svc] = await db.select().from(services).where(eq(services.slug, slug)).limit(1);
  if (!svc) return null;

  const [body] = await db.select().from(serviceBodies).where(eq(serviceBodies.serviceId, svc.id)).limit(1);
  const faqs = await db
    .select()
    .from(serviceFaqs)
    .where(eq(serviceFaqs.serviceId, svc.id))
    .orderBy(asc(serviceFaqs.sortOrder));
  const related = await db
    .select({ slug: services.slug })
    .from(serviceRelations)
    .innerJoin(services, eq(services.id, serviceRelations.relatedServiceId))
    .where(eq(serviceRelations.serviceId, svc.id))
    .orderBy(asc(serviceRelations.sortOrder));

  return {
    id: svc.id,
    slug: svc.slug,
    title: svc.title,
    family: svc.family as Family,
    shortDescription: svc.shortDescription,
    imageKey: svc.imageKey,
    status: svc.status,
    featured: svc.featured,
    priceLabel: svc.priceLabel,
    sortOrder: svc.sortOrder,
    seoTitle: svc.seoTitle,
    seoDescription: svc.seoDescription,
    body: {
      heroEyebrow: body?.heroEyebrow ?? "",
      heroTitle: body?.heroTitle ?? "",
      heroIntro: body?.heroIntro ?? "",
      heroImageKey: body?.heroImageKey ?? svc.imageKey,
      problemTitle: body?.problemTitle ?? "",
      problemBody: body?.problemBody ?? "",
      problemBullets: body?.problemBullets ?? [],
      explainTitle: body?.explainTitle ?? "",
      explainBody: body?.explainBody ?? [],
      included: body?.included ?? [],
      scenarios: body?.scenarios ?? [],
      galleryKeys: body?.galleryKeys ?? [],
    },
    faqs: faqs.map((f) => ({ question: f.question, answer: f.answer })),
    relatedServiceSlugs: related.map((r) => r.slug),
  };
}

export type UpsertServiceInput = {
  id?: string | undefined;
  slug: string;
  title: string;
  family: Family;
  shortDescription: string;
  imageKey: string;
  status: "Published" | "Draft" | "Hidden";
  featured: boolean;
  priceLabel: string;
  sortOrder: number;
  seoTitle?: string | null | undefined;
  seoDescription?: string | null | undefined;
  body: {
    heroEyebrow: string;
    heroTitle: string;
    heroIntro: string;
    heroImageKey: string;
    problemTitle: string;
    problemBody: string;
    problemBullets: string[];
    explainTitle: string;
    explainBody: string[];
    included: string[];
    scenarios: { title: string; body: string }[];
    galleryKeys: string[];
  };
  faqs: { question: string; answer: string }[];
  relatedServiceSlugs: string[];
};

export async function upsertService(input: UpsertServiceInput): Promise<string> {
  const now = new Date();
  let serviceId = input.id;

  if (serviceId) {
    const [existing] = await db.select().from(services).where(eq(services.id, serviceId)).limit(1);
    const becomingPublished = input.status === "Published" && existing?.status !== "Published";
    await db
      .update(services)
      .set({
        slug: input.slug,
        title: input.title,
        family: input.family,
        shortDescription: input.shortDescription,
        imageKey: input.imageKey,
        status: input.status,
        featured: input.featured,
        priceLabel: input.priceLabel,
        sortOrder: input.sortOrder,
        seoTitle: input.seoTitle ?? null,
        seoDescription: input.seoDescription ?? null,
        updatedAt: now,
        ...(becomingPublished ? { publishedAt: now } : {}),
      })
      .where(eq(services.id, serviceId));
  } else {
    serviceId = randomUUID();
    await db.insert(services).values({
      id: serviceId,
      slug: input.slug,
      title: input.title,
      family: input.family,
      shortDescription: input.shortDescription,
      imageKey: input.imageKey,
      status: input.status,
      featured: input.featured,
      priceLabel: input.priceLabel,
      sortOrder: input.sortOrder,
      seoTitle: input.seoTitle ?? null,
      seoDescription: input.seoDescription ?? null,
      publishedAt: input.status === "Published" ? now : null,
    });
  }

  await db
    .insert(serviceBodies)
    .values({ serviceId, ...input.body })
    .onConflictDoUpdate({ target: serviceBodies.serviceId, set: { ...input.body } });

  await db.delete(serviceFaqs).where(eq(serviceFaqs.serviceId, serviceId));
  if (input.faqs.length) {
    await db.insert(serviceFaqs).values(
      input.faqs.map((f, i) => ({
        id: randomUUID(),
        serviceId: serviceId!,
        question: f.question,
        answer: f.answer,
        sortOrder: i,
      })),
    );
  }

  await db.delete(serviceRelations).where(eq(serviceRelations.serviceId, serviceId));
  if (input.relatedServiceSlugs.length) {
    const relatedRows = await db
      .select({ id: services.id, slug: services.slug })
      .from(services)
      .where(inArray(services.slug, input.relatedServiceSlugs));
    const bySlug = new Map(relatedRows.map((r) => [r.slug, r.id]));
    const values = input.relatedServiceSlugs
      .map((slug, i) => {
        const relatedId = bySlug.get(slug);
        if (!relatedId) return null;
        return { id: randomUUID(), serviceId: serviceId!, relatedServiceId: relatedId, sortOrder: i };
      })
      .filter((v): v is NonNullable<typeof v> => Boolean(v));
    if (values.length) await db.insert(serviceRelations).values(values);
  }

  return serviceId;
}

export async function setServiceStatus(id: string, status: "Published" | "Draft" | "Hidden") {
  const [existing] = await db.select().from(services).where(eq(services.id, id)).limit(1);
  const becomingPublished = status === "Published" && existing?.status !== "Published";
  const [row] = await db
    .update(services)
    .set({ status, updatedAt: new Date(), ...(becomingPublished ? { publishedAt: new Date() } : {}) })
    .where(eq(services.id, id))
    .returning();
  return row;
}

export async function deleteService(id: string) {
  await db.delete(services).where(eq(services.id, id));
}

// ---------------------------------------------------------------------------
// Projects (admin)
// ---------------------------------------------------------------------------

export type ProjectAdminDetail = {
  id: string;
  slug: string;
  title: string;
  family: Family;
  location: string;
  outcome: string;
  coverImageKey: string;
  galleryKeys: string[];
  projectDateLabel: string;
  status: "Published" | "Draft";
  featured: boolean;
  ratio: "tall" | "wide";
  summary: string;
  problem: string;
  result: string;
  whatWeDid: string[];
  testimonialBody: string | null;
  testimonialName: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  serviceSlugs: string[];
};

export async function getProjectAdminBySlug(slug: string): Promise<ProjectAdminDetail | null> {
  const [row] = await db.select().from(projects).where(eq(projects.slug, slug)).limit(1);
  if (!row) return null;
  const linked = await db
    .select({ slug: services.slug })
    .from(projectServices)
    .innerJoin(services, eq(services.id, projectServices.serviceId))
    .where(eq(projectServices.projectId, row.id));

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    family: row.family as Family,
    location: row.location,
    outcome: row.outcome,
    coverImageKey: row.coverImageKey,
    galleryKeys: row.galleryKeys ?? [],
    projectDateLabel: row.projectDateLabel,
    status: row.status,
    featured: row.featured,
    ratio: row.ratio,
    summary: row.summary,
    problem: row.problem,
    result: row.result,
    whatWeDid: row.whatWeDid ?? [],
    testimonialBody: row.testimonialBody,
    testimonialName: row.testimonialName,
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
    serviceSlugs: linked.map((l) => l.slug),
  };
}

export type UpsertProjectInput = {
  id?: string | undefined;
  slug: string;
  title: string;
  family: Family;
  location: string;
  outcome: string;
  coverImageKey: string;
  galleryKeys: string[];
  projectDateLabel: string;
  status: "Published" | "Draft";
  featured: boolean;
  ratio: "tall" | "wide";
  summary: string;
  problem: string;
  result: string;
  whatWeDid: string[];
  testimonialBody?: string | null | undefined;
  testimonialName?: string | null | undefined;
  seoTitle?: string | null | undefined;
  seoDescription?: string | null | undefined;
  serviceSlugs: string[];
};

export async function upsertProject(input: UpsertProjectInput): Promise<string> {
  const now = new Date();
  let projectId = input.id;

  const values = {
    slug: input.slug,
    title: input.title,
    family: input.family,
    location: input.location,
    outcome: input.outcome,
    coverImageKey: input.coverImageKey,
    galleryKeys: input.galleryKeys,
    projectDateLabel: input.projectDateLabel,
    status: input.status,
    featured: input.featured,
    ratio: input.ratio,
    summary: input.summary,
    problem: input.problem,
    result: input.result,
    whatWeDid: input.whatWeDid,
    testimonialBody: input.testimonialBody ?? null,
    testimonialName: input.testimonialName ?? null,
    seoTitle: input.seoTitle ?? null,
    seoDescription: input.seoDescription ?? null,
  };

  if (projectId) {
    const [existing] = await db.select().from(projects).where(eq(projects.id, projectId)).limit(1);
    const becomingPublished = input.status === "Published" && existing?.status !== "Published";
    await db
      .update(projects)
      .set({ ...values, updatedAt: now, ...(becomingPublished ? { publishedAt: now } : {}) })
      .where(eq(projects.id, projectId));
  } else {
    projectId = randomUUID();
    await db.insert(projects).values({
      id: projectId,
      ...values,
      publishedAt: input.status === "Published" ? now : null,
    });
  }

  await db.delete(projectServices).where(eq(projectServices.projectId, projectId));
  if (input.serviceSlugs.length) {
    const rows = await db
      .select({ id: services.id, slug: services.slug })
      .from(services)
      .where(inArray(services.slug, input.serviceSlugs));
    const bySlug = new Map(rows.map((r) => [r.slug, r.id]));
    const linkValues = input.serviceSlugs
      .map((slug) => {
        const serviceId = bySlug.get(slug);
        if (!serviceId) return null;
        return { id: randomUUID(), projectId: projectId!, serviceId };
      })
      .filter((v): v is NonNullable<typeof v> => Boolean(v));
    if (linkValues.length) await db.insert(projectServices).values(linkValues);
  }

  return projectId;
}

export async function setProjectStatus(id: string, status: "Published" | "Draft") {
  const [existing] = await db.select().from(projects).where(eq(projects.id, id)).limit(1);
  const becomingPublished = status === "Published" && existing?.status !== "Published";
  const [row] = await db
    .update(projects)
    .set({ status, updatedAt: new Date(), ...(becomingPublished ? { publishedAt: new Date() } : {}) })
    .where(eq(projects.id, id))
    .returning();
  return row;
}

// ---------------------------------------------------------------------------
// Enquiries
// ---------------------------------------------------------------------------

export type CreateEnquiryInput = {
  name: string;
  problem: string;
  area?: string | undefined;
  postcode?: string | undefined;
  town?: string | undefined;
  email?: string | undefined;
  phone?: string | undefined;
  preferredContact?: "Phone" | "WhatsApp" | "Email" | undefined;
  serviceLabel?: string | undefined;
  photoUrls?: string[] | undefined;
};

export async function createEnquiry(input: CreateEnquiryInput) {
  const id = randomUUID();
  const receivedLabel = new Date().toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  const [row] = await db
    .insert(enquiries)
    .values({
      id,
      name: input.name,
      problem: input.problem,
      area: input.area ?? "",
      postcode: input.postcode ?? null,
      town: input.town ?? null,
      email: input.email ?? null,
      phone: input.phone ?? null,
      preferredContact: input.preferredContact ?? "Phone",
      status: "New",
      serviceLabel: input.serviceLabel ?? null,
      receivedLabel,
      photoUrls: input.photoUrls ?? [],
    })
    .returning();
  return row;
}

export async function listEnquiries() {
  return db.select().from(enquiries).orderBy(desc(enquiries.createdAt));
}

export async function getEnquiry(id: string) {
  const [row] = await db.select().from(enquiries).where(eq(enquiries.id, id)).limit(1);
  return row ?? null;
}

export async function updateEnquiryStatus(
  id: string,
  status: "New" | "Contacted" | "Quote needed" | "Quoted" | "Booked" | "Completed" | "Closed",
) {
  const [row] = await db
    .update(enquiries)
    .set({ status, updatedAt: new Date() })
    .where(eq(enquiries.id, id))
    .returning();
  return row;
}

export async function updateEnquiryNotes(id: string, notes: string) {
  const [row] = await db
    .update(enquiries)
    .set({ notes, updatedAt: new Date() })
    .where(eq(enquiries.id, id))
    .returning();
  return row;
}

export async function countNewEnquiries(): Promise<number> {
  const rows = await db.select({ id: enquiries.id }).from(enquiries).where(eq(enquiries.status, "New"));
  return rows.length;
}

export async function getDashboardStats() {
  const [allEnquiries, allServices, allProjects] = await Promise.all([
    db.select({ id: enquiries.id, status: enquiries.status }).from(enquiries),
    db.select({ id: services.id, status: services.status }).from(services),
    db.select({ id: projects.id, status: projects.status }).from(projects),
  ]);
  const newEnquiries = allEnquiries.filter((e) => e.status === "New").length;
  const openEnquiries = allEnquiries.filter((e) => e.status !== "Completed" && e.status !== "Closed").length;
  const publishedServices = allServices.filter((s) => s.status === "Published").length;
  const publishedProjects = allProjects.filter((p) => p.status === "Published").length;
  const draftItems =
    allServices.filter((s) => s.status === "Draft").length + allProjects.filter((p) => p.status === "Draft").length;
  return { newEnquiries, openEnquiries, publishedServices, publishedProjects, draftItems };
}

// ---------------------------------------------------------------------------
// Media
// ---------------------------------------------------------------------------

export async function listMedia() {
  return db.select().from(mediaAssets).orderBy(desc(mediaAssets.createdAt));
}

export type CreateMediaRecordInput = {
  filename: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  url: string;
  alt?: string | null | undefined;
};

export async function createMediaRecord(input: CreateMediaRecordInput) {
  const [row] = await db
    .insert(mediaAssets)
    .values({ id: randomUUID(), ...input, alt: input.alt ?? null })
    .returning();
  return row;
}

export async function updateMediaAlt(id: string, alt: string) {
  const [row] = await db.update(mediaAssets).set({ alt }).where(eq(mediaAssets.id, id)).returning();
  return row;
}

export async function deleteMedia(id: string) {
  const [row] = await db.delete(mediaAssets).where(eq(mediaAssets.id, id)).returning();
  if (row?.url?.startsWith("/uploads/")) {
    try {
      const { unlink } = await import("node:fs/promises");
      const { join } = await import("node:path");
      await unlink(join(process.cwd(), "uploads", row.url.replace("/uploads/", "")));
    } catch {
      // Best-effort — the DB record is still removed even if the file is already gone.
    }
  }
  return row;
}

// ---------------------------------------------------------------------------
// Site settings (homepage copy, SEO defaults, navigation)
// ---------------------------------------------------------------------------

export async function getSiteSettings() {
  const [row] = await db.select().from(siteSettings).where(eq(siteSettings.id, "default")).limit(1);
  return row ?? null;
}

export type UpdateSiteSettingsInput = {
  homepageSeoTitle?: string | null | undefined;
  homepageSeoDescription?: string | null | undefined;
  homepageHeroTitle?: string | null | undefined;
  homepageHeroIntro?: string | null | undefined;
  homepageHeroImageUrl?: string | null | undefined;
  homepageGatewayHomeImageUrl?: string | null | undefined;
  homepageGatewayGardenImageUrl?: string | null | undefined;
  homepageGatewayConnectivityImageUrl?: string | null | undefined;
  homepageConnectivityFeatureImageUrl?: string | null | undefined;
  aboutIntro?: string | null | undefined;
  ownerPhotoUrl?: string | null | undefined;
  pagesJson?:
    | {
        about?: { heroTitle?: string; heroIntro?: string };
        contact?: {
          heroTitle?: string;
          heroIntro?: string;
          bodyIntro?: string;
          experience?: { title: string; body: string }[];
        };
        faq?: { heroTitle?: string; heroIntro?: string };
        areas?: { heroTitle?: string; heroIntro?: string };
      }
    | undefined;
  navigationJson?: { label: string; to: string }[] | undefined;
};

export async function updateSiteSettings(input: UpdateSiteSettingsInput) {
  const patch = Object.fromEntries(
    Object.entries(input).filter(([, value]) => value !== undefined),
  ) as UpdateSiteSettingsInput;
  const [row] = await db
    .insert(siteSettings)
    .values({ id: "default", ...patch, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: siteSettings.id,
      set: { ...patch, updatedAt: new Date() },
    })
    .returning();
  return row;
}
