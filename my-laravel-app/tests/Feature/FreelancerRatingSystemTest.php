<?php

namespace Tests\Feature;

use App\Models\Delivery;
use App\Models\Project;
use App\Models\ProjectWorking;
use App\Models\Rating;
use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Str;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class FreelancerRatingSystemTest extends TestCase
{
    use DatabaseTransactions;

    private function createUser(string $type): User
    {
        return User::create([
            'name' => ucfirst($type),
            'last_name' => 'User ' . Str::random(4),
            'name_user' => $type . '_' . Str::random(8),
            'email' => $type . '_' . Str::random(8) . '@example.com',
            'password' => bcrypt('password123'),
            'typeUser' => $type,
            'verified' => 'YES',
        ]);
    }

    private function createProjectWithFreelancer(User $client, User $freelancer, string $status = 'completed', bool $approvedDelivery = true): Project
    {
        $project = Project::create([
            'user_id' => $client->id,
            'title' => 'Project ' . Str::random(6),
            'slug' => 'proj-' . Str::random(10),
            'description' => 'Test project description',
            'status' => $status,
        ]);

        $project->applicants()->attach($freelancer->id, [
            'status' => 'accepted',
            'price_offer' => 250,
            'duration_days' => 5,
            'cover_letter' => 'Proposal',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        ProjectWorking::create([
            'project_id' => $project->id,
            'freelancer_id' => $freelancer->id,
            'client_id' => $client->id,
            'status' => $status === 'completed' ? 'completed' : 'in_progress',
        ]);

        if ($approvedDelivery) {
            Delivery::create([
                'project_id' => $project->id,
                'freelancer_id' => $freelancer->id,
                'file_path' => 'deliveries/test.zip',
                'file_name' => 'test.zip',
                'status' => 'approved',
                'version' => 1,
            ]);
        }

        return $project;
    }

    public function test_client_can_rate_freelancer_on_completed_project_and_cannot_rate_same_project_twice(): void
    {
        $client = $this->createUser('client');
        $freelancer = $this->createUser('freelancer');
        $project = $this->createProjectWithFreelancer($client, $freelancer, 'completed', true);

        Sanctum::actingAs($client);

        // Eligible ratable projects should include this project
        $ratableRes = $this->getJson("/api/freelancers/{$freelancer->id}/ratable-projects");
        $ratableRes->assertStatus(200);
        $this->assertCount(1, $ratableRes->json('ratable_projects'));
        $this->assertEquals($project->id, $ratableRes->json('ratable_projects.0.id'));

        // Submit 5-star rating with optional comment
        $rateRes = $this->postJson("/api/projects/{$project->id}/rate", [
            'ratee_id' => $freelancer->id,
            'rating' => 5,
            'review_text' => 'Excellent delivery and great communication!',
        ]);

        $rateRes->assertStatus(201)
            ->assertJson([
                'message' => 'Rating submitted successfully.',
                'average_rating' => 5,
                'total_ratings' => 1,
            ]);

        $this->assertDatabaseHas('ratings', [
            'project_id' => $project->id,
            'rater_id' => $client->id,
            'ratee_id' => $freelancer->id,
            'rating_type' => 'client_to_freelancer',
            'review_text' => 'Excellent delivery and great communication!',
        ]);

        // Duplicate rating for the same project must be rejected (409)
        $dupRes = $this->postJson("/api/projects/{$project->id}/rate", [
            'ratee_id' => $freelancer->id,
            'rating' => 4,
        ]);
        $dupRes->assertStatus(409);

        // Ratable projects list should now be empty
        $afterRatable = $this->getJson("/api/freelancers/{$freelancer->id}/ratable-projects");
        $afterRatable->assertStatus(200);
        $this->assertCount(0, $afterRatable->json('ratable_projects'));
        $this->assertEquals(1, $afterRatable->json('already_rated_count'));
    }

    public function test_client_can_rate_same_freelancer_again_after_completing_another_project(): void
    {
        $client = $this->createUser('client');
        $freelancer = $this->createUser('freelancer');

        $project1 = $this->createProjectWithFreelancer($client, $freelancer, 'completed', true);
        $project2 = $this->createProjectWithFreelancer($client, $freelancer, 'completed', true);

        Sanctum::actingAs($client);

        $this->postJson("/api/projects/{$project1->id}/rate", [
            'ratee_id' => $freelancer->id,
            'rating' => 5,
            'review_text' => 'First project great',
        ])->assertStatus(201);

        $secondRes = $this->postJson("/api/projects/{$project2->id}/rate", [
            'ratee_id' => $freelancer->id,
            'rating' => 3,
        ]);

        $secondRes->assertStatus(201)
            ->assertJson([
                'average_rating' => 4,
                'total_ratings' => 2,
            ]);

        // Profile endpoint returns updated average, count, and reviews
        $profileRes = $this->getJson("/api/users/profile/{$freelancer->name_user}");
        $profileRes->assertStatus(200);
        $this->assertEquals(4, (float) $profileRes->json('user.average_rating'));
        $this->assertEquals(2, $profileRes->json('user.received_ratings_count'));
        $this->assertEquals(2, $profileRes->json('user.completed_projects_count'));
        $this->assertCount(2, $profileRes->json('user.received_ratings'));
    }

    public function test_cannot_rate_in_progress_project_or_unhired_freelancer(): void
    {
        $client = $this->createUser('client');
        $hiredFreelancer = $this->createUser('freelancer');
        $strangerFreelancer = $this->createUser('freelancer');

        $inProgressProject = $this->createProjectWithFreelancer($client, $hiredFreelancer, 'in_progress', false);
        $completedProject = $this->createProjectWithFreelancer($client, $hiredFreelancer, 'completed', true);

        // Stranger merely applied and was rejected
        $completedProject->applicants()->attach($strangerFreelancer->id, [
            'status' => 'rejected',
            'price_offer' => 150,
            'duration_days' => 4,
            'cover_letter' => 'Rejected',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        Sanctum::actingAs($client);

        // Cannot rate in_progress project
        $this->postJson("/api/projects/{$inProgressProject->id}/rate", [
            'ratee_id' => $hiredFreelancer->id,
            'rating' => 5,
        ])->assertStatus(422);

        // Cannot rate freelancer who did not complete the project
        $this->postJson("/api/projects/{$completedProject->id}/rate", [
            'ratee_id' => $strangerFreelancer->id,
            'rating' => 5,
        ])->assertStatus(403);
    }

    public function test_six_criteria_ratings_save_and_calculate_overall_average_automatically(): void
    {
        $client = $this->createUser('client');
        $freelancer = $this->createUser('freelancer');
        $project = $this->createProjectWithFreelancer($client, $freelancer, 'completed', true);

        Sanctum::actingAs($client);

        // Missing one criterion must fail validation (422)
        $this->postJson("/api/projects/{$project->id}/rate", [
            'ratee_id' => $freelancer->id,
            'communication' => 5,
            'expertise' => 4,
            'deadline' => 5,
            'quality' => 4,
            'professionalism' => 5,
        ])->assertStatus(422);

        // Submitting all 6 criteria: (5 + 4 + 5 + 4 + 3 + 3) / 6 = 24 / 6 = 4.00
        $res = $this->postJson("/api/projects/{$project->id}/rate", [
            'ratee_id' => $freelancer->id,
            'communication' => 5,
            'expertise' => 4,
            'deadline' => 5,
            'quality' => 4,
            'professionalism' => 3,
            'repeat_hire' => 3,
            'review_text' => 'Detailed 6-criteria review',
        ]);

        $res->assertStatus(201)
            ->assertJson([
                'average_rating' => 4,
                'total_ratings' => 1,
            ]);

        $this->assertDatabaseHas('ratings', [
            'project_id' => $project->id,
            'rater_id' => $client->id,
            'ratee_id' => $freelancer->id,
            'communication' => 5,
            'expertise' => 4,
            'deadline' => 5,
            'quality' => 4,
            'professionalism' => 3,
            'repeat_hire' => 3,
            'overall_rating' => 4.00,
        ]);
    }
}
