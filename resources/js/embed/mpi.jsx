import 'leaflet/dist/leaflet.css';
import '../../css/fonts.css';
import '../../css/tokens.css';
import '../../css/embed/mpi.css';
import { MpiPage } from '@/components/embed/MpiPage';
import { startDashboard } from '@/engines/mpi/app';
import { startIndicatorMaps } from '@/engines/mpi/indicator-maps';
import { forwardSectionLinks, reportHeight } from './frame';
import { mountPage } from './mount';

mountPage(<MpiPage />, () => {
    reportHeight(document.body);
    forwardSectionLinks();
    startDashboard();
    startIndicatorMaps();
});
