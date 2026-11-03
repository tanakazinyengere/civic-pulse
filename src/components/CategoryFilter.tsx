import { type IssueCategory, categoryLabels } from '@/lib/mockData';
import CategoryIcon from '@/components/CategoryIcon';

interface CategoryFilterProps {
  selected: IssueCategory | 'all';
  onSelect: (cat: IssueCategory | 'all') => void;
}

const categories: (IssueCategory | 'all')[] = ['all', 'sewage', 'pothole', 'streetlight', 'water', 'waste', 'other'];

const CategoryFilter = ({ selected, onSelect }: CategoryFilterProps) => {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
      {categories.map((cat) => (
        <button
          key={cat}
          onClick={() => onSelect(cat)}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-150
            ${selected === cat
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'bg-card text-muted-foreground border hover:bg-secondary'
            }`}
        >
          <CategoryIcon category={cat} className="w-4 h-4" />
          <span>{cat === 'all' ? 'All Issues' : categoryLabels[cat]}</span>
        </button>
      ))}
    </div>
  );
};

export default CategoryFilter;
