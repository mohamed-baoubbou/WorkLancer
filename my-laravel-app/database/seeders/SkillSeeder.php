<?php

namespace Database\Seeders;
use Illuminate\Database\Seeder;
use App\Models\Skill;
use App\Models\Category;

class SkillSeeder extends Seeder
{
    public function run(): void
    {
        // Web Development
        $web = Category::where('name', 'Web Development')->first();

        $webSkills = [
            'HTML', 'CSS', 'JavaScript', 'React.js', 'Vue.js',
            'Angular', 'Node.js', 'PHP', 'Laravel', 'Symfony',
            'WordPress', 'API Development', 'RESTful APIs',
            'GraphQL', 'Full Stack Development'
        ];

        foreach ($webSkills as $skill) {
            Skill::create([
                'name' => $skill,
                'category_id' => $web->id
            ]);
        }

        // UI/UX Design
        $design = Category::where('name', 'UI / UX Design')->first();

        $designSkills = [
            'UI Design', 'UX Research', 'Wireframing', 'Prototyping',
            'Figma', 'Adobe XD', 'Photoshop', 'Illustrator',
            'Design Systems', 'User Flow Design'
        ];

        foreach ($designSkills as $skill) {
            Skill::create([
                'name' => $skill,
                'category_id' => $design->id
            ]);
        }

        // Mobile Development
        $mobile = Category::where('name', 'Mobile Development')->first();

        $mobileSkills = [
            'Flutter', 'React Native', 'Android (Java/Kotlin)',
            'iOS (Swift)', 'Mobile UI Design'
        ];

        foreach ($mobileSkills as $skill) {
            Skill::create([
                'name' => $skill,
                'category_id' => $mobile->id
            ]);
        }

        // Database & Backend
        $db = Category::where('name', 'Database & Backend')->first();

        $dbSkills = [
            'MySQL', 'PostgreSQL', 'MongoDB', 'Firebase',
            'Database Design', 'SQL Queries',
            'Authentication Systems', 'CRUD Operations'
        ];

        foreach ($dbSkills as $skill) {
            Skill::create([
                'name' => $skill,
                'category_id' => $db->id
            ]);
        }
    }
}