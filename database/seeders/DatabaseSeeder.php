<?php

namespace Database\Seeders;

use App\Models\Attendance;
use App\Models\Department;
use App\Models\Employee;
use App\Models\LeaveBalance;
use App\Models\LeaveRequest;
use App\Models\LeaveType;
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
        $testUser = User::firstOrCreate(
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
                    'user_id' => $employeeData['email'] === 'liam.patel@example.com'
                        ? $testUser->getKey()
                        : null,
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

        $leaveTypes = [];

        foreach ([
            ['name' => 'Annual leave', 'default_days_per_year' => 20, 'is_paid' => true],
            ['name' => 'Sick leave', 'default_days_per_year' => 10, 'is_paid' => true],
            ['name' => 'Personal leave', 'default_days_per_year' => 5, 'is_paid' => true],
            ['name' => 'Parental leave', 'default_days_per_year' => 60, 'is_paid' => true],
            ['name' => 'Unpaid leave', 'default_days_per_year' => 0, 'is_paid' => false],
        ] as $leaveTypeData) {
            $leaveTypes[$leaveTypeData['name']] = LeaveType::updateOrCreate(
                ['name' => $leaveTypeData['name']],
                [
                    'default_days_per_year' => $leaveTypeData['default_days_per_year'],
                    'is_paid' => $leaveTypeData['is_paid'],
                ],
            );
        }

        $reviewer = User::where('email', 'hr@example.com')->firstOrFail();
        $approvedStart = today()->addDays(2);
        $requestSamples = [
            [
                'employee' => 'liam.patel@example.com',
                'leave_type' => 'Annual leave',
                'start_date' => today()->addDays(14),
                'days' => 5,
                'reason' => 'Family trip.',
                'status' => 'pending',
                'reviewed_by' => null,
                'reviewed_note' => null,
            ],
            [
                'employee' => 'noah.johnson@example.com',
                'leave_type' => 'Sick leave',
                'start_date' => $approvedStart,
                'days' => 3,
                'reason' => 'Medical recovery.',
                'status' => 'approved',
                'reviewed_by' => $reviewer->getKey(),
                'reviewed_note' => 'Approved by HR.',
            ],
            [
                'employee' => 'ava.martinez@example.com',
                'leave_type' => 'Unpaid leave',
                'start_date' => today()->addDays(21),
                'days' => 2,
                'reason' => 'Personal matters.',
                'status' => 'rejected',
                'reviewed_by' => $reviewer->getKey(),
                'reviewed_note' => 'Please discuss alternative dates with HR.',
            ],
        ];

        foreach ($requestSamples as $requestSample) {
            $startDate = $requestSample['start_date'];
            $endDate = $startDate->copy()->addDays($requestSample['days'] - 1);
            $reviewed = $requestSample['status'] !== 'pending';

            $employee = $employees[$requestSample['employee']];
            $leaveType = $leaveTypes[$requestSample['leave_type']];
            $leaveRequest = $employee->leaveRequests()
                ->where('leave_type_id', $leaveType->getKey())
                ->whereDate('start_date', $startDate->toDateString())
                ->first() ?? new LeaveRequest([
                    'leave_type_id' => $leaveType->getKey(),
                    'start_date' => $startDate->toDateString(),
                ]);
            $leaveRequest->fill([
                'end_date' => $endDate->toDateString(),
                'days' => $requestSample['days'],
                'reason' => $requestSample['reason'],
                'status' => $requestSample['status'],
                'reviewed_by' => $requestSample['reviewed_by'],
                'reviewed_at' => $reviewed ? now() : null,
                'reviewed_note' => $requestSample['reviewed_note'],
            ]);
            $employee->leaveRequests()->save($leaveRequest);
        }

        LeaveBalance::updateOrCreate(
            [
                'employee_id' => $employees['noah.johnson@example.com']->getKey(),
                'leave_type_id' => $leaveTypes['Sick leave']->getKey(),
                'year' => $approvedStart->year,
            ],
            [
                'entitled_days' => $leaveTypes['Sick leave']->default_days_per_year,
                'used_days' => 3,
            ],
        );

        foreach ([
            'maya.chen@example.com',
            'liam.patel@example.com',
            'olivia.grant@example.com',
            'noah.johnson@example.com',
            'ava.martinez@example.com',
        ] as $employeeEmail) {
            $employee = $employees[$employeeEmail];
            $workdaysSeeded = 0;

            for ($daysAgo = 1; $daysAgo <= 20 && $workdaysSeeded < 10; $daysAgo++) {
                $workDate = today()->subDays($daysAgo);

                if ($workDate->isWeekend()) {
                    continue;
                }

                $isAbsent = $employeeEmail === 'ava.martinez@example.com' && $workdaysSeeded === 4;
                $isLate = ! $isAbsent && $workdaysSeeded === 2;
                $status = $isAbsent ? 'absent' : ($isLate ? 'late' : 'present');
                $clockIn = $isAbsent
                    ? null
                    : $workDate->copy()->setTime($isLate ? 9 : 8, $isLate ? 12 : 45);
                $clockOut = $isAbsent
                    ? null
                    : $workDate->copy()->setTime(17, 0);

                $attendance = $employee->attendances()
                    ->whereDate('work_date', $workDate->toDateString())
                    ->first() ?? new Attendance([
                        'work_date' => $workDate->toDateString(),
                    ]);
                $attendance->fill([
                    'clock_in' => $clockIn,
                    'clock_out' => $clockOut,
                    'status' => $status,
                ]);
                $employee->attendances()->save($attendance);

                $workdaysSeeded++;
            }
        }
    }
}
