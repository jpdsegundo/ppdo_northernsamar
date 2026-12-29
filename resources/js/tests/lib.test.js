import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { validateInquiry } from '@/components/dialogs/InquiryForm';
import { searchFor } from '@/components/dialogs/SearchDialog';
import { splitPost } from '@/components/news';
import { RATES } from '@/components/profile';
import { CBMS_2024, LAND_AREA } from '@/data/figures';
import { csvParseRows } from '@/lib/d3';
import {
    countFiles,
    databaseDocuments,
    filterDocuments,
    ORDERS_CATEGORY,
    planDocuments,
} from '@/lib/documents';
import { driveId } from '@/lib/drive';
import { period, planStatus, searchPlans, toPlan } from '@/lib/plans';
import { findProjects, groupBy, percentLabel, peso, statusOf, total, toProject } from '@/lib/projects';
import { currentYear, esc, safeHref, telHref, truncate } from '@/lib/text';
import { newAddress } from '@/routes';

const data = (path) => JSON.parse(readFileSync(`public/data/${path}`, 'utf8'));
/** Starting content that the migrations load into the database. */
const starting = (name) => JSON.parse(readFileSync(`database/data/${name}.json`, 'utf8'));
const PLANS = starting('plans').map((record, i) => toPlan({ id: i + 1, ...record }));

describe('text', () => {
    it('escapes every character that matters in HTML and attributes', () => {
        expect(esc(`<a href="x" title='y'>&`)).toBe('&lt;a href=&quot;x&quot; title=&#39;y&#39;&gt;&amp;');
        expect(esc(null)).toBe('');
    });
    it('allows only web, in-page and same-site links', () => {
        expect(safeHref('https://psa.gov.ph')).toBe('https://psa.gov.ph');
        expect(safeHref('/download-center')).toBe('/download-center');
        for (const bad of ['javascript:alert(1)', '//evil.example', 'data:text/html,x', ''])
            expect(safeHref(bad)).toBe('#');
    });
    it('dials Philippine numbers from any phone', () => {
        expect(telHref('(055) 500 1098')).toBe('tel:+63555001098');
    });
    it('uses the Philippine year at the turn of the year', () => {
        expect(currentYear(new Date('2026-12-31T15:59:00Z'))).toBe(2026);
        expect(currentYear(new Date('2026-12-31T16:00:00Z'))).toBe(2027);
    });
    it('shortens at a word', () => {
        expect(truncate('one two three', 9)).toBe('one two…');
    });
});

describe('Drive links', () => {
    it('finds the id of an uploaded file only', () => {
        expect(driveId('https://drive.google.com/file/d/abc-1_2/view?usp=sharing')).toBe('abc-1_2');
        expect(driveId('https://drive.google.com/open?id=abc')).toBe('abc');
        expect(driveId('https://drive.google.com/drive/folders/abc')).toBeNull();
        expect(driveId('https://docs.google.com/spreadsheets/d/abc/edit')).toBeNull();
        expect(driveId(null)).toBeNull();
    });
    it('is on every starting executive order', () => {
        for (const order of starting('orders')) expect(driveId(order.file), order.title).toBeTruthy();
    });
});

describe('plans', () => {
    const library = { ...data('plans/plans.json'), plans: PLANS };
    const plan = (cover) => PLANS.find((p) => p.cover === `/img/plans/${cover}.webp`);

    it('moves a plan from upcoming to in effect to completed', () => {
        expect(planStatus(plan('aip-2027'), 2026).key).toBe('next');
        expect(planStatus(plan('aip-2027'), 2027).key).toBe('live');
        expect(planStatus(plan('aip-2027'), 2028).key).toBe('done');
    });
    it('labels periods', () => {
        expect(period(plan('aip-2027'))).toBe('FY 2027');
        expect(period(plan('pdpfp-2018-2027'))).toBe('2018–2027');
    });
    it('searches topics as well as titles', () => {
        const found = searchPlans(library, { collection: 'all', query: 'climate', sort: 'az' });
        expect(found).toContain(plan('lccap-2023-2027'));
        expect(searchPlans(library, { collection: 'investment', query: '', sort: 'recent' })).toHaveLength(3);
    });
    it('has a cover, a Drive file and four priorities for every plan', () => {
        const ids = library.plans.map((p) => p.id);
        expect(new Set(ids).size).toBe(ids.length);
        for (const p of library.plans) {
            expect(p.align).toHaveLength(library.priorities.length);
            expect(driveId(p.pdf), p.id).toBeTruthy();
            if (p.cover) expect(existsSync(`public${p.cover}`), p.id).toBe(true);
            expect(library.sectors.map((s) => s.key)).toContain(p.sector);
        }
    });
});

describe('documents', () => {
    const plans = planDocuments(PLANS, 'https://drive.example/folder');
    const orders = starting('orders');
    const records = databaseDocuments(
        [{ id: 1, category: ORDERS_CATEGORY, title: 'Orders', description: '' }],
        'https://x.example',
    );

    it('leaves reference editions out and counts every order', () => {
        expect(plans).toHaveLength(15);
        expect(countFiles([...plans, ...records], orders)).toBe(15 + orders.length);
    });
    it('falls back to the shared folder when a record has no file', () => {
        expect(records[0]).toMatchObject({
            url: 'https://x.example',
            driveId: null,
            status: 'Sample record',
        });
    });
    it('filters by category and words', () => {
        expect(filterDocuments(plans, 'all', 'nutrition').length).toBeGreaterThan(0);
        expect(filterDocuments(plans, 'Maps', '')).toHaveLength(0);
    });
});

describe('projects', () => {
    const rows = data('projects/ppa-fy2025-2026.json').map(toProject);

    it('reads all 362 records', () => {
        expect(rows).toHaveLength(362);
        expect(rows.filter((r) => r.year === 2025)).toHaveLength(216);
        expect(new Set(rows.map((r) => r.id)).size).toBe(362);
    });
    it('keeps group totals equal to the overall total', () => {
        const sum = groupBy(rows, 'sector').reduce((n, g) => n + g.appropriation, 0);
        expect(sum).toBeCloseTo(total(rows, 'appropriation'), 2);
    });
    it('derives the status from the figures', () => {
        const p = { appropriation: 100, allotment: 0, obligation: 0, disbursement: 0 };
        expect(statusOf(p)).toBe('na');
        expect(statusOf({ ...p, allotment: 100 })).toBe('al');
        expect(statusOf({ ...p, allotment: 100, obligation: 100 })).toBe('ob');
        expect(statusOf({ ...p, allotment: 100, obligation: 100, disbursement: 50 })).toBe('db');
        expect(statusOf({ ...p, allotment: 100, obligation: 100, disbursement: 100 })).toBe('fd');
    });
    it('formats pesos and percentages', () => {
        expect(peso(1.15e9)).toBe('₱1.15B');
        expect(peso(47.6e6)).toBe('₱47.6M');
        expect(percentLabel(4.16)).toBe('4.2%');
    });
    it('sorts without changing the source rows', () => {
        const first = rows[0];
        expect(findProjects(rows, { sort: 'name' })).toHaveLength(362);
        expect(rows[0]).toBe(first);
    });
});

describe('contact form', () => {
    const good = {
        name: 'Ana',
        email: 'ana@example.com',
        type: 'Data request',
        message: 'Hi',
        consent: true,
    };
    it('accepts a complete message and names each missing part', () => {
        expect(validateInquiry(good)).toEqual({});
        expect(
            Object.keys(validateInquiry({ name: ' ', email: 'x', type: '', message: '', consent: false })),
        ).toEqual(['name', 'email', 'type', 'message', 'consent']);
    });
});

describe('navigation', () => {
    it('sends old preview addresses to the new pages', () => {
        expect(newAddress('/', '#development-plans')).toBe('/development-plans');
        expect(newAddress('/', '#about')).toBeNull();
        expect(newAddress('/land-use-map', '#development-plans')).toBeNull();
    });
    it('finds towns and pages', () => {
        const index = [
            { title: 'Laoang', note: 'Municipality' },
            { title: 'Contact us', note: 'Send a request' },
        ];
        expect(searchFor(index, 'LAO')).toHaveLength(1);
        expect(searchFor(index, 'request')[0].title).toBe('Contact us');
    });
    it('splits a Facebook post into a title and a body', () => {
        expect(splitPost('Title line\n\nBody text')).toEqual({ title: 'Title line', body: 'Body text' });
        expect(splitPost('').title).toBe('Facebook post');
    });
});

describe('data files', () => {
    const towns = data('shared/municipalities.json').features.map((f) => f.properties.n);

    it('names the same 24 municipalities on every map', () => {
        const names = (list) => list.map((n) => n.toLowerCase()).sort();
        expect(towns).toHaveLength(24);
        const districts = JSON.parse(readFileSync('resources/js/data/districts.json', 'utf8'));
        expect(names(districts.towns.map((t) => t.name))).toEqual(names(towns));
        expect(names(Object.keys(data('home/province.json').towns))).toEqual(names(towns));
    });
    it('has every photo listed for the towns', () => {
        const { townPhotos, images } = data('home/province.json');
        const files = [
            ...Object.values(images),
            ...Object.values(townPhotos)
                .flat()
                .map((p) => p.src),
        ];
        for (const file of files) expect(existsSync(`public/${file}`), file).toBe(true);
    });
    it('keeps the CBMS figures equal to the 2024 datasets', () => {
        // Some barangay names contain commas, so lines cannot simply be split.
        const table = (file) => csvParseRows(readFileSync(`public/data/cbms/${file}`, 'utf8').trim());
        const sum = (rows, column) => rows.reduce((n, row) => n + Number(row[column]), 0);

        const ages = table('age-sex.csv').filter((row) => row[0] === '2024 CBMS');
        expect(sum(ages, 5)).toBe(CBMS_2024.male);
        expect(sum(ages, 6)).toBe(CBMS_2024.female);
        expect(CBMS_2024.male + CBMS_2024.female).toBe(CBMS_2024.population);

        const [header, ...barangays] = table('barangays-2024.csv');
        expect(barangays).toHaveLength(569);
        for (const name of ['population', 'male', 'female', 'households']) {
            expect(sum(barangays, header.indexOf(name)), name).toBe(CBMS_2024[name]);
        }
    });
    it('uses one land area on the home page and the Provincial Profile', () => {
        const seeder = readFileSync('database/seeders/DatabaseSeeder.php', 'utf8');
        expect(seeder).toContain(`['Land area', ${LAND_AREA},`);
        expect(RATES.find((rate) => rate.label === 'Land area')).toMatchObject({
            value: LAND_AREA,
            note: '15.9% of Eastern Visayas',
        });
    });
});
