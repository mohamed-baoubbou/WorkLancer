<?php

namespace Tests\Feature;

use Tests\TestCase;
use App\Models\User;
use App\Models\Project;
use App\Models\Contract;
use App\Models\project_user;
use App\Models\ProjectWorking;
use App\Services\ProjectApplicationService;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Str;
use Laravel\Sanctum\Sanctum;

class AutoRejectCompetingApplicationsTest extends TestCase
{
    use DatabaseTransactions;
    private function createTestUser(string $type = 'freelancer'): User
    {
        return User::create([
            'name' => 'Test',
            'last_name' => 'User ' . Str::random(5),
            'name_user' => 'user_' . Str::random(8),
            'email' => 'user_' . Str::random(8) . '@example.com',
            'password' => bcrypt('password123'),
            'typeUser' => $type,
            'verified' => 'YES',
        ]);
    }

    private function createTestProject(User $client, string $status = 'open'): Project
    {
        return Project::create([
            'user_id' => $client->id,
            'title' => 'Project ' . Str::random(6),
            'slug' => 'project-' . Str::random(10),
            'description' => 'Test project description',
            'status' => $status,
            'budget_min' => 100,
            'budget_max' => 500,
            'duration_days' => 14,
        ]);
    }

    public function test_competing_applications_are_automatically_rejected_when_contract_is_accepted(): void
    {
        $client = $this->createTestUser('client');
        $freelancerA = $this->createTestUser('freelancer');
        $freelancerB = $this->createTestUser('freelancer');

        $project = $this->createTestProject($client, 'open');

        // Both freelancers apply to the project
        $project->applicants()->attach($freelancerA->id, [
            'status' => 'applied',
            'price_offer' => 200,
            'duration_days' => 5,
            'cover_letter' => 'Proposal from Freelancer A',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $project->applicants()->attach($freelancerB->id, [
            'status' => 'applied',
            'price_offer' => 250,
            'duration_days' => 7,
            'cover_letter' => 'Proposal from Freelancer B',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // Client creates contract with Freelancer A
        $contract = Contract::create([
            'project_id' => $project->id,
            'client_id' => $client->id,
            'freelancer_id' => $freelancerA->id,
            'agreed_price' => 200,
            'status' => 'pending',
        ]);

        // Freelancer A accepts contract
        Sanctum::actingAs($freelancerA);
        $response = $this->postJson("/api/contracts/{$contract->id}/accept");
        $response->assertStatus(200);

        // Project must now be in_progress
        $project->refresh();
        $this->assertEquals('in_progress', $project->status);

        // Freelancer A's application must be accepted
        $appA = project_user::where('project_id', $project->id)->where('user_id', $freelancerA->id)->first();
        $this->assertEquals('accepted', $appA->status);

        // Freelancer B's application must be automatically rejected
        $appB = project_user::where('project_id', $project->id)->where('user_id', $freelancerB->id)->first();
        $this->assertEquals('rejected', $appB->status);

        // Freelancer B checks dashboard stats - must immediately reflect rejected status
        Sanctum::actingAs($freelancerB);
        $dashboardResponse = $this->getJson('/api/dashboard/stats');
        $dashboardResponse->assertStatus(200);
        $stats = $dashboardResponse->json('stats');
        $this->assertGreaterThanOrEqual(1, $stats['rejected']);

        // Freelancer B checks my-offers - must immediately reflect status 'rejected'
        $offersResponse = $this->getJson('/api/my-offers');
        $offersResponse->assertStatus(200);
        $offers = collect($offersResponse->json('offers'));
        $myOfferOnProject = $offers->firstWhere('id', $project->id);
        $this->assertNotNull($myOfferOnProject);
        $this->assertEquals('rejected', $myOfferOnProject['status']);
    }

    public function test_project_observer_auto_rejects_competing_proposals_when_project_status_changes_to_in_progress(): void
    {
        $client = $this->createTestUser('client');
        $freelancer1 = $this->createTestUser('freelancer');
        $freelancer2 = $this->createTestUser('freelancer');

        $project = $this->createTestProject($client, 'open');

        $project->applicants()->attach($freelancer1->id, [
            'status' => 'accepted',
            'price_offer' => 300,
            'duration_days' => 10,
            'cover_letter' => 'Accepted freelancer',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $project->applicants()->attach($freelancer2->id, [
            'status' => 'applied',
            'price_offer' => 350,
            'duration_days' => 12,
            'cover_letter' => 'Competing proposal',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // When project status updates to in_progress
        $project->update(['status' => 'in_progress']);

        $app2 = project_user::where('project_id', $project->id)->where('user_id', $freelancer2->id)->first();
        $this->assertEquals('rejected', $app2->status);
    }

    public function test_dashboard_syncs_and_reflects_rejected_status_dynamically(): void
    {
        $client = $this->createTestUser('client');
        $freelancer1 = $this->createTestUser('freelancer');
        $freelancer2 = $this->createTestUser('freelancer');

        $project = $this->createTestProject($client, 'in_progress');

        // Create ProjectWorking record for freelancer1
        ProjectWorking::create([
            'project_id' => $project->id,
            'freelancer_id' => $freelancer1->id,
            'client_id' => $client->id,
            'status' => 'in_progress',
        ]);

        // Freelancer 2 previously applied
        $project->applicants()->attach($freelancer2->id, [
            'status' => 'applied',
            'price_offer' => 150,
            'duration_days' => 4,
            'cover_letter' => 'Previous application',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // Freelancer 2 visits dashboard without any manual action
        Sanctum::actingAs($freelancer2);
        $response = $this->getJson('/api/dashboard/stats');
        $response->assertStatus(200);

        // Database status must now be updated to rejected automatically
        $app2 = project_user::where('project_id', $project->id)->where('user_id', $freelancer2->id)->first();
        $this->assertEquals('rejected', $app2->status);

        // Dashboard stats must count it as rejected
        $stats = $response->json('stats');
        $this->assertGreaterThanOrEqual(1, $stats['rejected']);
    }

    public function test_artisan_command_rejects_competing_proposals(): void
    {
        $client = $this->createTestUser('client');
        $freelancer1 = $this->createTestUser('freelancer');
        $freelancer2 = $this->createTestUser('freelancer');

        $project = $this->createTestProject($client, 'in_progress');

        ProjectWorking::create([
            'project_id' => $project->id,
            'freelancer_id' => $freelancer1->id,
            'client_id' => $client->id,
            'status' => 'in_progress',
        ]);

        $project->applicants()->attach($freelancer2->id, [
            'status' => 'applied',
            'price_offer' => 180,
            'duration_days' => 3,
            'cover_letter' => 'Pending applicant',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $this->artisan('app:reject-competing-proposals')
            ->expectsOutputToContain('Successfully rejected')
            ->assertSuccessful();

        $app2 = project_user::where('project_id', $project->id)->where('user_id', $freelancer2->id)->first();
        $this->assertEquals('rejected', $app2->status);
    }
}
