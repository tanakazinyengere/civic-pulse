/** Shared types and labels for institutional access and the officer workspace. */
import type { IssueCategory } from '@/lib/mockData';

export type OfficerApplicationStatus = 'pending' | 'approved' | 'declined';

export type InternalStatus =
  | 'submitted'
  | 'awaiting_review'
  | 'verified'
  | 'assigned'
  | 'scheduled'
  | 'in_progress'
  | 'awaiting_inspection'
  | 'resolved_pending_confirmation'
  | 'confirmed_resolved'
  | 'rejected'
  | 'duplicate'
  | 'disputed'
  | 'archived';

export type MembershipRole =
  | 'institutional_admin'
  | 'supervisor'
  | 'officer'
  | 'field_officer'
  | 'analyst';

export interface OfficerApplication {
  id: string;
  userId: string;
  applicantName: string;
  applicantEmail: string;
  institutionName: string;
  department: string;
  position: string;
  jurisdiction: string;
  institutionalEmail: string;
  authorization: string;
  contact: string;
  status: OfficerApplicationStatus;
  reviewerNote?: string;
  reviewedAt?: string;
  submittedAt: string;
}

export interface OfficerMembership {
  id: string;
  userId: string;
  institutionId: string;
  institutionName: string;
  institutionCity: string;
  departmentId: string | null;
  departmentName: string;
  role: MembershipRole;
  status: 'active' | 'suspended';
}

export interface DepartmentOption {
  id: string;
  institutionId: string;
  institutionName: string;
  name: string;
}

export interface TeamMember {
  userId: string;
  name: string;
  email: string;
  role: MembershipRole;
  departmentId: string | null;
  departmentName: string;
  institutionId: string;
}

export interface OfficerReport {
  id: string;
  title: string;
  description: string;
  category: IssueCategory;
  status: 'open' | 'in-progress' | 'resolved';
  internalStatus: InternalStatus;
  location: string | null;
  lat: number | null;
  lng: number | null;
  city: string | null;
  country: string | null;
  authorName: string;
  authorId: string;
  createdAt: string;
  updatedAt: string;
  institutionId: string | null;
  institutionName: string | null;
  departmentId: string | null;
  departmentName: string | null;
  officerId: string | null;
  officerName: string | null;
  scheduledFor: string | null;
  operationNote: string;
  operationUpdatedAt: string | null;
}

export interface OfficerEvent {
  id: string;
  action: string;
  fromStatus: InternalStatus | null;
  toStatus: InternalStatus | null;
  note: string;
  evidenceUrl: string | null;
  actorId: string | null;
  actorName: string | null;
  createdAt: string;
}

export const INTERNAL_STATUS_LABELS: Record<InternalStatus, string> = {
  submitted: 'Submitted',
  awaiting_review: 'Awaiting review',
  verified: 'Verified',
  assigned: 'Assigned',
  scheduled: 'Work scheduled',
  in_progress: 'Work in progress',
  awaiting_inspection: 'Awaiting inspection',
  resolved_pending_confirmation: 'Resolved — awaiting confirmation',
  confirmed_resolved: 'Confirmed resolved',
  rejected: 'Rejected',
  duplicate: 'Duplicate',
  disputed: 'Disputed',
  archived: 'Archived',
};

export const INTERNAL_STATUS_TONE: Record<InternalStatus, string> = {
  submitted: 'bg-slate-500/15 text-slate-700 dark:text-slate-300',
  awaiting_review: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  verified: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
  assigned: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300',
  scheduled: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300',
  in_progress: 'bg-primary/15 text-primary',
  awaiting_inspection: 'bg-purple-500/15 text-purple-700 dark:text-purple-300',
  resolved_pending_confirmation: 'bg-teal-500/15 text-teal-700 dark:text-teal-300',
  confirmed_resolved: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  rejected: 'bg-destructive/10 text-destructive',
  duplicate: 'bg-muted text-muted-foreground',
  disputed: 'bg-orange-500/15 text-orange-700 dark:text-orange-300',
  archived: 'bg-muted text-muted-foreground',
};

export const ROLE_LABELS: Record<MembershipRole, string> = {
  institutional_admin: 'Institutional administrator',
  supervisor: 'Department supervisor',
  officer: 'Officer',
  field_officer: 'Field officer',
  analyst: 'Read-only analyst',
};

/** The states an officer can move a report through from the workspace. */
export const WORKFLOW_STATUSES: InternalStatus[] = [
  'awaiting_review',
  'verified',
  'scheduled',
  'in_progress',
  'awaiting_inspection',
  'resolved_pending_confirmation',
  'confirmed_resolved',
  'rejected',
  'duplicate',
  'disputed',
  'archived',
];

export const QUEUE_LABELS: { key: string; label: string }[] = [
  { key: 'all', label: 'All reports' },
  { key: 'awaiting', label: 'Awaiting review' },
  { key: 'assigned', label: 'Assigned' },
  { key: 'in_progress', label: 'Work in progress' },
  { key: 'inspection', label: 'Awaiting inspection' },
  { key: 'overdue', label: 'Overdue' },
  { key: 'completed', label: 'Completed' },
];

export const formatDateTime = (value: string | null | undefined) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  try {
    return new Intl.DateTimeFormat(undefined, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return date.toISOString();
  }
};
