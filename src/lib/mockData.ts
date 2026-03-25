export type IssueCategory = 'sewage' | 'pothole' | 'streetlight' | 'water' | 'waste' | 'other';
export type IssueStatus = 'open' | 'in-progress' | 'resolved';

export interface Comment {
  id: string;
  author: string;
  avatar: string;
  text: string;
  createdAt: string;
}

export interface Issue {
  id: string;
  title: string;
  description: string;
  category: IssueCategory;
  status: IssueStatus;
  imageUrl: string;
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

export const mockIssues: Issue[] = [
  {
    id: '1',
    title: 'Major sewage burst on Oak Street',
    description: 'A large sewage pipe has burst near the intersection of Oak Street and Main Avenue. Sewage water is flooding the road and sidewalk. This is a health hazard and needs immediate attention. Multiple residents have been affected.',
    category: 'sewage',
    status: 'open',
    imageUrl: '',
    location: '42 Oak Street, Downtown',
    lat: -26.2041,
    lng: 28.0473,
    author: 'Sarah M.',
    authorAvatar: 'SM',
    createdAt: '2 hours ago',
    upvotes: 24,
    downvotes: 1,
    comments: [
      { id: 'c1', author: 'James K.', avatar: 'JK', text: 'I can confirm this. The smell is terrible and it\'s been getting worse.', createdAt: '1 hour ago' },
      { id: 'c2', author: 'Linda P.', avatar: 'LP', text: 'We need to escalate this to the municipality immediately.', createdAt: '45 min ago' },
    ],
  },
  {
    id: '2',
    title: 'Dangerous pothole on Highway 7',
    description: 'There is a massive pothole on Highway 7 near the Greenfield exit. It is deep enough to cause serious damage to vehicles. Two cars have already had flat tires today.',
    category: 'pothole',
    status: 'in-progress',
    imageUrl: '',
    location: 'Highway 7, Greenfield Exit',
    lat: -26.1950,
    lng: 28.0340,
    author: 'Mike T.',
    authorAvatar: 'MT',
    createdAt: '5 hours ago',
    upvotes: 42,
    downvotes: 0,
    comments: [
      { id: 'c3', author: 'Council Rep', avatar: 'CR', text: 'Municipal team has been dispatched. ETA 2 hours.', createdAt: '3 hours ago' },
    ],
  },
  {
    id: '3',
    title: 'Street lights out on Elm Drive',
    description: 'All the street lights on Elm Drive between 5th and 8th Avenue have been out for three nights now. It\'s very dark and unsafe for pedestrians.',
    category: 'streetlight',
    status: 'open',
    imageUrl: '',
    location: 'Elm Drive, 5th-8th Ave',
    lat: -26.2100,
    lng: 28.0550,
    author: 'Priya R.',
    authorAvatar: 'PR',
    createdAt: '1 day ago',
    upvotes: 18,
    downvotes: 2,
    comments: [],
  },
  {
    id: '4',
    title: 'No water supply in Westview',
    description: 'The entire Westview neighborhood has had no water for 36 hours. No prior notice was given by the municipality.',
    category: 'water',
    status: 'open',
    imageUrl: '',
    location: 'Westview Suburb',
    lat: -26.2200,
    lng: 28.0200,
    author: 'David N.',
    authorAvatar: 'DN',
    createdAt: '1 day ago',
    upvotes: 67,
    downvotes: 0,
    comments: [
      { id: 'c4', author: 'Anna B.', avatar: 'AB', text: 'Same here, we have a newborn and really need water.', createdAt: '20 hours ago' },
      { id: 'c5', author: 'Tom S.', avatar: 'TS', text: 'I heard the main pipe burst near the reservoir.', createdAt: '18 hours ago' },
    ],
  },
  {
    id: '5',
    title: 'Illegal dumping at River Park',
    description: 'Large amounts of construction waste have been illegally dumped at River Park near the bridge. It\'s blocking the walking path and polluting the river.',
    category: 'waste',
    status: 'resolved',
    imageUrl: '',
    location: 'River Park, near Bridge',
    lat: -26.1880,
    lng: 28.0600,
    author: 'Grace L.',
    authorAvatar: 'GL',
    createdAt: '3 days ago',
    upvotes: 31,
    downvotes: 3,
    comments: [
      { id: 'c6', author: 'Council Rep', avatar: 'CR', text: 'Cleanup crew completed the work. Thank you for reporting!', createdAt: '1 day ago' },
    ],
  },
];
