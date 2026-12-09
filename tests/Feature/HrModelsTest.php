<?php

namespace Tests\Feature;

use App\Models\Attendance;
use App\Models\Department;
use App\Models\Employee;
use App\Models\LeaveBalance;
use App\Models\LeaveRequest;
use App\Models\LeaveType;
use App\Models\Payslip;
use App\Models\Position;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class HrModelsTest extends TestCase
{
    use RefreshDatabase;

    public function test_hr_factories_create_records_with_matching_schema_columns(): void
    {
        $department = Department::factory()->create();
        $position = Position::factory()->create(['department_id' => $department->id]);
        $employee = Employee::factory()->create([
            'department_id' => $department->id,
            'position_id' => $position->id,
        ]);
        $leaveType = LeaveType::factory()->create();
        $reviewer = User::factory()->create();

        $attendance = Attendance::factory()->create(['employee_id' => $employee->id]);
        $balance = LeaveBalance::factory()->create([
            'employee_id' => $employee->id,
            'leave_type_id' => $leaveType->id,
        ]);
        $request = LeaveRequest::factory()->create([
            'employee_id' => $employee->id,
            'leave_type_id' => $leaveType->id,
            'reviewed_by' => $reviewer->id,
            'reviewed_note' => 'Approved',
        ]);
        $payslip = Payslip::factory()->create(['employee_id' => $employee->id]);
        $user = User::factory()->create();

        $this->assertSame($reviewer->id, $request->reviewer?->id);
        $this->assertSame('Approved', $request->reviewed_note);
        $this->assertSame('employee', $user->role);
        $this->assertGreaterThanOrEqual(0, $balance->remaining_days);
        $this->assertNotNull($attendance->work_date);
        $this->assertNotNull($payslip->deductions);
        $this->assertSame($department->id, $position->department->id);
    }
}
