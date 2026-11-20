import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Clock3,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Route,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { api } from '@/lib/api';
import { formatEventDate, type CampaignStop } from '@/lib/community';

const inputClass =
  'h-10 w-full rounded-xl border border-border/70 bg-background px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary/50 focus:ring-2 focus:ring-primary/15';

const textareaClass =
  'w-full rounded-xl border border-border/70 bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary/50 focus:ring-2 focus:ring-primary/15';

const labelClass =
  'mb-1 block text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground';

interface StopDraft {
  title: string;
  startsAt: string;
  durationMinutes: string;
  location: string;
  team: string;
  description: string;
}

const emptyDraft: StopDraft = {
  title: '',
  startsAt: '',
  durationMinutes: '',
  location: '',
  team: '',
  description: '',
};

/** Turn a stored ISO timestamp into the value a datetime-local input expects. */
const toLocalInput = (value: string | null | undefined) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (part: number) => String(part).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
};

const fromStop = (stop: CampaignStop): StopDraft => ({
  title: stop.title,
  startsAt: toLocalInput(stop.startsAt),
  durationMinutes: stop.durationMinutes ? String(stop.durationMinutes) : '',
  location: stop.location,
  team: stop.team,
  description: stop.description,
});

interface CampaignRouteProps {
  campaignId: string;
  canManage: boolean;
}

const CampaignRoute = ({ campaignId, canManage }: CampaignRouteProps) => {
  const { t } = useLanguage();
  const [stops, setStops] = useState<CampaignStop[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [draft, setDraft] = useState<StopDraft>(emptyDraft);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { stops: rows } = await api.campaigns.stops(campaignId);
      setStops(rows as CampaignStop[]);
    } catch {
      setStops([]);
    } finally {
      setLoading(false);
    }
  }, [campaignId]);

  useEffect(() => {
    void load();
  }, [load]);

  const openAdd = () => {
    setEditingId(null);
    setDraft(emptyDraft);
    setFormOpen(true);
  };

  const openEdit = (stop: CampaignStop) => {
    setEditingId(stop.id);
    setDraft(fromStop(stop));
    setFormOpen(true);
    setConfirmId(null);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setDraft(emptyDraft);
  };

  const update = (field: keyof StopDraft, value: string) =>
    setDraft((current) => ({ ...current, [field]: value }));

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!draft.title.trim()) {
      toast.error(t('campaign.stopRequired'));
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: draft.title.trim(),
        startsAt: draft.startsAt ? new Date(draft.startsAt).toISOString() : null,
        durationMinutes: draft.durationMinutes ? Number(draft.durationMinutes) : null,
        location: draft.location.trim(),
        team: draft.team.trim(),
        description: draft.description.trim(),
      };

      if (editingId) {
        const { stop } = await api.campaigns.updateStop(editingId, payload);
        setStops((current) =>
          current.map((row) => (row.id === editingId ? (stop as CampaignStop) : row))
        );
        toast.success(t('campaign.stopSaved'));
      } else {
        const { stop } = await api.campaigns.addStop(campaignId, payload);
        setStops((current) => [...current, stop as CampaignStop]);
        toast.success(t('campaign.stopSaved'));
      }
      closeForm();
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : t('campaign.stopFailed'));
    } finally {
      setSaving(false);
    }
  };

  const move = async (stopId: string, direction: -1 | 1) => {
    const index = ordered.findIndex((row) => row.id === stopId);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= ordered.length) return;

    const next = [...ordered];
    [next[index], next[target]] = [next[target], next[index]];
    const repositioned = next.map((row, position) => ({ ...row, position }));
    setStops(repositioned);

    setSaving(true);
    try {
      await Promise.all(
        repositioned.map((row) => api.campaigns.updateStop(row.id, { position: row.position }))
      );
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : t('campaign.stopFailed'));
      await load();
    } finally {
      setSaving(false);
    }
  };

  const remove = async (stopId: string) => {
    setSaving(true);
    try {
      await api.campaigns.removeStop(stopId);
      setStops((current) => current.filter((row) => row.id !== stopId));
      setConfirmId(null);
      if (editingId === stopId) closeForm();
      toast.success(t('campaign.stopRemoved'));
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : t('campaign.stopRemoveFailed'));
    } finally {
      setSaving(false);
    }
  };

  const ordered = useMemo(
    () => [...stops].sort((a, b) => a.position - b.position),
    [stops]
  );

  return (
    <section className="mt-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-1.5 font-heading text-sm font-bold uppercase tracking-[0.14em] text-muted-foreground">
            <Route className="h-3.5 w-3.5" />
            {t('campaign.route')} ({ordered.length})
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">{t('campaign.routeBody')}</p>
        </div>
        {canManage && !formOpen && (
          <Button
            variant="outline"
            onClick={openAdd}
            className="h-9 gap-1.5 rounded-full px-3.5 text-xs font-semibold"
          >
            <Plus className="h-3.5 w-3.5" />
            {t('campaign.addStop')}
          </Button>
        )}
      </div>

      {formOpen && (
        <form
          onSubmit={save}
          className="mt-3 rounded-2xl border bg-card p-4 shadow-sm"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-foreground">
              {editingId ? t('campaign.editStop') : t('campaign.addStop')}
            </h3>
            <button
              type="button"
              onClick={closeForm}
              aria-label={t('campaign.cancel')}
              className="rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="sm:col-span-2">
              <span className={labelClass}>{t('campaign.stopTitle')}</span>
              <input
                value={draft.title}
                onChange={(event) => update('title', event.target.value)}
                placeholder={t('campaign.stopTitlePlaceholder')}
                className={inputClass}
                maxLength={120}
              />
            </label>

            <label>
              <span className={labelClass}>{t('campaign.stopTime')}</span>
              <input
                type="datetime-local"
                value={draft.startsAt}
                onChange={(event) => update('startsAt', event.target.value)}
                className={inputClass}
              />
            </label>

            <label>
              <span className={labelClass}>{t('campaign.stopDuration')}</span>
              <input
                type="number"
                min={1}
                value={draft.durationMinutes}
                onChange={(event) => update('durationMinutes', event.target.value)}
                placeholder="60"
                className={inputClass}
              />
            </label>

            <label>
              <span className={labelClass}>{t('campaign.stopLocation')}</span>
              <input
                value={draft.location}
                onChange={(event) => update('location', event.target.value)}
                placeholder={t('campaign.stopLocationPlaceholder')}
                className={inputClass}
              />
            </label>

            <label>
              <span className={labelClass}>{t('campaign.stopTeam')}</span>
              <input
                value={draft.team}
                onChange={(event) => update('team', event.target.value)}
                placeholder={t('campaign.stopTeamPlaceholder')}
                className={inputClass}
                maxLength={60}
              />
            </label>

            <label className="sm:col-span-2">
              <span className={labelClass}>{t('campaign.stopNotes')}</span>
              <textarea
                value={draft.description}
                onChange={(event) => update('description', event.target.value)}
                placeholder={t('campaign.stopNotesPlaceholder')}
                rows={2}
                className={textareaClass}
              />
            </label>
          </div>

          <div className="mt-3 flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={closeForm}
              className="h-9 rounded-xl px-3 text-xs font-semibold"
            >
              {t('campaign.cancel')}
            </Button>
            <Button
              type="submit"
              disabled={saving}
              className="h-9 gap-1.5 rounded-xl px-4 text-xs font-semibold"
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
              {t('campaign.saveStop')}
            </Button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="mt-3 space-y-2">
          <div className="h-16 animate-pulse rounded-2xl border bg-card" />
          <div className="h-16 animate-pulse rounded-2xl border bg-card" />
        </div>
      ) : ordered.length === 0 ? (
        <p className="mt-3 rounded-2xl border bg-card p-5 text-sm text-muted-foreground">
          {canManage ? t('campaign.noStopsOwner') : t('campaign.noStops')}
        </p>
      ) : (
        <ol className="mt-3 space-y-2">
          {ordered.map((stop, index) => (
            <li
              key={stop.id}
              className="flex gap-3 rounded-2xl border bg-card p-4 shadow-sm"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                {index + 1}
              </span>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-foreground">{stop.title}</p>

                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
                  {stop.startsAt && (
                    <span className="flex items-center gap-1">
                      <Clock3 className="h-3 w-3" />
                      {formatEventDate(stop.startsAt)}
                      {stop.durationMinutes
                        ? ` · ${t('campaign.minutes', { count: String(stop.durationMinutes) })}`
                        : ''}
                    </span>
                  )}
                  {stop.location && (
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {stop.location}
                    </span>
                  )}
                  {stop.team && (
                    <span className="flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      {stop.team}
                    </span>
                  )}
                </div>

                {stop.description && (
                  <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-foreground/80">
                    {stop.description}
                  </p>
                )}
              </div>

              {canManage && (
                <div className="flex shrink-0 flex-col items-end gap-1">
                  {confirmId === stop.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => void remove(stop.id)}
                        disabled={saving}
                        className="rounded-lg bg-destructive px-2 py-1 text-[10px] font-semibold text-destructive-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
                      >
                        {t('campaign.confirmRemove')}
                      </button>
                      <button
                        onClick={() => setConfirmId(null)}
                        className="rounded-lg border px-2 py-1 text-[10px] font-semibold text-muted-foreground transition-colors hover:text-foreground"
                      >
                        {t('campaign.cancel')}
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-0.5">
                        <button
                          onClick={() => void move(stop.id, -1)}
                          disabled={index === 0 || saving}
                          aria-label={t('campaign.moveUp')}
                          className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-30"
                        >
                          <ChevronUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => void move(stop.id, 1)}
                          disabled={index === ordered.length - 1 || saving}
                          aria-label={t('campaign.moveDown')}
                          className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-30"
                        >
                          <ChevronDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="flex items-center gap-0.5">
                        <button
                          onClick={() => openEdit(stop)}
                          aria-label={t('campaign.editStop')}
                          className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => setConfirmId(stop.id)}
                          aria-label={t('campaign.deleteStop')}
                          className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
};

export default CampaignRoute;
