<?php

use App\Support\SiteContent;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Database\Migrations\Migration;

/**
 * Loads the starting content (services, agenda directions, figures, library, updates and office details)
 * as part of preparing the database, so a new install never shows the home page without it.
 * The seeder only fills lists that are still empty, so it never duplicates or overwrites what staff entered.
 */
return new class extends Migration
{
    public function up(): void
    {
        app(DatabaseSeeder::class)->run();
        SiteContent::forget();
    }

    public function down(): void
    {
        // starting content may have been edited by staff since, so it is left in place
    }
};
