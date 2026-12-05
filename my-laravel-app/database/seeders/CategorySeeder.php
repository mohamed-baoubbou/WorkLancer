<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Category;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            'Web Development',
            'UI / UX Design',
            'Mobile Development',
            'Database & Backend',
            'DevOps & Hosting',
            'Software Development',
            'Digital Marketing',
            'Content & Writing',
            'Multimedia & Design',
            'Cybersecurity'
        ];

        foreach ($categories as $cat) {
            Category::create([
                'name' => $cat
            ]);
        }
    }
}