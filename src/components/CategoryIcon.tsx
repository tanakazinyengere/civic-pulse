import {
  ClipboardList,
  Droplet,
  LayoutGrid,
  Lightbulb,
  TrafficCone,
  Trash2,
  Waves,
  type LucideIcon,
} from 'lucide-react';
import type { IssueCategory } from '@/lib/mockData';

export const categoryIconMap: Record<IssueCategory | 'all', LucideIcon> = {
  all: LayoutGrid,
  sewage: Waves,
  pothole: TrafficCone,
  streetlight: Lightbulb,
  water: Droplet,
  waste: Trash2,
  other: ClipboardList,
};

interface CategoryIconProps {
  category: IssueCategory | 'all';
  className?: string;
}

const CategoryIcon = ({ category, className = 'w-4 h-4' }: CategoryIconProps) => {
  const Icon = categoryIconMap[category] ?? ClipboardList;
  return <Icon className={className} aria-hidden="true" />;
};

export default CategoryIcon;
