/** Cover image, or a typographic cover for plans without one. */
export function PlanCover({ plan, lazy = true }) {
    if (plan.cover) {
        return (
            <img
                src={`/img/plans/${plan.id}.webp`}
                alt=""
                loading={lazy ? 'lazy' : undefined}
                width={420}
                height={560}
            />
        );
    }
    return (
        <div className="pl-tcover">
            <span className="tk">Province of Northern Samar</span>
            <span className="tg">{plan.short}</span>
            <span className="ty">{plan.start}</span>
            <span className="tl">{plan.title.replace(/\s*\d{4}$/, '')}</span>
        </div>
    );
}
