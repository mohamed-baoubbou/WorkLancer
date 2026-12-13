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

    public function test_freelancer_is_saved_only_after_completing_all_steps_including_portfolio_and_admission_test(): void
    {
        \Illuminate\Support\Facades\Storage::fake('public');

        $email = 'free_full_' . Str::random(8) . '@example.com';
        $username = 'free_full_' . Str::random(6);

        // Step 1 validation must NOT create a user in DB
        $this->postJson('/api/register/validate-step1', [
            'name' => 'Ali',
            'lastname' => 'Mansour',
            'email' => $email,
            'password' => 'password123',
        ])->assertStatus(200);

        $this->assertDatabaseMissing('users', ['email' => $email]);

        // Username check must NOT create a user in DB
        $this->postJson('/api/register/check-username', [
            'name_user' => $username,
        ])->assertStatus(200);

        $this->assertDatabaseMissing('users', ['email' => $email]);

        // Incomplete freelancer submission (missing portfolio / failing admission) must fail 422
        $tinyPng = 'data:image/png;base64,' . base64_encode(
            hex2bin('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082')
        );

        $this->postJson('/api/register/complete', [
            'name' => 'Ali',
            'lastname' => 'Mansour',
            'email' => $email,
            'password' => 'password123',
            'name_user' => $username,
            'typeUser' => 'freelancer',
            'jobTitle' => 'Full Stack Developer',
            'specialization' => 'Web Development',
            'bio' => 'Experienced Laravel and React developer.',
            'skills' => ['Laravel', 'React'],
            'portfolios' => [[
                'title' => 'SaaS Platform',
                'description' => 'Built a multi-tenant app',
                'image_data' => $tinyPng,
            ]],
            'admission_answers' => [1 => 1, 2 => 0, 3 => 0, 4 => 0, 5 => 0], // Failed Q1
        ])->assertStatus(422);

        $this->assertDatabaseMissing('users', ['email' => $email]);

        // Complete freelancer submission with passing admission test (5/5)
        $completeRes = $this->postJson('/api/register/complete', [
            'name' => 'Ali',
            'lastname' => 'Mansour',
            'email' => $email,
            'password' => 'password123',
            'name_user' => $username,
            'typeUser' => 'freelancer',
            'jobTitle' => 'Full Stack Developer',
            'specialization' => 'Web Development',
            'bio' => 'Experienced Laravel and React developer.',
            'skills' => ['Laravel', 'React'],
            'portfolios' => [[
                'title' => 'SaaS Platform',
                'description' => 'Built a multi-tenant app',
                'image_data' => $tinyPng,
            ]],
            'admission_answers' => [1 => 0, 2 => 0, 3 => 0, 4 => 0, 5 => 0],
        ]);

        $completeRes->assertStatus(201)
            ->assertJson(['pending_verification' => true])
            ->assertJsonMissingPath('token');

        $user = User::where('email', $email)->firstOrFail();
        $this->assertEquals('PENDING', $user->verified);
        $this->assertEquals(5, $user->admission_score);
        $this->assertEquals(1, $user->admission_passed);
        $this->assertCount(1, $user->portfolios);

        // Cannot log in until admin approves
        $this->postJson('/api/login', ['email' => $email, 'password' => 'password123'])->assertStatus(403);
    }

    public function test_client_is_saved_only_after_completing_tell_us_about_step(): void
    {
        $email = 'client_full_' . Str::random(8) . '@example.com';
        $username = 'client_full_' . Str::random(6);

        // Missing tell_us_about must fail 422 and NOT create user
        $this->postJson('/api/register/complete', [
            'name' => 'Sara',
            'lastname' => 'Karim',
            'email' => $email,
            'password' => 'password123',
            'name_user' => $username,
            'typeUser' => 'client',
            'jobTitle' => 'Product Manager',
            'specialization' => 'E-Commerce',
            'bio' => 'Hiring top freelancers.',
            'skills' => ['Product Management'],
        ])->assertStatus(422);

        $this->assertDatabaseMissing('users', ['email' => $email]);

        // Complete client submission
        $res = $this->postJson('/api/register/complete', [
            'name' => 'Sara',
            'lastname' => 'Karim',
            'email' => $email,
            'password' => 'password123',
            'name_user' => $username,
            'typeUser' => 'client',
            'jobTitle' => 'Product Manager',
            'specialization' => 'E-Commerce',
            'bio' => 'Hiring top freelancers.',
            'skills' => ['Product Management'],
            'tell_us_about' => 'social',
        ]);

        $res->assertStatus(201)
            ->assertJson(['pending_verification' => true])
            ->assertJsonMissingPath('token');

        $user = User::where('email', $email)->firstOrFail();
        $this->assertEquals('PENDING', $user->verified);
        $this->assertEquals('social', $user->tell_us_about);
    }
}
