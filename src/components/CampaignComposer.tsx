import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, Megaphone, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';
import { CAMPAIGN_CATEGORIES, categoryLabel, type Campaign } from '@/lib/community';
import type { Organisation } from '@/lib/organisations';

interface CampaignComposerProps {
  open: boolean;
  onClose: () => void;
  organisations: Organisation[];
  defaultOrganisationId?: string;
  onCreated?: (campaign: Campaign) => void;
}

const inputClass =
  'h-11 w-full rounded-xl border border-border/70 bg-background px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary/50 focus:ring-2 focus:ring-primary/15';

const CampaignComposer = ({
  open,
  onClose,
  organisations,
  defaultOrganisationId,
  onCreated,
}: CampaignComposerProps) => {
  const [organisationId, setOrganisationId] = useState(defaultOrganisationId ?? organisations[0]?.id ?? '');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>(CAMPAIGN_CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [city, setCity] = useState('');
  const [startsAt, setStartsAt] = useState('');
  const [endsAt, setEndsAt] = useState('');
  const [objectives, setObjectives] = useState('');
  const [volunteerNeeds, setVolunteerNeeds] = useState('');
  const [status, setStatus] = useState<'draft' | 'published'>('published');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setOrganisationId(defaultOrganisationId ?? organisations[0]?.id ?? '');
  }, [open, defaultOrganisationId, organisations]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!organisationId) {
      toast.error('Create an organisation page before starting a campaign.');
      return;
    }
    if (!title.trim()) {
      toast.error('Give the campaign a title.');
      return;
    }

    setSaving(true);
    try {
      const { campaign } = await api.campaigns.create({
        organisationId,
        title: title.trim(),
        category,
        description: description.trim(),
        city: city.trim(),
        startsAt: startsAt || null,
        endsAt: endsAt || null,
        objectives: objectives.trim(),
        volunteerNeeds: volunteerNeeds.trim(),
        status,
      });
      toast.success(status === 'draft' ? 'Campaign saved as a draft.' : 'Campaign published.');
      setTitle('');
      setDescription('');
      setObjectives('');
      setVolunteerNeeds('');
      setStartsAt('');
      setEndsAt('');
      onCreated?.(campaign as Campaign);
      onClose();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not create the campaign.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[9999] flex items-end justify-center bg-foreground/50 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            onClick={(event) => event.stopPropagation()}
            className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-[1.75rem] border bg-card shadow-xl sm:rounded-[1.75rem]"
          >
            <div className="flex items-center justify-between border-b px-5 py-4">
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Megaphone className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="font-heading text-base font-bold text-foreground">Start a campaign</h2>
                  <p className="text-[11px] text-muted-foreground">Organise community action around an issue.</p>
                </div>
              </div>
              <button onClick={onClose} className="text-muted-foreground hover:text-foreground" aria-label="Close">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={submit} className="flex-1 space-y-3 overflow-y-auto p-5">
              <label className="block text-xs font-semibold text-foreground">
                Organisation
                <select
                  value={organisationId}
                  onChange={(event) => setOrganisationId(event.target.value)}
                  className={`${inputClass} mt-1`}
                  required
                >
                  {organisations.map((organisation) => (
                    <option key={organisation.id} value={organisation.id}>
                      {organisation.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-xs font-semibold text-foreground">
                Campaign title
                <input
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="e.g. Clean the Mukuvisi riverbank"
                  className={`${inputClass} mt-1`}
                  maxLength={160}
                  required
                />
              </label>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-xs font-semibold text-foreground">
                  Category
                  <select
                    value={category}
                    onChange={(event) => setCategory(event.target.value)}
                    className={`${inputClass} mt-1`}
                  >
                    {CAMPAIGN_CATEGORIES.map((item) => (
                      <option key={item} value={item}>
                        {categoryLabel(item)}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-xs font-semibold text-foreground">
                  City
                  <input
                    value={city}
                    onChange={(event) => setCity(event.target.value)}
                    placeholder="Harare"
                    className={`${inputClass} mt-1`}
                  />
                </label>
              </div>

              <label className="block text-xs font-semibold text-foreground">
                What is this campaign about?
                <textarea
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  rows={3}
                  placeholder="Describe the problem and the change you want to see."
                  className="mt-1 w-full rounded-xl border border-border/70 bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
                />
              </label>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-xs font-semibold text-foreground">
                  Starts
                  <input
                    type="date"
                    value={startsAt}
                    onChange={(event) => setStartsAt(event.target.value)}
                    className={`${inputClass} mt-1`}
                  />
                </label>
                <label className="block text-xs font-semibold text-foreground">
                  Ends
                  <input
                    type="date"
                    value={endsAt}
                    onChange={(event) => setEndsAt(event.target.value)}
                    className={`${inputClass} mt-1`}
                  />
                </label>
              </div>

              <label className="block text-xs font-semibold text-foreground">
                Objectives
                <textarea
                  value={objectives}
                  onChange={(event) => setObjectives(event.target.value)}
                  rows={2}
                  placeholder="What will success look like?"
                  className="mt-1 w-full rounded-xl border border-border/70 bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
                />
              </label>

              <label className="block text-xs font-semibold text-foreground">
                Volunteers and resources needed
                <textarea
                  value={volunteerNeeds}
                  onChange={(event) => setVolunteerNeeds(event.target.value)}
                  rows={2}
                  placeholder="e.g. 20 volunteers, gloves, refuse bags, a truck."
                  className="mt-1 w-full rounded-xl border border-border/70 bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
                />
              </label>

              <label className="block text-xs font-semibold text-foreground">
                Publishing
                <select
                  value={status}
                  onChange={(event) => setStatus(event.target.value === 'draft' ? 'draft' : 'published')}
                  className={`${inputClass} mt-1`}
                >
                  <option value="published">Publish now</option>
                  <option value="draft">Save as draft</option>
                </select>
              </label>

              <div className="flex gap-2 pt-1">
                <Button type="button" variant="outline" onClick={onClose} className="h-11 flex-1 rounded-xl">
                  Cancel
                </Button>
                <Button type="submit" disabled={saving} className="h-11 flex-1 rounded-xl font-semibold">
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Create campaign'}
                </Button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CampaignComposer;
