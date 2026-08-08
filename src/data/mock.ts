import heroHome from "@/assets/hero-home.jpg";
import serviceHome from "@/assets/service-home.jpg";
import serviceGarden from "@/assets/service-garden.jpg";
import serviceConnectivity from "@/assets/service-connectivity.jpg";
import alinPortrait from "@/assets/alin-portrait.jpg";
import workEthernet from "@/assets/work-ethernet.jpg";
import workMounting from "@/assets/work-mounting.jpg";
import workPergola from "@/assets/work-pergola.jpg";
import workOffice from "@/assets/work-office.jpg";
import workWifi from "@/assets/work-wifi.jpg";

export const img = {
  heroHome,
  serviceHome,
  serviceGarden,
  serviceConnectivity,
  alinPortrait,
  workEthernet,
  workMounting,
  workPergola,
  workOffice,
  workWifi,
};

export const business = {
  name: "Stoica Home Services",
  owner: "Alin Stoica",
  domain: "stoicahomeservices.co.uk",
  phone: "01224 000 000",
  phoneLabel: "01224 000 000",
  email: "hello@stoicahomeservices.co.uk",
  whatsapp: "07000 000000",
  area: "Aberdeen & surrounding areas",
  hours: [
    { day: "Monday – Friday", time: "08:00 – 18:00" },
    { day: "Saturday", time: "09:00 – 16:00" },
    { day: "Sunday", time: "Enquiries by message" },
  ],
};

export type Family = "Home" | "Garden" | "Connectivity";

export type Service = {
  slug: string;
  title: string;
  family: Family;
  short: string;
  image: string;
  status: "Published" | "Draft" | "Hidden";
  featured: boolean;
  price: string;
  updated: string;
};

export const services: Service[] = [
  {
    slug: "home-maintenance",
    title: "Home repairs & maintenance",
    family: "Home",
    short: "Everyday repairs, fixtures and the jobs that keep getting put off.",
    image: heroHome,
    status: "Published",
    featured: true,
    price: "Quote required",
    updated: "12 Jul 2026",
  },
  {
    slug: "painting-decorating",
    title: "Painting & decorating",
    family: "Home",
    short: "Careful preparation and clean finishes, room by room.",
    image: serviceHome,
    status: "Published",
    featured: true,
    price: "Starting from",
    updated: "09 Jul 2026",
  },
  {
    slug: "assembly-mounting",
    title: "Assembly & mounting",
    family: "Home",
    short: "Furniture, TVs, shelving and fixtures — level, secure and tidy.",
    image: workMounting,
    status: "Published",
    featured: false,
    price: "Fixed price",
    updated: "02 Jul 2026",
  },
  {
    slug: "garden-outdoor",
    title: "Garden & outdoor",
    family: "Garden",
    short: "Sheds, pergolas, outdoor furniture and practical garden upkeep.",
    image: workPergola,
    status: "Published",
    featured: true,
    price: "Quote required",
    updated: "28 Jun 2026",
  },
  {
    slug: "wifi-home-networking",
    title: "Wi-Fi & home networking",
    family: "Connectivity",
    short: "Dead zones, dropouts and rooms the signal never reaches.",
    image: workWifi,
    status: "Published",
    featured: true,
    price: "Price on assessment",
    updated: "14 Jul 2026",
  },
  {
    slug: "ethernet-data-cabling",
    title: "Ethernet & data cabling",
    family: "Connectivity",
    short: "CAT5e/CAT6 runs, wall points and genuinely tidy cable routes.",
    image: workEthernet,
    status: "Published",
    featured: true,
    price: "Quote required",
    updated: "14 Jul 2026",
  },
  {
    slug: "garden-office-internet",
    title: "Garden office internet",
    family: "Connectivity",
    short: "A garden room that feels as connected as the house.",
    image: serviceGarden,
    status: "Published",
    featured: true,
    price: "Price on assessment",
    updated: "11 Jul 2026",
  },
];

export const draftServices = [
  { title: "Starlink setup (draft)", family: "Connectivity", status: "Draft" as const },
  { title: "Fibre-ready internal cabling (draft)", family: "Connectivity", status: "Draft" as const },
];

export type Project = {
  slug: string;
  title: string;
  category: Family;
  location: string;
  outcome: string;
  image: string;
  gallery: string[];
  date: string;
  status: "Published" | "Draft";
  ratio: "tall" | "wide";
};

export const projects: Project[] = [
  {
    slug: "garden-office-connectivity-example",
    title: "Garden office connectivity",
    category: "Connectivity",
    location: "Cults, Aberdeen",
    outcome: "A stable wired connection at the bottom of the garden.",
    image: serviceGarden,
    gallery: [serviceGarden, workEthernet, workOffice, workWifi],
    date: "June 2026",
    status: "Published",
    ratio: "wide",
  },
  {
    slug: "home-painting-example",
    title: "Living room refresh",
    category: "Home",
    location: "Aberdeen",
    outcome: "Two coats, sharp lines and everything back in place by evening.",
    image: serviceHome,
    gallery: [serviceHome, heroHome, workMounting],
    date: "May 2026",
    status: "Published",
    ratio: "tall",
  },
  {
    slug: "ethernet-installation-example",
    title: "CAT6 home office connection",
    category: "Connectivity",
    location: "Westhill",
    outcome: "Wired desk point replacing an unreliable wireless link.",
    image: workEthernet,
    gallery: [workEthernet, workOffice, serviceConnectivity],
    date: "April 2026",
    status: "Published",
    ratio: "wide",
  },
  {
    slug: "pergola-assembly-example",
    title: "Pergola assembly",
    category: "Garden",
    location: "Aberdeenshire",
    outcome: "Flat-pack timber pergola built, levelled and secured.",
    image: workPergola,
    gallery: [workPergola, serviceGarden],
    date: "April 2026",
    status: "Published",
    ratio: "wide",
  },
  {
    slug: "tv-mounting-example",
    title: "TV mounting & cable management",
    category: "Home",
    location: "Bridge of Don",
    outcome: "Screen mounted level with every cable out of sight.",
    image: workMounting,
    gallery: [workMounting, heroHome],
    date: "March 2026",
    status: "Published",
    ratio: "tall",
  },
  {
    slug: "shelving-example",
    title: "Alcove shelving install",
    category: "Home",
    location: "Kingswells",
    outcome: "Three oak shelves fitted square into an uneven alcove.",
    image: heroHome,
    gallery: [heroHome, workMounting],
    date: "March 2026",
    status: "Draft",
    ratio: "wide",
  },
];

export const problems = [
  "Wi-Fi doesn't reach upstairs.",
  "I need internet in my garden office.",
  "I have five small jobs that need doing.",
  "I need this room painted.",
  "I need my TV mounted and the cables tidied.",
  "I need a wired connection for my gaming setup.",
  "My internet keeps dropping in the evening.",
  "I bought a shed and need it assembled.",
];

export const processSteps = [
  { n: "01", title: "Tell us what you need", body: "Describe the problem in your own words. Technical names optional." },
  { n: "02", title: "Share the details", body: "Add a postcode and a few photos if they help explain the job." },
  { n: "03", title: "Get a quote", body: "A clear written quote with what's included and what isn't." },
  { n: "04", title: "Get the job done", body: "One person, arriving when agreed, tidying up afterwards." },
];

export const trustPoints = [
  { title: "Personal service", body: "The person who answers is the person doing the work." },
  { title: "Clear communication", body: "Plain language, agreed timings and no vanishing acts." },
  { title: "Careful workmanship", body: "Measured, levelled, tidied. Photographed when finished." },
  { title: "Practical solutions", body: "The sensible fix for your home, not the most expensive one." },
  { title: "One point of contact", body: "Several jobs, one visit, one conversation." },
  { title: "Local to Aberdeen", body: "Working across the city and the surrounding areas." },
];

export const reviews = [
  {
    name: "Sample Customer",
    area: "Cults",
    source: "Sample review",
    rating: 5,
    body: "SAMPLE CONTENT — placeholder review text to demonstrate layout. Replace with a genuine customer review before launch.",
    service: "Garden office internet",
  },
  {
    name: "Example Customer",
    area: "Westhill",
    source: "Sample review",
    rating: 5,
    body: "SAMPLE CONTENT — placeholder review text used to show how a longer review sits within the design. Replace before launch.",
    service: "Ethernet & data cabling",
  },
  {
    name: "Sample Customer",
    area: "Aberdeen",
    source: "Sample review",
    rating: 5,
    body: "SAMPLE CONTENT — placeholder review text for the painting and decorating service. Replace before launch.",
    service: "Painting & decorating",
  },
];

export const areas = [
  { name: "Aberdeen", priority: "Primary", active: true, note: "City-wide coverage, including the west end and city centre." },
  { name: "Bridge of Don", priority: "Secondary", active: true, note: "Sample service area — to be confirmed." },
  { name: "Dyce", priority: "Secondary", active: true, note: "Sample service area — to be confirmed." },
  { name: "Westhill", priority: "Secondary", active: true, note: "Sample service area — to be confirmed." },
  { name: "Cults", priority: "Secondary", active: true, note: "Sample service area — to be confirmed." },
  { name: "Peterculter", priority: "Secondary", active: true, note: "Sample service area — to be confirmed." },
  { name: "Kingswells", priority: "Secondary", active: true, note: "Sample service area — to be confirmed." },
  { name: "Wider Aberdeenshire", priority: "On request", active: false, note: "Travel confirmed at quotation." },
];

export const faqs = [
  { q: "What areas do you cover?", a: "Aberdeen and the surrounding areas. Anything further out is confirmed when you get in touch — travel is agreed before any work is booked." },
  { q: "Can I send photographs before getting a quote?", a: "Yes, and it usually helps. A couple of photos of the room, wall or garden often means a more accurate quote first time." },
  { q: "Can I ask about several jobs at once?", a: "Absolutely. Many visits cover a handful of smaller jobs. List them all in one request and they can be grouped into a single visit." },
  { q: "Do you provide Wi-Fi troubleshooting?", a: "Yes. Dead zones, dropouts and poor coverage upstairs are common requests. The house is assessed first, then a practical wired or wireless fix is recommended." },
  { q: "Can you connect a garden office?", a: "In most cases, yes. The right approach depends on distance, obstacles and how the building was constructed, so it's confirmed on assessment." },
  { q: "Do you install Ethernet?", a: "Yes — CAT5e and CAT6 runs, wall points and tidy cable routes. Anything requiring regulated electrical or telecoms work is referred on." },
  { q: "How does quoting work?", a: "You describe the job, add photos if useful, and receive a written quote. Larger or unclear jobs may need a short visit first." },
  { q: "Do you supply materials?", a: "Materials can be supplied or you can buy your own — whichever suits. This is agreed in the quote." },
  { q: "How quickly will you reply?", a: "Replies are usually the same day. Response times are confirmed on the contact page — placeholder content for the prototype." },
];

export const enquiries = [
  { id: "example-enquiry", name: "Sample Customer", problem: "Wi-Fi doesn't reach the loft conversion", area: "Cults, AB15", received: "Today, 09:12", contact: "WhatsApp", status: "New", service: "Wi-Fi & home networking" },
  { id: "enq-2", name: "Example Customer", problem: "Garden office needs a wired connection", area: "Westhill, AB32", received: "Today, 08:40", contact: "Phone", status: "New", service: "Garden office internet" },
  { id: "enq-3", name: "Sample Customer", problem: "Two bedrooms to be painted", area: "Aberdeen, AB10", received: "Yesterday", contact: "Email", status: "Contacted", service: "Painting & decorating" },
  { id: "enq-4", name: "Example Customer", problem: "Flat-pack wardrobe and TV mounting", area: "Bridge of Don, AB23", received: "Yesterday", contact: "Phone", status: "Quote needed", service: "Assembly & mounting" },
  { id: "enq-5", name: "Sample Customer", problem: "Shed assembly and gutter clearing", area: "Kingswells, AB15", received: "2 days ago", contact: "WhatsApp", status: "Quoted", service: "Garden & outdoor" },
  { id: "enq-6", name: "Example Customer", problem: "CAT6 point behind TV unit", area: "Dyce, AB21", received: "3 days ago", contact: "Email", status: "Booked", service: "Ethernet & data cabling" },
  { id: "enq-7", name: "Sample Customer", problem: "Six small jobs around the house", area: "Peterculter, AB14", received: "Last week", contact: "Phone", status: "Completed", service: "Home repairs & maintenance" },
];

export const quoteOptions = [
  "Home repairs",
  "Painting",
  "Assembly & mounting",
  "Garden & outdoor",
  "Wi-Fi & networking",
  "Ethernet & cabling",
  "Garden office internet",
  "Multiple jobs",
  "Something else",
];

export const mediaLibrary = [
  { src: workEthernet, name: "cat6-run-hallway.jpg", project: "CAT6 home office connection", category: "Connectivity" },
  { src: workWifi, name: "access-point-landing.jpg", project: "Garden office connectivity", category: "Connectivity" },
  { src: serviceHome, name: "living-room-finished.jpg", project: "Living room refresh", category: "Home" },
  { src: workMounting, name: "tv-mounted-cables-hidden.jpg", project: "TV mounting", category: "Home" },
  { src: workPergola, name: "pergola-complete.jpg", project: "Pergola assembly", category: "Garden" },
  { src: serviceGarden, name: "garden-room-exterior.jpg", project: "Garden office connectivity", category: "Garden" },
  { src: heroHome, name: "oak-shelf-install.jpg", project: "Alcove shelving", category: "Home" },
  { src: workOffice, name: "desk-wired-point.jpg", project: "CAT6 home office connection", category: "Connectivity" },
  { src: serviceConnectivity, name: "wall-data-point.jpg", project: "CAT6 home office connection", category: "Connectivity" },
  { src: alinPortrait, name: "alin-portrait.jpg", project: "About page", category: "Brand" },
  { src: serviceHome, name: "living-room-before.jpg", project: "Living room refresh", category: "Home" },
  { src: workPergola, name: "patio-after.jpg", project: "Pergola assembly", category: "Garden" },
];
