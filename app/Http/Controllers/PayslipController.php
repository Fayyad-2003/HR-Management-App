<?php

namespace App\Http\Controllers;

use App\Models\Employee;
use App\Models\Payslip;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class PayslipController extends Controller
{
    private const DEDUCTION_RATE = 0.2;

    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'month' => ['nullable', 'date_format:Y-m'],
            'employee' => ['nullable', 'integer', 'exists:employees,id'],
        ]);
        $month = $filters['month'] ?? now()->format('Y-m');
        $periodStart = Carbon::parse($month.'-01')->startOfMonth();
        $periodEnd = $periodStart->copy()->endOfMonth();
        $employeeId = $filters['employee'] ?? null;

        $query = Payslip::with('employee:id,first_name,last_name')
            ->whereYear('period_start', $periodStart->year)
            ->whereMonth('period_start', $periodStart->month)
            ->when($employeeId, fn ($query) => $query->where('employee_id', $employeeId))
            ->latest('period_start')
            ->orderByDesc('id');

        return Inertia::render('payslips/index', [
            'payslips' => $query->paginate(15)->withQueryString(),
            'employees' => Employee::query()
                ->orderBy('first_name')
                ->orderBy('last_name')
                ->get(['id', 'first_name', 'last_name']),
            'filters' => [
                'month' => $month,
                'employee' => $employeeId === null ? '' : (string) $employeeId,
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'month' => ['required', 'date_format:Y-m'],
        ]);

        $periodStart = Carbon::parse($data['month'].'-01')->startOfMonth();
        $periodEnd = $periodStart->copy()->endOfMonth();
        $created = 0;

        DB::transaction(function () use ($periodStart, $periodEnd, &$created): void {
            Employee::query()
                ->where('employment_status', 'active')
                ->orderBy('id')
                ->eachById(function (Employee $employee) use ($periodStart, $periodEnd, &$created): void {
                    if ($employee->payslips()
                        ->whereDate('period_start', $periodStart->toDateString())
                        ->exists()) {
                        return;
                    }

                    $grossPay = round((float) $employee->salary / 12, 2);
                    $deductions = round($grossPay * self::DEDUCTION_RATE, 2);
                    $employee->payslips()->create([
                        'period_start' => $periodStart->toDateString(),
                        'period_end' => $periodEnd->toDateString(),
                        'gross_pay' => $grossPay,
                        'deductions' => $deductions,
                        'net_pay' => round($grossPay - $deductions, 2),
                        'issued_at' => now(),
                    ]);

                    $created++;
                });
        });

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "Generated {$created} payslip(s) for {$data['month']}.",
        ]);

        return back();
    }

    public function show(Payslip $payslip): HttpResponse
    {
        $payslip->load([
            'employee:id,first_name,last_name,email,department_id,position_id',
            'employee.department:id,name',
            'employee.position:id,title',
        ]);

        return response()
            ->view('payslips.show', ['payslip' => $payslip])
            ->header('Cache-Control', 'private, no-store');
    }
}
