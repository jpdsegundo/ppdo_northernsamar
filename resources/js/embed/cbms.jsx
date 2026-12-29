import '../../css/fonts.css';
import '../../css/tokens.css';
import '../../css/embed/cbms-tokens.css';
import '../../css/embed/cbms.css';
import { CbmsPage } from '@/components/embed/CbmsPage';
import { registerCalculations } from '@/engines/cbms/calc';
import { registerTiles } from '@/engines/cbms/helpers';
import { registerMaps } from '@/engines/cbms/map';
import { registerPanels } from '@/engines/cbms/panels';
import { startDashboard } from '@/engines/cbms/runtime';
import { reportHeight } from './frame';
import { mountPage } from './mount';

mountPage(<CbmsPage />, () => {
    const root = document.getElementById('dash-root');
    registerCalculations();
    registerTiles();
    registerPanels();
    registerMaps();
    startDashboard(root);
    reportHeight(root);
});
