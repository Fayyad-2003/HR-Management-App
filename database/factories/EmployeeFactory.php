<?php

namespace Database\Factories;

use App\Models\Employee;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Employee>
 */
class EmployeeFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => null,
            'first_name' => fake()->firstName(),
            'last_name' => fake()->lastName(),
            'email' => fake()->unique()->safeEmail(),
            'phone' => fake()->phoneNumber(),
            'department_id' => null,
            'position_id' => null,
            'manager_id' => null,
            'hire_date' => fake()->dateTimeBetween('-5 years', 'today'),
            'employment_status' => 'active',
            'salary' => fake()->randomFloat(2, 0, 100000),
            'avatar_path' => null,
            'address' => fake()->address(),
        ];
    }
}
