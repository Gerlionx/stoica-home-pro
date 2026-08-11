import {
  boolean,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const familyEnum = pgEnum("family", ["Home", "Garden", "Connectivity"]);
export const contentStatusEnum = pgEnum("content_status", ["Published", "Draft", "Hidden"]);
export const projectStatusEnum = pgEnum("project_status", ["Published", "Draft"]);
export const ratioEnum = pgEnum("project_ratio", ["tall", "wide"]);
export const areaPriorityEnum = pgEnum("area_priority", ["Primary", "Secondary", "On request"]);
export const enquiryStatusEnum = pgEnum("enquiry_status", [
  "New",
  "Contacted",
  "Quote needed",
  "Quoted",
  "Booked",
  "Completed",
  "Closed",
]);
export const preferredContactEnum = pgEnum("preferred_contact", ["Phone", "WhatsApp", "Email"]);

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  role: text("role").notNull().default("owner"),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
});

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

export const businessSettings = pgTable("business_settings", {
  id: text("id").primaryKey().default("default"),
  name: text("name").notNull(),
  ownerName: text("owner_name").notNull(),
  domain: text("domain").notNull(),
  phone: text("phone").notNull(),
  phoneLabel: text("phone_label").notNull(),
  email: text("email").notNull(),
  whatsapp: text("whatsapp").notNull(),
  areaSummary: text("area_summary").notNull(),
  addressLine1: text("address_line1"),
  addressCity: text("address_city"),
  addressPostcode: text("address_postcode"),
  addressCountry: text("address_country").default("United Kingdom"),
  mapLat: text("map_lat"),
  mapLng: text("map_lng"),
  hours: jsonb("hours")
    .$type<{ day: string; time: string }[]>()
    .notNull()
    .default([]),
  insuranceText: text("insurance_text"),
  qualificationsText: text("qualifications_text"),
  membershipsText: text("memberships_text"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const services = pgTable(
  "services",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    family: familyEnum("family").notNull(),
    shortDescription: text("short_description").notNull(),
    imageKey: text("image_key").notNull(),
    status: contentStatusEnum("status").notNull().default("Draft"),
    featured: boolean("featured").notNull().default(false),
    priceLabel: text("price_label").notNull().default("Quote required"),
    sortOrder: integer("sort_order").notNull().default(0),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("services_slug_uidx").on(t.slug)],
);

export const serviceBodies = pgTable("service_bodies", {
  serviceId: text("service_id")
    .primaryKey()
    .references(() => services.id, { onDelete: "cascade" }),
  heroEyebrow: text("hero_eyebrow").notNull(),
  heroTitle: text("hero_title").notNull(),
  heroIntro: text("hero_intro").notNull(),
  heroImageKey: text("hero_image_key").notNull(),
  problemTitle: text("problem_title").notNull(),
  problemBody: text("problem_body").notNull(),
  problemBullets: jsonb("problem_bullets").$type<string[]>().notNull().default([]),
  explainTitle: text("explain_title").notNull(),
  explainBody: jsonb("explain_body").$type<string[]>().notNull().default([]),
  included: jsonb("included").$type<string[]>().notNull().default([]),
  scenarios: jsonb("scenarios")
    .$type<{ title: string; body: string }[]>()
    .notNull()
    .default([]),
  galleryKeys: jsonb("gallery_keys").$type<string[]>().notNull().default([]),
});

export const serviceFaqs = pgTable("service_faqs", {
  id: text("id").primaryKey(),
  serviceId: text("service_id")
    .notNull()
    .references(() => services.id, { onDelete: "cascade" }),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const serviceRelations = pgTable("service_relations", {
  id: text("id").primaryKey(),
  serviceId: text("service_id")
    .notNull()
    .references(() => services.id, { onDelete: "cascade" }),
  relatedServiceId: text("related_service_id")
    .notNull()
    .references(() => services.id, { onDelete: "cascade" }),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const projects = pgTable(
  "projects",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    family: familyEnum("family").notNull(),
    location: text("location").notNull(),
    outcome: text("outcome").notNull(),
    coverImageKey: text("cover_image_key").notNull(),
    galleryKeys: jsonb("gallery_keys").$type<string[]>().notNull().default([]),
    projectDateLabel: text("project_date_label").notNull(),
    status: projectStatusEnum("status").notNull().default("Draft"),
    featured: boolean("featured").notNull().default(false),
    ratio: ratioEnum("ratio").notNull().default("wide"),
    summary: text("summary").notNull().default(""),
    problem: text("problem").notNull().default(""),
    result: text("result").notNull().default(""),
    whatWeDid: jsonb("what_we_did").$type<string[]>().notNull().default([]),
    testimonialBody: text("testimonial_body"),
    testimonialName: text("testimonial_name"),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("projects_slug_uidx").on(t.slug)],
);

export const projectServices = pgTable("project_services", {
  id: text("id").primaryKey(),
  projectId: text("project_id")
    .notNull()
    .references(() => projects.id, { onDelete: "cascade" }),
  serviceId: text("service_id")
    .notNull()
    .references(() => services.id, { onDelete: "cascade" }),
});

export const reviews = pgTable("reviews", {
  id: text("id").primaryKey(),
  authorName: text("author_name").notNull(),
  area: text("area").notNull(),
  source: text("source").notNull(),
  /** Optional URL to the original review (MyBuilder, Facebook, Google, etc.). */
  sourceUrl: text("source_url"),
  rating: integer("rating").notNull().default(5),
  body: text("body").notNull(),
  serviceLabel: text("service_label"),
  featured: boolean("featured").notNull().default(false),
  status: contentStatusEnum("status").notNull().default("Draft"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const serviceAreas = pgTable("service_areas", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  priority: areaPriorityEnum("priority").notNull(),
  active: boolean("active").notNull().default(true),
  description: text("description").notNull().default(""),
  /** Comma-separated UK outward postcodes used for the public checker, e.g. "AB15, AB21". */
  postcodePrefixes: text("postcode_prefixes").notNull().default(""),
  /** Approximate coverage rectangle for the area map outline (WGS84). */
  mapSouth: text("map_south"),
  mapWest: text("map_west"),
  mapNorth: text("map_north"),
  mapEast: text("map_east"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const siteFaqs = pgTable("site_faqs", {
  id: text("id").primaryKey(),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const enquiries = pgTable("enquiries", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  problem: text("problem").notNull(),
  area: text("area").notNull().default(""),
  postcode: text("postcode"),
  town: text("town"),
  email: text("email"),
  phone: text("phone"),
  preferredContact: preferredContactEnum("preferred_contact").notNull().default("Phone"),
  status: enquiryStatusEnum("status").notNull().default("New"),
  serviceLabel: text("service_label"),
  receivedLabel: text("received_label"),
  notes: text("notes"),
  photoUrls: jsonb("photo_urls").$type<string[]>().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const mediaAssets = pgTable("media_assets", {
  id: text("id").primaryKey(),
  filename: text("filename").notNull(),
  originalName: text("original_name").notNull(),
  mimeType: text("mime_type").notNull(),
  sizeBytes: integer("size_bytes").notNull(),
  url: text("url").notNull(),
  alt: text("alt"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const siteSettings = pgTable("site_settings", {
  id: text("id").primaryKey().default("default"),
  homepageSeoTitle: text("homepage_seo_title"),
  homepageSeoDescription: text("homepage_seo_description"),
  homepageHeroTitle: text("homepage_hero_title"),
  homepageHeroIntro: text("homepage_hero_intro"),
  homepageHeroImageUrl: text("homepage_hero_image_url"),
  homepageGatewayHomeImageUrl: text("homepage_gateway_home_image_url"),
  homepageGatewayGardenImageUrl: text("homepage_gateway_garden_image_url"),
  homepageGatewayConnectivityImageUrl: text("homepage_gateway_connectivity_image_url"),
  homepageConnectivityFeatureImageUrl: text("homepage_connectivity_feature_image_url"),
  aboutIntro: text("about_intro"),
  ownerPhotoUrl: text("owner_photo_url"),
  /** Editable hero / body copy for About, Contact, FAQ and Areas pages. */
  pagesJson: jsonb("pages_json")
    .$type<{
      about?: { heroTitle?: string; heroIntro?: string };
      contact?: {
        heroTitle?: string;
        heroIntro?: string;
        bodyIntro?: string;
        experience?: { title: string; body: string }[];
      };
      faq?: { heroTitle?: string; heroIntro?: string };
      areas?: { heroTitle?: string; heroIntro?: string };
    }>()
    .notNull()
    .default({}),
  navigationJson: jsonb("navigation_json")
    .$type<{ label: string; to: string }[]>()
    .notNull()
    .default([]),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const priceUnitEnum = pgEnum("price_unit", ["job", "hour", "item", "metre"]);
export const quoteStatusEnum = pgEnum("quote_status", ["Draft", "Ready"]);

/** Catalogue of priced job types Alin maintains for quoting. */
export const priceItems = pgTable("price_items", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  unit: priceUnitEnum("unit").notNull().default("job"),
  /** Unit price in pence (GBP). */
  unitAmountPence: integer("unit_amount_pence").notNull().default(0),
  serviceId: text("service_id").references(() => services.id, { onDelete: "set null" }),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const quotes = pgTable("quotes", {
  id: text("id").primaryKey(),
  quoteNumber: text("quote_number").notNull().unique(),
  enquiryId: text("enquiry_id").references(() => enquiries.id, { onDelete: "set null" }),
  status: quoteStatusEnum("status").notNull().default("Draft"),
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email"),
  customerPhone: text("customer_phone"),
  customerArea: text("customer_area").notNull().default(""),
  customerPostcode: text("customer_postcode"),
  jobSummary: text("job_summary").notNull().default(""),
  intro: text("intro").notNull().default(""),
  notes: text("notes").notNull().default(""),
  validUntil: timestamp("valid_until", { withTimezone: true }),
  subtotalPence: integer("subtotal_pence").notNull().default(0),
  totalPence: integer("total_pence").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const quoteLines = pgTable("quote_lines", {
  id: text("id").primaryKey(),
  quoteId: text("quote_id")
    .notNull()
    .references(() => quotes.id, { onDelete: "cascade" }),
  priceItemId: text("price_item_id").references(() => priceItems.id, { onDelete: "set null" }),
  description: text("description").notNull(),
  unit: priceUnitEnum("unit").notNull().default("job"),
  quantity: integer("quantity").notNull().default(1),
  unitAmountPence: integer("unit_amount_pence").notNull().default(0),
  lineTotalPence: integer("line_total_pence").notNull().default(0),
  sortOrder: integer("sort_order").notNull().default(0),
});
