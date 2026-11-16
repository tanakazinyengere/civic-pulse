import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarPlus, Loader2, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';
import { CAMPAIGN_CATEGORIES, categoryLabel, type CampaignEvent } from '@/lib/community';
import type { Organisation } from '@/lib/organisations';

interface EventComposerProps {
  open: boolean;
  onClose: () => void;
  organisations: Organisation[];
  defaultOrganisationId?: string;
  defaultCampaignId?: string;
  campaigns?: { id: string; title: string }[];
  onCreated?: (event: CampaignEvent) => void;
}

const inputClass =
  'h-11 w-full rounded-xl border border-border/70 bg-background px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary/50 focus:ring-2 focus:ring-primary/15';

const textareaClass =
  'w-full rounded-xl border border-border/70 bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary/50 focus:ring-2 focus:ring-primary/15';

const EventComposer = ({
  open,
  onClose,
  organisations,
  defaultOrganisationId,
  defaultCampaignId,
  campaigns = [],
  onCreated,
}: EventComposerProps) => {
  const [organisationId, setOrganisationId] = useState(defaultOrganisationId ?? organisations[0]?.id ?? '');
  const [campaignId, setCampaignId] = useState(defaultCampaignId ?? '');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>(CAMPAIGN_CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [venue, setVenue] = useState('');
  const [city, setCity] = useState('');
  const [startsAt, setStartsAt] = useState('');
  const [endsAt, setEndsAt] = useState('');
  const [capacity, setCapacity] = useState('');
  const [deadline, setDeadline] = useState('');
  const [isOnline, setIsOnline] = useState(false);
  const [onlineUrl, setOnlineUrl] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setOrganisationId(defaultOrganisationId ?? organisations[0]?.id ?? '');
    setCampaignId(defaultCampaignId ?? '');
  }, [open, defaultOrganisationId, defaultCampaignId, organisations]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!organisationId) {
      toast.error('Create an organisation page before hosting an event.');
      return;
    }
    if (!title.trim()) {
      toast.error('Give the event a title.');
      return;
    }
    if (!startsAt) {
      toast.error('Choose when the event starts.');
      return;
    }

    setSaving(true);
    try {
      const { event: created } = await api.events.create({
        organisationId,
        campaignId: campaignId || null,
        title: title.trim(),
        category,
        description: description.trim(),
        venue: venue.trim(),
        city: city.trim(),
        startsAt,
        endsAt: endsAt || null,
        capacity: capacity ? Number(capacity) : null,
        registrationDeadline: deadline || null,
        isOnline,
        onlineUrl: isOnline ? onlineUrl.trim() : '',
        status: 'scheduled',
      });
      toast.success('Event scheduled.');
      setTitle('');
      setDescription('');
      setVenue('');
      setStartsAt('');
      setEndsAt('');
      setCapacity('');
      onCreated?.(created as CampaignEvent);
      onClose();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not create the event.');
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
                  <CalendarPlus className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="font-heading text-base font-bold text-foreground">Schedule an event</h2>
                  <p className="text-[11px] text-muted-foreground">A single dated activity people can attend.</p>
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

              {campaigns.length > 0 && (
                <label className="block text-xs font-semibold text-foreground">
                  Part of a campaign
                  <select
                    value={campaignId}
                    onChange={(event) => setCampaignId(event.target.value)}
                    className={`${inputClass} mt-1`}
                  >
                    <option value="">Standalone event</option>
                    {campaigns.map((campaign) => (
                      <option key={campaign.id} value={campaign.id}>
                        {campaign.title}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              <label className="block text-xs font-semibold text-foreground">
                Event title
                <input
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="e.g. Saturday riverbank cleanup"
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
                  Capacity
                  <input
                    type="number"
                    min={1}
                    value={capacity}
                    onChange={(event) => setCapacity(event.target.value)}
                    placeholder="Unlimited"
                    className={`${inputClass} mt-1`}
                  />
                </label>
              </div>

              <label className="block text-xs font-semibold text-foreground">
                Description
                <textarea
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  rows={2}
                  placeholder="What will happen on the day?"
                  className={`mt-1 ${textareaClass}`}
                />
              </label>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-xs font-semibold text-foreground">
                  Starts
                  <input
                    type="datetime-local"
                    value={startsAt}
                    onChange={(event) => setStartsAt(event.target.value)}
                    className={`${inputClass} mt-1`}
                    required
                  />
                </label>
                <label className="block text-xs font-semibold text-foreground">
                  Ends
                  <input
                    type="datetime-local"
                    value={endsAt}
                    onChange={(event) => setEndsAt(event.target.value)}
                    className={`${inputClass} mt-1`}
                  />
                </label>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-xs font-semibold text-foreground">
                  Venue
                  <input
                    value={venue}
                    onChange={(event) => setVenue(event.target.value)}
                    placeholder="Meeting point"
                    className={`${inputClass} mt-1`}
                  />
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
                Registration closes
                <input
                  type="datetime-local"
                  value={deadline}
                  onChange={(event) => setDeadline(event.target.value)}
                  className={`${inputClass} mt-1`}
                />
              </label>

              <label className="flex items-center gap-2 text-xs font-semibold text-foreground">
                <input
                  type="checkbox"
                  checked={isOnline}
                  onChange={(event) => setIsOnline(event.target.checked)}
                  className="h-4 w-4 rounded border-border"
                />
                This is an online event
              </label>

              {isOnline && (
                <label className="block text-xs font-semibold text-foreground">
                  Meeting link
                  <input
                    type="url"
                    value={onlineUrl}
                    onChange={(event) => setOnlineUrl(event.target.value)}
                    placeholder="https://"
                    className={`${inputClass} mt-1`}
                  />
                </label>
              )}

              <div className="flex gap-2 pt-1">
                <Button type="button" variant="outline" onClick={onClose} className="h-11 flex-1 rounded-xl">
                  Cancel
                </Button>
                <Button type="submit" disabled={saving} className="h-11 flex-1 rounded-xl font-semibold">
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Schedule event'}
                </Button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default EventComposer;
