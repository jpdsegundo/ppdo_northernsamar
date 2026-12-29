<?php

namespace Tests\Feature;

use App\Models\ContentItem;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\File;
use Tests\TestCase;

/** Development plans and executive orders are edited by staff, not in the code. */
class PlansAndOrdersTest extends TestCase
{
    use RefreshDatabase;

    private const FILE = 'https://drive.google.com/file/d/abc123/view';

    private function plan(array $changes = []): array
    {
        return ['published' => true, 'data' => [
            'title' => 'Annual Investment Program', 'short' => 'AIP', 'subtitle' => null, 'sector' => 'investment',
            'start' => 2028, 'end' => 2028, 'file' => self::FILE, 'size_mb' => 1.2, 'pages' => null,
            'summary' => 'Programs for the year.', 'focus' => ['Budget'], 'prepared_by' => null, 'cover' => null,
            'align_health' => '1', 'align_climate' => '0', 'align_livelihoods' => '2', 'align_governance' => '1',
            'featured' => false, ...$changes,
        ]];
    }

    public function test_staff_can_add_a_plan(): void
    {
        $this->actingAs(User::factory()->create());

        $this->postJson('/api/admin/content/plans', $this->plan())->assertCreated();
        $this->getJson('/api/site')
            ->assertJsonCount(17, 'plans')
            ->assertJsonPath('plans.0.start', 2028)
            ->assertJsonPath('plans.1.short', 'PDPFP');
    }

    public function test_a_plan_with_mistakes_is_refused(): void
    {
        $this->actingAs(User::factory()->create());
        $mistakes = ['sector' => 'unknown', 'end' => 2027, 'file' => 'javascript:alert(1)', 'align_health' => '3', 'title' => ''];

        foreach ($mistakes as $field => $value) {
            $this->postJson('/api/admin/content/plans', $this->plan([$field => $value]))->assertJsonValidationErrors("data.{$field}");
        }
        $this->getJson('/api/site')->assertJsonCount(16, 'plans');
    }

    public function test_a_new_order_goes_to_the_top_of_the_list(): void
    {
        $this->actingAs(User::factory()->create());
        $order = ['number' => '26-01-01', 'year' => 2026, 'title' => 'Creating a committee', 'file' => self::FILE, 'size_mb' => null];

        $this->postJson('/api/admin/content/orders', ['published' => true, 'data' => $order])->assertCreated();
        $this->getJson('/api/site')->assertJsonCount(28, 'orders')->assertJsonPath('orders.0.number', '26-01-01');
    }

    public function test_the_starting_records_pass_the_same_rules_as_the_forms(): void
    {
        $this->actingAs(User::factory()->create());
        foreach (['plans', 'orders'] as $type) {
            foreach (File::json(database_path("data/{$type}.json")) as $data) {
                $this->postJson("/api/admin/content/{$type}", ['published' => true, 'data' => $data])->assertCreated();
            }
        }
    }

    public function test_collections_match_the_site(): void
    {
        $site = array_column(File::json(public_path('data/plans/plans.json'))['sectors'], 'label', 'key');

        $this->assertSame($site, config('content.types.plans.fields.sector.3'));
    }

    public function test_an_existing_database_gets_the_lists_and_keeps_its_own_folder_link(): void
    {
        $migration = require database_path('migrations/2026_12_29_000004_move_plans_and_orders_to_the_database.php');
        ContentItem::whereIn('type', ['plans', 'orders'])->delete();
        Setting::where('key', 'downloads_url')->update(['value' => 'https://drive.google.com/drive/folders/16PO05krYEDy154TSfq8OYUD5oPQAgURe']);
        $migration->up();
        $this->getJson('/api/site')
            ->assertJsonCount(16, 'plans')
            ->assertJsonCount(27, 'orders')
            ->assertJsonPath('settings.downloads_url', 'https://drive.google.com/drive/folders/1VbYySULWG9CLiyX9Ag2Ii5DhnRShDT92');

        Setting::where('key', 'downloads_url')->update(['value' => 'https://example.gov.ph/files']);
        $migration->up();
        $this->assertSame('https://example.gov.ph/files', Setting::where('key', 'downloads_url')->value('value'));
        $this->assertSame(16, ContentItem::where('type', 'plans')->count());
    }
}
