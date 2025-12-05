import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ModalComponent } from '../modal/modal.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class Login {
  showRegisterModal = false;
  loginUser = { correo: '', password: '' };
  loginError = '';

  // nuevo usuario para el modal de registro
  newUser = {
    nombre: '',
    correo: '',
    password: '',
    rol: 'estudiante' as 'estudiante' | 'representante' | 'admin'
  };

  constructor(
    private auth: AuthService,
    private router: Router
  ) {}

  onLogin(): void {
    this.loginError = '';

    if (!this.loginUser.correo || !this.loginUser.password) {
      this.loginError = 'Completa correo y contraseña';
      return;
    }

    console.log('Intentando login...', this.loginUser.correo);

    this.auth.login(this.loginUser.correo, this.loginUser.password).subscribe({
      next: (response) => {
        console.log('Login exitoso, redirigiendo...');
        this.router.navigate(['/dashboard']);
      },
      error: (error) => {
        this.loginError = error;
        console.log('Login fallido:', error);
      }
    });
  }

  openRegister(): void {
    this.newUser = {
      nombre: '',
      correo: '',
      password: '',
      rol: 'estudiante'
    };
    this.showRegisterModal = true;
  }

  closeRegister(): void {
    this.showRegisterModal = false;
  }

  submitRegister(): void {
    if (!this.newUser.nombre || !this.newUser.correo || !this.newUser.password) {
      alert('Completa todos los campos');
      return;
    }

    this.auth.register(this.newUser).subscribe({
      next: (response) => {
        alert(response.message);
        this.showRegisterModal = false;
        // Auto-login después del registro
        this.loginUser.correo = this.newUser.correo;
        this.loginUser.password = this.newUser.password;
        this.onLogin();
      },
      error: (error) => {
        alert(error);
      }
    });
  }

  // Método para probar con usuario de prueba
  useTestAccount(): void {
    this.loginUser.correo = 'admin@tecnm.mx';
    this.loginUser.password = 'admin123';
  }
}
