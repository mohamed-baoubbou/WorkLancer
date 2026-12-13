<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\PortfolioController;
use App\Http\Controllers\DashboardController;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware(['auth:sanctum', 'verified.account']);

Route::get('/test', function () {
    return response()->json(['message' => 'Hello from Laravel API!']);
});

Route::post('/register', [AuthController::class , 'register']);
Route::post('/register/validate-step1', [AuthController::class , 'validateStep1']);
Route::post('/register/check-username', [AuthController::class , 'checkUsername']);
Route::post('/register/complete', [AuthController::class , 'completeRegistration']);
Route::post('/login', [AuthController::class , 'login']);
Route::post('/logout', [AuthController::class , 'logout'])->middleware('auth:sanctum');
Route::post('/register2', [AuthController::class , 'register2']);
Route::post('/register3', [AuthController::class , 'register3']);
Route::post('/update-personal', [AuthController::class , 'updatePersonal'])->middleware(['auth:sanctum', 'verified.account']);
Route::middleware(['auth:sanctum', 'verified.account'])->get('/me', [AuthController::class , 'getAuth']);
Route::get('/users', [AuthController::class , 'users']);
Route::get('/users/profile/{name_user}', [AuthController::class , 'getProfile']);
Route::get('/freelancers', [AuthController::class , 'freelancers']);

// Portfolio routes
Route::post('/portfolio', [PortfolioController::class , 'store']);
Route::get('/portfolio', [PortfolioController::class , 'index']);
Route::get('/portfolio/{id}', [PortfolioController::class , 'show']);
Route::post('/portfolio/{id}', [PortfolioController::class , 'update']);
Route::middleware(['auth:sanctum', 'verified.account'])->post('/portfolio/{id}/like', [PortfolioController::class , 'toggleLike']);
Route::middleware(['auth:sanctum', 'verified.account'])->delete('/portfolio/attachment/{id}', [PortfolioController::class , 'deleteAttachment']);
// Project routes
Route::get('/projects', [\App\Http\Controllers\ProjectController::class, 'index']);
Route::get('/projects/{id}', [\App\Http\Controllers\ProjectController::class, 'show']);
Route::middleware(['auth:sanctum', 'verified.account'])->group(function () {

    Route::post('/projects', [\App\Http\Controllers\ProjectController::class, 'store']);
    Route::post('/projects/{id}/withdraw', [\App\Http\Controllers\ProjectController::class, 'withdraw']);
    Route::post('/projects/{id}/cancel', [\App\Http\Controllers\ProjectController::class, 'cancel']);
    Route::post('/projects/{id}/publish', [\App\Http\Controllers\ProjectController::class, 'publish']);
    Route::post('/projects/{id}/apply', [\App\Http\Controllers\project_userController::class, 'apply']);
    Route::get('/my-offers', [\App\Http\Controllers\project_userController::class, 'myOffers']);
    Route::post('/projects/{id}/close', [\App\Http\Controllers\ProjectController::class, 'close']);
    Route::get('/dashboard/stats', [DashboardController::class, 'getStats']);
    
    // Ratings routes
    Route::post('/projects/{id}/rate', [\App\Http\Controllers\RatingController::class, 'store']);
    Route::put('/ratings/{id}', [\App\Http\Controllers\RatingController::class, 'update']);
    Route::get('/freelancers/{freelancerId}/ratable-projects', [\App\Http\Controllers\RatingController::class, 'ratableProjects']);

    // Notifications routes
    Route::get('/notifications', [\App\Http\Controllers\NotificationsController::class, 'index']);
    Route::post('/notifications/mark-as-read', [\App\Http\Controllers\NotificationsController::class, 'markAllAsRead']);
    Route::post('/notifications/{id}/read', [\App\Http\Controllers\NotificationsController::class, 'markAsRead']);

    // Messaging routes
    Route::post('/messages/send', [\App\Http\Controllers\MessageController::class, 'sendMessage']);
    Route::get('/conversations', [\App\Http\Controllers\MessageController::class, 'getConversations']);
    Route::get('/conversations/{id}', [\App\Http\Controllers\MessageController::class, 'getConversation']);
    Route::post('/conversations/{id}/mark-as-read', [\App\Http\Controllers\MessageController::class, 'markConversationAsRead']);

    // Contract routes
    Route::post('/contracts', [\App\Http\Controllers\ContractController::class, 'store']);
    Route::post('/contracts/{id}/accept', [\App\Http\Controllers\ContractController::class, 'accept']);
    Route::post('/contracts/{id}/reject', [\App\Http\Controllers\ContractController::class, 'reject']);
    Route::post('/contracts/{id}/submit', [\App\Http\Controllers\ContractController::class, 'submit']);
    Route::post('/contracts/{id}/complete', [\App\Http\Controllers\ContractController::class, 'complete']);

    // Payment routes
    Route::post('/payments/checkout', [\App\Http\Controllers\PaymentController::class, 'createCheckout']);
    Route::get('/payments/success', [\App\Http\Controllers\PaymentController::class, 'success']);
    Route::get('/payments/cancel', [\App\Http\Controllers\PaymentController::class, 'cancel']);
    Route::get('/payments/contract/{id}', [\App\Http\Controllers\PaymentController::class, 'getContractPayment']);

    // Delivery routes - now project-based instead of contract-based
    Route::post('/projects/{projectId}/deliveries', [\App\Http\Controllers\DeliveryController::class, 'store']);
    Route::get('/projects/{projectId}/deliveries', [\App\Http\Controllers\DeliveryController::class, 'index']);
    Route::get('/deliveries/{id}/download', [\App\Http\Controllers\DeliveryController::class, 'download']);
    Route::post('/deliveries/{id}/accept', [\App\Http\Controllers\DeliveryController::class, 'accept']);
    Route::post('/deliveries/{id}/request-revision', [\App\Http\Controllers\DeliveryController::class, 'requestRevision']);
});

// Public ratings endpoints
Route::get('/projects/{id}/ratings', [\App\Http\Controllers\RatingController::class, 'projectRatings']);
Route::get('/users/{id}/ratings', [\App\Http\Controllers\RatingController::class, 'userRatings']);

Route::get('/skills', [\App\Http\Controllers\ProjectController::class, 'getSkills']);
Route::get('/categories', [\App\Http\Controllers\CategoryController::class, 'index']);

// Stripe Webhook (no auth — Stripe calls this directly)
Route::post('/webhooks/stripe', [\App\Http\Controllers\StripeWebhookController::class, 'handle']);

// Admin Project Review & User Verification routes
Route::middleware(['auth:sanctum', 'admin'])->group(function () {
    Route::get('/admin/projects/submitted', [\App\Http\Controllers\ProjectController::class, 'indexSubmitted']);
    Route::get('/admin/projects/{id}', [\App\Http\Controllers\ProjectController::class, 'show']);
    Route::post('/admin/projects/{id}/approve', [\App\Http\Controllers\ProjectController::class, 'approve']);
    Route::post('/admin/projects/{id}/reject', [\App\Http\Controllers\ProjectController::class, 'reject']);

    Route::get('/admin/users', [\App\Http\Controllers\AdminUserVerificationController::class, 'index']);
    Route::post('/admin/users/{id}/approve', [\App\Http\Controllers\AdminUserVerificationController::class, 'approve']);
    Route::post('/admin/users/{id}/reject', [\App\Http\Controllers\AdminUserVerificationController::class, 'reject']);
});
Route::get("/project/mine/{id}",[\App\Http\Controllers\ProjectController::class, 'myProjects']);

