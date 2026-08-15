<?php

namespace App\Http\Controllers;

use App\Services\SupabaseService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Pagination\LengthAwarePaginator;
use Inertia\Inertia;
use Inertia\Response;

class CnsClassificationController extends Controller
{
    public function __construct(
        protected SupabaseService $supabaseService
    ) {}

    /**
     * Map a Supabase history record into a CnsClassification structure.
     *
     * @param  array<string, mixed>  $item
     * @return array<string, mixed>
     */
    protected function mapSupabaseToCns(array $item): array
    {
        $imagePath = $item['image_path'] ?? '';

        $label = strtolower(trim($item['label'] ?? 'gmb 4'));
        
        if (str_starts_with($label, 'daun jenis ')) {
            $num = str_replace('daun jenis ', '', $label);
            if ($num === '0') $num = '1';
            $label = 'gmb ' . $num;
        }

        $legacyMap = [
            'glioma' => 'gmb 1',
            'meningioma' => 'gmb 2',
            'pituitary tumor' => 'gmb 3',
            'normal' => 'gmb 4',
        ];
        $prediction = $legacyMap[$label] ?? $label;

        if (!in_array($prediction, ['gmb 1', 'gmb 2', 'gmb 3', 'gmb 4', 'gmb 5', 'gmb 6', 'gmb 7', 'gmb 8', 'gmb 9', 'gmb 10', 'gmb 11', 'gmb tri'])) {
            $prediction = 'gmb 1';
        }

        return [
            'id' => (int) $item['id'],
            'filename' => $imagePath,
            'image_url' => $this->getImageUrl($imagePath),
            'prediction' => $prediction,
            'confidence' => (float) ($item['confidence'] ?? 0.0),
            'created_at' => $item['created_at'] ?? now()->toIso8601String(),
        ];
    }

    /**
     * Generate the public URL for an asset in the public Supabase scans bucket.
     */
    protected function getImageUrl(?string $imagePath): string
    {
        if (empty($imagePath)) {
            return '';
        }

        if (filter_var($imagePath, FILTER_VALIDATE_URL)) {
            return $imagePath;
        }

        $supabaseUrl = rtrim((string) config('services.supabase.url', ''), '/');

        // Remove scans/ prefix if present to construct clean public URL
        $cleanPath = ltrim($imagePath, '/');
        if (str_starts_with($cleanPath, 'scans/')) {
            $cleanPath = substr($cleanPath, 6);
        }

        return "{$supabaseUrl}/storage/v1/object/public/scans/{$cleanPath}";
    }

    /**
     * Display the CNS dashboard with statistics and historical data.
     */
    public function index(Request $request): Response
    {
        $data = $this->supabaseService->getHistories();
        $histories = collect($data)->map(fn ($item) => $this->mapSupabaseToCns($item));

        $totalImages = $histories->count();
        $avgConfidence = $histories->avg('confidence') ?? 0.0;

        // Distribusi klasifikasi
        $predictions = ['gmb 1', 'gmb 2', 'gmb 3', 'gmb 4', 'gmb 5', 'gmb 6', 'gmb 7', 'gmb 8', 'gmb 9', 'gmb 10', 'gmb 11', 'gmb tri'];
        $countsByPrediction = [];
        foreach ($predictions as $prediction) {
            $countsByPrediction[$prediction] = $histories->where('prediction', $prediction)->count();
        }

        // 10 data klasifikasi terbaru
        $recentClassifications = $histories->sortByDesc('created_at')->take(10)->values()->all();

        return Inertia::render('dashboard', [
            'metrics' => [
                'total_images' => $totalImages,
                'avg_confidence' => round($avgConfidence, 2),
                'counts_by_prediction' => $countsByPrediction,
            ],
            'classifications' => $recentClassifications,
        ]);
    }

    /**
     * Menerima hasil klasifikasi baru dari model Machine Learning (contoh API endpoint).
     */
    public function store(Request $request): JsonResponse
    {
        // Validasi payload data yang dikirim oleh Python script/model ML
        $validated = $request->validate([
            'filename' => 'required|string',
            'prediction' => 'required|string|in:gmb 1,gmb 2,gmb 3,gmb 4,gmb 5,gmb 6,gmb 7,gmb 8,gmb 9,gmb 10,gmb 11,gmb tri',
            'confidence' => 'required|numeric|between:0,100',
        ]);

        // Simpan hasil klasifikasi ke database Supabase
        $data = $this->supabaseService->insertHistory([
            'label' => $validated['prediction'],
            'confidence' => (string) $validated['confidence'],
            'image_path' => $validated['filename'],
        ]);

        if ($data === null) {
            return response()->json([
                'status' => 'error',
                'message' => 'Gagal menyimpan data ke Supabase.',
            ], 500);
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Hasil klasifikasi CNS berhasil disimpan.',
            'data' => $this->mapSupabaseToCns($data),
        ], 201);
    }

    /**
     * Display the CNS classification history with filters and sorting.
     */
    public function history(Request $request): Response
    {
        $data = $this->supabaseService->getHistories();
        $histories = collect($data)->map(fn ($item) => $this->mapSupabaseToCns($item));

        // Search filename
        if ($request->filled('search')) {
            $search = strtolower((string) $request->input('search'));
            $histories = $histories->filter(fn ($item) => str_contains(strtolower($item['filename']), $search));
        }

        // Filter prediction
        if ($request->filled('prediction')) {
            $prediction = $request->input('prediction');
            $histories = $histories->filter(fn ($item) => $item['prediction'] === $prediction);
        }

        // Filter confidence
        if ($request->filled('min_confidence')) {
            $minConf = (float) $request->input('min_confidence');
            $histories = $histories->filter(fn ($item) => $item['confidence'] >= $minConf);
        }
        if ($request->filled('max_confidence')) {
            $maxConf = (float) $request->input('max_confidence');
            $histories = $histories->filter(fn ($item) => $item['confidence'] <= $maxConf);
        }

        // Sort
        $sortBy = $request->input('sort_by', 'created_at');
        $sortOrder = $request->input('sort_order', 'desc');

        if (in_array($sortBy, ['created_at', 'confidence', 'filename']) && in_array($sortOrder, ['asc', 'desc'])) {
            if ($sortOrder === 'desc') {
                $histories = $histories->sortByDesc($sortBy);
            } else {
                $histories = $histories->sortBy($sortBy);
            }
        } else {
            $histories = $histories->sortByDesc('created_at');
        }

        // Paginate using LengthAwarePaginator
        $perPage = 12;
        $page = LengthAwarePaginator::resolveCurrentPage();
        $paginatedItems = $histories->slice(($page - 1) * $perPage, $perPage)->values()->all();
        $paginatedClassifications = new LengthAwarePaginator(
            $paginatedItems,
            $histories->count(),
            $perPage,
            $page,
            ['path' => LengthAwarePaginator::resolveCurrentPath(), 'query' => $request->query()]
        );

        return Inertia::render('classifications/history', [
            'classifications' => $paginatedClassifications,
            'filters' => $request->only(['search', 'prediction', 'min_confidence', 'max_confidence', 'sort_by', 'sort_order']),
        ]);
    }

    /**
     * Delete a classification record.
     */
    public function destroy(string $id): RedirectResponse
    {
        $this->supabaseService->deleteHistory($id);

        return redirect()->route('classifications.history')->with('message', 'Data klasifikasi berhasil dihapus.');
    }

    /**
     * Display prediction upload and simulation page.
     */
    public function predictPage(Request $request): Response
    {
        return Inertia::render('classifications/predict');
    }

    /**
     * Store a simulated prediction.
     */
    public function predictStore(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'filename' => 'required|string',
            'prediction' => 'required|string|in:gmb 1,gmb 2,gmb 3,gmb 4,gmb 5,gmb 6,gmb 7,gmb 8,gmb 9,gmb 10,gmb 11,gmb tri',
            'confidence' => 'required|numeric|between:0,100',
        ]);

        $this->supabaseService->insertHistory([
            'label' => $validated['prediction'],
            'confidence' => (string) $validated['confidence'],
            'image_path' => $validated['filename'],
        ]);

        return redirect()->route('classifications.history')->with('message', 'Klasifikasi baru berhasil diproses dan disimpan.');
    }

    /**
     * Display model performance analytics page.
     *
     * Seluruh metrik dihitung dari data riwayat real. Karena data riwayat tidak
     * menyimpan label aktual (ground truth), metrik diestimasi menggunakan proxy
     * confidence: sebuah prediksi dianggap "benar" bila confidence-nya >= ambang
     * batas (default 90%). Ambang batas bisa diubah lewat query ?confidence_threshold.
     */
    public function analytics(Request $request): Response
    {
        $data = $this->supabaseService->getHistories();
        $histories = collect($data)->map(fn ($item) => $this->mapSupabaseToCns($item));

        $totalImages = $histories->count();
        $avgConfidence = $histories->avg('confidence') ?? 0.0;

        $predictions = ['gmb 1', 'gmb 2', 'gmb 3', 'gmb 4', 'gmb 5', 'gmb 6', 'gmb 7', 'gmb 8', 'gmb 9', 'gmb 10', 'gmb 11', 'gmb tri'];
        $avgConfidenceByPrediction = [];
        $countsByPrediction = [];

        foreach ($predictions as $prediction) {
            $avgConfidenceByPrediction[$prediction] = round(
                $histories->where('prediction', $prediction)->avg('confidence') ?? 0.0,
                2
            );
            $countsByPrediction[$prediction] = $histories->where('prediction', $prediction)->count();
        }

        // Timeline: last 7 days of classifications
        $timeline = [];
        for ($i = 6; $i >= 0; $i--) {
            $date = now()->subDays($i)->format('Y-m-d');

            $count = $histories->filter(function ($item) use ($date) {
                return substr($item['created_at'], 0, 10) === $date;
            })->count();

            $timeline[] = [
                'date' => now()->subDays($i)->locale('id')->isoFormat('D MMM'),
                'count' => $count,
            ];
        }

        // Proxy confidence: prediksi dianggap benar bila confidence >= ambang batas.
        $confidenceThreshold = (float) $request->input('confidence_threshold', 90);
        $confidenceThreshold = max(0, min(100, $confidenceThreshold));

        $confident = [];
        $errors = [];
        foreach ($predictions as $prediction) {
            $confident[$prediction] = $histories
                ->where('prediction', $prediction)
                ->where('confidence', '>=', $confidenceThreshold)
                ->count();
            $errors[$prediction] = max($countsByPrediction[$prediction] - $confident[$prediction], 0);
        }

        $totalCorrect = array_sum($confident);

        // Confusion matrix (estimasi): diagonal = % prediksi benar (confidence tinggi),
        // off-diagonal = kesalahan kelas baris yang didistribusikan proporsional
        // berdasarkan seberapa sering kelas target muncul.
        $confusionMatrix = [];
        foreach ($predictions as $actual) {
            $row = array_fill_keys($predictions, 0);

            if ($countsByPrediction[$actual] > 0) {
                $errorRate = $errors[$actual] / $countsByPrediction[$actual];
                $otherTotal = max($totalImages - $countsByPrediction[$actual], 0);

                foreach ($predictions as $predicted) {
                    if ($actual === $predicted) {
                        $row[$predicted] = round((1 - $errorRate) * 100);

                        continue;
                    }

                    $share = $otherTotal > 0 ? $countsByPrediction[$predicted] / $otherTotal : 0;
                    $row[$predicted] = round($errorRate * $share * 100);
                }
            }

            $confusionMatrix[$actual] = $row;
        }

        // Metrik per kelas: TP = confident, FP = error kelas itu sendiri,
        // FN = error kelas lain yang dikaitkan secara proporsional.
        $classMetrics = [];
        foreach ($predictions as $prediction) {
            $tp = $confident[$prediction];
            $fp = $errors[$prediction];

            $fn = 0.0;
            foreach ($predictions as $other) {
                if ($other === $prediction || $countsByPrediction[$other] === 0) {
                    continue;
                }

                $denominator = max($totalImages - $countsByPrediction[$other], 1);
                $fn += $errors[$other] * ($countsByPrediction[$prediction] / $denominator);
            }

            $precision = $tp + $fp > 0 ? ($tp / ($tp + $fp)) * 100 : 0.0;
            $recall = $tp + $fn > 0 ? ($tp / ($tp + $fn)) * 100 : 0.0;
            $f1 = $precision + $recall > 0 ? (2 * $precision * $recall / ($precision + $recall)) : 0.0;

            $classMetrics[$prediction] = [
                'precision' => round($precision, 1),
                'recall' => round($recall, 1),
                'f1' => round($f1, 1),
            ];
        }

        // Akurasi global dan rata-rata makro metrik per kelas yang memiliki data.
        $accuracy = $totalImages > 0 ? ($totalCorrect / $totalImages) * 100 : 0.0;

        $presentClasses = array_values(array_filter(
            $predictions,
            fn ($prediction) => $countsByPrediction[$prediction] > 0
        ));

        $averageOf = function (string $metric) use ($classMetrics, $presentClasses): float {
            if ($presentClasses === []) {
                return 0.0;
            }

            $sum = 0.0;
            foreach ($presentClasses as $prediction) {
                $sum += $classMetrics[$prediction][$metric];
            }

            return $sum / count($presentClasses);
        };

        $modelMetrics = [
            'accuracy' => round($accuracy, 1),
            'precision' => round($averageOf('precision'), 1),
            'recall' => round($averageOf('recall'), 1),
            'f1_score' => round($averageOf('f1'), 1),
            'confidence_threshold' => $confidenceThreshold,
            'class_metrics' => $classMetrics,
        ];

        return Inertia::render('classifications/analytics', [
            'metrics' => [
                'total_images' => $totalImages,
                'avg_confidence' => round($avgConfidence, 2),
                'avg_confidence_by_prediction' => $avgConfidenceByPrediction,
                'counts_by_prediction' => $countsByPrediction,
            ],
            'timeline' => $timeline,
            'confusion_matrix' => $confusionMatrix,
            'model_metrics' => $modelMetrics,
        ]);
    }
}
