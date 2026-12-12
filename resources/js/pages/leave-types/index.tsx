import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { LeaveType } from '@/types/hr';
import { Head, router, useForm } from '@inertiajs/react';
import { CalendarDays, Pencil, Plus, Trash2 } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { toast } from 'sonner';

interface Props {
    leaveTypes: LeaveType[];
}

const emptyForm = {
    name: '',
    default_days_per_year: '20',
    is_paid: true,
};

type LeaveTypeForm = ReturnType<typeof useForm<typeof emptyForm>>;

export default function LeaveTypesIndex({ leaveTypes }: Props) {
    const [showCreate, setShowCreate] = useState(false);
    const [editing, setEditing] = useState<LeaveType | null>(null);

    const createForm = useForm({ ...emptyForm });
    const editForm = useForm({ ...emptyForm });

    function submitCreate(event: FormEvent) {
        event.preventDefault();
        createForm.post('/leave-types', {
            onSuccess: () => {
                toast.success('Leave type created.');
                setShowCreate(false);
                createForm.reset();
            },
            onError: () => toast.error('Please check the leave type details.'),
        });
    }

    function openEdit(leaveType: LeaveType) {
        setEditing(leaveType);
        editForm.setData({
            name: leaveType.name,
            default_days_per_year: leaveType.default_days_per_year.toString(),
            is_paid: leaveType.is_paid,
        });
    }

    function submitEdit(event: FormEvent) {
        event.preventDefault();
        if (!editing) return;

        editForm.patch(`/leave-types/${editing.id}`, {
            onSuccess: () => {
                toast.success('Leave type updated.');
                setEditing(null);
                editForm.reset();
            },
            onError: () => toast.error('Please check the leave type details.'),
        });
    }

    function handleDelete(leaveType: LeaveType) {
        if (!confirm(`Delete the "${leaveType.name}" leave type?`)) return;

        router.delete(`/leave-types/${leaveType.id}`, {
            onSuccess: () => toast.success('Leave type deleted.'),
            onError: () =>
                toast.error(
                    'Leave types with request or balance history cannot be deleted.',
                ),
        });
    }

    return (
        <>
            <Head title="Leave types" />
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Leave types
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Set annual allowances and payment rules for leave.
                    </p>
                </div>
                <Button onClick={() => setShowCreate(true)}>
                    <Plus className="mr-2 size-4" />
                    Add leave type
                </Button>
            </div>

            {leaveTypes.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-20 text-center">
                    <CalendarDays className="mb-3 size-10 text-muted-foreground" />
                    <p className="font-medium">No leave types yet</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Add a leave type to define its yearly allowance.
                    </p>
                    <Button
                        className="mt-4"
                        onClick={() => setShowCreate(true)}
                    >
                        <Plus className="mr-2 size-4" />
                        Add leave type
                    </Button>
                </div>
            ) : (
                <div className="overflow-x-auto rounded-xl border">
                    <table className="w-full min-w-[680px] text-sm">
                        <thead>
                            <tr>
                                <th className="px-4 text-left">Leave type</th>
                                <th className="px-4 text-right">
                                    Days per year
                                </th>
                                <th className="px-4 text-left">Payment</th>
                                <th className="px-4 text-right">Requests</th>
                                <th className="px-4 text-right">Balances</th>
                                <th className="px-4" />
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {leaveTypes.map((leaveType) => {
                                const hasHistory =
                                    (leaveType.leave_requests_count ?? 0) > 0 ||
                                    (leaveType.balances_count ?? 0) > 0;

                                return (
                                    <tr key={leaveType.id}>
                                        <td className="px-4 font-medium">
                                            {leaveType.name}
                                        </td>
                                        <td className="px-4 text-right tabular-nums">
                                            {leaveType.default_days_per_year}
                                        </td>
                                        <td className="px-4">
                                            <span
                                                className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                                                    leaveType.is_paid
                                                        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                                                        : 'bg-muted text-muted-foreground'
                                                }`}
                                            >
                                                {leaveType.is_paid
                                                    ? 'Paid'
                                                    : 'Unpaid'}
                                            </span>
                                        </td>
                                        <td className="px-4 text-right text-muted-foreground tabular-nums">
                                            {leaveType.leave_requests_count ??
                                                0}
                                        </td>
                                        <td className="px-4 text-right text-muted-foreground tabular-nums">
                                            {leaveType.balances_count ?? 0}
                                        </td>
                                        <td className="px-4">
                                            <div className="flex justify-end gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    title="Edit leave type"
                                                    onClick={() =>
                                                        openEdit(leaveType)
                                                    }
                                                >
                                                    <Pencil className="size-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    title={
                                                        hasHistory
                                                            ? 'Cannot delete a leave type with request or balance history'
                                                            : 'Delete leave type'
                                                    }
                                                    disabled={hasHistory}
                                                    onClick={() =>
                                                        handleDelete(leaveType)
                                                    }
                                                >
                                                    <Trash2 className="size-4" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            <LeaveTypeDialog
                title="Add leave type"
                open={showCreate}
                onOpenChange={(open) => {
                    setShowCreate(open);
                    if (!open) createForm.reset();
                }}
                form={createForm}
                onSubmit={submitCreate}
                submitLabel={
                    createForm.processing ? 'Creating...' : 'Create leave type'
                }
            />
            <LeaveTypeDialog
                title="Edit leave type"
                open={Boolean(editing)}
                onOpenChange={(open) => {
                    if (!open) {
                        setEditing(null);
                        editForm.reset();
                    }
                }}
                form={editForm}
                onSubmit={submitEdit}
                submitLabel={editForm.processing ? 'Saving...' : 'Save changes'}
            />
        </>
    );
}

function LeaveTypeDialog({
    title,
    open,
    onOpenChange,
    form,
    onSubmit,
    submitLabel,
}: {
    title: string;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    form: LeaveTypeForm;
    onSubmit: (event: FormEvent) => void;
    submitLabel: string;
}) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="flex max-h-[90vh] max-w-lg flex-col gap-0 overflow-hidden">
                <DialogHeader className="shrink-0 border-b pb-4">
                    <DialogTitle>{title}</DialogTitle>
                </DialogHeader>
                <form
                    onSubmit={onSubmit}
                    className="flex min-h-0 flex-1 flex-col overflow-hidden"
                >
                    <div className="min-h-0 flex-1 space-y-5 overflow-y-auto py-4 pr-2">
                        <div className="space-y-2">
                            <Label htmlFor="leave-type-name">Name</Label>
                            <Input
                                id="leave-type-name"
                                value={form.data.name}
                                onChange={(event) =>
                                    form.setData('name', event.target.value)
                                }
                                autoFocus
                            />
                            <InputError message={form.errors.name} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="leave-type-days">
                                Default days per year
                            </Label>
                            <Input
                                id="leave-type-days"
                                type="number"
                                min="0"
                                max="365"
                                step="1"
                                value={form.data.default_days_per_year}
                                onChange={(event) =>
                                    form.setData(
                                        'default_days_per_year',
                                        event.target.value,
                                    )
                                }
                            />
                            <InputError
                                message={form.errors.default_days_per_year}
                            />
                        </div>
                        <div className="flex items-start gap-3 rounded-lg border p-3">
                            <Checkbox
                                id="leave-type-paid"
                                checked={form.data.is_paid}
                                onCheckedChange={(checked) =>
                                    form.setData('is_paid', checked === true)
                                }
                            />
                            <div className="space-y-1">
                                <Label
                                    htmlFor="leave-type-paid"
                                    className="cursor-pointer"
                                >
                                    Paid leave
                                </Label>
                                <p className="text-xs text-muted-foreground">
                                    Leave days of this type are paid.
                                </p>
                                <InputError message={form.errors.is_paid} />
                            </div>
                        </div>
                    </div>
                    <div className="flex shrink-0 justify-end gap-2 border-t pt-4">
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

LeaveTypesIndex.layout = {
    breadcrumbs: [{ title: 'Leave types', href: '/leave-types' }],
};
