import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../modal/modal.component';
import { DataService } from '../../services/data.service';
import { AuthService } from '../../services/auth.service';
import { Tec } from '../../models/tecs.model';
import { Career } from '../../models/career.model';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent],
  templateUrl: './register.html',
  styleUrls: ['./register.css']
})
export class RegisterComponent {
  // modal flags
  showTecModal = false;
  showUserModal = false;
  showCareerModal = false;

  // lists
  tecs: Tec[] = [];
  users: any[] = [];

  // models for forms
  newTec: Partial<Tec> = this.emptyTec();
  newUser: any = { nombre: '', correo: '', password: '', rol: 'estudiante' };
  newCareer: Partial<Career> = {
    nombre: '',
    clave: '',
    poblacion: 0,
    poblacionEsperada: 0,
    logo: ''
  };

  // helper to select a tec for adding careers
  selectedTecId: number | null = null;

  // message (feedback)
  message = '';
  messageType: 'success' | 'error' = 'success';

  constructor(
    private dataService: DataService,
    private authService: AuthService
  ) {
    this.loadAll();
  }

  emptyTec(): Partial<Tec> {
    return {
      CCT: 0,
      nombre: '',
      direccion: '',
      correo: '',
      telefono: '',
      representante: '',
      puestoRepresentante: '',
      logo: ''
    };
  }

  loadAll() {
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

  // ---------- USERS ----------
  openUserModal() {
    this.newUser = { nombre: '', correo: '', password: '', rol: 'estudiante' };
    this.showUserModal = true;
  }

  onUserModalClose() {
    this.showUserModal = false;
    this.message = '';
  }

  submitUser() {
    if (!this.newUser.nombre?.trim() || !this.newUser.correo?.trim() || !this.newUser.password?.trim()) {
      this.showMessage('Completa todos los campos del usuario.', 'error');
      return;
    }

    this.authService.register(this.newUser).subscribe({
      next: (response) => {
        this.showMessage(response.message, 'success');
        this.showUserModal = false;
        this.loadAll();
      },
      error: (error) => {
        this.showMessage(error, 'error');
      }
    });
  }

  // ---------- TECS ----------
  openTecModal() {
    this.newTec = this.emptyTec();
    this.showTecModal = true;
  }

  onTecModalClose() {
    this.showTecModal = false;
    this.message = '';
  }

  submitTec() {
    if (!this.newTec.nombre?.trim() || !this.newTec.CCT) {
      this.showMessage('Nombre y CCT son obligatorios.', 'error');
      return;
    }

    this.dataService.addTec(this.newTec).subscribe({
      next: (response) => {
        if (response.success) {
          this.showMessage(response.message, 'success');
          this.loadAll();
          this.showTecModal = false;
        } else {
          this.showMessage(response.message, 'error');
        }
      },
      error: (error) => {
        this.showMessage('Error creando institución', 'error');
      }
    });
  }

  // handle logo upload for tec (file input)
  handleTecLogoInput(files: FileList | null) {
    if (!files || files.length === 0) return;
    const file = files[0];
    const reader = new FileReader();
    reader.onload = () => {
      this.newTec.logo = reader.result as string;
    };
    reader.readAsDataURL(file);
  }

  // ---------- CAREERS ----------
  openCareerModal(tecId: number) {
    this.selectedTecId = tecId;
    this.newCareer = {
      nombre: '',
      clave: '',
      poblacion: 0,
      poblacionEsperada: 0,
      logo: ''
    };
    this.showCareerModal = true;
  }

  onCareerModalClose() {
    this.showCareerModal = false;
    this.selectedTecId = null;
    this.message = '';
  }

  submitCareer() {
    if (!this.selectedTecId) {
      this.showMessage('Selecciona una institución.', 'error');
      return;
    }
    if (!this.newCareer.nombre?.trim() || !this.newCareer.clave?.trim()) {
      this.showMessage('Nombre y clave son obligatorios.', 'error');
      return;
    }

    this.dataService.addCareerToTec(this.selectedTecId, this.newCareer).subscribe({
      next: (response) => {
        if (response.success) {
          this.showMessage(response.message, 'success');
          this.loadAll();
          this.showCareerModal = false;
          this.selectedTecId = null;
        } else {
          this.showMessage(response.message, 'error');
        }
      },
      error: (error) => {
        this.showMessage('Error creando carrera', 'error');
      }
    });
  }

  handleCareerLogoInput(files: FileList | null) {
    if (!files || files.length === 0) return;
    const file = files[0];
    const reader = new FileReader();
    reader.onload = () => {
      this.newCareer.logo = reader.result as string;
    };
    reader.readAsDataURL(file);
  }

  // helper: preview logo or fallback
  getTecLogo(tec: Tec) {
    return tec.logo ? tec.logo : null;
  }

  // Helper method to show messages
  private showMessage(msg: string, type: 'success' | 'error') {
    this.message = msg;
    this.messageType = type;
    setTimeout(() => {
      this.message = '';
    }, 5000);
  }
}
