<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class CnsClassificationTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_can_access_classification_routes()
    {
        $this->fakeSupabase([
            [
                'id' => 1,
                'label' => 'Meningioma',
                'confidence' => '95.5',
                'image_path' => 'cns_history_test.jpg',
                'created_at' => now()->toIso8601String(),
            ],
        ]);

        $this->get(route('classifications.history'))->assertOk();
        $this->get(route('classifications.predict'))->assertOk();
        $this->get(route('classifications.analytics'))->assertOk();

        $payload = [
            'filename' => 'cns_predict_store_test_guest.jpg',
            'prediction' => 'Glioma',
            'confidence' => 93.4,
        ];
        $this->post(route('classifications.predict.store'), $payload)->assertRedirect(route('classifications.history'));

        $this->delete(route('classifications.destroy', 1))->assertRedirect(route('classifications.history'));
    }

    public function test_authenticated_users_can_visit_history_page()
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $this->fakeSupabase([
            [
                'id' => 1,
                'label' => 'Meningioma',
                'confidence' => '95.5',
                'image_path' => 'cns_history_test.jpg',
                'created_at' => now()->toIso8601String(),
            ],
        ]);

        $response = $this->get(route('classifications.history'));
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('classifications/history')
            ->has('classifications')
            ->has('filters')
        );
    }

    public function test_authenticated_users_can_visit_predict_page()
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $response = $this->get(route('classifications.predict'));
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('classifications/predict')
        );
    }

    public function test_authenticated_users_can_visit_analytics_page()
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $this->fakeSupabase([
            [
                'id' => 1,
                'label' => 'Normal',
                'confidence' => '99.5',
                'image_path' => 'cns_analytics_test.jpg',
                'created_at' => now()->toIso8601String(),
            ],
        ]);

        $response = $this->get(route('classifications.analytics'));
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('classifications/analytics')
            ->has('metrics')
            ->has('timeline')
            ->has('confusion_matrix')
            ->has('model_metrics')
        );
    }

    public function test_analytics_metrics_are_computed_from_real_history_data()
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $this->fakeSupabase([
            [
                'id' => 1,
                'label' => 'Normal',
                'confidence' => '99.5',
                'image_path' => 'cns_analytics_test.jpg',
                'created_at' => now()->toIso8601String(),
            ],
            [
                'id' => 2,
                'label' => 'Glioma',
                'confidence' => '60.0',
                'image_path' => 'cns_analytics_test2.jpg',
                'created_at' => now()->toIso8601String(),
            ],
        ]);

        $response = $this->get(route('classifications.analytics'));
        $response->assertOk();

        // Normal (99.5%) -> gmb 4 dianggap benar; Glioma (60%) -> gmb 1 dianggap salah.
        $response->assertInertia(fn ($page) => $page
            ->component('classifications/analytics')
            ->where('model_metrics.confidence_threshold', 90)
            ->where('model_metrics.accuracy', 50)
            ->where('confusion_matrix.gmb 4.gmb 4', 100)
            ->where('confusion_matrix.gmb 1.gmb 1', 0)
            ->where('metrics.total_images', 2)
        );
    }

    public function test_authenticated_users_can_store_predict_results()
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $this->fakeSupabase();

        $payload = [
            'filename' => 'cns_predict_store_test.jpg',
            'prediction' => 'Glioma',
            'confidence' => 93.4,
        ];

        $response = $this->post(route('classifications.predict.store'), $payload);
        $response->assertRedirect(route('classifications.history'));

        Http::assertSent(function ($request) {
            return $request->url() === 'https://vcklhzbumtfasebxzhbv.supabase.co/rest/v1/histories'
                && $request->method() === 'POST'
                && json_decode($request->body(), true) === [
                    'label' => 'Glioma',
                    'confidence' => '93.4',
                    'image_path' => 'cns_predict_store_test.jpg',
                ];
        });
    }

    public function test_authenticated_users_can_delete_classifications()
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $this->fakeSupabase();

        $response = $this->delete(route('classifications.destroy', 1));
        $response->assertRedirect(route('classifications.history'));

        Http::assertSent(function ($request) {
            return str_contains($request->url(), 'https://vcklhzbumtfasebxzhbv.supabase.co/rest/v1/histories')
                && $request->method() === 'DELETE';
        });
    }
}
