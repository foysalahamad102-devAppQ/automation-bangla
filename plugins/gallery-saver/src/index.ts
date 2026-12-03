import { registerPlugin } from '@capacitor/core';
import type { GallerySaverPlugin } from './definitions';

const GallerySaver = registerPlugin<GallerySaverPlugin>('GallerySaver');

export * from './definitions';
export default GallerySaver;
