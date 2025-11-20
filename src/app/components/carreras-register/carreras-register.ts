import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Career } from '../../models/career.model';

@Component({
  selector: 'app-carreras-register',
  standalone: true,
  imports: [CommonModule, FormsModule], // AGREGADO: imports necesarios
  templateUrl: './carreras-register.html',
  styleUrl: './carreras-register.css'
})
export class CarrerasRegister {
  nuevaCarrera: Omit<Career, 'id'> = {
    nombre: '',
    clave: '',
    poblacion: '',
    poblacionEsperada: '', // AGREGADO: poblacionEsperada
    logo: ''
  };

  // Método para enviar el formulario (si es necesario)
  submitCarrera() {
    // Validación básica
    if (!this.nuevaCarrera.nombre.trim() || !this.nuevaCarrera.clave.trim()) {
      alert('Nombre y clave son obligatorios');
      return;
    }

    // Aquí puedes agregar la lógica para guardar la carrera
    console.log('Carrera a guardar:', this.nuevaCarrera);

    // Resetear el formulario después de guardar
    this.nuevaCarrera = {
      nombre: '',
      clave: '',
      poblacion: '',
      poblacionEsperada: '',
      logo: ''
    };

    alert('Carrera registrada exitosamente');
  }

  // Manejar carga de logo (si es necesario)
  handleLogoInput(files: FileList | null) {
    if (!files || files.length === 0) return;
    const file = files[0];
    const reader = new FileReader();
    reader.onload = () => {
      this.nuevaCarrera.logo = reader.result as string;
    };
    reader.readAsDataURL(file);
  }
}
