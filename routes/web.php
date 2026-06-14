<?php

use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\CommentController;
use App\Http\Controllers\LikeController;
use App\Http\Controllers\PostController;
use Illuminate\Support\Facades\Route;

/*
 * API routes live under the `web` middleware group so the SPA authenticates
 * via the session cookie.
 */
Route::prefix('api')->group(function () {
    // Guest endpoints (rate limited to slow down credential stuffing).
    Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:10,1');
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:10,1');

    Route::middleware('auth')->group(function () {
        Route::get('/user', [AuthController::class, 'me']);
        Route::post('/logout', [AuthController::class, 'logout']);

        // Posts / feed
        Route::get('/posts', [PostController::class, 'index']);
        Route::post('/posts', [PostController::class, 'store']);
        Route::delete('/posts/{post}', [PostController::class, 'destroy']);

        // Comments & replies
        Route::get('/posts/{post}/comments', [CommentController::class, 'index']);
        Route::post('/posts/{post}/comments', [CommentController::class, 'store']);
        Route::delete('/comments/{comment}', [CommentController::class, 'destroy']);

        // Likes (posts + comments/replies share one polymorphic endpoint shape)
        Route::post('/posts/{post}/like', [LikeController::class, 'togglePost']);
        Route::get('/posts/{post}/likers', [LikeController::class, 'postLikers']);
        Route::post('/comments/{comment}/like', [LikeController::class, 'toggleComment']);
        Route::get('/comments/{comment}/likers', [LikeController::class, 'commentLikers']);
    });
});

// SPA entry point.
Route::view('/{any?}', 'app')->where('any', '^(?!api|storage).*$');
