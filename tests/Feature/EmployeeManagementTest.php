<?php

use App\Models\Attendance;
use App\Models\Department;
use App\Models\Employee;
use App\Models\Position;
use App\Models\User;

function employeePayload(array $overrides = []): array
{
    return array_merge([
        'first_name' => 'Taylor',
        'last_name' => 'Morgan',
        'email' => 'taylor.morgan@example.test',
        'phone' => '555-0101',
        'department_id' => null,
        'position_id' => null,
        'manager_id' => null,
        'hire_date' => '2025-01-15',
        'employment_status' => 'active',
        'salary' => '65000.00',
        'address' => null,
    ], $overrides);
}

it('allows HR to manage employee records', function () {
    $hrUser = User::factory()->create(['role' => 'hr']);
    $department = Department::factory()->create();
    $position = Position::factory()->create(['department_id' => $department->id]);
    $manager = Employee::factory()->create();

    $this->actingAs($hrUser)
        ->post(route('employees.store'), employeePayload([
            'department_id' => $department->id,
            'position_id' => $position->id,
            'manager_id' => $manager->id,
        ]))
        ->assertRedirect();

    $employee = Employee::query()->where('email', 'taylor.morgan@example.test')->firstOrFail();
    $this->assertSame($department->id, $employee->department_id);
    $this->assertSame($position->id, $employee->position_id);
    $this->assertSame($manager->id, $employee->manager_id);

    $this->actingAs($hrUser)
        ->get(route('employees.index', ['search' => 'Taylor', 'department' => $department->id]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('employees/index')
            ->has('employees.data', 1)
            ->where('employees.data.0.full_name', 'Taylor Morgan')
            ->where('filters.search', 'Taylor'));

    $this->actingAs($hrUser)
        ->patch(route('employees.update', $employee), employeePayload([
            'first_name' => 'Jordan',
            'email' => $employee->email,
        ]))
        ->assertRedirect();

    $this->assertSame('Jordan', $employee->fresh()->first_name);

    $this->actingAs($hrUser)
        ->delete(route('employees.destroy', $employee))
        ->assertRedirect();

    $this->assertDatabaseMissing('employees', ['id' => $employee->id]);
});

it('rejects invalid employee assignments and duplicate emails', function () {
    $hrUser = User::factory()->create(['role' => 'hr']);
    $department = Department::factory()->create();
    $otherDepartment = Department::factory()->create();
    $position = Position::factory()->create(['department_id' => $otherDepartment->id]);
    $existing = Employee::factory()->create(['email' => 'taken@example.test']);

    $this->actingAs($hrUser)
        ->from(route('employees.index'))
        ->post(route('employees.store'), employeePayload([
            'email' => 'taken@example.test',
            'department_id' => $department->id,
            'position_id' => $position->id,
        ]))
        ->assertSessionHasErrors(['email', 'position_id']);

    $this->assertDatabaseMissing('employees', [
        'email' => 'taylor.morgan@example.test',
    ]);

    $this->actingAs($hrUser)
        ->from(route('employees.index'))
        ->post(route('employees.store'), employeePayload([
            'manager_id' => $existing->id,
            'employment_status' => 'unknown',
        ]))
        ->assertSessionHasErrors(['employment_status']);
});

it('prevents non-HR users from accessing employees and protects linked HR history', function () {
    $employeeUser = User::factory()->create(['role' => 'employee']);
    $employee = Employee::factory()->create();

    $this->actingAs($employeeUser)
        ->get(route('employees.index'))
        ->assertForbidden();

    $hrUser = User::factory()->create(['role' => 'admin']);
    Attendance::factory()->create(['employee_id' => $employee->id]);

    $this->actingAs($hrUser)
        ->delete(route('employees.destroy', $employee))
        ->assertSessionHasErrors(['employee']);

    $this->assertDatabaseHas('employees', ['id' => $employee->id]);
});
