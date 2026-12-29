import { createContext, useContext, useMemo } from 'react';
import { useJson } from '@/lib/hooks';
import { databaseDocuments, planDocuments } from '@/lib/documents';
import { toPlan } from '@/lib/plans';

const SiteContext = createContext(null);
export const useSite = () => useContext(SiteContext);

/** Content the server printed into the page (see resources/views/site.blade.php), so there is no first request. */
export function readInitialContent() {
    const node = document.getElementById('site-content');
    return node ? JSON.parse(node.textContent) : {};
}

/** Site content from the database, joined with the plan collections and municipality data files. */
export function SiteProvider({ content, children }) {
    const { data: library, error: libraryError } = useJson('/data/plans/plans.json');
    const province = useJson('/data/home/province.json').data;

    const site = useMemo(() => {
        const folder = content.settings.downloads_url;
        const plans = content.plans.map(toPlan);
        return {
            ...content,
            library: library && { ...library, plans },
            libraryError,
            plans,
            province,
            towns: (province?.map.m || []).map((m) => m.n).sort((a, b) => a.localeCompare(b)),
            documents: [...planDocuments(plans, folder), ...databaseDocuments(content.resources, folder)],
        };
    }, [content, library, libraryError, province]);

    return <SiteContext.Provider value={site}>{children}</SiteContext.Provider>;
}
