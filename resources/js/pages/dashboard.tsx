import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { Auth } from '@/types';
import type { Role } from '@/types/hr';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Building2,
    CalendarCheck,
    CalendarDays,
    CheckCircle2,
    Clock3,
    FileText,
    HandHelping,
    UserRoundPlus,
    UsersRound,
    Wallet,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface DashboardStats {
    headcount: number;
    active: number;
    on_leave: number;
    new_hires: number;
    pending_leave: number;
    present: number;
    late: number;
    absent: number;
}

interface DepartmentHeadcount {
    name: string;
    count: number;
}

interface PendingRequest {
    id: number;
    employee: string | null;
    leave_type: string | null;
    start_date: string | null;
    end_date: string | null;
    days: number;
}

interface RecentHire {
    id: number;
    name: string;
    department: string | null;
    position: string | null;
    hire_date: string | null;
}

interface PersonalDashboard {
    has_employee_record: boolean;
    attendance: {
        status: string;
        clock_in: string | null;
        clock_out: string | null;
    } | null;
    leave_balances: {
        type: string | null;
        paid: boolean;
        entitled: number;
        used: number;
        remaining: number;
    }[];
    recent_requests: {
        id: number;
        leave_type: string | null;
        start_date: string | null;
        end_date: string | null;
        status: string;
    }[];
}

interface Props {
    today: string;
    role: Role;
    stats: DashboardStats | null;
    headcountByDepartment: DepartmentHeadcount[];
    pendingRequests: PendingRequest[];
    recentHires: RecentHire[];
    personal: PersonalDashboard | null;
}

export default function Dashboard({
    today,
    role,
    stats,
    headcountByDepartment,
    pendingRequests,
    recentHires,
    personal,
}: Props) {
    const { auth } = usePage<{ auth: Auth }>().props;
    const firstName = auth.user.name.trim().split(/\s+/)[0] || auth.user.name;
    const isHr = role === 'admin' || role === 'hr';

    return (
        <>
            <Head title="Dashboard" />
            <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6">
                <header className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <p className="text-sm font-medium text-muted-foreground">
                            {formatLongDate(today)}
                        </p>
                        <h1 className="mt-1 text-2xl font-semibold tracking-tight md:text-3xl">
                            Welcome back, {firstName}
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {isHr
                                ? 'Here is what is happening across your people operations.'
                                : role === 'manager'
                                  ? 'A quick overview of your team and today’s activity.'
                                  : 'Your personal work and leave overview.'}
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {role === 'admin' || role === 'hr' ? (
                            <>
                                <Button asChild variant="outline">
                                    <Link href="/employees">
                                        <UsersRound className="mr-2 size-4" />
                                        Employees
                                    </Link>
                                </Button>
                                <Button asChild>
                                    <Link href="/leave-requests">
                                        Review leave
                                        <ArrowRight className="ml-2 size-4" />
                                    </Link>
                                </Button>
                            </>
                        ) : (
                            <Button asChild>
                                <Link href="/attendance">
                                    <CalendarCheck className="mr-2 size-4" />
                                    Open attendance
                                </Link>
                            </Button>
                        )}
                    </div>
                </header>

                {stats ? (
                    <OrganizationDashboard
                        role={role}
                        stats={stats}
                        headcountByDepartment={headcountByDepartment}
                        pendingRequests={pendingRequests}
                        recentHires={recentHires}
                    />
                ) : (
                    <PersonalDashboardView personal={personal} today={today} />
                )}
            </main>
        </>
    );
}

function OrganizationDashboard({
    role,
    stats,
    headcountByDepartment,
    pendingRequests,
    recentHires,
}: {
    role: Role;
    stats: DashboardStats;
    headcountByDepartment: DepartmentHeadcount[];
    pendingRequests: PendingRequest[];
    recentHires: RecentHire[];
}) {
    const isHr = role === 'admin' || role === 'hr';
    const cards: MetricCardProps[] = [
        {
            label: isHr ? 'Total employees' : 'Team members',
            value: stats.headcount,
            icon: UsersRound,
            color: 'teal',
        },
        {
            label: 'Active',
            value: stats.active,
            icon: CheckCircle2,
            color: 'green',
        },
        {
            label: 'On leave',
            value: stats.on_leave,
            icon: CalendarDays,
            color: 'amber',
        },
        {
            label: 'Joined this month',
            value: stats.new_hires,
            icon: UserRoundPlus,
            color: 'blue',
        },
        {
            label: 'Pending leave',
            value: stats.pending_leave,
            icon: Clock3,
            color: 'violet',
            href: isHr ? '/leave-requests' : undefined,
        },
    ];

    return (
        <>
            <section
                className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5"
                aria-label="People summary"
            >
                {cards.map((card) => (
                    <MetricCard key={card.label} {...card} />
                ))}
            </section>

            <section className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
                <div className="rounded-xl border bg-card p-5">
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <h2 className="font-semibold tracking-tight">
                                {isHr
                                    ? 'People by department'
                                    : 'Team overview'}
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                {isHr
                                    ? 'Current employee distribution across departments.'
                                    : 'Your direct reports, grouped by department.'}
                            </p>
                        </div>
                        <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <Building2 className="size-4" />
                        </span>
                    </div>

                    {headcountByDepartment.length === 0 ? (
                        <EmptyMessage message="No department assignments to show yet." />
                    ) : (
                        <div className="mt-5 space-y-4">
                            {headcountByDepartment.map((department) => {
                                const width =
                                    stats.headcount === 0
                                        ? 0
                                        : (department.count / stats.headcount) *
                                          100;

                                return (
                                    <div
                                        key={department.name}
                                        className="space-y-2"
                                    >
                                        <div className="flex items-center justify-between gap-3 text-sm">
                                            <span className="truncate font-medium">
                                                {department.name}
                                            </span>
                                            <span className="shrink-0 text-muted-foreground tabular-nums">
                                                {department.count}
                                            </span>
                                        </div>
                                        <div
                                            className="h-2 overflow-hidden rounded-full bg-muted"
                                            role="progressbar"
                                            aria-label={`${department.name} employee share`}
                                            aria-valuemin={0}
                                            aria-valuemax={100}
                                            aria-valuenow={Math.round(width)}
                                        >
                                            <div
                                                className="h-full rounded-full bg-primary/70 transition-all"
                                                style={{ width: `${width}%` }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                <div className="rounded-xl border bg-card p-5">
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <h2 className="font-semibold tracking-tight">
                                Today’s attendance
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Recorded attendance for your{' '}
                                {isHr ? 'organization' : 'team'}.
                            </p>
                        </div>
                        <span className="flex size-9 items-center justify-center rounded-lg bg-secondary text-primary">
                            <CalendarCheck className="size-4" />
                        </span>
                    </div>
                    <div className="mt-5 grid grid-cols-3 gap-2">
                        <AttendanceCount
                            label="Present"
                            value={stats.present}
                            tone="green"
                        />
                        <AttendanceCount
                            label="Late"
                            value={stats.late}
                            tone="amber"
                        />
                        <AttendanceCount
                            label="Absent"
                            value={stats.absent}
                            tone="rose"
                        />
                    </div>
                    <Button asChild variant="outline" className="mt-5 w-full">
                        <Link href="/timesheets">
                            View timesheets
                            <ArrowRight className="ml-2 size-4" />
                        </Link>
                    </Button>
                </div>
            </section>

            <section className="grid gap-4 lg:grid-cols-2">
                <div className="rounded-xl border bg-card p-5">
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <h2 className="font-semibold tracking-tight">
                                {isHr
                                    ? 'Leave requests to review'
                                    : 'Team leave requests'}
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                {isHr
                                    ? 'The latest requests awaiting a decision.'
                                    : 'Pending leave requests from your direct reports.'}
                            </p>
                        </div>
                        {isHr && (
                            <Link
                                href="/leave-requests"
                                className="text-sm font-medium text-primary hover:underline"
                            >
                                View all
                            </Link>
                        )}
                    </div>
                    {pendingRequests.length === 0 ? (
                        <EmptyMessage message="Nothing is waiting for review." />
                    ) : (
                        <div className="mt-4 divide-y">
                            {pendingRequests.map((request) => (
                                <div
                                    key={request.id}
                                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                                >
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-medium">
                                            {request.employee ??
                                                'Unknown employee'}
                                        </p>
                                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                                            {request.leave_type ?? 'Leave'} ·{' '}
                                            {formatDate(request.start_date)} –{' '}
                                            {formatDate(request.end_date)}
                                        </p>
                                    </div>
                                    <Badge
                                        variant="secondary"
                                        className="shrink-0"
                                    >
                                        {request.days}{' '}
                                        {request.days === 1 ? 'day' : 'days'}
                                    </Badge>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="rounded-xl border bg-card p-5">
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <h2 className="font-semibold tracking-tight">
                                Recent hires
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                The newest team members.
                            </p>
                        </div>
                        {isHr && (
                            <Link
                                href="/employees"
                                className="text-sm font-medium text-primary hover:underline"
                            >
                                View all
                            </Link>
                        )}
                    </div>
                    {recentHires.length === 0 ? (
                        <EmptyMessage message="No hires to show yet." />
                    ) : (
                        <div className="mt-4 divide-y">
                            {recentHires.map((hire) => (
                                <div
                                    key={hire.id}
                                    className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
                                >
                                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                                        {initials(hire.name)}
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-medium">
                                            {hire.name}
                                        </p>
                                        <p className="truncate text-xs text-muted-foreground">
                                            {[hire.position, hire.department]
                                                .filter(Boolean)
                                                .join(' · ') || 'No assignment'}
                                        </p>
                                    </div>
                                    <span className="shrink-0 text-xs text-muted-foreground">
                                        {formatDate(hire.hire_date)}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            <section className="rounded-xl border bg-card p-5">
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <h2 className="font-semibold tracking-tight">
                            Workspace shortcuts
                        </h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Jump to a people operations workspace.
                        </p>
                    </div>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {(isHr
                        ? [
                              {
                                  title: 'Employees',
                                  description: 'Manage your workforce',
                                  href: '/employees',
                                  icon: UsersRound,
                              },
                              {
                                  title: 'Departments',
                                  description: 'Organize your teams',
                                  href: '/departments',
                                  icon: Building2,
                              },
                              {
                                  title: 'Leave types',
                                  description: 'Review leave policies',
                                  href: '/leave-types',
                                  icon: CalendarDays,
                              },
                              {
                                  title: 'Payslips',
                                  description: 'View monthly payroll',
                                  href: '/payslips',
                                  icon: Wallet,
                              },
                          ]
                        : [
                              {
                                  title: 'Timesheets',
                                  description: 'Review team attendance',
                                  href: '/timesheets',
                                  icon: CalendarCheck,
                              },
                              {
                                  title: 'Attendance',
                                  description: 'Open your attendance',
                                  href: '/attendance',
                                  icon: Clock3,
                              },
                          ]
                    ).map((item) => (
                        <Link
                            key={item.title}
                            href={item.href}
                            className="group flex items-center gap-3 rounded-lg border bg-background p-3 transition-colors hover:border-primary/40 hover:bg-accent/40"
                        >
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
                                <item.icon className="size-4" />
                            </span>
                            <span className="min-w-0 flex-1">
                                <span className="block truncate text-sm font-medium">
                                    {item.title}
                                </span>
                                <span className="block truncate text-xs text-muted-foreground">
                                    {item.description}
                                </span>
                            </span>
                            <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                        </Link>
                    ))}
                </div>
            </section>
        </>
    );
}

function PersonalDashboardView({
    personal,
    today,
}: {
    personal: PersonalDashboard | null;
    today: string;
}) {
    if (!personal?.has_employee_record) {
        return (
            <section className="flex items-start gap-4 rounded-xl border bg-card p-5">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <HandHelping className="size-5" />
                </span>
                <div>
                    <h2 className="font-semibold">
                        Your HR profile is not linked yet
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Ask your HR team to connect your account with your
                        employee profile to see attendance and leave details.
                    </p>
                </div>
            </section>
        );
    }

    return (
        <>
            <section className="grid gap-4 lg:grid-cols-[1fr_1.5fr]">
                <div className="rounded-xl border bg-card p-5">
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <h2 className="font-semibold tracking-tight">
                                Today’s attendance
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                {formatLongDate(today)}
                            </p>
                        </div>
                        <span className="flex size-9 items-center justify-center rounded-lg bg-secondary text-primary">
                            <Clock3 className="size-4" />
                        </span>
                    </div>
                    {personal.attendance ? (
                        <div className="mt-5">
                            <StatusBadge status={personal.attendance.status} />
                            <div className="mt-4 grid grid-cols-2 gap-3">
                                <TimeValue
                                    label="Clock in"
                                    value={personal.attendance.clock_in}
                                />
                                <TimeValue
                                    label="Clock out"
                                    value={personal.attendance.clock_out}
                                />
                            </div>
                        </div>
                    ) : (
                        <p className="mt-5 rounded-lg bg-muted/60 p-3 text-sm text-muted-foreground">
                            No attendance has been recorded for you today.
                        </p>
                    )}
                    <Button asChild className="mt-5 w-full">
                        <Link href="/attendance">
                            Open attendance
                            <ArrowRight className="ml-2 size-4" />
                        </Link>
                    </Button>
                </div>

                <div className="rounded-xl border bg-card p-5">
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <h2 className="font-semibold tracking-tight">
                                Leave balance
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Your available entitlements for this year.
                            </p>
                        </div>
                        <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <CalendarDays className="size-4" />
                        </span>
                    </div>
                    {personal.leave_balances.length === 0 ? (
                        <EmptyMessage message="No leave balances have been set up for this year." />
                    ) : (
                        <div className="mt-4 grid gap-3 sm:grid-cols-2">
                            {personal.leave_balances.map((balance) => {
                                const usedPercent =
                                    balance.entitled > 0
                                        ? Math.min(
                                              100,
                                              (balance.used /
                                                  balance.entitled) *
                                                  100,
                                          )
                                        : 0;

                                return (
                                    <div
                                        key={balance.type}
                                        className="rounded-lg border bg-background p-3"
                                    >
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-medium">
                                                    {balance.type ??
                                                        'Leave type'}
                                                </p>
                                                <p className="mt-0.5 text-xs text-muted-foreground">
                                                    {balance.paid
                                                        ? 'Paid leave'
                                                        : 'Unpaid leave'}
                                                </p>
                                            </div>
                                            <p className="shrink-0 text-sm font-semibold tabular-nums">
                                                {balance.remaining}
                                                <span className="ml-1 text-xs font-normal text-muted-foreground">
                                                    left
                                                </span>
                                            </p>
                                        </div>
                                        <div
                                            className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted"
                                            role="progressbar"
                                            aria-label={`${balance.type ?? 'Leave'} days used`}
                                            aria-valuemin={0}
                                            aria-valuemax={100}
                                            aria-valuenow={Math.round(
                                                usedPercent,
                                            )}
                                        >
                                            <div
                                                className="h-full rounded-full bg-primary/70"
                                                style={{
                                                    width: `${usedPercent}%`,
                                                }}
                                            />
                                        </div>
                                        <p className="mt-1.5 text-xs text-muted-foreground">
                                            {balance.used} of {balance.entitled}{' '}
                                            days used
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </section>

            <section className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
                <div className="rounded-xl border bg-card p-5">
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <h2 className="font-semibold tracking-tight">
                                Recent leave activity
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                The latest status of your leave requests.
                            </p>
                        </div>
                        <span className="flex size-9 items-center justify-center rounded-lg bg-secondary text-primary">
                            <FileText className="size-4" />
                        </span>
                    </div>
                    {personal.recent_requests.length === 0 ? (
                        <EmptyMessage message="You do not have any leave requests yet." />
                    ) : (
                        <div className="mt-4 divide-y">
                            {personal.recent_requests.map((request) => (
                                <div
                                    key={request.id}
                                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                                >
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-medium">
                                            {request.leave_type ?? 'Leave'}
                                        </p>
                                        <p className="mt-0.5 text-xs text-muted-foreground">
                                            {formatDate(request.start_date)} –{' '}
                                            {formatDate(request.end_date)}
                                        </p>
                                    </div>
                                    <StatusBadge status={request.status} />
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="rounded-xl border bg-card p-5">
                    <h2 className="font-semibold tracking-tight">
                        Helpful links
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Common tools for your workday.
                    </p>
                    <div className="mt-4 space-y-2">
                        <HelpfulLink
                            href="/attendance"
                            icon={CalendarCheck}
                            label="Attendance"
                        />
                        <HelpfulLink
                            href="/settings/profile"
                            icon={HandHelping}
                            label="Account settings"
                        />
                    </div>
                </div>
            </section>
        </>
    );
}

interface MetricCardProps {
    label: string;
    value: number;
    icon: LucideIcon;
    color: 'teal' | 'green' | 'amber' | 'blue' | 'violet';
    href?: string;
}

function MetricCard({
    label,
    value,
    icon: Icon,
    color,
    href,
}: MetricCardProps) {
    const colorClass = {
        teal: 'bg-primary/10 text-primary',
        green: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
        amber: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
        blue: 'bg-sky-500/10 text-sky-700 dark:text-sky-300',
        violet: 'bg-violet-500/10 text-violet-700 dark:text-violet-300',
    }[color];

    const content = (
        <>
            <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-muted-foreground">
                    {label}
                </p>
                <span
                    className={`flex size-9 items-center justify-center rounded-lg ${colorClass}`}
                >
                    <Icon className="size-4" />
                </span>
            </div>
            <p className="mt-3 text-3xl font-semibold tracking-tight tabular-nums">
                {value.toLocaleString()}
            </p>
            {href && (
                <span className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary">
                    View requests
                    <ArrowRight className="size-3" />
                </span>
            )}
        </>
    );

    return href ? (
        <Link
            href={href}
            className="rounded-xl border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-accent/30"
        >
            {content}
        </Link>
    ) : (
        <div className="rounded-xl border bg-card p-4">{content}</div>
    );
}

function AttendanceCount({
    label,
    value,
    tone,
}: {
    label: string;
    value: number;
    tone: 'green' | 'amber' | 'rose';
}) {
    const toneClass = {
        green: 'text-emerald-700 dark:text-emerald-300',
        amber: 'text-amber-700 dark:text-amber-300',
        rose: 'text-rose-700 dark:text-rose-300',
    }[tone];

    return (
        <div className="rounded-lg bg-muted/60 px-3 py-4 text-center">
            <p className={`text-2xl font-semibold tabular-nums ${toneClass}`}>
                {value}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">{label}</p>
        </div>
    );
}

function TimeValue({ label, value }: { label: string; value: string | null }) {
    return (
        <div className="rounded-lg bg-muted/60 p-3">
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="mt-1 font-medium tabular-nums">{value ?? '—'}</p>
        </div>
    );
}

function StatusBadge({ status }: { status: string }) {
    const normalized = status.toLowerCase();
    const classes =
        normalized === 'approved' || normalized === 'present'
            ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
            : normalized === 'rejected' || normalized === 'absent'
              ? 'border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-300'
              : normalized === 'late'
                ? 'border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                : 'border-border bg-muted text-muted-foreground';

    return (
        <Badge variant="outline" className={`capitalize ${classes}`}>
            {normalized.replaceAll('_', ' ')}
        </Badge>
    );
}

function HelpfulLink({
    href,
    icon: Icon,
    label,
}: {
    href: string;
    icon: LucideIcon;
    label: string;
}) {
    return (
        <Link
            href={href}
            className="flex items-center gap-3 rounded-lg border bg-background p-3 text-sm font-medium transition-colors hover:border-primary/40 hover:bg-accent/40"
        >
            <Icon className="size-4 text-primary" />
            <span className="flex-1">{label}</span>
            <ArrowRight className="size-4 text-muted-foreground" />
        </Link>
    );
}

function EmptyMessage({ message }: { message: string }) {
    return (
        <p className="mt-4 rounded-lg bg-muted/50 px-3 py-4 text-sm text-muted-foreground">
            {message}
        </p>
    );
}

function formatLongDate(value: string): string {
    const date = parseDate(value);

    return (
        date?.toLocaleDateString(undefined, {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
            year: 'numeric',
        }) ?? ''
    );
}

function formatDate(value: string | null): string {
    if (!value) {
        return '—';
    }

    return (
        parseDate(value)?.toLocaleDateString(undefined, {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        }) ?? '—'
    );
}

function parseDate(value: string): Date | null {
    const [year, month, day] = value.slice(0, 10).split('-').map(Number);

    if (!year || !month || !day) {
        return null;
    }

    const date = new Date(year, month - 1, day);

    return Number.isNaN(date.getTime()) ? null : date;
}

function initials(name: string): string {
    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0] ?? '')
        .join('')
        .toUpperCase();
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: '/dashboard',
        },
    ],
};
