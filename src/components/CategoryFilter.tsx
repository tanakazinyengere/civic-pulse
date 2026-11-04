import { type IssueCategory } from '@/lib/mockData';
import CategoryIcon from '@/components/CategoryIcon';
import { useLanguage } from '@/contexts/LanguageContext';

interface CategoryFilterProps {
  selected: IssueCategory | 'all';
  onSelect: (cat: IssueCategory | 'all') => void;
}

const categories: (IssueCategory | 'all')[] = [
  'all',
  'sewage',
  'pothole',
  'streetlight',
  'water',
  'waste',
  'other',
];

const CategoryFilter = ({ selected, onSelect }: CategoryFilterProps) => {
  const { t } = useLanguage();

  return (
    <div className="scrollbar-hide -mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
      {categories.map((cat) => (
        <button
          key={cat}
          onClick={() => onSelect(cat)}
          className={`flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-2 text-xs font-medium transition-all duration-150 ${
            selected === cat
              ? 'border-primary bg-primary text-primary-foreground shadow-sm'
              : 'border-border bg-card text-muted-foreground hover:bg-secondary'
          }`}
          aria-pressed={selected === cat}
        >
          <CategoryIcon category={cat} className="h-3.5 w-3.5" />
          <span>{cat === 'all' ? t('category.all') : t(`category.${cat}`)}</span>
        </button>
      ))}
    </div>
  );
};

export default CategoryFilter;
