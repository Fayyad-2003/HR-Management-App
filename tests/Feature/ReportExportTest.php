<?php

use App\Models\Attendance;
use App\Models\Department;
use App\Models\Employee;
use App\Models\LeaveRequest;
use App\Models\LeaveType;
use App\Models\Payslip;
use App\Models\User;
use Illuminate\Support\Carbon;
use PhpOffice\PhpSpreadsheet\IOFactory;
use Symfony\Component\HttpFoundation\StreamedResponse;

it('exports every report in CSV, Excel, and PDF formats for HR', function () {
    $hr = User::factory()->create(['role' => 'hr']);
    $department = Department::factory()->create(['name' => 'Operations']);
    $employee = Employee::factory()->create([
        'first_name' => '=1+1',
        'last_name' => 'Export',
        'department_id' => $department->id,
        'hire_date' => today()->toDateString(),
        'salary' => 96000,
    ]);
    $leaveType = LeaveType::factory()->create(['name' => 'Annual']);
    $today = today()->toDateString();

    Attendance::factory()->create([
        'employee_id' => $employee->id,
        'work_date' => $today,
        'clock_in' => Carbon::parse($today)->setTime(8, 0),
        'clock_out' => Carbon::parse($today)->setTime(16, 30),
        'status' => 'present',
    ]);
    Attendance::factory()->create([
        'employee_id' => $employee->id,
        'work_date' => Carbon::parse($today)->subMonth()->toDateString(),
        'status' => 'absent',
    ]);
    LeaveRequest::factory()->create([
        'employee_id' => $employee->id,
        'leave_type_id' => $leaveType->id,
        'start_date' => $today,
        'end_date' => $today,
        'days' => 1,
        'reason' => ' =SUM(1,1)',
        'status' => 'approved',
    ]);
    LeaveRequest::factory()->create([
        'employee_id' => $employee->id,
        'leave_type_id' => $leaveType->id,
        'start_date' => Carbon::parse($today)->subMonth()->toDateString(),
        'end_date' => Carbon::parse($today)->subMonth()->toDateString(),
        'days' => 1,
        'status' => 'rejected',
    ]);
    Payslip::factory()->create([
        'employee_id' => $employee->id,
        'period_start' => Carbon::parse($today)->startOfMonth(),
        'period_end' => Carbon::parse($today)->endOfMonth(),
        'gross_pay' => 8000,
        'deductions' => 1600,
        'net_pay' => 6400,
    ]);
    Payslip::factory()->create([
        'employee_id' => $employee->id,
        'period_start' => Carbon::parse($today)->subMonth()->startOfMonth(),
        'period_end' => Carbon::parse($today)->subMonth()->endOfMonth(),
    ]);

    $this->actingAs($hr)
        ->get(route('reports.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('reports/index'));

    foreach (['employees', 'attendance', 'leave_requests', 'payslips'] as $report) {
        foreach (['csv', 'xlsx', 'pdf'] as $format) {
            $response = $this->get(route('reports.export', [
                'report' => $report,
                'format' => $format,
                'from_date' => Carbon::parse($today)->startOfMonth()->toDateString(),
                'to_date' => Carbon::parse($today)->endOfMonth()->toDateString(),
            ]))->assertOk();

            $content = $response->baseResponse instanceof StreamedResponse
                ? $response->streamedContent()
                : $response->getContent();

            expect($content)->not->toBeEmpty();

            if ($format === 'csv') {
                expect($response->headers->get('Content-Type'))->toContain('text/csv')
                    ->and($content)->toStartWith("\xEF\xBB\xBF")
                    ->and(substr_count($content, "\n"))->toBe(2);

                if ($report === 'employees') {
                    expect($content)->toContain("'=1+1");
                }

                if ($report === 'leave_requests') {
                    expect($content)->toContain("' =SUM(1,1)");
                }
            } elseif ($format === 'xlsx') {
                expect($response->headers->get('Content-Type'))
                    ->toContain('spreadsheetml.sheet')
                    ->and($content)->toStartWith('PK');

                $temporaryFile = tempnam(sys_get_temp_dir(), 'hr-report-');
                expect($temporaryFile)->not->toBeFalse();
                file_put_contents($temporaryFile, $content);

                try {
                    $spreadsheet = IOFactory::load($temporaryFile);
                    expect($spreadsheet->getActiveSheet()->getCell('A5')->getValue())
                        ->toBe($employee->id)
                        ->and($spreadsheet->getActiveSheet()->getHighestDataRow())
                        ->toBe(5);

                    if ($report === 'employees') {
                        expect($spreadsheet->getActiveSheet()->getCell('B5')->getValue())
                            ->toBe("'=1+1");
                    }

                    $spreadsheet->disconnectWorksheets();
                } finally {
                    unlink($temporaryFile);
                }
            } else {
                expect($response->headers->get('Content-Type'))->toBe('application/pdf')
                    ->and(substr($content, 0, 5))->toBe('%PDF-');
            }
        }
    }
});

it('rejects invalid reporting periods and denies report access to other roles', function () {
    $manager = User::factory()->create(['role' => 'manager']);

    $this->actingAs($manager)
        ->get(route('reports.index'))
        ->assertForbidden();

    $this->get(route('reports.export', [
        'report' => 'payslips',
        'format' => 'pdf',
    ]))->assertForbidden();

    $hr = User::factory()->create(['role' => 'hr']);

    $this->actingAs($hr)
        ->get(route('reports.export', [
            'report' => 'attendance',
            'format' => 'csv',
            'from_date' => '2026-12-17',
            'to_date' => '2026-12-01',
        ]))
        ->assertSessionHasErrors(['to_date']);
});
