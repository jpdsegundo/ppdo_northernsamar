<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('settings', function (Blueprint $table) {
            $table->string('key', 60)->primary();
            $table->text('value')->nullable();
            $table->timestamps();
        });

        // services, stats, priorities, resources and news; their fields are described in config/content.php
        Schema::create('content_items', function (Blueprint $table) {
            $table->id();
            $table->string('type', 30);
            $table->unsignedInteger('position')->default(0);
            $table->boolean('published')->default(true);
            $table->json('data');
            $table->timestamps();
            $table->index(['type', 'published', 'position']);
        });

        Schema::create('inquiries', function (Blueprint $table) {
            $table->id();
            $table->string('ref', 30)->unique();
            $table->string('name', 120);
            $table->string('email', 254);
            $table->string('organization', 160)->nullable();
            $table->string('type', 60);
            $table->text('message');
            $table->string('status', 20)->default('new')->index();
            $table->text('staff_note')->nullable();
            $table->timestamp('consented_at');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('inquiries');
        Schema::dropIfExists('content_items');
        Schema::dropIfExists('settings');
    }
};
