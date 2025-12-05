import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

const API_URL = 'http://localhost:3000/api';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  constructor(private http: HttpClient) {}

  private getHeaders() {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  // Auth endpoints
  login(correo: string, password: string): Observable<any> {
    return this.http.post(`${API_URL}/auth/login`, { correo, password });
  }

  register(userData: any): Observable<any> {
    return this.http.post(`${API_URL}/auth/register`, userData);
  }

  getProfile(): Observable<any> {
    return this.http.get(`${API_URL}/auth/profile`, { headers: this.getHeaders() });
  }

  updateProfile(profileData: any): Observable<any> {
    return this.http.put(`${API_URL}/auth/profile`, profileData, { headers: this.getHeaders() });
  }

  // Tec endpoints
  getTecs(): Observable<any> {
    return this.http.get(`${API_URL}/tecs`, { headers: this.getHeaders() });
  }

  getTecById(id: number): Observable<any> {
    return this.http.get(`${API_URL}/tecs/${id}`, { headers: this.getHeaders() });
  }

  createTec(tecData: any): Observable<any> {
    return this.http.post(`${API_URL}/tecs`, tecData, { headers: this.getHeaders() });
  }

  updateTec(id: number, tecData: any): Observable<any> {
    return this.http.put(`${API_URL}/tecs/${id}`, tecData, { headers: this.getHeaders() });
  }

  deleteTec(id: number): Observable<any> {
    return this.http.delete(`${API_URL}/tecs/${id}`, { headers: this.getHeaders() });
  }

  // Career endpoints
  getCareersByTec(tec_id: number): Observable<any> {
    return this.http.get(`${API_URL}/careers/tec/${tec_id}`, { headers: this.getHeaders() });
  }

  createCareer(careerData: any): Observable<any> {
    return this.http.post(`${API_URL}/careers`, careerData, { headers: this.getHeaders() });
  }

  updateCareer(id: number, careerData: any): Observable<any> {
    return this.http.put(`${API_URL}/careers/${id}`, careerData, { headers: this.getHeaders() });
  }

  deleteCareer(id: number): Observable<any> {
    return this.http.delete(`${API_URL}/careers/${id}`, { headers: this.getHeaders() });
  }
}
