import { driveDownload, driveId } from './drive';

/** A plan as the pages use it, from its record in the admin panel. The four priorities keep the order of plans.json. */
export const toPlan = (record) => ({
    id: String(record.id),
    title: record.title,
    short: record.short,
    subtitle: record.subtitle,
    sector: record.sector,
    start: record.start,
    end: record.end,
    summary: record.summary,
    focus: record.focus || [],
    pdf: record.file,
    mb: record.size_mb,
    pages: record.pages || 0,
    cover: record.cover,
    by: record.prepared_by,
    featured: record.featured,
    align: [record.align_health, record.align_climate, record.align_livelihoods, record.align_governance].map(
        Number,
    ),
});

/** Where a plan stands in the given year. */
export function planStatus(plan, year) {
    if (plan.sector === 'reference') return { key: 'done', label: 'Reference edition' };
    if (plan.start > year) return { key: 'next', label: 'Upcoming' };
    if (plan.end < year) return { key: 'done', label: 'Completed' };
    return { key: 'live', label: 'In effect' };
}

export function period(plan) {
    if (plan.start !== plan.end) return `${plan.start}–${plan.end}`;
    return plan.sector === 'investment' ? `FY ${plan.start}` : String(plan.start);
}

/** Direct PDF download for plans on Google Drive, the plan's own link otherwise, or null when there is no file. */
export const pdfUrl = (plan) => {
    const id = driveId(plan.pdf);
    return id ? driveDownload(id) : plan.pdf || null;
};

const byTitle = (a, b) => a.title.localeCompare(b.title);

export const SORTS = {
    horizon: 'collection',
    recent: 'newest',
    year: 'year',
    az: 'A–Z',
    pages: 'pages',
};

export function comparePlans(sort, sectors) {
    const order = sectors.map((s) => s.key);
    return {
        horizon: (a, b) =>
            order.indexOf(a.sector) - order.indexOf(b.sector) || b.end - a.end || a.start - b.start,
        recent: (a, b) => b.end - a.end || b.start - a.start,
        year: (a, b) => b.start - a.start || b.end - a.end || byTitle(a, b),
        az: byTitle,
        pages: (a, b) => b.pages - a.pages,
    }[sort];
}

export function searchPlans({ plans, sectors }, { collection, query, sort }) {
    const term = query.trim().toLowerCase();
    const label = (key) => sectors.find((s) => s.key === key)?.label ?? '';
    return plans
        .filter(
            (p) =>
                (collection === 'all' || p.sector === collection) &&
                [p.title, p.short, p.subtitle, p.summary, ...p.focus, label(p.sector), period(p)]
                    .join(' ')
                    .toLowerCase()
                    .includes(term),
        )
        .sort(comparePlans(sort, sectors));
}
