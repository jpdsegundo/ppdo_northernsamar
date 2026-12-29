<?php

namespace App\Models;

use App\Support\SiteContent;
use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    protected $primaryKey = 'key';

    protected $keyType = 'string';

    public $incrementing = false;

    protected $fillable = ['key', 'value'];

    protected static function booted(): void
    {
        static::saved(fn () => SiteContent::forget());
        static::deleted(fn () => SiteContent::forget());
    }
}
