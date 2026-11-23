export type IssueCategory = 'sewage' | 'pothole' | 'streetlight' | 'water' | 'waste' | 'other';
export type IssueStatus = 'open' | 'in-progress' | 'resolved';

export interface Comment {
  id: string;
  author: string;
  avatar: string;
  text: string;
  createdAt: string;
}

export interface GeoPhoto {
  url: string;
  lat: number;
  lng: number;
  timestamp: string;
}

export interface Issue {
  id: string;
  title: string;
  description: string;
  category: IssueCategory;
  status: IssueStatus;
  photos: GeoPhoto[];
  location: string;
  lat: number;
  lng: number;
  author: string;
  authorAvatar: string;
  createdAt: string;
  upvotes: number;
  downvotes: number;
  comments: Comment[];
  city: string;
  country: string;
  isDemo?: boolean;
}

export const categoryLabels: Record<IssueCategory, string> = {
  sewage: 'Sewage',
  pothole: 'Pothole',
  streetlight: 'Street Light',
  water: 'Water Supply',
  waste: 'Waste',
  other: 'Other',
};

export const statusColors: Record<IssueStatus, string> = {
  open: '#ef4444',
  'in-progress': '#f59e0b',
  resolved: '#22c55e',
};

// Demo issue templates that get placed in whichever city the user selects
interface DemoTemplate {
  titleTemplate: string;
  descriptionTemplate: string;
  category: IssueCategory;
  status: IssueStatus;
  author: string;
  authorAvatar: string;
  createdAt: string;
  upvotes: number;
  downvotes: number;
  comments: Comment[];
  latOffset: number;
  lngOffset: number;
  photoFile: string;
  photoTimestamp: string;
  /** Where the demo report is tagged. `{road}` comes from the city's road list. */
  locationTemplate: string;
}

const demoTemplates: DemoTemplate[] = [
  {
    titleTemplate: 'Major sewage burst on {road}',
    descriptionTemplate:
      'A large sewage pipe has burst near the main road in {city}. Raw sewage is flooding the road and sidewalk, creating a serious health hazard. Multiple families affected. This is a demo concern to show how Civic Pulse works.',
    category: 'sewage',
    status: 'open',
    author: 'Demo User A',
    authorAvatar: 'DA',
    createdAt: '2 hours ago',
    upvotes: 24,
    downvotes: 1,
    comments: [
      { id: 'dc1', author: 'Community Member', avatar: 'CM', text: 'I can confirm this. The smell is terrible and getting worse.', createdAt: '1 hour ago' },
      { id: 'dc2', author: 'Local Resident', avatar: 'LR', text: 'We need to escalate this to the city council immediately.', createdAt: '45 min ago' },
    ],
    latOffset: 0.002,
    lngOffset: 0.003,
    photoFile: 'sewage.jpg',
    photoTimestamp: '2 hours ago',
    locationTemplate: '{road}, {city}',
  },
  {
    titleTemplate: 'Dangerous pothole on highway near {city}',
    descriptionTemplate:
      'There is a massive pothole on the main highway near {city}. It is deep enough to cause serious damage to vehicles. Three cars have already had flat tires today. Very dangerous at night. This is a demo report.',
    category: 'pothole',
    status: 'in-progress',
    author: 'Demo User B',
    authorAvatar: 'DB',
    createdAt: '5 hours ago',
    upvotes: 42,
    downvotes: 0,
    comments: [
      { id: 'dc3', author: 'Roads Dept', avatar: 'RD', text: 'Road maintenance team has been dispatched. ETA 3 hours.', createdAt: '3 hours ago' },
    ],
    latOffset: -0.004,
    lngOffset: 0.005,
    photoFile: 'pothole.jpg',
    photoTimestamp: '5 hours ago',
    locationTemplate: '{road} flyover, {city}',
  },
  {
    titleTemplate: 'Street lights out in {city} central area',
    descriptionTemplate:
      "All street lights in the central area of {city} have been out for five nights. It's extremely dark and unsafe. Several incidents reported. This is a demo report showing how Civic Pulse tracks issues.",
    category: 'streetlight',
    status: 'open',
    author: 'Demo User C',
    authorAvatar: 'DC',
    createdAt: '1 day ago',
    upvotes: 18,
    downvotes: 2,
    comments: [],
    latOffset: 0.005,
    lngOffset: -0.003,
    photoFile: 'streetlight.jpg',
    photoTimestamp: '1 day ago',
    locationTemplate: '{road}, {city} central',
  },
  {
    titleTemplate: 'No water supply in {city} suburbs',
    descriptionTemplate:
      'The suburban area of {city} has had no water for 4 days. No prior notice was given by the municipality. Residents are resorting to unsafe water sources. This is a demo report to illustrate the app.',
    category: 'water',
    status: 'open',
    author: 'Demo User D',
    authorAvatar: 'DD',
    createdAt: '2 days ago',
    upvotes: 89,
    downvotes: 0,
    comments: [
      { id: 'dc4', author: 'Concerned Parent', avatar: 'CP', text: 'We have a baby and desperately need clean water.', createdAt: '1 day ago' },
      { id: 'dc5', author: 'Neighbor', avatar: 'NB', text: 'I heard the main pipe burst near the water treatment plant.', createdAt: '20 hours ago' },
    ],
    latOffset: -0.006,
    lngOffset: -0.004,
    photoFile: 'water-supply.jpg',
    photoTimestamp: '2 days ago',
    locationTemplate: '{road}, {city}',
  },
  {
    titleTemplate: 'Illegal dumping near {city} river',
    descriptionTemplate:
      "Large amounts of waste have been illegally dumped along the river near {city}. It's blocking the waterway and polluting the river downstream. This demo report shows how resolved issues are tracked.",
    category: 'waste',
    status: 'resolved',
    author: 'Demo User E',
    authorAvatar: 'DE',
    createdAt: '5 days ago',
    upvotes: 31,
    downvotes: 3,
    comments: [
      { id: 'dc6', author: 'Environment Officer', avatar: 'EO', text: 'Cleanup crew completed the work. The polluter has been identified and fined. Thank you for reporting!', createdAt: '1 day ago' },
    ],
    latOffset: 0.003,
    lngOffset: 0.006,
    photoFile: 'waste.jpg',
    photoTimestamp: '5 days ago',
    locationTemplate: '{road} river bank, {city}',
  },
  {
    titleTemplate: 'Burst water main flooding {city} road',
    descriptionTemplate:
      'A major water main has burst on a busy road in {city}. Water has been gushing for hours, flooding the road and nearby properties. Traffic is heavily affected. This is a demo report.',
    category: 'water',
    status: 'in-progress',
    author: 'Demo User F',
    authorAvatar: 'DF',
    createdAt: '6 hours ago',
    upvotes: 37,
    downvotes: 1,
    comments: [
      { id: 'dc7', author: 'Water Authority', avatar: 'WA', text: 'Team is on site. Repair expected to take 4-6 hours.', createdAt: '4 hours ago' },
    ],
    latOffset: -0.003,
    lngOffset: 0.002,
    photoFile: 'water-main.jpg',
    photoTimestamp: '6 hours ago',
    locationTemplate: '{road}, {city}',
  },
  {
    titleTemplate: 'Collapsed road section in {city}',
    descriptionTemplate:
      'A section of the road near the main market in {city} has collapsed, creating a sinkhole approximately 3 meters wide. Extremely dangerous for pedestrians and vehicles. This is a demo report.',
    category: 'pothole',
    status: 'open',
    author: 'Demo User G',
    authorAvatar: 'DG',
    createdAt: '8 hours ago',
    upvotes: 56,
    downvotes: 0,
    comments: [
      { id: 'dc8', author: 'Commuter', avatar: 'CO', text: 'This is extremely dangerous! A bus almost fell in this morning.', createdAt: '6 hours ago' },
    ],
    latOffset: 0.006,
    lngOffset: -0.002,
    photoFile: 'sinkhole.jpg',
    photoTimestamp: '8 hours ago',
    locationTemplate: '{road}, {city}',
  },
];

// Every demo report gets its own street so the feed and the map read like a
// real city instead of seven copies of the same address. The first entry is
// also the "main" road used by headline templates.
const cityRoads: Record<string, string[]> = {
  Harare: [
    'Samora Machel Ave',
    'Julius Nyerere Way',
    'Robert Mugabe Rd',
    'Kwame Nkrumah Ave',
    'Chinhoyi St',
    'Borrowdale Rd',
    'Harare St',
  ],
  Bulawayo: [
    'Robert Mugabe Way',
    'Joshua Nkomo St',
    'Fife St',
    'Main St',
    'Lobengula St',
    '8th Ave',
    'Khami Rd',
  ],
  Johannesburg: [
    'Commissioner St',
    'Main Reef Rd',
    'Rissik St',
    'Jeppe St',
    'Bree St',
    'Oxford Rd',
    'Empire Rd',
  ],
  'Cape Town': [
    'Long St',
    'Adderley St',
    'Buitengracht St',
    'Kloof St',
    'Main Rd',
    'Strand St',
    'Loop St',
  ],
  Nairobi: [
    'Kenyatta Ave',
    'Moi Ave',
    'Haile Selassie Ave',
    'Kimathi St',
    'Ngong Rd',
    'Tom Mboya St',
    'Waiyaki Way',
  ],
  Lagos: [
    'Broad St',
    'Marina Rd',
    'Awolowo Rd',
    'Ikorodu Rd',
    'Allen Ave',
    'Ogunlana Dr',
    'Herbert Macaulay Way',
  ],
  Accra: [
    'Independence Ave',
    'Oxford St',
    'Ring Rd',
    'Liberation Rd',
    'Kwame Nkrumah Ave',
    'High St',
    'Spintex Rd',
  ],
  'Dar es Salaam': [
    'Ali Hassan Mwinyi Rd',
    'Samora Ave',
    'Nkrumah St',
    'Bagamoyo Rd',
    'Msasani Rd',
    'Morogoro Rd',
    'Bibi Titi Mohammed St',
  ],
  Kampala: [
    'Kampala Rd',
    'Jinja Rd',
    'Entebbe Rd',
    'Nkrumah Rd',
    'Kimathi Ave',
    'Ben Kiwanuka St',
    'Ggaba Rd',
  ],
  Lusaka: [
    'Cairo Rd',
    'Great East Rd',
    'Independence Ave',
    'Kafue Rd',
    'Addis Ababa Dr',
    'Church Rd',
    'Mumbwa Rd',
  ],
  Cairo: [
    'Tahrir St',
    'Corniche El Nil',
    'Ramses St',
    'El Muizz St',
    'Salah Salem St',
    'Giza St',
    'Qasr El Nil St',
  ],
  Casablanca: [
    'Boulevard Mohammed V',
    'Boulevard Hassan II',
    'Avenue des FAR',
    'Rue Ibn Batouta',
    'Boulevard Zerktouni',
    'Avenue Lalla Yacout',
    'Rue de la Liberté',
  ],
  'Addis Ababa': [
    'Bole Rd',
    'Meskel Ave',
    'Churchill Ave',
    'Africa Ave',
    'Entoto Rd',
    'Haile Gebrselassie St',
    'Piassa St',
  ],
  Kigali: [
    'KN 3 Ave',
    'KN 4 Ave',
    'KG 11 Ave',
    'Nyarugenge Rd',
    'Gikondo Rd',
    'Remera Rd',
    'Kimironko Rd',
  ],
  Dakar: [
    'Avenue Cheikh Anta Diop',
    'Boulevard de la Corniche',
    'Rue Carnot',
    'Avenue Léopold Sédar Senghor',
    'Rue de Thiong',
    'Avenue Pompidou',
    'Route de Ouakam',
  ],
};

const fallbackRoads = [
  'Main Rd',
  'Market St',
  'Station Rd',
  'Church St',
  'Park Ave',
  'Riverside Dr',
  'High St',
];

export function getDemoIssuesForCity(cityName: string, countryName: string, lat: number, lng: number): Issue[] {
  const roads = cityRoads[cityName] ?? fallbackRoads;
  return demoTemplates.map((t, i) => {
    const issueLat = lat + t.latOffset;
    const issueLng = lng + t.lngOffset;
    const road = roads[i % roads.length];

    return {
      id: `demo-${cityName.toLowerCase().replace(/\s/g, '-')}-${i + 1}`,
      title: t.titleTemplate.replace('{road}', road).replace('{city}', cityName),
      description: t.descriptionTemplate.replace(/\{city\}/g, cityName),
      category: t.category,
      status: t.status,
      photos: [
        {
          url: `${import.meta.env.BASE_URL}reports/${t.photoFile}`,
          lat: issueLat + 0.0002,
          lng: issueLng - 0.0002,
          timestamp: t.photoTimestamp,
        },
      ],
      location: t.locationTemplate.replace(/\{road\}/g, road).replace(/\{city\}/g, cityName),
      lat: issueLat,
      lng: issueLng,
      author: t.author,
      authorAvatar: t.authorAvatar,
      createdAt: t.createdAt,
      upvotes: t.upvotes,
      downvotes: t.downvotes,
      comments: t.comments,
      city: cityName,
      country: countryName,
      isDemo: true,
    };
  });
}

// Keep backward compat - default Harare issues
export const mockIssues: Issue[] = getDemoIssuesForCity('Harare', 'Zimbabwe', -17.83, 31.05);
