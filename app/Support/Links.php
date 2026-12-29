<?php

namespace App\Support;

use Closure;

/** Validation for links typed by staff: a page of this site or an https address, never javascript: or data:. */
class Links
{
    public static function rule(): Closure
    {
        return function (string $attribute, mixed $value, Closure $fail) {
            if (! preg_match('#^(https://[^\s"\'<>]+|/(?!/)[^\s"\'<>]*)$#i', (string) $value)) {
                $fail('Use a full address that starts with https:// or a path on this site that starts with /.');
            }
        };
    }
}
