<?php

namespace App\Http\Controllers;

use App\Support\SiteContent;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\File;

class PageController extends Controller
{
    private const EMBEDS = [
        'cbms' => 'Northern Samar CBMS Dashboard',
        'mpi' => 'Northern Samar Provincial MPI Dashboard',
        'land-use' => 'Northern Samar Land Use Map',
        'hazard' => 'Northern Samar Hazard Map',
        'environmental' => 'Northern Samar Environmental Map',
    ];

    /** Titles and descriptions are shared with the React app through one file. */
    private function pages(): array
    {
        return File::json(resource_path('js/data/pages.json'));
    }

    /** Every public address answers with the same shell; React Router draws the page. */
    public function site(Request $request): Response
    {
        $path = '/'.trim($request->path(), '/');
        $page = $this->pages()[$path] ?? null;

        return response()->view('site', [
            'title' => $page['title'] ?? 'Page not found · PPDO Northern Samar',
            'description' => $page['description'] ?? 'Provincial Planning and Development Office of Northern Samar.',
            'path' => $path,
            'content' => SiteContent::get(),
        ], $page ? 200 : 404);
    }

    public function embed(string $name): Response
    {
        abort_unless(isset(self::EMBEDS[$name]), 404);

        return response()->view('embed', ['name' => $name, 'title' => self::EMBEDS[$name]]);
    }

    public function content(): JsonResponse
    {
        return response()->json(SiteContent::get())->header('Cache-Control', 'public, max-age=60');
    }

    public function sitemap(): Response
    {
        return response()
            ->view('sitemap', ['paths' => array_keys($this->pages())])
            ->header('Content-Type', 'application/xml');
    }

    public function robots(): Response
    {
        $lines = app()->isProduction()
            ? ['User-agent: *', 'Disallow: /admin', 'Disallow: /embed', '', 'Sitemap: '.url('/sitemap.xml')]
            : ['User-agent: *', 'Disallow: /'];

        return response(implode("\n", $lines)."\n")->header('Content-Type', 'text/plain');
    }
}
