<?php

use App\Http\Controllers\Admin\ContentController;
use App\Http\Controllers\Admin\InquiryController as AdminInquiryController;
use App\Http\Controllers\Admin\SessionController;
use App\Http\Controllers\Admin\SettingController;
use App\Http\Controllers\FacebookPostsController;
use App\Http\Controllers\InquiryController;
use App\Http\Controllers\PageController;
use Illuminate\Support\Facades\Route;

/*
 * The API sits in the web routes on purpose: the site and the API share one address, so the ordinary session
 * cookie and CSRF token protect every request that changes something.
 */
Route::prefix('api')->group(function () {
    Route::get('site', [PageController::class, 'content']);
    Route::get('facebook-posts', FacebookPostsController::class);
    Route::post('inquiries', [InquiryController::class, 'store'])->middleware('throttle:inquiries');

    Route::prefix('admin')->group(function () {
        Route::get('session', [SessionController::class, 'show']);
        Route::post('session', [SessionController::class, 'store']);

        Route::middleware('auth')->group(function () {
            Route::delete('session', [SessionController::class, 'destroy']);

            Route::get('inquiries', [AdminInquiryController::class, 'index']);
            Route::put('inquiries/{inquiry}', [AdminInquiryController::class, 'update']);
            Route::delete('inquiries/{inquiry}', [AdminInquiryController::class, 'destroy']);

            Route::get('settings', [SettingController::class, 'index']);
            Route::put('settings', [SettingController::class, 'update']);

            Route::get('schema', [ContentController::class, 'schema']);
            Route::prefix('content/{type}')
                ->whereIn('type', array_keys(config('content.types')))
                ->controller(ContentController::class)
                ->group(function () {
                    Route::get('/', 'index');
                    Route::post('/', 'store');
                    Route::put('order', 'reorder');
                    Route::put('{id}', 'update')->whereNumber('id');
                    Route::delete('{id}', 'destroy')->whereNumber('id');
                });
        });
    });
});

Route::get('sitemap.xml', [PageController::class, 'sitemap']);
Route::get('robots.txt', [PageController::class, 'robots']);
Route::get('embed/{name}', [PageController::class, 'embed']);
Route::view('admin/{any?}', 'admin')->where('any', '.*')->name('login');

// everything else is a page of the React app, except unknown API addresses and missing files
Route::get('{path?}', [PageController::class, 'site'])->where('path', '(?!(?:api|build|data|img)(?:/|$)).*');
