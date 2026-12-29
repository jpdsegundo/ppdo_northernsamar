<?php

namespace Tests\Feature\Site;

use App\Models\Resource;
use Database\Seeders\SiteContentSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DownloadCenterTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_lists_the_same_documents_as_the_home_page(): void
    {
        $this->seed(SiteContentSeeder::class);
        $published = Resource::query()->published()->pluck('id')->all();

        $home = $this->get('/')->viewData('page')['props']['resources'];

        $this->get('/downloads')
            ->assertOk()
            ->assertSee('<title>Download center · PPDO Northern Samar</title>', false)
            ->assertSee('/css/site.css', false)
            ->assertInertia(fn (Assert $page) => $page
                ->component('downloads')
                ->has('resources', count($published))
                ->where('resources', $home)
                ->has('settings.downloads_url'));
    }

    public function test_hidden_documents_and_private_file_paths_stay_out(): void
    {
        $this->seed(SiteContentSeeder::class);
        $hidden = Resource::query()->first();
        $hidden->update(['active' => false]);
        $withFile = Resource::query()->where('active', true)->first();
        $withFile->forceFill(['file_path' => 'resources/secret.pdf', 'file_name' => 'Plan.pdf', 'file_size' => 2048])->save();

        $response = $this->get('/downloads');

        $response->assertDontSee('resources/secret.pdf', false);
        $response->assertInertia(fn (Assert $page) => $page
            ->where('resources', fn ($list) => collect($list)->pluck('id')->doesntContain($hidden->id))
            ->where('resources', fn ($list) => collect($list)->firstWhere('id', $withFile->id)['url'] === route('resources.download', $withFile)));
    }
}
