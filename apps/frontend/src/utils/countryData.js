

// This replaces backend API calls for static dropdown data

export const COUNTRY_CODES = [
  { code: "+1", name: "USA/Canada" },
  { code: "+44", name: "UK" },
  { code: "+61", name: "Australia" },
  { code: "+81", name: "Japan" },
  { code: "+86", name: "China" },
  { code: "+91", name: "India" },
  { code: "+33", name: "France" },
  { code: "+49", name: "Germany" },
  { code: "+65", name: "Singapore" },
  { code: "+852", name: "Hong Kong" },
]

export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"]

export const NATIONALITIES = [
  "Indian",
  "American",
  "British",
  "Australian",
  "Canadian",
  "Chinese",
  "French",
  "German",
  "Japanese",
  "New Zealand",
  "Singaporean",
  "UAE",
  "European",
  "Asian",
  "African",
]

// Country to ISO2 code mapping
export const COUNTRY_TO_ISO2 = {
  India: "IN",
  USA: "US",
  UK: "GB",
  Canada: "CA",
  Australia: "AU",
  China: "CN",
  Japan: "JP",
  Singapore: "SG",
  UAE: "AE",
  Germany: "DE",
  France: "FR",
  "New Zealand": "NZ",
  "Hong Kong": "HK",
}

// States by country
export const STATES_BY_COUNTRY = {
  India: [
    "Maharashtra",
    "Karnataka",
    "Tamil Nadu",
    "Uttar Pradesh",
    "Gujarat",
    "Delhi",
    "West Bengal",
    "Kerala",
  ],
  USA: ["California", "Texas", "New York", "Florida", "Illinois"],
  UK: ["England", "Scotland", "Wales", "Northern Ireland"],
  Canada: ["Ontario", "Quebec", "British Columbia", "Alberta", "Manitoba"],
  Australia: ["New South Wales", "Victoria", "Queensland", "Western Australia"],
  China: ["Beijing", "Shanghai", "Guangdong", "Sichuan"],
  Japan: ["Tokyo", "Osaka", "Kyoto", "Hokkaido"],
  Singapore: ["Singapore"],
  UAE: ["Dubai", "Abu Dhabi", "Sharjah"],
  Germany: ["Bavaria", "Berlin", "Hamburg", "Hesse"],
  France: ["Île-de-France", "Provence-Alpes-Côte d'Azur", "Occitanie"],
  "New Zealand": ["Auckland", "Wellington", "Canterbury"],
  "Hong Kong": ["Hong Kong"],
}

// Cities by country and state
export const CITIES_BY_LOCATION = {
  // 🇮🇳 India
  "India|Maharashtra": ["Mumbai", "Pune", "Nagpur", "Nashik", "Aurangabad"],
  "India|Karnataka": ["Bangalore", "Mysore", "Mangalore", "Hubli"],
  "India|Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Salem"],
  "India|Uttar Pradesh": ["Lucknow", "Kanpur", "Agra", "Varanasi"],
  "India|Gujarat": ["Ahmedabad", "Surat", "Vadodara", "Rajkot"],
  "India|Delhi": ["New Delhi"],
  "India|West Bengal": ["Kolkata", "Howrah", "Durgapur"],
  "India|Kerala": ["Kochi", "Thiruvananthapuram", "Kozhikode"],

  // 🇺🇸 USA
  "USA|California": ["Los Angeles", "San Francisco", "San Diego", "Sacramento"],
  "USA|Texas": ["Houston", "Dallas", "Austin", "San Antonio"],
  "USA|New York": ["New York City", "Buffalo", "Rochester", "Albany"],
  "USA|Florida": ["Miami", "Orlando", "Tampa", "Jacksonville"],
  "USA|Illinois": ["Chicago", "Springfield", "Peoria"],

  // 🇬🇧 UK
  "UK|England": ["London", "Manchester", "Birmingham", "Leeds", "Bristol"],
  "UK|Scotland": ["Edinburgh", "Glasgow", "Aberdeen"],
  "UK|Wales": ["Cardiff", "Swansea", "Newport"],
  "UK|Northern Ireland": ["Belfast", "Derry"],

  // 🇨🇦 Canada
  "Canada|Ontario": ["Toronto", "Ottawa", "Hamilton", "London"],
  "Canada|Quebec": ["Montreal", "Quebec City", "Laval"],
  "Canada|British Columbia": ["Vancouver", "Victoria", "Surrey"],
  "Canada|Alberta": ["Calgary", "Edmonton", "Red Deer"],
  "Canada|Manitoba": ["Winnipeg", "Brandon"],

  // 🇦🇺 Australia
  "Australia|New South Wales": ["Sydney", "Newcastle", "Wollongong"],
  "Australia|Victoria": ["Melbourne", "Geelong", "Ballarat"],
  "Australia|Queensland": ["Brisbane", "Gold Coast", "Cairns"],
  "Australia|Western Australia": ["Perth", "Fremantle"],

  // 🇨🇳 China
  "China|Beijing": ["Beijing"],
  "China|Shanghai": ["Shanghai"],
  "China|Guangdong": ["Guangzhou", "Shenzhen", "Dongguan"],
  "China|Sichuan": ["Chengdu", "Mianyang"],

  // 🇯🇵 Japan
  "Japan|Tokyo": ["Tokyo", "Shibuya", "Shinjuku"],
  "Japan|Osaka": ["Osaka", "Sakai", "Higashiosaka"],
  "Japan|Kyoto": ["Kyoto", "Uji"],
  "Japan|Hokkaido": ["Sapporo", "Hakodate"],

  // 🇸🇬 Singapore
  "Singapore|Singapore": ["Singapore"],

  // 🇦🇪 UAE
  "UAE|Dubai": ["Dubai"],
  "UAE|Abu Dhabi": ["Abu Dhabi"],
  "UAE|Sharjah": ["Sharjah"],

  // 🇩🇪 Germany
  "Germany|Bavaria": ["Munich", "Nuremberg", "Augsburg"],
  "Germany|Berlin": ["Berlin"],
  "Germany|Hamburg": ["Hamburg"],
  "Germany|Hesse": ["Frankfurt", "Wiesbaden"],

  // 🇫🇷 France
  "France|Île-de-France": ["Paris", "Versailles"],
  "France|Provence-Alpes-Côte d'Azur": ["Marseille", "Nice", "Toulon"],
  "France|Occitanie": ["Toulouse", "Montpellier"],

  // 🇳🇿 New Zealand
  "New Zealand|Auckland": ["Auckland", "North Shore"],
  "New Zealand|Wellington": ["Wellington", "Lower Hutt"],
  "New Zealand|Canterbury": ["Christchurch", "Timaru"],

  // 🇭🇰 Hong Kong
  "Hong Kong|Hong Kong": ["Central", "Tsim Sha Tsui", "Causeway Bay"],
}

// Helper — Get cities for a given country and state
export const getCitiesForLocation = (country, state) => {
  const key = `${country}|${state}`
  return CITIES_BY_LOCATION[key] || [`${state} City`]
}

// Helper — Get all countries
export const getCountries = () => {
  return Object.keys(COUNTRY_TO_ISO2)
}
