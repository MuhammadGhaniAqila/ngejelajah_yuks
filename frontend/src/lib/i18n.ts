import type { Lang } from "./preferences";
import type {
  AcaraItem,
  BlogPost,
  FnbItem,
  PaketTiket,
  PromoItem,
  VenueItem,
  Wahana,
} from "./types";

const ZONA_EN: Record<string, string> = {
  Semua: "All Zones",
  Ekstrem: "Extreme",
  Keluarga: "Family",
  Air: "Water",
};

const CROWD_EN: Record<string, string> = {
  Semua: "All Crowd Levels",
  Sepi: "Quiet",
  Sedang: "Moderate",
  Padat: "Busy",
};

const CATEGORY_EN: Record<string, string> = {
  Semua: "All",
  Bundling: "Bundles",
  "Tiket Hemat": "Saver Tickets",
  "Member & Pelajar": "Members & Students",
  Parade: "Parade",
  Musik: "Music",
  Pertunjukan: "Shows",
  Resort: "Resort",
  Hotel: "Hotel",
  "Venue Acara": "Event Venue",
  "Restoran Keluarga": "Family Dining",
  "Kafe & Minuman": "Cafe & Drinks",
  "Tepi Pantai": "Beachfront",
  "Panduan Kunjungan": "Visit Guides",
  "Tips Wahana": "Ride Tips",
  "Kuliner & Menginap": "Dining & Stay",
  Buka: "Open",
  Tutup: "Closed",
  Menunggu: "Waiting",
  Dipanggil: "Called",
  Selesai: "Completed",
  Dibatalkan: "Cancelled",
  Lunas: "Paid",
  "Belum Check-in": "Not Checked In",
  "Aktif di Kawasan": "Active in Park",
};

export function formatZoneName(zona: string, lang: Lang): string {
  if (lang === "id") return zona;
  return ZONA_EN[zona] ?? zona;
}

export function formatCrowdName(crowd: string, lang: Lang): string {
  if (lang === "id") return crowd;
  return CROWD_EN[crowd] ?? crowd;
}

export function formatCategoryName(category: string, lang: Lang): string {
  if (lang === "id") return category;
  return CATEGORY_EN[category] ?? category;
}

export function formatStatusLabel(status: string, lang: Lang): string {
  if (lang === "id") return status;
  return CATEGORY_EN[status] ?? status;
}

export function formatLocaleDate(isoDate: string, lang: Lang): string {
  const dt = new Date(`${isoDate}T00:00:00`);
  return new Intl.DateTimeFormat(lang === "en" ? "en-US" : "id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(dt);
}

export function formatQuotaNumber(value: number, lang: Lang): string {
  return value.toLocaleString(lang === "en" ? "en-US" : "id-ID");
}

const PAKET_EN_BY_NAME: Record<
  string,
  { nama_paket: string; deskripsi: string }
> = {
  "Tiket Masuk Terusan Reguler Jelajahin": {
    nama_paket: "Jelajahin Regular All-Ride Pass",
    deskripsi:
      "Full 1-day access to all regular Jelajahin Theme Park rides, including up to 2 active virtual queue slots at once.",
  },
  "Paket Bundling Hemat + Antrean Prioritas": {
    nama_paket: "Value Bundle + Priority Virtual Queue",
    deskripsi:
      "All-day Jelajahin park pass plus up to 4 concurrent active virtual queue slots to maximize ride time without long lines.",
  },
};

const WAHANA_EN_BY_NAME: Record<
  string,
  { deskripsi: string; kategori_usia: string }
> = {
  "Lintas Langit Coaster": {
    deskripsi:
      "High-speed roller coaster featuring corkscrew twists and double inversions for thrill seekers.",
    kategori_usia: "Teens & Adults",
  },
  "Galeon Nusantara": {
    deskripsi:
      "Giant swinging pirate ship reaching steep angles with weightless airtime thrills.",
    kategori_usia: "Teens & Adults",
  },
  "Bianglala Skyline": {
    deskripsi:
      "Iconic 33-meter Ferris wheel offering panoramic views of the coastal park and northern sea.",
    kategori_usia: "All Ages (Companion <110cm)",
  },
  "Galeri Diorama Nusantara": {
    deskripsi:
      "Indoor air-conditioned boat journey through Nusantara and world cultural dioramas.",
    kategori_usia: "All Ages & Toddlers",
  },
  "Arung Jeram Jelajahin": {
    deskripsi:
      "Circular river raft adventure tackling splashing whitewater rapids with friends or family.",
    kategori_usia: "Kids, Teens & Adults",
  },
  "Komidi Putar Klasik": {
    deskripsi:
      "Warmly lit classic carousel built for young children and memorable family photos.",
    kategori_usia: "Kids & Family",
  },
};

const PROMO_EN_BY_TITLE: Record<
  string,
  Partial<Pick<PromoItem, "judul" | "diskon_badge" | "periode" | "ringkasan" | "ketentuan">>
> = {
  "Hemat Rombongan Sekolah & Pelajar": {
    judul: "School & Student Group Saver",
    diskon_badge: "Save 20%",
    periode: "Valid until Dec 30, 2026",
    ringkasan:
      "Discounted regular admission when booking at least 4 tickets with a valid student ID or registered account.",
    ketentuan:
      "Valid Monday through Friday outside national holidays and cannot be combined with bundle promos.",
  },
  "Paket Bundling Antrean Prioritas Keluarga": {
    judul: "Family Priority Queue Bundle",
    diskon_badge: "4 Priority Slots",
    periode: "Every Weekend",
    ringkasan:
      "Full-day park pass paired with up to 4 active virtual queue slots simultaneously for families and groups.",
    ketentuan:
      "Valid across all Green-Light rides where visitors meet the minimum height requirement.",
  },
  "Early Bird Kunjungan Pagi Hari": {
    judul: "Morning Visit Early Bird",
    diskon_badge: "Rp 40,000 Off",
    periode: "Book 3+ Days Ahead",
    ringkasan:
      "Instant per-ticket savings when booking online at least 3 days before an available visit date.",
    ketentuan:
      "Limited to the first 500 bookings per day and activated automatically upon main-gate check-in.",
  },
  "Promo Weekend Seru Bareng Teman": {
    judul: "Weekend Hangout Bonus Promo",
    diskon_badge: "Buy 3 Get F&B Voucher",
    periode: "Saturday & Sunday",
    ringkasan:
      "Complimentary refreshing beverage voucher at park dining outlets for orders of at least 3 weekend passes.",
    ketentuan:
      "Redeemable at partner Food & Beverages outlets while your ticket status is Active in Park.",
  },
};

const ACARA_EN_BY_TITLE: Record<
  string,
  Partial<Pick<AcaraItem, "judul" | "lokasi" | "jadwal" | "jam" | "ringkasan">>
> = {
  "Parade Fantasi Keliling Dunia": {
    judul: "Around-the-World Fantasy Parade",
    lokasi: "Jelajahin Main Boulevard",
    jadwal: "Every Saturday & Sunday",
    jam: "15:30 - 16:30 WIB",
    ringkasan:
      "Colorful procession featuring Jelajahin mascots, themed costumes, and lively street musicians.",
  },
  "Pentas Musik Senja Pesisir": {
    judul: "Coastal Sunset Live Music",
    lokasi: "East Beach Open Stage",
    jadwal: "Weekends & Public Holidays",
    jam: "17:00 - 19:30 WIB",
    ringkasan:
      "Acoustic bands and guest performers by the waterfront—ideal after wrapping up your rides.",
  },
  "Pertunjukan Sulap & Ilusi Keluarga": {
    judul: "Family Magic & Illusion Stage",
    lokasi: "Family Zone Indoor Stage",
    jadwal: "Daily (Tuesday to Sunday)",
    jam: "13:00 & 16:00 WIB",
    ringkasan:
      "Interactive family stage show while comfortably waiting for your virtual queue turn.",
  },
  "Festival Kuliner Nusantara Malam": {
    judul: "Evening Nusantara Culinary Festival",
    lokasi: "Jelajahin Coastal Promenade",
    jadwal: "Friday through Sunday",
    jam: "16:00 - 21:00 WIB",
    ringkasan:
      "Regional Indonesian street-food stalls paired with traditional dance shows and seaside seating.",
  },
};

const VENUE_EN_BY_NAME: Record<
  string,
  Partial<Pick<VenueItem, "area" | "harga_mulai" | "fasilitas" | "ringkasan">>
> = {
  "Laguna Pesisir Cottage": {
    area: "East Waterfront District",
    harga_mulai: "From Rp 1,150,000 / night",
    fasilitas: "Family cottages, seaside pool, internal park shuttle access",
    ringkasan:
      "Private beachfront cottages located close to the Jelajahin Theme Park main entrance.",
  },
  "Grand Marina Resort & Convention": {
    area: "Jelajahin Coastal Area",
    harga_mulai: "From Rp 980,000 / night",
    fasilitas: "Ocean-view rooms, kids pool, meeting & convention halls",
    ringkasan:
      "Four-star coastal hotel within walking distance of the shore with shuttle service to the park gates.",
  },
  "Jelajahin Gateway Hotel": {
    area: "Near Main Park Gate",
    harga_mulai: "From Rp 920,000 / night",
    fasilitas: "5 minutes to main gate, lagoon pool, kids playground",
    ringkasan:
      "Closest stay to the main gate so guests can enter first thing when rides open.",
  },
  "Taman Hijau Multipurpose Venue": {
    area: "Jelajahin Green Park",
    harga_mulai: "Group & School Bookings",
    fasilitas: "Gathering lawn for up to 1,500 guests, greenery, outdoor stage",
    ringkasan:
      "Open green lawn tailored for school study tours, community gatherings, and outdoor events.",
  },
};

const FNB_EN_BY_NAME: Record<
  string,
  Partial<Pick<FnbItem, "area" | "kisaran_harga" | "menu_andalan">>
> = {
  "Dermaga Rasa Seafood": {
    area: "East Pier Jelajahin Waterfront",
    kisaran_harga: "Rp 85,000 - Rp 250,000 / dish",
    menu_andalan: "Grilled snapper, honey-glazed prawns, black-pepper crab",
  },
  "Food Court Zona Petualangan": {
    area: "Water Zone (Near River Rapids)",
    kisaran_harga: "Rp 35,000 - Rp 75,000 / meal",
    menu_andalan: "Crispy chicken rice bowl, special fried noodles, iced pulled tea",
  },
  "Kapal Pinisi Resto": {
    area: "Central Theme Park Plaza",
    kisaran_harga: "Rp 45,000 - Rp 95,000 / meal",
    menu_andalan: "Family bento sets, Betawi beef soup, fresh young coconut",
  },
  "Dermaga Senja Kopi & Gelato": {
    area: "East Beachfront Pier",
    kisaran_harga: "Rp 28,000 - Rp 80,000",
    menu_andalan: "Palm-sugar iced latte, artisan gelato, cheesy fries",
  },
};

const BLOG_EN_BY_TITLE: Record<
  string,
  Partial<Pick<BlogPost, "judul" | "tanggal" | "waktu_baca" | "ringkasan" | "isi">>
> = {
  "Cara Keliling Taman Wisata Bebas Antre Lama Pakai Antrean Virtual": {
    judul: "How to Enjoy Every Ride Without Long Lines Using Virtual Queue",
    tanggal: "November 18, 2026",
    waktu_baca: "4 min read",
    ringkasan:
      "Plan your extreme and water rides from morning by tracking ride status lights and booking virtual slots on your phone.",
    isi: [
      "Arriving before 09:30 WIB gives you the widest breathing room right as the gates open and daily crowds spread out.",
      "Open the Rides page to spot Green-Light rides with Quiet wait levels first, then book a virtual queue slot for popular coasters like Lintas Langit Coaster.",
      "While your queue status is Waiting, relax at nearby dining spots or indoor shows without losing your turn.",
    ],
  },
  "Panduan Memilih Wahana Aman Berdasarkan Tinggi Badan Anak": {
    judul: "Choosing Safe Rides by Child Height Requirement",
    tanggal: "November 14, 2026",
    waktu_baca: "3 min read",
    ringkasan:
      "Check minimum height limits before walking across the park so kids avoid disappointment at ride gates.",
    isi: [
      "Every attraction enforces a minimum height limit to keep safety restraints fitted properly throughout the ride.",
      "For guests under 100 cm, great choices include Galeri Diorama Nusantara and Komidi Putar Klasik. Kids 110 cm+ can ride Arung Jeram Jelajahin with family supervision.",
      "Jelajahin's Height Filter highlights eligible attractions right away before you claim a queue ticket.",
    ],
  },
  "Rekomendasi Tempat Makan & Menginap Satu Kawasan Jelajahin": {
    judul: "Best Places to Dine & Stay Inside Jelajahin",
    tanggal: "November 10, 2026",
    waktu_baca: "5 min read",
    ringkasan:
      "Pair a full day of theme park thrills with quick inside-park lunches and beachfront resort stays.",
    isi: [
      "For lunch between rides, pick Food Court Zona Petualangan or Kapal Pinisi Resto without leaving the park gate.",
      "Out-of-town families can stay close to the entrance at Jelajahin Gateway Hotel or Laguna Pesisir Cottage for an early morning start.",
      "After 17:00 WIB, stroll over to the waterfront for fresh seafood at Dermaga Rasa Seafood alongside live sunset music.",
    ],
  },
};

export function localizePaket(paket: PaketTiket, lang: Lang): PaketTiket {
  if (lang === "id") return paket;
  const tr = PAKET_EN_BY_NAME[paket.nama_paket];
  return tr ? { ...paket, ...tr } : paket;
}

export function localizeWahana(wahana: Wahana, lang: Lang): Wahana {
  if (lang === "id") return wahana;
  const tr = WAHANA_EN_BY_NAME[wahana.nama_wahana];
  return tr ? { ...wahana, ...tr } : wahana;
}

export function localizePromo(promo: PromoItem, lang: Lang): PromoItem {
  if (lang === "id") return promo;
  const tr = PROMO_EN_BY_TITLE[promo.judul];
  return tr ? { ...promo, ...tr } : promo;
}

export function localizeAcara(acara: AcaraItem, lang: Lang): AcaraItem {
  if (lang === "id") return acara;
  const tr = ACARA_EN_BY_TITLE[acara.judul];
  return tr ? { ...acara, ...tr } : acara;
}

export function localizeVenue(venue: VenueItem, lang: Lang): VenueItem {
  if (lang === "id") return venue;
  const tr = VENUE_EN_BY_NAME[venue.nama];
  return tr ? { ...venue, ...tr } : venue;
}

export function localizeFnb(fnb: FnbItem, lang: Lang): FnbItem {
  if (lang === "id") return fnb;
  const tr = FNB_EN_BY_NAME[fnb.nama];
  return tr ? { ...fnb, ...tr } : fnb;
}

export function localizeBlog(post: BlogPost, lang: Lang): BlogPost {
  if (lang === "id") return post;
  const tr = BLOG_EN_BY_TITLE[post.judul];
  return tr ? { ...post, ...tr } : post;
}

export function getCopy(lang: Lang) {
  if (lang === "en") {
    return {
      skipToMain: "Skip to main content",
      ui: {
        breadcrumbAria: "Breadcrumb",
        copyCode: "Copy",
        copied: "Copied",
        copiedLive: (code: string) => `Promo code ${code} copied to clipboard`,
        showingResults: (shown: number, total: number) =>
          `Showing ${shown} of ${total} items`,
        slideLive: (current: number, total: number, title: string) =>
          `Slide ${current} of ${total}: ${title}`,
        errorSummaryTitle: "Please fix the following errors",
        requiredHint: "Required fields are marked with *",
        confirmCancelPrompt: "Cancel this queue slot?",
        confirmCancelYes: "Yes, Cancel",
        confirmCancelNo: "Keep Slot",
        validation: {
          nameRequired: "Please enter your full name.",
          emailRequired: "Please enter your email address.",
          emailInvalid: "Please enter a valid email address (e.g. name@email.com).",
          nikRequired: "Please enter your 16-digit National ID (NIK).",
          nikInvalid: "National ID (NIK) must contain exactly 16 digits.",
          waRequired: "Please enter an active WhatsApp number.",
          waInvalid: "Enter a valid phone number (9–15 digits).",
          passwordRequired: "Please enter your password.",
          passwordMin: "Password must be at least 8 characters long.",
          passProgress: (len: number) =>
            len >= 8 ? "8+ characters met" : `${len}/8 characters`,
        },
      },
      controls: {
        languageLabel: "Switch website language",
        switchToDark: "Switch to dark theme",
        switchToLight: "Switch to light theme",
      },
      aiAgent: {
        openLabel: "Chat with Lumi",
        closeLabel: "Close Lumi",
        resetLabel: "Start new chat",
        tooltip: "Explore with Lumi",
        title: "Lumi",
        subtitle: "Jelajahin AI Assistant",
        statusBadge: "Online · AI",
        welcome:
          "Hi! I'm Lumi, your Jelajahin AI Assistant. Ask me about kid-friendly rides by height, live crowd levels, ticket promos, shows, or virtual queues!",
        promptLabel: "Quick topics",
        prompts: [
          "Kid-friendly rides",
          "Today's ticket promos",
          "How virtual queue works",
        ],
        typingText: "Lumi is thinking...",
        networkErr:
          "Unable to reach Lumi right now. Please check your connection and try again.",
        inputPlaceholder: "Ask Lumi...",
        sendLabel: "Send message",
        quickLinks: {
          rides: "Browse Rides",
          promos: "See Promos",
          book: "Book Ticket",
          tickets: "My Tickets",
          events: "Events & Shows",
          venue: "Resorts & Hotels",
          fnb: "Food & Dining",
        },
      },
      nav: {
        mainAria: "Primary",
        mobileAria: "Mobile menu",
        home: "Home",
        rides: "Rides",
        allRides: "All Rides",
        zoneExtreme: "Extreme Zone",
        zoneFamily: "Family Zone",
        zoneWater: "Water Zone",
        ticketsPromos: "Tickets & Promos",
        bookTicket: "Book Park Tickets",
        seePromos: "All Promos",
        myTicketsQueues: "My E-Tickets & Queues",
        explore: "Explore",
        eventsEntertainment: "Events & Shows",
        resortsVenues: "Resorts & Hotels",
        foodBeverages: "Food & Beverages",
        blog: "Blog",
        menuBtn: "Menu",
        menuOpenSearch: "Open ride search",
        menuCloseSearch: "Close search bar",
        searchPlaceholder: "Search rides...",
        searchAria: "Ride search keyword",
        searchSubmit: "Search rides",
        searchMobilePlaceholder: "Search Jelajahin rides...",
        adminPanel: "Admin Panel",
        adminFilament: "Filament Admin Panel",
        logout: "Sign Out",
        login: "Sign In",
        register: "Sign Up",
        mobilePromo: "Special Promos",
        mobileCatalog: "Ride Catalog",
        mobileBlog: "Blog & Guides",
        dropdown: {
          ridesFeatureTag: "Live Crowd & Height Filter",
          ridesFeatureTitle: "Jelajahin Rides",
          ridesFeatureDesc:
            "Check live green/red status lights, wait levels, and child height limits across every park zone.",
          ridesFeatureCta: "Explore all rides",
          zoneExtremeDesc:
            "High-speed coasters and adrenaline attractions with virtual queue support.",
          zoneFamilyDesc:
            "Relaxed rides built for kids, toddlers, and multi-generation families.",
          zoneWaterDesc:
            "Refreshing whitewater rapids and splash adventures for groups.",
          bookTicketDesc:
            "Pick an open visit date and receive an instant QR E-Ticket.",
          seePromosDesc:
            "School group rates, early-bird discounts, and priority queue bundles.",
          myTicketsDesc:
            "Access your gate QR code and track live virtual ride batch calls.",
          heightFilterTitle: "Height Eligibility",
          heightFilterDesc:
            "Verify minimum rider heights before joining a ride queue.",
          eventsDesc:
            "Themed parades, waterfront sunset concerts, and indoor family shows.",
          resortsDesc:
            "Beachfront cottages, main-gate hotels, and outdoor gathering venues.",
          fnbDesc:
            "Family food courts inside the park and seaside seafood dining.",
        },
      },
      footer: {
        desc: "Official Jelajahin Theme Park portal for quota-based tickets, seasonal promos, live shows, coastal resorts, dining, and virtual ride queues.",
        statusLive: "Park Open Daily · 09:00 - 18:00 WIB",
        copyright: "© 2026 Jelajahin Theme Park. All rights reserved.",
        hours: "Park Operating Hours: 09:00 - 18:00 WIB",
        col1Title: "Tickets & Rides",
        col1Home: "Home",
        col1Book: "Book Tickets & Passes",
        col1Rides: "Ride Catalog & Height Filter",
        col1MyTickets: "E-Ticket QR & Virtual Queue",
        col2Title: "Promos, Events & Dining",
        col2Promo: "Special Promos",
        col2Events: "Events & Shows",
        col2Venue: "Resorts & Hotels (Venues)",
        col2Fnb: "Food & Beverages",
        col2Blog: "Blog & Visit Guides",
        col3Title: "Account & Guest Services",
        col3Login: "Visitor Sign In",
        col3Register: "Create New Account",
        col3Admin: "Filament Admin Panel",
        address:
          "Jl. Boulevard Pesisir No. 7, Jelajahin Integrated Resort, Jakarta",
        care: "Jelajahin Customer Care: (021) 5000-7788",
      },
      badges: {
        lampuHijau: "Green Light · Open",
        lampuMerah: "Red Light · In Cycle",
        maintenance: "Maintenance",
        crowdSepi: "Quiet (<10 min)",
        crowdSedang: "Moderate (10-25 min)",
        crowdPadat: "Busy (>30 min)",
      },
      photoSlot: {
        defaultLabel: "Attraction Photo",
      },
      portalDialog: {
        closeAria: "Close detail modal",
        fallbackLabel: "Area Photo",
        close: "Close",
      },
      rideDialog: {
        closeAria: "Close ride details",
        zonePrefix: "Zone",
        minHeight: "Min. Height",
        allHeights: "All heights",
        batchCap: "Batch Capacity",
        seatsUnit: "seats",
        duration: "Ride Duration",
        minutesUnit: "min",
        activeBatch: "Current Batch",
        batchLabel: "Batch",
        queuingUnit: "in queue",
        queueSuccessTitle: "Virtual Queue Claimed",
        estWait: "Est. wait",
        viewMyQueue: "Open My Tickets & Queues",
        loginRequired:
          "Please sign in first to claim a virtual queue slot for this ride.",
        loginBtn: "Sign In",
        maintenanceBtn: "Ride Under Maintenance",
        processingBtn: "Booking Queue...",
        claimBtn: "Take Virtual Queue",
        closeBtn: "Close",
        takeQueueErr: "Unable to claim virtual queue. Please try again shortly.",
      },
      home: {
        loadErr: "Failed to load park data. Please reload the page.",
        retry: "Reload",
        heroTagFallback: "Jelajahin Theme Park · Integrated Recreation",
        heroZonePrefix: "Jelajahin Park ·",
        heroZoneSuffix: "Zone",
        parkStatusPrefix: "Park",
        quotaRemainingPrefix: "remaining",
        quotaRemainingSuffix: "slots",
        heroSubtitleFallback:
          "All-Access Pass  •  Live Crowd Meter  •  Virtual Queue",
        minPrefix: "Min.",
        durationLabel: "Duration",
        minutesShort: "min",
        lightLabel: "Light",
        startFrom: "From",
        perTicket: "/ticket",
        heroDescFallback:
          "Book quota-controlled tickets ahead of time, check live ride crowd levels, and join virtual queues from your phone.",
        capacityPrefix: "Capacity",
        seatsPerRound: "seats/round",
        runningBatch: "Running batch",
        rideDetailBtn: "Ride Details",
        bookTicketBtn: "Book Ticket",
        noRides: "No attractions available right now.",
        allHeightShort: "All heights",
        prevRide: "Previous ride",
        nextRide: "Next ride",
        opHoursLabel: "Opening Hours",
        todayQuotaLabel: "Today's Quota",
        loadingShort: "Loading...",
        readyRidesLabel: "Ready Rides",
        ofRides: "of",
        ridesWord: "Rides",
        eligibilityLabel: "Eligibility Guide",
        heightFilterBtn: "Height Filter",
        plannerEyebrow: "Jelajahin Visit Planner",
        plannerTitle:
          "Plan a stress-free day with instant QR E-Tickets & Virtual Queues",
        plannerCta: "Start Booking",
        pkgHeading: "Book Tickets & Visit Passes",
        pkgSub:
          "Select an available date on the daily quota calendar and receive an instant QR E-Ticket.",
        pkgAllDates: "Full Quota Calendar →",
        pkgEmpty: "Ticket packages are not available yet.",
        badgePriority: "Priority Virtual Queue Bundle",
        badgeRegular: "Park Admission Pass",
        maxQueuePrefix: "Max.",
        maxQueueSuffix: "active virtual queues",
        pricePerVisitor: "Price per visitor",
        buyTicket: "Buy Ticket",
        promoHeading: "Special Visit Promos",
        promoSub:
          "Group discounts, early-bird savings, and priority virtual queue bundles.",
        seeAllPromo: "See All Promos",
        detailArrow: "Details →",
        usePromoCta: "Use Promo & Book Ticket",
        promoCodePrefix: "Promo Code",
        promoTermsPrefix: "Terms",
        ridesHeading: "Explore Rides & Live Crowd Levels",
        ridesSub:
          "Monitor ride readiness lights and estimated wait times before heading to the next zone.",
        openHeightFilter: "Open Height Filter",
        zoneFilterAria: "Filter ride zones",
        noRidesInZone: "No rides found in this zone yet.",
        checkDetailQueue: "Details & Join Queue",
        eventsHeading: "Events, Parades & Live Shows",
        eventsSub:
          "Themed parades, family indoor shows, and sunset concerts across Jelajahin.",
        seeAllEvents: "See All Events",
        eventDetailBtn: "Event Details",
        locationPrefix: "Location",
        showtimePrefix: "Showtime",
        resortHeading: "Resorts, Hotels & Food & Beverages",
        resortSub:
          "Beachfront stays and family restaurants to recharge between ride batches.",
        seeAllVenues: "See All Venues",
        fnbBtn: "Food & Beverages",
        resortTablistAria: "Preview Resorts & Hotels or Food & Beverages",
        tabVenue: "Resorts & Hotels (Venues)",
        tabFnb: "Food & Beverages",
        venueDetailBtn: "Venue Details",
        openVenuePage: "Open Venue Page",
        tariffPrefix: "Rate",
        facilitiesPrefix: "Facilities",
        fnbDetailBtn: "Menu & Info",
        openFnbPage: "See All Food & Beverages",
        signaturePrefix: "Signature menu",
        priceRangePrefix: "Price range",
        hoursPrefix: "Opening hours",
        blogHeading: "Blog & Visit Guides",
        blogSub:
          "Ride route tips, child height guides, and dining & hotel recommendations across Jelajahin.",
        seeAllArticles: "See All Articles",
        readArticle: "Read Article →",
        readOnBlog: "Open Blog Page",
        guideTitle: "One account from home to the ride gate",
        guideSub:
          "Every admission pass, check-in status, and virtual queue slot stays organized for your whole day at the park.",
        step1Tag: "Pre-Visit",
        step1Title: "Pick date & ticket package",
        step1Desc:
          "Check remaining daily quotas, choose regular or priority bundles, and receive an instant QR E-Ticket.",
        step2Tag: "Main Entrance Gate",
        step2Title: "Scan QR to activate entry",
        step2Desc:
          "Show your QR E-Ticket on My Tickets to gate staff so your pass becomes active inside the park.",
        step3Tag: "Inside the Park",
        step3Title: "Join virtual ride queues",
        step3Desc:
          "Track readiness lights and crowd levels, then book a virtual batch while relaxing at nearby restaurants.",
        photoPromo: "Promo Photo",
        photoEvent: "Event Photo",
        photoVenue: "Resort & Venue Photo",
        photoFnb: "Food & Beverage Photo",
        photoArticle: "Article Photo",
      },
      wahanaPage: {
        title: "Ride Catalog & Height Filter",
        sub: "Filter rides by zone, live queue crowd level, or enter visitor height to verify rider eligibility.",
        searchLabel: "Search Ride Name",
        searchPlaceholder: "e.g. Lintas Langit, Bianglala...",
        heightLabel: "Visitor Height (cm)",
        heightPlaceholder: "e.g. 115",
        presetAria: "Choose height preset",
        presets: [
          { label: "All Heights", value: "" },
          { label: "Child 100 cm", value: "100" },
          { label: "Child 115 cm", value: "115" },
          { label: "Teen 125 cm", value: "125" },
          { label: "Adult 140 cm+", value: "140" },
        ],
        crowdLabel: "Crowd Level",
        zonePrefix: "Zone:",
        refreshBtn: "Refresh Live Status",
        loadErr: "Failed to load ride catalog. Please reload the page.",
        emptyTitle: "No rides match your current filters.",
        emptySub: "Try adjusting your search keywords or picking another zone.",
        resetBtn: "Reset Filters",
        heightBlocked: (h: number, min: number) =>
          `Height ${h} cm does not meet the min. ${min} cm requirement`,
        heightAllowed: (h: number) => `Eligible for ${h} cm height`,
        ctaBtn: "Details & Virtual Queue",
      },
      promoPage: {
        badge: "Official Jelajahin Park Promos",
        title: "Special Promos & Offers",
        sub: "Browse admission discounts, school group rates, and priority queue bundles before picking your visit date.",
        filterAria: "Filter promo categories",
        loadErr: "Failed to load promos. Please reload the page.",
        reloadBtn: "Reload",
        termsLabel: "Terms:",
        codePrefix: "Code:",
        detailBtn: "Promo Details",
        bookBtn: "Book Ticket",
        ctaModal: "Apply & Book Ticket",
      },
      acaraPage: {
        badge: "Park Entertainment Schedule",
        title: "Park Events & Live Shows",
        sub: "Catch themed parades, coastal sunset concerts, and indoor illusion stages between virtual ride turns.",
        filterAria: "Filter event categories",
        loadErr: "Failed to load events schedule. Please reload the page.",
        reloadBtn: "Reload",
        detailBtn: "View Event Details",
        ctaModal: "Book Park Admission Ticket",
        noteHighlight:
          "Enjoyable while waiting for your virtual ride queue call.",
        locPrefix: "Location",
        timePrefix: "Showtime",
      },
      venuePage: {
        badge: "Stays & Gathering Venues",
        title: "Resorts, Hotels & Park Venues",
        sub: "Waterfront accommodations steps from the main gate plus green lawns for family and group gatherings.",
        filterAria: "Filter venue categories",
        loadErr: "Failed to load resorts & venues. Please try reloading.",
        reloadBtn: "Reload",
        detailBtn: "Venue & Facilities Details",
        ctaModal: "Book Theme Park Tickets",
        ratePrefix: "Rate",
        facilityPrefix: "Main Facilities",
      },
      kulinerPage: {
        badge: "Park Food & Beverages",
        title: "Dining & Restaurants",
        sub: "From quick family lunches inside the theme park to seaside seafood spots along Jelajahin.",
        filterAria: "Filter dining categories",
        loadErr: "Failed to load restaurants. Please reload the page.",
        reloadBtn: "Reload",
        signatureLabel: "Signature Dishes:",
        rangePrefix: "Price Range:",
        detailBtn: "See Menu & Location",
        ctaModal: "Check Ride Queue Status",
        descModal: (area: string, dish: string) =>
          `Dining in ${area} featuring favorites: ${dish}.`,
        hoursPrefix: "Opening Hours",
      },
      blogPage: {
        badge: "Travel Articles & Tips",
        title: "Jelajahin Guides & Stories",
        sub: "Learn how to breeze through virtual queues, check kid height limits, and pick the best dining and stays.",
        filterAria: "Filter article categories",
        loadErr: "Failed to load articles & guides. Please reload.",
        reloadBtn: "Reload",
        readBtn: "Read Article",
        ctaModal: "Start Planning Your Visit",
      },
      masukPage: {
        eyebrow: "Jelajahin Visitor Account",
        title: "Sign In to Your Account",
        sub: "Access QR E-Tickets and manage virtual ride queues during your day at Jelajahin Theme Park.",
        emailLabel: "Visitor Email",
        passwordLabel: "Password",
        passwordPlaceholder: "Enter your password",
        hidePass: "Hide password",
        showPass: "Show password",
        submittingBtn: "Signing In...",
        submitBtn: "Sign In Now",
        noAccount: "Don't have an account yet?",
        registerLink: "Create New Account",
        errFallback: "Sign in failed. Please check your email and password.",
      },
      daftarPage: {
        title: "Register Visitor Account",
        sub: "Create an account to purchase Jelajahin Theme Park passes and join virtual ride queues.",
        nameLabel: "Full Name",
        namePlaceholder: "Full name matching your ID",
        emailLabel: "Email Address",
        nikLabel: "National ID / NIK (16 Digits)",
        nikPlaceholder: "16-digit ID number",
        waLabel: "WhatsApp Number",
        passLabel: "Password",
        passPlaceholder: "Minimum 8 characters",
        passHint: "Minimum 8 characters.",
        submittingBtn: "Creating Account...",
        submitBtn: "Register & Continue Booking",
        haveAccount: "Already have an account?",
        loginLink: "Sign in here",
        errFallback: "Registration failed. Please review your details.",
      },
      pesanPage: {
        title: "Book Admission & Visit Packages",
        sub: "Pick an open visit date, choose your ticket bundle, and receive an instant QR E-Ticket.",
        badgeIssued: "Payment Confirmed · E-Ticket Issued",
        bookingCode: "Booking Code",
        visitDate: "Visit Date",
        ticketQty: "Ticket Quantity",
        visitorUnit: "guests",
        entryStatus: "Entry Status",
        gateTokenLabel: "Gate Check-In Token:",
        openMyTickets: "Open My Tickets",
        browseRides: "Browse Rides",
        stepsAria: "Booking steps",
        steps: [
          "1. Date & Package",
          "2. Quantity & Guest",
          "3. Confirm & Pay",
        ],
        selectDateTitle: "Choose Visit Date",
        selectDateSub:
          "Daily park quotas update automatically based on park availability.",
        quotaFull: "Sold Out",
        quotaLeftPrefix: "Left",
        selectPkgTitle: "Choose Ticket Package",
        nextStep2: "Next: Quantity & Guest",
        step2Title: "Ticket Count & Visitor Account",
        guestCountLabel: "Number of Visitors",
        guestLimitNote: "Maximum 10 tickets per transaction",
        decAria: "Decrease ticket quantity",
        incAria: "Increase ticket quantity",
        issuedToTitle: "Tickets will be issued to this account:",
        notLoggedTitle: "You are not signed in to Jelajahin yet.",
        notLoggedSub:
          "Please sign in or register first so your E-Tickets save directly to your account.",
        loginBtn: "Sign In",
        registerBtn: "Create Account",
        backBtn: "Back",
        nextStep3: "Next: Payment",
        payTitle: "Choose Payment Method",
        paySub: "Once confirmed, your QR E-Ticket is ready immediately.",
        payments: [
          { id: "QRIS Instan", label: "Instant QRIS", desc: "Verified automatically via QRIS" },
          { id: "Virtual Account", label: "Virtual Account", desc: "Instant zero-fee bank transfer" },
        ],
        payingBtn: "Issuing Ticket...",
        payBtn: (totalFormatted: string) =>
          `Pay ${totalFormatted} & Issue E-Ticket`,
        summaryTitle: "Order Summary",
        summaryDate: "Visit Date",
        summaryPkg: "Package",
        summaryUnit: "Unit Price",
        summaryQty: "Tickets",
        summaryTotal: "Total Payment",
        summaryNote:
          "Once issued, your E-Ticket appears in My Tickets ready for main-gate QR scan.",
        loadErr: "Failed to load quota calendar and ticket packages.",
        needLoginErr: "Please sign in before completing your reservation.",
        txErr: "Transaction could not be processed. Please try again shortly.",
      },
      tiketPage: {
        title: "My QR E-Tickets & Virtual Queues",
        sub: "Present your QR Code at the park gate for check-in, then track live ride batch calls here.",
        refreshBtn: "Refresh Status",
        needLoginTitle: "Sign in to view your tickets & queues",
        needLoginSub:
          "Purchased E-Tickets and claimed virtual ride queue slots appear here automatically.",
        loginBtn: "Sign In",
        seePackagesBtn: "Browse Ticket Packages",
        ticketsHeading: "Park E-Tickets",
        emptyTicketsBefore: "You do not have any visit tickets yet.",
        emptyTicketsLink: "Book a ticket now",
        visitMeta: "Visit:",
        peopleUnit: "guests",
        gateToken: "Gate Staff Validation Token",
        activeHint:
          "Ticket is active! You can start joining virtual ride queues right away.",
        inactiveHint:
          "Show this QR code to gate attendants at the park entrance to activate.",
        queuesHeading: "Virtual Queues & History",
        findMoreRides: "Find More Rides",
        emptyQueuesBefore: "No virtual queues claimed yet. Open the",
        emptyQueuesLink: "Rides page",
        emptyQueuesAfter: "to claim a batch slot.",
        batchPrefix: "Batch",
        estWaitPrefix: "Est. wait",
        minUnit: "min",
        calledBadge: "Called! Head to Ride Gate",
        cancelling: "Cancelling...",
        cancelBtn: "Cancel Queue",
        sessionExpiredErr: "Your session expired. Please sign in again.",
        loadErr: "Failed to load tickets and queue records.",
        cancelErr: "Unable to cancel this queue slot.",
      },
    };
  }

  return {
    skipToMain: "Lewati ke konten utama",
    ui: {
      breadcrumbAria: "Navigasi halaman",
      copyCode: "Salin",
      copied: "Tersalin",
      copiedLive: (code: string) => `Kode promo ${code} disalin ke papan klip`,
      showingResults: (shown: number, total: number) =>
        `Menampilkan ${shown} dari ${total} item`,
      slideLive: (current: number, total: number, title: string) =>
        `Slide ${current} dari ${total}: ${title}`,
      errorSummaryTitle: "Periksa kembali isian berikut",
      requiredHint: "Kolom wajib diisi ditandai dengan *",
      confirmCancelPrompt: "Yakin batalkan antrean ini?",
      confirmCancelYes: "Ya, Batalkan",
      confirmCancelNo: "Batal",
      validation: {
        nameRequired: "Masukkan nama lengkap Anda.",
        emailRequired: "Masukkan alamat email Anda.",
        emailInvalid: "Format email belum valid (contoh: nama@email.com).",
        nikRequired: "Masukkan 16 digit NIK sesuai identitas.",
        nikInvalid: "NIK harus terdiri dari tepat 16 digit angka.",
        waRequired: "Masukkan nomor WhatsApp aktif Anda.",
        waInvalid: "Masukkan nomor WhatsApp yang valid (9–15 digit).",
        passwordRequired: "Masukkan kata sandi Anda.",
        passwordMin: "Kata sandi minimal terdiri dari 8 karakter.",
        passProgress: (len: number) =>
          len >= 8 ? "Minimal 8 karakter terpenuhi" : `${len}/8 karakter`,
      },
    },
    controls: {
      languageLabel: "Pilih bahasa situs",
      switchToDark: "Ganti ke tema gelap",
      switchToLight: "Ganti ke tema terang",
    },
    aiAgent: {
      openLabel: "Tanya Lumi",
      closeLabel: "Tutup Lumi",
      resetLabel: "Mulai obrolan baru",
      tooltip: "Jelajah bareng Lumi",
      title: "Lumi",
      subtitle: "Asisten AI Jelajahin",
      statusBadge: "Aktif · AI",
      welcome:
        "Halo! Saya Lumi, asisten AI Jelajahin. Tanya saya soal rekomendasi wahana sesuai tinggi badan, cek kepadatan live, promo tiket, acara, kuliner, atau antrean virtual!",
      promptLabel: "Topik cepat",
      prompts: [
        "Wahana ramah anak",
        "Promo tiket hari ini",
        "Cara pakai antrean virtual",
      ],
      typingText: "Lumi sedang mengetik...",
      networkErr:
        "Lumi belum bisa dijangkau saat ini. Cek koneksi internet atau coba kirim ulang sebentar lagi.",
      inputPlaceholder: "Tanya Lumi...",
      sendLabel: "Kirim pesan",
      quickLinks: {
        rides: "Lihat Wahana",
        promos: "Cek Promo",
        book: "Pesan Tiket",
        tickets: "Tiket Saya",
        events: "Acara & Hiburan",
        venue: "Resort & Hotel",
        fnb: "Kuliner",
      },
    },
    nav: {
      mainAria: "Utama",
      mobileAria: "Menu Mobile",
      home: "Beranda",
      rides: "Wahana",
      allRides: "Semua Wahana",
      zoneExtreme: "Zona Ekstrem",
      zoneFamily: "Zona Keluarga",
      zoneWater: "Zona Air",
      ticketsPromos: "Tiket & Promo",
      bookTicket: "Pesan Tiket Masuk",
      seePromos: "Lihat Semua Promo",
      myTicketsQueues: "E-Ticket & Antrean Saya",
      explore: "Jelajah",
      eventsEntertainment: "Acara & Hiburan",
      resortsVenues: "Resort & Hotel (Venue)",
      foodBeverages: "Food & Beverages",
      blog: "Blog",
      menuBtn: "Menu",
      menuOpenSearch: "Buka pencarian wahana",
      menuCloseSearch: "Tutup kolom pencarian",
      searchPlaceholder: "Cari wahana...",
      searchAria: "Kata kunci nama wahana",
      searchSubmit: "Mulai pencarian wahana",
      searchMobilePlaceholder: "Cari wahana Jelajahin...",
      adminPanel: "Panel Admin",
      adminFilament: "Panel Admin Filament",
      logout: "Keluar",
      login: "Masuk",
      register: "Daftar",
      mobilePromo: "Promo Spesial",
      mobileCatalog: "Katalog Wahana",
      mobileBlog: "Blog & Panduan",
      dropdown: {
        ridesFeatureTag: "Live Crowd & Filter Tinggi",
        ridesFeatureTitle: "Wahana Jelajahin",
        ridesFeatureDesc:
          "Pantau lampu kesiapan, tingkat keramaian, dan syarat tinggi badan di seluruh zona taman.",
        ridesFeatureCta: "Lihat semua wahana",
        zoneExtremeDesc:
          "Roller coaster cepat dan wahana pemacu adrenalin dengan antrean virtual.",
        zoneFamilyDesc:
          "Wahana santai yang ramah anak, balita, dan seluruh anggota keluarga.",
        zoneWaterDesc:
          "Petualangan arung jeram dan wahana air menyegarkan bersama rombongan.",
        bookTicketDesc:
          "Pilih tanggal kuota harian yang tersedia dan dapatkan E-Ticket QR instan.",
        seePromosDesc:
          "Potongan rombongan pelajar, early bird, dan paket bundling prioritas.",
        myTicketsDesc:
          "Buka QR validasi gerbang dan pantau panggilan kloter antrean virtual.",
        heightFilterTitle: "Filter Tinggi Badan",
        heightFilterDesc:
          "Cek batas tinggi minimal anak sebelum berjalan ke pintu wahana.",
        eventsDesc:
          "Parade tematik, pentas musik senja pesisir, dan panggung ilusi keluarga.",
        resortsDesc:
          "Cottage tepi pantai, hotel dekat gerbang utama, dan venue gathering.",
        fnbDesc:
          "Restoran keluarga di dalam taman hingga hidangan laut tepi pantai.",
      },
    },
    footer: {
      desc: "Layanan resmi tiket berkuota, promo kunjungan, acara hiburan, akomodasi resort, kuliner pesisir, dan antrean virtual Jelajahin Theme Park.",
      statusLive: "Kawasan Buka Setiap Hari · 09:00 - 18:00 WIB",
      copyright: "© 2026 Jelajahin Theme Park. Seluruh hak cipta dilindungi.",
      hours: "Jam Operasional Kawasan: 09:00 - 18:00 WIB",
      col1Title: "Tiket & Wahana",
      col1Home: "Beranda Utama",
      col1Book: "Pesan Tiket & Paket",
      col1Rides: "Katalog Wahana & Tinggi Badan",
      col1MyTickets: "E-Ticket QR & Antrean Virtual",
      col2Title: "Promo, Acara & Kuliner",
      col2Promo: "Promo Spesial",
      col2Events: "Acara & Pertunjukan",
      col2Venue: "Resort & Hotel (Venue)",
      col2Fnb: "Food & Beverages",
      col2Blog: "Blog & Panduan Wisata",
      col3Title: "Akun & Layanan Pengunjung",
      col3Login: "Masuk Akun Pengunjung",
      col3Register: "Daftar Akun Baru",
      col3Admin: "Panel Admin Filament",
      address: "Jl. Boulevard Pesisir No. 7, Kawasan Wisata Jelajahin, Jakarta",
      care: "Jelajahin Customer Care: (021) 5000-7788",
    },
    badges: {
      lampuHijau: "Lampu Hijau · Siap",
      lampuMerah: "Lampu Merah · Bermain",
      maintenance: "Maintenance",
      crowdSepi: "Sepi (<10 mnt)",
      crowdSedang: "Sedang (10-25 mnt)",
      crowdPadat: "Padat (>30 mnt)",
    },
    photoSlot: {
      defaultLabel: "Foto Wahana",
    },
    portalDialog: {
      closeAria: "Tutup jendela detail",
      fallbackLabel: "Foto Area",
      close: "Tutup",
    },
    rideDialog: {
      closeAria: "Tutup detail wahana",
      zonePrefix: "Zona",
      minHeight: "Tinggi Minimal",
      allHeights: "Semua tinggi",
      batchCap: "Kapasitas Kloter",
      seatsUnit: "kursi",
      duration: "Durasi Main",
      minutesUnit: "menit",
      activeBatch: "Kloter Berjalan",
      batchLabel: "Kloter",
      queuingUnit: "mengantre",
      queueSuccessTitle: "Antrean Virtual Berhasil Diambil",
      estWait: "Estimasi",
      viewMyQueue: "Lihat di Tiket & Antrean Saya",
      loginRequired:
        "Masuk akun terlebih dahulu untuk mengambil slot antrean virtual wahana ini.",
      loginBtn: "Masuk Akun",
      maintenanceBtn: "Wahana Sedang Maintenance",
      processingBtn: "Memproses Antrean...",
      claimBtn: "Ambil Antrean Virtual",
      closeBtn: "Tutup",
      takeQueueErr: "Gagal mengambil antrean virtual. Coba lagi sebentar.",
    },
    home: {
      loadErr: "Gagal memuat data kawasan. Silakan muat ulang halaman.",
      retry: "Coba Muat Ulang",
      heroTagFallback: "Jelajahin Theme Park · Wisata Terpadu",
      heroZonePrefix: "Jelajahin Park · Zona",
      heroZoneSuffix: "",
      parkStatusPrefix: "Kawasan",
      quotaRemainingPrefix: "Sisa",
      quotaRemainingSuffix: "Kuota",
      heroSubtitleFallback:
        "Tiket Terusan  •  Crowd Meter Live  •  Virtual Queue",
      minPrefix: "Min.",
      durationLabel: "Durasi",
      minutesShort: "menit",
      lightLabel: "Lampu",
      startFrom: "Mulai",
      perTicket: "/tiket",
      heroDescFallback:
        "Pesan tiket berkuota sebelum berangkat, cek kepadatan wahana, lalu ambil antrean virtual lewat ponsel.",
      capacityPrefix: "Kapasitas",
      seatsPerRound: "kursi per putaran",
      runningBatch: "Kloter berjalan",
      rideDetailBtn: "Detail Wahana",
      bookTicketBtn: "Pesan Tiket",
      noRides: "Daftar wahana belum tersedia saat ini.",
      allHeightShort: "Semua tinggi",
      prevRide: "Wahana sebelumnya",
      nextRide: "Wahana berikutnya",
      opHoursLabel: "Jam Operasional",
      todayQuotaLabel: "Kuota Hari Ini",
      loadingShort: "Memuat...",
      readyRidesLabel: "Wahana Siap Naik",
      ofRides: "dari",
      ridesWord: "Wahana",
      eligibilityLabel: "Panduan Kelayakan",
      heightFilterBtn: "Filter Tinggi Badan",
      plannerEyebrow: "Perencana Kunjungan Jelajahin",
      plannerTitle:
        "Rencanakan kunjungan bebas antre panjang dengan E-Ticket & Antrean Virtual",
      plannerCta: "Mulai Pesan Tiket",
      pkgHeading: "Beli Tiket & Paket Kunjungan",
      pkgSub:
        "Pilih tanggal kunjungan sesuai kuota harian yang masih tersedia untuk langsung menerbitkan E-Ticket QR.",
      pkgAllDates: "Lihat Kalender Kuota Lengkap →",
      pkgEmpty: "Daftar paket tiket belum tersedia.",
      badgePriority: "Bundling Antrean Prioritas",
      badgeRegular: "Tiket Masuk Kawasan",
      maxQueuePrefix: "Maks.",
      maxQueueSuffix: "antrean virtual aktif",
      pricePerVisitor: "Harga per pengunjung",
      buyTicket: "Beli Tiket",
      promoHeading: "Promo Spesial Kunjungan",
      promoSub:
        "Potongan tiket rombongan, early bird, hingga paket bundling antrean prioritas.",
      seeAllPromo: "Lihat Semua Promo",
      detailArrow: "Detail →",
      usePromoCta: "Gunakan & Pesan Tiket",
      promoCodePrefix: "Kode Promo",
      promoTermsPrefix: "Ketentuan",
      ridesHeading: "Jelajah Wahana & Kepadatan Live",
      ridesSub:
        "Pantau kesiapan lampu wahana dan estimasi tunggu antrean sebelum berjalan ke zona berikutnya.",
      openHeightFilter: "Buka Filter Tinggi Badan",
      zoneFilterAria: "Filter zona wahana",
      noRidesInZone: "Belum ada wahana pada zona ini.",
      checkDetailQueue: "Cek Detail & Antre",
      eventsHeading: "Acara, Parade & Pertunjukan",
      eventsSub:
        "Jadwal parade tematik, pertunjukan panggung keluarga, dan musik senja di kawasan Jelajahin.",
      seeAllEvents: "Lihat Semua Acara",
      eventDetailBtn: "Detail Acara",
      locationPrefix: "Lokasi",
      showtimePrefix: "Jam Tampil",
      resortHeading: "Resort, Hotel & Food & Beverages",
      resortSub:
        "Pilihan penginapan tepi pantai serta restoran untuk beristirahat di sela jadwal antrean wahana.",
      seeAllVenues: "Lihat Semua Venue",
      fnbBtn: "Food & Beverages",
      resortTablistAria: "Pratinjau Resort & Hotel atau Food & Beverages",
      tabVenue: "Resort & Hotel (Venue)",
      tabFnb: "Food & Beverages",
      venueDetailBtn: "Detail Venue",
      openVenuePage: "Buka Halaman Venue",
      tariffPrefix: "Tarif",
      facilitiesPrefix: "Fasilitas",
      fnbDetailBtn: "Lihat Menu & Info",
      openFnbPage: "Lihat Semua Food & Beverages",
      signaturePrefix: "Menu andalan",
      priceRangePrefix: "Kisaran Harga",
      hoursPrefix: "Jam Buka",
      blogHeading: "Blog & Panduan Kunjungan",
      blogSub:
        "Tips keliling wahana, panduan tinggi badan anak, hingga info kuliner dan menginap di kawasan Jelajahin.",
      seeAllArticles: "Lihat Semua Artikel",
      readArticle: "Baca Artikel →",
      readOnBlog: "Baca di Halaman Blog",
      guideTitle: "Satu akun dari rumah sampai pintu wahana",
      guideSub:
        "Semua tiket masuk, status check-in, dan slot antrean virtual tercatat rapi untuk memudahkan kunjunganmu seharian di taman wisata.",
      step1Tag: "Pra-Kunjungan",
      step1Title: "Pilih tanggal & paket tiket",
      step1Desc:
        "Cek sisa kuota tanggal pilihanmu, pilih paket reguler atau bundling prioritas, lalu terima E-Ticket QR instan.",
      step2Tag: "Pintu Gerbang Utama",
      step2Title: "Scan QR untuk aktivasi masuk",
      step2Desc:
        "Tunjukkan E-Ticket QR di halaman Tiket Saya kepada petugas gerbang agar tiketmu aktif di dalam kawasan.",
      step3Tag: "Di Dalam Taman",
      step3Title: "Ambil antrean virtual wahana",
      step3Desc:
        "Pantau lampu kesiapan dan kepadatan wahana, lalu pesan nomor kloter virtual sambil beristirahat di area kuliner.",
      photoPromo: "Foto Promo",
      photoEvent: "Foto Acara",
      photoVenue: "Foto Resort & Venue",
      photoFnb: "Foto Kuliner & F&B",
      photoArticle: "Foto Artikel",
    },
    wahanaPage: {
      title: "Katalog Wahana & Filter Tinggi Badan",
      sub: "Saring wahana berdasarkan zona, kepadatan antrean saat ini, atau masukkan tinggi badan pengunjung untuk memastikan wahana aman dinaiki.",
      searchLabel: "Cari Nama Wahana",
      searchPlaceholder: "Contoh: Lintas Langit, Bianglala...",
      heightLabel: "Tinggi Badan Pengunjung (cm)",
      heightPlaceholder: "Misal: 115",
      presetAria: "Pilih patokan tinggi badan",
      presets: [
        { label: "Semua Tinggi", value: "" },
        { label: "Anak 100 cm", value: "100" },
        { label: "Anak 115 cm", value: "115" },
        { label: "Remaja 125 cm", value: "125" },
        { label: "Dewasa 140 cm+", value: "140" },
      ],
      crowdLabel: "Tingkat Keramaian",
      zonePrefix: "Zona:",
      refreshBtn: "Segarkan Status Live",
      loadErr: "Gagal memuat daftar wahana. Silakan muat ulang halaman.",
      emptyTitle: "Tidak ada wahana yang sesuai dengan filter.",
      emptySub: "Coba ubah kata kunci pencarian atau pilih zona lain.",
      resetBtn: "Reset Filter",
      heightBlocked: (h: number, min: number) =>
        `Tinggi ${h} cm belum memenuhi syarat min. ${min} cm`,
      heightAllowed: (h: number) => `Sesuai untuk tinggi ${h} cm`,
      ctaBtn: "Detail & Antrean Virtual",
    },
    promoPage: {
      badge: "Promo Resmi Jelajahin Park",
      title: "Promo & Penawaran Spesial",
      sub: "Pilih promo potongan tiket masuk, paket rombongan, hingga bundling antrean prioritas sebelum menentukan tanggal kunjungan Anda.",
      filterAria: "Filter kategori promo",
      loadErr: "Gagal memuat daftar promo. Silakan muat ulang halaman.",
      reloadBtn: "Muat Ulang",
      termsLabel: "Ketentuan:",
      codePrefix: "Kode:",
      detailBtn: "Detail Promo",
      bookBtn: "Pesan Tiket",
      ctaModal: "Gunakan & Pesan Tiket",
    },
    acaraPage: {
      badge: "Agenda Hiburan Kawasan",
      title: "Acara & Pertunjukan Kawasan",
      sub: "Saksikan parade keliling dunia, musik tepi pantai, hingga panggung ilusi sembari menunggu giliran kloter antrean virtual Anda.",
      filterAria: "Filter kategori acara",
      loadErr: "Gagal memuat jadwal acara. Silakan muat ulang halaman.",
      reloadBtn: "Muat Ulang",
      detailBtn: "Lihat Detail Acara",
      ctaModal: "Pesan Tiket Masuk Kawasan",
      noteHighlight:
        "Dapat dinikmati sembari menunggu giliran antrean virtual wahana.",
      locPrefix: "Lokasi",
      timePrefix: "Jam Tampil",
    },
    venuePage: {
      badge: "Akomodasi & Lokasi Gathering",
      title: "Resort, Hotel & Venue Kawasan",
      sub: "Pilihan penginapan tepi laut dekat gerbang taman wisata serta ruang terbuka hijau untuk acara keluarga dan rombongan.",
      filterAria: "Filter kategori venue",
      loadErr: "Gagal memuat daftar resort & venue. Silakan muat ulang.",
      reloadBtn: "Muat Ulang",
      detailBtn: "Detail Venue & Fasilitas",
      ctaModal: "Pesan Tiket Taman Rekreasi",
      ratePrefix: "Tarif",
      facilityPrefix: "Fasilitas Utama",
    },
    kulinerPage: {
      badge: "Food & Beverages Kawasan",
      title: "Kuliner & Restoran Kawasan",
      sub: "Pilihan tempat makan cepat di dalam taman rekreasi hingga restoran keluarga tepi laut di sepanjang kawasan Jelajahin.",
      filterAria: "Filter kategori kuliner",
      loadErr: "Gagal memuat daftar kuliner. Silakan muat ulang halaman.",
      reloadBtn: "Muat Ulang",
      signatureLabel: "Menu Andalan:",
      rangePrefix: "Kisaran:",
      detailBtn: "Lihat Menu & Lokasi",
      ctaModal: "Cek Status Antrean Wahana",
      descModal: (area: string, dish: string) =>
        `Pilihan bersantap di area ${area} dengan menu favorit: ${dish}.`,
      hoursPrefix: "Jam Layanan",
    },
    blogPage: {
      badge: "Artikel & Tips Wisata",
      title: "Panduan & Cerita Wisata Jelajahin",
      sub: "Tips mengatur jadwal antrean virtual, informasi batas tinggi wahana anak, hingga rekomendasi penginapan dan kuliner keluarga.",
      filterAria: "Filter kategori artikel",
      loadErr: "Gagal memuat artikel & panduan. Silakan muat ulang.",
      reloadBtn: "Muat Ulang",
      readBtn: "Baca Artikel",
      ctaModal: "Mulai Rencanakan Kunjungan",
    },
    masukPage: {
      eyebrow: "Akun Pengunjung Jelajahin",
      title: "Masuk ke Akun Anda",
      sub: "Akses E-Ticket berkode QR dan kelola antrean virtual wahana selama berkunjung di Jelajahin Theme Park.",
      emailLabel: "Email Pengunjung",
      passwordLabel: "Kata Sandi",
      passwordPlaceholder: "Masukkan kata sandi",
      hidePass: "Sembunyikan kata sandi",
      showPass: "Tampilkan kata sandi",
      submittingBtn: "Memproses Masuk...",
      submitBtn: "Masuk Sekarang",
      noAccount: "Belum punya akun?",
      registerLink: "Daftar Akun Baru",
      errFallback: "Gagal masuk ke akun. Periksa kembali email dan sandi.",
    },
    daftarPage: {
      title: "Daftar Akun Wisatawan",
      sub: "Buat akun untuk memesan tiket Jelajahin Theme Park dan menggunakan antrean virtual wahana.",
      nameLabel: "Nama Lengkap",
      namePlaceholder: "Nama lengkap sesuai identitas",
      emailLabel: "Alamat Email",
      nikLabel: "NIK (16 Digit)",
      nikPlaceholder: "16 digit angka NIK",
      waLabel: "Nomor WhatsApp",
      passLabel: "Kata Sandi",
      passPlaceholder: "Minimal 8 karakter",
      passHint: "Minimal 8 karakter.",
      submittingBtn: "Mendaftarkan Akun...",
      submitBtn: "Daftar & Lanjut Pesan",
      haveAccount: "Sudah memiliki akun?",
      loginLink: "Masuk di sini",
      errFallback: "Pendaftaran gagal. Silakan periksa data kembali.",
    },
    pesanPage: {
      title: "Pesan Tiket Masuk & Paket Wisata",
      sub: "Pilih tanggal kunjungan dengan kuota tersedia, tentukan paket, dan terima E-Ticket QR secara instan.",
      badgeIssued: "Pembayaran Berhasil · E-Ticket Terbit",
      bookingCode: "Kode Booking",
      visitDate: "Tanggal Kunjungan",
      ticketQty: "Jumlah Tiket",
      visitorUnit: "pengunjung",
      entryStatus: "Status Masuk",
      gateTokenLabel: "Token Check-in Gerbang:",
      openMyTickets: "Buka Halaman Tiket Saya",
      browseRides: "Lihat Daftar Wahana",
      stepsAria: "Tahapan pemesanan",
      steps: [
        "1. Tanggal & Paket",
        "2. Jumlah & Pengunjung",
        "3. Konfirmasi & Bayar",
      ],
      selectDateTitle: "Pilih Tanggal Kunjungan",
      selectDateSub:
        "Kuota harian diperbarui otomatis sesuai jadwal kunjungan kawasan.",
      quotaFull: "Kuota Penuh",
      quotaLeftPrefix: "Sisa",
      selectPkgTitle: "Pilih Paket Tiket",
      nextStep2: "Lanjut ke Jumlah & Pengunjung",
      step2Title: "Jumlah Tiket & Data Pemesan",
      guestCountLabel: "Jumlah Pengunjung",
      guestLimitNote: "Maksimal 10 tiket per transaksi",
      decAria: "Kurangi jumlah tiket",
      incAria: "Tambah jumlah tiket",
      issuedToTitle: "Tiket akan diterbitkan ke akun berikut:",
      notLoggedTitle: "Kamu belum masuk akun Jelajahin.",
      notLoggedSub:
        "Masuk atau daftar terlebih dahulu supaya E-Ticket otomatis tersimpan ke akunmu.",
      loginBtn: "Masuk Akun",
      registerBtn: "Daftar Baru",
      backBtn: "Kembali",
      nextStep3: "Lanjut ke Pembayaran",
      payTitle: "Pilih Metode Pembayaran",
      paySub: "Setelah dikonfirmasi, E-Ticket QR langsung siap digunakan.",
      payments: [
        { id: "QRIS Instan", label: "QRIS Instan", desc: "Terverifikasi otomatis via QRIS" },
        { id: "Virtual Account", label: "Virtual Account", desc: "Transfer bank instan tanpa biaya" },
      ],
      payingBtn: "Memproses Tiket...",
      payBtn: (totalFormatted: string) =>
        `Bayar ${totalFormatted} & Terbitkan E-Ticket`,
      summaryTitle: "Ringkasan Pesanan",
      summaryDate: "Tanggal Kunjungan",
      summaryPkg: "Paket",
      summaryUnit: "Harga Satuan",
      summaryQty: "Jumlah Tiket",
      summaryTotal: "Total Bayar",
      summaryNote:
        "Setelah terbit, E-Ticket dapat langsung dibuka di halaman Tiket Saya untuk scan masuk gerbang.",
      loadErr: "Gagal memuat jadwal kuota dan paket tiket.",
      needLoginErr:
        "Silakan masuk akun terlebih dahulu sebelum menyelesaikan pemesanan.",
      txErr: "Transaksi gagal diproses. Coba ulangi beberapa saat lagi.",
    },
    tiketPage: {
      title: "E-Ticket QR & Antrean Virtual Saya",
      sub: "Tunjukkan QR Code di pintu masuk untuk validasi petugas, lalu pantau panggilan kloter wahana di sini.",
      refreshBtn: "Segarkan Status",
      needLoginTitle: "Masuk untuk melihat tiket dan antreanmu",
      needLoginSub:
        "E-Ticket yang dibeli maupun antrean virtual wahana akan tampil otomatis di halaman ini.",
      loginBtn: "Masuk Akun",
      seePackagesBtn: "Lihat Paket Tiket",
      ticketsHeading: "Daftar E-Ticket Kawasan",
      emptyTicketsBefore: "Kamu belum memiliki tiket kunjungan.",
      emptyTicketsLink: "Pesan tiket sekarang",
      visitMeta: "Kunjungan:",
      peopleUnit: "orang",
      gateToken: "Token Validasi Petugas Gerbang",
      activeHint:
        "Tiket sudah aktif! Kamu bisa langsung mengambil antrean virtual wahana.",
      inactiveHint:
        "Tunjukkan QR ini ke petugas di pintu gerbang kawasan untuk aktivasi.",
      queuesHeading: "Antrean Virtual & Riwayat",
      findMoreRides: "Cari Wahana Lain",
      emptyQueuesBefore: "Belum ada antrean virtual yang diambil. Buka halaman",
      emptyQueuesLink: "Wahana",
      emptyQueuesAfter: "untuk mengambil slot kloter.",
      batchPrefix: "Kloter",
      estWaitPrefix: "Estimasi tunggu",
      minUnit: "menit",
      calledBadge: "Dipanggil! Menuju Pintu",
      cancelling: "Membatalkan...",
      cancelBtn: "Batalkan Antrean",
      sessionExpiredErr: "Sesi masuk berakhir. Silakan login kembali.",
      loadErr: "Gagal memuat data tiket dan antrean.",
      cancelErr: "Gagal membatalkan antrean.",
    },
  };
}
