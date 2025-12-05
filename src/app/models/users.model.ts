export interface User {
  id?: number;
  nombre: string;
  correo: string;
  password: string;
  rol: 'estudiante' | 'representante' | 'admin';
  imagen?: string;
  fechaCreacion?: Date;
  created_at?: string;  // Para compatibilidad con la base de datos
}
