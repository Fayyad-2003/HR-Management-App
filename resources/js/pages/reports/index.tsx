import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Head } from '@inertiajs/react';
import {
    CalendarCheck,
    CalendarDays,
    FileBarChart,
    FileDown,
    FileSpreadsheet,
    FileText,
    UsersRound,
    Wallet,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { type FormEvent, useState } from 'react';

type ReportKey = 'employees' | 'attendance' | 'leave_requests' | 'payslips';
type ExportFormat = 'csv' | 'xlsx' | 'pdf';

interface ReportOption {
    key: ReportKey;
    title: string;
    description: string;
    icon: LucideIcon;
}

const reports: ReportOption[] = [
    {
        key: 'employees',
        title: 'Employee roster',
        description: 'Employee profiles, roles, hire dates, and salary.',
        icon: UsersRound,
    },
    {
        key: 'attendance',
        title: 'Attendance',
        description: 'Daily clock-in/out records and calculated hours.',
        icon: CalendarCheck,
    },
    {
        key: 'leave_requests',
        title: 'Leave requests',
        description: 'Leave dates, request status, and review details.',
        icon: CalendarDays,
    },
    {
        key: 'payslips',
        title: 'Payslips',
        description: 'Pay period, gross pay, deductions, and net pay.',
        icon: Wallet,
    },
];

const formats: { key: ExportFormat; label: string; icon: LucideIcon }[] = [
    { key: 'csv', label: 'CSV', icon: FileText },
    { key: 'xlsx', label: 'Excel workbook', icon: FileSpreadsheet },
    { key: 'pdf', label: 'PDF document', icon: FileBarChart },
];

export default function ReportsIndex({
    fromDate,
    toDate,
}: {
    fromDate: string;
    toDate: string;
}) {
    const [report, setReport] = useState<ReportKey>('employees');
    const [format, setFormat] = useState<ExportFormat>('xlsx');
    const [startDate, setStartDate] = useState(fromDate);
    const [endDate, setEndDate] = useState(toDate);
    const dateRangeApplies = report !== 'employees';

    function exportReport(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const query = new URLSearchParams({ report, format });
        if (dateRangeApplies) {
            query.set('from_date', startDate);
            query.set('to_date', endDate);
        }

        window.location.assign(`/reports/export?${query.toString()}`);
    }

    return (
        <>
            <Head title="Reports" />
            <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6">
                <header className="flex items-start gap-4">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <FileBarChart className="size-5" />
                    </span>
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Reports & exports
                        </h1>
                        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                            Create a downloadable report for your HR records.
                            Choose a dataset, file format, and reporting period.
                        </p>
                    </div>
                </header>

                <form onSubmit={exportReport} className="space-y-6">
                    <section className="space-y-3">
                        <div>
                            <h2 className="text-lg font-semibold tracking-tight">
                                Choose a report
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Exports include records available to HR and
                                administrators.
                            </p>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            {reports.map((item) => {
                                const Icon = item.icon;
                                const selected = report === item.key;

                                return (
                                    <button
                                        key={item.key}
                                        type="button"
                                        aria-pressed={selected}
                                        onClick={() => setReport(item.key)}
                                        className={`flex min-h-24 items-start gap-3 rounded-xl border p-4 text-left transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${
                                            selected
                                                ? 'border-primary/50 bg-primary/[0.04] ring-1 ring-primary/20'
                                                : 'bg-card hover:border-primary/30 hover:bg-accent/30'
                                        }`}
                                    >
                                        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
                                            <Icon className="size-4" />
                                        </span>
                                        <span className="min-w-0">
                                            <span className="block font-medium">
                                                {item.title}
                                            </span>
                                            <span className="mt-1 block text-sm leading-5 text-muted-foreground">
                                                {item.description}
                                            </span>
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </section>

                    <section className="grid gap-6 rounded-xl border bg-card p-5 md:grid-cols-2">
                        <div className="space-y-3">
                            <div>
                                <h2 className="font-semibold tracking-tight">
                                    Reporting period
                                </h2>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    {dateRangeApplies
                                        ? 'Filter records by their work, leave start, or pay-period date.'
                                        : 'The employee roster includes all employees.'}
                                </p>
                            </div>
                            {dateRangeApplies ? (
                                <div className="flex flex-wrap items-end gap-3">
                                    <div className="space-y-2">
                                        <Label htmlFor="report-from">
                                            From
                                        </Label>
                                        <Input
                                            id="report-from"
                                            type="date"
                                            required
                                            value={startDate}
                                            onChange={(event) =>
                                                setStartDate(event.target.value)
                                            }
                                            className="w-44"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="report-to">To</Label>
                                        <Input
                                            id="report-to"
                                            type="date"
                                            required
                                            min={startDate}
                                            value={endDate}
                                            onChange={(event) =>
                                                setEndDate(event.target.value)
                                            }
                                            className="w-44"
                                        />
                                    </div>
                                </div>
                            ) : (
                                <div className="flex items-center gap-2 rounded-lg bg-muted/60 px-3 py-2.5 text-sm text-muted-foreground">
                                    <UsersRound className="size-4" />
                                    No date filter
                                </div>
                            )}
                        </div>

                        <fieldset className="space-y-3">
                            <legend className="font-semibold tracking-tight">
                                File format
                            </legend>
                            <div className="grid gap-2">
                                {formats.map((item) => {
                                    const Icon = item.icon;
                                    const selected = format === item.key;

                                    return (
                                        <label
                                            key={item.key}
                                            className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-sm transition-colors ${
                                                selected
                                                    ? 'border-primary/40 bg-primary/[0.04]'
                                                    : 'hover:bg-accent/30'
                                            }`}
                                        >
                                            <input
                                                type="radio"
                                                name="format"
                                                value={item.key}
                                                checked={selected}
                                                onChange={() =>
                                                    setFormat(item.key)
                                                }
                                                className="accent-primary"
                                            />
                                            <Icon className="size-4 text-primary" />
                                            <span>{item.label}</span>
                                        </label>
                                    );
                                })}
                            </div>
                        </fieldset>
                    </section>

                    <footer className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-muted/30 p-4">
                        <p className="max-w-xl text-sm text-muted-foreground">
                            Payroll and salary data is restricted to authorized
                            HR and administrator accounts.
                        </p>
                        <Button type="submit">
                            <FileDown className="mr-2 size-4" />
                            Export{' '}
                            {reports.find((item) => item.key === report)?.title}
                        </Button>
                    </footer>
                </form>
            </main>
        </>
    );
}

ReportsIndex.layout = {
    breadcrumbs: [
        {
            title: 'Reports',
            href: '/reports',
        },
    ],
};
