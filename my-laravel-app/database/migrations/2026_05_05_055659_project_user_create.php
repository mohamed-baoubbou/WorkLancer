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
        Schema::create('project_user', function (Blueprint $table) {
            $table->id();

            // freelancer
            $table->foreignId('user_id')
                ->constrained()
                ->cascadeOnDelete();

            // project
            $table->foreignId('project_id')
                ->constrained()
                ->cascadeOnDelete();

            // offer status (only 4)
            $table->enum('status', [
                'applied',     // user applied
                'accepted',    // client accepted
                'rejected',    // client rejected
                'cancelled'    // cancelled by user or client
            ])->default('applied');

            // optional offer details
            $table->decimal('price_offer', 10, 2)->nullable();
            $table->integer('duration_days')->nullable();
            $table->text('cover_letter')->nullable();

            $table->timestamps();

            // prevent duplicate applications
            $table->unique(['user_id', 'project_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        //
    }
};
