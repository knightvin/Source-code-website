<?php

namespace Database\Seeders;

use App\Models\CnsClassification;
use Illuminate\Database\Seeder;

class CnsClassificationSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        CnsClassification::factory()->count(50)->create();
    }
}
