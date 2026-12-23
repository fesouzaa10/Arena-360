import type { StadiumConfig } from '../types';
import { vilaBelmiro } from './vila-belmiro/config';

/** Registro de estádios com experiência 3D. Para adicionar: criar config e registrar aqui. */
export const stadiumConfigs: Record<string, StadiumConfig> = { [vilaBelmiro.id]: vilaBelmiro };
