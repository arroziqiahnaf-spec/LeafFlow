<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\TobaccoController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\ShipmentController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// Public routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// For testing purposes, we allow open access to endpoints.
// In production, you would wrap these in Route::middleware('auth:sanctum')
Route::group(['middleware' => []], function () {
    // Auth profile
    Route::get('/profile', [AuthController::class, 'profile']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // Tobaccos
    Route::get('/tobaccos', [TobaccoController::class, 'index']);
    Route::post('/tobaccos', [TobaccoController::class, 'store']);
    Route::get('/tobaccos/{id}', [TobaccoController::class, 'show']);
    Route::put('/tobaccos/{id}', [TobaccoController::class, 'update']);
    Route::delete('/tobaccos/{id}', [TobaccoController::class, 'destroy']);

    // Orders
    Route::get('/orders', [OrderController::class, 'index']);
    Route::post('/orders', [OrderController::class, 'store']);
    Route::get('/orders/{id}', [OrderController::class, 'show']);
    Route::put('/orders/{id}/status', [OrderController::class, 'updateStatus']);

    // Shipments / Tracking
    Route::get('/shipments', [ShipmentController::class, 'index']);
    Route::get('/orders/{orderId}/shipment', [ShipmentController::class, 'showByOrder']);
    Route::put('/shipments/{id}/location', [ShipmentController::class, 'updateLocation']);
});
