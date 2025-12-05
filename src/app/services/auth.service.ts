import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from './api.service';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<any>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(
    private apiService: ApiService,
    private router: Router
  ) {
    this.loadCurrentUser();
  }

  private loadCurrentUser() {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('currentUser');

    if (token && user) {
      this.currentUserSubject.next(JSON.parse(user));
    }
  }

  login(correo: string, password: string): Observable<any> {
    return new Observable(observer => {
      this.apiService.login(correo, password).subscribe({
        next: (response) => {
          if (response.success) {
            localStorage.setItem('token', response.token);
            localStorage.setItem('currentUser', JSON.stringify(response.user));
            this.currentUserSubject.next(response.user);
            observer.next(response);
            observer.complete();
          } else {
            observer.error(response.message);
          }
        },
        error: (error) => {
          observer.error(error.error?.message || 'Error de conexión');
        }
      });
    });
  }

  register(userData: any): Observable<any> {
    return new Observable(observer => {
      this.apiService.register(userData).subscribe({
        next: (response) => {
          if (response.success) {
            localStorage.setItem('token', response.token);
            localStorage.setItem('currentUser', JSON.stringify(response.user));
            this.currentUserSubject.next(response.user);
            observer.next(response);
            observer.complete();
          } else {
            observer.error(response.message);
          }
        },
        error: (error) => {
          observer.error(error.error?.message || 'Error de conexión');
        }
      });
    });
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem('token');
  }

  getCurrentUser(): any {
    return this.currentUserSubject.value;
  }

  updateUserProfile(userData: any): void {
    const currentUser = this.getCurrentUser();
    const updatedUser = { ...currentUser, ...userData };
    localStorage.setItem('currentUser', JSON.stringify(updatedUser));
    this.currentUserSubject.next(updatedUser);
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }
}
