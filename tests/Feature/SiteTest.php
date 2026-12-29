<?php

namespace Tests\Feature;

use App\Models\ContentItem;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class SiteTest extends TestCase
{
    use RefreshDatabase;

    protected bool $seed = true;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
    }

    public function test_every_page_answers_with_its_own_title(): void
    {
        foreach (File::json(resource_path('js/data/pages.json')) as $path => $page) {
            $this->get($path)->assertOk()->assertSee('<title>'.e($page['title']).'</title>', false);
        }
    }

    public function test_unknown_addresses_are_404(): void
    {
        $this->get('/no-such-page')->assertNotFound();
        $this->get('/embed/no-such-map')->assertNotFound();
        $this->get('/data/missing.json')->assertNotFound();
        $this->getJson('/api/no-such-thing')->assertNotFound();
    }

    public function test_embeds_load(): void
    {
        foreach (['cbms', 'mpi', 'land-use', 'hazard', 'environmental'] as $name) {
            $this->get("/embed/{$name}")->assertOk();
        }
    }

    public function test_security_headers_are_sent(): void
    {
        $response = $this->get('/')
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('X-Frame-Options', 'SAMEORIGIN');
        $policy = $response->headers->get('Content-Security-Policy');

        $this->assertStringContainsString("script-src 'self';", $policy);
        $this->assertStringNotContainsString('unsafe-eval', $policy);
    }

    public function test_site_content_has_every_list_and_hides_unpublished_items(): void
    {
        ContentItem::where('type', 'services')->first()->update(['published' => false]);

        $this->getJson('/api/site')
            ->assertOk()
            ->assertJsonPath('settings.contact_phone', '(055) 500 1098')
            ->assertJsonCount(4, 'services')
            ->assertJsonCount(4, 'stats')
            ->assertJsonCount(4, 'priorities')
            ->assertJsonCount(8, 'resources')
            ->assertJsonCount(3, 'news')
            ->assertJsonCount(5, 'inquiry_types');
    }

    public function test_content_printed_into_the_page_cannot_close_its_script_tag(): void
    {
        ContentItem::where('type', 'news')->first()->update([
            'data' => ['title' => '</script><script>alert(1)</script>', 'published_on' => '2026-12-01'],
        ]);

        $this->get('/')->assertOk()->assertDontSee('<script>alert(1)</script>', false);
    }

    public function test_seeding_twice_adds_nothing(): void
    {
        $before = ContentItem::count();
        $this->seed();

        $this->assertSame($before, ContentItem::count());
    }

    public function test_search_engines_are_kept_out_until_production(): void
    {
        $this->get('/robots.txt')->assertOk()->assertSee("Disallow: /\n", false);
        $this->get('/sitemap.xml')->assertOk()->assertSee('/development-plans');
    }

    public function test_facebook_posts_are_empty_without_a_token(): void
    {
        Http::fake();
        $this->getJson('/api/facebook-posts')->assertOk()->assertJsonPath('posts', []);
        Http::assertNothingSent();
    }

    public function test_facebook_posts_are_fetched_once_and_cached(): void
    {
        config(['services.facebook.page_id' => '1', 'services.facebook.token' => 'secret']);
        Http::fake(['graph.facebook.com/*' => Http::response(['data' => [
            ['message' => 'Hello', 'created_time' => '2026-12-01T00:00:00+0000', 'permalink_url' => 'https://www.facebook.com/1'],
            ['message' => 'No link'],
        ]])]);

        $this->getJson('/api/facebook-posts')->assertJsonCount(1, 'posts')->assertJsonPath('posts.0.message', 'Hello');
        $this->getJson('/api/facebook-posts')->assertJsonCount(1, 'posts');
        Http::assertSentCount(1);
        Http::assertSent(fn ($request) => ! str_contains($request->url(), 'secret'));
    }

    public function test_facebook_being_down_does_not_break_the_site(): void
    {
        config(['services.facebook.page_id' => '1', 'services.facebook.token' => 'secret']);
        Http::fake(fn () => throw new ConnectionException('timeout'));

        $this->getJson('/api/facebook-posts')->assertOk()->assertJsonPath('posts', []);
    }
}
