<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Inquiry extends Model
{
    public const STATUSES = ['new', 'in_progress', 'closed'];

    protected $fillable = ['name', 'email', 'organization', 'type', 'message', 'status', 'staff_note', 'consented_at'];

    protected function casts(): array
    {
        return ['consented_at' => 'datetime'];
    }

    protected static function booted(): void
    {
        static::creating(function (Inquiry $inquiry) {
            $inquiry->ref ??= self::newReference();
        });
    }

    /** PPDO-YYMMDD-XXXXXX, without letters and digits that are easy to misread. */
    public static function newReference(): string
    {
        do {
            $code = collect(range(1, 6))->map(fn () => '23456789ABCDEFGHJKMNPQRSTVWXYZ'[random_int(0, 29)])->implode('');
            $ref = sprintf('PPDO-%s-%s', now()->format('ymd'), Str::upper($code));
        } while (self::where('ref', $ref)->exists());

        return $ref;
    }
}
