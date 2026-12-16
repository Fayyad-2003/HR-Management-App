<?php

namespace Tests\Feature;

use App\Models\Attendance;
use App\Models\Department;
use App\Models\Employee;
use App\Models\LeaveBalance;
use App\Models\LeaveRequest;
use App\Models\LeaveType;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_the_login_page()
    {
        $response = $this->get(route('dashboard'));
        $response->assertRedirect(route('login'));
    }

    public function test_authenticated_users_can_visit_the_dashboard()
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $response = $this->get(route('dashboard'));
        $response->assertOk();
    }

    public function test_hr_dashboard_shows_organization_metrics_and_recent_activity()
    {
        $hr = User::factory()->create(['role' => 'hr']);
        $department = Department::factory()->create(['name' => 'People']);
        $employee = Employee::factory()->create([
            'department_id' => $department->id,
            'hire_date' => today()->toDateString(),
        ]);
        $leaveType = LeaveType::factory()->create(['name' => 'Annual']);

        LeaveRequest::factory()->count(6)->create([
            'employee_id' => $employee->id,
            'leave_type_id' => $leaveType->id,
            'status' => 'pending',
        ]);
        Attendance::factory()->create([
            'employee_id' => $employee->id,
            'work_date' => today()->toDateString(),
            'status' => 'late',
        ]);

        $this->actingAs($hr)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard')
                ->where('role', 'hr')
                ->where('stats.headcount', 1)
                ->where('stats.active', 1)
                ->where('stats.new_hires', 1)
                ->where('stats.pending_leave', 6)
                ->where('stats.late', 1)
                ->where('headcountByDepartment.0.name', 'People')
                ->where('headcountByDepartment.0.count', 1)
                ->where('pendingRequests.0.employee', $employee->full_name)
                ->where('pendingRequests.0.leave_type', 'Annual')
                ->has('pendingRequests', 5)
                ->where('recentHires.0.name', $employee->full_name)
                ->where('personal', null));
    }

    public function test_manager_dashboard_only_includes_direct_reports()
    {
        $managerUser = User::factory()->create(['role' => 'manager']);
        $managerEmployee = Employee::factory()->create([
            'user_id' => $managerUser->id,
        ]);
        $report = Employee::factory()->create([
            'manager_id' => $managerEmployee->id,
            'hire_date' => today()->toDateString(),
        ]);
        $otherEmployee = Employee::factory()->create();
        $leaveType = LeaveType::factory()->create();

        LeaveRequest::factory()->create([
            'employee_id' => $report->id,
            'leave_type_id' => $leaveType->id,
            'status' => 'pending',
        ]);
        LeaveRequest::factory()->create([
            'employee_id' => $otherEmployee->id,
            'leave_type_id' => $leaveType->id,
            'status' => 'pending',
        ]);

        $this->actingAs($managerUser)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('role', 'manager')
                ->where('stats.headcount', 1)
                ->where('stats.pending_leave', 1)
                ->has('pendingRequests', 1)
                ->where('pendingRequests.0.employee', $report->full_name)
                ->has('recentHires', 1)
                ->where('recentHires.0.name', $report->full_name));
    }

    public function test_employee_dashboard_only_shows_their_own_hr_information()
    {
        $employeeUser = User::factory()->create(['role' => 'employee']);
        $employee = Employee::factory()->create([
            'user_id' => $employeeUser->id,
        ]);
        $otherEmployee = Employee::factory()->create();
        $leaveType = LeaveType::factory()->create(['name' => 'Annual']);

        Attendance::factory()->create([
            'employee_id' => $employee->id,
            'work_date' => today()->toDateString(),
            'status' => 'present',
            'clock_in' => now()->setTime(8, 30),
        ]);
        LeaveBalance::factory()->create([
            'employee_id' => $employee->id,
            'leave_type_id' => $leaveType->id,
            'entitled_days' => 20,
            'used_days' => 4,
        ]);
        LeaveBalance::factory()->create([
            'employee_id' => $otherEmployee->id,
            'leave_type_id' => $leaveType->id,
            'entitled_days' => 99,
        ]);
        LeaveRequest::factory()->create([
            'employee_id' => $employee->id,
            'leave_type_id' => $leaveType->id,
            'status' => 'approved',
        ]);

        $this->actingAs($employeeUser)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('role', 'employee')
                ->where('stats', null)
                ->where('personal.has_employee_record', true)
                ->where('personal.attendance.status', 'present')
                ->where('personal.attendance.clock_in', '08:30')
                ->has('personal.leave_balances', 1)
                ->where('personal.leave_balances.0.remaining', 16)
                ->has('personal.recent_requests', 1)
                ->where('personal.recent_requests.0.status', 'approved'));
    }
}
