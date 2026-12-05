<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\User; // ✅ هذا هو السطر اللي ناقصك

class UserSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            [
                'email' => 'mohamedbaoubbou@gmail.com',
            ],
            [
                'name_user' => 'simo_',
                'name'      => 'mohamed',
                'last_name' => 'baoubbou',
                'password'  => Hash::make('dior'),
                'typeUser'  => 'admin',
                'verified'  => true,
            ]
        );
    }
}