<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            if (!Schema::hasColumn('users', 'tell_us_about')) {
                $table->string('tell_us_about')->nullable()->after('skills');
            }
            if (!Schema::hasColumn('users', 'admission_score')) {
                $table->unsignedTinyInteger('admission_score')->nullable()->after('tell_us_about');
            }
            if (!Schema::hasColumn('users', 'admission_total')) {
                $table->unsignedTinyInteger('admission_total')->nullable()->after('admission_score');
            }
            if (!Schema::hasColumn('users', 'admission_passed')) {
                $table->boolean('admission_passed')->nullable()->after('admission_total');
            }
            if (!Schema::hasColumn('users', 'registration_completed_at')) {
                $table->timestamp('registration_completed_at')->nullable()->after('admission_passed');
            }
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $cols = ['tell_us_about', 'admission_score', 'admission_total', 'admission_passed', 'registration_completed_at'];
            foreach ($cols as $col) {
                if (Schema::hasColumn('users', $col)) {
                    $table->dropColumn($col);
                }
            }
        });
    }
};
