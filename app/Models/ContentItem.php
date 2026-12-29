<?php

namespace App\Models;

use App\Support\SiteContent;
use Illuminate\Database\Eloquent\Model;

/** One entry of a list described in config/content.php, such as a service or a news card. */
class ContentItem extends Model
{
    protected $fillable = ['type', 'position', 'published', 'data'];

    protected function casts(): array
    {
        return ['published' => 'boolean', 'data' => 'array'];
    }

    protected static function booted(): void
    {
        static::saved(fn () => SiteContent::forget());
        static::deleted(fn () => SiteContent::forget());
    }
}
