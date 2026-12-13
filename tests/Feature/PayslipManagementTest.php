<?php

use App\Models\Employee;
use App\Models\Payslip;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

it('generates one monthly payslip per active employee without duplicating existing records', function () {
    $hrUser = User::factory()->create(['role' => 'hr']);
    $activeEmployee = Employee::factory()->create([
        'salary' => 120000,
        'employment_status' => 'active',
    ]);
    Employee::factory()->create([
        'salary' => 90000,
        'employment_status' => 'terminated',
    ]);

    $this->actingAs($hrUser)
        ->from(route('payslips.index', ['month' => '2026-11']))
        ->post(route('payslips.store'), ['month' => '2026-11'])
        ->assertRedirect();

    $payslip = Payslip::query()->firstOrFail();
    expect($payslip->employee_id)->toBe($activeEmployee->id)
        ->and($payslip->period_start->toDateString())->toBe('2026-11-01')
        ->and($payslip->period_end->toDateString())->toBe('2026-11-30')
        ->and($payslip->gross_pay)->toBe('10000.00')
        ->and($payslip->deductions)->toBe('2000.00')
        ->and($payslip->net_pay)->toBe('8000.00');
    $this->assertDatabaseCount('payslips', 1);

    $this->actingAs($hrUser)
        ->post(route('payslips.store'), ['month' => '2026-11'])
        ->assertRedirect();

    $this->assertDatabaseCount('payslips', 1);
});

it('lists filtered payslips and renders an individual payslip with the Blade view', function () {
    $hrUser = User::factory()->create(['role' => 'hr']);
    $employee = Employee::factory()->create(['salary' => 96000]);
    $payslip = Payslip::factory()->create([
        'employee_id' => $employee->id,
        'period_start' => '2026-11-01',
        'period_end' => '2026-11-30',
        'gross_pay' => 8000,
        'deductions' => 1600,
        'net_pay' => 6400,
        'issued_at' => '2026-12-01 09:00:00',
    ]);
    Payslip::factory()->create([
        'employee_id' => Employee::factory()->create()->id,
        'period_start' => '2026-11-30',
        'period_end' => '2026-11-30',
    ]);
    Payslip::factory()->create([
        'period_start' => '2026-10-01',
        'period_end' => '2026-10-31',
    ]);

    $this->actingAs($hrUser)
        ->get(route('payslips.index', ['month' => '2026-11']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('payslips/index')
            ->where('filters.month', '2026-11')
            ->where('payslips.total', 2)
            ->where('payslips.data.1.id', $payslip->id)
            ->where('payslips.data.1.employee.first_name', $employee->first_name));

    $this->get(route('payslips.show', $payslip))
        ->assertOk()
        ->assertViewIs('payslips.show')
        ->assertHeader('Cache-Control', 'no-store, private')
        ->assertSee($employee->full_name)
        ->assertSee('8,000.00')
        ->assertSee('6,400.00')
        ->assertSee('Print payslip');
});

it('validates the pay period and restricts payslips to HR and admins', function () {
    $employeeUser = User::factory()->create(['role' => 'employee']);

    $this->actingAs($employeeUser)
        ->get(route('payslips.index'))
        ->assertForbidden();

    $hrUser = User::factory()->create(['role' => 'hr']);

    $this->actingAs($hrUser)
        ->from(route('payslips.index'))
        ->post(route('payslips.store'), ['month' => '2026-13'])
        ->assertSessionHasErrors(['month']);
});
