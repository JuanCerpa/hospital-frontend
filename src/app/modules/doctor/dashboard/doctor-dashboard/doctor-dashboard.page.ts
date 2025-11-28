import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import { DoctorService } from '../../../../core/services/doctor.service';
import { User } from '../../../../shared/models/user.model';
import { Appointment } from '../../../../shared/models/appointment.model';



@Component({
  selector: 'app-doctor-dashboard',
  templateUrl: './doctor-dashboard.page.html',
  styleUrls: ['./doctor-dashboard.page.scss'],
  standalone: false
})
export class DoctorDashboardPage implements OnInit {
  currentUser: User | null = null;
  appointments: Appointment[] = [];
  loading = true;

  scheduledAppointmentsCount = 0;
  todayAppointmentsCount = 0;
  upcomingAppointments: Appointment[] = [];
  scheduledAppointments: Appointment[] = [];

  constructor(
    private authService: AuthService,
    private doctorService: DoctorService,
    private router: Router
  ) {}

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    this.loadAppointments();
  }

  loadAppointments(): void {
    this.doctorService.getAppointments().subscribe({
      next: (response) => {
        if (response.success) {
          this.appointments = response.data;
          this.calculateAppointmentStats();
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading appointments:', error);
        this.loading = false;
        this.appointments = [];
      }
    });
  }

  calculateAppointmentStats(): void {
    const now = new Date();
    
    // Citas programadas (SCHEDULED)
    this.scheduledAppointments = this.appointments.filter(
      a => a.status === 'SCHEDULED'
    );
    this.scheduledAppointmentsCount = this.scheduledAppointments.length;

    // Citas de hoy (independientemente del estado)
    const today = new Date().toDateString();
    this.todayAppointmentsCount = this.appointments.filter(app => 
      new Date(app.appointmentDate).toDateString() === today
    ).length;

    // Próximas citas (todas las futuras, incluyendo SCHEDULED)
    this.upcomingAppointments = this.appointments
      .filter(app => new Date(app.appointmentDate) > now)
      .sort((a, b) => new Date(a.appointmentDate).getTime() - new Date(b.appointmentDate).getTime())
      .slice(0, 5);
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
    this.router.navigate([`/doctor/${route}`]);
  }

  navigateToMedicalRecord(appointment: Appointment): void {
    this.router.navigate(['/doctor/medical-records'], {
      state: { selectedAppointment: appointment }
    });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }
}