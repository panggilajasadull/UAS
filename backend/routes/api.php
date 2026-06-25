<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\DoctorController;
use App\Http\Controllers\AppointmentController;
use App\Http\Controllers\MedicalRecordController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\ChatController;
use App\Http\Controllers\AdminController;
use Illuminate\Support\Facades\Route;

// Auth Routes (Public)
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);

// Doctor routes (Public list)
Route::get('/doctors', [DoctorController::class, 'index']);

// Protected routes (Requires Sanctum authentication)
Route::middleware('auth:sanctum')->group(function () {
    // Current user profile
    Route::get('/auth/me', [AuthController::class, 'me']);

    // Appointments
    Route::get('/appointments', [AppointmentController::class, 'index']);
    Route::post('/appointments', [AppointmentController::class, 'store']);
    Route::post('/appointments/{id}/status', [AppointmentController::class, 'updateStatus']);

    // Medical Records
    Route::get('/medical-records', [MedicalRecordController::class, 'index']);
    Route::post('/medical-records', [MedicalRecordController::class, 'store']);

    // Payments
    Route::get('/payments', [PaymentController::class, 'index']);
    Route::post('/payments/{id}/pay', [PaymentController::class, 'pay']);

    // Chat room
    Route::get('/chat/{appointmentId}', [ChatController::class, 'show']);
    Route::post('/chat/{appointmentId}', [ChatController::class, 'store']);

    // Admin management
    Route::get('/admin/stats', [AdminController::class, 'stats']);
    Route::get('/admin/doctors', [AdminController::class, 'doctors']);
    Route::post('/admin/doctors', [AdminController::class, 'storeDoctor']);
    Route::put('/admin/doctors/{id}', [AdminController::class, 'updateDoctor']);
    Route::delete('/admin/doctors/{id}', [AdminController::class, 'destroyDoctor']);
    Route::get('/admin/patients', [AdminController::class, 'patients']);
    Route::post('/admin/payments/{id}/approve', [AdminController::class, 'approvePayment']);
});
