import { Button } from '@/components/ui/button';
import type { Attendance } from '@/types/hr';
import { Head, router } from '@inertiajs/react';
import {
    CalendarDays,
    CheckCircle2,
    Clock3,
    LogIn,
    LogOut,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

interface Props {
    hasEmployee: boolean;
    today: Attendance | null;
    recent: Attendance[];
}

type ClockAction = 'in' | 'out' | null;

export default function AttendanceIndex({ hasEmployee, today, recent }: Props) {
    const [processing, setProcessing] = useState<ClockAction>(null);
    const clockedIn = Boolean(today?.clock_in);
    const clockedOut = Boolean(today?.clock_out);

    function clockIn() {
        setProcessing('in');
        router.post(
            '/attendance/clock-in',
            {},
            {
                onSuccess: () => toast.success('Clocked in. Have a great day!'),
                onError: (errors) =>
                    toast.error(errors.clock ?? 'Unable to clock in.'),
                onFinish: () => setProcessing(null),
            },
        );
    }

    function clockOut() {
        setProcessing('out');
        router.post(
            '/attendance/clock-out',
            {},
            {
                onSuccess: () =>
                    toast.success('Clocked out. See you tomorrow!'),
                onError: (errors) =>
                    toast.error(errors.clock ?? 'Unable to clock out.'),
                onFinish: () => setProcessing(null),
            },
        );
    }

    return (
        <>
            <Head title="Attendance" />
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
                <header>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        My attendance
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Track your working hours and recent attendance.
                    </p>
                </header>

                {!hasEmployee ? (
                    <div className="rounded-xl border border-dashed bg-card px-6 py-12 text-center">
                        <CalendarDays className="mx-auto mb-3 size-9 text-muted-foreground" />
                        <p className="font-medium">
                            Your account is not linked to an employee record.
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Ask HR to link your account before clocking in.
                        </p>
                    </div>
                ) : (
                    <>
                        <section className="rounded-xl border bg-card p-5 sm:p-6">
                            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex items-start gap-4">
                                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                        <Clock3 className="size-5" />
                                    </span>
                                    <div>
                                        <p className="font-semibold">
                                            Today&apos;s attendance
                                        </p>
                                        <p className="mt-1 text-sm text-muted-foreground">
                                            {clockedOut
                                                ? `Completed ${formatTime(today?.clock_in)} – ${formatTime(today?.clock_out)}`
                                                : clockedIn
                                                  ? `Clocked in at ${formatTime(today?.clock_in)}`
                                                  : 'You have not clocked in today.'}
                                        </p>
                                        {clockedOut && (
                                            <span className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                                                <CheckCircle2 className="size-3.5" />
                                                Day completed
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <div className="flex gap-2 sm:justify-end">
                                    <Button
                                        onClick={clockIn}
                                        disabled={
                                            clockedIn || processing !== null
                                        }
                                    >
                                        <LogIn className="mr-2 size-4" />
                                        {processing === 'in'
                                            ? 'Clocking in...'
                                            : 'Clock in'}
                                    </Button>
                                    <Button
                                        onClick={clockOut}
                                        variant="outline"
                                        disabled={
                                            !clockedIn ||
                                            clockedOut ||
                                            processing !== null
                                        }
                                    >
                                        <LogOut className="mr-2 size-4" />
                                        {processing === 'out'
                                            ? 'Clocking out...'
                                            : 'Clock out'}
                                    </Button>
                                </div>
                            </div>
                        </section>

                        <section className="space-y-3">
                            <div>
                                <h2 className="text-lg font-semibold tracking-tight">
                                    Recent days
                                </h2>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Your latest attendance records.
                                </p>
                            </div>
                            {recent.length === 0 ? (
                                <div className="rounded-xl border border-dashed bg-card px-6 py-10 text-center text-sm text-muted-foreground">
                                    No attendance records yet.
                                </div>
                            ) : (
                                <div className="overflow-x-auto rounded-xl border bg-card">
                                    <table className="w-full min-w-[560px] text-sm">
                                        <thead>
                                            <tr>
                                                <th className="px-4 text-left">
                                                    Date
                                                </th>
                                                <th className="px-4 text-left">
                                                    Clock in
                                                </th>
                                                <th className="px-4 text-left">
                                                    Clock out
                                                </th>
                                                <th className="px-4 text-left">
                                                    Status
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y">
                                            {recent.map((row) => (
                                                <tr key={row.id}>
                                                    <td className="px-4 font-medium">
                                                        {formatDate(
                                                            row.work_date,
                                                        )}
                                                    </td>
                                                    <td className="px-4 text-muted-foreground">
                                                        {formatTime(
                                                            row.clock_in,
                                                        )}
                                                    </td>
                                                    <td className="px-4 text-muted-foreground">
                                                        {formatTime(
                                                            row.clock_out,
                                                        )}
                                                    </td>
                                                    <td className="px-4">
                                                        <AttendanceStatus
                                                            status={row.status}
                                                        />
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>
                    </>
                )}
            </div>
        </>
    );
}

function AttendanceStatus({ status }: { status: string }) {
    const styles: Record<string, string> = {
        present: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
        late: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
        absent: 'bg-muted text-muted-foreground',
    };
    const labels: Record<string, string> = {
        present: 'Present',
        late: 'Late',
        absent: 'Absent',
    };

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                styles[status] ?? styles.absent
            }`}
        >
            <span className="size-1.5 rounded-full bg-current" />
            {labels[status] ?? status}
        </span>
    );
}

function formatTime(value: string | null | undefined): string {
    if (!value) return '—';

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '—';

    return new Intl.DateTimeFormat(undefined, {
        hour: 'numeric',
        minute: '2-digit',
    }).format(date);
}

function formatDate(value: string): string {
    const dateOnly = value.slice(0, 10);
    const date = new Date(`${dateOnly}T00:00:00Z`);
    if (Number.isNaN(date.getTime())) return '—';

    return new Intl.DateTimeFormat(undefined, {
        dateStyle: 'medium',
        timeZone: 'UTC',
    }).format(date);
}

AttendanceIndex.layout = {
    breadcrumbs: [{ title: 'Attendance', href: '/attendance' }],
};
