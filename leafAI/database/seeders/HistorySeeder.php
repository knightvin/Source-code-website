<?php

namespace Database\Seeders;

use App\Models\History;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class HistorySeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $testUser = User::where('email', 'test@example.com')->first();

        if ($testUser) {
            // Seed history specifically associated with our test user
            History::factory()->count(20)->create([
                'user_id' => $testUser->id,
            ]);
        }

        // Seed some history associated with random users
        History::factory()->count(15)->create();

        // Seed some guest/anonymous scans (null user_id)
        History::factory()->count(10)->create([
            'user_id' => null,
        ]);
    }
}
