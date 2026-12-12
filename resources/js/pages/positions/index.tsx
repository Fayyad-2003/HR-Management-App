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
import { Paginated, Position } from '@/types/hr';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { Briefcase, Pencil, Plus, Search, Trash, X } from 'lucide-react';
import React, { FormEvent, useState } from 'react';
import { toast } from 'sonner';

interface DepartmentOption {
    id: number;
    name: string;
}

interface Props {
    positions: Paginated<Position>;
    departments: DepartmentOption[];
    filters: {
        search?: string;
        department?: string | number;
    };
}

const emptyForm = {
    department_id: '',
    title: '',
    description: '',
};

export default function PositionsIndex({
    positions,
    departments,
    filters,
}: Props) {
    const [showCreate, setShowCreate] = useState(false);
    const [editing, setEditing] = useState<Position | null>(null);
    const [search, setSearch] = useState(filters.search ?? '');
    const [departmentFilter, setDepartmentFilter] = useState(
        filters.department?.toString() ?? '',
    );

    const createForm = useForm({ ...emptyForm });
    const editForm = useForm({ ...emptyForm });

    function submitCreate(e: FormEvent) {
        e.preventDefault();
        createForm.post('/positions', {
            onSuccess: () => {
                toast.success('Position created.');
                setShowCreate(false);
                createForm.reset();
            },
        });
    }

    function openEdit(position: Position) {
        setEditing(position);
        editForm.setData({
            department_id: position.department_id.toString(),
            title: position.title,
            description: position.description ?? '',
        });
    }

    function submitEdit(e: FormEvent) {
        e.preventDefault();
        if (!editing) return;

        editForm.patch(`/positions/${editing.id}`, {
            onSuccess: () => {
                toast.success('Position updated.');
                setEditing(null);
                editForm.reset();
            },
        });
    }

    function handleDelete(position: Position) {
        if (!confirm(`Delete "${position.title}"?`)) return;

        router.delete(`/positions/${position.id}`, {
            onSuccess: () => toast.success('Position deleted.'),
        });
    }

    function submitSearch(e: FormEvent) {
        e.preventDefault();
        router.get(
            '/positions',
            {
                search: search || undefined,
                department: departmentFilter || undefined,
            },
            { preserveState: true, preserveScroll: true },
        );
    }

    function clearSearch() {
        setSearch('');
        setDepartmentFilter('');
        router.get('/positions', {}, { preserveState: true });
    }

    return (
        <>
            <Head title="Positions" />
            <div className="p-6">
                <div className="mb-6 flex items-center justify-between">
                    <h1 className="text-2xl font-bold">Positions</h1>
                    <Button
                        onClick={() => setShowCreate(true)}
                        disabled={departments.length === 0}
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        Add Position
                    </Button>
                </div>

                <form onSubmit={submitSearch} className="mb-4 flex gap-2">
                    <div className="relative max-w-sm flex-1">
                        <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            className="pl-9"
                            placeholder="Search by title..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <Select
                        value={departmentFilter || 'all'}
                        onValueChange={(value) =>
                            setDepartmentFilter(value === 'all' ? '' : value)
                        }
                    >
                        <SelectTrigger className="w-48">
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
                    <Button type="submit">Search</Button>
                    {(filters.search || filters.department) && (
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={clearSearch}
                        >
                            <X className="mr-1 h-4 w-4" />
                            Clear
                        </Button>
                    )}
                </form>

                {positions.data.length === 0 ? (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-24 text-center">
                        <Briefcase className="mb-3 h-12 w-12 text-muted-foreground" />
                        <p className="font-semibold">No Positions Yet</p>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {departments.length === 0
                                ? 'Create a department before adding positions.'
                                : 'Create the first position for your organisation.'}
                        </p>
                        {departments.length > 0 && (
                            <Button
                                className="mt-4"
                                onClick={() => setShowCreate(true)}
                            >
                                <Plus className="mr-2 h-4 w-4" />
                                Add Position
                            </Button>
                        )}
                    </div>
                ) : (
                    <>
                        <div className="rounded-xl border">
                            <table className="w-full text-sm">
                                <thead className="border-b bg-muted/40">
                                    <tr>
                                        <th className="px-4 py-3 text-left font-medium">
                                            Title
                                        </th>
                                        <th className="px-4 py-3 text-left font-medium">
                                            Department
                                        </th>
                                        <th className="px-4 py-3 text-right font-medium">
                                            Employees
                                        </th>
                                        <th className="px-4 py-3" />
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {positions.data.map((position) => (
                                        <tr
                                            key={position.id}
                                            className="hover:bg-muted/20"
                                        >
                                            <td className="px-4 py-3 font-medium">
                                                {position.title}
                                            </td>
                                            <td className="px-4 py-3 text-muted-foreground">
                                                {position.department?.name ??
                                                    '-'}
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                {position.employees_count ??
                                                    '-'}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex justify-end gap-2">
                                                    <Button
                                                        onClick={() =>
                                                            openEdit(position)
                                                        }
                                                        className="text-muted-foreground hover:text-foreground"
                                                        title="Edit"
                                                    >
                                                        <Pencil className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        onClick={() =>
                                                            handleDelete(
                                                                position,
                                                            )
                                                        }
                                                        className="text-muted-foreground hover:text-destructive"
                                                        title="Delete"
                                                    >
                                                        <Trash className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {positions.last_page > 1 && (
                            <div className="mt-4 flex justify-center gap-1">
                                {positions.links.map((link, index) =>
                                    link.url ? (
                                        <Link
                                            key={index}
                                            href={link.url}
                                            className={`rounded px-3 py-1.5 text-sm ${link.active ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'}`}
                                            dangerouslySetInnerHTML={{
                                                __html: link.label,
                                            }}
                                        />
                                    ) : (
                                        <span
                                            key={index}
                                            className="rounded px-3 py-1.5 text-sm opacity-40"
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
            </div>

            <PositionDialog
                title="Add Position"
                open={showCreate}
                onOpenChange={(open) => {
                    setShowCreate(open);
                    if (!open) createForm.reset();
                }}
                form={createForm}
                departments={departments}
                onSubmit={submitCreate}
                submitLabel={createForm.processing ? 'Creating...' : 'Create'}
            />

            <PositionDialog
                title="Edit Position"
                open={!!editing}
                onOpenChange={(open) => {
                    if (!open) {
                        setEditing(null);
                        editForm.reset();
                    }
                }}
                form={editForm}
                departments={departments}
                onSubmit={submitEdit}
                submitLabel={editForm.processing ? 'Saving...' : 'Save'}
            />
        </>
    );
}

type PositionForm = ReturnType<typeof useForm<typeof emptyForm>>;

function PositionDialog({
    title,
    open,
    onOpenChange,
    form,
    departments,
    onSubmit,
    submitLabel,
}: {
    title: string;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    form: PositionForm;
    departments: DepartmentOption[];
    onSubmit: (e: FormEvent) => void;
    submitLabel: string;
}) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                </DialogHeader>
                <form onSubmit={onSubmit} className="space-y-4">
                    <div>
                        <Label htmlFor="position-title">Title</Label>
                        <Input
                            id="position-title"
                            value={form.data.title}
                            onChange={(e) =>
                                form.setData('title', e.target.value)
                            }
                            autoFocus
                        />
                        <InputError message={form.errors.title} />
                    </div>
                    <div>
                        <Label htmlFor="position-department">Department</Label>
                        <Select
                            value={form.data.department_id}
                            onValueChange={(value) =>
                                form.setData('department_id', value)
                            }
                        >
                            <SelectTrigger
                                id="position-department"
                                className="w-full"
                            >
                                <SelectValue placeholder="Select a department" />
                            </SelectTrigger>
                            <SelectContent>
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
                    <div>
                        <Label htmlFor="position-description">
                            Description
                        </Label>
                        <textarea
                            id="position-description"
                            rows={3}
                            value={form.data.description}
                            onChange={(e) =>
                                form.setData('description', e.target.value)
                            }
                            placeholder="Optional description"
                            className="flex min-h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                        />
                        <InputError message={form.errors.description} />
                    </div>
                    <div className="flex justify-end gap-2 pt-1">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            {submitLabel}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}

PositionsIndex.layout = {
    breadcrumbs: [{ title: 'Positions', href: '/positions' }],
};
