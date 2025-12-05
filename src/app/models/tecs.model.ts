import { Career } from './career.model';

export interface Tec {
  id?: number;
  CCT: number;
  nombre: string;
  direccion: string;
  correo?: string;
  telefono?: string;
  representante: string;
  puestoRepresentante: string;
  logo?: string;
  carreras: Career[];
  fechaCreacion?: Date;
  created_at?: string;  // Para compatibilidad con la base de datos

  // Campos adicionales que vienen de la base de datos
  carreras_count?: number;
  total_estudiantes?: number;
}
