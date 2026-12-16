<?php

namespace App\Http\Controllers;

use App\Models\Attendance;
use App\Models\Department;
use App\Models\Employee;
use App\Models\LeaveBalance;
use App\Models\LeaveRequest;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $today = today();
        $employee = $user->employee;
        $teamIds = $user->hasRole('manager') && $employee
            ? Employee::query()->where('manager_id', $employee->id)->select('id')
            : null;

        if ($user->hasRole('admin', 'hr')) {
            $employeeQuery = Employee::query();
        } elseif ($teamIds !== null) {
            $employeeQuery = Employee::query()->whereIn('id', $teamIds);
        } else {
            $employeeQuery = Employee::query()->whereRaw('1 = 0');
        }

        if ($user->hasRole('admin', 'hr', 'manager')) {
            $pendingRequestsQuery = LeaveRequest::query()
                ->where('status', 'pending')
                ->when(
                    ! $user->hasRole('admin', 'hr'),
                    fn (Builder $query) => $query->whereIn('employee_id', $teamIds ?? []),
                );

            $attendanceQuery = Attendance::query()
                ->whereDate('work_date', $today)
                ->whereIn('employee_id', (clone $employeeQuery)->select('id'));

            $pendingRequests = (clone $pendingRequestsQuery)
                ->with([
                    'employee:id,first_name,last_name',
                    'leaveType:id,name',
                ])
                ->latest()
                ->limit(5)
                ->get()
                ->map(fn (LeaveRequest $leaveRequest): array => [
                    'id' => $leaveRequest->id,
                    'employee' => $leaveRequest->employee
                        ? trim($leaveRequest->employee->first_name.' '.$leaveRequest->employee->last_name)
                        : null,
                    'leave_type' => $leaveRequest->leaveType?->name,
                    'start_date' => Carbon::parse($leaveRequest->start_date)->toDateString(),
                    'end_date' => Carbon::parse($leaveRequest->end_date)->toDateString(),
                    'days' => $leaveRequest->days,
                ]);

            $headcountByDepartment = Department::query()
                ->withCount([
                    'employees' => fn (Builder $query) => $query
                        ->when(
                            ! $user->hasRole('admin', 'hr'),
                            fn (Builder $employeeQuery) => $employeeQuery->whereIn('id', $teamIds ?? []),
                        ),
                ])
                ->when(
                    ! $user->hasRole('admin', 'hr'),
                    fn (Builder $query) => $query->whereHas(
                        'employees',
                        fn (Builder $employeeQuery) => $employeeQuery->whereIn('id', $teamIds ?? []),
                    ),
                )
                ->orderByDesc('employees_count')
                ->orderBy('name')
                ->get()
                ->map(fn (Department $department): array => [
                    'name' => $department->name,
                    'count' => $department->employees_count,
                ]);

            $recentHires = (clone $employeeQuery)
                ->with(['department:id,name', 'position:id,title'])
                ->orderByDesc('hire_date')
                ->orderByDesc('id')
                ->limit(5)
                ->get()
                ->map(fn (Employee $recentEmployee): array => [
                    'id' => $recentEmployee->id,
                    'name' => trim($recentEmployee->first_name.' '.$recentEmployee->last_name),
                    'department' => $recentEmployee->department?->name,
                    'position' => $recentEmployee->position?->title,
                    'hire_date' => Carbon::parse($recentEmployee->hire_date)->toDateString(),
                ]);

            return Inertia::render('dashboard', [
                'today' => $today->toDateString(),
                'role' => $user->role,
                'stats' => [
                    'headcount' => (clone $employeeQuery)->count(),
                    'active' => (clone $employeeQuery)->where('employment_status', 'active')->count(),
                    'on_leave' => (clone $employeeQuery)->where('employment_status', 'on_leave')->count(),
                    'new_hires' => (clone $employeeQuery)
                        ->whereBetween('hire_date', [$today->copy()->startOfMonth(), $today->copy()->endOfMonth()])
                        ->count(),
                    'pending_leave' => (clone $pendingRequestsQuery)->count(),
                    'present' => (clone $attendanceQuery)->where('status', 'present')->count(),
                    'late' => (clone $attendanceQuery)->where('status', 'late')->count(),
                    'absent' => (clone $attendanceQuery)->where('status', 'absent')->count(),
                ],
                'headcountByDepartment' => $headcountByDepartment,
                'pendingRequests' => $pendingRequests,
                'recentHires' => $recentHires,
                'personal' => null,
            ]);
        }

        $todayAttendance = $employee
            ? $employee->attendances()->whereDate('work_date', $today)->first()
            : null;

        $leaveBalances = $employee
            ? LeaveBalance::query()
                ->with('leaveType:id,name,is_paid')
                ->where('employee_id', $employee->id)
                ->where('year', $today->year)
                ->orderBy('leave_type_id')
                ->get()
                ->map(fn (LeaveBalance $balance): array => [
                    'type' => $balance->leaveType?->name,
                    'paid' => $balance->leaveType->is_paid,
                    'entitled' => $balance->entitled_days,
                    'used' => $balance->used_days,
                    'remaining' => $balance->remaining_days,
                ])
            : collect();

        $recentPersonalRequests = $employee
            ? $employee->leaveRequests()
                ->with('leaveType:id,name')
                ->latest()
                ->limit(5)
                ->get()
                ->map(fn (LeaveRequest $leaveRequest): array => [
                    'id' => $leaveRequest->id,
                    'leave_type' => $leaveRequest->leaveType?->name,
                    'start_date' => Carbon::parse($leaveRequest->start_date)->toDateString(),
                    'end_date' => Carbon::parse($leaveRequest->end_date)->toDateString(),
                    'status' => $leaveRequest->status,
                ])
            : collect();

        return Inertia::render('dashboard', [
            'today' => $today->toDateString(),
            'role' => $user->role,
            'stats' => null,
            'headcountByDepartment' => [],
            'pendingRequests' => [],
            'recentHires' => [],
            'personal' => [
                'has_employee_record' => $employee !== null,
                'attendance' => $todayAttendance ? [
                    'status' => $todayAttendance->status,
                    'clock_in' => $todayAttendance->clock_in
                        ? Carbon::parse($todayAttendance->clock_in)->format('H:i')
                        : null,
                    'clock_out' => $todayAttendance->clock_out
                        ? Carbon::parse($todayAttendance->clock_out)->format('H:i')
                        : null,
                ] : null,
                'leave_balances' => $leaveBalances,
                'recent_requests' => $recentPersonalRequests,
            ],
        ]);
    }
}
