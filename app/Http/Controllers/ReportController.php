<?php

namespace App\Http\Controllers;

use App\Models\Attendance;
use App\Models\Employee;
use App\Models\LeaveRequest;
use App\Models\Payslip;
use Dompdf\Dompdf;
use Dompdf\Options;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;
use PhpOffice\PhpSpreadsheet\Cell\Coordinate;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use Symfony\Component\HttpFoundation\Response as HttpResponse;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportController extends Controller
{
    private const REPORTS = ['employees', 'attendance', 'leave_requests', 'payslips'];

    private const FORMATS = ['csv', 'xlsx', 'pdf'];

    public function index(): InertiaResponse
    {
        return Inertia::render('reports/index', [
            'fromDate' => now()->startOfMonth()->toDateString(),
            'toDate' => now()->endOfMonth()->toDateString(),
        ]);
    }

    public function export(Request $request): HttpResponse
    {
        $filters = $request->validate([
            'report' => ['required', 'string', 'in:'.implode(',', self::REPORTS)],
            'format' => ['required', 'string', 'in:'.implode(',', self::FORMATS)],
            'from_date' => ['nullable', 'required_with:to_date', 'date_format:Y-m-d'],
            'to_date' => ['nullable', 'required_with:from_date', 'date_format:Y-m-d', 'after_or_equal:from_date'],
        ]);

        $today = today();
        $from = Carbon::parse($filters['from_date'] ?? $today->copy()->startOfMonth())->startOfDay();
        $to = Carbon::parse($filters['to_date'] ?? $today->copy()->endOfMonth())->endOfDay();
        $report = (string) $filters['report'];
        $format = (string) $filters['format'];
        $dataset = $this->dataset($report, $from, $to);
        $filename = $this->filename($report, $from, $to, $format);
        $period = $report === 'employees'
            ? 'All hire dates'
            : $from->toDateString().' to '.$to->toDateString();

        return match ($format) {
            'csv' => $this->csv($filename, $dataset['headers'], $dataset['rows']),
            'xlsx' => $this->xlsx($filename, $dataset['title'], $period, $dataset['headers'], $dataset['rows']),
            'pdf' => $this->pdf($filename, $dataset['title'], $period, $dataset['headers'], $dataset['rows']),
            default => abort(422),
        };
    }

    /**
     * @return array{title: string, headers: list<string>, rows: list<list<mixed>>}
     */
    private function dataset(string $report, Carbon $from, Carbon $to): array
    {
        return match ($report) {
            'employees' => [
                'title' => 'Employee roster',
                'headers' => ['Employee ID', 'First name', 'Last name', 'Email', 'Department', 'Position', 'Manager', 'Hire date', 'Status', 'Annual salary'],
                'rows' => array_values(Employee::query()
                    ->with([
                        'department:id,name',
                        'position:id,title',
                        'manager:id,first_name,last_name',
                    ])
                    ->orderBy('id')
                    ->get()
                    ->map(fn (Employee $employee): array => [
                        $employee->id,
                        $employee->first_name,
                        $employee->last_name,
                        $employee->email,
                        $employee->department_id ? $employee->department->name : '',
                        $employee->position_id ? $employee->position->title : '',
                        $employee->manager
                            ? trim($employee->manager->first_name.' '.$employee->manager->last_name)
                            : '',
                        Carbon::parse($employee->hire_date)->toDateString(),
                        $employee->employment_status,
                        (float) $employee->salary,
                    ])
                    ->all()),
            ],
            'attendance' => [
                'title' => 'Attendance report',
                'headers' => ['Attendance ID', 'Employee ID', 'Employee', 'Department', 'Work date', 'Clock in', 'Clock out', 'Hours', 'Status'],
                'rows' => array_values(Attendance::query()
                    ->with('employee:id,first_name,last_name,department_id', 'employee.department:id,name')
                    ->whereBetween('work_date', [$from->toDateString(), $to->toDateString()])
                    ->orderBy('work_date')
                    ->orderBy('employee_id')
                    ->get()
                    ->map(function (Attendance $attendance): array {
                        $clockIn = $attendance->clock_in
                            ? Carbon::parse($attendance->clock_in)
                            : null;
                        $clockOut = $attendance->clock_out
                            ? Carbon::parse($attendance->clock_out)
                            : null;
                        $hours = $clockIn && $clockOut
                            ? round(max(0, $clockOut->getTimestamp() - $clockIn->getTimestamp()) / 3600, 2)
                            : '';

                        return [
                            $attendance->id,
                            $attendance->employee_id,
                            $attendance->employee
                                ? trim($attendance->employee->first_name.' '.$attendance->employee->last_name)
                                : '',
                            $attendance->employee && $attendance->employee->department_id
                                ? $attendance->employee->department->name
                                : '',
                            Carbon::parse($attendance->work_date)->toDateString(),
                            $clockIn?->format('H:i') ?? '',
                            $clockOut?->format('H:i') ?? '',
                            $hours,
                            $attendance->status,
                        ];
                    })
                    ->all()),
            ],
            'leave_requests' => [
                'title' => 'Leave requests report',
                'headers' => ['Request ID', 'Employee ID', 'Employee', 'Leave type', 'Start date', 'End date', 'Days', 'Reason', 'Status', 'Reviewer', 'Reviewed at', 'Review note'],
                'rows' => array_values(LeaveRequest::query()
                    ->with([
                        'employee:id,first_name,last_name',
                        'leaveType:id,name',
                        'reviewer:id,name',
                    ])
                    ->whereBetween('start_date', [$from->toDateString(), $to->toDateString()])
                    ->orderBy('start_date')
                    ->orderBy('id')
                    ->get()
                    ->map(fn (LeaveRequest $leaveRequest): array => [
                        $leaveRequest->id,
                        $leaveRequest->employee_id,
                        $leaveRequest->employee
                            ? trim($leaveRequest->employee->first_name.' '.$leaveRequest->employee->last_name)
                            : '',
                        $leaveRequest->leaveType->name ?? '',
                        Carbon::parse($leaveRequest->start_date)->toDateString(),
                        Carbon::parse($leaveRequest->end_date)->toDateString(),
                        $leaveRequest->days,
                        $leaveRequest->reason ?? '',
                        $leaveRequest->status,
                        $leaveRequest->reviewed_by
                            ? $leaveRequest->reviewer->name
                            : '',
                        $leaveRequest->reviewed_at
                            ? Carbon::parse($leaveRequest->reviewed_at)->format('Y-m-d H:i')
                            : '',
                        $leaveRequest->reviewed_note ?? '',
                    ])
                    ->all()),
            ],
            'payslips' => [
                'title' => 'Payslips report',
                'headers' => ['Payslip ID', 'Employee ID', 'Employee', 'Period start', 'Period end', 'Gross pay', 'Deductions', 'Net pay', 'Issued at'],
                'rows' => array_values(Payslip::query()
                    ->with('employee:id,first_name,last_name')
                    ->whereBetween('period_start', [$from->toDateString(), $to->toDateString()])
                    ->orderBy('period_start')
                    ->orderBy('employee_id')
                    ->get()
                    ->map(fn (Payslip $payslip): array => [
                        $payslip->id,
                        $payslip->employee_id,
                        $payslip->employee
                            ? trim($payslip->employee->first_name.' '.$payslip->employee->last_name)
                            : '',
                        Carbon::parse($payslip->period_start)->toDateString(),
                        Carbon::parse($payslip->period_end)->toDateString(),
                        (float) $payslip->gross_pay,
                        (float) $payslip->deductions,
                        (float) $payslip->net_pay,
                        $payslip->issued_at
                            ? Carbon::parse($payslip->issued_at)->format('Y-m-d H:i')
                            : '',
                    ])
                    ->all()),
            ],
            default => abort(422),
        };
    }

    /**
     * @param  list<string>  $headers
     * @param  list<list<mixed>>  $rows
     */
    private function csv(string $filename, array $headers, array $rows): StreamedResponse
    {
        $response = response()->streamDownload(function () use ($headers, $rows): void {
            $stream = fopen('php://output', 'wb');

            if ($stream === false) {
                throw new \RuntimeException('Unable to open the CSV output stream.');
            }

            fwrite($stream, "\xEF\xBB\xBF");
            fputcsv($stream, $this->safeCsvRow($headers), ',', '"', '');

            foreach ($rows as $row) {
                fputcsv($stream, $this->safeCsvRow($row), ',', '"', '');
            }

            fclose($stream);
        }, $filename, ['Content-Type' => 'text/csv; charset=UTF-8']);
        $response->headers->set('Cache-Control', 'private, no-store');

        return $response;
    }

    /**
     * @param  list<string>  $headers
     * @param  list<list<mixed>>  $rows
     */
    private function xlsx(string $filename, string $title, string $period, array $headers, array $rows): StreamedResponse
    {
        $spreadsheet = new Spreadsheet;
        $spreadsheet->getProperties()
            ->setCreator((string) config('app.name'))
            ->setTitle($title);

        $sheet = $spreadsheet->getActiveSheet();
        $sheet->setTitle(substr($title, 0, 31));
        $lastColumn = Coordinate::stringFromColumnIndex(count($headers));
        $sheet->setCellValue('A1', $title);
        $sheet->mergeCells("A1:{$lastColumn}1");
        $sheet->setCellValue('A2', "Period: {$period}");
        $sheet->mergeCells("A2:{$lastColumn}2");
        $sheet->fromArray($headers, null, 'A4');

        if ($rows !== []) {
            $safeRows = array_map(fn (array $row): array => $this->spreadsheetSafeRow($row), $rows);
            $sheet->fromArray($safeRows, null, 'A5');
        }

        $lastDataRow = count($rows) + 4;
        $sheet->getStyle("A1:{$lastColumn}1")->getFont()->setBold(true)->setSize(16);
        $sheet->getStyle("A4:{$lastColumn}4")->getFont()->setBold(true);
        $sheet->getStyle("A4:{$lastColumn}4")->getFill()
            ->setFillType('solid')
            ->getStartColor()->setARGB('FFEAF1F2');
        if ($rows !== []) {
            $sheet->getStyle("A5:{$lastColumn}{$lastDataRow}")
                ->getBorders()->getBottom()->setBorderStyle('thin');
        }
        $sheet->setAutoFilter("A4:{$lastColumn}{$lastDataRow}");
        $sheet->freezePane('A5');

        for ($column = 1; $column <= count($headers); $column++) {
            $columnName = Coordinate::stringFromColumnIndex($column);
            $sheet->getColumnDimension($columnName)->setAutoSize(true);

            if ($rows !== [] && in_array($headers[$column - 1], ['Hours', 'Annual salary', 'Gross pay', 'Deductions', 'Net pay'], true)) {
                $sheet->getStyle("{$columnName}5:{$columnName}{$lastDataRow}")
                    ->getNumberFormat()->setFormatCode('#,##0.00');
            }
        }

        $writer = new Xlsx($spreadsheet);
        $response = response()->streamDownload(
            fn () => $writer->save('php://output'),
            $filename,
            ['Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
        );
        $response->headers->set('Cache-Control', 'private, no-store');

        return $response;
    }

    /**
     * @param  list<string>  $headers
     * @param  list<list<mixed>>  $rows
     */
    private function pdf(string $filename, string $title, string $period, array $headers, array $rows): HttpResponse
    {
        $options = new Options;
        $options->setDefaultFont('DejaVu Sans');
        $options->setIsRemoteEnabled(false);

        $pdf = new Dompdf($options);
        $pdf->loadHtml(view('reports.export', [
            'title' => $title,
            'period' => $period,
            'headers' => $headers,
            'rows' => $rows,
            'generatedAt' => now()->format('Y-m-d H:i'),
        ])->render(), 'UTF-8');
        $pdf->setPaper('A4', 'landscape');
        $pdf->render();

        return response($pdf->output(), 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'attachment; filename="'.$filename.'"',
            'Cache-Control' => 'private, no-store',
        ]);
    }

    /**
     * @param  list<mixed>  $row
     * @return list<string|int|float>
     */
    private function safeCsvRow(array $row): array
    {
        return array_map(static function (mixed $value): string|int {
            if (is_float($value)) {
                return number_format($value, 2, '.', '');
            }

            if (is_int($value)) {
                return $value;
            }

            return self::neutralizeFormula((string) $value);
        }, $row);
    }

    /**
     * @param  list<mixed>  $row
     * @return list<mixed>
     */
    private function spreadsheetSafeRow(array $row): array
    {
        return array_map(static fn (mixed $value): mixed => is_string($value)
            ? self::neutralizeFormula($value)
            : $value, $row);
    }

    private static function neutralizeFormula(string $value): string
    {
        return preg_match('/^[\t\r\n ]*[=+\-@]/', $value) === 1
            ? "'".$value
            : $value;
    }

    private function filename(string $report, Carbon $from, Carbon $to, string $format): string
    {
        $period = $report === 'employees'
            ? 'all'
            : $from->toDateString().'_to_'.$to->toDateString();

        return "{$report}_{$period}.{$format}";
    }
}
