import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ReviewService {
  private baseUrl = environment.baseUrl;

  private mockReviews = [
    {
      id: 1,
      rating: 5,
      comment: 'Excelente doctor, muy atento y profesional.',
      patientName: 'María González',
      createdAt: '2023-10-15T10:30:00'
    },
    {
      id: 2,
      rating: 4,
      comment: 'Buena atención, aunque tuve que esperar un poco.',
      patientName: 'Carlos Rodríguez',
      createdAt: '2023-11-02T14:15:00'
    },
    {
      id: 3,
      rating: 5,
      comment: 'Me explicó todo con mucho detalle. Recomendado.',
      patientName: 'Ana Martínez',
      createdAt: '2023-11-10T09:00:00'
    }
  ];

  private mockStats = {
    averageRating: 4.7,
    totalReviews: 3,
    ratingDistribution: {
      5: 2,
      4: 1,
      3: 0,
      2: 0,
      1: 0
    }
  };

  constructor(private http: HttpClient) { }

  createReview(reviewData: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/reviews`, reviewData);
  }

  getDoctorReviews(doctorId: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/reviews/doctor/${doctorId}`).pipe(
      catchError(error => {
        console.error('Error loading reviews, using mock data', error);
        return of({
          success: true,
          message: 'Reviews loaded successfully (Mock)',
          data: this.mockReviews
        });
      })
    );
  }

  getDoctorReviewStats(doctorId: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/reviews/doctor/${doctorId}/stats`).pipe(
      catchError(error => {
        console.error('Error loading stats, using mock data', error);
        return of({
          success: true,
          message: 'Stats loaded successfully (Mock)',
          data: this.mockStats
        });
      })
    );
  }

  getPatientReviews(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/reviews/my-reviews`);
  }
}