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
        Schema::create('payment_transactions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->foreignId('contract_id')->nullable()->constrained()->onDelete('set null');
            $table->foreignId('escrow_payment_id')->nullable()->constrained()->onDelete('set null');
            $table->enum('type', ['escrow_deposit', 'escrow_release', 'refund', 'withdrawal', 'platform_fee']);
            $table->decimal('amount', 15, 2);
            $table->enum('direction', ['credit', 'debit']);
            $table->decimal('balance_after', 15, 2)->nullable();
            $table->string('stripe_transaction_id')->nullable();
            $table->text('description')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'type']);
            $table->index('contract_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('payment_transactions');
    }
};
