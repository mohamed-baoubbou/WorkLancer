<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ratings', function (Blueprint $table) {
            $table->id();

            $table->foreignId('project_id')->constrained()->onDelete('cascade');

            $table->foreignId('rater_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('ratee_id')->constrained('users')->onDelete('cascade');
            
            $table->enum('rating_type', ['client_to_freelancer', 'freelancer_to_client']);

            $table->decimal('overall_rating', 3, 2)->default(0);
            $table->decimal('professionalism', 3, 2)->default(0);
            $table->decimal('communication', 3, 2)->default(0);
            $table->decimal('quality', 3, 2)->default(0);
            $table->decimal('expertise', 3, 2)->default(0);
            $table->decimal('deadline', 3, 2)->default(0);
            $table->decimal('repeat_hire', 3, 2)->default(0);

            $table->text('review_text')->nullable();

            $table->timestamps();

            $table->unique(['project_id', 'rater_id', 'ratee_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ratings');
    }
};