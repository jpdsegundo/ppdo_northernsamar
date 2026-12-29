<?php

namespace Tests\Feature;

use App\Models\ContentItem;
use App\Models\Setting;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use Tests\TestCase;

/**
 * A new install runs only the migrations (composer setup, or migrate on the server). These tests do not seed,
 * so they catch the home page losing its services, agenda directions, figures and updates.
 */
class FreshInstallTest extends TestCase
{
    use RefreshDatabase;

    public function test_migrating_alone_gives_the_home_page_its_starting_content(): void
    {
        $this->getJson('/api/site')
            ->assertOk()
            ->assertJsonCount(5, 'services')
            ->assertJsonCount(4, 'priorities')
            ->assertJsonCount(4, 'stats')
            ->assertJsonCount(8, 'resources')
            ->assertJsonCount(3, 'news')
            ->assertJsonCount(16, 'plans')
            ->assertJsonCount(27, 'orders')
            ->assertJsonPath('services.0.title', 'Provincial GIS and maps')
            ->assertJsonPath('priorities.0.title', 'Healthy, resilient communities')
            ->assertJsonPath('settings.contact_phone', '(055) 500 1098');
    }

    public function test_the_home_page_carries_the_services_and_agenda_directions(): void
    {
        $this->get('/')
            ->assertOk()
            ->assertSee('Provincial GIS and maps')
            ->assertSee('Climate smart development');
    }

    public function test_seeding_after_migrating_adds_nothing(): void
    {
        $before = ContentItem::count();
        Artisan::call('db:seed', ['--force' => true]);

        $this->assertSame($before, ContentItem::count());
    }

    public function test_starting_content_never_overwrites_what_staff_changed(): void
    {
        ContentItem::where('type', 'services')->delete();
        ContentItem::create(['type' => 'services', 'position' => 1, 'published' => true, 'data' => ['title' => 'Our own service']]);
        Setting::where('key', 'contact_phone')->update(['value' => '0917 000 0000']);

        Artisan::call('db:seed', ['--force' => true]);

        $this->getJson('/api/site')
            ->assertJsonCount(1, 'services')
            ->assertJsonPath('services.0.title', 'Our own service')
            ->assertJsonPath('settings.contact_phone', '0917 000 0000');
    }
}
