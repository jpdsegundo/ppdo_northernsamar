<?php

namespace Tests\Feature;

use App\Models\ContentItem;
use App\Models\Inquiry;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Route;
use Tests\TestCase;

class AdminTest extends TestCase
{
    use RefreshDatabase;

    protected bool $seed = true;

    private const NEWS = [
        'title' => 'Council meets',
        'summary' => 'Agenda for the quarter.',
        'category' => 'Planning',
        'published_on' => '2026-12-29',
        'link' => '/download-center',
        'image' => null,
        'icon' => 'doc',
        'illustrative' => false,
    ];

    public function test_every_admin_route_except_sign_in_needs_an_account(): void
    {
        $open = 0;
        foreach (Route::getRoutes() as $route) {
            if (! str_starts_with($route->uri(), 'api/admin') || in_array('auth', $route->gatherMiddleware(), true)) {
                continue;
            }
            $this->assertSame('api/admin/session', $route->uri());
            $open++;
        }
        $this->assertSame(2, $open);
        $this->getJson('/api/admin/inquiries')->assertUnauthorized();
        $this->putJson('/api/admin/settings', [])->assertUnauthorized();
    }

    public function test_sign_in_and_sign_out(): void
    {
        $user = User::factory()->create(['password' => 'correct-horse-1']);

        $this->postJson('/api/admin/session', ['email' => $user->email, 'password' => 'wrong'])->assertUnprocessable();
        $this->assertGuest();
        $this->postJson('/api/admin/session', ['email' => $user->email, 'password' => 'correct-horse-1'])
            ->assertOk()
            ->assertExactJson(['user' => ['name' => $user->name, 'email' => $user->email]]);
        $this->assertAuthenticated();
        $this->deleteJson('/api/admin/session')->assertNoContent();
        $this->assertGuest();
    }

    public function test_sign_in_locks_after_five_wrong_passwords(): void
    {
        $user = User::factory()->create(['password' => 'correct-horse-1']);
        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/admin/session', ['email' => $user->email, 'password' => 'wrong']);
        }
        $this->postJson('/api/admin/session', ['email' => $user->email, 'password' => 'correct-horse-1'])
            ->assertJsonPath('errors.email.0', fn ($message) => str_contains($message, 'Too many attempts'));
        $this->assertGuest();
    }

    public function test_staff_can_add_edit_hide_and_delete_content(): void
    {
        $this->actingAs(User::factory()->create());
        $url = '/api/admin/content/news';

        $id = $this->postJson($url, ['published' => true, 'data' => [...self::NEWS, 'extra' => 'x']])
            ->assertCreated()
            ->assertJsonMissingPath('data.extra')
            ->json('id');
        $this->getJson('/api/site')->assertJsonPath('news.0.title', 'Council meets');

        $this->putJson("{$url}/{$id}", ['published' => true, 'data' => [...self::NEWS, 'title' => 'Council met']])->assertOk();
        $this->getJson('/api/site')->assertJsonPath('news.0.title', 'Council met');

        $this->putJson("{$url}/{$id}", ['published' => false, 'data' => self::NEWS])->assertOk();
        $this->getJson('/api/site')->assertJsonCount(3, 'news');

        $this->deleteJson("{$url}/{$id}")->assertNoContent();
        $this->assertDatabaseMissing('content_items', ['id' => $id]);
    }

    public function test_unsafe_links_are_refused(): void
    {
        $this->actingAs(User::factory()->create());
        foreach (['javascript:alert(1)', '//evil.example', 'data:text/html,x', 'http://plain.example'] as $link) {
            $this->postJson('/api/admin/content/news', ['published' => true, 'data' => [...self::NEWS, 'link' => $link]])
                ->assertJsonValidationErrors('data.link');
        }
    }

    public function test_an_item_cannot_be_changed_through_another_list(): void
    {
        $this->actingAs(User::factory()->create());
        $service = ContentItem::where('type', 'services')->first();

        $this->deleteJson("/api/admin/content/news/{$service->id}")->assertNotFound();
        $this->getJson('/api/admin/content/users')->assertNotFound();
    }

    public function test_lists_can_be_reordered(): void
    {
        $this->actingAs(User::factory()->create());
        $ids = ContentItem::where('type', 'services')->orderBy('position')->pluck('id')->reverse()->values()->all();

        $this->putJson('/api/admin/content/services/order', ['ids' => $ids])->assertNoContent();
        $this->assertSame($ids, array_column($this->getJson('/api/site')->json('services'), 'id'));
        $this->putJson('/api/admin/content/services/order', ['ids' => array_slice($ids, 1)])->assertUnprocessable();
    }

    public function test_settings_reach_the_site(): void
    {
        $this->actingAs(User::factory()->create());
        $settings = $this->getJson('/api/admin/settings')->json();

        $this->putJson('/api/admin/settings', [...$settings, 'office_hours' => 'Weekdays'])->assertOk();
        $this->getJson('/api/site')->assertJsonPath('settings.office_hours', 'Weekdays');
        $this->putJson('/api/admin/settings', [...$settings, 'contact_email' => 'nope'])->assertJsonValidationErrors('contact_email');
    }

    public function test_staff_can_find_update_and_delete_requests(): void
    {
        $this->actingAs(User::factory()->create());
        $inquiry = Inquiry::create([
            'name' => 'Ana', 'email' => 'ana@example.com', 'type' => 'Data request', 'message' => '100% of barangays', 'consented_at' => now(),
        ]);

        $this->getJson('/api/admin/inquiries?search=100%25&status=new')->assertJsonPath('total', 1);
        $this->getJson('/api/admin/inquiries?search=nobody')->assertJsonPath('total', 0);
        $this->putJson("/api/admin/inquiries/{$inquiry->id}", ['status' => 'closed', 'staff_note' => 'Sent'])->assertOk();
        $this->assertSame('closed', $inquiry->fresh()->status);
        $this->deleteJson("/api/admin/inquiries/{$inquiry->id}")->assertNoContent();
        $this->assertSame(0, Inquiry::count());
    }

    public function test_staff_command_refuses_weak_passwords(): void
    {
        $this->artisan('ppdo:staff', ['email' => 'staff@example.com', '--name' => 'Staff'])
            ->expectsQuestion('Password (at least 12 characters, with letters and numbers)', 'short')
            ->assertFailed();
        $this->artisan('ppdo:staff', ['email' => 'staff@example.com', '--name' => 'Staff'])
            ->expectsQuestion('Password (at least 12 characters, with letters and numbers)', 'long-enough-123')
            ->assertSuccessful();
        $this->assertDatabaseHas('users', ['email' => 'staff@example.com']);
    }
}
