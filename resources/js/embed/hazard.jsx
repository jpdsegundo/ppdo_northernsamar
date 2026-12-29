import 'leaflet/dist/leaflet.css';
import '../../css/fonts.css';
import '../../css/tokens.css';
import '../../css/embed/layer-map.css';
import { HazardPage } from '@/components/embed/HazardPage';
import { startLayerMap } from '@/engines/maps/layer-map';
import hazardLayers from '@/engines/maps/hazard-layers';
import { mountPage } from './mount';

mountPage(<HazardPage />, () => startLayerMap(hazardLayers));
