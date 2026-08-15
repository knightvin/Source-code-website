<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\HistoryResource;
use App\Models\History;
use App\Services\SupabaseService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class HistoryController extends Controller
{
    /**
     * Create a new controller instance.
     */
    public function __construct(
        protected SupabaseService $supabaseService
    ) {}

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): JsonResponse
    {
        $data = $this->supabaseService->getHistories($request->only(['search']));

        // Hydrate arrays to History model instances
        $histories = History::hydrate($data);

        return HistoryResource::collection($histories)->response();
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): JsonResponse
    {
        // 1. Validasi data yang masuk dari HP Android
        $validated = $request->validate([
            'image' => 'required|image',
            'label' => 'required|string',
            'confidence' => 'required|string',
        ]);

        // 2. Simpan file gambar ke folder (storage/app/public/scans)
        $path = $request->file('image')->store('scans', 'public');

        // 3. Simpan data teks ke database Supabase
        $data = $this->supabaseService->insertHistory([
            'label' => $validated['label'],
            'confidence' => $validated['confidence'],
            'image_path' => $path,
        ]);

        if ($data === null) {
            return response()->json(['message' => 'Gagal menyimpan data ke Supabase.'], 500);
        }

        // 4. Kembalikan respon sukses ke Android
        return response()->json(['message' => 'Data berhasil disimpan!'], 200);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id): JsonResponse
    {
        $data = $this->supabaseService->getHistory($id);

        if ($data === null) {
            return response()->json(['message' => 'History not found'], 404);
        }

        $history = (new History)->forceFill($data);
        $history->exists = true;

        return (new HistoryResource($history))->response();
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id): JsonResponse
    {
        $validated = $request->validate([
            'label' => 'sometimes|required|string',
            'confidence' => 'sometimes|required|string',
            'image_path' => 'sometimes|required|string',
        ]);

        $data = $this->supabaseService->updateHistory($id, $validated);

        if ($data === null) {
            return response()->json(['message' => 'Failed to update or not found'], 404);
        }

        $history = (new History)->forceFill($data);
        $history->exists = true;

        return (new HistoryResource($history))->response();
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id): JsonResponse
    {
        $success = $this->supabaseService->deleteHistory($id);

        if (! $success) {
            return response()->json(['message' => 'Failed to delete or not found'], 404);
        }

        return response()->json([
            'status' => 'success',
            'message' => 'History record deleted successfully.',
        ]);
    }
}
