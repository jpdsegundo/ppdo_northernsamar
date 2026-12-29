import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';

// the sections read their lists from the site content; each test sets it here
let site = {};
vi.mock('@/components/SiteProvider', () => ({ useSite: () => site }));

const { Services } = await import('@/components/home/Services');
const { Agenda } = await import('@/components/home/Agenda');

const show = (Section) =>
    render(
        <MemoryRouter>
            <Section />
        </MemoryRouter>,
    );

const SERVICES = [
    {
        id: 1,
        icon: 'map',
        title: 'Provincial GIS and maps',
        description: 'Maps.',
        link: '/land-use-map',
        featured: true,
    },
    { id: 2, icon: 'doc', title: 'Development plans', description: 'Plans.', link: '/development-plans' },
];
const PRIORITIES = [
    {
        id: 1,
        icon: 'heart',
        title: 'Healthy, resilient communities',
        description: 'Health.',
        points: ['Access'],
    },
    { id: 2, icon: 'waves', title: 'Climate smart development', description: 'Climate.', points: [] },
];

afterEach(cleanup);

describe('home sections', () => {
    it('shows a card for every service', () => {
        site = { services: SERVICES };
        const { container } = show(Services);
        expect(screen.getByText('Provincial GIS and maps')).toBeTruthy();
        expect(container.querySelectorAll('#svc > a')).toHaveLength(2);
    });

    it('shows a card for every agenda direction', () => {
        site = { priorities: PRIORITIES };
        const { container } = show(Agenda);
        expect(screen.getByText('Climate smart development')).toBeTruthy();
        expect(container.querySelectorAll('#agendaGrid .pri')).toHaveLength(2);
    });

    it('leaves a section out instead of showing a heading with nothing under it', () => {
        site = { services: [], priorities: [] };
        expect(show(Services).container.innerHTML).toBe('');
        expect(show(Agenda).container.innerHTML).toBe('');
        site = {};
        expect(show(Services).container.innerHTML).toBe('');
        expect(show(Agenda).container.innerHTML).toBe('');
    });
});
