import { Link, usePage } from "@inertiajs/react";
import {
    BookOpen,
    BriefcaseBusiness,
    Building2,
    CalendarCheck,
    CalendarDays,
    ClipboardCheck,
    Clock,
    FileBarChart,
    FolderGit2,
    LayoutGrid,
    ReceiptText,
    UsersRound,
} from "lucide-react";
import AppLogo from "@/components/app-logo";
import { NavFooter } from "@/components/nav-footer";
import { NavMain } from "@/components/nav-main";
import { NavUser } from "@/components/nav-user";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar";
import { dashboard } from "@/routes";
import type { Auth, NavItem } from "@/types";

type Role = Auth["user"]["role"];

type GatedNavItem = NavItem & { roles?: Role[] };

const mainNavItems: GatedNavItem[] = [
    {
        title: "Dashboard",
        href: dashboard(),
        icon: LayoutGrid,
    },
    {
        title: "Employees",
        href: "/employees",
        icon: UsersRound,
        roles: ["admin", "hr"],
    },
    {
        title: "Departments",
        href: "/departments",
        icon: Building2,
        roles: ["admin", "hr"],
    },
    {
        title: "Positions",
        href: "/positions",
        icon: BriefcaseBusiness,
        roles: ["admin", "hr"],
    },
    {
        title: "Payslips",
        href: "/payslips",
        icon: ReceiptText,
        roles: ["admin", "hr"],
    },
    {
        title: "Reports",
        href: "/reports",
        icon: FileBarChart,
        roles: ["admin", "hr"],
    },
    {
        title: "Leave types",
        href: "/leave-types",
        icon: CalendarDays,
        roles: ["admin", "hr"],
    },
    {
        title: "Leave requests",
        href: "/leave-requests",
        icon: ClipboardCheck,
    },
    {
        title: "Attendance",
        href: "/attendance",
        icon: Clock,
    },
    {
        title: "Timesheets",
        href: "/timesheets",
        icon: CalendarCheck,
        roles: ["admin", "hr", "manager"],
    },
];

const footerNavItems: NavItem[] = [
    {
        title: "Repository",
        href: "https://github.com/laravel/react-starter-kit",
        icon: FolderGit2,
    },
    {
        title: "Documentation",
        href: "https://laravel.com/docs/starter-kits#react",
        icon: BookOpen,
    },
];

export function AppSidebar() {
    const { auth } = usePage<{ auth: Auth }>().props;
    const role = auth.user.role;

    const items = mainNavItems.filter(
        (item) => !item.roles || item.roles.includes(role),
    );
    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={items} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
