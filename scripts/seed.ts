/**
 * Seeds Postgres from the approved Lovable prototype content.
 * Usage: bun --env-file=.env run scripts/seed.ts
 *
 * Safety: reviews and site FAQs are only wiped when SEED_DESTRUCTIVE=1 or --force
 * is passed. Never run a destructive seed against a live database with customer data.
 */
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "../src/db";
import {
  account,
  businessSettings,
  enquiries,
  projectServices,
  projects,
  reviews,
  serviceAreas,
  serviceBodies,
  serviceFaqs,
  serviceRelations,
  services,
  siteFaqs,
  user,
} from "../src/db/schema";
import { serviceContent } from "../src/data/serviceContent";
import { siteFaqContent } from "../src/data/site-faqs";

const serviceDefs = [
  {
    slug: "home-maintenance",
    title: "Home repairs & maintenance",
    family: "Home" as const,
    short: "Everyday repairs, fixtures and the jobs that keep getting put off.",
    imageKey: "heroHome",
    featured: true,
    priceLabel: "Quote required",
    sortOrder: 1,
  },
  {
    slug: "painting-decorating",
    title: "Painting & decorating",
    family: "Home" as const,
    short: "Careful preparation and clean finishes, room by room.",
    imageKey: "serviceHome",
    featured: true,
    priceLabel: "Starting from",
    sortOrder: 2,
  },
  {
    slug: "assembly-mounting",
    title: "Assembly & mounting",
    family: "Home" as const,
    short: "Furniture, TVs, shelving and fixtures — level, secure and tidy.",
    imageKey: "workMounting",
    featured: false,
    priceLabel: "Fixed price",
    sortOrder: 3,
  },
  {
    slug: "garden-outdoor",
    title: "Garden & outdoor",
    family: "Garden" as const,
    short: "Sheds, pergolas, outdoor furniture and practical garden upkeep.",
    imageKey: "workPergola",
    featured: true,
    priceLabel: "Quote required",
    sortOrder: 4,
  },
  {
    slug: "wifi-home-networking",
    title: "Wi-Fi & home networking",
    family: "Connectivity" as const,
    short: "Dead zones, dropouts and rooms the signal never reaches.",
    imageKey: "workWifi",
    featured: true,
    priceLabel: "Price on assessment",
    sortOrder: 5,
  },
  {
    slug: "ethernet-data-cabling",
    title: "Ethernet & data cabling",
    family: "Connectivity" as const,
    short: "CAT5e/CAT6 runs, wall points and genuinely tidy cable routes.",
    imageKey: "workEthernet",
    featured: true,
    priceLabel: "Quote required",
    sortOrder: 6,
  },
  {
    slug: "garden-office-internet",
    title: "Garden office internet",
    family: "Connectivity" as const,
    short: "A garden room that feels as connected as the house.",
    imageKey: "serviceGarden",
    featured: true,
    priceLabel: "Price on assessment",
    sortOrder: 7,
  },
];

const projectDefs = [
  {
    slug: "garden-office-connectivity",
    title: "Garden office connectivity",
    family: "Connectivity" as const,
    location: "Cults, Aberdeen",
    outcome: "A stable wired connection at the bottom of the garden.",
    coverImageKey: "serviceGarden",
    galleryKeys: ["serviceGarden", "workEthernet", "workOffice", "workWifi"],
    projectDateLabel: "June 2026",
    status: "Published" as const,
    ratio: "wide" as const,
    summary:
      "A timber garden office at the bottom of a Cults garden had one bar of Wi-Fi on a good day. The owner works from home four days a week and needed calls that didn't drop.",
    problem:
      "The router sat at the front of the house behind a thick granite wall. By the time the signal reached the garden room it was unusable for video calls, and a plug-in extender in the kitchen made no measurable difference.",
    whatWeDid: [
      "Assessed coverage room by room and out into the garden.",
      "Agreed a route for a protected cable run from the house to the garden room.",
      "Terminated a wall data point inside the office and fed a dedicated access point.",
      "Tidied the internal cable route and tested the connection at the desk.",
    ],
    result:
      "A stable wired connection at the desk with its own access point for wireless devices. Same network name inside and out, so phones move across without dropping.",
    servicesUsed: ["garden-office-internet", "ethernet-data-cabling", "wifi-home-networking"],
    testimonialBody: null,
    testimonialName: null,
  },
  {
    slug: "living-room-refresh",
    title: "Living room refresh",
    family: "Home" as const,
    location: "Aberdeen",
    outcome: "Two coats, sharp lines and everything back in place by evening.",
    coverImageKey: "serviceHome",
    galleryKeys: ["serviceHome", "heroHome", "workMounting"],
    projectDateLabel: "May 2026",
    status: "Published" as const,
    ratio: "tall" as const,
    summary:
      "A tired living room in Aberdeen needed bringing back: walls, ceiling and woodwork, with a few patched areas made good first.",
    problem:
      "Previous filler patches had never been sanded flat and showed through in daylight. The owner wanted the room usable again quickly and without dust through the rest of the house.",
    whatWeDid: [
      "Protected floors and furniture and sealed the doorway.",
      "Filled, sanded and caulked before any paint went on.",
      "Two coats to walls and ceiling, cutting in by hand.",
      "Woodwork finished and the room reassembled the same evening.",
    ],
    result: "A flat, even finish with clean lines at the ceiling and skirtings, and no dust left behind.",
    servicesUsed: ["painting-decorating", "home-maintenance"],
  },
  {
    slug: "cat6-home-office-connection",
    title: "CAT6 home office connection",
    family: "Connectivity" as const,
    location: "Westhill",
    outcome: "Wired desk point replacing an unreliable wireless link.",
    coverImageKey: "workEthernet",
    galleryKeys: ["workEthernet", "workOffice", "serviceConnectivity"],
    projectDateLabel: "April 2026",
    status: "Published" as const,
    ratio: "wide" as const,
    summary:
      "A home office in Westhill relied on a wireless link that dropped during meetings. One cable run solved it.",
    problem:
      "The desk sat two floors from the router. Wireless throughput varied through the day and large file transfers regularly stalled.",
    whatWeDid: [
      "Planned a CAT6 route through an existing cupboard and loft space.",
      "Installed a wall-mounted data point beside the desk.",
      "Terminated and tested both ends before handover.",
      "Tidied the cables at the router and behind the desk.",
    ],
    result: "A consistent wired connection at the desk, with the wireless network left free for everything else.",
    servicesUsed: ["ethernet-data-cabling", "wifi-home-networking"],
    testimonialBody: null,
    testimonialName: null,
  },
  {
    slug: "flat-pack-pergola",
    title: "Pergola assembly",
    family: "Garden" as const,
    location: "Aberdeenshire",
    outcome: "Flat-pack timber pergola built, levelled and secured.",
    coverImageKey: "workPergola",
    galleryKeys: ["workPergola", "serviceGarden"],
    projectDateLabel: "April 2026",
    status: "Published" as const,
    ratio: "wide" as const,
    summary: "A flat-pack timber pergola delivered on three pallets, built and secured over a patio in Aberdeenshire.",
    problem: "The kit arrived with minimal instructions and the patio had a noticeable fall across it.",
    whatWeDid: [
      "Set out the footprint and checked levels across the patio.",
      "Assembled the frame and packed the posts to sit true.",
      "Fixed and secured to suit local wind exposure.",
      "Cleared all packaging and swept the area.",
    ],
    result: "A square, level structure that looks like it was always meant to be there.",
    servicesUsed: ["garden-outdoor", "assembly-mounting"],
  },
  {
    slug: "tv-mounting-cable-management",
    title: "TV mounting & cable management",
    family: "Home" as const,
    location: "Bridge of Don",
    outcome: "Screen mounted level with every cable out of sight.",
    coverImageKey: "workMounting",
    galleryKeys: ["workMounting", "heroHome"],
    projectDateLabel: "March 2026",
    status: "Published" as const,
    ratio: "tall" as const,
    summary: "A large screen mounted in a Bridge of Don living room with every cable out of sight.",
    problem: "The wall was plasterboard over dabs, and the owner did not want trunking on show.",
    whatWeDid: [
      "Located the studs and used fixings suited to the wall build-up.",
      "Mounted the bracket at the agreed viewing height.",
      "Routed cables behind the plasterboard to the unit below.",
      "Reconnected the devices and tested everything.",
    ],
    result: "A level screen, invisible cables and a tidy media unit underneath.",
    servicesUsed: ["assembly-mounting", "home-maintenance"],
  },
  {
    slug: "property-repairs-maintenance",
    title: "Alcove shelving install",
    family: "Home" as const,
    location: "Kingswells",
    outcome: "Three oak shelves fitted square into an uneven alcove.",
    coverImageKey: "heroHome",
    galleryKeys: ["heroHome", "workMounting"],
    projectDateLabel: "March 2026",
    status: "Draft" as const,
    ratio: "wide" as const,
    summary: "Three oak shelves fitted into an uneven alcove in Kingswells.",
    problem: "Neither alcove wall was square, so off-the-shelf brackets left visible gaps.",
    whatWeDid: ["Measured and scribed each shelf to the wall.", "Fitted concealed supports.", "Levelled and finished the edges."],
    result: "Shelves that sit tight to the wall and look built in.",
    servicesUsed: ["assembly-mounting", "home-maintenance"],
  },
];

function galleryKeysFromContent(slug: string): string[] {
  const content = serviceContent[slug];
  if (!content) return [];
  // Prototypes used img.* URLs; seed stores stable keys by service family defaults.
  const defaults: Record<string, string[]> = {
    "home-maintenance": ["heroHome", "serviceHome", "workMounting"],
    "painting-decorating": ["serviceHome", "heroHome"],
    "assembly-mounting": ["workMounting", "heroHome"],
    "garden-outdoor": ["workPergola", "serviceGarden"],
    "wifi-home-networking": ["workWifi", "serviceConnectivity", "workOffice"],
    "ethernet-data-cabling": ["workEthernet", "workOffice", "serviceConnectivity"],
    "garden-office-internet": ["serviceGarden", "workEthernet", "workWifi"],
  };
  return defaults[slug] ?? ["heroHome"];
}

async function seed() {
  console.log("Seeding Stoica Home Services…");

  await db
    .insert(businessSettings)
    .values({
      id: "default",
      name: "Stoica Home Services",
      ownerName: "Alin Stoica",
      domain: "stoicahomeservices.co.uk",
      phone: "07881046025",
      phoneLabel: "01224 094647",
      email: "granitedatafibre@gmail.com",
      whatsapp: "07881046025",
      areaSummary: "Aberdeen & surrounding areas",
      addressLine1: "Middlefield Place",
      addressCity: "Aberdeen",
      addressPostcode: "AB24 4PA",
      addressCountry: "United Kingdom",
      mapLat: "57.1688504",
      mapLng: "-2.1388603",
      hours: [
        { day: "Monday – Friday", time: "09:00 – 17:00" },
        { day: "Saturday", time: "09:00 – 14:00" },
        { day: "Sunday", time: "Closed" },
      ],
    })
    .onConflictDoUpdate({
      target: businessSettings.id,
      set: {
        name: "Stoica Home Services",
        ownerName: "Alin Stoica",
        domain: "stoicahomeservices.co.uk",
        updatedAt: new Date(),
      },
    });

  const serviceIds = new Map<string, string>();

  for (const def of serviceDefs) {
    const id = randomUUID();
    const content = serviceContent[def.slug];
    await db
      .insert(services)
      .values({
        id,
        slug: def.slug,
        title: def.title,
        family: def.family,
        shortDescription: def.short,
        imageKey: def.imageKey,
        status: "Published",
        featured: def.featured,
        priceLabel: def.priceLabel,
        sortOrder: def.sortOrder,
        seoTitle: content?.meta.title,
        seoDescription: content?.meta.description,
        publishedAt: new Date(),
      })
      .onConflictDoNothing();

    const [existing] = await db.select().from(services).where(eq(services.slug, def.slug)).limit(1);
    const serviceId = existing?.id ?? id;
    serviceIds.set(def.slug, serviceId);

    if (content) {
      await db
        .insert(serviceBodies)
        .values({
          serviceId,
          heroEyebrow: content.hero.eyebrow,
          heroTitle: content.hero.title,
          heroIntro: content.hero.intro,
          heroImageKey: def.imageKey,
          problemTitle: content.problem.title,
          problemBody: content.problem.body,
          problemBullets: content.problem.bullets,
          explainTitle: content.explain.title,
          explainBody: content.explain.body,
          included: content.included,
          scenarios: content.scenarios,
          galleryKeys: galleryKeysFromContent(def.slug),
        })
        .onConflictDoUpdate({
          target: serviceBodies.serviceId,
          set: {
            heroTitle: content.hero.title,
            heroIntro: content.hero.intro,
            problemBody: content.problem.body,
          },
        });

      await db.delete(serviceFaqs).where(eq(serviceFaqs.serviceId, serviceId));
      if (content.faqs.length) {
        await db.insert(serviceFaqs).values(
          content.faqs.map((f, i) => ({
            id: randomUUID(),
            serviceId,
            question: f.q,
            answer: f.a,
            sortOrder: i,
          })),
        );
      }
    }
  }

  for (const def of serviceDefs) {
    const content = serviceContent[def.slug];
    const serviceId = serviceIds.get(def.slug);
    if (!content || !serviceId) continue;
    await db.delete(serviceRelations).where(eq(serviceRelations.serviceId, serviceId));
    const relatedRows = content.related
      .map((slug, i) => {
        const relatedId = serviceIds.get(slug);
        if (!relatedId) return null;
        return {
          id: randomUUID(),
          serviceId,
          relatedServiceId: relatedId,
          sortOrder: i,
        };
      })
      .filter(Boolean) as { id: string; serviceId: string; relatedServiceId: string; sortOrder: number }[];
    if (relatedRows.length) {
      await db.insert(serviceRelations).values(relatedRows);
    }
  }

  for (const def of projectDefs) {
    const id = randomUUID();
    await db
      .insert(projects)
      .values({
        id,
        slug: def.slug,
        title: def.title,
        family: def.family,
        location: def.location,
        outcome: def.outcome,
        coverImageKey: def.coverImageKey,
        galleryKeys: def.galleryKeys,
        projectDateLabel: def.projectDateLabel,
        status: def.status,
        ratio: def.ratio,
        summary: def.summary,
        problem: def.problem,
        whatWeDid: def.whatWeDid,
        result: def.result,
        testimonialBody: def.testimonialBody ?? null,
        testimonialName: def.testimonialName ?? null,
        publishedAt: def.status === "Published" ? new Date() : null,
      })
      .onConflictDoNothing();

    const [existing] = await db.select().from(projects).where(eq(projects.slug, def.slug)).limit(1);
    const projectId = existing?.id ?? id;
    await db.delete(projectServices).where(eq(projectServices.projectId, projectId));
    const links = def.servicesUsed
      .map((slug) => {
        const serviceId = serviceIds.get(slug);
        if (!serviceId) return null;
        return { id: randomUUID(), projectId, serviceId };
      })
      .filter(Boolean) as { id: string; projectId: string; serviceId: string }[];
    if (links.length) await db.insert(projectServices).values(links);
  }

  const reviewSeed = [
    {
      authorName: "Norrie Donald",
      area: "Aberdeen",
      source: "MyBuilder",
      body: "Alin did a first class job of cleaning out both my kitchen and bathroom extractors at a very reasonable cost. Highly recommended.",
      serviceLabel: "Air vent cleaning",
    },
    {
      authorName: "Gemma McRobb",
      area: "Aberdeen",
      source: "MyBuilder",
      body: "Fantastic, would definitely recommend",
      serviceLabel: "Assemble wooden cat tree",
    },
    {
      authorName: "Suzanne Main",
      area: "Aberdeen",
      source: "MyBuilder",
      body: "Fantastic job, said it would take 6 hours and it did, left area clean after job. Highly recommend",
      serviceLabel: "Garden shed assembly",
    },
    {
      authorName: "Zoe Emslie",
      area: "Aberdeen",
      source: "MyBuilder",
      body: "Job went very well kept me informed the whole time. Cleaned up after himself. Definitely recommend great job",
      serviceLabel: "Curtain rail",
    },
    {
      authorName: "Annette Henderson",
      area: "Aberdeen",
      source: "MyBuilder",
      body: "Alin was very thorough and took his time building my new BBQ. He also took the time once he had finished to explain to me how certain parts work. A first class job and highly recommend him",
      serviceLabel: "Assemble BBQ",
    },
    {
      authorName: "Leon",
      area: "Aberdeen",
      source: "MyBuilder",
      body: "Highly recommended. Very professional and friendly thanks",
      serviceLabel: "Vent grille replacement at height",
    },
    {
      authorName: "Aberdeen customer",
      area: "Aberdeen",
      source: "MyBuilder",
      body: "The job was posted on Wednesday, and accepted on Thursday. Alin procured the decking boards on Thursday and did the job to our complete satisfaction on Friday morning. Great worker.",
      serviceLabel: "Replace some decking",
    },
    {
      authorName: "Margery",
      area: "Aberdeen",
      source: "MyBuilder",
      body: "Absolutely fantastic. Alin was extremely good and did a great job. Would recommend him for anything.",
      serviceLabel: "Garden benches",
    },
    {
      authorName: "Robert",
      area: "Aberdeen",
      source: "MyBuilder",
      body: "Brilliant work, went above and beyond, would have him back any time to do work for me, a really nice man.",
      serviceLabel: "Greenhouse",
    },
    {
      authorName: "IT Handyman Aberdeen",
      area: "Aberdeen",
      source: "Facebook",
      body: "I occasionally get asked about jobs that are outside the services I provide. If you're looking for internal network cabling, router or master socket relocation, fibre cabling, internet connections to garages or garden rooms, or Starlink installation, I'd happily recommend Alin. He's experienced, reliable and knows his trade.",
      serviceLabel: "Network & fibre referral",
    },
    {
      authorName: "Jonny McIntosh",
      area: "Summerhill, Aberdeen",
      source: "Facebook",
      body: "Very impressed with the engineer who moved my router from the old living room to the new one — very professional and a great service, would definitely recommend for future work!",
      serviceLabel: "Router relocation",
    },
  ];

  // Keep seed reviews in sync with the live MyBuilder set (idempotent replace of sample rows).
  // Destructive: wipes ALL reviews — only when explicitly requested.
  const destructive =
    process.env["SEED_DESTRUCTIVE"] === "1" || process.argv.includes("--force");
  if (destructive) {
    await db.delete(reviews);
    await db.insert(reviews).values(
      reviewSeed.map((r) => ({
        id: randomUUID(),
        ...r,
        rating: 5,
        featured: true,
        status: "Published" as const,
      })),
    );
  } else {
    const existingReviews = await db.select({ id: reviews.id }).from(reviews).limit(1);
    if (!existingReviews.length) {
      await db.insert(reviews).values(
        reviewSeed.map((r) => ({
          id: randomUUID(),
          ...r,
          rating: 5,
          featured: true,
          status: "Published" as const,
        })),
      );
    } else {
      console.log("Skipping review wipe (set SEED_DESTRUCTIVE=1 or pass --force to replace).");
    }
  }

  const areaSeed = [
    {
      name: "Aberdeen",
      priority: "Primary" as const,
      active: true,
      description: "City-wide coverage, including the west end, city centre and residential neighbourhoods across town.",
      postcodePrefixes: "AB10, AB11, AB12, AB13, AB16, AB24, AB25",
      mapSouth: "57.115",
      mapWest: "-2.205",
      mapNorth: "57.185",
      mapEast: "-2.055",
    },
    {
      name: "Bridge of Don",
      priority: "Secondary" as const,
      active: true,
      description: "Regular coverage north of the river for homes and garden buildings.",
      postcodePrefixes: "AB22, AB23",
      mapSouth: "57.175",
      mapWest: "-2.135",
      mapNorth: "57.215",
      mapEast: "-2.055",
    },
    {
      name: "Dyce",
      priority: "Secondary" as const,
      active: true,
      description: "Nearby north-west Aberdeen — home networking, repairs and outdoor work.",
      postcodePrefixes: "AB21",
      mapSouth: "57.195",
      mapWest: "-2.225",
      mapNorth: "57.235",
      mapEast: "-2.145",
    },
    {
      name: "Westhill",
      priority: "Secondary" as const,
      active: true,
      description: "West of the city for domestic jobs and garden-office connectivity.",
      postcodePrefixes: "AB32",
      mapSouth: "57.140",
      mapWest: "-2.320",
      mapNorth: "57.175",
      mapEast: "-2.250",
    },
    {
      name: "Cults",
      priority: "Secondary" as const,
      active: true,
      description: "South-west Aberdeen and Deeside approaches — regular travel area.",
      postcodePrefixes: "AB15",
      mapSouth: "57.100",
      mapWest: "-2.205",
      mapNorth: "57.135",
      mapEast: "-2.140",
    },
    {
      name: "Peterculter",
      priority: "Secondary" as const,
      active: true,
      description: "Further along Deeside; booked alongside other work in the area when practical.",
      postcodePrefixes: "AB14",
      mapSouth: "57.080",
      mapWest: "-2.295",
      mapNorth: "57.115",
      mapEast: "-2.225",
    },
    {
      name: "Kingswells",
      priority: "Secondary" as const,
      active: true,
      description: "West Aberdeen corridor — homes, loft conversions and outdoor structures.",
      postcodePrefixes: "AB15",
      mapSouth: "57.145",
      mapWest: "-2.270",
      mapNorth: "57.175",
      mapEast: "-2.200",
    },
    {
      name: "Wider Aberdeenshire",
      priority: "On request" as const,
      active: true,
      description: "Further travel is considered case by case and confirmed at quotation.",
      postcodePrefixes: "AB30, AB31, AB33, AB34, AB35, AB36, AB39, AB41, AB42, AB43, AB44, AB45, AB51, AB52, AB53, AB54, AB55, AB56",
      mapSouth: "56.980",
      mapWest: "-2.650",
      mapNorth: "57.450",
      mapEast: "-1.850",
    },
  ];
  const existingAreas = await db.select().from(serviceAreas).limit(1);
  if (!existingAreas.length) {
    await db.insert(serviceAreas).values(
      areaSeed.map((a, i) => ({
        id: randomUUID(),
        ...a,
        sortOrder: i,
      })),
    );
  }

  const faqSeed = siteFaqContent.map((f) => ({ q: f.q, a: f.a }));
  // Replace site FAQs only when destructive seeding is requested — live sites keep custom FAQs.
  if (destructive) {
    await db.delete(siteFaqs);
    await db.insert(siteFaqs).values(
      faqSeed.map((f, i) => ({
        id: randomUUID(),
        question: f.q,
        answer: f.a,
        sortOrder: i,
      })),
    );
  } else {
    const existingFaqs = await db.select({ id: siteFaqs.id }).from(siteFaqs).limit(1);
    if (!existingFaqs.length) {
      await db.insert(siteFaqs).values(
        faqSeed.map((f, i) => ({
          id: randomUUID(),
          question: f.q,
          answer: f.a,
          sortOrder: i,
        })),
      );
    } else {
      console.log("Skipping site FAQ wipe (set SEED_DESTRUCTIVE=1 or pass --force to replace).");
    }
  }

  // Do not seed mock enquiries — live admin inbox stays empty until real leads arrive.

  const adminEmail = process.env.ADMIN_EMAIL ?? "alin@stoicahomeservices.co.uk";
  const adminPassword = process.env.ADMIN_PASSWORD ?? "StoicaAdmin2026!";
  const adminName = process.env.ADMIN_NAME ?? "Alin Stoica";

  const [existingUser] = await db.select().from(user).where(eq(user.email, adminEmail)).limit(1);
  if (!existingUser) {
    // Allow one-shot signup for the bootstrap admin only (auth module must load after this flag).
    process.env["STOICA_ALLOW_SIGNUP"] = "1";
    const { auth } = await import("../src/lib/auth");
    const created = await auth.api.signUpEmail({
      body: {
        email: adminEmail,
        password: adminPassword,
        name: adminName,
      },
    });
    if (created?.user?.id) {
      await db.update(user).set({ role: "owner" }).where(eq(user.id, created.user.id));
      console.log(`Created admin user ${adminEmail}`);
    }
  } else {
    console.log(`Admin user already exists: ${adminEmail}`);
    // Ensure role
    await db.update(user).set({ role: "owner" }).where(eq(user.id, existingUser.id));
  }

  // Touch account table reference so unused import stays intentional for types
  void account;

  console.log("Seed complete.");
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
