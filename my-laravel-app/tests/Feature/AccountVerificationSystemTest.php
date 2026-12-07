<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Str;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AccountVerificationSystemTest extends TestCase
{
    use DatabaseTransactions;

    public function test_newly_registered_user_is_pending_cannot_login_and_cannot_access_protected_routes(): void
    {
        $email = 'newuser_' . Str::random(8) . '@example.com';

        $regRes = $this->postJson('/api/register', [
            'name' => 'Jane',
            'lastname' => 'Doe',
            'email' => $email,
            'password' => 'password123',
            'verified' => 'YES', // Attempt to bypass must be ignored
        ]);

        $regRes->assertStatus(201)
            ->assertJson([
                'pending_verification' => true,
            ])
            ->assertJsonMissingPath('token');

        $user = User::where('email', $email)->firstOrFail();
        $this->assertEquals('PENDING', $user->verified);

        // Attempting to log in while pending must fail with 403
        $loginRes = $this->postJson('/api/login', [
            'email' => $email,
            'password' => 'password123',
        ]);

        $loginRes->assertStatus(403)
            ->assertJson([
                'pending_verification' => true,
                'verified_status' => 'PENDING',
            ])
            ->assertJsonMissingPath('token');

        // Even if acting as this user, protected endpoints must reject unverified accounts
        Sanctum::actingAs($user);
        $this->getJson('/api/me')->assertStatus(403);
        $this->getJson('/api/dashboard/stats')->assertStatus(403);
    }

    public function test_admin_can_approve_user_and_then_user_can_login_and_access_protected_routes(): void
    {
        $admin = User::create([
            'name' => 'Admin',
            'last_name' => 'Boss',
            'name_user' => 'admin_' . Str::random(6),
            'email' => 'admin_' . Str::random(6) . '@example.com',
            'password' => bcrypt('password123'),
            'typeUser' => 'admin',
            'verified' => 'YES',
        ]);

        $pendingUser = User::create([
            'name' => 'Pending',
            'last_name' => 'User',
            'name_user' => 'pend_' . Str::random(6),
            'email' => 'pend_' . Str::random(6) . '@example.com',
            'password' => bcrypt('password123'),
            'typeUser' => 'freelancer',
            'verified' => 'PENDING',
        ]);

        // Non-admin cannot access admin verification endpoints
        Sanctum::actingAs($pendingUser);
        $this->getJson('/api/admin/users')->assertStatus(403);

        // Admin lists pending users
        Sanctum::actingAs($admin);
        $listRes = $this->getJson('/api/admin/users?status=pending');
        $listRes->assertStatus(200);
        $this->assertNotNull(collect($listRes->json('users'))->firstWhere('id', $pendingUser->id));

        // Admin approves user
        $approveRes = $this->postJson("/api/admin/users/{$pendingUser->id}/approve");
        $approveRes->assertStatus(200);
        $this->assertEquals('YES', $pendingUser->fresh()->verified);

        // Now user can log in and receive token
        $loginRes = $this->postJson('/api/login', [
            'email' => $pendingUser->email,
            'password' => 'password123',
        ]);
        $loginRes->assertStatus(200)
            ->assertJsonStructure(['token', 'user']);

        // And can access protected routes
        $token = $loginRes->json('token');
        $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/me')
            ->assertStatus(200);
    }

    public function test_admin_can_reject_user_and_rejected_user_cannot_login(): void
    {
        $admin = User::create([
            'name' => 'Admin',
            'last_name' => 'Reviewer',
            'name_user' => 'adminr_' . Str::random(6),
            'email' => 'adminr_' . Str::random(6) . '@example.com',
            'password' => bcrypt('password123'),
            'typeUser' => 'admin',
            'verified' => 'YES',
        ]);

        $user = User::create([
            'name' => 'Rejected',
            'last_name' => 'Applicant',
            'name_user' => 'rej_' . Str::random(6),
            'email' => 'rej_' . Str::random(6) . '@example.com',
            'password' => bcrypt('password123'),
            'typeUser' => 'client',
            'verified' => 'PENDING',
        ]);

        Sanctum::actingAs($admin);
        $this->postJson("/api/admin/users/{$user->id}/reject")
            ->assertStatus(200);

        $this->assertEquals('NO', $user->fresh()->verified);

        $loginRes = $this->postJson('/api/login', [
            'email' => $user->email,
            'password' => 'password123',
        ]);

        $loginRes->assertStatus(403)
            ->assertJson([
                'verified_status' => 'NO',
                'pending_verification' => false,
            ])
            ->assertJsonMissingPath('token');
    }
}
