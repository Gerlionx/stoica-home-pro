import { img } from "./mock";

export type ServiceContent = {
  slug: string;
  hero: { eyebrow: string; title: string; intro: string; image: string };
  problem: { title: string; body: string; bullets: string[] };
  explain: { title: string; body: string[] };
  included: string[];
  scenarios: { title: string; body: string }[];
  gallery: string[];
  faqs: { q: string; a: string }[];
  related: string[];
  meta: { title: string; description: string };
};

const common = {
  hint: "Available services are confirmed during quotation.",
};

export const serviceContent: Record<string, ServiceContent> = {
  "home-maintenance": {
    slug: "home-maintenance",
    hero: {
      eyebrow: "Home · Aberdeen & surrounding areas",
      title: "One visit. Several jobs.",
      intro:
        "The shelf that never went up, the door that sticks, the handle that came off in your hand. Stoica Home Services is owner-operated, so one person turns up and works through the list.",
      image: img.heroHome,
    },
    problem: {
      title: "The jobs that keep moving down the list",
      body: "Most households have a handful of small tasks that never justify a separate tradesperson. Grouped into one visit, they finally get done.",
      bullets: [
        "Several small jobs that no one wants to quote for",
        "Fixtures that were never fitted properly",
        "Doors, handles, hinges and catches that have given up",
        "Small damage to make good before decorating",
      ],
    },
    explain: {
      title: "Practical repairs and maintenance",
      body: [
        "Work is grouped into five straightforward categories: repairs, mounting, installation, maintenance and finishing. You describe the problem; the sensible fix is agreed before anything starts.",
        "Anything requiring regulated electrical or gas qualifications is referred on rather than attempted. " + common.hint,
      ],
    },
    included: [
      "Repairs — doors, handles, catches, hinges, small fixings",
      "Mounting — shelves, mirrors, blinds, curtain poles, TVs",
      "Installation — fixtures, fittings and flat-pack items",
      "Maintenance — seasonal checks and small outdoor jobs",
      "Finishing — filling, sanding and small plaster repairs",
      "Multiple-job visits with one written quote",
    ],
    scenarios: [
      { title: "The moving-in list", body: "Blinds, shelves, mirrors and a TV, all in one afternoon." },
      { title: "Before decorating", body: "Filling, sanding and small repairs so paint goes on cleanly." },
      { title: "Landlord tidy-up", body: "A checklist of small repairs between tenancies." },
    ],
    gallery: [img.heroHome, img.workMounting, img.serviceHome],
    faqs: [
      { q: "Is there a minimum charge?", a: "Pricing is confirmed in the quote. Smaller jobs are usually best grouped together into one visit." },
      { q: "Can you do several jobs in one day?", a: "Yes — that's the most common request. Send the full list and it will be planned as a single visit." },
      { q: "Do you supply the materials?", a: "Either way works. It's agreed before the visit so there are no surprises." },
    ],
    related: ["assembly-mounting", "painting-decorating", "garden-outdoor"],
    meta: {
      title: "Home Repairs & Maintenance in Aberdeen | Stoica Home Services",
      description: "Practical home repairs, mounting, installation and maintenance across Aberdeen. Several small jobs handled in one visit by one person.",
    },
  },

  "painting-decorating": {
    slug: "painting-decorating",
    hero: {
      eyebrow: "Home · Aberdeen & surrounding areas",
      title: "Rooms that look properly finished.",
      intro:
        "Careful preparation, clean edges and furniture put back where it belongs. Interior painting and exterior work where appropriate, room by room.",
      image: img.serviceHome,
    },
    problem: {
      title: "It's rarely the paint that's the problem",
      body: "Most disappointing paintwork comes down to preparation — filling, sanding, dust and masking. That's where the time goes.",
      bullets: [
        "Tired walls and woodwork that need bringing back",
        "Patched or filled areas showing through the finish",
        "A room you'd rather not live around for a week",
        "Small repairs needed before painting can start",
      ],
    },
    explain: {
      title: "How a room is approached",
      body: [
        "The room is protected first, then prepared: filling, sanding, caulking and cleaning. Only then does paint go on, usually two coats, cutting in by hand.",
        "Everything is put back and the space is left clean. Photographs of finished work are taken so you can see the standard before booking.",
      ],
    },
    included: [
      "Interior walls, ceilings and woodwork",
      "Preparation — filling, sanding, caulking",
      "Small plaster repairs before decorating",
      "Exterior painting where access allows",
      "Furniture protection and daily tidy-up",
      "Materials supplied or your own paint used",
    ],
    scenarios: [
      { title: "Living room refresh", body: "One or two colours, woodwork included, done over a couple of days." },
      { title: "Nursery or spare room", body: "Low-odour paint, clear timings and a tidy handover." },
      { title: "Selling the house", body: "Neutral walls and made-good marks before photographs." },
    ],
    gallery: [img.serviceHome, img.heroHome, img.workMounting],
    faqs: [
      { q: "Do you move furniture?", a: "Yes, within reason. Larger items are moved to the centre of the room and covered." },
      { q: "How long does a room take?", a: "Most single rooms are one to two days depending on preparation. Confirmed in the quote." },
      { q: "Can you match an existing colour?", a: "Usually, if you have the tin or the colour name. Otherwise a colour match can be arranged." },
    ],
    related: ["home-maintenance", "assembly-mounting", "garden-outdoor"],
    meta: {
      title: "Painting & Decorating in Aberdeen | Stoica Home Services",
      description: "Interior and exterior painting in Aberdeen with careful preparation, clean edges and a tidy finish. Owner-operated, straightforward quotes.",
    },
  },

  "assembly-mounting": {
    slug: "assembly-mounting",
    hero: {
      eyebrow: "Home · Aberdeen & surrounding areas",
      title: "Level, secure and out of the box.",
      intro:
        "Furniture assembly, TV mounting, shelving and fixtures — fitted to the right wall type, with cables kept out of sight.",
      image: img.workMounting,
    },
    problem: {
      title: "Flat-pack and fixings, without the afternoon lost",
      body: "Wardrobes with a hundred parts, a TV bracket you'd rather someone else trusted, shelves in a wall that may or may not be plasterboard.",
      bullets: [
        "Furniture still boxed weeks after delivery",
        "A TV that needs mounting with cables hidden",
        "Shelving in plasterboard, brick or an uneven alcove",
        "Outdoor furniture, sheds and pergolas to build",
      ],
    },
    explain: {
      title: "Fixings matter more than tools",
      body: [
        "Wall type is checked first, then the right fixing is chosen. Everything is levelled, tightened and load-checked, and packaging is taken away or flat-packed for recycling.",
        "Where a TV or desk needs power or data nearby, cable routes can be tidied at the same time.",
      ],
    },
    included: [
      "Flat-pack furniture, wardrobes and storage",
      "TV wall mounting with concealed cables",
      "Shelving, floating shelves and alcove fitting",
      "Mirrors, blinds, curtain poles and fixtures",
      "Outdoor furniture, sheds, pergolas, greenhouses",
      "Packaging removed and the space left clean",
    ],
    scenarios: [
      { title: "New TV", body: "Bracket fitted to the right height, cables dropped behind the wall or trunked neatly." },
      { title: "Whole bedroom", body: "Wardrobe, drawers and bedside units assembled in one visit." },
      { title: "Garden delivery", body: "Shed or pergola assembled, levelled and secured." },
    ],
    gallery: [img.workMounting, img.workPergola, img.heroHome],
    faqs: [
      { q: "Can you mount on a plasterboard wall?", a: "Usually yes, using the correct fixings or by locating the studs. It's checked before drilling." },
      { q: "Can you hide the TV cables?", a: "Often, depending on wall construction. If not, a tidy trunked route is the alternative." },
      { q: "Do you take the packaging away?", a: "Yes, where possible, or it's flat-packed and left ready for recycling." },
    ],
    related: ["home-maintenance", "garden-outdoor", "wifi-home-networking"],
    meta: {
      title: "Furniture Assembly & TV Mounting in Aberdeen | Stoica Home Services",
      description: "Flat-pack assembly, TV wall mounting, shelving and fixtures across Aberdeen. Correct fixings, level finishes and tidy cables.",
    },
  },

  "garden-outdoor": {
    slug: "garden-outdoor",
    hero: {
      eyebrow: "Garden & Outdoor · Aberdeen & surrounding areas",
      title: "Practical work outside the house.",
      intro:
        "Sheds, pergolas and outdoor furniture assembled properly, plus straightforward garden upkeep — with a preference for chemical-free methods where they work.",
      image: img.workPergola,
    },
    problem: {
      title: "Deliveries in boxes, gardens in need of an hour or two",
      body: "Not landscaping, not a maintenance contract — just the practical outdoor jobs most households need occasionally.",
      bullets: [
        "A flat-pack shed, pergola or greenhouse to build",
        "Outdoor furniture arriving in several boxes",
        "Gutters at one-storey height needing cleared",
        "Beds and paths that have got away from you",
      ],
    },
    explain: {
      title: "Built level, tidied afterwards",
      body: [
        "Structures are set out, levelled and secured to suit the ground and the weather. Waste and packaging are cleared before leaving.",
        "Garden maintenance is kept simple and, where practical, chemical-free. Anything at height beyond one storey, or requiring specialist equipment, is referred on.",
      ],
    },
    included: [
      "Shed, pergola and greenhouse assembly",
      "Outdoor furniture, benches and barbecues",
      "General garden maintenance and tidy-ups",
      "Natural, chemical-free approaches where suitable",
      "One-storey gutter clearing",
      "Practical outdoor repairs and fixings",
    ],
    scenarios: [
      { title: "New pergola", body: "Delivered flat, built and secured over a weekend." },
      { title: "Spring tidy", body: "Beds cleared, edges cut back, waste removed." },
      { title: "Garden room ready", body: "Base area cleared and furniture assembled." },
    ],
    gallery: [img.workPergola, img.serviceGarden, img.heroHome],
    faqs: [
      { q: "Do you do landscaping?", a: "No. This is practical outdoor work rather than design or hard landscaping projects." },
      { q: "Do you clear waste?", a: "Small amounts of garden and packaging waste, yes. Larger volumes are quoted separately." },
      { q: "Can you clear gutters?", a: "At one-storey height only. Anything higher needs specialist access equipment." },
    ],
    related: ["assembly-mounting", "garden-office-internet", "home-maintenance"],
    meta: {
      title: "Garden & Outdoor Jobs in Aberdeen | Stoica Home Services",
      description: "Shed, pergola and outdoor furniture assembly plus practical garden maintenance across Aberdeen and the surrounding areas.",
    },
  },

  "wifi-home-networking": {
    slug: "wifi-home-networking",
    hero: {
      eyebrow: "Connectivity · Aberdeen & surrounding areas",
      title: "Reliable Wi-Fi where you actually need it.",
      intro:
        "Dead zones, dropouts and a signal that never reaches the back bedroom. The house is assessed first, then a practical wired or wireless fix is recommended — no jargon required.",
      image: img.workWifi,
    },
    problem: {
      title: "You don't need to know what's wrong",
      body: "Most Wi-Fi complaints come down to where the router sits, what the walls are made of, and how many devices are competing. All of that can be checked.",
      bullets: [
        "Wi-Fi that doesn't reach upstairs or the extension",
        "Calls dropping in the home office",
        "Slow or laggy connections for gaming and streaming",
        "A router hidden in a cupboard by the front door",
        "Too many devices for one ageing router",
      ],
    },
    explain: {
      title: "Assess, then fix the actual cause",
      body: [
        "Coverage is checked room by room, including the rooms you care about most. Sometimes the answer is moving the router; sometimes it's an access point, a mesh unit, or a single cable run to the right place.",
        "The recommendation is explained in plain language with the trade-offs, and you decide. " + common.hint,
      ],
    },
    included: [
      "Room-by-room coverage assessment",
      "Router setup and repositioning",
      "Mesh and access point concepts explained and installed",
      "Ethernet backhaul where it makes the difference",
      "Home office and gaming connections",
      "Cable tidying and device setup",
    ],
    scenarios: [
      { title: "Upstairs and the loft", body: "Coverage extended without a second network name to juggle." },
      { title: "Working from home", body: "A stable connection at the desk for calls that don't freeze." },
      { title: "Gaming setup", body: "A wired run where wireless has always been the weak link." },
      { title: "Extension or conversion", body: "Thick walls handled with a wired access point instead of guesswork." },
    ],
    gallery: [img.workWifi, img.serviceConnectivity, img.workOffice],
    faqs: [
      { q: "Will you sell me equipment I don't need?", a: "No. If moving the router solves it, that's the recommendation. Equipment is only suggested where it genuinely helps." },
      { q: "Do you work with my existing router?", a: "Wherever possible, yes. Provider-supplied routers are usually kept in place." },
      { q: "Do you do regulated telecoms or electrical work?", a: "Alin’s background is telecommunications engineering, including years on Openreach network infrastructure. For home jobs he handles customer-side networking, cabling and fibre where it fits. Official Openreach line provision or faults on the operator’s network, and any work that must be done by a qualified electrician, are arranged separately when needed." },
    ],
    related: ["ethernet-data-cabling", "garden-office-internet", "assembly-mounting"],
    meta: {
      title: "Wi-Fi Troubleshooting & Home Networking in Aberdeen | Stoica",
      description: "Wi-Fi dead zones, dropouts and poor upstairs coverage fixed across Aberdeen. Assessment first, then a practical wired or wireless solution.",
    },
  },

  "ethernet-data-cabling": {
    slug: "ethernet-data-cabling",
    hero: {
      eyebrow: "Connectivity · Aberdeen & surrounding areas",
      title: "A wired connection, neatly done.",
      intro:
        "CAT5e and CAT6 runs, wall points and cable routes you won't mind looking at. Wired is still the most dependable connection in any house.",
      image: img.workEthernet,
    },
    problem: {
      title: "When wireless has done all it can",
      body: "Some rooms will never be well served by Wi-Fi. A single cable often solves what three years of gadgets couldn't.",
      bullets: [
        "A desk, console or TV that needs a stable connection",
        "An access point that needs feeding properly",
        "Cables trailing across a hallway or taped to a skirting",
        "A garage, loft or outbuilding with no connection at all",
      ],
    },
    explain: {
      title: "The route matters as much as the cable",
      body: [
        "Runs are planned to follow existing lines — skirtings, lofts, cupboards — so the finished job is discreet. Terminations are made at faceplates or keystone modules rather than left as loose leads.",
        "Each point is tested before handover. Work needing regulated electrical alteration is referred on. " + common.hint,
      ],
    },
    included: [
      "CAT5e / CAT6 cable runs within the home",
      "Fibre runs where a wired optical link is the better answer",
      "Wall-mounted data points and faceplates",
      "Patch panels and small network cabinets",
      "Access point cabling (PoE-ready runs)",
      "Media and gaming connections",
      "Cable management and tidy reinstatement",
    ],
    scenarios: [
      { title: "Home office", body: "One clean run from the router to a wall point beside the desk." },
      { title: "TV and media wall", body: "Data and cabling concealed behind the mounted screen." },
      { title: "Loft or garage", body: "A connection extended to the parts of the property Wi-Fi forgot." },
    ],
    gallery: [img.workEthernet, img.serviceConnectivity, img.workOffice],
    faqs: [
      { q: "Will you have to lift floors?", a: "Only if agreed in advance. Most runs follow skirtings, lofts or existing cupboard routes." },
      { q: "CAT5e or CAT6?", a: "Either is offered. CAT6 is the usual choice for new runs; the difference is explained during quoting." },
      { q: "Do you test the connection?", a: "Yes, each point is checked before the job is signed off." },
    ],
    related: ["wifi-home-networking", "garden-office-internet", "home-maintenance"],
    meta: {
      title: "Ethernet & CAT6 Data Cabling in Aberdeen | Stoica Home Services",
      description: "CAT5e and CAT6 installation, wall data points and tidy cable management across Aberdeen. Wired reliability for offices, gaming and media.",
    },
  },

  "garden-office-internet": {
    slug: "garden-office-internet",
    hero: {
      eyebrow: "Connectivity · Aberdeen & surrounding areas",
      title: "Make your garden office feel connected to the house.",
      intro:
        "A garden room is only useful if it works like a room in the house. That usually means a proper connection rather than hoping the Wi-Fi stretches.",
      image: img.serviceGarden,
    },
    problem: {
      title: "The signal stops at the back door",
      body: "House walls, garden distance and insulated cladding all conspire against wireless. Most garden offices need something more deliberate.",
      bullets: [
        "Video calls freezing at the bottom of the garden",
        "One bar of signal beside the window only",
        "A workshop or garage with no connection at all",
        "A garden room built after the house was wired",
      ],
    },
    explain: {
      title: "House → garden → office",
      body: [
        "The distance, route and construction are assessed, then one of a few practical approaches is recommended: a wired run, a wireless bridge, or a dedicated access point fed correctly.",
        "No guarantees are made before seeing the property — the right answer depends on what's between the house and the office. " + common.hint,
      ],
    },
    included: [
      "Assessment of distance, route and construction",
      "Wired connection where a route exists",
      "Wireless bridge as an alternative approach",
      "Dedicated access point inside the garden room",
      "Network extension to garages and workshops",
      "Tidy cable entry and internal cable management",
    ],
    scenarios: [
      { title: "Garden office", body: "A stable connection for a full working day of calls." },
      { title: "Workshop", body: "Enough coverage for music, cameras and a laptop." },
      { title: "Detached garage", body: "Connection extended without trailing anything across the lawn." },
    ],
    gallery: [img.serviceGarden, img.workOffice, img.workEthernet],
    faqs: [
      { q: "Do I need a cable buried?", a: "Not always. A wireless bridge often performs well where a clear line of sight exists. It's assessed first." },
      { q: "Will it be as fast as the house?", a: "It depends on the approach and the property. Expected performance is discussed honestly before any work." },
      { q: "Can you work with an existing garden room?", a: "Yes — most garden offices are connected after the fact." },
    ],
    related: ["wifi-home-networking", "ethernet-data-cabling", "garden-outdoor"],
    meta: {
      title: "Garden Office Internet in Aberdeen | Stoica Home Services",
      description: "Reliable internet for garden offices, garden rooms, workshops and garages across Aberdeen. Wired runs, wireless bridges and access points.",
    },
  },
};
