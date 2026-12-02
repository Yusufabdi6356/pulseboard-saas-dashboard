// Word lists for fictional people and companies. Names are combined at random,
// so any match with a real person or business is a coincidence.

export const FIRST_NAMES = [
  "Ada", "Amara", "Anton", "Bea", "Bram", "Camila", "Cyrus", "Dalia", "Dev", "Elif",
  "Emeka", "Freya", "Gideon", "Hana", "Idris", "Ines", "Jonah", "Kai", "Lena", "Luca",
  "Mae", "Malik", "Mira", "Nadia", "Nico", "Noor", "Olu", "Pia", "Quinn", "Rafael",
  "Rina", "Sami", "Saoirse", "Tariq", "Thea", "Uma", "Vera", "Wes", "Yara", "Zane",
  "Aiko", "Bodhi", "Clara", "Darius", "Esme", "Femi", "Greta", "Hugo", "Iris", "Jules",
];

export const LAST_NAMES = [
  "Abara", "Bergstrom", "Castell", "Delacroix", "Eze", "Fenwick", "Galloway", "Haddad",
  "Iversen", "Jaramillo", "Kowalczyk", "Lindqvist", "Mbeki", "Navarro", "Okafor",
  "Petrova", "Quiroga", "Rahimi", "Sandoval", "Tanaka", "Ueda", "Valdez", "Whitlock",
  "Xu", "Yilmaz", "Zielinski", "Achterberg", "Brennan", "Chaudhry", "Dossou", "Ekström",
  "Ferreira", "Grünwald", "Hollis", "Ishikawa", "Jovanovic", "Kearney", "Lachance",
  "Moreau", "Nakamura", "Osei", "Pereira", "Rasmussen", "Sorensen", "Trinh", "Varga",
];

export const COMPANY_FIRST = [
  "Amber", "Birch", "Brass", "Cedar", "Copper", "Driftwood", "Elm", "Fable", "Fern",
  "Granite", "Harbor", "Heron", "Indigo", "Juniper", "Kestrel", "Lantern", "Linden",
  "Maple", "Meadow", "Nimbus", "North", "Oak", "Orchard", "Pebble", "Pine", "Quarry",
  "Riverbend", "Saltmarsh", "Sparrow", "Stone", "Tidal", "Umber", "Vale", "Willow",
  "Wren", "Yarrow", "Zephyr", "Bluebell", "Clover", "Foxglove",
];

export const COMPANY_SECOND = [
  "Dental", "Physio", "Studio", "Fitness", "Salon", "Tutoring", "Clinic", "Yoga",
  "Barbers", "Vets", "Legal", "Accounting", "Coaching", "Pilates", "Optometry",
  "Massage", "Music School", "Climbing", "Counselling", "Photography",
];

export const COUNTRIES = [
  { code: "US", name: "United States", weight: 34 },
  { code: "GB", name: "United Kingdom", weight: 14 },
  { code: "CA", name: "Canada", weight: 10 },
  { code: "DE", name: "Germany", weight: 9 },
  { code: "AU", name: "Australia", weight: 8 },
  { code: "NL", name: "Netherlands", weight: 6 },
  { code: "IE", name: "Ireland", weight: 5 },
  { code: "SE", name: "Sweden", weight: 5 },
  { code: "NZ", name: "New Zealand", weight: 4 },
  { code: "ZA", name: "South Africa", weight: 5 },
] as const;
