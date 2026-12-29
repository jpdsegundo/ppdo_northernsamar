<?php

use App\Models\Setting;
use App\Support\SiteContent;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Database\Migrations\Migration;

/**
 * Development plans and executive orders used to be JSON files that only a developer could change. This loads them
 * into the lists staff edit in the admin panel. Lists that already have entries are left alone, and the shared
 * folder link changes only where it still has its old starting value.
 */
return new class extends Migration
{
    private const OLD_FOLDER = 'https://drive.google.com/drive/folders/16PO05krYEDy154TSfq8OYUD5oPQAgURe';

    private const NEW_FOLDER = 'https://drive.google.com/drive/folders/1VbYySULWG9CLiyX9Ag2Ii5DhnRShDT92';

    public function up(): void
    {
        app(DatabaseSeeder::class)->run();
        Setting::where('key', 'downloads_url')->where('value', self::OLD_FOLDER)->update(['value' => self::NEW_FOLDER]);
        SiteContent::forget();
    }

    public function down(): void
    {
        // the lists may have been edited by staff since, so they are left in place
    }
};
