<?php

namespace App\Http\Controllers;

use App\Models\Attendance;
use App\Models\Employee;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class AttendanceController extends Controller
{
    public function index(Request $request): Response
    {
        $employee = Employee::query()
            ->where('user_id', $request->user()->getKey())
            ->first();
        $today = $employee?->attendances()->whereDate('work_date', today())->first();

        $recent = $employee?->attendances()->latest('work_date')->limit(10)->get() ?? collect();

        return Inertia::render('attendance/index', [
            'hasEmployee' => (bool) $employee,
            'today' => $today,
            'recent' => $recent,
        ]);
    }

    public function clockOut(Request $request): RedirectResponse
    {
        $employee = $this->currentEmployee($request);

        $result = DB::transaction(function () use ($employee): ?string {
            Employee::query()->lockForUpdate()->findOrFail($employee->id);

            $attendance = $employee->attendances()
                ->whereDate('work_date', today())
                ->lockForUpdate()
                ->first();

            if (! $attendance || ! $attendance->clock_in) {
                return 'You need to clock in before clocking out.';
            }

            if ($attendance->clock_out) {
                return 'You have already clocked out today.';
            }

            $attendance->update(['clock_out' => now()]);

            return null;
        });

        return $result
            ? back()->withErrors(['clock' => $result])
            : back();
    }

    public function clockIn(Request $request): RedirectResponse
    {
        $employee = $this->currentEmployee($request);

        $result = DB::transaction(function () use ($employee): ?string {
            Employee::query()->lockForUpdate()->findOrFail($employee->id);

            $attendance = $employee->attendances()
                ->whereDate('work_date', today())
                ->lockForUpdate()
                ->first();

            if ($attendance?->clock_in) {
                return 'You have already clocked in today.';
            }

            $now = now();
            $attendance ??= new Attendance([
                'work_date' => $now->toDateString(),
            ]);
            $attendance->clock_in = $now;
            $attendance->status = $now->format('H:i') >= '09:00' ? 'late' : 'present';
            $employee->attendances()->save($attendance);

            return null;
        });

        return $result
            ? back()->withErrors(['clock' => $result])
            : back();
    }

    private function currentEmployee(Request $request): Employee
    {
        $employee = Employee::query()
            ->where('user_id', $request->user()->getKey())
            ->first();

        abort_unless($employee !== null, 403, 'Your account is not linked to an employee record.');

        return $employee;
    }

    public function timesheets(Request $request): Response
    {
        $validated = $request->validate([
            'date' => ['nullable', 'date_format:Y-m-d'],
        ]);
        $date = Carbon::parse($validated['date'] ?? today());

        $records = Attendance::with('employee.department')
            ->whereDate('work_date', $date)
            ->get()
            ->map(function (Attendance $attendance): array {
                $clockIn = $attendance->clock_in
                    ? Carbon::parse($attendance->clock_in)
                    : null;
                $clockOut = $attendance->clock_out
                    ? Carbon::parse($attendance->clock_out)
                    : null;

                return [
                    'id' => $attendance->id,
                    'employee' => $attendance->employee?->full_name,
                    'department' => $attendance->employee?->department?->name,
                    'clock_in' => $clockIn?->format('H:i'),
                    'clock_out' => $clockOut?->format('H:i'),
                    'status' => $attendance->status,
                    'hours' => $clockIn && $clockOut
                        ? round(max(0, $clockOut->getTimestamp() - $clockIn->getTimestamp()) / 3600, 1)
                        : null,
                ];
            });

        return Inertia::render('attendance/timesheets', [
            'date' => $date->toDateString(),
            'records' => $records,
            'summary' => [
                'total' => $records->count(),
                'present' => $records->where('status', 'present')->count(),
                'late' => $records->where('status', 'late')->count(),
                'absent' => $records->where('status', 'absent')->count(),
                'total_hours' => round($records->sum('hours'), 1),
            ],
        ]);
    }
}
