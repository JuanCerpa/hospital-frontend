import { Component, OnInit } from '@angular/core';
import { PatientService } from '../../../core/services/patient.service';
import { Appointment } from '../../../shared/models/appointment.model';

@Component({
  selector: 'app-patient-appointments',
  templateUrl: './appointments.page.html',
  styleUrls: ['./appointments.page.scss'],
  standalone: false
})

export class AppointmentsPage implements OnInit {
  appointments: Appointment[] = [];
  filteredAppointments: Appointment[] = [];
  loading = true;
  selectedStatus = 'ALL';

  statuses = [
    { value: 'ALL', label: 'Todas' },
    { value: 'SCHEDULED', label: 'Programadas' },
    { value: 'CONFIRMED', label: 'Confirmadas' },
    { value: 'COMPLETED', label: 'Completadas' },
    { value: 'CANCELLED', label: 'Canceladas' }
  ];

  constructor(private patientService: PatientService) {}

  ngOnInit() {
    this.loadAppointments();
  }

  loadAppointments(): void {
    this.patientService.getMyAppointments().subscribe({
      next: (response) => {
        if (response.success) {
          this.appointments = response.data.map((app: any) => ({
            ...app,
            doctor: {
              ...app.doctor,
              yearsExperience: app.doctor.years_experience || app.doctor.yearsExperience || 0,
              rating: app.doctor.rating || 0,
              totalReviews: app.doctor.total_reviews || app.doctor.totalReviews || 0,
              consultationFee: app.doctor.consultation_fee || app.doctor.consultationFee || 0,
              user: {
                ...app.doctor.user,
                profileImage: this.resolveImageUrl(app.doctor.user?.profileImage)
              }
            }
          }));
          this.filteredAppointments = this.appointments;
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading appointments:', error);
        this.loading = false;
      }
    });
  }

  private resolveImageUrl(path: string | undefined): string | undefined {
    if (!path) return undefined;
    if (path.startsWith('http')) return path;
    return `http://localhost:8080${path.startsWith('/') ? '' : '/'}${path}`;
  }

  filterAppointments(): void {
    if (this.selectedStatus === 'ALL') {
      this.filteredAppointments = this.appointments;
    } else {
      this.filteredAppointments = this.appointments.filter(
        app => app.status === this.selectedStatus
      );
    }
  }

  onStatusChange(event: any): void {
    this.selectedStatus = event.detail.value;
    this.filterAppointments();
  }

  cancelAppointment(appointmentId: number): void {
    if (confirm('¿Está seguro de que desea cancelar esta cita?')) {
      this.patientService.cancelAppointment(appointmentId).subscribe({
        next: (response) => {
          if (response.success) {
            this.loadAppointments(); // Recargar la lista
          }
        },
        error: (error) => {
          console.error('Error canceling appointment:', error);
        }
      });
    }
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
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  canCancel(appointment: Appointment): boolean {
    const appointmentDate = new Date(appointment.appointmentDate);
    const now = new Date();
    const hoursDifference = (appointmentDate.getTime() - now.getTime()) / (1000 * 60 * 60);
    
    return appointment.status === 'SCHEDULED' && hoursDifference > 24;
  }
}