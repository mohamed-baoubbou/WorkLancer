<?php

namespace Tests\Feature;

use Tests\TestCase;
use App\Models\User;
use App\Models\Project;
use App\Models\Delivery;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Laravel\Sanctum\Sanctum;

class DeliveryUploadTest extends TestCase
{
    use DatabaseTransactions;

    public function test_freelancer_can_submit_zip_delivery(): void
    {
        Storage::fake('private');

        $client = User::create([
            'name' => 'Client',
            'last_name' => 'Test',
            'name_user' => 'client_' . Str::random(8),
            'email' => 'client_' . Str::random(8) . '@example.com',
            'password' => bcrypt('password123'),
            'typeUser' => 'client',
            'verified' => 'YES',
        ]);

        $freelancer = User::create([
            'name' => 'Freelancer',
            'last_name' => 'Test',
            'name_user' => 'free_' . Str::random(8),
            'email' => 'free_' . Str::random(8) . '@example.com',
            'password' => bcrypt('password123'),
            'typeUser' => 'freelancer',
            'verified' => 'YES',
        ]);

        $project = Project::create([
            'user_id' => $client->id,
            'title' => 'Delivery Project ' . Str::random(5),
            'slug' => 'delivery-proj-' . Str::random(8),
            'description' => 'Test delivery',
            'status' => 'in_progress',
        ]);

        $project->applicants()->attach($freelancer->id, [
            'status' => 'accepted',
            'price_offer' => 200,
            'duration_days' => 5,
            'cover_letter' => 'Accepted',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // Create a real temporary ZIP file (~7.5 MB)
        $tmpZip = tempnam(sys_get_temp_dir(), 'test_delivery_') . '.zip';
        $zip = new \ZipArchive();
        $zip->open($tmpZip, \ZipArchive::CREATE);
        $zip->addFromString('project/readme.txt', str_repeat('WorkLancer test payload ', 300000));
        $zip->close();

        $uploadedFile = new UploadedFile(
            $tmpZip,
            'delivery.zip',
            'application/zip',
            null,
            true
        );

        Sanctum::actingAs($freelancer);

        $response = $this->postJson("/api/projects/{$project->id}/deliveries", [
            'file' => $uploadedFile,
            'message' => 'Here is the completed project ZIP.',
        ]);

        @unlink($tmpZip);

        $response->assertStatus(201)
            ->assertJson([
                'success' => true,
                'message' => 'Delivery submitted successfully',
            ]);

        $delivery = Delivery::where('project_id', $project->id)->first();
        $this->assertNotNull($delivery);
        Storage::disk('private')->assertExists($delivery->file_path);
    }

    public function test_accept_delivery_updates_project_to_completed_and_reflects_in_both_dashboards(): void
    {
        Storage::fake('private');

        $client = User::create([
            'name' => 'Client',
            'last_name' => 'Dash',
            'name_user' => 'client_d_' . Str::random(8),
            'email' => 'client_d_' . Str::random(8) . '@example.com',
            'password' => bcrypt('password123'),
            'typeUser' => 'client',
            'verified' => 'YES',
        ]);

        $freelancer = User::create([
            'name' => 'Freelancer',
            'last_name' => 'Dash',
            'name_user' => 'free_d_' . Str::random(8),
            'email' => 'free_d_' . Str::random(8) . '@example.com',
            'password' => bcrypt('password123'),
            'typeUser' => 'freelancer',
            'verified' => 'YES',
        ]);

        $project = Project::create([
            'user_id' => $client->id,
            'title' => 'Completed Flow ' . Str::random(5),
            'slug' => 'completed-flow-' . Str::random(8),
            'description' => 'Test completion sync',
            'status' => 'in_progress',
        ]);

        $project->applicants()->attach($freelancer->id, [
            'status' => 'accepted',
            'price_offer' => 250,
            'duration_days' => 5,
            'cover_letter' => 'Accepted',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        \App\Models\ProjectWorking::create([
            'project_id' => $project->id,
            'freelancer_id' => $freelancer->id,
            'client_id' => $client->id,
            'status' => 'in_progress',
        ]);

        $tmpZip = tempnam(sys_get_temp_dir(), 'test_accept_') . '.zip';
        $zip = new \ZipArchive();
        $zip->open($tmpZip, \ZipArchive::CREATE);
        $zip->addFromString('index.html', '<h1>Done</h1>');
        $zip->close();

        $uploadedFile = new UploadedFile($tmpZip, 'final.zip', 'application/zip', null, true);

        Sanctum::actingAs($freelancer);
        $submitRes = $this->postJson("/api/projects/{$project->id}/deliveries", [
            'file' => $uploadedFile,
            'message' => 'Final delivery',
        ]);
        @unlink($tmpZip);
        $submitRes->assertStatus(201);

        $deliveryId = $submitRes->json('delivery.id');

        // Client accepts delivery
        Sanctum::actingAs($client);
        $acceptRes = $this->postJson("/api/deliveries/{$deliveryId}/accept");
        $acceptRes->assertStatus(200)
            ->assertJson(['project_status' => 'completed']);

        // Verify DB states
        $this->assertEquals('completed', $project->fresh()->status);
        $this->assertEquals('approved', Delivery::find($deliveryId)->status);
        $this->assertEquals('completed', \App\Models\ProjectWorking::where('project_id', $project->id)->value('status'));

        // Verify Client Dashboard stats
        Sanctum::actingAs($client);
        $clientDash = $this->getJson('/api/dashboard/stats');
        $clientDash->assertStatus(200);
        $this->assertEquals(1, $clientDash->json('stats.completed'));

        // Verify Freelancer Dashboard stats
        Sanctum::actingAs($freelancer);
        $freelancerDash = $this->getJson('/api/dashboard/stats');
        $freelancerDash->assertStatus(200);
        $this->assertEquals(1, $freelancerDash->json('stats.completed'));
        $this->assertEquals(0, $freelancerDash->json('stats.in_progress'));

        // Verify Freelancer MyOffers reflects completed
        $offersRes = $this->getJson('/api/my-offers');
        $offersRes->assertStatus(200);
        $offer = collect($offersRes->json('offers'))->firstWhere('id', $project->id);
        $this->assertNotNull($offer);
        $this->assertEquals('completed', $offer['status']);
    }

    public function test_my_offers_displays_completed_for_already_completed_project_even_if_project_working_was_in_progress(): void
    {
        $client = User::create([
            'name' => 'Client',
            'last_name' => 'Old',
            'name_user' => 'client_o_' . Str::random(8),
            'email' => 'client_o_' . Str::random(8) . '@example.com',
            'password' => bcrypt('password123'),
            'typeUser' => 'client',
            'verified' => 'YES',
        ]);

        $freelancer = User::create([
            'name' => 'Freelancer',
            'last_name' => 'Old',
            'name_user' => 'free_o_' . Str::random(8),
            'email' => 'free_o_' . Str::random(8) . '@example.com',
            'password' => bcrypt('password123'),
            'typeUser' => 'freelancer',
            'verified' => 'YES',
        ]);

        // Project is already completed in DB, while project_workings still says in_progress
        $project = Project::create([
            'user_id' => $client->id,
            'title' => 'Already Completed ' . Str::random(5),
            'slug' => 'already-completed-' . Str::random(8),
            'description' => 'Test legacy completed project',
            'status' => 'completed',
        ]);

        $project->applicants()->attach($freelancer->id, [
            'status' => 'accepted',
            'price_offer' => 300,
            'duration_days' => 7,
            'cover_letter' => 'Accepted',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        \App\Models\ProjectWorking::create([
            'project_id' => $project->id,
            'freelancer_id' => $freelancer->id,
            'client_id' => $client->id,
            'status' => 'in_progress',
        ]);

        Sanctum::actingAs($freelancer);
        $offersRes = $this->getJson('/api/my-offers');
        $offersRes->assertStatus(200);

        $offer = collect($offersRes->json('offers'))->firstWhere('id', $project->id);
        $this->assertNotNull($offer);
        $this->assertEquals('completed', $offer['status']);
    }
}
