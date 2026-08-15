<?php

namespace Database\Factories;

use App\Models\CnsClassification;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<CnsClassification>
 */
class CnsClassificationFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'filename' => 'cns_'.fake()->unique()->bothify('??_###').'.jpg',
            'prediction' => fake()->randomElement(['Glioma', 'Meningioma', 'Pituitary Tumor', 'Normal']),
            'confidence' => fake()->randomFloat(2, 55.0, 99.9),
            'created_at' => fake()->dateTimeBetween('-30 days', 'now'),
        ];
    }
}
