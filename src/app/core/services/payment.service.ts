import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PaymentService {
  private baseUrl = environment.baseUrl;

  constructor(private http: HttpClient) { }

  createPayment(paymentData: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/payments`, paymentData);
  }

  confirmPayment(paymentId: number): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/payments/${paymentId}/confirm`, {});
  }

  getPaymentByAppointment(appointmentId: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/payments/appointment/${appointmentId}`);
  }

  getPatientPayments(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/payments/my-payments`);
  }
}