<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Laravel\Fortify\Features;

abstract class TestCase extends BaseTestCase
{
    protected function skipUnlessFortifyHas(string $feature, ?string $message = null): void
    {
        if (! Features::enabled($feature)) {
            $this->markTestSkipped($message ?? "Fortify feature [{$feature}] is not enabled.");
        }
    }

    /**
     * Fake Supabase HTTP responses.
     *
     * @param  array<int, array<string, mixed>>  $items
     */
    protected function fakeSupabase(array $items = []): void
    {
        Http::fake([
            'https://vcklhzbumtfasebxzhbv.supabase.co/rest/v1/histories*' => function (Request $request) use (&$items) {
                $method = $request->method();

                if ($method === 'GET') {
                    return Http::response($items, 200);
                }

                if ($method === 'POST') {
                    $payload = json_decode($request->body(), true);
                    $newId = count($items) + 1;
                    $newItem = array_merge([
                        'id' => $newId,
                        'created_at' => now()->toIso8601String(),
                    ], $payload);
                    $items[] = $newItem;

                    return Http::response([$newItem], 201);
                }

                if ($method === 'DELETE') {
                    return Http::response('', 204);
                }

                return Http::response(null, 200);
            },
        ]);
    }
}
