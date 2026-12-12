<?php

namespace App\Http\Controllers;

use App\Models\LeaveBalance;
use App\Models\LeaveRequest;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class LeaveRequestController extends Controller
{
    private const STATUSES = ['pending', 'approved', 'rejected'];

    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', Rule::in(self::STATUSES)],
        ]);

        $requests = LeaveRequest::query()
            ->with([
                'employee:id,first_name,last_name,email',
                'leaveType:id,name,default_days_per_year,is_paid',
                'reviewer:id,name',
            ])
            ->when($filters['search'] ?? null, function (Builder $query, string $search): void {
                $term = "%{$search}%";
                $query->where(function (Builder $query) use ($term): void {
                    $query->whereHas('employee', function (Builder $employeeQuery) use ($term): void {
                        $employeeQuery->where('first_name', 'like', $term)
                            ->orWhere('last_name', 'like', $term)
                            ->orWhere('email', 'like', $term);
                    })->orWhereHas('leaveType', fn (Builder $leaveTypeQuery) => $leaveTypeQuery->where('name', 'like', $term));
                });
            })
            ->when($filters['status'] ?? null, fn (Builder $query, string $status) => $query->where('status', $status))
            ->orderByDesc('created_at')
            ->paginate(10)
            ->withQueryString()
            ->through(function (LeaveRequest $leaveRequest): LeaveRequest {
                $leaveRequest->employee?->append('full_name');

                return $leaveRequest;
            });

        return Inertia::render('leave-requests/index', [
            'requests' => $requests,
            'filters' => [
                'search' => $filters['search'] ?? '',
                'status' => $filters['status'] ?? '',
            ],
            'counts' => [
                'total' => LeaveRequest::query()->count(),
                'pending' => LeaveRequest::query()->where('status', 'pending')->count(),
                'approved' => LeaveRequest::query()->where('status', 'approved')->count(),
                'rejected' => LeaveRequest::query()->where('status', 'rejected')->count(),
            ],
        ]);
    }

    public function approve(Request $request, LeaveRequest $leaveRequest): RedirectResponse
    {
        return $this->review($request, $leaveRequest, 'approved');
    }

    public function reject(Request $request, LeaveRequest $leaveRequest): RedirectResponse
    {
        return $this->review($request, $leaveRequest, 'rejected');
    }

    private function review(Request $request, LeaveRequest $leaveRequest, string $status): RedirectResponse
    {
        $data = $request->validate([
            'note' => ['nullable', 'string', 'max:2000'],
        ]);

        $reviewed = DB::transaction(function () use ($request, $leaveRequest, $status, $data): bool {
            $lockedRequest = LeaveRequest::query()
                ->lockForUpdate()
                ->findOrFail($leaveRequest->id);

            if ($lockedRequest->status !== 'pending') {
                return false;
            }

            $lockedRequest->update([
                'status' => $status,
                'reviewed_by' => $request->user()->id,
                'reviewed_at' => now(),
                'reviewed_note' => $data['note'] ?? null,
            ]);

            if ($status === 'approved') {
                $leaveType = $lockedRequest->leaveType()->firstOrFail();
                $balance = LeaveBalance::firstOrCreate(
                    [
                        'employee_id' => $lockedRequest->employee_id,
                        'leave_type_id' => $lockedRequest->leave_type_id,
                        'year' => Carbon::parse($lockedRequest->start_date)->year,
                    ],
                    [
                        'entitled_days' => $leaveType->default_days_per_year,
                        'used_days' => 0,
                    ],
                );

                $balance->increment('used_days', $lockedRequest->days);
            }

            return true;
        });

        if (! $reviewed) {
            return back()->withErrors([
                'status' => 'This request has already been reviewed.',
            ]);
        }

        return back();
    }
}
