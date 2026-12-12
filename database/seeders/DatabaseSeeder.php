<?php

namespace Database\Seeders;

use App\Models\Department;
use App\Models\Position;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        User::firstOrCreate(
            ['email' => 'test@example.com'],
            [
                'name' => 'Test User',
                'password' => 'password',
                'email_verified_at' => now(),
            ],
        );

        foreach ([
            [
                'name' => 'Admin User',
                'email' => 'admin@example.com',
                'role' => 'admin',
            ],
            [
                'name' => 'HR User',
                'email' => 'hr@example.com',
                'role' => 'hr',
            ],
        ] as $userData) {
            $user = User::firstOrCreate(
                ['email' => $userData['email']],
                [
                    'name' => $userData['name'],
                    'password' => 'password',
                    'email_verified_at' => now(),
                ],
            );

            $user->forceFill([
                'name' => $userData['name'],
                'role' => $userData['role'],
                'email_verified_at' => $user->email_verified_at ?? now(),
            ])->save();
        }

        $departments = [];

        foreach ([
            [
                'name' => 'Engineering',
                'code' => 'ENG',
                'description' => 'Software development and engineering.',
            ],
            [
                'name' => 'Human Resources',
                'code' => 'HR',
                'description' => 'People operations and employee support.',
            ],
            [
                'name' => 'Finance',
                'code' => 'FIN',
                'description' => 'Financial planning and accounting.',
            ],
            [
                'name' => 'Operations',
                'code' => 'OPS',
                'description' => 'Business and operational support.',
            ],
        ] as $departmentData) {
            $departments[$departmentData['name']] = Department::updateOrCreate(
                ['name' => $departmentData['name']],
                [
                    'code' => $departmentData['code'],
                    'description' => $departmentData['description'],
                ],
            );
        }

        foreach ([
            'Engineering' => [
                ['title' => 'Software Engineer', 'description' => 'Builds and maintains software products.'],
                ['title' => 'Engineering Manager', 'description' => 'Leads engineering teams and delivery.'],
            ],
            'Human Resources' => [
                ['title' => 'HR Specialist', 'description' => 'Supports employee relations and HR operations.'],
                ['title' => 'Recruiter', 'description' => 'Coordinates hiring and candidate selection.'],
            ],
            'Finance' => [
                ['title' => 'Accountant', 'description' => 'Maintains financial records and reporting.'],
            ],
            'Operations' => [
                ['title' => 'Operations Coordinator', 'description' => 'Coordinates day-to-day business operations.'],
            ],
        ] as $departmentName => $positions) {
            foreach ($positions as $positionData) {
                Position::updateOrCreate(
                    [
                        'department_id' => (int) $departments[$departmentName]->getKey(),
                        'title' => $positionData['title'],
                    ],
                    ['description' => $positionData['description']],
                );
            }
        }
    }
}
