import 'leaflet/dist/leaflet.css';
import '../../css/fonts.css';
import '../../css/tokens.css';
import '../../css/embed/land-use-map.css';
import { LandUsePage } from '@/components/embed/LandUsePage';
import { startLandUseMap } from '@/engines/maps/land-use-map';
import { mountPage } from './mount';

mountPage(<LandUsePage />, startLandUseMap);
