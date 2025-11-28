import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class DoctorPublicService {
  private baseUrl = environment.baseUrl;

  constructor(private http: HttpClient) { }

  getAllDoctors(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/doctors`);
  }

  getDoctorById(id: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/doctors/${id}`);
  }

  getDoctorsBySpecialty(specialty: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/doctors/specialty/${specialty}`);
  }

  searchDoctors(query: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/doctors/search?query=${query}`);
  }

  getSpecialties(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/doctors/specialties`);
  }
}