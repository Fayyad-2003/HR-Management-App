<?php

use App\Models\Employee;
use App\Models\LeaveBalance;
use App\Models\LeaveRequest;
use App\Models\LeaveType;
use App\Models\User;

it('lists leave requests with employee and leave type details', function () {
    $hrUser = User::factory()->create(['role' => 'hr']);
    $employee = Employee::factory()->create([
        'first_name' => 'Taylor',
        'last_name' => 'Morgan',
        'email' => 'taylor.morgan@example.test',
    ]);
    $leaveType = LeaveType::factory()->create(['name' => 'Annual leave']);

    LeaveRequest::factory()->create([
        'employee_id' => $employee->id,
        'leave_type_id' => $leaveType->id,
        'status' => 'pending',
    ]);

    $this->actingAs($hrUser)
        ->get(route('leave-requests.index', [
            'search' => 'Taylor',
            'status' => 'pending',
        ]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('leave-requests/index')
            ->has('requests.data', 1)
            ->where('requests.data.0.employee.full_name', 'Taylor Morgan')
            ->where('requests.data.0.leave_type.name', 'Annual leave')
            ->where('counts.pending', 1)
            ->where('filters.status', 'pending'));
});

it('approves a pending request and records the decision in the request year balance', function () {
    $hrUser = User::factory()->create(['role' => 'hr']);
    $employee = Employee::factory()->create();
    $leaveType = LeaveType::factory()->create([
        'default_days_per_year' => 18,
    ]);
    $leaveRequest = LeaveRequest::factory()->create([
        'employee_id' => $employee->id,
        'leave_type_id' => $leaveType->id,
        'start_date' => '2027-02-10',
        'end_date' => '2027-02-12',
        'days' => 3,
        'status' => 'pending',
    ]);

    $this->actingAs($hrUser)
        ->patch(route('leave-requests.approve', $leaveRequest), [
            'note' => 'Approved by HR',
        ])
        ->assertRedirect();

    $this->assertDatabaseHas('leave_requests', [
        'id' => $leaveRequest->id,
        'status' => 'approved',
        'reviewed_by' => $hrUser->id,
        'reviewed_note' => 'Approved by HR',
    ]);
    $this->assertDatabaseHas('leave_balances', [
        'employee_id' => $employee->id,
        'leave_type_id' => $leaveType->id,
        'year' => 2027,
        'entitled_days' => 18,
        'used_days' => 3,
    ]);

    $this->actingAs($hrUser)
        ->patch(route('leave-requests.approve', $leaveRequest), [])
        ->assertSessionHasErrors(['status']);

    $this->assertSame(3, LeaveBalance::query()->value('used_days'));
});

it('rejects a pending request without consuming leave balance', function () {
    $hrUser = User::factory()->create(['role' => 'admin']);
    $leaveRequest = LeaveRequest::factory()->create();

    $this->actingAs($hrUser)
        ->patch(route('leave-requests.reject', $leaveRequest), [
            'note' => 'Please choose different dates.',
        ])
        ->assertRedirect();

    $this->assertDatabaseHas('leave_requests', [
        'id' => $leaveRequest->id,
        'status' => 'rejected',
        'reviewed_by' => $hrUser->id,
        'reviewed_note' => 'Please choose different dates.',
    ]);
    $this->assertDatabaseCount('leave_balances', 0);
});

it('validates review notes and restricts request review to HR and admins', function () {
    $employeeUser = User::factory()->create(['role' => 'employee']);
    $leaveRequest = LeaveRequest::factory()->create();

    $this->actingAs($employeeUser)
        ->get(route('leave-requests.index'))
        ->assertForbidden();

    $this->actingAs($employeeUser)
        ->patch(route('leave-requests.approve', $leaveRequest), [
            'note' => str_repeat('a', 2001),
        ])
        ->assertForbidden();

    $hrUser = User::factory()->create(['role' => 'hr']);
    $this->actingAs($hrUser)
        ->from(route('leave-requests.index'))
        ->patch(route('leave-requests.reject', $leaveRequest), [
            'note' => str_repeat('a', 2001),
        ])
        ->assertSessionHasErrors(['note']);
});
