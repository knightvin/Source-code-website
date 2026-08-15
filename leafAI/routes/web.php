<?php

use App\Http\Controllers\Api\HistoryController;
use App\Http\Controllers\CnsClassificationController;
use Illuminate\Support\Facades\Route;

Route::get('/', [CnsClassificationController::class, 'index'])->name('home');
Route::get('/dashboard', [CnsClassificationController::class, 'index'])->name('dashboard');

Route::get('classifications', [CnsClassificationController::class, 'history'])->name('classifications.history');
Route::delete('classifications/{classification}', [CnsClassificationController::class, 'destroy'])->name('classifications.destroy');
Route::get('predict', [CnsClassificationController::class, 'predictPage'])->name('classifications.predict');
Route::post('predict', [CnsClassificationController::class, 'predictStore'])->name('classifications.predict.store');
Route::get('analytics', [CnsClassificationController::class, 'analytics'])->name('classifications.analytics');

Route::post('api/classifications', [CnsClassificationController::class, 'store'])->name('api.classifications.store');
Route::apiResource('api/histories', HistoryController::class);

require __DIR__.'/settings.php';
