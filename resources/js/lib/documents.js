import { driveId, driveView } from './drive';

export const ORDERS_CATEGORY = 'Executive Orders and Resolutions';
export const PLANS_CATEGORY = 'Development Plans';

const SHORT = { [PLANS_CATEGORY]: 'Plans' };
const CARD = { ...SHORT, [ORDERS_CATEGORY]: 'EOs and Resolutions' };

export const DOCUMENT_ICONS = {
    [PLANS_CATEGORY]: 'doc',
    Statistics: 'chart',
    Maps: 'map',
    Forms: 'form',
    Reports: 'book',
    'Ordinances & Policies': 'doc',
    [ORDERS_CATEGORY]: 'seal',
};

export const DOCUMENT_TONES = {
    [PLANS_CATEGORY]: '#E8B04B',
    Statistics: '#6FA3E0',
    Maps: '#3E9C42',
    Forms: '#F08519',
    [ORDERS_CATEGORY]: '#B48CF0',
};

export const shortCategory = (category) => SHORT[category] || category;
export const cardCategory = (category) => CARD[category] || category;
export const groupTitle = (category) => (category === PLANS_CATEGORY ? 'Development plans' : category);

/** Library records for the plans in data/plans/plans.json. Reference editions are listed by the database instead. */
export function planDocuments(plans, folderUrl) {
    return plans
        .filter((plan) => plan.sector !== 'reference')
        .map((plan) => {
            const id = driveId(plan.pdf);
            const period = plan.start === plan.end ? String(plan.start) : `${plan.start}–${plan.end}`;
            return {
                key: plan.id,
                category: PLANS_CATEGORY,
                title: /\d{4}$/.test(plan.title) ? plan.title : `${plan.title} ${period}`,
                short: plan.short,
                description: (plan.summary || '').split(/(?<=\.)\s/)[0],
                status: period,
                url: id ? driveView(id) : folderUrl,
                driveId: id,
                size: plan.mb,
                cover: plan.cover ? `/img/plans/${plan.id}.webp` : null,
            };
        });
}

/** Library records kept in the database (edited in the admin panel). */
export function databaseDocuments(resources, folderUrl) {
    return resources.map((r, i) => ({
        key: `resource-${r.id ?? i}`,
        category: r.category,
        title: r.title,
        short: null,
        description: r.description,
        status: r.status || 'Sample record',
        url: r.url || folderUrl,
        driveId: driveId(r.url),
        size: r.size_mb ?? null,
        cover: r.cover || null,
    }));
}

/** Executive orders share one card, so they count as the number of signed orders behind it. */
export const countFiles = (documents, orders) =>
    documents.reduce((n, d) => n + (d.category === ORDERS_CATEGORY && orders.length ? orders.length : 1), 0);

export function filterDocuments(documents, category, query) {
    const term = query.trim().toLowerCase();
    return documents.filter(
        (d) =>
            (category === 'all' || d.category === category) &&
            (!term || `${d.title} ${d.description} ${d.category}`.toLowerCase().includes(term)),
    );
}

export const categoriesOf = (documents) => [...new Set(documents.map((d) => d.category))];
