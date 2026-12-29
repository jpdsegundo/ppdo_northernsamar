<!DOCTYPE html>
<html lang="en" class="motion">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <meta name="theme-color" content="#1B365D">
    <title>{{ $title }}</title>
    <meta name="description" content="{{ $description }}">
    <link rel="canonical" href="{{ url($path) }}">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="PPDO Northern Samar">
    <meta property="og:title" content="{{ $title }}">
    <meta property="og:description" content="{{ $description }}">
    <meta property="og:url" content="{{ url($path) }}">
    <meta property="og:image" content="{{ asset('img/photos/hero-brand.webp') }}">
    <meta name="twitter:card" content="summary_large_image">
    <link rel="icon" type="image/png" href="{{ asset('img/brand/favicon.png') }}">
    {{-- data only, never executed; read by components/SiteProvider.jsx --}}
    <script type="application/json" id="site-content">{!! json_encode($content, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR) !!}</script>
    @viteReactRefresh
    @vite('resources/js/app.jsx')
</head>
<body>
    <div id="app"></div>
    <noscript>
        <p>This site needs JavaScript. PPDO Northern Samar: {{ $content['settings']['office_address'] }}, {{ $content['settings']['contact_phone'] }}, {{ $content['settings']['contact_email'] }}.</p>
    </noscript>
</body>
</html>
