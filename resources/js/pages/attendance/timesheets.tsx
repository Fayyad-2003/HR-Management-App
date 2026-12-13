import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { AttendanceStatus } from '@/types/hr';
import { Head, router } from '@inertiajs/react';
import {
    CalendarCheck,
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    Clock3,
    UserRoundCheck,
    UserRoundX,
} from 'lucide-react';
import { type FormEvent, useState } from 'react';
import type { LucideIcon } from 'lucide-react';

interface TimesheetRecord {
    id: number;
    employee: string | null;
    department: string | null;
    clock_in: string | null;
    clock_out: string | null;
    status: AttendanceStatus;
    hours: number | null;
}

interface Props {
    date: string;
    records: TimesheetRecord[];
    summary: {
        total: number;
        present: number;
        late: number;
        absent: number;
        total_hours: number;
    };
}

export default function TimesheetsIndex({ date, records, summary }: Props) {
    const [selectedDate, setSelectedDate] = useState(date);

    function showDate(event: FormEvent) {
        event.preventDefault();
        router.get(
            '/timesheets',
            { date: selectedDate },
            { preserveState: true, preserveScroll: true },
        );
    }

    function moveDate(days: number) {
        const nextDate = shiftDate(selectedDate, days);
        setSelectedDate(nextDate);
        router.get(
            '/timesheets',
            { date: nextDate },
            { preserveState: true, preserveScroll: true },
        );
    }

    function showToday() {
        const today = new Date();
        const todayValue = [
            today.getFullYear(),
            String(today.getMonth() + 1).padStart(2, '0'),
            String(today.getDate()).padStart(2, '0'),
        ].join('-');

        setSelectedDate(todayValue);
        router.get(
            '/timesheets',
            { date: todayValue },
            { preserveState: true, preserveScroll: true },
        );
    }

    return (
        <>
            <Head title="Timesheets" />
            <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
                <header className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Timesheets
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Review daily attendance and hours across your team.
                        </p>
                    </div>
                    <form
                        onSubmit={showDate}
                        className="flex flex-wrap items-center gap-2"
                    >
                        <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={() => moveDate(-1)}
                            aria-label="Previous day"
                        >
                            <ChevronLeft className="size-4" />
                        </Button>
                        <Input
                            type="date"
                            value={selectedDate}
                            onChange={(event) =>
                                setSelectedDate(event.target.value)
                            }
                            className="w-40"
                            aria-label="Timesheet date"
                        />
                        <Button type="submit" variant="secondary">
                            Show
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={() => moveDate(1)}
                            aria-label="Next day"
                        >
                            <ChevronRight className="size-4" />
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={showToday}
                        >
                            Today
                        </Button>
                    </form>
                </header>

                <section
                    className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5"
                    aria-label="Daily attendance summary"
                >
                    <SummaryCard
                        label="Records"
                        value={summary.total}
                        icon={CalendarCheck}
                    />
                    <SummaryCard
                        label="Present"
                        value={summary.present}
                        icon={UserRoundCheck}
                        tone="green"
                    />
                    <SummaryCard
                        label="Late"
                        value={summary.late}
                        icon={Clock3}
                        tone="amber"
                    />
                    <SummaryCard
                        label="Absent"
                        value={summary.absent}
                        icon={UserRoundX}
                        tone="muted"
                    />
                    <SummaryCard
                        label="Hours worked"
                        value={summary.total_hours.toFixed(1)}
                        icon={Clock3}
                    />
                </section>

                <section className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                        <div>
                            <h2 className="text-lg font-semibold tracking-tight">
                                Daily records
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                {formatDate(date)}
                            </p>
                        </div>
                    </div>

                    {records.length === 0 ? (
                        <div className="flex flex-col items-center rounded-xl border border-dashed bg-card px-6 py-14 text-center">
                            <CalendarDays className="mb-3 size-9 text-muted-foreground" />
                            <p className="font-medium">
                                No attendance records for this date
                            </p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Choose another day to view its timesheet.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto rounded-xl border bg-card">
                            <table className="w-full min-w-[760px] text-sm">
                                <thead>
                                    <tr>
                                        <th className="px-4 text-left">
                                            Employee
                                        </th>
                                        <th className="px-4 text-left">
                                            Department
                                        </th>
                                        <th className="px-4 text-left">
                                            Clock in
                                        </th>
                                        <th className="px-4 text-left">
                                            Clock out
                                        </th>
                                        <th className="px-4 text-right">
                                            Hours
                                        </th>
                                        <th className="px-4 text-left">
                                            Status
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {records.map((record) => (
                                        <tr key={record.id}>
                                            <td className="px-4 font-medium">
                                                {record.employee ??
                                                    'Unknown employee'}
                                            </td>
                                            <td className="px-4 text-muted-foreground">
                                                {record.department ?? '—'}
                                            </td>
                                            <td className="px-4 text-muted-foreground tabular-nums">
                                                {record.clock_in ?? '—'}
                                            </td>
                                            <td className="px-4 text-muted-foreground tabular-nums">
                                                {record.clock_out ?? '—'}
                                            </td>
                                            <td className="px-4 text-right tabular-nums">
                                                {record.hours === null
                                                    ? '—'
                                                    : record.hours.toFixed(1)}
                                            </td>
                                            <td className="px-4">
                                                <StatusBadge
                                                    status={record.status}
                                                />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </div>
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
    value: string | number;
    icon: LucideIcon;
    tone?: 'default' | 'green' | 'amber' | 'muted';
}) {
    const iconStyles = {
        default: 'bg-primary/10 text-primary',
        green: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
        amber: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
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

function StatusBadge({ status }: { status: AttendanceStatus }) {
    const styles: Record<AttendanceStatus, string> = {
        present: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
        late: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
        absent: 'bg-muted text-muted-foreground',
    };
    const labels: Record<AttendanceStatus, string> = {
        present: 'Present',
        late: 'Late',
        absent: 'Absent',
    };

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${styles[status]}`}
        >
            <span className="size-1.5 rounded-full bg-current" />
            {labels[status]}
        </span>
    );
}

function shiftDate(value: string, days: number): string {
    const date = new Date(`${value}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() + days);
    return date.toISOString().slice(0, 10);
}

function formatDate(value: string): string {
    const date = new Date(`${value.slice(0, 10)}T00:00:00Z`);

    if (Number.isNaN(date.getTime())) return value;

    return new Intl.DateTimeFormat(undefined, {
        dateStyle: 'full',
        timeZone: 'UTC',
    }).format(date);
}

TimesheetsIndex.layout = {
    breadcrumbs: [{ title: 'Timesheets', href: '/timesheets' }],
};
