import 'leaflet/dist/leaflet.css';
import '../../css/fonts.css';
import '../../css/tokens.css';
import '../../css/embed/layer-map.css';
import { EnvironmentPage } from '@/components/embed/EnvironmentPage';
import { startLayerMap } from '@/engines/maps/layer-map';
import envLayers from '@/engines/maps/env-layers';
import { mountPage } from './mount';

mountPage(<EnvironmentPage />, () => startLayerMap(envLayers));
