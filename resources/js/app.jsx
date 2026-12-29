import '../css/fonts.css';
import '../css/tokens.css';
import '../css/site/main.css';
import '../css/site/agenda.css';
import '../css/site/agenda-motion.css';
import '../css/site/projects.css';
import '../css/site/plans.css';
import '../css/site/orders.css';
import '../css/site/buttons.css';
import '../css/site/react.css';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { readInitialContent, SiteProvider } from '@/components/SiteProvider';
import { newAddress, routes } from './routes';

const moved = newAddress(location.pathname, location.hash);
if (moved) history.replaceState(null, '', moved);
history.scrollRestoration = 'auto';

createRoot(document.getElementById('app')).render(
    <SiteProvider content={readInitialContent()}>
        <RouterProvider router={createBrowserRouter(routes)} />
    </SiteProvider>,
);
