import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DataService {
  constructor(private apiService: ApiService) {}

  // Tec methods
  getAllTecs(): Observable<any> {
    return this.apiService.getTecs();
  }

  getTecById(id: number): Observable<any> {
    return this.apiService.getTecById(id);
  }

  addTec(tecData: any): Observable<any> {
    return this.apiService.createTec(tecData);
  }

  updateTec(id: number, tecData: any): Observable<any> {
    return this.apiService.updateTec(id, tecData);
  }

  deleteTec(id: number): Observable<any> {
    return this.apiService.deleteTec(id);
  }

  // Career methods
  getCareersByTec(tec_id: number): Observable<any> {
    return this.apiService.getCareersByTec(tec_id);
  }

  addCareerToTec(tec_id: number, careerData: any): Observable<any> {
    const data = { ...careerData, tec_id };
    return this.apiService.createCareer(data);
  }

  updateCareer(tec_id: number, career_id: number, careerData: any): Observable<any> {
    return this.apiService.updateCareer(career_id, careerData);
  }

  deleteCareer(tec_id: number, career_id: number): Observable<any> {
    return this.apiService.deleteCareer(career_id);
  }

  // User methods
  getCurrentUserProfile(): Observable<any> {
    return this.apiService.getProfile();
  }

  updateUserProfile(profileData: any): Observable<any> {
    return this.apiService.updateProfile(profileData);
  }
}
