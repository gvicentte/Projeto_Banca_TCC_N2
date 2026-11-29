import { criarCrudService } from './api';
import type { NovoPeriodoLetivo, PeriodoLetivo } from '../models/PeriodoLetivo';

export const periodoService = criarCrudService<PeriodoLetivo, NovoPeriodoLetivo>('periodos');
