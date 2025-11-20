import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, firstValueFrom } from 'rxjs';
import { Career } from '../models/career.model';
import { Tec } from '../models/tecs.model';
import { User } from '../models/users.model';

export interface DatabaseStructure {
  usuarios: User[];
  instituciones: Tec[];
  currentUser: User | null;
}

@Injectable({
  providedIn: 'root'
})
export class JsonStorageService {
  private readonly JSON_PATH = 'assets/data/database.json';
  private readonly STORAGE_KEY = 'app_database';
  private dataSubject = new BehaviorSubject<DatabaseStructure>(this.getInitialData());

  public data$ = this.dataSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadData();
  }

  // ==================== CARGA Y GUARDADO MEJORADO ====================

  private getInitialData(): DatabaseStructure {
    return {
      usuarios: [],
      instituciones: [],
      currentUser: null
    };
  }

  private async loadData(): Promise<void> {
    try {
      // PRIMERO intentar cargar desde localStorage (datos persistentes)
      const storedData = this.getFromLocalStorage();
      if (storedData && storedData.instituciones.length > 0) {
        console.log('Datos cargados desde localStorage:', storedData.instituciones.length + ' instituciones');
        this.dataSubject.next(storedData);
        return;
      }

      // SI NO HAY DATOS en localStorage, cargar desde JSON inicial
      console.log('Cargando datos iniciales desde JSON...');
      const jsonData = await firstValueFrom(
        this.http.get<DatabaseStructure>(this.JSON_PATH)
      );
      this.dataSubject.next(jsonData);
      // Guardar en localStorage para futuras sesiones
      this.saveToLocalStorage(jsonData);
      console.log('Datos iniciales cargados y guardados en localStorage');

    } catch (error) {
      console.error('Error cargando datos:', error);
      // Usar datos iniciales vacíos
      this.dataSubject.next(this.getInitialData());
    }
  }

  // Guardar en localStorage
  private saveToLocalStorage(data: DatabaseStructure): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('Error guardando en localStorage:', error);
    }
  }

  // Obtener desde localStorage
  private getFromLocalStorage(): DatabaseStructure | null {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.error('Error leyendo localStorage:', error);
    }
    return null;
  }

  // Método para guardar datos (llamar después de cada modificación)
  private saveData(): void {
    const currentData = this.dataSubject.value;
    this.saveToLocalStorage(currentData);
    console.log('Datos guardados en localStorage. Instituciones:', currentData.instituciones.length);
  }

  // ==================== INSTITUCIONES (TECs) ====================

  getAllTecs(): Tec[] {
    return this.dataSubject.value.instituciones;
  }

  getTecById(id: number): Tec | undefined {
    return this.dataSubject.value.instituciones.find(t => t.id === id);
  }

  getTecByCCT(cct: number): Tec | undefined {
    return this.dataSubject.value.instituciones.find(t => t.CCT === cct);
  }

  addTec(tec: Omit<Tec, 'id' | 'carreras'>): { success: boolean; message: string } {
    const currentData = this.dataSubject.value;

    if (currentData.instituciones.some(t => t.CCT === tec.CCT)) {
      return { success: false, message: 'CCT ya registrado' };
    }

    const newTec: Tec = {
      id: this.generateId(),
      ...tec,
      carreras: []
    };

    const updatedData = {
      ...currentData,
      instituciones: [...currentData.instituciones, newTec]
    };

    this.dataSubject.next(updatedData);
    this.saveData(); // <- ¡IMPORTANTE! Guardar después de modificar

    return { success: true, message: 'Institución registrada exitosamente' };
  }

  updateTec(id: number, updates: Partial<Tec>): { success: boolean; message: string } {
    const currentData = this.dataSubject.value;
    const index = currentData.instituciones.findIndex(t => t.id === id);

    if (index === -1) {
      return { success: false, message: 'Institución no encontrada' };
    }

    const updatedInstituciones = [...currentData.instituciones];
    updatedInstituciones[index] = { ...updatedInstituciones[index], ...updates };

    const updatedData = {
      ...currentData,
      instituciones: updatedInstituciones
    };

    this.dataSubject.next(updatedData);
    this.saveData(); // <- ¡IMPORTANTE! Guardar después de modificar

    return { success: true, message: 'Institución actualizada' };
  }

  deleteTec(id: number): { success: boolean; message: string } {
    const currentData = this.dataSubject.value;

    const updatedData = {
      ...currentData,
      instituciones: currentData.instituciones.filter(t => t.id !== id)
    };

    this.dataSubject.next(updatedData);
    this.saveData(); // <- ¡IMPORTANTE! Guardar después de modificar

    return { success: true, message: 'Institución eliminada' };
  }

  // ==================== CARRERAS ====================

  addCareerToTec(tecId: number, career: Omit<Career, 'id'>): { success: boolean; message: string } {
    const currentData = this.dataSubject.value;
    const tecIndex = currentData.instituciones.findIndex(t => t.id === tecId);

    if (tecIndex === -1) {
      return { success: false, message: 'Institución no encontrada' };
    }

    const tec = currentData.instituciones[tecIndex];

    if (tec.carreras.some(c => c.clave === career.clave)) {
      return { success: false, message: 'Clave de carrera ya existe' };
    }

    const newCareer: Career = {
      id: this.generateId(),
      ...career
    };

    const updatedInstituciones = [...currentData.instituciones];
    updatedInstituciones[tecIndex] = {
      ...tec,
      carreras: [...tec.carreras, newCareer]
    };

    const updatedData = {
      ...currentData,
      instituciones: updatedInstituciones
    };

    this.dataSubject.next(updatedData);
    this.saveData(); // <- ¡IMPORTANTE! Guardar después de modificar

    return { success: true, message: 'Carrera agregada exitosamente' };
  }

  updateCareer(tecId: number, careerId: number, updates: Partial<Career>): { success: boolean; message: string } {
    const currentData = this.dataSubject.value;
    const tecIndex = currentData.instituciones.findIndex(t => t.id === tecId);

    if (tecIndex === -1) {
      return { success: false, message: 'Institución no encontrada' };
    }

    const tec = currentData.instituciones[tecIndex];
    const careerIndex = tec.carreras.findIndex(c => c.id === careerId);

    if (careerIndex === -1) {
      return { success: false, message: 'Carrera no encontrada' };
    }

    const updatedCarreras = [...tec.carreras];
    updatedCarreras[careerIndex] = { ...updatedCarreras[careerIndex], ...updates };

    const updatedInstituciones = [...currentData.instituciones];
    updatedInstituciones[tecIndex] = {
      ...tec,
      carreras: updatedCarreras
    };

    const updatedData = {
      ...currentData,
      instituciones: updatedInstituciones
    };

    this.dataSubject.next(updatedData);
    this.saveData(); // <- ¡IMPORTANTE! Guardar después de modificar

    return { success: true, message: 'Carrera actualizada' };
  }

  deleteCareer(tecId: number, careerId: number): { success: boolean; message: string } {
    const currentData = this.dataSubject.value;
    const tecIndex = currentData.instituciones.findIndex(t => t.id === tecId);

    if (tecIndex === -1) {
      return { success: false, message: 'Institución no encontrada' };
    }

    const tec = currentData.instituciones[tecIndex];
    const updatedInstituciones = [...currentData.instituciones];
    updatedInstituciones[tecIndex] = {
      ...tec,
      carreras: tec.carreras.filter(c => c.id !== careerId)
    };

    const updatedData = {
      ...currentData,
      instituciones: updatedInstituciones
    };

    this.dataSubject.next(updatedData);
    this.saveData(); // <- ¡IMPORTANTE! Guardar después de modificar

    return { success: true, message: 'Carrera eliminada' };
  }

  // ==================== USUARIOS ====================

  getAllUsers(): User[] {
    return this.dataSubject.value.usuarios;
  }

  getUserByCorreo(correo: string): User | undefined {
    return this.dataSubject.value.usuarios.find(u => u.correo === correo);
  }

  addUser(user: Omit<User, 'id'>): { success: boolean; message: string } {
    const currentData = this.dataSubject.value;

    if (currentData.usuarios.some(u => u.correo === user.correo)) {
      return { success: false, message: 'Correo ya registrado' };
    }

    const newUser: User = {
      id: this.generateId(),
      ...user
    };

    const updatedData = {
      ...currentData,
      usuarios: [...currentData.usuarios, newUser]
    };

    this.dataSubject.next(updatedData);
    this.saveData();

    return { success: true, message: 'Usuario registrado exitosamente' };
  }

  validateCredentials(correo: string, password: string): User | null {
    const user = this.getUserByCorreo(correo);
    if (user && user.password === password) return user;
    return null;
  }

  updateUser(id: number, updates: Partial<User>): { success: boolean; message: string } {
    const currentData = this.dataSubject.value;
    const index = currentData.usuarios.findIndex(u => u.id === id);

    if (index === -1) {
      return { success: false, message: 'Usuario no encontrado' };
    }

    const updatedUsers = [...currentData.usuarios];
    updatedUsers[index] = { ...updatedUsers[index], ...updates };

    const updatedData = {
      ...currentData,
      usuarios: updatedUsers
    };

    this.dataSubject.next(updatedData);
    this.saveData();

    return { success: true, message: 'Usuario actualizado' };
  }

  deleteUser(id: number): { success: boolean; message: string } {
    const currentData = this.dataSubject.value;

    const updatedData = {
      ...currentData,
      usuarios: currentData.usuarios.filter(u => u.id !== id)
    };

    this.dataSubject.next(updatedData);
    this.saveData();

    return { success: true, message: 'Usuario eliminado' };
  }

  // ==================== SESIÓN ====================

  setCurrentUser(user: User | null): void {
    const currentData = this.dataSubject.value;
    const updatedData = {
      ...currentData,
      currentUser: user
    };
    this.dataSubject.next(updatedData);
    this.saveData();
  }

  getCurrentUser(): User | null {
    return this.dataSubject.value.currentUser;
  }

  // ==================== UTILIDADES ====================

  private generateId(): number {
    return Date.now() + Math.floor(Math.random() * 1000);
  }

  // Método para limpiar todos los datos (útil para testing)
  clearAllData(): void {
    const emptyData: DatabaseStructure = {
      usuarios: [
        {
          id: 1,
          nombre: 'Admin',
          correo: 'admin@tecnm.mx',
          password: 'admin123',
          rol: 'admin'
        }
      ],
      instituciones: [],
      currentUser: null
    };
    this.dataSubject.next(emptyData);
    this.saveToLocalStorage(emptyData);
    console.log('Todos los datos han sido limpiados');
  }

  // Método para ver el estado actual
  getStorageStatus(): string {
    const data = this.getFromLocalStorage();
    if (!data) return 'No hay datos en localStorage';

    return `Instituciones: ${data.instituciones.length}, Usuarios: ${data.usuarios.length}`;
  }

  exportData(): string {
    return JSON.stringify(this.dataSubject.value, null, 2);
  }

  importData(jsonString: string): { success: boolean; message: string } {
    try {
      const parsed = JSON.parse(jsonString) as DatabaseStructure;

      if (!parsed.usuarios || !parsed.instituciones) {
        return { success: false, message: 'Formato de datos inválido' };
      }

      this.dataSubject.next(parsed);
      this.saveData();

      return { success: true, message: 'Datos importados exitosamente' };
    } catch (error) {
      return { success: false, message: 'Error al parsear JSON' };
    }
  }
}
