import { Component, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { DoctorService } from '../../../../core/services/doctor.service';
import { Appointment } from '../../../../shared/models/appointment.model';
import { ConsultationModalComponent } from '../consultation-modal/consultation-modal.component';

@Component({
  selector: 'app-appointments',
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

  constructor(
    private doctorService: DoctorService,
    private modalCtrl: ModalController
  ) {}

  ngOnInit() {
    this.loadAppointments();
  }

  async attendAppointment(appointment: Appointment) {
    const modal = await this.modalCtrl.create({
      component: ConsultationModalComponent,
      componentProps: {
        appointment: appointment
      }
    });

    modal.onDidDismiss().then((result) => {
      if (result.role === 'confirm') {
        this.loadAppointments(); // Reload to update status if changed
      }
    });

    await modal.present();
  }

  loadAppointments(): void {
    this.doctorService.getAppointments().subscribe({
      next: (response) => {
        if (response.success) {
          this.appointments = response.data;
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
    return new Date(dateString).toLocaleString('es-ES');
  }
}