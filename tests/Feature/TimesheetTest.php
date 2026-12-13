<?php

use App\Models\Attendance;
use App\Models\Employee;
use App\Models\User;

it('shows daily attendance records and correct summary hours to HR', function () {
    $hrUser = User::factory()->create(['role' => 'hr']);
    $presentEmployee = Employee::factory()->create();
    $lateEmployee = Employee::factory()->create();
    $absentEmployee = Employee::factory()->create();

    Attendance::factory()->create([
        'employee_id' => $presentEmployee->id,
        'work_date' => '2026-12-10',
        'clock_in' => '2026-12-10 08:00:00',
        'clock_out' => '2026-12-10 16:00:00',
        'status' => 'present',
    ]);
    Attendance::factory()->create([
        'employee_id' => $lateEmployee->id,
        'work_date' => '2026-12-10',
        'clock_in' => '2026-12-10 09:00:00',
        'clock_out' => '2026-12-10 17:30:00',
        'status' => 'late',
    ]);
    Attendance::factory()->create([
        'employee_id' => $absentEmployee->id,
        'work_date' => '2026-12-10',
        'clock_in' => null,
        'clock_out' => null,
        'status' => 'absent',
    ]);

    $this->actingAs($hrUser)
        ->get(route('timesheet.index', ['date' => '2026-12-10']))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('attendance/timesheets')
            ->where('date', '2026-12-10')
            ->has('records', 3)
            ->where('summary.total', 3)
            ->where('summary.present', 1)
            ->where('summary.late', 1)
            ->where('summary.absent', 1)
            ->where('summary.total_hours', 16.5));
});

it('rejects invalid timesheet dates and limits access to authorized roles', function () {
    $employee = User::factory()->create(['role' => 'employee']);

    $this->actingAs($employee)
        ->get(route('timesheet.index'))
        ->assertForbidden();

    $hrUser = User::factory()->create(['role' => 'hr']);
    $this->actingAs($hrUser)
        ->from(route('timesheet.index'))
        ->get(route('timesheet.index', ['date' => 'not-a-date']))
        ->assertSessionHasErrors(['date']);
});
