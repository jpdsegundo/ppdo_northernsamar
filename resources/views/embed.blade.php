<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex">
    <title>{{ $title }}</title>
    <link rel="icon" type="image/png" href="{{ asset('img/brand/favicon.png') }}">
    @viteReactRefresh
    @vite("resources/js/embed/{$name}.jsx")
</head>
<body>
    <div id="app"></div>
    <noscript><p>{{ $title }} needs JavaScript.</p></noscript>
</body>
</html>
