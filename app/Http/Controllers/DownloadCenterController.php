<?php

namespace App\Http\Controllers;

use App\Models\Resource;
use App\Models\Setting;
use App\Support\SiteCatalog;
use Inertia\Inertia;
use Inertia\Response;

class DownloadCenterController extends Controller
{
    /**
     * The PPDO download center: every published plan, publication, map and form,
     * the same records as the "Plans and publications" section of the home page.
     */
    public function __invoke(): Response
    {
        $settings = array_intersect_key(Setting::allValues(), array_flip(SiteCatalog::PUBLIC_SETTINGS));

        return Inertia::render('downloads', [
            'settings' => array_merge(array_fill_keys(SiteCatalog::PUBLIC_SETTINGS, ''), $settings),
            'resources' => Resource::query()->published()->get()->map->toPublicArray(),
        ])->withViewData([
            'title' => 'Download center · PPDO Northern Samar',
            'description' => 'Development plans, statistics, maps and forms from the Provincial Planning and Development Office of Northern Samar.',
        ]);
    }
}
