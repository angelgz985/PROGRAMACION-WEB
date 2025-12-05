import { Routes } from '@angular/router';
import { Login } from './components/login/login';
import { Dashboard } from './components/dashboard/dashboard';
import { Consultar } from './components/consultar/consultar';
import { CarrerasRegister } from './components/carreras-register/carreras-register';
import { RegisterComponent } from './components/register/register';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'dashboard', component: Dashboard },
  { path: 'consultar', component: Consultar },
  { path: 'carreras-register', component: CarrerasRegister },
  { path: 'register', component: RegisterComponent },
  { path: '**', redirectTo: '/login' }
];
