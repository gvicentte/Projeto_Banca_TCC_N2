import { criarCrudService } from './api';
import type { NovaSala, Sala } from '../models/Sala';

export const salaService = criarCrudService<Sala, NovaSala>('salas');
