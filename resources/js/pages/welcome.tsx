import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    BriefcaseBusiness,
    Building2,
    ShieldCheck,
    UsersRound,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { dashboard, login, register } from '@/routes';

const features = [
    {
        icon: Building2,
        title: 'Clear team structure',
        description:
            'Keep departments organised and make ownership easy to understand.',
    },
    {
        icon: BriefcaseBusiness,
        title: 'Roles that make sense',
        description:
            'Connect positions to the right teams and keep information in one place.',
    },
    {
        icon: ShieldCheck,
        title: 'The right access',
        description:
            'Give HR teams the tools they need while keeping navigation focused.',
    },
];

export default function Welcome() {
    const { auth } = usePage().props;

    return (
        <>
            <Head title="Welcome" />
            <div className="min-h-screen bg-background text-foreground">
                <header className="border-b border-border bg-card">
                    <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4">
                        <Link
                            href={auth.user ? dashboard() : '/'}
                            className="flex items-center gap-3 rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                        >
                            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                                <UsersRound className="h-5 w-5" />
                            </span>
                            <span className="text-sm font-semibold tracking-tight sm:text-base">
                                People Operations
                            </span>
                        </Link>
                        <div className="flex items-center gap-2">
                            {auth.user ? (
                                <Button asChild>
                                    <Link href={dashboard()}>
                                        Open workspace
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                </Button>
                            ) : (
                                <>
                                    <Button asChild variant="ghost">
                                        <Link href={login()}>Sign in</Link>
                                    </Button>
                                    <Button asChild>
                                        <Link href={register()}>
                                            Get started
                                            <ArrowRight className="h-4 w-4" />
                                        </Link>
                                    </Button>
                                </>
                            )}
                        </div>
                    </nav>
                </header>

                <main className="mx-auto max-w-7xl px-6 py-10 md:py-16">
                    <section className="grid overflow-hidden rounded-2xl border border-border bg-card shadow-sm lg:grid-cols-[1.25fr_0.75fr]">
                        <div className="flex flex-col items-start justify-center p-7 md:p-12">
                            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-secondary px-3 py-1 text-xs font-semibold tracking-wide text-secondary-foreground">
                                <span className="h-2 w-2 rounded-full bg-primary" />
                                PEOPLE-FIRST HR
                            </span>
                            <h1 className="max-w-2xl text-4xl leading-tight font-semibold tracking-tight text-foreground sm:text-5xl">
                                A better way to organise your people.
                            </h1>
                            <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground">
                                Bring departments, positions and people
                                operations into one clear, easy-to-use
                                workspace.
                            </p>
                            <div className="mt-8 flex flex-wrap gap-3">
                                {auth.user ? (
                                    <Button asChild size="lg">
                                        <Link href={dashboard()}>
                                            Open your workspace
                                            <ArrowRight className="h-4 w-4" />
                                        </Link>
                                    </Button>
                                ) : (
                                    <>
                                        <Button asChild size="lg">
                                            <Link href={register()}>
                                                Get started
                                                <ArrowRight className="h-4 w-4" />
                                            </Link>
                                        </Button>
                                        <Button
                                            asChild
                                            variant="outline"
                                            size="lg"
                                        >
                                            <Link href={login()}>Sign in</Link>
                                        </Button>
                                    </>
                                )}
                            </div>
                        </div>

                        <div className="flex min-h-72 flex-col justify-between gap-8 border-t border-border bg-secondary/60 p-7 md:p-10 lg:border-t-0 lg:border-l">
                            <div>
                                <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-primary/20 bg-card text-primary shadow-sm">
                                    <UsersRound className="h-6 w-6" />
                                </span>
                                <h2 className="mt-6 text-xl font-semibold tracking-tight">
                                    One workspace.
                                    <br />
                                    A more connected team.
                                </h2>
                                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                                    Spend less time searching for information
                                    and more time supporting your people.
                                </p>
                            </div>
                            <div className="flex items-center gap-3 border-t border-border pt-5 text-sm font-medium text-foreground">
                                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                                    <ShieldCheck className="h-4 w-4" />
                                </span>
                                Organised, clear, and role-aware
                            </div>
                        </div>
                    </section>

                    <section className="mt-12 space-y-5 md:mt-16">
                        <div className="max-w-xl">
                            <h2 className="text-2xl font-semibold tracking-tight">
                                Built for everyday people operations
                            </h2>
                            <p className="mt-2 text-sm leading-6 text-muted-foreground">
                                Simple tools that help your organisation stay
                                structured and in sync.
                            </p>
                        </div>
                        <div className="grid gap-4 md:grid-cols-3">
                            {features.map(
                                ({ icon: Icon, title, description }) => (
                                    <article
                                        key={title}
                                        className="rounded-xl border border-border bg-card p-5 shadow-sm"
                                    >
                                        <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-primary/20 bg-secondary text-primary">
                                            <Icon className="h-5 w-5" />
                                        </span>
                                        <h3 className="mt-4 font-semibold">
                                            {title}
                                        </h3>
                                        <p className="mt-2 text-sm leading-6 text-muted-foreground">
                                            {description}
                                        </p>
                                    </article>
                                ),
                            )}
                        </div>
                    </section>
                </main>

                <footer className="border-t border-border">
                    <div className="mx-auto flex max-w-7xl flex-col gap-2 px-6 py-5 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
                        <span>People Operations</span>
                        <span>Thoughtful tools for stronger teams.</span>
                    </div>
                </footer>
            </div>
        </>
    );
}
