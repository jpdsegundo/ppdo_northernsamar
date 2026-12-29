import { createContext, useContext, useMemo } from 'react';
import { useJson } from '@/lib/hooks';
import { databaseDocuments, planDocuments } from '@/lib/documents';

const SiteContext = createContext(null);
export const useSite = () => useContext(SiteContext);

/** Content the server printed into the page (see resources/views/site.blade.php), so there is no first request. */
export function readInitialContent() {
    const node = document.getElementById('site-content');
    return node ? JSON.parse(node.textContent) : {};
}

/** Site content from the database, joined with the plan library, orders and municipality data files. */
export function SiteProvider({ content, children }) {
    const plans = useJson('/data/plans/plans.json').data;
    const orders = useJson('/data/eo/executive-orders.json').data;
    const province = useJson('/data/home/province.json').data;

    const site = useMemo(() => {
        const folder = content.settings.downloads_url;
        return {
            ...content,
            plans,
            province,
            orders: orders || [],
            towns: (province?.map.m || []).map((m) => m.n).sort((a, b) => a.localeCompare(b)),
            documents: [
                ...planDocuments(plans?.plans || [], folder),
                ...databaseDocuments(content.resources, folder),
            ],
        };
    }, [content, plans, orders, province]);

    return <SiteContext.Provider value={site}>{children}</SiteContext.Provider>;
}
