<?php

namespace Database\Factories;

use App\Models\History;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<History>
 */
class HistoryFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $diseases = [
            'Apple Scab',
            'Apple Black Rot',
            'Cedar Apple Rust',
            'Apple Healthy',
            'Corn Common Rust',
            'Corn Gray Leaf Spot',
            'Corn Healthy',
            'Tomato Early Blight',
            'Tomato Late Blight',
            'Tomato Healthy',
            'Grape Black Rot',
            'Grape Healthy',
            'Potato Early Blight',
            'Potato Late Blight',
            'Potato Healthy',
        ];

        return [
            'user_id' => User::factory(),
            'label' => fake()->randomElement($diseases),
            'confidence' => number_format(fake()->randomFloat(2, 70.0, 99.9), 1).'%',
            'image_path' => 'public/scans/leaf_'.fake()->unique()->bothify('??_###').'.jpg',
            'created_at' => fake()->dateTimeBetween('-30 days', 'now'),
        ];
    }
}
