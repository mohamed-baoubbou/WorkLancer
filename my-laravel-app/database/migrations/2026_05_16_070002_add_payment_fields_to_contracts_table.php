<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('contracts', function (Blueprint $table) {
            $table->string('payment_status')->default('unpaid')->after('status');
            $table->string('stripe_checkout_session_id')->nullable()->after('payment_status');
        });

        // Update the status enum to include new states: funded, submitted
        DB::statement("ALTER TABLE contracts MODIFY COLUMN status ENUM('pending', 'active', 'funded', 'submitted', 'completed', 'cancelled') DEFAULT 'pending'");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::statement("ALTER TABLE contracts MODIFY COLUMN status ENUM('pending', 'active', 'completed', 'cancelled') DEFAULT 'pending'");

        Schema::table('contracts', function (Blueprint $table) {
            $table->dropColumn(['payment_status', 'stripe_checkout_session_id']);
        });
    }
};
