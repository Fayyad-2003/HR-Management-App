<?php

use App\Models\Attendance;
use App\Models\Employee;
use App\Models\User;

it('shows attendance for the authenticated users linked employee only', function () {
    $user = User::factory()->create();
    $employee = Employee::factory()->create(['user_id' => $user->id]);
    $otherEmployee = Employee::factory()->create();
    $today = now()->toDateString();

    $todayAttendance = Attendance::factory()->create([
        'employee_id' => $employee->id,
        'work_date' => $today,
        'clock_in' => now()->setTime(8, 30),
    ]);
    Attendance::factory()->create([
        'employee_id' => $otherEmployee->id,
        'work_date' => $today,
    ]);

    $this->actingAs($user)
        ->get(route('attendance.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('attendance/index')
            ->where('hasEmployee', true)
            ->where('today.id', $todayAttendance->id)
            ->has('recent', 1));
});

it('requires a linked employee before clocking in', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post(route('attendance.clock-in'))
        ->assertForbidden();
});

it('records clock-in once and marks arrivals from nine as late', function () {
    $user = User::factory()->create();
    $employee = Employee::factory()->create(['user_id' => $user->id]);

    $this->travelTo(now()->setTime(8, 59));
    $this->actingAs($user)
        ->post(route('attendance.clock-in'))
        ->assertRedirect();

    $attendance = Attendance::where('employee_id', $employee->id)->firstOrFail();
    $this->assertSame(now()->toDateString(), $attendance->work_date->toDateString());
    $this->assertSame('present', $attendance->status);

    $this->actingAs($user)
        ->post(route('attendance.clock-in'))
        ->assertSessionHasErrors(['clock']);

    $this->assertSame(1, Attendance::where('employee_id', $employee->id)->count());

    $this->travelTo(now()->addDay()->setTime(9, 0));
    $this->actingAs($user)
        ->post(route('attendance.clock-in'))
        ->assertRedirect();

    $lateAttendance = Attendance::where('employee_id', $employee->id)
        ->whereDate('work_date', now()->toDateString())
        ->firstOrFail();
    $this->assertSame('late', $lateAttendance->status);
});

it('requires clock-in and permits clock-out only once', function () {
    $user = User::factory()->create();
    $employee = Employee::factory()->create(['user_id' => $user->id]);

    $this->actingAs($user)
        ->post(route('attendance.clock-out'))
        ->assertSessionHasErrors(['clock']);

    $this->travelTo(now()->setTime(8, 30));
    $this->actingAs($user)->post(route('attendance.clock-in'));
    $this->travelTo(now()->setTime(17, 15));

    $this->actingAs($user)
        ->post(route('attendance.clock-out'))
        ->assertRedirect();

    $attendance = Attendance::where('employee_id', $employee->id)->firstOrFail();
    $this->assertNotNull($attendance->clock_out);
    $clockedOutAt = $attendance->clock_out->toDateTimeString();

    $this->travelTo(now()->addHour());
    $this->actingAs($user)
        ->post(route('attendance.clock-out'))
        ->assertSessionHasErrors(['clock']);

    $this->assertSame(
        $clockedOutAt,
        $attendance->fresh()->clock_out->toDateTimeString(),
    );
});
