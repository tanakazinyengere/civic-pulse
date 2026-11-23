import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  BadgeCheck,
  BarChart3,
  Building2,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock3,
  ExternalLink,
  FileText,
  History,
  Loader2,
  MapPin,
  RefreshCw,
  Send,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import PublicPage from '@/components/PublicPage';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { api } from '@/lib/api';
import { decodePhotosFromDescription } from '@/lib/photoMeta';
import { formatLocation } from '@/lib/locationLabel';
import {
  INTERNAL_STATUS_LABELS,
  INTERNAL_STATUS_TONE,
  QUEUE_LABELS,
  ROLE_LABELS,
  WORKFLOW_STATUSES,
  formatDateTime,
  type DepartmentOption,
  type InternalStatus,
  type OfficerEvent,
  type OfficerMembership,
  type OfficerReport,
  type TeamMember,
} from '@/lib/officers';

const inputClass =
  'h-10 w-full rounded-xl border border-border/70 bg-background px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary/50 focus:ring-2 focus:ring-primary/15';

const textareaClass =
  'w-full rounded-xl border border-border/70 bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary/50 focus:ring-2 focus:ring-primary/15';

interface WorkspaceCounts {
  awaitingReview: number;
  assigned: number;
  inProgress: number;
  awaitingInspection: number;
  completed: number;
  overdue: number;
}

const OfficerWorkspace = () => {
  const { user, loading: authLoading } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);
  const [memberships, setMemberships] = useState<OfficerMembership[]>([]);
  const [departments, setDepartments] = useState<DepartmentOption[]>([]);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [counts, setCounts] = useState<WorkspaceCounts>({
    awaitingReview: 0,
    assigned: 0,
    inProgress: 0,
    awaitingInspection: 0,
    completed: 0,
    overdue: 0,
  });
  const [reports, setReports] = useState<OfficerReport[]>([]);
  const [queue, setQueue] = useState('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<OfficerReport | null>(null);
  const [events, setEvents] = useState<OfficerEvent[]>([]);
  const [detailLoading, setDetailLoading] = useState(false);
  const [busy, setBusy] = useState(false);

  const [assignForm, setAssignForm] = useState({ departmentId: '', officerId: '', note: '' });
  const [statusForm, setStatusForm] = useState({
    status: 'in_progress' as InternalStatus,
    scheduledFor: '',
    note: '',
    evidenceUrl: '',
  });

  const membership = memberships[0];

  const loadWorkspace = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await api.officer.workspace();
      setMemberships(data.memberships as OfficerMembership[]);
      setDepartments(data.departments as DepartmentOption[]);
      setCounts(data.counts as WorkspaceCounts);
      setReports(data.reports as OfficerReport[]);
      setForbidden(false);
      try {
        const teamResult = await api.officer.team(
          data.memberships?.[0]?.institutionId as string | undefined
        );
        setTeam(teamResult.team as TeamMember[]);
      } catch {
        setTeam([]);
      }
    } catch (error) {
      if (error instanceof Error && /access|required|forbidden/i.test(error.message)) {
        setForbidden(true);
      } else {
        toast.error(error instanceof Error ? error.message : t('officer.workspace.loadFailed'));
      }
    } finally {
      setLoading(false);
    }
  }, [user, t]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate('/auth?mode=login&returnTo=/officers');
      return;
    }
    void loadWorkspace();
  }, [authLoading, user, navigate, loadWorkspace]);

  const loadQueue = async (nextQueue: string) => {
    setQueue(nextQueue);
    try {
      const { reports: rows } = await api.officer.reports(nextQueue === 'all' ? undefined : nextQueue);
      setReports(rows as OfficerReport[]);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('officer.workspace.loadFailed'));
    }
  };

  const openReport = async (report: OfficerReport) => {
    setSelectedId(report.id);
    setDetail(report);
    setEvents([]);
    setDetailLoading(true);
    setAssignForm({
      departmentId: report.departmentId ?? membership?.departmentId ?? '',
      officerId: report.officerId ?? '',
      note: '',
    });
    setStatusForm({
      status: report.internalStatus === 'assigned' ? 'in_progress' : 'in_progress',
      scheduledFor: report.scheduledFor ? report.scheduledFor.slice(0, 16) : '',
      note: '',
      evidenceUrl: '',
    });
    try {
      const result = await api.officer.report(report.id);
      setDetail(result.report as OfficerReport);
      setEvents(result.events as OfficerEvent[]);
      setAssignForm({
        departmentId:
          (result.report as OfficerReport).departmentId ?? membership?.departmentId ?? '',
        officerId: (result.report as OfficerReport).officerId ?? '',
        note: '',
      });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('officer.workspace.loadFailed'));
    } finally {
      setDetailLoading(false);
    }
  };

  const refreshAfterChange = async (report: OfficerReport, nextEvents: OfficerEvent[]) => {
    setDetail(report);
    setEvents(nextEvents);
    setReports((current) => current.map((item) => (item.id === report.id ? report : item)));
    void loadWorkspace();
  };

  const assign = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!detail) return;
    if (!assignForm.departmentId) {
      toast.error(t('officer.assign.chooseDepartment'));
      return;
    }
    setBusy(true);
    try {
      const result = await api.officer.assign(detail.id, {
        departmentId: assignForm.departmentId,
        officerId: assignForm.officerId || undefined,
        note: assignForm.note.trim() || undefined,
      });
      await refreshAfterChange(result.report as OfficerReport, result.events as OfficerEvent[]);
      toast.success(t('officer.assign.done'));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('officer.assign.failed'));
    } finally {
      setBusy(false);
    }
  };

  const changeStatus = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!detail) return;
    setBusy(true);
    try {
      const result = await api.officer.status(detail.id, {
        status: statusForm.status,
        note: statusForm.note.trim() || undefined,
        evidenceUrl: statusForm.evidenceUrl.trim() || undefined,
        scheduledFor: statusForm.scheduledFor || null,
      });
      await refreshAfterChange(result.report as OfficerReport, result.events as OfficerEvent[]);
      toast.success(t('officer.status.done'));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('officer.status.failed'));
    } finally {
      setBusy(false);
    }
  };

  const visibleDepartments = useMemo(() => {
    if (!membership) return departments;
    return departments.filter((department) => department.institutionId === membership.institutionId);
  }, [departments, membership]);

  const visibleTeam = useMemo(() => {
    if (!membership) return team;
    return team.filter((member) => member.institutionId === membership.institutionId);
  }, [team, membership]);

  const photos = useMemo(() => {
    if (!detail) return [];
    return decodePhotosFromDescription(detail.description || '').photos;
  }, [detail]);

  const description = useMemo(() => {
    if (!detail) return '';
    return decodePhotosFromDescription(detail.description || '').description;
  }, [detail]);

  const stats = [
    { key: 'awaitingReview', label: t('officer.stat.awaiting'), value: counts.awaitingReview, icon: ClipboardList },
    { key: 'assigned', label: t('officer.stat.assigned'), value: counts.assigned, icon: UserCheck },
    { key: 'inProgress', label: t('officer.stat.inProgress'), value: counts.inProgress, icon: Clock3 },
    { key: 'awaitingInspection', label: t('officer.stat.inspection'), value: counts.awaitingInspection, icon: BadgeCheck },
    { key: 'completed', label: t('officer.stat.completed'), value: counts.completed, icon: CheckCircle2 },
    { key: 'overdue', label: t('officer.stat.overdue'), value: counts.overdue, icon: AlertTriangle },
  ];

  if (authLoading || (loading && !forbidden)) {
    return (
      <PublicPage eyebrow={t('officer.eyebrow')}>
        <div className="h-72 animate-pulse rounded-[2rem] border bg-card" />
      </PublicPage>
    );
  }

  if (forbidden) {
    return (
      <PublicPage eyebrow={t('officer.eyebrow')}>
        <div className="rounded-[2rem] border bg-card p-8 text-center shadow-sm sm:p-10">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-500/10 text-orange-600 dark:text-orange-400">
            <ShieldCheck className="h-6 w-6" />
          </span>
          <h1 className="mt-4 font-heading text-xl font-bold text-foreground">
            {t('officer.workspace.lockedTitle')}
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            {t('officer.workspace.lockedBody')}
          </p>
          <Button
            onClick={() => navigate('/officers/apply')}
            className="mt-5 h-11 gap-2 rounded-2xl px-5 text-sm font-semibold"
          >
            {t('officer.workspace.apply')}
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </PublicPage>
    );
  }

  return (
    <PublicPage eyebrow={t('officer.eyebrow')}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <button
            onClick={() => navigate('/dashboard')}
            className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t('officer.workspace.back')}
          </button>
          <h1
            className="font-heading font-bold tracking-[-0.03em] text-foreground"
            style={{ fontSize: 'clamp(1.8rem, 4.5vw, 2.6rem)' }}
          >
            {t('officer.workspace.title')}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {t('officer.workspace.body')}
          </p>
        </div>
        <div className="flex flex-col items-end gap-2">
          {membership ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/30 bg-orange-500/10 px-3 py-1 text-[11px] font-semibold text-orange-700 dark:text-orange-300">
              <Building2 className="h-3 w-3" />
              {membership.institutionName}
              {membership.departmentName ? ` · ${membership.departmentName}` : ''}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border bg-muted px-3 py-1 text-[11px] font-semibold text-muted-foreground">
              <ShieldCheck className="h-3 w-3" />
              {t('officer.workspace.platformAdmin')}
            </span>
          )}
          {membership && (
            <span className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              {ROLE_LABELS[membership.role] ?? membership.role}
            </span>
          )}
          <div className="flex gap-1.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/officers/insights')}
              className="h-8 gap-1.5 rounded-full px-3 text-[11px] font-semibold"
            >
              <BarChart3 className="h-3 w-3" />
              {t('officer.insights.view')}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void loadWorkspace()}
              className="h-8 gap-1.5 rounded-full px-3 text-[11px] font-semibold"
            >
              <RefreshCw className="h-3 w-3" />
              {t('officer.workspace.refresh')}
            </Button>
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {stats.map((stat) => (
          <div
            key={stat.key}
            className={`rounded-2xl border p-3 shadow-sm ${
              stat.key === 'overdue' && stat.value > 0
                ? 'border-destructive/40 bg-destructive/5'
                : 'bg-card'
            }`}
          >
            <stat.icon
              className={`h-4 w-4 ${
                stat.key === 'overdue' && stat.value > 0 ? 'text-destructive' : 'text-primary'
              }`}
            />
            <p className="mt-2 text-xl font-bold text-foreground">{stat.value}</p>
            <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap gap-1.5">
        {QUEUE_LABELS.map((item) => (
          <button
            key={item.key}
            onClick={() => void loadQueue(item.key)}
            className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors ${
              queue === item.key
                ? 'bg-primary text-primary-foreground'
                : 'border bg-card text-muted-foreground hover:text-foreground'
            }`}
          >
            {t(`officer.queue.${item.key}`)}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="space-y-2">
          {reports.length === 0 ? (
            <div className="rounded-[1.5rem] border bg-card p-6 text-center shadow-sm">
              <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600" />
              <p className="mt-2 text-sm font-semibold text-foreground">
                {t('officer.workspace.empty')}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {t('officer.workspace.emptyBody')}
              </p>
            </div>
          ) : (
            reports.map((report, index) => (
              <motion.button
                key={report.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: Math.min(index * 0.02, 0.15) }}
                onClick={() => void openReport(report)}
                className={`w-full rounded-2xl border p-3 text-start shadow-sm transition-colors ${
                  selectedId === report.id
                    ? 'border-primary/50 bg-primary/5'
                    : 'bg-card hover:border-primary/30'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-foreground">
                      {report.title}
                    </span>
                    <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {formatLocation(report.location) || report.city || t('officer.workspace.noLocation')}
                      </span>
                      <span className="uppercase tracking-[0.1em]">{report.category}</span>
                    </span>
                  </span>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] ${
                      INTERNAL_STATUS_TONE[report.internalStatus]
                    }`}
                  >
                    {INTERNAL_STATUS_LABELS[report.internalStatus]}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-muted-foreground">
                  <span>{report.authorName}</span>
                  <span>{formatDateTime(report.createdAt)}</span>
                  {report.departmentName && (
                    <span className="font-semibold text-foreground/80">{report.departmentName}</span>
                  )}
                </div>
              </motion.button>
            ))
          )}
        </section>

        <section className="lg:sticky lg:top-4 lg:self-start">
          {!detail ? (
            <div className="rounded-[1.5rem] border bg-card p-8 text-center shadow-sm">
              <FileText className="mx-auto h-8 w-8 text-muted-foreground" />
              <p className="mt-2 text-sm font-semibold text-foreground">
                {t('officer.detail.pick')}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {t('officer.detail.pickBody')}
              </p>
            </div>
          ) : (
            <div className="rounded-[1.5rem] border bg-card shadow-sm">
              <div className="border-b p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h2 className="min-w-0 flex-1 font-heading text-base font-bold text-foreground">
                    {detail.title}
                  </h2>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] ${
                      INTERNAL_STATUS_TONE[detail.internalStatus]
                    }`}
                  >
                    {INTERNAL_STATUS_LABELS[detail.internalStatus]}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {detail.authorName} · {formatDateTime(detail.createdAt)}
                </p>
                <p className="mt-1 flex flex-wrap items-center gap-x-3 text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {[detail.location, detail.city, detail.country].filter(Boolean).join(', ') ||
                      t('officer.workspace.noLocation')}
                  </span>
                  {detail.lat !== null && detail.lng !== null && (
                    <a
                      href={`https://www.openstreetmap.org/?mlat=${detail.lat}&mlon=${detail.lng}#map=17/${detail.lat}/${detail.lng}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1 font-semibold text-primary hover:underline"
                    >
                      <ExternalLink className="h-3 w-3" />
                      {t('officer.detail.map')}
                    </a>
                  )}
                </p>
              </div>

              {detailLoading ? (
                <div className="h-40 animate-pulse bg-muted/40" />
              ) : (
                <div className="max-h-[70vh] space-y-4 overflow-y-auto p-4">
                  {photos.length > 0 && (
                    <div className="grid grid-cols-2 gap-2">
                      {photos.map((photo) => (
                        <a
                          key={photo.url}
                          href={photo.url}
                          target="_blank"
                          rel="noreferrer"
                          className="block overflow-hidden rounded-xl border"
                        >
                          <img
                            src={photo.url}
                            alt=""
                            className="h-28 w-full object-cover"
                            loading="lazy"
                          />
                        </a>
                      ))}
                    </div>
                  )}

                  <p className="whitespace-pre-line text-sm leading-relaxed text-foreground/90">
                    {description || t('officer.detail.noDescription')}
                  </p>

                  {(detail.institutionName || detail.departmentName) && (
                    <div className="rounded-xl border bg-muted/30 p-3 text-xs text-muted-foreground">
                      <span className="font-semibold text-foreground">
                        {t('officer.detail.currentAssignment')}:{' '}
                      </span>
                      {[detail.institutionName, detail.departmentName, detail.officerName]
                        .filter(Boolean)
                        .join(' · ')}
                      {detail.scheduledFor && (
                        <span className="mt-1 block">
                          {t('officer.detail.scheduled')}: {formatDateTime(detail.scheduledFor)}
                        </span>
                      )}
                    </div>
                  )}

                  <form onSubmit={assign} className="space-y-2 rounded-xl border p-3">
                    <h3 className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                      <Users className="h-3.5 w-3.5 text-primary" />
                      {t('officer.assign.title')}
                    </h3>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <label className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                        {t('officer.assign.department')}
                        <select
                          value={assignForm.departmentId}
                          onChange={(event) =>
                            setAssignForm((current) => ({
                              ...current,
                              departmentId: event.target.value,
                            }))
                          }
                          className={`${inputClass} mt-1`}
                        >
                          <option value="">{t('officer.assign.choose')}</option>
                          {visibleDepartments.map((department) => (
                            <option key={department.id} value={department.id}>
                              {department.name}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                        {t('officer.assign.officer')}
                        <select
                          value={assignForm.officerId}
                          onChange={(event) =>
                            setAssignForm((current) => ({
                              ...current,
                              officerId: event.target.value,
                            }))
                          }
                          className={`${inputClass} mt-1`}
                        >
                          <option value="">{t('officer.assign.unassigned')}</option>
                          {visibleTeam.map((member) => (
                            <option key={member.userId} value={member.userId}>
                              {member.name}
                              {member.departmentName ? ` · ${member.departmentName}` : ''}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                    <input
                      value={assignForm.note}
                      onChange={(event) =>
                        setAssignForm((current) => ({ ...current, note: event.target.value }))
                      }
                      placeholder={t('officer.assign.notePlaceholder')}
                      className={inputClass}
                    />
                    <Button
                      type="submit"
                      disabled={busy}
                      className="h-9 w-full gap-1.5 rounded-xl text-xs font-semibold"
                    >
                      {busy ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <UserCheck className="h-3.5 w-3.5" />
                      )}
                      {t('officer.assign.submit')}
                    </Button>
                  </form>

                  <form onSubmit={changeStatus} className="space-y-2 rounded-xl border p-3">
                    <h3 className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                      <CalendarClock className="h-3.5 w-3.5 text-primary" />
                      {t('officer.status.title')}
                    </h3>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <label className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                        {t('officer.status.status')}
                        <select
                          value={statusForm.status}
                          onChange={(event) =>
                            setStatusForm((current) => ({
                              ...current,
                              status: event.target.value as InternalStatus,
                            }))
                          }
                          className={`${inputClass} mt-1`}
                        >
                          {WORKFLOW_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {INTERNAL_STATUS_LABELS[status]}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                        {t('officer.status.scheduledFor')}
                        <input
                          type="datetime-local"
                          value={statusForm.scheduledFor}
                          onChange={(event) =>
                            setStatusForm((current) => ({
                              ...current,
                              scheduledFor: event.target.value,
                            }))
                          }
                          className={`${inputClass} mt-1`}
                        />
                      </label>
                    </div>
                    <input
                      value={statusForm.evidenceUrl}
                      onChange={(event) =>
                        setStatusForm((current) => ({
                          ...current,
                          evidenceUrl: event.target.value,
                        }))
                      }
                      placeholder={t('officer.status.evidencePlaceholder')}
                      className={inputClass}
                    />
                    <textarea
                      value={statusForm.note}
                      onChange={(event) =>
                        setStatusForm((current) => ({ ...current, note: event.target.value }))
                      }
                      rows={2}
                      placeholder={t('officer.status.notePlaceholder')}
                      className={textareaClass}
                    />
                    <Button
                      type="submit"
                      disabled={busy}
                      className="h-9 w-full gap-1.5 rounded-xl text-xs font-semibold"
                    >
                      {busy ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Send className="h-3.5 w-3.5" />
                      )}
                      {t('officer.status.submit')}
                    </Button>
                  </form>

                  <div>
                    <h3 className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                      <History className="h-3.5 w-3.5 text-primary" />
                      {t('officer.detail.history')}
                    </h3>
                    {events.length === 0 ? (
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        {t('officer.detail.noHistory')}
                      </p>
                    ) : (
                      <ol className="mt-2 space-y-2 border-s border-border/60 ps-3">
                        {events.map((entry) => (
                          <li key={entry.id} className="relative">
                            <span className="absolute -start-[17px] top-1.5 h-2 w-2 rounded-full bg-primary" />
                            <p className="text-[11px] font-semibold text-foreground">
                              {entry.toStatus
                                ? INTERNAL_STATUS_LABELS[entry.toStatus]
                                : entry.action}
                            </p>
                            <p className="text-[10px] text-muted-foreground">
                              {entry.actorName || t('officer.detail.system')} ·{' '}
                              {formatDateTime(entry.createdAt)}
                            </p>
                            {entry.note && (
                              <p className="mt-0.5 text-[11px] leading-relaxed text-foreground/80">
                                {entry.note}
                              </p>
                            )}
                            {entry.evidenceUrl && (
                              <a
                                href={entry.evidenceUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[10px] font-semibold text-primary hover:underline"
                              >
                                {t('officer.detail.evidence')}
                              </a>
                            )}
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </PublicPage>
  );
};

export default OfficerWorkspace;
