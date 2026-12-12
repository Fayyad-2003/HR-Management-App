import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { LeaveRequest, LeaveStatus, Paginated } from '@/types/hr';
import { Head, Link, router } from '@inertiajs/react';
import {
    CalendarDays,
    Check,
    ClipboardCheck,
    Clock3,
    Search,
    type LucideIcon,
    X,
    XCircle,
} from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { toast } from 'sonner';

type RequestRow = LeaveRequest & {
    employee: NonNullable<LeaveRequest['employee']>;
    leave_type: NonNullable<LeaveRequest['leave_type']>;
};

type ReviewAction = 'approve' | 'reject';

interface Props {
    requests: Paginated<RequestRow>;
    filters: {
        search: string;
        status: string;
    };
    counts: {
        total: number;
        pending: number;
        approved: number;
        rejected: number;
    };
}

const statusLabels: Record<LeaveStatus, string> = {
    pending: 'Pending',
    approved: 'Approved',
    rejected: 'Rejected',
};

export default function LeaveRequestsIndex({
    requests,
    filters,
    counts,
}: Props) {
    const [search, setSearch] = useState(filters.search);
    const [statusFilter, setStatusFilter] = useState(filters.status);
    const [reviewTarget, setReviewTarget] = useState<{
        request: RequestRow;
        action: ReviewAction;
    } | null>(null);
    const [note, setNote] = useState('');
    const [noteError, setNoteError] = useState<string>();
    const [reviewing, setReviewing] = useState(false);

    function submitSearch(event: FormEvent) {
        event.preventDefault();
        router.get(
            '/leave-requests',
            {
                search: search || undefined,
                status: statusFilter || undefined,
            },
            { preserveState: true, preserveScroll: true },
        );
    }

    function clearFilters() {
        setSearch('');
        setStatusFilter('');
        router.get('/leave-requests', {}, { preserveState: true });
    }

    function openReview(request: RequestRow, action: ReviewAction) {
        setNote('');
        setNoteError(undefined);
        setReviewTarget({ request, action });
    }

    function submitReview(event: FormEvent) {
        event.preventDefault();
        if (!reviewTarget) return;

        const { request, action } = reviewTarget;
        setReviewing(true);
        router.patch(
            `/leave-requests/${request.id}/${action}`,
            { note: note || null },
            {
                onSuccess: () => {
                    toast.success(
                        action === 'approve'
                            ? 'Leave request approved.'
                            : 'Leave request rejected.',
                    );
                    setReviewTarget(null);
                    setNote('');
                },
                onError: (errors) => {
                    const message = errors.note ?? errors.status;
                    if (message) setNoteError(message);
                    toast.error(message ?? 'Unable to review this request.');
                },
                onFinish: () => setReviewing(false),
            },
        );
    }

    const hasFilters = Boolean(filters.search || filters.status);
    const actionLabel =
        reviewTarget?.action === 'approve'
            ? 'Approve request'
            : 'Reject request';

    return (
        <>
            <Head title="Leave requests" />
            <div className="mb-6">
                <h1 className="text-2xl font-semibold tracking-tight">
                    Leave requests
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    Review employee leave requests and record decisions.
                </p>
            </div>

            <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <SummaryCard
                    label="All requests"
                    value={counts.total}
                    icon={ClipboardCheck}
                />
                <SummaryCard
                    label="Pending"
                    value={counts.pending}
                    icon={Clock3}
                    tone="amber"
                />
                <SummaryCard
                    label="Approved"
                    value={counts.approved}
                    icon={Check}
                    tone="green"
                />
                <SummaryCard
                    label="Rejected"
                    value={counts.rejected}
                    icon={XCircle}
                    tone="muted"
                />
            </div>

            <form
                onSubmit={submitSearch}
                className="mb-5 flex flex-wrap items-center gap-2"
            >
                <div className="relative min-w-56 flex-1 sm:max-w-sm">
                    <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        className="pl-9"
                        placeholder="Search employee or leave type..."
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                    />
                </div>
                <Select
                    value={statusFilter || 'all'}
                    onValueChange={(value) =>
                        setStatusFilter(value === 'all' ? '' : value)
                    }
                >
                    <SelectTrigger className="w-full sm:w-44">
                        <SelectValue placeholder="All statuses" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All statuses</SelectItem>
                        {Object.entries(statusLabels).map(([value, label]) => (
                            <SelectItem key={value} value={value}>
                                {label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <Button type="submit" variant="secondary">
                    Search
                </Button>
                {hasFilters && (
                    <Button
                        type="button"
                        variant="ghost"
                        onClick={clearFilters}
                    >
                        <X className="mr-1 size-4" />
                        Clear
                    </Button>
                )}
            </form>

            {requests.data.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-20 text-center">
                    <CalendarDays className="mb-3 size-10 text-muted-foreground" />
                    <p className="font-medium">
                        {hasFilters
                            ? 'No matching leave requests'
                            : 'No leave requests yet'}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {hasFilters
                            ? 'Try adjusting your search or filters.'
                            : 'New employee requests will appear here.'}
                    </p>
                    {hasFilters && (
                        <Button
                            className="mt-4"
                            variant="outline"
                            onClick={clearFilters}
                        >
                            Clear filters
                        </Button>
                    )}
                </div>
            ) : (
                <>
                    <div className="overflow-x-auto rounded-xl border">
                        <table className="w-full min-w-[980px] text-sm">
                            <thead>
                                <tr>
                                    <th className="px-4 text-left">Employee</th>
                                    <th className="px-4 text-left">
                                        Leave type
                                    </th>
                                    <th className="px-4 text-left">Dates</th>
                                    <th className="px-4 text-right">Days</th>
                                    <th className="px-4 text-left">Reason</th>
                                    <th className="px-4 text-left">Status</th>
                                    <th className="px-4 text-right">Review</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {requests.data.map((request) => (
                                    <tr key={request.id}>
                                        <td className="px-4">
                                            <p className="font-medium">
                                                {request.employee.full_name ??
                                                    `${request.employee.first_name} ${request.employee.last_name}`}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {request.employee.email}
                                            </p>
                                        </td>
                                        <td className="px-4">
                                            <p className="font-medium">
                                                {request.leave_type.name}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {request.leave_type.is_paid
                                                    ? 'Paid'
                                                    : 'Unpaid'}
                                            </p>
                                        </td>
                                        <td className="px-4 whitespace-nowrap text-muted-foreground">
                                            {formatDate(request.start_date)}
                                            <span className="px-1.5 text-muted-foreground/60">
                                                –
                                            </span>
                                            {formatDate(request.end_date)}
                                        </td>
                                        <td className="px-4 text-right tabular-nums">
                                            {request.days}
                                        </td>
                                        <td className="max-w-56 px-4 text-muted-foreground">
                                            <span
                                                className="block truncate"
                                                title={request.reason ?? ''}
                                            >
                                                {request.reason || '—'}
                                            </span>
                                        </td>
                                        <td className="px-4">
                                            <StatusBadge
                                                status={request.status}
                                            />
                                        </td>
                                        <td className="px-4 text-right">
                                            {request.status === 'pending' ? (
                                                <div className="flex justify-end gap-1">
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        className="text-emerald-700 hover:bg-emerald-500/10 hover:text-emerald-800 dark:text-emerald-300"
                                                        onClick={() =>
                                                            openReview(
                                                                request,
                                                                'approve',
                                                            )
                                                        }
                                                    >
                                                        <Check className="mr-1 size-3.5" />
                                                        Approve
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                        onClick={() =>
                                                            openReview(
                                                                request,
                                                                'reject',
                                                            )
                                                        }
                                                    >
                                                        <X className="mr-1 size-3.5" />
                                                        Reject
                                                    </Button>
                                                </div>
                                            ) : (
                                                <div className="text-xs text-muted-foreground">
                                                    <p>
                                                        {request.reviewer
                                                            ?.name ??
                                                            'Reviewed'}
                                                    </p>
                                                    {request.reviewed_note && (
                                                        <p
                                                            className="max-w-44 truncate"
                                                            title={
                                                                request.reviewed_note
                                                            }
                                                        >
                                                            {
                                                                request.reviewed_note
                                                            }
                                                        </p>
                                                    )}
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {requests.last_page > 1 && (
                        <div className="mt-4 flex justify-center gap-1">
                            {requests.links.map((link, index) =>
                                link.url ? (
                                    <Link
                                        key={index}
                                        href={link.url}
                                        className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
                                            link.active
                                                ? 'bg-primary text-primary-foreground'
                                                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                                        }`}
                                        dangerouslySetInnerHTML={{
                                            __html: link.label,
                                        }}
                                    />
                                ) : (
                                    <span
                                        key={index}
                                        className="rounded-md px-3 py-1.5 text-sm text-muted-foreground/50"
                                        dangerouslySetInnerHTML={{
                                            __html: link.label,
                                        }}
                                    />
                                ),
                            )}
                        </div>
                    )}
                </>
            )}

            <Dialog
                open={Boolean(reviewTarget)}
                onOpenChange={(open) => {
                    if (!open) {
                        setReviewTarget(null);
                        setNote('');
                        setNoteError(undefined);
                    }
                }}
            >
                <DialogContent className="flex max-h-[90vh] max-w-lg flex-col gap-0 overflow-hidden">
                    <DialogHeader className="shrink-0 border-b pb-4">
                        <DialogTitle>{actionLabel}</DialogTitle>
                    </DialogHeader>
                    <form
                        onSubmit={submitReview}
                        className="flex min-h-0 flex-1 flex-col overflow-hidden"
                    >
                        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto py-4 pr-2">
                            <p className="text-sm text-muted-foreground">
                                {reviewTarget
                                    ? `${reviewTarget.request.employee.full_name} · ${reviewTarget.request.leave_type.name} · ${reviewTarget.request.days} days`
                                    : ''}
                            </p>
                            <div className="space-y-2">
                                <Label htmlFor="leave-review-note">
                                    Note{' '}
                                    <span className="text-muted-foreground">
                                        (optional)
                                    </span>
                                </Label>
                                <textarea
                                    id="leave-review-note"
                                    rows={4}
                                    maxLength={2000}
                                    value={note}
                                    onChange={(event) => {
                                        setNote(event.target.value);
                                        setNoteError(undefined);
                                    }}
                                    className="flex min-h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                                    placeholder="Add a note for the employee..."
                                />
                                <InputError message={noteError} />
                            </div>
                        </div>
                        <div className="flex shrink-0 justify-end gap-2 border-t pt-4">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setReviewTarget(null)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={reviewing}
                                variant={
                                    reviewTarget?.action === 'reject'
                                        ? 'destructive'
                                        : 'default'
                                }
                            >
                                {reviewTarget?.action === 'approve' ? (
                                    <Check className="mr-2 size-4" />
                                ) : (
                                    <X className="mr-2 size-4" />
                                )}
                                {actionLabel}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}

function SummaryCard({
    label,
    value,
    icon: Icon,
    tone = 'default',
}: {
    label: string;
    value: number;
    icon: LucideIcon;
    tone?: 'default' | 'amber' | 'green' | 'muted';
}) {
    const iconStyles = {
        default: 'bg-primary/10 text-primary',
        amber: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
        green: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
        muted: 'bg-muted text-muted-foreground',
    };

    return (
        <div className="flex items-center justify-between rounded-xl border bg-card p-4">
            <div>
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="mt-1 text-2xl font-semibold tabular-nums">
                    {value}
                </p>
            </div>
            <span
                className={`flex size-10 items-center justify-center rounded-lg ${iconStyles[tone]}`}
            >
                <Icon className="size-5" />
            </span>
        </div>
    );
}

function StatusBadge({ status }: { status: LeaveStatus }) {
    const styles: Record<LeaveStatus, string> = {
        pending: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
        approved: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
        rejected: 'bg-muted text-muted-foreground',
    };

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${styles[status]}`}
        >
            <span className="size-1.5 rounded-full bg-current" />
            {statusLabels[status]}
        </span>
    );
}

function formatDate(value: string): string {
    const dateOnly = value.slice(0, 10);

    return new Intl.DateTimeFormat(undefined, {
        dateStyle: 'medium',
        timeZone: 'UTC',
    }).format(new Date(`${dateOnly}T00:00:00Z`));
}

LeaveRequestsIndex.layout = {
    breadcrumbs: [{ title: 'Leave requests', href: '/leave-requests' }],
};
