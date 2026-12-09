import type { Book, CategoryId, CoverStyle } from "../types/book";
import { categories } from "./categories.ts";

/**
 * Shamim's BookScape static catalogue.
 *
 * Every title, author and description below is original sample content for the
 * demo library. Cover, spine and back-cover artwork lives in /public/books and
 * is produced by `npm run generate:assets` from this same file.
 */

type RawBook = {
  title: string;
  author: string;
  year: number;
  price: number;
  rating: number;
  pages: number;
  description: string;
  featured?: boolean;
};

const catalogue: Record<CategoryId, RawBook[]> = {
  fiction: [
    { title: "The Lantern Keeper's Daughter", author: "Mara Ellison", year: 2019, price: 18.5, rating: 4.7, pages: 384, featured: true, description: "On a storm-bitten island, a lighthouse keeper's daughter inherits a ledger of every ship her father ever guided home, and one entry that should not exist." },
    { title: "Salt and Juniper", author: "Tobias Wren", year: 2021, price: 16.0, rating: 4.4, pages: 312, description: "Two estranged brothers drive the length of a coastline to scatter their mother's ashes, and discover the map she left them leads somewhere else entirely." },
    { title: "A House Called Tomorrow", author: "Ines Calder", year: 2017, price: 15.5, rating: 4.3, pages: 296, description: "Three generations of women share one crumbling seaside villa, each convinced the house is keeping a different promise to them." },
    { title: "The Quiet Year in Lisbon", author: "Rafael Moreau", year: 2022, price: 19.0, rating: 4.6, pages: 340, description: "A retired translator rents a room above a bookshop and slowly rewrites the one novel she never dared to finish." },
    { title: "Paper Boats", author: "Hana Okafor", year: 2015, price: 14.0, rating: 4.5, pages: 248, description: "A tender, luminous novel about two childhood friends, a flooded town, and the small vessels we build to carry what we cannot say." },
  ],
  "non-fiction": [
    { title: "The Architecture of Silence", author: "Elena Vasquez", year: 2020, price: 24.0, rating: 4.6, pages: 352, featured: true, description: "An elegant tour through libraries, monasteries and reading rooms, and the design choices that make quiet feel like shelter." },
    { title: "Small Rooms, Big Ideas", author: "Julian Hart", year: 2018, price: 21.0, rating: 4.2, pages: 288, description: "How studios, garages and kitchen tables became the birthplaces of inventions that changed the way we live." },
    { title: "The Salt Roads", author: "Priya Raman", year: 2016, price: 22.5, rating: 4.5, pages: 410, description: "Following one humble mineral across six continents, a sweeping account of trade, taste and the routes that connected civilisations." },
    { title: "Why We Walk", author: "Clara Lindqvist", year: 2023, price: 19.5, rating: 4.4, pages: 264, description: "Part science, part memoir, an inquiry into why putting one foot in front of the other remains our oldest way of thinking." },
    { title: "Notes on Light", author: "Samuel Adeyemi", year: 2021, price: 23.0, rating: 4.7, pages: 300, description: "From candle flame to fibre optics, a luminous history of the physics and poetry of illumination." },
  ],
  "science-fiction": [
    { title: "Orbit of Glass", author: "Kenji Arata", year: 2024, price: 20.0, rating: 4.8, pages: 448, featured: true, description: "Aboard a ring station made of living glass, an engineer discovers the structure is slowly learning to dream about the planet below." },
    { title: "The Last Signal from Vela", author: "Nadia Rosen", year: 2019, price: 17.5, rating: 4.5, pages: 368, description: "A deep-space listening post receives a message from a ship that departed Earth two hundred years in the future." },
    { title: "Neon Tides", author: "Leo Castellan", year: 2022, price: 16.5, rating: 4.3, pages: 336, description: "In a drowned megacity lit by bioluminescent canals, a courier carries a memory that three corporations will kill to own." },
    { title: "Halcyon Drift", author: "Ava Mercer", year: 2020, price: 18.0, rating: 4.4, pages: 392, description: "A generation ship's gardener uncovers why the voyage's final destination was erased from every archive on board." },
    { title: "Machines That Dream", author: "Theo Grant", year: 2025, price: 21.5, rating: 4.6, pages: 304, description: "Interlinked stories of artificial minds learning grief, humour and the strange art of forgetting." },
  ],
  fantasy: [
    { title: "The Ember Crown", author: "Isolde Fairchild", year: 2018, price: 19.5, rating: 4.7, pages: 512, featured: true, description: "A blacksmith's apprentice forges a crown that burns anyone unworthy, and is promptly accused of trying to murder a queen." },
    { title: "Whisperwood", author: "Rowan Ashby", year: 2021, price: 17.0, rating: 4.5, pages: 380, description: "In a forest where trees remember every word spoken beneath them, a young cartographer is hired to map its secrets." },
    { title: "Daughter of Tides", author: "Selene Marlow", year: 2023, price: 18.5, rating: 4.6, pages: 420, description: "Born during an eclipse tide, a fisher's daughter can call the sea, but every summons costs her a memory." },
    { title: "The Clockwork Forest", author: "Elias Thorn", year: 2016, price: 15.0, rating: 4.2, pages: 344, description: "Brass birds, iron foxes and a girl who can wind back time by thirteen seconds, exactly once a day." },
    { title: "Ashes of the Moon Court", author: "Kael Draven", year: 2024, price: 22.0, rating: 4.8, pages: 560, description: "The exiled heir of a lunar dynasty returns to a court where every courtier wears another person's face." },
  ],
  mystery: [
    { title: "The Ninth Key", author: "Margot Lane", year: 2020, price: 16.0, rating: 4.6, pages: 328, featured: true, description: "A locksmith receives nine identical keys in nine anonymous envelopes. The ninth opens a door that was bricked up in 1952." },
    { title: "Fog Over Harrow Street", author: "Arthur Penrose", year: 2017, price: 14.5, rating: 4.3, pages: 296, description: "A retired inspector and a teenage podcaster team up to solve the disappearance that has haunted their street for forty years." },
    { title: "A Murder in Velvet", author: "Celia Hargrove", year: 2022, price: 17.0, rating: 4.5, pages: 352, description: "Opening night at a grand theatre ends with the lead actor dead on stage and every understudy holding a perfect alibi." },
    { title: "The Silent Witness", author: "Daniel Okoro", year: 2019, price: 15.5, rating: 4.4, pages: 312, description: "The only witness to a midnight robbery is a parrot who repeats one sentence, in a voice nobody recognises." },
    { title: "Midnight at the Grand Hotel", author: "Vera Lindholm", year: 2024, price: 18.0, rating: 4.7, pages: 368, description: "Snowed in at an alpine hotel, twelve guests discover the concierge has been dead since before they checked in." },
  ],
  romance: [
    { title: "Letters to June", author: "Olivia Bennett", year: 2021, price: 13.5, rating: 4.6, pages: 304, featured: true, description: "A bookbinder finds a bundle of unsent love letters hidden in an antique atlas, and sets out to deliver them." },
    { title: "The Summer We Stayed", author: "Lucas Rivera", year: 2019, price: 12.5, rating: 4.3, pages: 280, description: "Two strangers stranded in a coastal town for one long summer learn that some detours are the destination." },
    { title: "Under Paris Rain", author: "Amélie Laurent", year: 2023, price: 14.0, rating: 4.5, pages: 296, description: "A pastry chef and a jazz pianist share an umbrella, an argument, and eventually a tiny apartment above the Seine." },
    { title: "Two Tickets to Kyoto", author: "Mei Tanaka", year: 2022, price: 14.5, rating: 4.4, pages: 318, description: "Bound by a non-refundable honeymoon neither wants to waste, two jilted strangers travel together through autumn in Japan." },
    { title: "Wildflower Season", author: "Grace Holloway", year: 2018, price: 12.0, rating: 4.2, pages: 264, description: "A city florist inherits a failing flower farm and a stubborn neighbour who knows every bloom by its Latin name." },
  ],
  history: [
    { title: "Empires of Sand", author: "Omar Haddad", year: 2015, price: 26.0, rating: 4.5, pages: 480, featured: true, description: "A panoramic history of the desert kingdoms whose caravans carried ideas, spices and mathematics across the ancient world." },
    { title: "The Silk Archive", author: "Lin Wei", year: 2020, price: 24.5, rating: 4.6, pages: 436, description: "Recovered letters from merchants and monks reveal the human stories woven through two thousand years of the silk trade." },
    { title: "Rivers of Iron", author: "Henry Caldwell", year: 2017, price: 22.0, rating: 4.3, pages: 398, description: "How railways rewired continents, rebuilt cities and redrew the very idea of time." },
    { title: "The Cartographer's War", author: "Ingrid Sorensen", year: 2022, price: 25.0, rating: 4.7, pages: 412, description: "The untold story of the mapmakers whose quiet decisions shaped borders, battles and empires." },
    { title: "Ancient Skies", author: "Marcus Bell", year: 2019, price: 21.5, rating: 4.4, pages: 344, description: "How early astronomers read the heavens, and how their star charts built calendars, religions and navigation." },
  ],
  biography: [
    { title: "A Life in Ink", author: "Eleanor Price", year: 2021, price: 23.0, rating: 4.6, pages: 376, featured: true, description: "The remarkable life of a self-taught printer who built a publishing house from a single hand-cranked press." },
    { title: "The Violinist of Prague", author: "Tomas Novak", year: 2018, price: 20.5, rating: 4.5, pages: 342, description: "A composer's journey from a cramped apartment to the concert halls of Europe, told through his letters and scores." },
    { title: "Builder of Bridges", author: "Amara Nwosu", year: 2023, price: 22.0, rating: 4.7, pages: 360, description: "The engineer who connected river towns, and communities, with a lifetime of daring, beautiful structures." },
    { title: "The Quiet Genius", author: "Peter Lang", year: 2016, price: 19.0, rating: 4.3, pages: 318, description: "A portrait of a reclusive mathematician whose notebooks, discovered decades later, rewrote a field." },
    { title: "Fearless: An Aviator's Story", author: "Sofia Reyes", year: 2024, price: 24.0, rating: 4.8, pages: 392, description: "The pilot who crossed oceans solo in a homemade aircraft, and the family she wrote to from every runway." },
  ],
  business: [
    { title: "The Long Game", author: "Nathan Cole", year: 2020, price: 27.0, rating: 4.5, pages: 288, featured: true, description: "Why the most enduring companies think in decades, and the patient habits that compound into lasting advantage." },
    { title: "Calm Companies", author: "Rebecca Shaw", year: 2022, price: 25.0, rating: 4.4, pages: 256, description: "A practical manifesto for building teams that do excellent work without burning out the people doing it." },
    { title: "Signal Over Noise", author: "David Kim", year: 2019, price: 24.5, rating: 4.3, pages: 272, description: "How great leaders decide what to ignore, and focus attention on the few things that truly move the needle." },
    { title: "The Founder's Compass", author: "Aisha Patel", year: 2023, price: 28.0, rating: 4.6, pages: 312, description: "Lessons from a hundred founders on navigating uncertainty, from first idea to first thousand customers." },
    { title: "Thinking in Markets", author: "Victor Hale", year: 2017, price: 26.5, rating: 4.2, pages: 336, description: "A clear-eyed guide to how markets really work, written for curious people rather than economists." },
  ],
  technology: [
    { title: "The Human Interface", author: "Maya Chen", year: 2024, price: 29.0, rating: 4.7, pages: 320, featured: true, description: "A designer's guide to building technology that respects attention, rewards curiosity and feels genuinely humane." },
    { title: "Code & Craft", author: "Arjun Mehta", year: 2021, price: 32.0, rating: 4.6, pages: 384, description: "Reflections on software as a craft: simplicity, taste, and the discipline of writing code others love to read." },
    { title: "Quantum for Everyone", author: "Felix Braun", year: 2025, price: 26.0, rating: 4.5, pages: 296, description: "An approachable, beautifully illustrated introduction to the strange logic powering the next generation of computers." },
    { title: "The Network Age", author: "Sara Lindgren", year: 2018, price: 24.0, rating: 4.3, pages: 352, description: "From telegraph wires to global platforms, how networks reshaped power, culture and the way we connect." },
    { title: "Designing Intelligence", author: "Noah Fischer", year: 2023, price: 30.0, rating: 4.6, pages: 340, description: "A thoughtful exploration of how we teach machines to learn, and what they are teaching us in return." },
  ],
  "self-development": [
    { title: "The Art of Slow Mornings", author: "Lena Hoffman", year: 2022, price: 17.0, rating: 4.6, pages: 224, featured: true, description: "Gentle rituals for beginning each day with intention, clarity and a little more room to breathe." },
    { title: "Small Habits, Quiet Change", author: "Jonah Reed", year: 2020, price: 18.5, rating: 4.5, pages: 256, description: "How tiny, consistent actions accumulate into the kind of change that actually lasts." },
    { title: "The Focused Mind", author: "Ravi Kapoor", year: 2019, price: 19.0, rating: 4.4, pages: 272, description: "Neuroscience-backed practices for deep concentration in a world designed to distract you." },
    { title: "Begin Again", author: "Naomi Brooks", year: 2024, price: 16.5, rating: 4.7, pages: 240, description: "An honest, warm companion for anyone standing at the edge of a fresh start." },
    { title: "Kindness as Strategy", author: "Ethan Morales", year: 2021, price: 17.5, rating: 4.3, pages: 232, description: "Why generosity is the most underrated skill in work, friendship and leadership." },
  ],
  children: [
    { title: "Pip and the Paper Moon", author: "Ellie Bramble", year: 2020, price: 11.0, rating: 4.8, pages: 48, featured: true, description: "When the moon goes missing, a small mouse named Pip folds a new one from paper and hangs it in the sky." },
    { title: "The Owl Who Counted Stars", author: "Benji Foster", year: 2018, price: 10.5, rating: 4.6, pages: 40, description: "A sleepy owl tries to count every star before sunrise, and learns that some things are too wonderful to count." },
    { title: "Mia's Marvelous Map", author: "Rosa Delgado", year: 2022, price: 12.0, rating: 4.7, pages: 56, description: "Mia draws a map of her neighbourhood and discovers that every street hides a tiny adventure." },
    { title: "Tiny Dragon, Big Sneeze", author: "Oscar Finch", year: 2023, price: 11.5, rating: 4.5, pages: 44, description: "A very small dragon with a very big sneeze accidentally lights every birthday candle in the kingdom." },
    { title: "Where the Whales Sing", author: "Ada Monroe", year: 2019, price: 12.5, rating: 4.6, pages: 52, description: "A lullaby journey beneath the waves, where a young whale finds the song that belongs only to her." },
  ],
};

/** Tiny deterministic PRNG so book sizes stay stable between builds. */
const seeded = (seed: number) => {
  let value = seed % 2147483647;
  if (value <= 0) value += 2147483646;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
};

const slugify = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const luminance = (hex: string) => {
  const value = Number.parseInt(hex.slice(1), 16);
  const r = (value >> 16) & 255;
  const g = (value >> 8) & 255;
  const b = value & 255;
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
};

const PAGE_DEPTH = 0.00011; // metres of thickness per printed page

const buildBook = (
  raw: RawBook,
  categoryId: CategoryId,
  coverStyle: CoverStyle,
  palette: [string, string, string, string],
  index: number,
): Book => {
  const random = seeded(index * 7919 + 17);
  const isChildren = categoryId === "children";
  const id = slugify(raw.title);
  const height = isChildren ? 0.25 + random() * 0.04 : 0.215 + random() * 0.06;
  const width = isChildren ? height * (0.92 + random() * 0.12) : height * (0.64 + random() * 0.06);
  const depth = isChildren ? 0.014 + random() * 0.006 : Math.max(0.022, raw.pages * PAGE_DEPTH + 0.006 + random() * 0.004);
  const [background, mid] = palette;

  return {
    id,
    title: raw.title,
    author: raw.author,
    category: categoryId,
    publicationYear: raw.year,
    description: raw.description,
    price: raw.price,
    rating: raw.rating,
    pages: raw.pages,
    coverImage: `/books/covers/${id}.jpg`,
    backCoverImage: `/books/backs/${id}.jpg`,
    spineImage: `/books/spines/${id}.jpg`,
    spineColor: luminance(background) < 0.4 ? background : mid,
    accentColor: palette[2],
    coverStyle,
    dimensions: {
      height: Number(height.toFixed(4)),
      width: Number(width.toFixed(4)),
      depth: Number(depth.toFixed(4)),
    },
    featured: Boolean(raw.featured),
  };
};

let runningIndex = 0;

export const books: Book[] = categories.flatMap((category) =>
  catalogue[category.id].map((raw, position) => {
    runningIndex += 1;
    return buildBook(
      raw,
      category.id,
      category.coverStyle,
      category.palettes[position % category.palettes.length],
      runningIndex,
    );
  }),
);

export const bookById = Object.fromEntries(books.map((book) => [book.id, book])) as Record<string, Book>;

export const booksByCategory = (categoryId: CategoryId | "all") =>
  categoryId === "all" ? books : books.filter((book) => book.category === categoryId);

/** Palette lookup used by the asset generator script. */
export const paletteForBook = (book: Book) => {
  const category = categories.find((entry) => entry.id === book.category)!;
  const position = books.filter((entry) => entry.category === book.category).indexOf(book);
  return category.palettes[position % category.palettes.length];
};
