import { SvgXml } from 'react-native-svg';
import { markerXml } from './markerXml';

export const MARKERS = Object.keys(markerXml).map((code) => ({
  code,
  Component: (props) => <SvgXml xml={markerXml[code]} {...props} />,
}));
