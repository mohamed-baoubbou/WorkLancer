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
        Schema::create('deliveries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('contract_id')->constrained('contracts')->onDelete('cascade');
            $table->foreignId('project_id')->constrained('projects')->onDelete('cascade');
            $table->foreignId('freelancer_id')->constrained('users')->onDelete('cascade');
            $table->string('file_path'); // Path to the uploaded ZIP file
            $table->string('file_name'); // Original filename
            $table->string('live_url')->nullable(); // Optional live website URL
            $table->text('message')->nullable(); // Delivery message
            $table->string('status')->default('pending'); // pending, approved, revision_requested
            $table->text('revision_note')->nullable(); // Client's revision request
            $table->integer('version')->default(1); // Track delivery versions
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('deliveries');
    }
};
