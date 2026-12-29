import { lazy } from 'react';
import { ErrorScreen } from '@/components/ErrorScreen';
import { Layout } from '@/components/Layout';
import Home from '@/pages/Home';

const page = (load) => {
    const Page = lazy(load);
    return <Page />;
};

// one component for both addresses, so switching tabs keeps the open dashboards loaded
const dashboards = {
    element: page(() => import('@/pages/Dashboards')),
    children: ['/cbms-portal', '/mpi-dashboard'].map((path) => ({ path, element: null })),
};

export const routes = [
    {
        element: <Layout />,
        errorElement: <ErrorScreen />,
        children: [
            { path: '/', element: <Home /> },
            { path: '/provincial-profile', element: page(() => import('@/pages/Profile')) },
            { path: '/development-agenda', element: page(() => import('@/pages/DevelopmentAgenda')) },
            { path: '/development-plans', element: page(() => import('@/pages/Plans')) },
            { path: '/project-monitoring', element: page(() => import('@/pages/Projects')) },
            { path: '/download-center', element: page(() => import('@/pages/Downloads')) },
            dashboards,
            { path: '/land-use-map', element: page(() => import('@/pages/Maps')) },
            { path: '*', element: page(() => import('@/pages/NotFound')) },
        ],
    },
];

/** The preview used #addresses for its pages. Send old links and bookmarks to the new address. */
const OLD_ADDRESSES = [
    'provincial-profile',
    'development-agenda',
    'development-plans',
    'project-monitoring',
    'download-center',
    'cbms-portal',
    'mpi-dashboard',
    'land-use-map',
];

export const newAddress = (pathname, hash) => {
    const name = hash.replace(/^#/, '');
    return pathname === '/' && OLD_ADDRESSES.includes(name) ? `/${name}` : null;
};
