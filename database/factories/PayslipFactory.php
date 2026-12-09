<?php

namespace Database\Factories;

use App\Models\Employee;
use App\Models\Payslip;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Payslip>
 */
class PayslipFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $grossPay = fake()->randomFloat(2, 1000, 10000);
        $deductions = fake()->randomFloat(2, 0, $grossPay);

        return [
            'employee_id' => Employee::factory(),
            'period_start' => now()->startOfMonth(),
            'period_end' => now()->endOfMonth(),
            'gross_pay' => $grossPay,
            'deductions' => $deductions,
            'net_pay' => $grossPay - $deductions,
            'issued_at' => now(),
        ];
    }
}
