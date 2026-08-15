<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_can_visit_the_dashboard()
    {
        $this->fakeSupabase([
            [
                'id' => 1,
                'label' => 'Glioma',
                'confidence' => '92.5',
                'image_path' => 'cns_test_glioma.jpg',
                'created_at' => now()->toIso8601String(),
            ],
        ]);

        $response = $this->get(route('dashboard'));
        $response->assertOk();

        // Check Inertia properties are present
        $response->assertInertia(fn ($page) => $page
            ->component('dashboard')
            ->has('metrics')
            ->has('classifications')
            ->where('metrics.total_images', 1)
            ->where('metrics.avg_confidence', 92.5)
            ->where('metrics.counts_by_prediction.Glioma', 1)
        );
    }

    public function test_authenticated_users_can_visit_the_dashboard()
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $this->fakeSupabase([
            [
                'id' => 1,
                'label' => 'Glioma',
                'confidence' => '92.5',
                'image_path' => 'cns_test_glioma.jpg',
                'created_at' => now()->toIso8601String(),
            ],
        ]);

        $response = $this->get(route('dashboard'));
        $response->assertOk();

        // Check Inertia properties are present
        $response->assertInertia(fn ($page) => $page
            ->component('dashboard')
            ->has('metrics')
            ->has('classifications')
            ->where('metrics.total_images', 1)
            ->where('metrics.avg_confidence', 92.5)
            ->where('metrics.counts_by_prediction.Glioma', 1)
        );
    }

    public function test_ml_model_can_post_classification_result_via_api()
    {
        $this->fakeSupabase();

        $payload = [
            'filename' => 'cns_brain_mri_xyz.jpg',
            'prediction' => 'Pituitary Tumor',
            'confidence' => 88.75,
        ];

        $response = $this->postJson(route('api.classifications.store'), $payload);

        $response->assertStatus(201)
            ->assertJson([
                'status' => 'success',
                'message' => 'Hasil klasifikasi CNS berhasil disimpan.',
            ]);

        Http::assertSent(function ($request) {
            return $request->url() === 'https://vcklhzbumtfasebxzhbv.supabase.co/rest/v1/histories'
                && $request->method() === 'POST'
                && json_decode($request->body(), true) === [
                    'label' => 'Pituitary Tumor',
                    'confidence' => '88.75',
                    'image_path' => 'cns_brain_mri_xyz.jpg',
                ];
        });
    }
}
