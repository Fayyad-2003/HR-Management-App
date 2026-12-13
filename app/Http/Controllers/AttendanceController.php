<?php

namespace App\Http\Controllers;

use App\Models\Attendance;
use App\Models\Employee;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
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
}
