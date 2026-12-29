import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { Outlet } from 'react-router';
import { DialogContext } from './dialogs/context';
import { OrdersDialog } from './dialogs/OrdersDialog';
import { RequestDialog, SentDialog } from './dialogs/RequestDialog';
import { SearchDialog } from './dialogs/SearchDialog';
import { Footer, ScrollProgress } from './Footer';
import { Header } from './Header';
import { ScrollManager } from './ScrollManager';
import { UtilBar } from './UtilBar';

/** Page frame. One pop-up is open at a time: { name, ...details } or null. */
export function Layout() {
    const [dialog, setDialog] = useState(null);
    const close = useCallback(() => setDialog(null), []);
    const actions = useMemo(
        () => ({
            openRequest: (request) => setDialog({ name: 'request', request }),
            openOrders: () => setDialog({ name: 'orders' }),
            openSearch: () => setDialog({ name: 'search' }),
        }),
        [],
    );
    // Ctrl+K or ⌘K opens the search box
    useEffect(() => {
        const onKeyDown = (event) => {
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
                event.preventDefault();
                setDialog((current) => (current?.name === 'search' ? null : { name: 'search' }));
            }
        };
        addEventListener('keydown', onKeyDown);
        return () => removeEventListener('keydown', onKeyDown);
    }, []);

    const isOpen = (name) => dialog?.name === name;

    return (
        <DialogContext.Provider value={actions}>
            <ScrollProgress />
            <UtilBar />
            <Header />
            <Suspense fallback={<div className="page-loading" role="status" aria-label="Loading page" />}>
                <ScrollManager />
                <Outlet />
            </Suspense>
            <Footer />
            <SearchDialog open={isOpen('search')} onClose={close} />
            <OrdersDialog open={isOpen('orders')} onClose={close} />
            <RequestDialog
                request={isOpen('request') ? dialog.request : null}
                onClose={close}
                onSent={(receipt) => setDialog({ name: 'sent', receipt })}
            />
            <SentDialog
                receipt={isOpen('sent') ? dialog.receipt : null}
                onClose={close}
                onAgain={() => actions.openRequest('message')}
            />
        </DialogContext.Provider>
    );
}
