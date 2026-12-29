<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Vite;
use Symfony\Component\HttpFoundation\Response;

class SecurityHeaders
{
    /** Hosts of the map tiles used by resources/js/engines, and the photos of Facebook posts. */
    private const IMAGE_HOSTS = [
        'https://tile.openstreetmap.org',
        'https://*.tile.openstreetmap.org',
        'https://*.tile.openstreetmap.fr',
        'https://server.arcgisonline.com',
        'https://*.basemaps.cartocdn.com',
        'https://*.fbcdn.net',
    ];

    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);
        $headers = [
            'X-Content-Type-Options' => 'nosniff',
            'X-Frame-Options' => 'SAMEORIGIN',
            'Referrer-Policy' => 'strict-origin-when-cross-origin',
            'Permissions-Policy' => 'camera=(), microphone=(), geolocation=()',
        ];
        // the Vite development server loads scripts from another port, so the policy applies to built assets only
        if (! Vite::isRunningHot()) {
            $headers['Content-Security-Policy'] = $this->policy();
        }
        if ($request->isSecure() && app()->isProduction()) {
            $headers['Strict-Transport-Security'] = 'max-age=31536000';
        }
        foreach ($headers as $name => $value) {
            $response->headers->set($name, $value);
        }

        return $response;
    }

    private function policy(): string
    {
        $images = implode(' ', self::IMAGE_HOSTS);

        return implode('; ', [
            "default-src 'self'",
            "script-src 'self'",
            "style-src 'self' 'unsafe-inline'", // the map and chart engines set style attributes
            "img-src 'self' data: blob: {$images}",
            "font-src 'self'",
            "connect-src 'self' https://api.open-meteo.com",
            "frame-src 'self'",
            "frame-ancestors 'self'",
            "form-action 'self'",
            "base-uri 'self'",
            "object-src 'none'",
        ]);
    }
}
