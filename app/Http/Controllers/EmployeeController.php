<?php

namespace App\Http\Controllers;

use App\Models\Department;
use App\Models\Employee;
use App\Models\Position;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Query\Builder as QueryBuilder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class EmployeeController extends Controller
{
    private const EMPLOYMENT_STATUSES = ['active', 'on_leave', 'terminated'];

    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'department' => ['nullable', 'integer', 'exists:departments,id'],
            'status' => ['nullable', Rule::in(self::EMPLOYMENT_STATUSES)],
        ]);

        $employees = Employee::query()
            ->with([
                'department:id,name',
                'position:id,department_id,title',
                'manager:id,first_name,last_name',
            ])
            ->when($filters['search'] ?? null, function (Builder $query, string $search): void {
                $term = "%{$search}%";
                $query->where(function (Builder $query) use ($term): void {
                    $query->where('first_name', 'like', $term)
                        ->orWhere('last_name', 'like', $term)
                        ->orWhere('email', 'like', $term)
                        ->orWhere('phone', 'like', $term);
                });
            })
            ->when($filters['department'] ?? null, fn (Builder $query, int $departmentId) => $query->where('department_id', $departmentId))
            ->when($filters['status'] ?? null, fn (Builder $query, string $status) => $query->where('employment_status', $status))
            ->orderBy('last_name')
            ->orderBy('first_name')
            ->paginate(10)
            ->withQueryString()
            ->through(fn (Employee $employee) => $employee->append('full_name'));

        return Inertia::render('employees/index', [
            'employees' => $employees,
            'departments' => Department::query()->orderBy('name')->get(['id', 'name']),
            'positions' => Position::query()->orderBy('title')->get(['id', 'department_id', 'title']),
            'managers' => Employee::query()
                ->orderBy('last_name')
                ->orderBy('first_name')
                ->get(['id', 'first_name', 'last_name']),
            'filters' => [
                'search' => $filters['search'] ?? '',
                'department' => $filters['department'] ?? '',
                'status' => $filters['status'] ?? '',
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        Employee::create($this->validatedEmployeeData($request));

        return back();
    }

    public function update(Request $request, Employee $employee): RedirectResponse
    {
        $employee->update($this->validatedEmployeeData($request, $employee));

        return back();
    }

    public function destroy(Employee $employee): RedirectResponse
    {
        if (
            $employee->attendances()->exists()
            || $employee->payslips()->exists()
            || $employee->leaveRequests()->exists()
            || $employee->leaveBalances()->exists()
        ) {
            return back()->withErrors([
                'employee' => 'Employees with HR records cannot be deleted.',
            ]);
        }

        $employee->delete();

        return back();
    }

    /**
     * @return array<string, mixed>
     */
    private function validatedEmployeeData(Request $request, ?Employee $employee = null): array
    {
        return $request->validate([
            'first_name' => ['required', 'string', 'max:255'],
            'last_name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'email',
                'max:255',
                Rule::unique('employees', 'email')->ignore($employee?->id),
            ],
            'phone' => ['nullable', 'string', 'max:50'],
            'department_id' => ['nullable', 'integer', 'exists:departments,id'],
            'position_id' => [
                'nullable',
                'integer',
                Rule::exists('positions', 'id')->where(
                    fn (QueryBuilder $query) => $query->where('department_id', $request->input('department_id')),
                ),
            ],
            'manager_id' => [
                'nullable',
                'integer',
                'exists:employees,id',
                Rule::notIn($employee ? [$employee->id] : []),
            ],
            'hire_date' => ['required', 'date'],
            'employment_status' => ['required', Rule::in(self::EMPLOYMENT_STATUSES)],
            'salary' => ['required', 'numeric', 'min:0', 'max:9999999999.99'],
            'address' => ['nullable', 'string', 'max:5000'],
        ]);
    }
}
