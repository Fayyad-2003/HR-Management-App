<?php

namespace Database\Seeders;

use App\Models\Department;
use App\Models\Employee;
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

        $employees = [];

        foreach ([
            [
                'first_name' => 'Maya',
                'last_name' => 'Chen',
                'email' => 'maya.chen@example.com',
                'phone' => '555-0101',
                'department' => 'Engineering',
                'position' => 'Engineering Manager',
                'manager' => null,
                'hire_date' => '2021-04-12',
                'employment_status' => 'active',
                'salary' => 118000,
            ],
            [
                'first_name' => 'Liam',
                'last_name' => 'Patel',
                'email' => 'liam.patel@example.com',
                'phone' => '555-0102',
                'department' => 'Engineering',
                'position' => 'Software Engineer',
                'manager' => 'maya.chen@example.com',
                'hire_date' => '2023-02-20',
                'employment_status' => 'active',
                'salary' => 92000,
            ],
            [
                'first_name' => 'Olivia',
                'last_name' => 'Grant',
                'email' => 'olivia.grant@example.com',
                'phone' => '555-0103',
                'department' => 'Human Resources',
                'position' => 'HR Specialist',
                'manager' => null,
                'hire_date' => '2022-08-08',
                'employment_status' => 'active',
                'salary' => 76000,
            ],
            [
                'first_name' => 'Noah',
                'last_name' => 'Johnson',
                'email' => 'noah.johnson@example.com',
                'phone' => '555-0104',
                'department' => 'Human Resources',
                'position' => 'Recruiter',
                'manager' => 'olivia.grant@example.com',
                'hire_date' => '2024-01-15',
                'employment_status' => 'on_leave',
                'salary' => 71000,
            ],
            [
                'first_name' => 'Ava',
                'last_name' => 'Martinez',
                'email' => 'ava.martinez@example.com',
                'phone' => '555-0105',
                'department' => 'Finance',
                'position' => 'Accountant',
                'manager' => null,
                'hire_date' => '2020-11-02',
                'employment_status' => 'active',
                'salary' => 84000,
            ],
            [
                'first_name' => 'Ethan',
                'last_name' => 'Brooks',
                'email' => 'ethan.brooks@example.com',
                'phone' => '555-0106',
                'department' => 'Operations',
                'position' => 'Operations Coordinator',
                'manager' => null,
                'hire_date' => '2025-03-10',
                'employment_status' => 'terminated',
                'salary' => 68000,
            ],
        ] as $employeeData) {
            $department = $departments[$employeeData['department']];
            $position = Position::query()
                ->where('department_id', $department->getKey())
                ->where('title', $employeeData['position'])
                ->firstOrFail();

            $employees[$employeeData['email']] = Employee::updateOrCreate(
                ['email' => $employeeData['email']],
                [
                    'first_name' => $employeeData['first_name'],
                    'last_name' => $employeeData['last_name'],
                    'phone' => $employeeData['phone'],
                    'department_id' => $department->getKey(),
                    'position_id' => $position->getKey(),
                    'manager_id' => null,
                    'hire_date' => $employeeData['hire_date'],
                    'employment_status' => $employeeData['employment_status'],
                    'salary' => $employeeData['salary'],
                ],
            );
        }

        foreach ([
            'liam.patel@example.com' => 'maya.chen@example.com',
            'noah.johnson@example.com' => 'olivia.grant@example.com',
        ] as $employeeEmail => $managerEmail) {
            $employees[$employeeEmail]->update([
                'manager_id' => $employees[$managerEmail]->getKey(),
            ]);
        }
    }
}
