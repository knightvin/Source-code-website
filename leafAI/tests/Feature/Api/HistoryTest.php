<?php

namespace Tests\Feature\Api;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class HistoryTest extends TestCase
{
    use RefreshDatabase;

    protected string $supabaseUrl;

    protected function setUp(): void
    {
        parent::setUp();
        $this->supabaseUrl = 'https://vcklhzbumtfasebxzhbv.supabase.co';
        Storage::fake('public');
    }

    /**
     * Test retrieving list of histories from Supabase.
     */
    public function test_can_get_list_of_histories(): void
    {
        Http::fake([
            "{$this->supabaseUrl}/rest/v1/histories*" => Http::response([
                [
                    'id' => 1,
                    'user_id' => null,
                    'label' => 'Apple Scab',
                    'confidence' => '98.5%',
                    'image_path' => 'scans/leaf_1.jpg',
                    'created_at' => '2026-05-29T00:00:00Z',
                    'updated_at' => '2026-05-29T00:00:00Z',
                ],
                [
                    'id' => 2,
                    'user_id' => 5,
                    'label' => 'Potato Healthy',
                    'confidence' => '99.1%',
                    'image_path' => 'scans/leaf_2.jpg',
                    'created_at' => '2026-05-29T01:00:00Z',
                    'updated_at' => '2026-05-29T01:00:00Z',
                ],
            ], 200),
        ]);

        $response = $this->getJson(route('histories.index'));

        $response->assertStatus(200)
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.label', 'Apple Scab')
            ->assertJsonPath('data.1.label', 'Potato Healthy');
    }

    /**
     * Test creating a history record with image upload.
     */
    public function test_can_create_history_with_image_upload(): void
    {
        Http::fake([
            "{$this->supabaseUrl}/rest/v1/histories*" => Http::response([
                'id' => 10,
                'user_id' => null,
                'label' => 'Tomato Early Blight',
                'confidence' => '95.4%',
                'image_path' => 'scans/fake_image.jpg',
                'created_at' => '2026-05-29T00:00:00Z',
                'updated_at' => '2026-05-29T00:00:00Z',
            ], 201),
        ]);

        $file = UploadedFile::fake()->image('fake_image.jpg');

        $payload = [
            'image' => $file,
            'label' => 'Tomato Early Blight',
            'confidence' => '95.4%',
        ];

        $response = $this->postJson(route('histories.store'), $payload);

        $response->assertStatus(200)
            ->assertJson([
                'message' => 'Data berhasil disimpan!',
            ]);

        // Assert file was saved to storage/app/public/scans
        $files = Storage::disk('public')->files('scans');
        $this->assertCount(1, $files);
    }

    /**
     * Test validation during creation.
     */
    public function test_cannot_create_history_with_invalid_data(): void
    {
        $payload = [
            'image' => 'not-an-image-file',
            'label' => '',
            'confidence' => '',
        ];

        $response = $this->postJson(route('histories.store'), $payload);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['image', 'label', 'confidence']);
    }

    /**
     * Test retrieving a single history record.
     */
    public function test_can_show_history(): void
    {
        Http::fake([
            "{$this->supabaseUrl}/rest/v1/histories*" => Http::response([
                [
                    'id' => 5,
                    'user_id' => null,
                    'label' => 'Corn Healthy',
                    'confidence' => '97.2%',
                    'image_path' => 'scans/corn.jpg',
                    'created_at' => '2026-05-29T00:00:00Z',
                    'updated_at' => '2026-05-29T00:00:00Z',
                ],
            ], 200),
        ]);

        $response = $this->getJson(route('histories.show', 5));

        $response->assertStatus(200)
            ->assertJsonPath('data.id', 5)
            ->assertJsonPath('data.label', 'Corn Healthy');
    }

    /**
     * Test updating a history record.
     */
    public function test_can_update_history(): void
    {
        Http::fake([
            "{$this->supabaseUrl}/rest/v1/histories*" => Http::response([
                [
                    'id' => 5,
                    'user_id' => null,
                    'label' => 'Updated Leaf Label',
                    'confidence' => '97.2%',
                    'image_path' => 'scans/corn.jpg',
                    'created_at' => '2026-05-29T00:00:00Z',
                    'updated_at' => '2026-05-29T00:00:00Z',
                ],
            ], 200),
        ]);

        $payload = [
            'label' => 'Updated Leaf Label',
        ];

        $response = $this->putJson(route('histories.update', 5), $payload);

        $response->assertStatus(200)
            ->assertJsonPath('data.label', 'Updated Leaf Label');
    }

    /**
     * Test deleting a history record.
     */
    public function test_can_delete_history(): void
    {
        Http::fake([
            "{$this->supabaseUrl}/rest/v1/histories*" => Http::response(null, 200),
        ]);

        $response = $this->deleteJson(route('histories.destroy', 5));

        $response->assertStatus(200)
            ->assertJson([
                'status' => 'success',
                'message' => 'History record deleted successfully.',
            ]);
    }
}
