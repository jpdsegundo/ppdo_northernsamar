<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

/** Latest posts of the PPDO Facebook page for the Updates section. Set FB_PAGE_ID and FB_PAGE_TOKEN in .env. */
class FacebookPostsController extends Controller
{
    private const CACHE_KEY = 'facebook-posts';

    public function __invoke(): JsonResponse
    {
        $page = config('services.facebook');
        $posts = blank($page['page_id']) || blank($page['token']) ? [] : $this->posts($page);

        return response()
            ->json(['page_url' => $page['page_url'], 'posts' => $posts])
            ->header('Cache-Control', 'public, max-age=300');
    }

    private function posts(array $page): array
    {
        $cached = Cache::get(self::CACHE_KEY);
        if ($cached !== null) {
            return $cached;
        }
        $posts = $this->fetch($page);
        // keep good answers for 15 minutes; after a failure try again in one minute
        Cache::put(self::CACHE_KEY, $posts ?? [], $posts === null ? 60 : 900);

        return $posts ?? [];
    }

    private function fetch(array $page): ?array
    {
        try {
            $response = Http::timeout(8)
                ->withToken($page['token'])
                ->get("https://graph.facebook.com/{$page['version']}/{$page['page_id']}/posts", [
                    'fields' => 'message,created_time,full_picture,permalink_url',
                    'limit' => 6,
                ])
                ->throw();
        } catch (Throwable $e) {
            Log::warning('Facebook posts request failed', ['reason' => $e::class, 'code' => $e->getCode()]);

            return null;
        }

        return collect($response->json('data', []))
            ->filter(fn ($post) => filled($post['permalink_url'] ?? null))
            ->map(fn ($post) => [
                'message' => $post['message'] ?? '',
                'created_time' => $post['created_time'] ?? null,
                'image' => $post['full_picture'] ?? null,
                'link' => $post['permalink_url'],
            ])
            ->values()
            ->all();
    }
}
