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
import type {
    Department,
    Employee,
    EmploymentStatus,
    Paginated,
    Position,
} from '@/types/hr';
import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    BriefcaseBusiness,
    CalendarDays,
    Mail,
    Pencil,
    Plus,
    Search,
    Trash2,
    UsersRound,
    X,
} from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { toast } from 'sonner';

interface ManagerOption {
    id: number;
    first_name: string;
    last_name: string;
}

interface Props {
    employees: Paginated<Employee>;
    departments: Pick<Department, 'id' | 'name'>[];
    positions: Pick<Position, 'id' | 'department_id' | 'title'>[];
    managers: ManagerOption[];
    filters: {
        search: string;
        department: string | number;
        status: string;
    };
}

const emptyForm = {
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    department_id: '',
    position_id: '',
    manager_id: '',
    hire_date: '',
    employment_status: 'active' as EmploymentStatus,
    salary: '0',
    address: '',
};

type EmployeeForm = ReturnType<typeof useForm<typeof emptyForm>>;

const statusLabels: Record<EmploymentStatus, string> = {
    active: 'Active',
    on_leave: 'On leave',
    terminated: 'Terminated',
};

export default function EmployeesIndex({
    employees,
    departments,
    positions,
    managers,
    filters,
}: Props) {
    const [showCreate, setShowCreate] = useState(false);
    const [editing, setEditing] = useState<Employee | null>(null);
    const [search, setSearch] = useState(filters.search);
    const [departmentFilter, setDepartmentFilter] = useState(
        filters.department.toString(),
    );
    const [statusFilter, setStatusFilter] = useState(filters.status);

    const createForm = useForm({ ...emptyForm });
    const editForm = useForm({ ...emptyForm });

    function submitCreate(event: FormEvent) {
        event.preventDefault();
        createForm.post('/employees', {
            onSuccess: () => {
                toast.success('Employee added.');
                setShowCreate(false);
                createForm.reset();
            },
            onError: () => toast.error('Please check the employee details.'),
        });
    }

    function openEdit(employee: Employee) {
        setEditing(employee);
        editForm.setData({
            first_name: employee.first_name,
            last_name: employee.last_name,
            email: employee.email,
            phone: employee.phone ?? '',
            department_id: employee.department_id?.toString() ?? '',
            position_id: employee.position_id?.toString() ?? '',
            manager_id: employee.manager_id?.toString() ?? '',
            hire_date: employee.hire_date,
            employment_status: employee.employment_status,
            salary: employee.salary,
            address: employee.address ?? '',
        });
    }

    function submitEdit(event: FormEvent) {
        event.preventDefault();
        if (!editing) return;

        editForm.patch(`/employees/${editing.id}`, {
            onSuccess: () => {
                toast.success('Employee updated.');
                setEditing(null);
                editForm.reset();
            },
            onError: () => toast.error('Please check the employee details.'),
        });
    }

    function handleDelete(employee: Employee) {
        if (!confirm(`Delete ${employee.full_name}?`)) return;

        router.delete(`/employees/${employee.id}`, {
            onSuccess: () => toast.success('Employee deleted.'),
            onError: () =>
                toast.error(
                    'This employee has HR records and cannot be deleted.',
                ),
        });
    }

    function submitSearch(event: FormEvent) {
        event.preventDefault();
        router.get(
            '/employees',
            {
                search: search || undefined,
                department: departmentFilter || undefined,
                status: statusFilter || undefined,
            },
            { preserveState: true, preserveScroll: true },
        );
    }

    function clearFilters() {
        setSearch('');
        setDepartmentFilter('');
        setStatusFilter('');
        router.get('/employees', {}, { preserveState: true });
    }

    const hasFilters = Boolean(
        filters.search || filters.department || filters.status,
    );

    return (
        <>
            <Head title="Employees" />
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Employees
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Manage employee details and team assignments.
                    </p>
                </div>
                <Button onClick={() => setShowCreate(true)}>
                    <Plus className="mr-2 size-4" />
                    Add employee
                </Button>
            </div>

            <form
                onSubmit={submitSearch}
                className="mb-5 flex flex-wrap items-center gap-2"
            >
                <div className="relative min-w-56 flex-1 sm:max-w-sm">
                    <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        className="pl-9"
                        placeholder="Search employees..."
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                    />
                </div>
                <Select
                    value={departmentFilter || 'all'}
                    onValueChange={(value) =>
                        setDepartmentFilter(value === 'all' ? '' : value)
                    }
                >
                    <SelectTrigger className="w-full sm:w-48">
                        <SelectValue placeholder="All departments" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All departments</SelectItem>
                        {departments.map((department) => (
                            <SelectItem
                                key={department.id}
                                value={department.id.toString()}
                            >
                                {department.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <Select
                    value={statusFilter || 'all'}
                    onValueChange={(value) =>
                        setStatusFilter(value === 'all' ? '' : value)
                    }
                >
                    <SelectTrigger className="w-full sm:w-40">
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

            {employees.data.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-20 text-center">
                    <UsersRound className="mb-3 size-10 text-muted-foreground" />
                    <p className="font-medium">
                        {hasFilters
                            ? 'No matching employees'
                            : 'No employees yet'}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {hasFilters
                            ? 'Try adjusting your search or filters.'
                            : 'Add an employee to start building your team.'}
                    </p>
                    {hasFilters ? (
                        <Button
                            className="mt-4"
                            variant="outline"
                            onClick={clearFilters}
                        >
                            Clear filters
                        </Button>
                    ) : (
                        <Button
                            className="mt-4"
                            onClick={() => setShowCreate(true)}
                        >
                            <Plus className="mr-2 size-4" />
                            Add employee
                        </Button>
                    )}
                </div>
            ) : (
                <>
                    <div className="overflow-x-auto rounded-xl border">
                        <table className="w-full min-w-[850px] text-sm">
                            <thead>
                                <tr>
                                    <th className="px-4 text-left">Employee</th>
                                    <th className="px-4 text-left">
                                        Department
                                    </th>
                                    <th className="px-4 text-left">Manager</th>
                                    <th className="px-4 text-left">
                                        Hire date
                                    </th>
                                    <th className="px-4 text-left">Status</th>
                                    <th className="px-4 text-right">Salary</th>
                                    <th className="px-4" />
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {employees.data.map((employee) => (
                                    <tr key={employee.id}>
                                        <td className="px-4">
                                            <div className="flex items-center gap-3">
                                                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                                                    {getInitials(
                                                        employee.first_name,
                                                        employee.last_name,
                                                    )}
                                                </span>
                                                <div className="min-w-0">
                                                    <p className="truncate font-medium">
                                                        {employee.full_name}
                                                    </p>
                                                    <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                                                        <Mail className="size-3 shrink-0" />
                                                        {employee.email}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4">
                                            <p className="font-medium">
                                                {employee.department?.name ??
                                                    'Unassigned'}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {employee.position?.title ??
                                                    'No position'}
                                            </p>
                                        </td>
                                        <td className="px-4 text-muted-foreground">
                                            {employee.manager
                                                ? `${employee.manager.first_name} ${employee.manager.last_name}`
                                                : '—'}
                                        </td>
                                        <td className="px-4 text-muted-foreground">
                                            <span className="inline-flex items-center gap-1.5">
                                                <CalendarDays className="size-3.5" />
                                                {formatDate(employee.hire_date)}
                                            </span>
                                        </td>
                                        <td className="px-4">
                                            <StatusBadge
                                                status={
                                                    employee.employment_status
                                                }
                                            />
                                        </td>
                                        <td className="px-4 text-right text-muted-foreground tabular-nums">
                                            {Number(
                                                employee.salary,
                                            ).toLocaleString(undefined, {
                                                minimumFractionDigits: 2,
                                                maximumFractionDigits: 2,
                                            })}
                                        </td>
                                        <td className="px-4">
                                            <div className="flex justify-end gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    title="Edit employee"
                                                    onClick={() =>
                                                        openEdit(employee)
                                                    }
                                                >
                                                    <Pencil className="size-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    title="Delete employee"
                                                    onClick={() =>
                                                        handleDelete(employee)
                                                    }
                                                >
                                                    <Trash2 className="size-4" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {employees.last_page > 1 && (
                        <div className="mt-4 flex justify-center gap-1">
                            {employees.links.map((link, index) =>
                                link.url ? (
                                    <Link
                                        key={index}
                                        href={link.url}
                                        className={`rounded-md px-3 py-1.5 text-sm transition-colors ${link.active ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}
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

            <EmployeeDialog
                title="Add employee"
                open={showCreate}
                onOpenChange={(open) => {
                    setShowCreate(open);
                    if (!open) createForm.reset();
                }}
                form={createForm}
                departments={departments}
                positions={positions}
                managers={managers}
                onSubmit={submitCreate}
                submitLabel={
                    createForm.processing ? 'Adding...' : 'Add employee'
                }
            />
            <EmployeeDialog
                title="Edit employee"
                open={Boolean(editing)}
                onOpenChange={(open) => {
                    if (!open) {
                        setEditing(null);
                        editForm.reset();
                    }
                }}
                form={editForm}
                departments={departments}
                positions={positions}
                managers={managers.filter(
                    (manager) => manager.id !== editing?.id,
                )}
                onSubmit={submitEdit}
                submitLabel={editForm.processing ? 'Saving...' : 'Save changes'}
            />
        </>
    );
}

function EmployeeDialog({
    title,
    open,
    onOpenChange,
    form,
    departments,
    positions,
    managers,
    onSubmit,
    submitLabel,
}: {
    title: string;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    form: EmployeeForm;
    departments: Pick<Department, 'id' | 'name'>[];
    positions: Pick<Position, 'id' | 'department_id' | 'title'>[];
    managers: ManagerOption[];
    onSubmit: (event: FormEvent) => void;
    submitLabel: string;
}) {
    const availablePositions = positions.filter(
        (position) =>
            position.department_id.toString() === form.data.department_id,
    );

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                </DialogHeader>
                <form onSubmit={onSubmit} className="space-y-5">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="employee-first-name">
                                First name
                            </Label>
                            <Input
                                id="employee-first-name"
                                value={form.data.first_name}
                                onChange={(event) =>
                                    form.setData(
                                        'first_name',
                                        event.target.value,
                                    )
                                }
                                autoFocus
                            />
                            <InputError message={form.errors.first_name} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="employee-last-name">
                                Last name
                            </Label>
                            <Input
                                id="employee-last-name"
                                value={form.data.last_name}
                                onChange={(event) =>
                                    form.setData(
                                        'last_name',
                                        event.target.value,
                                    )
                                }
                            />
                            <InputError message={form.errors.last_name} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="employee-email">Email</Label>
                            <Input
                                id="employee-email"
                                type="email"
                                value={form.data.email}
                                onChange={(event) =>
                                    form.setData('email', event.target.value)
                                }
                            />
                            <InputError message={form.errors.email} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="employee-phone">Phone</Label>
                            <Input
                                id="employee-phone"
                                type="tel"
                                value={form.data.phone}
                                onChange={(event) =>
                                    form.setData('phone', event.target.value)
                                }
                            />
                            <InputError message={form.errors.phone} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="employee-department">
                                Department
                            </Label>
                            <Select
                                value={form.data.department_id || 'none'}
                                onValueChange={(value) =>
                                    form.setData((data) => ({
                                        ...data,
                                        department_id:
                                            value === 'none' ? '' : value,
                                        position_id: '',
                                    }))
                                }
                            >
                                <SelectTrigger id="employee-department">
                                    <SelectValue placeholder="Select department" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">
                                        No department
                                    </SelectItem>
                                    {departments.map((department) => (
                                        <SelectItem
                                            key={department.id}
                                            value={department.id.toString()}
                                        >
                                            {department.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <InputError message={form.errors.department_id} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="employee-position">Position</Label>
                            <Select
                                value={form.data.position_id || 'none'}
                                onValueChange={(value) =>
                                    form.setData(
                                        'position_id',
                                        value === 'none' ? '' : value,
                                    )
                                }
                            >
                                <SelectTrigger id="employee-position">
                                    <SelectValue placeholder="Select position" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">
                                        No position
                                    </SelectItem>
                                    {availablePositions.map((position) => (
                                        <SelectItem
                                            key={position.id}
                                            value={position.id.toString()}
                                        >
                                            {position.title}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <InputError message={form.errors.position_id} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="employee-manager">Manager</Label>
                            <Select
                                value={form.data.manager_id || 'none'}
                                onValueChange={(value) =>
                                    form.setData(
                                        'manager_id',
                                        value === 'none' ? '' : value,
                                    )
                                }
                            >
                                <SelectTrigger id="employee-manager">
                                    <SelectValue placeholder="Select manager" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">
                                        No manager
                                    </SelectItem>
                                    {managers.map((manager) => (
                                        <SelectItem
                                            key={manager.id}
                                            value={manager.id.toString()}
                                        >
                                            {manager.first_name}{' '}
                                            {manager.last_name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <InputError message={form.errors.manager_id} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="employee-hire-date">
                                Hire date
                            </Label>
                            <Input
                                id="employee-hire-date"
                                type="date"
                                value={form.data.hire_date}
                                onChange={(event) =>
                                    form.setData(
                                        'hire_date',
                                        event.target.value,
                                    )
                                }
                            />
                            <InputError message={form.errors.hire_date} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="employee-status">Status</Label>
                            <Select
                                value={form.data.employment_status}
                                onValueChange={(value: EmploymentStatus) =>
                                    form.setData('employment_status', value)
                                }
                            >
                                <SelectTrigger id="employee-status">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {Object.entries(statusLabels).map(
                                        ([value, label]) => (
                                            <SelectItem
                                                key={value}
                                                value={value}
                                            >
                                                {label}
                                            </SelectItem>
                                        ),
                                    )}
                                </SelectContent>
                            </Select>
                            <InputError
                                message={form.errors.employment_status}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="employee-salary">Salary</Label>
                            <Input
                                id="employee-salary"
                                type="number"
                                min="0"
                                step="0.01"
                                value={form.data.salary}
                                onChange={(event) =>
                                    form.setData('salary', event.target.value)
                                }
                            />
                            <InputError message={form.errors.salary} />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="employee-address">Address</Label>
                        <textarea
                            id="employee-address"
                            rows={3}
                            value={form.data.address}
                            onChange={(event) =>
                                form.setData('address', event.target.value)
                            }
                            className="flex min-h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                        />
                        <InputError message={form.errors.address} />
                    </div>
                    <div className="flex justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            <BriefcaseBusiness className="mr-2 size-4" />
                            {submitLabel}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}

function StatusBadge({ status }: { status: EmploymentStatus }) {
    const styles: Record<EmploymentStatus, string> = {
        active: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
        on_leave: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
        terminated: 'bg-muted text-muted-foreground',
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

function getInitials(firstName: string, lastName: string): string {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

function formatDate(value: string): string {
    const dateOnly = value.slice(0, 10);

    return new Intl.DateTimeFormat(undefined, {
        dateStyle: 'medium',
        timeZone: 'UTC',
    }).format(new Date(`${dateOnly}T00:00:00Z`));
}

EmployeesIndex.layout = {
    breadcrumbs: [{ title: 'Employees', href: '/employees' }],
};
