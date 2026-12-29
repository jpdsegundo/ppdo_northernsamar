<?php

namespace Database\Seeders;

use App\Models\ContentItem;
use App\Models\Setting;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;

/** Starting content, carried over from the site preview. Lists that already have entries are left alone. */
class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        foreach ($this->settings() as $key => $value) {
            Setting::firstOrCreate(['key' => $key], ['value' => $value]);
        }
        foreach ($this->content() as $type => $items) {
            if (ContentItem::where('type', $type)->exists()) {
                continue;
            }
            foreach ($items as $i => $data) {
                ContentItem::create(['type' => $type, 'position' => $i + 1, 'published' => true, 'data' => $data]);
            }
        }
    }

    private function settings(): array
    {
        return [
            'office_address' => '2nd Floor, Center Bldg., Provincial Capitol, Brgy. Dalakit, Catarman, Northern Samar',
            'contact_phone' => '(055) 500 1098',
            'contact_email' => 'ppdo_northernsamar@yahoo.com',
            'contact_email_alt' => 'ppdo.northernsamar@gmail.com',
            'office_hours' => 'Monday to Friday, 8:00 AM – 5:00 PM',
            'downloads_url' => 'https://drive.google.com/drive/folders/1VbYySULWG9CLiyX9Ag2Ii5DhnRShDT92',
            'stats_note' => 'Population: 2024 Census of Population (POPCEN), Philippine Statistics Authority, declared official by Proclamation No. 973 (July 2025). It is the latest PSA count for the province.',
            'privacy_notice' => '',
            'footer_note' => '',
        ];
    }

    private function content(): array
    {
        $row = fn (array $keys) => fn (array $values) => array_combine($keys, $values);

        return [
            'stats' => array_map($row(['label', 'value', 'decimals', 'bar', 'unit']), [
                ['People, 2024 Census (PSA)', 645789, 0, 100, ''],
                ['Municipalities', 24, 0, 60, ''],
                ['Barangays', 569, 0, 80, ''],
                ['Land area', 3692.93, 2, 70, 'km²'],
            ]),
            'services' => array_map($row(['icon', 'title', 'description', 'link', 'link_label', 'featured']), [
                ['map', 'Provincial GIS and maps', 'Administrative boundaries, land use, hazard layers and other spatial references for planners, agencies and investors. Explore the interactive land use, hazard and environmental maps.', '/land-use-map', 'Open the map', true],
                ['doc', 'Development plans', 'The Provincial Development and Physical Framework Plan, investment programs and sector plans.', '/development-plans', 'See the plans', false],
                ['chart', 'Statistics and CBMS', 'Socioeconomic profile and community based monitoring data for targeted programs.', '/cbms-portal', 'View the numbers', false],
                ['users', 'Help for municipal planners', 'Technical assistance on comprehensive development plans, land use plans and project proposals.', '/#contact', 'Ask for help', false],
                ['clock', 'Project monitoring', 'Tracking provincial projects from approval to completion so results stay visible.', '/project-monitoring', 'Track the projects', false],
            ]),
            'priorities' => array_map($row(['icon', 'title', 'description', 'points']), [
                ['heart', 'Healthy, resilient communities', 'Health care, schools and social services that reach every barangay.', ['Access to services', 'Learning outcomes', 'Social protection']],
                ['waves', 'Climate smart development', 'Risk informed plans that protect coasts, rivers, forests and the people near them.', ['Hazard mapping', 'Ecosystem protection', 'Disaster preparedness']],
                ['sprout', 'Secure livelihoods', 'Farming, fishing, tourism and enterprise that keep income and food on the table.', ['Agriculture and fisheries', 'Tourism around Biri', 'Local enterprise']],
                ['network', 'Connected governance', 'Open data, digital services and real consultation with the public.', ['Transparency', 'Digital inclusion', 'Public participation']],
            ]),
            'plans' => File::json(database_path('data/plans.json')),
            'orders' => File::json(database_path('data/orders.json')),
            'resources' => array_map($row(['category', 'title', 'description', 'status', 'url', 'size_mb', 'cover']), [
                ['Development Plans', 'Provincial Development Investment Program', 'Priority programs and projects with indicative budgets.', 'Sample record', null, null, null],
                ['Statistics', 'Socioeconomic Profile of Northern Samar', 'Population, economy, services and infrastructure in one profile.', '2023 Provincial Profile', 'https://drive.google.com/file/d/1zG0SOILsRZDNsQQytnqCPDsP-8ZFBtkp/view', 7.7, '/img/plans/provincial-profile-2023.webp'],
                ['Statistics', 'CBMS provincial summary tables', 'Community based monitoring indicators by municipality.', 'Sample record', null, null, null],
                ['Maps', 'Provincial land use map', 'Existing and proposed land use across the 24 municipalities.', 'Sample record', null, null, null],
                ['Maps', 'Multi hazard susceptibility maps', 'Flood, landslide and storm surge references for planning.', 'Sample record', null, null, null],
                ['Executive Orders and Resolutions', 'Executive Orders and Resolutions', 'Executive orders and council resolutions on provincial plans.', 'Sample record', null, null, null],
                ['Forms', 'Data request form', 'Ask PPDO for datasets, maps or statistical tables.', 'Sample record', null, null, null],
                ['Forms', 'Technical assistance request form', 'Request support for local plans and project proposals.', 'Sample record', null, null, null],
            ]),
            'news' => array_map($row(['category', 'title', 'summary', 'link', 'image', 'icon', 'illustrative', 'published_on']), [
                ['Planning', 'Work begins on the Provincial Development Plan 2027 to 2033', 'A province wide effort to turn development goals into measurable results, with consultations across all 24 municipalities.', '/#library', '/img/photos/river.webp', 'doc', false, '2026-11-15'],
                ['Topic', 'Building climate resilience into local plans', 'How hazard data shapes where and how the province invests.', '/#agenda', '/img/photos/magsapad.webp', 'waves', true, '2026-11-01'],
                ['Topic', 'Opening up planning data and maps', 'Making spatial information easier for everyone to find and use.', '/#map', '/img/photos/sunset.webp', 'map', true, '2026-10-20'],
            ]),
        ];
    }
}
