import { useState, useMemo } from 'react';
import { AnimatePresence } from 'framer-motion';
import Header from '@/components/Header';
import StatsBar from '@/components/StatsBar';
import CategoryFilter from '@/components/CategoryFilter';
import IssueCard from '@/components/IssueCard';
import IssueDetail from '@/components/IssueDetail';
import ReportForm from '@/components/ReportForm';
import { mockIssues, type IssueCategory } from '@/lib/mockData';

const Index = () => {
  const [selectedCategory, setSelectedCategory] = useState<IssueCategory | 'all'>('all');
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  const filteredIssues = useMemo(
    () =>
      selectedCategory === 'all'
        ? mockIssues
        : mockIssues.filter((i) => i.category === selectedCategory),
    [selectedCategory]
  );

  const selectedIssue = mockIssues.find((i) => i.id === selectedIssueId);

  return (
    <div className="min-h-screen bg-background">
      <Header onReportClick={() => setReportOpen(true)} />

      <main className="container mx-auto px-4 py-6 max-w-2xl space-y-6">
        <AnimatePresence mode="wait">
          {selectedIssue ? (
            <IssueDetail
              key="detail"
              issue={selectedIssue}
              onBack={() => setSelectedIssueId(null)}
            />
          ) : (
            <>
              <StatsBar issues={mockIssues} />
              <CategoryFilter selected={selectedCategory} onSelect={setSelectedCategory} />
              <div className="space-y-4">
                {filteredIssues.map((issue) => (
                  <IssueCard key={issue.id} issue={issue} onClick={setSelectedIssueId} />
                ))}
                {filteredIssues.length === 0 && (
                  <div className="text-center py-12 text-muted-foreground">
                    <p className="text-lg font-heading font-semibold">No issues found</p>
                    <p className="text-sm mt-1">Try a different category or report a new issue</p>
                  </div>
                )}
              </div>
            </>
          )}
        </AnimatePresence>
      </main>

      <ReportForm open={reportOpen} onClose={() => setReportOpen(false)} />
    </div>
  );
};

export default Index;
