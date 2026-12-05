<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
       Schema::create('notifications', function (Blueprint $table) {
            $table->id();

            // شكون غادي توصله notification
            $table->foreignId('user_id')->constrained()->onDelete('cascade');

            // شكون صيفطها (optional)
            $table->foreignId('sender_id')
                ->nullable()
                ->constrained('users')
                ->onDelete('cascade');

            // type ديال notification
            $table->string('type');

            // polymorphic relation
            $table->morphs('notifiable');

            // data إضافية
            $table->json('data')->nullable();

            $table->timestamp('read_at')->nullable();

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('notifications');
    }
};
