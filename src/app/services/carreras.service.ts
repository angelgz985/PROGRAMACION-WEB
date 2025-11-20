import { Injectable } from "@angular/core";
import { Career } from "../models/career.model";

@Injectable({
    providedIn: 'root'
})
export class CarrerasService {
    private readonly STORAGE_KEY = 'carreras_data';

    private saveToStorage(carreras: Career[]): void {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(carreras));
    }

    getCarreras(): Career[] {
        return this.getCarrerasFromStorage();
    }

    private getCarrerasFromStorage(): Career[] {
        const data = localStorage.getItem(this.STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    }

    addCarrera(carrera: Omit<Career, 'id'>): { success: boolean; message: string } {
        const carrerasList = this.getCarrerasFromStorage();

        // Generar ID único
        const newCareer: Career = {
            ...carrera,
            id: Date.now()
        };

        carrerasList.push(newCareer);
        this.saveToStorage(carrerasList);

        return { success: true, message: 'Carrera agregada correctamente' };
    }

    updateCarrera(id: number, updates: Partial<Career>): { success: boolean; message: string } {
        const carrerasList = this.getCarrerasFromStorage();
        const index = carrerasList.findIndex(c => c.id === id);

        if (index === -1) {
            return { success: false, message: 'Carrera no encontrada' };
        }

        carrerasList[index] = { ...carrerasList[index], ...updates };
        this.saveToStorage(carrerasList);

        return { success: true, message: 'Carrera actualizada correctamente' };
    }

    deleteCarrera(id: number): { success: boolean; message: string } {
        const carrerasList = this.getCarrerasFromStorage();
        const filteredCarreras = carrerasList.filter(c => c.id !== id);

        if (filteredCarreras.length === carrerasList.length) {
            return { success: false, message: 'Carrera no encontrada' };
        }

        this.saveToStorage(filteredCarreras);
        return { success: true, message: 'Carrera eliminada correctamente' };
    }

    getCarreraById(id: number): Career | undefined {
        const carrerasList = this.getCarrerasFromStorage();
        return carrerasList.find(c => c.id === id);
    }

    getCarrerasByInstitucion(institucionId: number): Career[] {
        const carrerasList = this.getCarrerasFromStorage();
        // Aquí puedes ajustar la lógica según cómo relaciones carreras con instituciones
        return carrerasList; // Esto es un placeholder
    }
}
