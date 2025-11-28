import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { PatientService } from '../../../core/services/patient.service';
import { DoctorPublicService } from '../../../core/services/doctor-public.service';
import { User } from '../../../shared/models/user.model';
import { Appointment } from '../../../shared/models/appointment.model';

@Component({
  selector: 'app-patient-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
  standalone: false
})
export class DashboardPage implements OnInit {
  currentUser: User | null = null;
  appointments: Appointment[] = [];
  upcomingAppointments: Appointment[] = [];
  doctors: any[] = [];
  filteredDoctors: any[] = [];
  specialties: string[] = [];
  loading = true;
  loadingDoctors = true;
  selectedSpecialty = 'ALL';

  completedAppointmentsCount = 0;
  totalAppointmentsCount = 0;
  upcomingAppointmentsCount = 0;

  constructor(
    private authService: AuthService,
    private patientService: PatientService,
    private doctorPublicService: DoctorPublicService,
    private router: Router
  ) {}

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    this.loadAppointments();
    this.loadDoctors();
    this.loadSpecialties();
  }

  loadAppointments(): void {
    this.patientService.getMyAppointments().subscribe({
      next: (response) => {
        if (response.success) {
          this.appointments = response.data;
          this.calculateStats();
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading appointments:', error);
        this.loading = false;
      }
    });
  }

  loadDoctors(): void {
    this.loadingDoctors = true;
    this.doctorPublicService.getAllDoctors().subscribe({
      next: (response) => {
        if (response.success) {
          this.doctors = response.data.map((doc: any) => {
            // Defensive coding for experience field
            if (doc.yearsExperience === undefined && doc.years_experience !== undefined) {
              doc.yearsExperience = doc.years_experience;
            }
            // Fix image URL
            if (doc.user && doc.user.profileImage) {
              doc.user.profileImage = this.resolveImageUrl(doc.user.profileImage);
            }
            return doc;
          });
          this.filteredDoctors = this.doctors;
        }
        this.loadingDoctors = false;
      },
      error: (error) => {
        console.error('Error loading doctors:', error);
        this.loadingDoctors = false;
      }
    });
  }

  private resolveImageUrl(path: string | undefined): string | undefined {
    if (!path) return undefined;
    if (path.startsWith('http')) return path;
    return `http://localhost:8080${path.startsWith('/') ? '' : '/'}${path}`;
  }

  loadSpecialties(): void {
    this.doctorPublicService.getSpecialties().subscribe({
      next: (response) => {
        if (response.success) {
          this.specialties = response.data;
        }
      },
      error: (error) => {
        console.error('Error loading specialties:', error);
      }
    });
  }

  calculateStats(): void {
    const now = new Date();
    
    this.completedAppointmentsCount = this.appointments.filter(
      app => app.status === 'COMPLETED'
    ).length;

    this.totalAppointmentsCount = this.appointments.length;

    this.upcomingAppointments = this.appointments
      .filter(app => new Date(app.appointmentDate) > now && app.status === 'SCHEDULED')
      .sort((a, b) => new Date(a.appointmentDate).getTime() - new Date(b.appointmentDate).getTime())
      .slice(0, 3);

    this.upcomingAppointmentsCount = this.upcomingAppointments.length;
  }

  filterDoctorsBySpecialty(event: any): void {
    this.selectedSpecialty = event.detail.value;
    
    if (this.selectedSpecialty === 'ALL') {
      this.filteredDoctors = this.doctors;
    } else {
      this.filteredDoctors = this.doctors.filter(
        doctor => doctor.specialty === this.selectedSpecialty
      );
    }
  }

  viewDoctorDetail(doctor: any): void {
    this.router.navigate(['/patient/doctor-detail', doctor.id]);
  }

  bookAppointment(doctor: any): void {
    this.router.navigate(['/patient/book-appointment'], {
      state: { selectedDoctor: doctor }
    });
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'SCHEDULED': return 'warning';
      case 'CONFIRMED': return 'primary';
      case 'COMPLETED': return 'success';
      case 'CANCELLED': return 'danger';
      default: return 'medium';
    }
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleString('es-ES', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  navigateTo(route: string): void {
    this.router.navigate([`/patient/${route}`]);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }
}