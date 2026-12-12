import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    BriefcaseBusiness,
    Building2,
    CircleHelp,
    UsersRound,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { dashboard } from '@/routes';
import type { Auth } from '@/types';

export default function Dashboard() {
    const { auth } = usePage<{ auth: Auth }>().props;
    const isHr = auth.user.role === 'admin' || auth.user.role === 'hr';
    const firstName = auth.user.name.trim().split(/\s+/)[0] || auth.user.name;

    return (
        <>
            <Head title="Dashboard" />
            <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8">
                <section className="relative overflow-hidden rounded-xl border border-primary/20 bg-primary p-7 text-primary-foreground shadow-sm md:p-10">
                    <div className="absolute -top-20 -right-12 h-64 w-64 rounded-full border-[32px] border-primary-foreground/10" />
                    <div className="absolute right-24 -bottom-28 h-56 w-56 rounded-full border-[28px] border-primary-foreground/10" />
                    <div className="relative max-w-2xl space-y-5">
                        <span className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/25 bg-primary-foreground/10 px-3 py-1 text-xs font-semibold tracking-wide">
                            <UsersRound className="h-4 w-4" />
                            PEOPLE OPERATIONS
                        </span>
                        <div className="space-y-2">
                            <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
                                Welcome back, {firstName}
                            </h1>
                            <p className="max-w-xl text-sm leading-6 text-primary-foreground/85 md:text-base">
                                {isHr
                                    ? 'Your workspace for keeping teams organised and people supported.'
                                    : 'Your people workspace is ready. Find helpful account links and reach out to HR whenever you need support.'}
                            </p>
                        </div>
                        {isHr && (
                            <Button
                                asChild
                                variant="secondary"
                                className="bg-primary-foreground text-primary hover:bg-primary-foreground/90"
                            >
                                <Link href="/departments">
                                    Manage departments
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                            </Button>
                        )}
                    </div>
                </section>

                {isHr ? (
                    <section className="space-y-4">
                        <div>
                            <h2 className="text-xl font-semibold tracking-tight">
                                Workspace shortcuts
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Jump straight to the tools you use most.
                            </p>
                        </div>
                        <div className="grid gap-4 md:grid-cols-2">
                            <Link
                                href="/departments"
                                className="group rounded-xl border border-border bg-card p-5 shadow-sm transition-colors hover:border-primary/60 hover:bg-accent/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                            >
                                <div className="flex items-start justify-between gap-4">
                                    <span className="flex h-11 w-11 items-center justify-center rounded-lg border border-primary/20 bg-secondary text-primary">
                                        <Building2 className="h-5 w-5" />
                                    </span>
                                    <ArrowRight className="h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
                                </div>
                                <h3 className="mt-5 font-semibold">
                                    Departments
                                </h3>
                                <p className="mt-1 text-sm leading-5 text-muted-foreground">
                                    Organise teams and keep department details
                                    up to date.
                                </p>
                            </Link>

                            <Link
                                href="/positions"
                                className="group rounded-xl border border-border bg-card p-5 shadow-sm transition-colors hover:border-primary/60 hover:bg-accent/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                            >
                                <div className="flex items-start justify-between gap-4">
                                    <span className="flex h-11 w-11 items-center justify-center rounded-lg border border-primary/20 bg-secondary text-primary">
                                        <BriefcaseBusiness className="h-5 w-5" />
                                    </span>
                                    <ArrowRight className="h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
                                </div>
                                <h3 className="mt-5 font-semibold">
                                    Positions
                                </h3>
                                <p className="mt-1 text-sm leading-5 text-muted-foreground">
                                    Review job titles and their department
                                    assignments.
                                </p>
                            </Link>
                        </div>
                    </section>
                ) : (
                    <section className="flex items-start gap-4 rounded-xl border border-border bg-card p-5 shadow-sm">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-secondary text-primary">
                            <CircleHelp className="h-5 w-5" />
                        </span>
                        <div>
                            <h2 className="font-semibold">Need a hand?</h2>
                            <p className="mt-1 text-sm leading-5 text-muted-foreground">
                                Your HR team can help with questions about your
                                role, department, or account.
                            </p>
                        </div>
                    </section>
                )}
            </main>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
