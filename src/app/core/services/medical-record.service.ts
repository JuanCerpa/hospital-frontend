import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class MedicalRecordService {
  private baseUrl = environment.baseUrl;

  constructor(private http: HttpClient) { }

  createMedicalRecord(recordData: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/medical-records`, recordData);
  }

  getPatientMedicalRecords(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/medical-records/my-records`);
  }

  getDoctorMedicalRecords(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/medical-records/doctor-records`);
  }

  addPrescription(medicalRecordId: number, prescriptionData: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/medical-records/${medicalRecordId}/prescriptions`, prescriptionData);
  }
}