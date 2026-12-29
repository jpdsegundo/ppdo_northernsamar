<?php

namespace App\Support;

use App\Models\ContentItem;
use App\Models\Setting;
use Illuminate\Support\Facades\Cache;

/** Everything the public pages read from the database, cached until staff change something. */
class SiteContent
{
    private const CACHE_KEY = 'site-content';

    public static function get(): array
    {
        return Cache::rememberForever(self::CACHE_KEY, fn () => self::build());
    }

    public static function forget(): void
    {
        Cache::forget(self::CACHE_KEY);
    }

    private static function build(): array
    {
        $items = ContentItem::where('published', true)->orderBy('position')->orderBy('id')->get()->groupBy('type');
        $saved = Setting::pluck('value', 'key');

        $content = [
            'settings' => collect(config('content.settings'))->map(fn ($field, $key) => $saved[$key] ?? '')->all(),
            'inquiry_types' => config('content.inquiry_types'),
        ];
        foreach (array_keys(config('content.types')) as $type) {
            $content[$type] = collect($items[$type] ?? [])
                ->map(fn (ContentItem $item) => ['id' => $item->id, ...$item->data])
                ->values()
                ->all();
        }
        // newest news first; the other lists keep the order staff gave them
        $content['news'] = collect($content['news'])->sortByDesc('published_on')->values()->all();

        return $content;
    }
}
