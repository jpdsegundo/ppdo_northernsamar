<?php

/*
 * Lists that staff can edit in the admin panel. Each field is [label, input type, validation rules, options],
 * where options (value => label) are only for "select" fields. "newest_first" puts new entries at the top of a list.
 * The admin forms, the server validation and the public API all read this one description.
 */
$icons = 'map,doc,chart,users,clock,pulse,download,hands,heart,waves,sprout,leaf,wheat,network,book,seal,form,pin,mail,phone';

// the same keys as "sectors" in public/data/plans/plans.json, which adds their colours
$collections = [
    'framework' => 'Framework plan',
    'investment' => 'Investment programs',
    'environment' => 'Environment & resilience',
    'economic' => 'Economic',
    'infrastructure' => 'Infrastructure',
    'social' => 'Social',
    'institutional' => 'Institutional',
    'reference' => 'Reference',
];
$support = fn (string $priority) => [
    "Supports: {$priority}", 'select', ['required', 'in:0,1,2'], ['0' => 'No', '1' => 'Supporting', '2' => 'Primary'],
];

return [
    'icons' => explode(',', $icons),

    'inquiry_types' => [
        'Data request',
        'Technical assistance',
        'Consultation or meeting',
        'Partnership',
        'Something else',
    ],

    'types' => [
        'news' => [
            'label' => 'Updates',
            'fields' => [
                'title' => ['Title', 'text', ['required', 'string', 'max:200']],
                'summary' => ['Summary', 'textarea', ['required', 'string', 'max:600']],
                'category' => ['Category', 'text', ['required', 'string', 'max:40']],
                'published_on' => ['Date', 'date', ['required', 'date_format:Y-m-d']],
                'link' => ['Link', 'link', ['nullable', 'string', 'max:500']],
                'image' => ['Image path or address', 'link', ['nullable', 'string', 'max:500']],
                'icon' => ['Icon (used without an image)', 'icon', ['nullable', 'in:'.$icons]],
                'illustrative' => ['Editorial topic, not a report of a completed activity', 'checkbox', ['boolean']],
            ],
        ],
        'plans' => [
            'label' => 'Development plans',
            'newest_first' => true,
            'fields' => [
                'title' => ['Title', 'text', ['required', 'string', 'max:200']],
                'short' => ['Short name, such as AIP', 'text', ['required', 'string', 'max:20']],
                'subtitle' => ['Subtitle', 'text', ['nullable', 'string', 'max:200']],
                'sector' => ['Collection', 'select', ['required', 'in:'.implode(',', array_keys($collections))], $collections],
                'start' => ['First year', 'number', ['required', 'integer', 'between:1990,2100']],
                'end' => ['Last year (the same year for a one-year plan)', 'number', ['required', 'integer', 'between:1990,2100', 'gte:data.start']],
                'file' => ['File link from Google Drive', 'link', ['required', 'string', 'max:500']],
                'size_mb' => ['File size in MB', 'number', ['required', 'numeric', 'min:0', 'max:5000']],
                'pages' => ['Number of pages', 'number', ['nullable', 'integer', 'min:0', 'max:10000']],
                'summary' => ['Summary', 'textarea', ['required', 'string', 'max:1000']],
                'focus' => ['Topics covered, one per line', 'lines', ['array', 'max:12']],
                'prepared_by' => ['Prepared by', 'text', ['nullable', 'string', 'max:200']],
                'cover' => ['Cover image path (leave empty for a drawn cover)', 'link', ['nullable', 'string', 'max:500']],
                'align_health' => $support('Healthy & Resilient Communities'),
                'align_climate' => $support('Climate-Smart Development'),
                'align_livelihoods' => $support('Inclusive & Secure Livelihoods'),
                'align_governance' => $support('Connected & Participatory Governance'),
                'featured' => ['Show at the top of the Development Plans page', 'checkbox', ['boolean']],
            ],
        ],
        'orders' => [
            'label' => 'Executive orders',
            'newest_first' => true,
            'fields' => [
                'number' => ['Order number, such as 25-07-13', 'text', ['nullable', 'string', 'max:40']],
                'year' => ['Year', 'number', ['required', 'integer', 'between:1990,2100']],
                'title' => ['Title', 'text', ['required', 'string', 'max:300']],
                'file' => ['File link from Google Drive (signed copy)', 'link', ['required', 'string', 'max:500']],
                'size_mb' => ['File size in MB', 'number', ['nullable', 'numeric', 'min:0', 'max:5000']],
            ],
        ],
        'resources' => [
            'label' => 'Library documents',
            'fields' => [
                'title' => ['Title', 'text', ['required', 'string', 'max:200']],
                'category' => ['Category', 'text', ['required', 'string', 'max:60']],
                'description' => ['Description', 'textarea', ['required', 'string', 'max:600']],
                'status' => ['Label (year, edition or status)', 'text', ['nullable', 'string', 'max:60']],
                'url' => ['File link', 'link', ['nullable', 'string', 'max:500']],
                'size_mb' => ['File size in MB', 'number', ['nullable', 'numeric', 'min:0', 'max:5000']],
                'cover' => ['Cover image path', 'link', ['nullable', 'string', 'max:500']],
            ],
        ],
        'services' => [
            'label' => 'Services',
            'fields' => [
                'title' => ['Title', 'text', ['required', 'string', 'max:120']],
                'description' => ['Description', 'textarea', ['required', 'string', 'max:400']],
                'icon' => ['Icon', 'icon', ['required', 'in:'.$icons]],
                'link' => ['Link', 'link', ['required', 'string', 'max:500']],
                'link_label' => ['Link text', 'text', ['nullable', 'string', 'max:60']],
                'featured' => ['Wide card', 'checkbox', ['boolean']],
            ],
        ],
        'stats' => [
            'label' => 'Province in numbers',
            'fields' => [
                'label' => ['Label', 'text', ['required', 'string', 'max:80']],
                'value' => ['Value', 'number', ['required', 'numeric']],
                'decimals' => ['Decimal places', 'number', ['required', 'integer', 'between:0,4']],
                'unit' => ['Unit', 'text', ['nullable', 'string', 'max:20']],
                'bar' => ['Bar length in percent', 'number', ['required', 'integer', 'between:0,100']],
            ],
        ],
        'priorities' => [
            'label' => 'Agenda directions',
            'fields' => [
                'title' => ['Title', 'text', ['required', 'string', 'max:120']],
                'description' => ['Description', 'textarea', ['required', 'string', 'max:400']],
                'icon' => ['Icon', 'icon', ['required', 'in:'.$icons]],
                'points' => ['Focus areas, one per line', 'lines', ['array', 'max:8']],
            ],
        ],
    ],

    'settings' => [
        'office_address' => ['Office address', 'text', ['required', 'string', 'max:300']],
        'contact_phone' => ['Phone', 'text', ['required', 'string', 'max:60']],
        'contact_email' => ['Email', 'text', ['required', 'email', 'max:254']],
        'contact_email_alt' => ['Second email', 'text', ['nullable', 'email', 'max:254']],
        'office_hours' => ['Office hours', 'text', ['required', 'string', 'max:120']],
        'downloads_url' => ['Shared downloads folder', 'link', ['required', 'url:https', 'max:500']],
        'stats_note' => ['Source note under the province figures', 'textarea', ['nullable', 'string', 'max:600']],
        'privacy_notice' => ['Privacy notice on the contact form', 'textarea', ['nullable', 'string', 'max:2000']],
        'footer_note' => ['Footer note (empty shows the copyright line)', 'text', ['nullable', 'string', 'max:300']],
    ],
];
