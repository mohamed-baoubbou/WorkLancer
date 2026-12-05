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
        Schema::table('conversations', function (Blueprint $table) {
            // Add unique constraint to ensure one conversation per client-freelancer pair
            $table->unique(['client_id', 'freelancer_id'], 'unique_client_freelancer');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('conversations', function (Blueprint $table) {
            // Drop the unique constraint
            $table->dropUnique('unique_client_freelancer');
        });
    }
};
