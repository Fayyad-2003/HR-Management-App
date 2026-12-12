<?php

namespace Tests\Feature;

use App\Models\Department;
use App\Models\Employee;
use App\Models\Position;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class DatabaseSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_seeds_admin_and_hr_users_departments_positions_and_employees_idempotently(): void
    {
        $this->seed(DatabaseSeeder::class);
        $this->seed(DatabaseSeeder::class);

        $admin = User::where('email', 'admin@example.com')->firstOrFail();
        $hr = User::where('email', 'hr@example.com')->firstOrFail();

        $this->assertSame('admin', $admin->role);
        $this->assertSame('hr', $hr->role);
        $this->assertTrue(Hash::check('password', $admin->password));
        $this->assertTrue(Hash::check('password', $hr->password));
        $this->assertNotNull($admin->email_verified_at);
        $this->assertNotNull($hr->email_verified_at);
        $this->assertSame(4, Department::count());
        $this->assertSame(6, Position::count());
        $this->assertSame(6, Employee::count());
        $this->assertSame(
            'maya.chen@example.com',
            Employee::where('email', 'liam.patel@example.com')->firstOrFail()->manager->email,
        );
        $this->assertSame(1, Employee::where('employment_status', 'on_leave')->count());
        $this->assertSame(1, Employee::where('employment_status', 'terminated')->count());
    }
}
