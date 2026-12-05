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
        Schema::create('projects', function (Blueprint $table) {
            $table->id();

            // صاحب المشروع
            $table->foreignId('user_id')->constrained()->onDelete('cascade');

            // معلومات أساسية
            $table->string('title');
            $table->string('slug')->unique();
            $table->text('description');

            // الحالة ديال المشروع (مفتوح / مغلق / قيد التنفيذ)
            $table->enum('status', ['open', 'closed', 'in_progress','draft',"submitted","under_review",'completed','cancelled','rejected'])->default('submitted');

            // الميزانية (من - إلى)
            $table->decimal('budget_min', 10, 2)->nullable();
            $table->decimal('budget_max', 10, 2)->nullable();

            // مدة المشروع (بالأيام)
            $table->integer('duration_days')->nullable();

            // تواريخ مهمة
            $table->date('deadline')->nullable();

            $table->timestamps();
        });

        Schema::create('project_skill', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained('projects')->onDelete('cascade');
            $table->foreignId('skill_id')->constrained()->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('project_skill');
        Schema::dropIfExists('projects');
    }
};
