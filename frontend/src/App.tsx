import { FormEvent, KeyboardEvent, PointerEvent as ReactPointerEvent, ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import {
  fetchCurrentUser,
  fetchDestinationById,
  fetchDestinations,
  fetchFavorites,
  logoutUser,
  postReview,
  toggleFavoriteApi,
} from "./api/client";
import { AuthModal, AuthUser } from "./components/AuthModal";

type Page = "home" | "destinations" | "details" | "favorites";
type Category = "Beaches" | "Waterfalls" | "Nature & Parks" | "Cultural Attractions";
type ListingPreset = { query?: string; category?: Category };
type Navigate = (page: Page, preset?: ListingPreset) => void;

type DetailPlan = {
  overview: Array<{
    icon: "calendar" | "clock" | "leaf" | "location" | "wallet";
    label: string;
    value: string;
  }>;
  itineraryEyebrow: string;
  itineraryTitle: string;
  itineraryIntro: string;
  itinerary: Array<{ time: string; title: string; copy?: string }>;
  expenses: Array<{ item: string; amount: string }>;
  total: string;
  note: string;
};

type Destination = {
  id: string;
  name: string;
  province: string;
  category: Category;
  description: string;
  image: string;
  alt: string;
  hiddenGem?: boolean;
  budget?: string;
  duration?: string;
  gallery?: Array<{ src: string; alt: string }>;
  plan?: DetailPlan;
};

type Review = {
  id: string;
  destinationId: string;
  name: string;
  rating: number;
  comment: string;
};

const photos = {
  aerial:
    "https://images.unsplash.com/photo-1695051702427-1c24ce3682e7?auto=format&fit=crop&w=1600&q=85",
  lagoon:
    "https://images.unsplash.com/photo-1518509562904-e7ef99cdcc86?auto=format&fit=crop&w=1600&q=85",
  falls:
    "https://images.unsplash.com/photo-1690462758002-d976200d4ada?auto=format&fit=crop&w=1600&q=85",
  rocks:
    "https://images.unsplash.com/photo-1654846417877-9aa89d4b8365?auto=format&fit=crop&w=1600&q=85",
  boats:
    "https://images.unsplash.com/photo-1548784590-caed77cd2a38?auto=format&fit=crop&w=1600&q=85",
  coast:
    "https://images.unsplash.com/photo-1753482769870-f15312a34863?auto=format&fit=crop&w=1600&q=85",
  islandLagoon:
    "https://images.unsplash.com/photo-1763582519549-d833a8e0eabb?auto=format&fit=crop&w=1600&q=85",
  turquoiseCliffs:
    "https://images.unsplash.com/photo-1768639401082-f45f9241c768?auto=format&fit=crop&w=1600&q=85",
  islandAerial:
    "https://images.unsplash.com/photo-1758782551976-bde9ad21b967?auto=format&fit=crop&w=1600&q=85",
  hiddenBeach:
    "https://images.unsplash.com/photo-1753482774971-9d99f726bbe0?auto=format&fit=crop&w=1600&q=85",
  whiteBeach:
    "https://images.unsplash.com/photo-1586768798120-95597acaa6e3?auto=format&fit=crop&w=1600&q=85",
  coastalBoat:
    "https://images.unsplash.com/photo-1603251483977-e626c7208b62?auto=format&fit=crop&w=1600&q=85",
  jungleFalls:
    "https://images.unsplash.com/photo-1658297033319-9a788790b147?auto=format&fit=crop&w=1600&q=85",
  quietBeach:
    "https://images.unsplash.com/photo-1709179530676-6679d2c07d9e?auto=format&fit=crop&w=1600&q=85",
};

const fallbackDestinations: Destination[] = [
  {
    id: "tinuy-an-falls",
    name: "Tinuy-an Falls",
    province: "Bislig, Surigao del Sur",
    category: "Waterfalls",
    description: "A majestic multi-tiered curtain of water framed by a thriving rainforest.",
    image: "/images/tinuy-an-falls.jpg",
    alt: "The broad white curtain of Tinuy-an Falls surrounded by tropical forest",
    budget: "₱1,400 – ₱2,000",
    duration: "1 Day",
  },
  {
    id: "britania-islands",
    name: "Britania Islands",
    province: "San Agustin, Surigao del Sur",
    category: "Beaches",
    description: "A serene island escape of powder-white shores and clear turquoise water.",
    image: "/images/britania-islands.jpg",
    alt: "Aerial view of boats gathered around a white-sand island in the Britania Islands",
    budget: "₱1,800 – ₱2,600",
    duration: "1–2 Days",
  },
  {
    id: "enchanted-river",
    name: "Hinatuan Enchanted River",
    province: "Hinatuan, Surigao del Sur",
    category: "Nature & Parks",
    description: "A jewel-toned spring river hidden among lush tropical vegetation.",
    image: "/images/hinatuan-enchanted-river.jpg",
    alt: "Vivid blue water flowing through lush forest at Hinatuan Enchanted River",
    budget: "₱1,300 – ₱1,900",
    duration: "1 Day",
  },
  {
    id: "sohoton-cove",
    name: "Sohoton Cove",
    province: "Bucas Grande, Surigao del Norte",
    category: "Nature & Parks",
    description: "Paddle through quiet lagoons, limestone caves, and emerald coves.",
    image: "/images/sohoton-cove.jpg",
    alt: "Aerial view of turquoise lagoons and forested islets at Sohoton Cove",
    budget: "₱1,800 – ₱2,800",
    duration: "1 Day",
  },
  {
    id: "magpupungko",
    name: "Magpupungko Rock Pools",
    province: "Pilar, Siargao Island",
    category: "Beaches",
    description: "Natural tidal pools carved into an otherworldly rocky coastline.",
    image: "/images/magpupungko-rock-pools.jpg",
    alt: "Visitors swimming in the turquoise tidal pools at Magpupungko",
    budget: "₱800 – ₱1,300",
    duration: "Half Day",
  },
  {
    id: "balangay-shrine",
    name: "Balangay Shrine",
    province: "Butuan City, Agusan del Norte",
    category: "Cultural Attractions",
    description: "Discover the seafaring heritage of the Philippines' ancient boat builders.",
    image: "/images/balangay-shrine.jpg",
    alt: "Historic dark-brick church with arched windows and a clock tower",
    budget: "₱300 – ₱500",
    duration: "Half Day",
  },
  {
    id: "bonsai-forest",
    name: "Bonsai Forest",
    province: "Mt. Redondo, Loreto, Dinagat Islands",
    category: "Nature & Parks",
    description: "Explore century-old miniature trees shaped by Mt. Redondo’s nickel-rich ultramafic soil.",
    image: "/images/bonsai-forest.jpg",
    alt: "Aerial view across the forested mountain ridges of Bonsai Forest",
    hiddenGem: true,
    budget: "₱1,400 – ₱2,000",
    duration: "1 Day",
  },
  {
    id: "pangabangan-island",
    name: "Pangabangan Blue Lagoon",
    province: "Libjo, Dinagat Islands",
    category: "Beaches",
    description: "Find a calm turquoise lagoon hidden behind towering limestone cliffs beside white-sand beaches.",
    image: "/images/pangabangan-blue-lagoon.jpg",
    alt: "Aerial view of Pangabangan Blue Lagoon enclosed by forested limestone islands",
    hiddenGem: true,
    budget: "₱1,600 – ₱2,400",
    duration: "1 Day",
  },
  {
    id: "bababu-lake",
    name: "Bababu Lake",
    province: "Basilisa, Dinagat Islands",
    category: "Nature & Parks",
    description: "Discover a rare two-layer lake linked to the sea through underwater cave passages.",
    image: "/images/bababu-lake.jpg",
    alt: "Aerial view of Bababu Lake surrounded by dense green forest",
    hiddenGem: true,
    budget: "₱1,500 – ₱2,200",
    duration: "1 Day",
  },
  {
    id: "cagwait-white-beach",
    name: "Cagwait White Beach",
    province: "Cagwait, Surigao del Sur",
    category: "Beaches",
    description: "Unwind on a quiet horseshoe-shaped bay with fine white sand and clear, calm water.",
    image: "/images/cagwait-white-beach.jpg",
    alt: "White-sand shoreline and palm trees along the calm water at Cagwait White Beach",
    hiddenGem: true,
    budget: "₱1,200 – ₱2,200",
    duration: "1–2 Days",
  },
  {
    id: "lanuza-marine-park",
    name: "Lanuza Marine Park & Sanctuary",
    province: "Lanuza, Surigao del Sur",
    category: "Nature & Parks",
    description: "Surf uncrowded breaks, paddle serene mangroves, and snorkel above vibrant coral reefs.",
    image: "/images/lanuza-marine-park-sanctuary.jpg",
    alt: "Blue-railed walkway leading to a viewing shelter among mangroves at Lanuza Marine Park",
    hiddenGem: true,
    budget: "₱1,000 – ₱1,600",
    duration: "1 Day",
  },
  {
    id: "laswitan-lagoon",
    name: "Laswitan Falls and Lagoon",
    province: "Cortes, Surigao del Sur",
    category: "Waterfalls",
    description: "Watch Pacific waves surge over a 20-foot black limestone wall like a waterfall into a natural basin.",
    image: "/images/laswitan-falls.jpg",
    alt: "Visitors swimming as ocean water cascades over the dark rocks at Laswitan",
    hiddenGem: true,
    budget: "₱700 – ₱1,100",
    duration: "Half Day",
  },
  {
    id: "agusan-marsh",
    name: "Agusan Marsh Wildlife Sanctuary",
    province: "Bunawan, Agusan del Sur",
    category: "Nature & Parks",
    description: "Journey by native boat through a vast freshwater wetland, bird habitat, and Manobo floating communities.",
    image: "/images/agusan-marsh-wildlife-sanctuary.jpg",
    alt: "Aerial view of winding waterways across the green wetlands of Agusan Marsh",
    hiddenGem: true,
    budget: "₱3,500 – ₱5,500",
    duration: "2D1N",
  },
  {
    id: "vinapor-blue-water-cave",
    name: "Vinapor Blue Water Cave",
    province: "Carmen, Agusan del Norte",
    category: "Nature & Parks",
    description: "Swim through ocean-facing limestone caves and explore coastal pools overlooking Butuan Bay.",
    image: "/images/vinapor-blue-water-cave.jpg",
    alt: "Bright blue water beneath limestone formations inside Vinapor Blue Water Cave",
    hiddenGem: true,
    budget: "₱800 – ₱1,300",
    duration: "1 Day",
  },
  {
    id: "mt-hilong-hilong",
    name: "Mt. Hilong-Hilong Range",
    province: "Agusan del Norte",
    category: "Nature & Parks",
    description: "Trek Caraga’s highest range through pristine rainforest, waterfalls, and Philippine Eagle habitat.",
    image: "/images/mt-hilong-hilong-range.jpg",
    alt: "Clouds drifting across the forested peaks of the Mt. Hilong-Hilong Range",
    hiddenGem: true,
    budget: "₱2,800 – ₱4,500",
    duration: "2D1N – 3D2N",
  },
  {
    id: "mt-mayapay",
    name: "Mt. Mayapay",
    province: "Butuan City, Agusan del Norte",
    category: "Nature & Parks",
    description: "Hike Butuan’s tallest peak through forest trails to sweeping views of the city, Agusan River, and Butuan Bay.",
    image: "/images/mt-mayapay.jpg",
    alt: "The flat-topped, forest-covered summit of Mt. Mayapay under a cloudy sky",
    hiddenGem: true,
    budget: "₱800 – ₱1,400",
    duration: "1 Day",
    gallery: [
      { src: "/images/mt-mayapay.jpg", alt: "The flat-topped, forest-covered summit of Mt. Mayapay under a cloudy sky" },
      { src: "/images/mt-mayapay-falls.jpg", alt: "A thin waterfall trickling down a narrow, moss-covered rock gorge on Mt. Mayapay" },
      { src: "/images/mt-mayapay-forest.jpg", alt: "Dense rainforest canopy covering the slopes of Mt. Mayapay" },
    ],
  },
  {
    id: "day-asan-floating-village",
    name: "Day-asan Floating Village",
    province: "Surigao City, Surigao del Norte",
    category: "Cultural Attractions",
    description: "Navigate mangrove channels past stilt homes, wooden footbridges, and a living fishing community.",
    image: "/images/day-asan-floating-village.jpg",
    alt: "Aerial view of Day-asan Floating Village surrounded by winding mangrove waterways",
    hiddenGem: true,
    budget: "₱600 – ₱1,000",
    duration: "Half Day",
  },
  {
    id: "silop-multi-caves",
    name: "Silop Multi-Caves",
    province: "Surigao City, Surigao del Norte",
    category: "Nature & Parks",
    description: "Explore interconnected limestone chambers filled with sculpted rock formations and bat sanctuaries.",
    image: "/images/silop-multi-caves.jpg",
    alt: "Towering limestone formations inside Silop Multi-Caves",
    hiddenGem: true,
    budget: "₱500 – ₱850",
    duration: "Half Day",
  },
  {
    id: "mabua-pebble-beach",
    name: "Mabua Pebble Beach",
    province: "Surigao City, Surigao del Norte",
    category: "Beaches",
    description: "Listen to the rhythmic surf roll across a shoreline covered entirely in smooth, rounded stones.",
    image: "/images/mabua-pebble-beach.jpg",
    alt: "Clear water washing over the smooth stones of Mabua Pebble Beach",
    hiddenGem: true,
    budget: "₱450 – ₱800",
    duration: "Half Day",
  },
  {
    id: "alegria-beach",
    name: "Alegria Beach",
    province: "Northern Siargao, Surigao del Norte",
    category: "Beaches",
    description: "Escape to long, quiet stretches of white sand and shallow crystal-clear water far from General Luna.",
    image: "/images/alegria-beach.jpg",
    alt: "Aerial view of Alegria Beach with white sand, palm trees, and clear blue water",
    hiddenGem: true,
    budget: "₱900 – ₱1,500",
    duration: "1 Day",
  },
  {
    id: "general-island",
    name: "General Island",
    province: "Cantilan, Surigao del Sur",
    category: "Beaches",
    description: "Snorkel pristine coral reefs and explore hidden coves and underwater chambers such as Ayunon Cave.",
    image: photos.islandAerial,
    alt: "Aerial view of green islands, secluded coves, and clear tropical water",
    hiddenGem: true,
    budget: "₱1,400 – ₱2,100",
    duration: "1 Day",
  },
  {
    id: "cab-and-falls",
    name: "Cab-and Falls",
    province: "Cabadbaran City, Agusan del Norte",
    category: "Waterfalls",
    description: "Follow local jungle trails to a secluded multi-tiered cascade surrounded by dense tropical foliage.",
    image: "/images/cab-and-falls.jpg",
    alt: "Twin cascades of Cab-and Falls flowing through a forested mountain landscape",
    hiddenGem: true,
    budget: "₱750 – ₱1,200",
    duration: "1 Day",
  },
  {
    id: "tugonan-falls",
    name: "Tugonan Falls",
    province: "San Leonardo, Surigao del Sur",
    category: "Waterfalls",
    description: "Cool off in clear natural pools beneath a tranquil waterfall framed by rich forest greenery.",
    image: "/images/tugonan-falls.jpg",
    alt: "Wide cascades of Tugonan Falls flowing into a turquoise natural pool",
    hiddenGem: true,
    budget: "₱700 – ₱1,100",
    duration: "Half Day",
  },
  {
    id: "beto-waterfalls",
    name: "Beto Waterfalls",
    province: "Lanuza, Surigao del Sur",
    category: "Waterfalls",
    description: "Swim beneath a quiet interior cascade tucked far from the province’s main tourist routes.",
    image: photos.jungleFalls,
    alt: "Quiet waterfall cascading through a lush tropical jungle",
    hiddenGem: true,
    budget: "₱750 – ₱1,150",
    duration: "Half Day",
  },
  {
    id: "banza-church-ruins",
    name: "Banza Church Ruins",
    province: "Butuan City, Agusan del Norte",
    category: "Cultural Attractions",
    description: "See the remains of Mindanao’s oldest brick church embraced by the aerial roots of a massive balete tree.",
    image: "/images/banza-church-ruins.jpg",
    alt: "Historic white pavilion at Banza Church Ruins beneath a large tree",
    hiddenGem: true,
    budget: "₱250 – ₱450",
    duration: "Half Day",
  },
  {
    id: "bood-promontory",
    name: "Bood Promontory First Easter Mass Eco-Park",
    province: "Butuan City, Agusan del Norte",
    category: "Cultural Attractions",
    description: "Visit a hilltop historical park overlooking the Agusan River and early regional Easter-mass traditions.",
    image: "/images/bood-promontory-eco-park.jpg",
    alt: "Sunlight filtering through trees beside a walkway at Bood Promontory Eco-Park",
    hiddenGem: true,
    budget: "₱300 – ₱500",
    duration: "Half Day",
  },
  {
    id: "manobo-tribal-communities",
    name: "Manobo Tribal Communities",
    province: "Agusan Marsh, Agusan del Sur",
    category: "Cultural Attractions",
    description: "Experience floating villages where Manobo communities preserve their crafts, heritage, and river life.",
    image: "/images/manobo-tribal-communities.jpg",
    alt: "Aerial view of Manobo homes built along waterways in Agusan Marsh",
    hiddenGem: true,
    budget: "₱2,500 – ₱4,000",
    duration: "1–2 Days",
  },
  {
    id: "punta-baluarte-watchtower",
    name: "Punta Baluarte Watchtower",
    province: "Bacuag, Surigao del Norte",
    category: "Cultural Attractions",
    description: "Climb to Spanish-era lookout ruins once used to watch the coastline for approaching pirate raids.",
    image: "/images/punta-baluarte-watchtower.jpg",
    alt: "Round stone Punta Baluarte Watchtower overlooking the blue sea",
    hiddenGem: true,
    budget: "₱400 – ₱700",
    duration: "Half Day",
  },
];

const categories: Array<"All" | Category> = [
  "All",
  "Beaches",
  "Waterfalls",
  "Nature & Parks",
  "Cultural Attractions",
];

const pad = (value: number) => String(value).padStart(2, "0");

type Photo = { src: string; alt: string };

const categoryStockPhotos: Record<Category, Photo[]> = {
  Beaches: [
    { src: photos.whiteBeach, alt: "White-sand beach beside clear turquoise water" },
    { src: photos.quietBeach, alt: "Quiet tropical shoreline with gentle waves" },
  ],
  Waterfalls: [
    { src: photos.falls, alt: "Forest waterfall viewed through green trees" },
    { src: photos.jungleFalls, alt: "Waterfall cascading through a lush tropical jungle" },
  ],
  "Nature & Parks": [
    { src: photos.lagoon, alt: "Blue water between forested limestone cliffs" },
    { src: photos.islandLagoon, alt: "Calm lagoon surrounded by green islands" },
  ],
  "Cultural Attractions": [
    { src: photos.boats, alt: "Traditional boats floating on clear water near green islands" },
    { src: photos.coastalBoat, alt: "Wooden boat moored along a tropical coastline" },
  ],
};

const MIN_GALLERY_PHOTOS = 3;

const galleryFor = (destination: Destination): Photo[] => {
  const own = [{ src: destination.image, alt: destination.alt }, ...(destination.gallery ?? [])]
    .filter((photo, index, list) => list.findIndex((item) => item.src === photo.src) === index);
  const fill = categoryStockPhotos[destination.category].slice(0, Math.max(0, MIN_GALLERY_PHOTOS - own.length));
  return [...own, ...fill];
};

const provinces = [
  "Agusan del Norte",
  "Agusan del Sur",
  "Dinagat Islands",
  "Surigao del Norte",
  "Surigao del Sur",
];

function Icon({
  name,
  size = 20,
  opacity,
}: {
  name: "arrow" | "back" | "calendar" | "chevron" | "clock" | "heart" | "leaf" | "location" | "menu" | "search" | "star" | "wallet" | "x";
  size?: number;
  opacity?: number;
}) {
  const paths: Record<typeof name, ReactNode> = {
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    back: <><path d="m15 18-6-6 6-6" /><path d="M9 12h10" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />,
    leaf: <><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 18 2 18 2c1 7.5-2.1 12.8-7 14.5" /><path d="M2 21c0-3 1.85-5.36 5.08-6.94C9.3 13 12 12 16 12" /></>,
    location: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    menu: <><path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h16" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    star: <path d="m12 2.8 2.85 5.78 6.38.93-4.62 4.5 1.09 6.35L12 17.36l-5.7 3 1.09-6.35-4.62-4.5 6.38-.93L12 2.8Z" />,
    wallet: <><path d="M4 6.5h14a2 2 0 0 1 2 2v9H4a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2h12" /><path d="M16 11h4v4h-4a2 2 0 0 1 0-4Z" /></>,
    x: <><path d="M18 6 6 18" /><path d="m6 6 12 12" /></>,
  };

  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={opacity === undefined ? undefined : { opacity }}
    >
      {paths[name]}
    </svg>
  );
}

function Button({
  children,
  onClick,
  variant = "primary",
  type = "button",
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "ghost" | "gold";
  type?: "button" | "submit";
  className?: string;
}) {
  return (
    <button className={`button button--${variant} ${className}`} onClick={onClick} type={type}>
      {children}
    </button>
  );
}

function Logo({ navigate }: { navigate: Navigate }) {
  return (
    <button className="logo" onClick={() => navigate("home")} aria-label="Caraga Explore, go to home">
      <span className="logo__mark">
        <Icon name="leaf" size={20} />
      </span>
      <span className="logo__word">Caraga <strong>Explore</strong></span>
    </button>
  );
}

function Navbar({
  page,
  navigate,
  user,
  onOpenAuth,
  onLogout,
}: {
  page: Page;
  navigate: Navigate;
  user: AuthUser | null;
  onOpenAuth: () => void;
  onLogout: () => void;
}) {
  const [open, setOpen] = useState(false);

  const go = (target: Page) => {
    navigate(target);
    setOpen(false);
  };

  const isActive = (target: Page) =>
    page === target || (page === "details" && target === "destinations");

  return (
    <header className="navbar">
      <div id="primary-navbar-glass" className="navbar__glass">
        <div className="navbar__inner">
          <Logo navigate={navigate} />
          <nav className={`navlinks ${open ? "navlinks--open" : ""}`} aria-label="Main navigation">
            <button
              className={`navlink ${isActive("home") ? "navlink--active" : ""}`}
              onClick={() => go("home")}
              aria-current={isActive("home") ? "page" : undefined}
            >
              Home
            </button>
            <button
              className={`navlink ${isActive("destinations") ? "navlink--active" : ""}`}
              onClick={() => go("destinations")}
              aria-current={isActive("destinations") ? "page" : undefined}
            >
              Destinations
            </button>
            <button
              className={`navlink ${isActive("favorites") ? "navlink--active" : ""}`}
              onClick={() => go("favorites")}
              aria-current={isActive("favorites") ? "page" : undefined}
            >
              Favorites
            </button>
            {user ? (
              <button
                className="navlink"
                onClick={() => { onLogout(); setOpen(false); }}
                title={`Signed in as ${user.email}`}
              >
                {user.fullName.split(" ")[0]} (Sign out)
              </button>
            ) : (
              <button
                className="navlink"
                onClick={() => { onOpenAuth(); setOpen(false); }}
              >
                Sign In
              </button>
            )}
            <Button variant="gold" className="nav-cta" onClick={() => go("destinations")}>Plan your escape <Icon name="arrow" size={17} /></Button>
          </nav>
          <button className="menu-button" onClick={() => setOpen(!open)} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}>
            <Icon name={open ? "x" : "menu"} size={24} />
          </button>
        </div>
      </div>
    </header>
  );
}

function SearchBar({
  value,
  setValue,
  onSubmit,
  placeholder = "Search islands, waterfalls, or cities...",
  compact = false,
}: {
  value: string;
  setValue: (value: string) => void;
  onSubmit?: () => void;
  placeholder?: string;
  compact?: boolean;
}) {
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit?.();
  };
  return (
    <form className={`search ${compact ? "search--compact" : ""}`} onSubmit={submit}>
      <Icon name="search" size={compact ? 20 : 22} />
      <label className="sr-only" htmlFor={compact ? "listing-search" : "hero-search"}>Search destinations</label>
      <input
        id={compact ? "listing-search" : "hero-search"}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={placeholder}
      />
      <Button type="submit">{compact ? "Search" : <>Explore <span className="button-label-wide">Destinations</span><Icon name="arrow" size={18} /></>}</Button>
    </form>
  );
}

function SectionHeading({
  eyebrow,
  title,
  copy,
  action,
}: {
  eyebrow?: string;
  title: string;
  copy?: string;
  action?: ReactNode;
}) {
  return (
    <div className="section-heading">
      <div className="section-heading__text">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2>{title}</h2>
        {copy && <p className="section-copy">{copy}</p>}
      </div>
      {action && <div className="section-heading__action">{action}</div>}
    </div>
  );
}

function FavoriteButton({
  active,
  onClick,
  labeled = false,
}: {
  active: boolean;
  onClick: () => void;
  labeled?: boolean;
}) {
  if (labeled) {
    return (
      <Button variant={active ? "secondary" : "primary"} onClick={onClick} className="favorite-labeled">
        <span className={active ? "heart--active" : ""}><Icon name="heart" size={20} /></span>
        {active ? "Saved to Favorites" : "Add to Favorites"}
      </Button>
    );
  }
  return (
    <button
      className={`favorite-button ${active ? "favorite-button--active" : ""}`}
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
      aria-label={active ? "Remove from favorites" : "Add to favorites"}
      title={active ? "Remove from favorites" : "Add to favorites"}
    >
      <Icon name="heart" size={20} />
    </button>
  );
}

function DestinationCard({
  destination,
  isFavorite,
  toggleFavorite,
  openDetails,
}: {
  destination: Destination;
  isFavorite: boolean;
  toggleFavorite: (id: string) => void;
  openDetails: (id: string) => void;
}) {
  const budget = destination.budget ?? "₱1,000 – ₱2,000";
  const duration = destination.duration ?? "1 Day";

  return (
    <article className="destination-card">
      <div className="destination-card__image-wrap" onClick={() => openDetails(destination.id)}>
        <img src={destination.image} alt={destination.alt} className="destination-card__image" />
        <span className="category-pill">{destination.category}</span>
        <FavoriteButton active={isFavorite} onClick={() => toggleFavorite(destination.id)} />
      </div>
      <div className="destination-card__body">
        <h3>{destination.name}</h3>
        <p className="location"><Icon name="location" size={16} /><span>{destination.province}</span></p>
        <p className="card-copy">{destination.description}</p>
        <div className="destination-card__meta" aria-label="Trip estimate">
          <div className="destination-card__meta-item">
            <Icon name="wallet" size={17} />
            <span><small>Estimated budget</small><strong>{budget}</strong></span>
          </div>
          <div className="destination-card__meta-item">
            <Icon name="clock" size={17} />
            <span><small>Suggested duration</small><strong>{duration}</strong></span>
          </div>
        </div>
        <div className="destination-card__footer">
          <button className="text-link" onClick={() => openDetails(destination.id)} aria-label={`Explore ${destination.name}`}>
            Explore <Icon name="arrow" size={16} />
          </button>
        </div>
      </div>
    </article>
  );
}

function DestinationCarousel({
  items,
  favorites,
  toggleFavorite,
  openDetails,
}: {
  items: Destination[];
  favorites: string[];
  toggleFavorite: (id: string) => void;
  openDetails: (id: string) => void;
}) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (items.length === 0) return null;

  const rotate = (direction: -1 | 1) => {
    setActiveIndex((current) => (current + direction + items.length) % items.length);
  };

  const getPosition = (index: number) => {
    if (index === activeIndex) return "center";
    if (index === (activeIndex + 1) % items.length) return "right";
    if (index === (activeIndex - 1 + items.length) % items.length) return "left";
    return "hidden";
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowLeft") rotate(-1);
    if (event.key === "ArrowRight") rotate(1);
  };

  return (
    <div className="destination-carousel" role="region" aria-roledescription="carousel" aria-label="Hidden gems carousel" onKeyDown={handleKeyDown}>
      <div className="destination-carousel__stage">
        {items.map((destination, index) => {
          const position = getPosition(index);
          return (
            <div
              className={`destination-carousel__slide destination-carousel__slide--${position}`}
              key={destination.id}
              aria-hidden={position !== "center"}
              inert={position !== "center"}
            >
              <DestinationCard
                destination={destination}
                isFavorite={favorites.includes(destination.id)}
                toggleFavorite={toggleFavorite}
                openDetails={openDetails}
              />
            </div>
          );
        })}
        <button className="destination-carousel__peek destination-carousel__peek--left" onClick={() => rotate(-1)} aria-hidden="true" tabIndex={-1} />
        <button className="destination-carousel__peek destination-carousel__peek--right" onClick={() => rotate(1)} aria-hidden="true" tabIndex={-1} />
      </div>
      <div className="destination-carousel__controls">
        <button className="carousel-control carousel-control--lg" onClick={() => rotate(-1)} aria-label="Previous destination">
          <Icon name="back" size={22} />
        </button>
        <div className="carousel-progress">
          <span className="carousel-progress__count" aria-live="polite" aria-label={`${items[activeIndex].name}, destination ${activeIndex + 1} of ${items.length}`}>
            <strong>{pad(activeIndex + 1)}</strong> / {pad(items.length)}
          </span>
          <span className="carousel-progress__track" aria-hidden="true">
            <span className="carousel-progress__bar" style={{ width: `${((activeIndex + 1) / items.length) * 100}%` }} />
          </span>
        </div>
        <button className="carousel-control carousel-control--lg" onClick={() => rotate(1)} aria-label="Next destination">
          <Icon name="arrow" size={22} />
        </button>
      </div>
    </div>
  );
}

function Footer({ navigate }: { navigate: Navigate }) {
  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div className="footer__brand">
          <Logo navigate={navigate} />
          <p>Your thoughtful guide to the natural wonders and living heritage of Caraga.</p>
          <p className="footer__pledge"><Icon name="leaf" size={18} />Respect local communities, leave no trace, and keep Caraga beautiful.</p>
        </div>
        <nav className="footer__col footer__col--explore" aria-label="Explore">
          <span className="footer__heading">Explore</span>
          <button onClick={() => navigate("home")}>Home</button>
          <button onClick={() => navigate("destinations")}>All destinations</button>
          <button onClick={() => navigate("favorites")}>My favorites</button>
        </nav>
        <nav className="footer__col footer__col--provinces" aria-label="Provinces">
          <span className="footer__heading">Provinces</span>
          {provinces.map((province) => (
            <button key={province} onClick={() => navigate("destinations", { query: province })}>{province}</button>
          ))}
        </nav>
        <nav className="footer__col footer__col--experiences" aria-label="Experiences">
          <span className="footer__heading">Experiences</span>
          {categories.filter((item): item is Category => item !== "All").map((item) => (
            <button key={item} onClick={() => navigate("destinations", { category: item })}>{item}</button>
          ))}
        </nav>
      </div>
      <div className="container footer__bottom">
        <span>© 2025 Caraga Explore</span>
        <span>Caraga Region, Mindanao, Philippines</span>
        <span>Made with care for Mindanao</span>
      </div>
    </footer>
  );
}

function Home({
  allDestinations,
  navigate,
  favorites,
  toggleFavorite,
  openDetails,
}: {
  allDestinations: Destination[];
  navigate: Navigate;
  favorites: string[];
  toggleFavorite: (id: string) => void;
  openDetails: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const [categoryScroll, setCategoryScroll] = useState({ index: 0, atStart: true, atEnd: false });
  const categoryCarousel = useRef<HTMLDivElement>(null);

  const countByCategory = (cat: "All" | Category) =>
    cat === "All"
      ? allDestinations.length
      : allDestinations.filter((destination) => destination.category === cat).length;

  const updateCategoryScroll = () => {
    const carousel = categoryCarousel.current;
    if (!carousel) return;

    const cards = Array.from(carousel.children) as HTMLElement[];
    const origin = cards[0]?.offsetLeft ?? 0;
    const index = cards.reduce((closest, card, cardIndex) =>
      Math.abs(card.offsetLeft - origin - carousel.scrollLeft) <
      Math.abs(cards[closest].offsetLeft - origin - carousel.scrollLeft)
        ? cardIndex
        : closest, 0);

    setCategoryScroll({
      index,
      atStart: carousel.scrollLeft <= 4,
      atEnd: carousel.scrollLeft + carousel.clientWidth >= carousel.scrollWidth - 4,
    });
  };

  const scrollCategories = (direction: -1 | 1) => {
    const carousel = categoryCarousel.current;
    if (!carousel) return;

    const cards = Array.from(carousel.children) as HTMLElement[];
    const nextIndex = Math.min(Math.max(categoryScroll.index + direction, 0), cards.length - 1);
    carousel.scrollTo({
      left: cards[nextIndex].offsetLeft - cards[0].offsetLeft,
      behavior: "smooth",
    });
  };

  useEffect(() => {
    updateCategoryScroll();
    window.addEventListener("resize", updateCategoryScroll);
    return () => window.removeEventListener("resize", updateCategoryScroll);
  }, []);

  const search = () => {
    if (!query.trim()) {
      setMessage("Enter a place or experience to start exploring.");
      return;
    }
    navigate("destinations", { query: query.trim() });
  };

  const categoryItems: Array<{ name: Category; caption: string; image: string }> = [
    { name: "Beaches", caption: "Island horizons", image: photos.aerial },
    { name: "Waterfalls", caption: "Wild cascades", image: photos.falls },
    { name: "Nature & Parks", caption: "Untamed landscapes", image: photos.lagoon },
    { name: "Cultural Attractions", caption: "Living stories", image: photos.coast },
  ];

  return (
    <>
      <main>
        <section className="hero">
          <img className="hero__image" src={photos.lagoon} alt="Turquoise Philippine lagoon between forested limestone islands" />
          <div className="hero__overlay" aria-hidden="true" />
          <div className="container hero__content">
            <div className="hero__copyblock">
              <p className="hero__eyebrow"><span /> Philippines, beyond the ordinary</p>
              <h1>Discover the hidden<br />gems of <em>Caraga.</em></h1>
              <p className="hero__copy">Explore breathtaking waterfalls, pristine beaches, lush forests, and cultural treasures in the heart of Mindanao.</p>
              <SearchBar value={query} setValue={(value) => { setQuery(value); setMessage(""); }} onSubmit={search} />
              {message && <p className="search-feedback" role="alert">{message}</p>}
            </div>
          </div>
          <div className="container hero__stats">
            <div className="hero__stat"><strong>40+</strong><span>Natural wonders</span></div>
            <div className="hero__stat"><strong>5</strong><span>Provinces to explore</span></div>
            <div className="hero__stat"><strong>∞</strong><span>Stories to take home</span></div>
            <span className="hero__scroll" aria-hidden="true">Scroll to explore <Icon name="arrow" size={16} /></span>
          </div>
        </section>

        <section className="section section--tinted">
          <div className="container">
            <SectionHeading
              eyebrow="Off the beaten path"
              title="Hidden gems"
              copy="Venture beyond the familiar and uncover the quieter places that reveal Caraga’s wild, authentic spirit."
              action={<Button variant="secondary" onClick={() => navigate("destinations")}>Discover more gems <Icon name="arrow" size={18} /></Button>}
            />
            <DestinationCarousel
              items={allDestinations.filter((destination) => destination.hiddenGem)}
              favorites={favorites}
              toggleFavorite={toggleFavorite}
              openDetails={openDetails}
            />
          </div>
        </section>

        <section className="section">
          <div className="container">
            <SectionHeading
              eyebrow="Find your kind of adventure"
              title="Explore by category"
              copy="From quiet coastlines to rainforest trails, there is a corner of Caraga for every kind of traveler."
              action={
                <div className="carousel-controls" aria-label="Category carousel controls">
                  <button className="carousel-control" onClick={() => scrollCategories(-1)} disabled={categoryScroll.atStart} aria-label="Previous categories">
                    <Icon name="back" size={20} />
                  </button>
                  <button className="carousel-control" onClick={() => scrollCategories(1)} disabled={categoryScroll.atEnd} aria-label="Next categories">
                    <Icon name="arrow" size={20} />
                  </button>
                </div>
              }
            />
            <div className="category-carousel">
              <div className="category-grid" ref={categoryCarousel} onScroll={updateCategoryScroll}>
                {categoryItems.map((category, index) => {
                  const count = countByCategory(category.name);
                  return (
                    <button
                      className="category-tile"
                      key={category.name}
                      onClick={() => navigate("destinations", { category: category.name })}
                    >
                      <img src={category.image} alt="" />
                      <span className="category-tile__shade" aria-hidden="true" />
                      <span className="category-tile__meta">
                        <span className="category-tile__dot" aria-hidden="true" />
                        {count} {count === 1 ? "location" : "locations"}
                      </span>
                      <span className="category-tile__index" aria-hidden="true">{pad(index + 1)}</span>
                      <span className="category-tile__content">
                        <span>
                          <small>{category.caption}</small>
                          <strong>{category.name}</strong>
                        </span>
                        <span className="category-tile__arrow" aria-hidden="true"><Icon name="arrow" size={20} /></span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section className="story-section">
          <div className="container story">
            <figure className="story__image">
              <img src={photos.boats} alt="Traditional boats floating on clear water near green islands" />
              <div className="story__stamp">
                <span className="story__stamp-icon" aria-hidden="true"><Icon name="leaf" size={22} /></span>
                <span className="story__stamp-text"><small>Travel gently</small><strong>Leave only ripples</strong></span>
              </div>
            </figure>
            <div className="story__content">
              <p className="eyebrow">More than a destination</p>
              <h2>Go deeper. Travel slower.</h2>
              <p>Caraga rewards the curious. Meet communities shaped by rivers and sea, taste recipes passed down through generations, and find moments that never make the guidebooks.</p>
              <Button onClick={() => navigate("destinations")}>Begin your journey <Icon name="arrow" size={18} /></Button>
            </div>
          </div>
        </section>
      </main>
      <Footer navigate={navigate} />
    </>
  );
}

function EmptyState({
  type,
  onAction,
}: {
  type: "search" | "favorites";
  onAction: () => void;
}) {
  return (
    <div className="empty-state">
      <div className="empty-state__icon"><Icon name={type === "search" ? "search" : "heart"} size={30} /></div>
      <h3>{type === "search" ? "No destinations found" : "You haven’t saved any destinations yet"}</h3>
      <p>{type === "search" ? "Try a different destination name or clear your filters." : "Tap the heart on a destination to keep it close for your next adventure."}</p>
      <Button onClick={onAction}>{type === "search" ? "Clear search" : "Explore Destinations"} <Icon name="arrow" size={18} /></Button>
    </div>
  );
}

function DestinationsPage({
  allDestinations,
  favorites,
  toggleFavorite,
  openDetails,
  navigate,
  preset,
}: {
  allDestinations: Destination[];
  favorites: string[];
  toggleFavorite: (id: string) => void;
  openDetails: (id: string) => void;
  navigate: Navigate;
  preset: ListingPreset;
}) {
  const [query, setQuery] = useState(preset.query ?? "");
  const [category, setCategory] = useState<"All" | Category>(preset.category ?? "All");
  const [submitted, setSubmitted] = useState(preset.query ?? "");

  const countByCategory = (cat: "All" | Category) =>
    cat === "All"
      ? allDestinations.length
      : allDestinations.filter((destination) => destination.category === cat).length;

  const filtered = useMemo(() => allDestinations.filter((destination) => {
    const matchesCategory = category === "All" || destination.category === category;
    const matchesSearch = destination.name.toLowerCase().includes(submitted.toLowerCase()) || destination.province.toLowerCase().includes(submitted.toLowerCase());
    return matchesCategory && matchesSearch;
  }), [allDestinations, category, submitted]);

  const clear = () => {
    setQuery("");
    setSubmitted("");
    setCategory("All");
  };

  return (
    <>
      <main>
        <section className="page-intro page-intro--photo">
          <img className="page-intro__image" src={photos.boats} alt="Traditional boats crossing clear blue water between green islands" />
          <div className="page-intro__overlay" />
          <div className="container page-intro__inner">
            <p className="eyebrow">Choose your next story</p>
            <h1>Explore destinations</h1>
            <p>Wild water, open sea, and stories older than the islands. Find the Caraga experience that calls to you.</p>
          </div>
        </section>
        <section className="container listing-section">
          <div className="listing-tools">
            <SearchBar compact value={query} setValue={setQuery} onSubmit={() => setSubmitted(query.trim())} />
            <div className="chips" aria-label="Filter by category">
              {categories.map((item) => (
                <button key={item} className={`chip ${category === item ? "chip--active" : ""}`} onClick={() => setCategory(item)} aria-pressed={category === item}>
                  {item}
                  <span className="chip__count">{countByCategory(item)}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="results-row">
            <p><strong>{filtered.length}</strong> places to discover</p>
            {(submitted || category !== "All") && <button className="clear-filter" onClick={clear}>Clear all filters <Icon name="x" size={15} /></button>}
          </div>
          {filtered.length ? (
            <div className="card-grid card-grid--three">
              {filtered.map((destination) => (
                <DestinationCard key={destination.id} destination={destination} isFavorite={favorites.includes(destination.id)} toggleFavorite={toggleFavorite} openDetails={openDetails} />
              ))}
            </div>
          ) : <EmptyState type="search" onAction={clear} />}
        </section>
      </main>
      <Footer navigate={navigate} />
    </>
  );
}

function DetailsPage({
  destination,
  favorite,
  reviews,
  addReview,
  toggleFavorite,
  navigate,
}: {
  destination: Destination;
  favorite: boolean;
  reviews: Review[];
  addReview: (review: Omit<Review, "id" | "destinationId">) => Promise<void> | void;
  toggleFavorite: (id: string) => void;
  navigate: Navigate;
}) {
  const detailPlan = destination.plan;
  const detailHeroImage =
    destination.id === "day-asan-floating-village"
      ? "/images/detail-hero-selected.jpg"
      : destination.image.startsWith("/images/")
        ? destination.image
        : "/images/detail-hero-custom-2.png";
  const heroPhotos = galleryFor(destination).map((photo, index) =>
    index === 0 ? { ...photo, src: detailHeroImage } : photo,
  );
  const [slide, setSlide] = useState(0);
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const changeSlide = (direction: -1 | 1) =>
    setSlide((current) => (current + direction + heroPhotos.length) % heroPhotos.length);

  const handlePointerUp = (event: ReactPointerEvent<HTMLElement>) => {
    const start = pointerStart.current;
    pointerStart.current = null;
    if (!start || (event.target as HTMLElement).closest("button")) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
      changeSlide(dx < 0 ? 1 : -1);
    } else if (Math.abs(dx) < 8 && Math.abs(dy) < 8) {
      const rect = event.currentTarget.getBoundingClientRect();
      changeSlide(event.clientX - rect.left > rect.width / 2 ? 1 : -1);
    }
  };
  const [reviewerName, setReviewerName] = useState("");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [reviewMessage, setReviewMessage] = useState("");
  const averageRating = reviews.length
    ? reviews.reduce((total, review) => total + review.rating, 0) / reviews.length
    : 0;

  const submitReview = async (event: FormEvent) => {
    event.preventDefault();
    if (!reviewerName.trim() || !comment.trim() || rating === 0) {
      setReviewMessage("Add your name, a star rating, and a short review.");
      return;
    }

    await addReview({
      name: reviewerName.trim(),
      rating,
      comment: comment.trim(),
    });
    setReviewerName("");
    setRating(0);
    setComment("");
    setReviewMessage("Thank you. Your review has been added.");
  };

  return (
    <>
      <main className="details">
        <div className="container details__back">
          <button className="back-link" onClick={() => navigate("destinations")}><Icon name="back" size={18} /> Back to Destinations</button>
        </div>
        <section
          className="container detail-hero"
          role="region"
          aria-roledescription="carousel"
          aria-label={`${destination.name} photos`}
          onPointerDown={(event) => { pointerStart.current = { x: event.clientX, y: event.clientY }; }}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => { pointerStart.current = null; }}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") changeSlide(-1);
            if (event.key === "ArrowRight") changeSlide(1);
          }}
        >
          <div className="detail-hero__track" style={{ transform: `translateX(-${slide * 100}%)` }}>
            {heroPhotos.map((photo, index) => (
              <img
                className="detail-hero__slide"
                key={photo.src}
                src={photo.src}
                alt={photo.alt}
                aria-hidden={index !== slide}
                draggable={false}
              />
            ))}
          </div>
          <div className="detail-hero__shade" aria-hidden="true" />
          <div className="detail-hero__content">
            <span className="category-pill category-pill--light">{destination.category}</span>
            <h1>{destination.name}</h1>
            <p><Icon name="location" size={19} />{destination.province}</p>
          </div>
          <button
            className={`detail-hero__favorite${favorite ? " detail-hero__favorite--active" : ""}`}
            onClick={() => toggleFavorite(destination.id)}
            aria-label={favorite ? `Remove ${destination.name} from favorites` : `Save ${destination.name} to favorites`}
          >
            <Icon name="heart" size={19} />
            <span>{favorite ? "Saved to Favorites" : "Save to Favorites"}</span>
          </button>
          <button className="detail-hero__nav detail-hero__nav--prev" onClick={() => changeSlide(-1)} aria-label="Previous photo">
            <Icon name="back" size={22} />
          </button>
          <button className="detail-hero__nav detail-hero__nav--next" onClick={() => changeSlide(1)} aria-label="Next photo">
            <Icon name="arrow" size={22} />
          </button>
          <div className="detail-hero__pager">
            <div className="detail-hero__dots">
              {heroPhotos.map((photo, index) => (
                <button
                  key={photo.src}
                  className={`detail-hero__dot${index === slide ? " detail-hero__dot--active" : ""}`}
                  onClick={() => setSlide(index)}
                  aria-label={`Show photo ${index + 1} of ${heroPhotos.length}`}
                  aria-current={index === slide ? "true" : undefined}
                />
              ))}
            </div>
          </div>
        </section>
        {detailPlan ? (
          <>
            <section className="container trip-overview" aria-label="Quick trip overview">
              {detailPlan.overview.map((metric) => (
                <div className="trip-overview__item" key={metric.label}>
                  <span className="trip-overview__icon"><Icon name={metric.icon} size={20} /></span>
                  <div>
                    <span>{metric.label}</span>
                    <strong>{metric.value}</strong>
                  </div>
                </div>
              ))}
            </section>
            <section className="container trip-planner">
              <article className="itinerary">
                <p className="eyebrow">{detailPlan.itineraryEyebrow}</p>
                <h2>{detailPlan.itineraryTitle}</h2>
                <p className="itinerary__intro">{detailPlan.itineraryIntro}</p>
                <div className="timeline">
                  {detailPlan.itinerary.map((stop) => (
                    <div className="timeline__item" key={`${stop.time}-${stop.title}`}>
                      <div className="timeline__rail" aria-hidden="true"><span /></div>
                      <time>{stop.time}</time>
                      <div className="timeline__content">
                        <h3>{stop.title}</h3>
                        {stop.copy && <p>{stop.copy}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </article>
              <aside className="expense-card">
                <p className="eyebrow">Budget guide</p>
                <h2>Estimated Expenses <span>(Per Person)</span></h2>
                <div className="expense-list">
                  {detailPlan.expenses.map((expense) => (
                    <div className="expense-list__row" key={expense.item}>
                      <span>{expense.item}</span>
                      <strong>{expense.amount}</strong>
                    </div>
                  ))}
                </div>
                <div className="expense-card__total">
                  <span>Est. Total</span>
                  <strong>{detailPlan.total}</strong>
                </div>
                <p className="expense-card__note">{detailPlan.note}</p>
              </aside>
            </section>
          </>
        ) : (
          <section className="container detail-layout">
            <article className="detail-copy">
              <p className="eyebrow">A place worth discovering</p>
              <h2>Experience Caraga at its best</h2>
              <p className="lead">{destination.description}</p>
              <p>{`Set aside time to experience ${destination.name} at an unhurried pace. Local guides can help you understand the landscape, find quieter viewpoints, and travel with respect for the communities who care for this place.`}</p>
              <p>Arrive curious, travel lightly, and leave space for the unscripted moments that make a journey through Caraga memorable.</p>
            </article>
            <aside className="visit-card">
              <p className="eyebrow">Plan your visit</p>
              <div className="visit-card__row"><span>Location</span><strong>{destination.province}</strong></div>
              <div className="visit-card__row"><span>Destination type</span><strong>{destination.category}</strong></div>
              <div className="visit-card__row"><span>Best time to visit</span><strong>Early morning, Dec–May</strong></div>
              <div className="visit-note"><Icon name="leaf" size={21} /><p><strong>Visitor note</strong>Check local conditions before setting out and follow community guidance during your visit.</p></div>
            </aside>
          </section>
        )}
        <section className="container reviews-section">
          <div className="reviews-heading">
            <div>
              <p className="eyebrow">Traveler stories</p>
              <h2>Reviews of {destination.name}</h2>
              <p>Share what made your visit memorable and help other travelers explore thoughtfully.</p>
            </div>
            <div className="rating-summary" aria-label={reviews.length ? `${averageRating.toFixed(1)} out of 5 stars from ${reviews.length} reviews` : "No ratings yet"}>
              <strong>{reviews.length ? averageRating.toFixed(1) : "New"}</strong>
              <span>{reviews.length ? `${reviews.length} ${reviews.length === 1 ? "review" : "reviews"}` : "Be the first to review"}</span>
            </div>
          </div>
          <div className="reviews-layout">
            <form className="review-form" onSubmit={submitReview}>
              <h3>Leave a review</h3>
              <label htmlFor="reviewer-name">Your name</label>
              <input
                id="reviewer-name"
                value={reviewerName}
                onChange={(event) => {
                  setReviewerName(event.target.value);
                  setReviewMessage("");
                }}
                placeholder="Traveler name"
              />
              <fieldset className="rating-fieldset">
                <legend>Your rating</legend>
                <div className="star-rating">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      className={`star-button${rating >= star ? " star-button--active" : ""}`}
                      key={star}
                      onClick={() => {
                        setRating(star);
                        setReviewMessage("");
                      }}
                      aria-label={`${star} ${star === 1 ? "star" : "stars"}`}
                      aria-pressed={rating === star}
                    >
                      <Icon name="star" size={25} />
                    </button>
                  ))}
                </div>
              </fieldset>
              <label htmlFor="review-comment">Your review</label>
              <textarea
                id="review-comment"
                value={comment}
                onChange={(event) => {
                  setComment(event.target.value);
                  setReviewMessage("");
                }}
                placeholder="What should future visitors know?"
                rows={5}
              />
              {reviewMessage && <p className={`review-message${reviewMessage.startsWith("Thank") ? " review-message--success" : ""}`} role="status">{reviewMessage}</p>}
              <Button type="submit">Submit review <Icon name="arrow" size={18} /></Button>
            </form>
            <div className="review-list">
              {reviews.length ? reviews.map((review) => (
                <article className="review-item" key={review.id}>
                  <div className="review-item__top">
                    <div className="review-avatar" aria-hidden="true">{review.name.charAt(0).toUpperCase()}</div>
                    <div>
                      <h3>{review.name}</h3>
                      <div className="review-stars" aria-label={`${review.rating} out of 5 stars`}>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <span className={review.rating >= star ? "review-star--active" : ""} key={star}><Icon name="star" size={15} /></span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <p>{review.comment}</p>
                </article>
              )) : (
                <div className="reviews-empty">
                  <span><Icon name="star" size={28} /></span>
                  <h3>No reviews yet</h3>
                  <p>Be the first traveler to share an experience from {destination.name}.</p>
                </div>
              )}
            </div>
          </div>
        </section>
        <section className="container gallery-section">
          <SectionHeading eyebrow="See the wonder" title="A closer look" />
          {(() => {
            const galleryPhotos = galleryFor(destination);
            return (
              <div className={`gallery${galleryPhotos.length > 3 ? " gallery--many" : ""}`}>
                {galleryPhotos.map((photo) => <img key={photo.src} src={photo.src} alt={photo.alt} />)}
              </div>
            );
          })()}
        </section>
        <section className="detail-cta">
          <div className="container">
            <p className="eyebrow">Keep exploring</p>
            <h2>There is more of Caraga to uncover.</h2>
            <Button variant="secondary" onClick={() => navigate("destinations")}>Browse all destinations <Icon name="arrow" size={18} /></Button>
          </div>
        </section>
      </main>
      <Footer navigate={navigate} />
    </>
  );
}

function FavoritesPage({
  allDestinations,
  favorites,
  toggleFavorite,
  openDetails,
  navigate,
}: {
  allDestinations: Destination[];
  favorites: string[];
  toggleFavorite: (id: string) => void;
  openDetails: (id: string) => void;
  navigate: Navigate;
}) {
  const saved = allDestinations.filter((destination) => favorites.includes(destination.id));
  return (
    <>
      <main>
        <section className="page-intro page-intro--photo page-intro--favorites">
          <img className="page-intro__image" src={photos.aerial} alt="Aerial view of a tropical island with white sand and turquoise water" />
          <div className="page-intro__overlay" />
          <div className="container page-intro__inner">
            <p className="eyebrow">Your personal collection</p>
            <h1>My favorite destinations</h1>
            <p>Every place that caught your eye, gathered here for when wanderlust calls.</p>
          </div>
        </section>
        <section className="container listing-section favorites-section">
          {saved.length ? (
            <>
              <div className="results-row"><p><strong>{saved.length}</strong> saved {saved.length === 1 ? "place" : "places"}</p><p className="favorites-hint">Select the filled heart to remove a place</p></div>
              <div className="card-grid card-grid--three">
                {saved.map((destination) => <DestinationCard key={destination.id} destination={destination} isFavorite toggleFavorite={toggleFavorite} openDetails={openDetails} />)}
              </div>
            </>
          ) : <EmptyState type="favorites" onAction={() => navigate("destinations")} />}
        </section>
      </main>
      <Footer navigate={navigate} />
    </>
  );
}

export default function App() {
  const [page, setPage] = useState<Page>("home");
  const [viewKey, setViewKey] = useState(0);
  const [listingPreset, setListingPreset] = useState<ListingPreset>({});
  const [selectedId, setSelectedId] = useState("tinuy-an-falls");
  const [allDestinations, setAllDestinations] = useState<Destination[]>(fallbackDestinations);
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("caraga_favorites");
      return saved ? JSON.parse(saved) : ["tinuy-an-falls", "britania-islands"];
    } catch {
      return ["tinuy-an-falls", "britania-islands"];
    }
  });
  const [reviews, setReviews] = useState<Review[]>([]);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  // Fetch live destinations (with budget, duration, and plan) from PostgreSQL
  useEffect(() => {
    fetchDestinations()
      .then((apiItems: Destination[]) => {
        if (!Array.isArray(apiItems) || apiItems.length === 0) return;
        setAllDestinations((current) => {
          const map = new Map(current.map((item) => [item.id, item]));
          for (const apiItem of apiItems) {
            const existing = map.get(apiItem.id);
            map.set(apiItem.id, existing ? { ...existing, ...apiItem } : apiItem);
          }
          return Array.from(map.values());
        });
      })
      .catch((err) => console.warn("Using local destinations fallback:", err));
  }, []);

  // Restore logged-in user and load their PostgreSQL favorites on mount
  useEffect(() => {
    fetchCurrentUser().then((profile) => {
      if (!profile) return;
      setUser(profile);
      fetchFavorites()
        .then((favDestinations: Destination[]) => {
          if (Array.isArray(favDestinations)) {
            setFavorites(favDestinations.map((d) => d.id));
          }
        })
        .catch(() => {});
    });
  }, []);

  // Load persisted reviews and full plan details whenever a destination detail page opens
  useEffect(() => {
    if (page !== "details") return;
    fetchDestinationById(selectedId)
      .then((detail: Destination & { reviews?: Review[] }) => {
        setAllDestinations((current) =>
          current.map((item) => (item.id === detail.id ? { ...item, ...detail } : item)),
        );
        if (Array.isArray(detail.reviews)) {
          setReviews((current) => [
            ...current.filter((r) => r.destinationId !== selectedId),
            ...detail.reviews!,
          ]);
        }
      })
      .catch(() => {});
  }, [page, selectedId]);

  const handleAuthSuccess = async (loggedInUser: AuthUser) => {
    setUser(loggedInUser);
    try {
      const favDestinations: Destination[] = await fetchFavorites();
      const ids = favDestinations.map((d) => d.id);
      setFavorites(ids);
      localStorage.setItem("caraga_favorites", JSON.stringify(ids));
    } catch {
      // Keep current list if fetch fails
    }
  };

  const handleLogout = () => {
    logoutUser();
    setUser(null);
    setFavorites([]);
    localStorage.removeItem("caraga_favorites");
  };

  const transitionTo = (update: () => void) => {
    const commit = () => {
      flushSync(() => {
        update();
        setViewKey((key) => key + 1);
      });
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    };
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const doc = document as Document & { startViewTransition?: (callback: () => void) => unknown };
    if (typeof doc.startViewTransition === "function" && !reduceMotion) {
      doc.startViewTransition(commit);
    } else {
      commit();
    }
  };

  const navigate: Navigate = (next, preset = {}) => {
    transitionTo(() => {
      setPage(next);
      setListingPreset(preset);
    });
  };

  const openDetails = (id: string) => {
    transitionTo(() => {
      setSelectedId(id);
      setPage("details");
    });
  };

  const toggleFavorite = async (id: string) => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }

    const previous = favorites;
    const isCurrentlySaved = favorites.includes(id);
    const updated = isCurrentlySaved
      ? favorites.filter((item) => item !== id)
      : [...favorites, id];

    setFavorites(updated);
    localStorage.setItem("caraga_favorites", JSON.stringify(updated));

    try {
      await toggleFavoriteApi(id, isCurrentlySaved);
    } catch (err) {
      console.error("Failed to sync favorite with database:", err);
      setFavorites(previous);
      localStorage.setItem("caraga_favorites", JSON.stringify(previous));
    }
  };

  const selected = allDestinations.find((destination) => destination.id === selectedId) ?? allDestinations[0];

  const addReview = async (review: Omit<Review, "id" | "destinationId">) => {
    try {
      const savedReview = await postReview(selected.id, review);
      setReviews((current) => [savedReview, ...current]);
    } catch {
      setReviews((current) => [
        {
          ...review,
          id: `${selected.id}-${current.length + 1}`,
          destinationId: selected.id,
        },
        ...current,
      ]);
    }
  };

  return (
    <div className="app">
      <Navbar
        page={page}
        navigate={navigate}
        user={user}
        onOpenAuth={() => setAuthModalOpen(true)}
        onLogout={handleLogout}
      />
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={handleAuthSuccess}
      />
      <div className="page-view" key={viewKey}>
        {page === "home" && (
          <Home
            allDestinations={allDestinations}
            navigate={navigate}
            favorites={favorites}
            toggleFavorite={toggleFavorite}
            openDetails={openDetails}
          />
        )}
        {page === "destinations" && (
          <DestinationsPage
            allDestinations={allDestinations}
            favorites={favorites}
            toggleFavorite={toggleFavorite}
            openDetails={openDetails}
            navigate={navigate}
            preset={listingPreset}
          />
        )}
        {page === "details" && (
          <DetailsPage
            destination={selected}
            favorite={favorites.includes(selected.id)}
            reviews={reviews.filter((review) => review.destinationId === selected.id)}
            addReview={addReview}
            toggleFavorite={toggleFavorite}
            navigate={navigate}
          />
        )}
        {page === "favorites" && (
          <FavoritesPage
            allDestinations={allDestinations}
            favorites={favorites}
            toggleFavorite={toggleFavorite}
            openDetails={openDetails}
            navigate={navigate}
          />
        )}
      </div>
    </div>
  );
}