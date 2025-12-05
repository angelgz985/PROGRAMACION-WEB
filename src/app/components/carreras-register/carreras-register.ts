import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../services/data.service';
import { Career } from '../../models/career.model';

@Component({
  selector: 'app-carreras-register',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './carreras-register.html',
  styleUrl: './carreras-register.css'
})
export class CarrerasRegister {
  nuevaCarrera: Partial<Career> = {
    nombre: '',
    clave: '',
    poblacion: 0,
    poblacionEsperada: 0,
    logo: ''
  };

  message = '';
  messageType: 'success' | 'error' = 'success';
  tecs: any[] = [];
  selectedTecId: number | null = null;

  constructor(private dataService: DataService) {
    this.loadTecs();
  }

  loadTecs() {
    this.dataService.getAllTecs().subscribe({
      next: (response) => {
        if (response.success) {
          this.tecs = response.data;
        }
      },
      error: (error) => {
        this.showMessage('Error cargando instituciones', 'error');
      }
    });
  }

  submitCarrera() {
    if (!this.selectedTecId) {
      this.showMessage('Selecciona una institución', 'error');
      return;
    }

    if (!this.nuevaCarrera.nombre?.trim() || !this.nuevaCarrera.clave?.trim()) {
      this.showMessage('Nombre y clave son obligatorios', 'error');
      return;
    }

    this.dataService.addCareerToTec(this.selectedTecId, this.nuevaCarrera).subscribe({
      next: (response) => {
        if (response.success) {
          this.showMessage('Carrera registrada exitosamente', 'success');
          this.resetForm();
        } else {
          this.showMessage(response.message, 'error');
        }
      },
      error: (error) => {
        this.showMessage('Error registrando carrera', 'error');
      }
    });
  }

  handleLogoInput(files: FileList | null) {
    if (!files || files.length === 0) return;
    const file = files[0];
    const reader = new FileReader();
    reader.onload = () => {
      this.nuevaCarrera.logo = reader.result as string;
    };
    reader.readAsDataURL(file);
  }

  private resetForm() {
    this.nuevaCarrera = {
      nombre: '',
      clave: '',
      poblacion: 0,
      poblacionEsperada: 0,
      logo: ''
    };
    this.selectedTecId = null;
  }

  private showMessage(msg: string, type: 'success' | 'error') {
    this.message = msg;
    this.messageType = type;
    setTimeout(() => {
      this.message = '';
    }, 5000);
  }
}
