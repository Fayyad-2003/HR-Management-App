import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Payslip, Paginated } from '@/types/hr';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { FileText, Wallet } from 'lucide-react';
import { useState } from 'react';

interface EmployeeOption {
    id: number;
    first_name: string;
    last_name: string;
}

interface Props {
    payslips: Paginated<Payslip>;
    employees: EmployeeOption[];
    filters: {
        month: string;
        employee: string;
    };
}

export default function PayslipsIndex({ payslips, employees, filters }: Props) {
    const generationForm = useForm({ month: filters.month });
    const [employee, setEmployee] = useState(filters.employee);

    function applyFilters() {
        router.get(
            '/payslips',
            {
                month: generationForm.data.month,
                employee: employee || undefined,
            },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    }

    function generatePayslips() {
        generationForm.post('/payslips', { preserveScroll: true });
    }

    return (
        <>
            <Head title="Payslips" />
            <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
                <header className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Payslips
                        </h1>
                        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                            Generate monthly statements from employee annual
                            salaries. Each payslip applies the current 20%
                            standard deduction.
                        </p>
                    </div>
                    <Button
                        type="button"
                        onClick={generatePayslips}
                        disabled={
                            generationForm.processing ||
                            !generationForm.data.month
                        }
                    >
                        <Wallet className="mr-2 size-4" />
                        {generationForm.processing
                            ? 'Generating...'
                            : 'Generate payslips'}
                    </Button>
                </header>

                <section className="flex flex-wrap items-end gap-3 rounded-xl border bg-card p-4">
                    <div className="space-y-2">
                        <Label htmlFor="payslip-month">Pay period</Label>
                        <Input
                            id="payslip-month"
                            type="month"
                            value={generationForm.data.month}
                            onChange={(event) =>
                                generationForm.setData(
                                    'month',
                                    event.target.value,
                                )
                            }
                            className="w-44"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="payslip-employee">Employee</Label>
                        <select
                            id="payslip-employee"
                            value={employee}
                            onChange={(event) =>
                                setEmployee(event.target.value)
                            }
                            className="flex h-9 min-w-52 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            <option value="">All employees</option>
                            {employees.map((option) => (
                                <option
                                    key={option.id}
                                    value={option.id}
                                >{`${option.first_name} ${option.last_name}`}</option>
                            ))}
                        </select>
                    </div>
                    <Button
                        type="button"
                        variant="secondary"
                        onClick={applyFilters}
                    >
                        Apply filters
                    </Button>
                    {generationForm.errors.month && (
                        <p className="w-full text-sm text-destructive">
                            {generationForm.errors.month}
                        </p>
                    )}
                </section>

                {payslips.data.length === 0 ? (
                    <div className="flex flex-col items-center rounded-xl border border-dashed bg-card px-6 py-14 text-center">
                        <FileText className="mb-3 size-9 text-muted-foreground" />
                        <p className="font-medium">
                            No payslips for this period
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Generate payslips for active employees or choose
                            another month.
                        </p>
                    </div>
                ) : (
                    <section className="space-y-3">
                        <div className="flex items-center justify-between gap-3">
                            <div>
                                <h2 className="text-lg font-semibold tracking-tight">
                                    Monthly statements
                                </h2>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    {payslips.total} payslip
                                    {payslips.total === 1 ? '' : 's'} ·{' '}
                                    {formatMonth(filters.month)}
                                </p>
                            </div>
                        </div>

                        <div className="overflow-x-auto rounded-xl border bg-card">
                            <table className="w-full min-w-[860px] text-sm">
                                <thead>
                                    <tr>
                                        <th className="px-4 text-left">
                                            Employee
                                        </th>
                                        <th className="px-4 text-left">
                                            Period
                                        </th>
                                        <th className="px-4 text-right">
                                            Gross pay
                                        </th>
                                        <th className="px-4 text-right">
                                            Deductions
                                        </th>
                                        <th className="px-4 text-right">
                                            Net pay
                                        </th>
                                        <th className="px-4 text-left">
                                            Issued
                                        </th>
                                        <th className="px-4 text-right">
                                            Payslip
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {payslips.data.map((payslip) => (
                                        <tr key={payslip.id}>
                                            <td className="px-4 font-medium">
                                                {payslip.employee
                                                    ? `${payslip.employee.first_name} ${payslip.employee.last_name}`
                                                    : 'Unknown employee'}
                                            </td>
                                            <td className="px-4 text-muted-foreground">
                                                {formatMonth(
                                                    payslip.period_start,
                                                )}
                                            </td>
                                            <td className="px-4 text-right tabular-nums">
                                                {formatAmount(
                                                    payslip.gross_pay,
                                                )}
                                            </td>
                                            <td className="px-4 text-right text-muted-foreground tabular-nums">
                                                {formatAmount(
                                                    payslip.deductions,
                                                )}
                                            </td>
                                            <td className="px-4 text-right font-semibold tabular-nums">
                                                {formatAmount(payslip.net_pay)}
                                            </td>
                                            <td className="px-4 text-muted-foreground">
                                                {formatDate(payslip.issued_at)}
                                            </td>
                                            <td className="px-4 text-right">
                                                <a
                                                    href={`/payslips/${payslip.id}`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="font-medium text-primary underline-offset-4 hover:underline"
                                                >
                                                    View
                                                </a>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {payslips.last_page > 1 && (
                            <div className="flex justify-center gap-1">
                                {payslips.links.map((link, index) =>
                                    link.url ? (
                                        <Link
                                            key={index}
                                            href={link.url}
                                            className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
                                                link.active
                                                    ? 'bg-primary text-primary-foreground'
                                                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                                            }`}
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
                    </section>
                )}
            </div>
        </>
    );
}

function formatMonth(value: string): string {
    const [year, month] = value.slice(0, 7).split('-').map(Number);

    return new Date(year, month - 1, 1).toLocaleDateString(undefined, {
        month: 'long',
        year: 'numeric',
    });
}

function formatDate(value: string | null): string {
    if (!value) {
        return '—';
    }

    const date = new Date(value);

    return Number.isNaN(date.getTime())
        ? '—'
        : date.toLocaleDateString(undefined, {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
          });
}

function formatAmount(value: string): string {
    return Number(value).toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
}
