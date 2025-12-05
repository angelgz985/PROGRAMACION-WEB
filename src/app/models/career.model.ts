export interface Career {
  id?: number;
  nombre: string;
  clave: string;
  poblacion: number;  // Cambiado de string a number
  poblacionEsperada: number;  // Cambiado de string a number
  logo?: string;
  fechaCreacion?: Date;
  created_at?: string;  // Para compatibilidad con la base de datos
}
