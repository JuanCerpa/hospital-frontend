import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { DoctorPublicService } from '../../../core/services/doctor-public.service';
import { ReviewService } from '../../../core/services/review.service';

@Component({
  selector: 'app-doctor-detail',
  templateUrl: './doctor-detail.page.html',
  styleUrls: ['./doctor-detail.page.scss'],
  standalone: false
})
export class DoctorDetailPage implements OnInit {
  doctor: any = null;
  reviews: any[] = [];
  reviewStats: any = null;
  loading = true;
  loadingReviews = true;
  
  showReviewForm = false;
  newReview = {
    rating: 0,
    comment: ''
  };
  submittingReview = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private doctorPublicService: DoctorPublicService,
    private reviewService: ReviewService,
    private toastController: ToastController
  ) {}

  ngOnInit() {
    const doctorId = this.route.snapshot.paramMap.get('id');
    if (doctorId) {
      this.loadDoctorDetail(parseInt(doctorId));
      this.loadDoctorReviews(parseInt(doctorId));
    }
  }

  loadDoctorDetail(doctorId: number): void {
    this.doctorPublicService.getDoctorById(doctorId).subscribe({
      next: (response) => {
        if (response.success) {
          this.doctor = response.data;
          // Defensive coding for experience field
          if (this.doctor && this.doctor.yearsExperience === undefined && this.doctor.years_experience !== undefined) {
            this.doctor.yearsExperience = this.doctor.years_experience;
          }
          // Fix image URL
          if (this.doctor && this.doctor.user && this.doctor.user.profileImage) {
            this.doctor.user.profileImage = this.resolveImageUrl(this.doctor.user.profileImage);
          }
          console.log('Doctor loaded:', this.doctor);
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading doctor details:', error);
        this.loading = false;
      }
    });
  }

  private resolveImageUrl(path: string | undefined): string | undefined {
    if (!path) return undefined;
    if (path.startsWith('http')) return path;
    return `http://localhost:8080${path.startsWith('/') ? '' : '/'}${path}`;
  }

  loadDoctorReviews(doctorId: number): void {
    this.loadingReviews = true;
    this.reviewService.getDoctorReviews(doctorId).subscribe({
      next: (response) => {
        if (response.success) {
          this.reviews = response.data;
        }
        this.loadingReviews = false;
      },
      error: (error) => {
        console.error('Error loading reviews:', error);
        this.loadingReviews = false;
      }
    });

    this.reviewService.getDoctorReviewStats(doctorId).subscribe({
      next: (response) => {
        if (response.success) {
          this.reviewStats = response.data;
        }
      },
      error: (error) => {
        console.error('Error loading review stats:', error);
      }
    });
  }

  bookAppointment(): void {
    this.router.navigate(['/patient/book-appointment'], {
      state: { selectedDoctor: this.doctor }
    });
  }

  toggleReviewForm(): void {
    this.showReviewForm = !this.showReviewForm;
    if (!this.showReviewForm) {
      this.newReview = { rating: 0, comment: '' };
    }
  }

  setRating(rating: number): void {
    this.newReview.rating = rating;
  }

  async submitReview(): Promise<void> {
    if (this.newReview.rating === 0) {
      const toast = await this.toastController.create({
        message: 'Por favor seleccione una calificación',
        duration: 2000,
        color: 'warning'
      });
      await toast.present();
      return;
    }

    if (!this.newReview.comment.trim()) {
      const toast = await this.toastController.create({
        message: 'Por favor escriba un comentario',
        duration: 2000,
        color: 'warning'
      });
      await toast.present();
      return;
    }

    this.submittingReview = true;
    const reviewData = {
      doctorId: this.doctor.id,
      rating: this.newReview.rating,
      comment: this.newReview.comment
    };

    this.reviewService.createReview(reviewData).subscribe({
      next: async (response) => {
        this.submittingReview = false;
        this.showReviewForm = false;
        this.newReview = { rating: 0, comment: '' };
        
        const toast = await this.toastController.create({
          message: 'Reseña enviada correctamente',
          duration: 2000,
          color: 'success'
        });
        await toast.present();
        
        // Reload reviews
        if (this.doctor) {
          this.loadDoctorReviews(this.doctor.id);
        }
      },
      error: async (error) => {
        console.error('Error submitting review:', error);
        this.submittingReview = false;
        const toast = await this.toastController.create({
          message: 'Error al enviar la reseña. Intente nuevamente.',
          duration: 2000,
          color: 'danger'
        });
        await toast.present();
      }
    });
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('es-ES');
  }
}