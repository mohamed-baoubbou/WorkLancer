<?php

namespace Tests\Feature;

use Tests\TestCase;
use App\Models\User;
use App\Models\Notification;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Str;
use Laravel\Sanctum\Sanctum;

class NotificationDropdownApiTest extends TestCase
{
    use DatabaseTransactions;

    private function createTestUser(string $type = 'freelancer'): User
    {
        return User::create([
            'name' => 'Sender',
            'last_name' => 'Test ' . Str::random(4),
            'name_user' => 'usr_' . Str::random(8),
            'email' => 'usr_' . Str::random(8) . '@example.com',
            'password' => bcrypt('password123'),
            'typeUser' => $type,
            'verified' => 'YES',
            'profile' => 'http://127.0.0.1:8000/storage/profiles/avatar.jpg',
        ]);
    }

    public function test_notifications_endpoint_returns_sender_details_and_pagination(): void
    {
        $receiver = $this->createTestUser('freelancer');
        $sender = $this->createTestUser('client');

        for ($i = 1; $i <= 20; $i++) {
            Notification::create([
                'user_id' => $receiver->id,
                'sender_id' => $sender->id,
                'type' => 'new_application',
                'notifiable_type' => User::class,
                'notifiable_id' => $sender->id,
                'data' => [
                    'message' => "Notification #{$i}",
                    'project_id' => 1,
                    'offer_amount' => 100 + $i,
                ],
                'read_at' => $i <= 5 ? now() : null,
            ]);
        }

        Sanctum::actingAs($receiver);

        $response = $this->getJson('/api/notifications?per_page=15&page=1');
        $response->assertStatus(200)
            ->assertJsonStructure([
                'notifications' => [
                    '*' => [
                        'id',
                        'user_id',
                        'sender_id',
                        'type',
                        'data',
                        'read_at',
                        'created_at',
                        'sender' => ['id', 'name', 'last_name', 'name_user', 'profile'],
                    ],
                ],
                'unread_count',
                'pagination' => ['current_page', 'last_page', 'per_page', 'total', 'has_more'],
            ]);

        $this->assertCount(15, $response->json('notifications'));
        $this->assertTrue($response->json('pagination.has_more'));
        $this->assertEquals(20, $response->json('pagination.total'));
        $this->assertEquals(15, $response->json('unread_count'));
        $this->assertEquals($sender->name, $response->json('notifications.0.sender.name'));
        $this->assertEquals($sender->last_name, $response->json('notifications.0.sender.last_name'));
        $this->assertEquals($sender->profile, $response->json('notifications.0.sender.profile'));

        // Page 2 returns remaining 5
        $page2 = $this->getJson('/api/notifications?per_page=15&page=2');
        $page2->assertStatus(200);
        $this->assertCount(5, $page2->json('notifications'));
        $this->assertFalse($page2->json('pagination.has_more'));

        // Filter unread
        $unread = $this->getJson('/api/notifications?per_page=20&filter=unread');
        $unread->assertStatus(200);
        $this->assertCount(15, $unread->json('notifications'));
    }

    public function test_me_endpoint_includes_sender_in_notifications_and_mark_as_read_works(): void
    {
        $receiver = $this->createTestUser('freelancer');
        $sender = $this->createTestUser('client');

        $notif = Notification::create([
            'user_id' => $receiver->id,
            'sender_id' => $sender->id,
            'type' => 'contract_accepted',
            'notifiable_type' => User::class,
            'notifiable_id' => $sender->id,
            'data' => [
                'message' => 'Contract accepted!',
                'project_id' => 1,
            ],
        ]);

        Sanctum::actingAs($receiver);

        $meResponse = $this->getJson('/api/me');
        $meResponse->assertStatus(200);
        $sysNotifs = $meResponse->json('user.system_notifications');
        $this->assertNotEmpty($sysNotifs);
        $this->assertEquals($sender->name, $sysNotifs[0]['sender']['name']);
        $this->assertEquals($sender->profile, $sysNotifs[0]['sender']['profile']);

        $readResponse = $this->postJson("/api/notifications/{$notif->id}/read");
        $readResponse->assertStatus(200);
        $this->assertNotNull($notif->fresh()->read_at);
    }
}
