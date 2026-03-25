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
}

export const categoryLabels: Record<IssueCategory, string> = {
  sewage: 'Sewage',
  pothole: 'Pothole',
  streetlight: 'Street Light',
  water: 'Water Supply',
  waste: 'Waste',
  other: 'Other',
};

export const categoryIcons: Record<IssueCategory, string> = {
  sewage: '🚰',
  pothole: '🕳️',
  streetlight: '💡',
  water: '💧',
  waste: '🗑️',
  other: '📋',
};

export const statusColors: Record<IssueStatus, string> = {
  open: '#ef4444',
  'in-progress': '#f59e0b',
  resolved: '#22c55e',
};

export const mockIssues: Issue[] = [
  {
    id: '1',
    title: 'Major sewage burst on Samora Machel Ave',
    description: 'A large sewage pipe has burst near the intersection of Samora Machel Avenue and Julius Nyerere Way. Raw sewage is flooding the road and sidewalk, creating a serious health hazard for pedestrians and nearby residents. Multiple families have been affected.',
    category: 'sewage',
    status: 'open',
    photos: [],
    location: 'Samora Machel Ave, Harare CBD',
    lat: -17.8292,
    lng: 31.0522,
    author: 'Tendai M.',
    authorAvatar: 'TM',
    createdAt: '2 hours ago',
    upvotes: 24,
    downvotes: 1,
    comments: [
      { id: 'c1', author: 'Chipo K.', avatar: 'CK', text: 'I can confirm this. The smell is terrible and it\'s getting worse by the hour.', createdAt: '1 hour ago' },
      { id: 'c2', author: 'Farai P.', avatar: 'FP', text: 'We need to escalate this to Harare City Council immediately.', createdAt: '45 min ago' },
    ],
  },
  {
    id: '2',
    title: 'Dangerous pothole on Mutare Road',
    description: 'There is a massive pothole on the Harare-Mutare Highway near Ruwa turnoff. It is deep enough to cause serious damage to vehicles. Three cars have already had flat tires today. Very dangerous at night.',
    category: 'pothole',
    status: 'in-progress',
    photos: [],
    location: 'Harare-Mutare Rd, near Ruwa',
    lat: -17.8850,
    lng: 31.1750,
    author: 'Moses T.',
    authorAvatar: 'MT',
    createdAt: '5 hours ago',
    upvotes: 42,
    downvotes: 0,
    comments: [
      { id: 'c3', author: 'ZINARA Rep', avatar: 'ZR', text: 'Road maintenance team has been dispatched. ETA 3 hours.', createdAt: '3 hours ago' },
    ],
  },
  {
    id: '3',
    title: 'Street lights out along Chiremba Road',
    description: 'All the street lights on Chiremba Road between Hatfield and Msasa have been out for five nights now. It\'s extremely dark and unsafe. Several muggings reported in the area.',
    category: 'streetlight',
    status: 'open',
    photos: [],
    location: 'Chiremba Rd, Hatfield-Msasa',
    lat: -17.8450,
    lng: 31.0950,
    author: 'Rudo N.',
    authorAvatar: 'RN',
    createdAt: '1 day ago',
    upvotes: 18,
    downvotes: 2,
    comments: [],
  },
  {
    id: '4',
    title: 'No water supply in Budiriro',
    description: 'The entire Budiriro suburb has had no water for 4 days. No prior notice was given by the municipality. Residents are resorting to unsafe water sources. Children and elderly at risk.',
    category: 'water',
    status: 'open',
    photos: [],
    location: 'Budiriro, Harare',
    lat: -17.8700,
    lng: 30.9700,
    author: 'David C.',
    authorAvatar: 'DC',
    createdAt: '2 days ago',
    upvotes: 89,
    downvotes: 0,
    comments: [
      { id: 'c4', author: 'Nyasha B.', avatar: 'NB', text: 'Same situation here. We have a baby and desperately need clean water.', createdAt: '1 day ago' },
      { id: 'c5', author: 'Tapiwa S.', avatar: 'TS', text: 'I heard the main pipe from Morton Jaffray burst near Warren Park.', createdAt: '20 hours ago' },
    ],
  },
  {
    id: '5',
    title: 'Illegal dumping at Mukuvisi River',
    description: 'Large amounts of industrial waste have been illegally dumped along Mukuvisi River near Queensdale. It\'s blocking the waterway and polluting the river downstream. This affects communities in Mabvuku and Tafara.',
    category: 'waste',
    status: 'resolved',
    photos: [],
    location: 'Mukuvisi River, Queensdale',
    lat: -17.8350,
    lng: 31.1100,
    author: 'Grace Z.',
    authorAvatar: 'GZ',
    createdAt: '5 days ago',
    upvotes: 31,
    downvotes: 3,
    comments: [
      { id: 'c6', author: 'EMA Officer', avatar: 'EO', text: 'Cleanup crew completed the work. The polluter has been identified and fined. Thank you for reporting!', createdAt: '1 day ago' },
    ],
  },
  {
    id: '6',
    title: 'Burst water main flooding Borrowdale Road',
    description: 'A major water main has burst near Sam Levy\'s Village on Borrowdale Road. Water has been gushing for hours, flooding the road and nearby properties. Traffic is heavily affected.',
    category: 'water',
    status: 'in-progress',
    photos: [],
    location: 'Borrowdale Rd, near Sam Levy\'s',
    lat: -17.7850,
    lng: 31.0750,
    author: 'Tatenda H.',
    authorAvatar: 'TH',
    createdAt: '6 hours ago',
    upvotes: 37,
    downvotes: 1,
    comments: [
      { id: 'c7', author: 'Harare Water', avatar: 'HW', text: 'Team is on site. Repair expected to take 4-6 hours.', createdAt: '4 hours ago' },
    ],
  },
  {
    id: '7',
    title: 'Collapsed road in Mbare',
    description: 'A section of the road near Mbare Musika has collapsed, creating a sinkhole approximately 3 meters wide. Extremely dangerous for pedestrians and vehicles.',
    category: 'pothole',
    status: 'open',
    photos: [],
    location: 'Near Mbare Musika, Harare',
    lat: -17.8550,
    lng: 31.0350,
    author: 'Simba R.',
    authorAvatar: 'SR',
    createdAt: '8 hours ago',
    upvotes: 56,
    downvotes: 0,
    comments: [
      { id: 'c8', author: 'Kudzi M.', avatar: 'KM', text: 'This is extremely dangerous! A kombi almost fell in this morning.', createdAt: '6 hours ago' },
    ],
  },
];
