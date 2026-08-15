<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class SupabaseService
{
    protected string $url;

    protected string $key;

    public function __construct()
    {
        $this->url = (string) config('services.supabase.url', '');
        $this->key = (string) config('services.supabase.key', '');
    }

    /**
     * Get a listing of histories from Supabase.
     *
     * @param  array<string, mixed>  $params
     * @return array<int, array<string, mixed>>
     */
    public function getHistories(array $params = []): array
    {
        $url = "{$this->url}/rest/v1/histories";

        $query = [
            'select' => '*',
            'order' => 'created_at.desc',
        ];

        // If search parameter is provided
        if (! empty($params['search'])) {
            $search = (string) $params['search'];
            $query['or'] = "(label.ilike.%{$search}%,image_path.ilike.%{$search}%)";
        }

        $response = Http::withHeaders($this->headers())
            ->timeout(10)
            ->connectTimeout(5)
            ->retry(3, 100)
            ->get($url, $query);

        if ($response->failed()) {
            Log::error('Failed to fetch histories from Supabase', [
                'status' => $response->status(),
                'body' => $response->body(),
            ]);

            return [];
        }

        return $response->json() ?? [];
    }

    /**
     * Store a new history record in Supabase.
     *
     * @param  array{label: string, confidence: string, image_path: string}  $data
     * @return array<string, mixed>|null
     */
    public function insertHistory(array $data): ?array
    {
        $url = "{$this->url}/rest/v1/histories";

        $response = Http::withHeaders(array_merge($this->headers(), [
            'Prefer' => 'return=representation',
        ]))
            ->timeout(10)
            ->connectTimeout(5)
            ->retry(3, 100)
            ->post($url, $data);

        if ($response->failed()) {
            Log::error('Failed to insert history into Supabase', [
                'status' => $response->status(),
                'body' => $response->body(),
                'data' => $data,
            ]);

            return null;
        }

        $result = $response->json();
        if (is_array($result)) {
            if (array_key_exists(0, $result)) {
                return $result[0];
            }

            return $result;
        }

        return null;
    }

    /**
     * Get a specific history record from Supabase.
     *
     * @return array<string, mixed>|null
     */
    public function getHistory(string|int $id): ?array
    {
        $url = "{$this->url}/rest/v1/histories";

        $response = Http::withHeaders($this->headers())
            ->timeout(10)
            ->connectTimeout(5)
            ->retry(3, 100)
            ->get($url, [
                'id' => "eq.{$id}",
                'select' => '*',
            ]);

        if ($response->failed()) {
            Log::error('Failed to fetch single history from Supabase', [
                'status' => $response->status(),
                'body' => $response->body(),
                'id' => $id,
            ]);

            return null;
        }

        $result = $response->json();

        return is_array($result) && isset($result[0]) ? $result[0] : null;
    }

    /**
     * Update a specific history record in Supabase.
     *
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>|null
     */
    public function updateHistory(string|int $id, array $data): ?array
    {
        $url = "{$this->url}/rest/v1/histories";

        $response = Http::withHeaders(array_merge($this->headers(), [
            'Prefer' => 'return=representation',
        ]))
            ->timeout(10)
            ->connectTimeout(5)
            ->retry(3, 100)
            ->patch("{$url}?id=eq.{$id}", $data);

        if ($response->failed()) {
            Log::error('Failed to update history in Supabase', [
                'status' => $response->status(),
                'body' => $response->body(),
                'id' => $id,
                'data' => $data,
            ]);

            return null;
        }

        $result = $response->json();
        if (is_array($result)) {
            if (array_key_exists(0, $result)) {
                return $result[0];
            }

            return $result;
        }

        return null;
    }

    /**
     * Delete a specific history record from Supabase.
     */
    public function deleteHistory(string|int $id): bool
    {
        $url = "{$this->url}/rest/v1/histories";

        $response = Http::withHeaders($this->headers())
            ->timeout(10)
            ->connectTimeout(5)
            ->retry(3, 100)
            ->delete("{$url}?id=eq.{$id}");

        if ($response->failed()) {
            Log::error('Failed to delete history from Supabase', [
                'status' => $response->status(),
                'body' => $response->body(),
                'id' => $id,
            ]);

            return false;
        }

        return true;
    }

    /**
     * Generate common headers for Supabase API requests.
     *
     * @return array<string, string>
     */
    protected function headers(): array
    {
        return [
            'apikey' => $this->key,
            'Authorization' => "Bearer {$this->key}",
            'Content-Type' => 'application/json',
        ];
    }
}
