/** Text box of an element's contents, without its padding. */
const textBox = (node) => {
    if (!node) return null;
    const range = document.createRange();
    range.selectNodeContents(node);
    return range.getBoundingClientRect();
};

/**
 * CBMS hero on wide screens: the description ends under "Services" in the main menu and the logo starts under
 * "Map", level with the label above the title. On small screens the stylesheet decides.
 */
export function fitHero(row) {
    if (!row) return;
    const text = row.querySelector('.lede');
    const logo = row.querySelector('.cv-logo');
    const label = row.parentElement.querySelector('.kicker');
    row.style.gridTemplateColumns = '';
    text.style.maxWidth = '';
    logo.removeAttribute('style');

    const services = textBox(document.querySelector('.nav a[href="/#services"]'));
    const map = textBox(document.querySelector('.nav a[href="/#map"]'));
    if (!services?.width || !map?.width || innerWidth <= 700) return;

    const box = row.getBoundingClientRect();
    const column = Math.round(map.left - box.left - (parseFloat(getComputedStyle(row).columnGap) || 0));
    const width = Math.round(services.right - text.getBoundingClientRect().left);
    const twoColumns = column > 240 && box.right - map.left >= 80;
    if (twoColumns) row.style.gridTemplateColumns = `${column}px auto`;
    if (width > 240) text.style.maxWidth = `${width}px`;
    if (!twoColumns) return;

    const top = textBox(label).top;
    logo.style.justifySelf = 'start';
    const room = Math.floor(row.getBoundingClientRect().right - logo.getBoundingClientRect().left);
    const tall = Math.floor(text.getBoundingClientRect().bottom - top);
    Object.assign(logo.style, {
        width: `${Math.max(160, Math.min(room, tall, 380))}px`,
        maxWidth: 'none',
        alignSelf: 'start',
        gridRow: '1 / span 2',
        marginTop: `${Math.round(top - row.getBoundingClientRect().top)}px`,
    });
}
