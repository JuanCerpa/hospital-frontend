import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { PatientService } from '../../../core/services/patient.service';

@Component({
  selector: 'app-book-appointment',
  templateUrl: './book-appointment.page.html',
  styleUrls: ['./book-appointment.page.scss'],
  standalone: false
})
export class BookAppointmentPage implements OnInit {
  appointmentForm: FormGroup;
  doctors: any[] = [];
  availableSlots: any[] = [];
  filteredDoctors: any[] = [];
  specialties: string[] = [];
  loading = false;
  searching = false;
  showSlots = false;
  message = '';
  selectedDoctor: any = null;
  selectedDate: string = '';
  selectedSlotIso: string | null = null;
  minDate: string = '';

  constructor(
    private fb: FormBuilder,
    private patientService: PatientService,
    private router: Router
  ) {
    this.appointmentForm = this.createAppointmentForm();
    this.minDate = new Date().toISOString().split('T')[0];
  }

  ngOnInit() {
    this.loadDoctors();
  }

  createAppointmentForm(): FormGroup {
    return this.fb.group({
      specialty: ['', Validators.required],
      doctorId: ['', Validators.required],
      appointmentDate: ['', Validators.required],
      type: ['CONSULTATION', Validators.required],
      reason: ['', [Validators.required, Validators.minLength(10)]],
      symptoms: ['', [Validators.required, Validators.minLength(10)]]
    });
  }

  loadDoctors(): void {
    this.loading = true;
    this.patientService.getDoctors().subscribe({
      next: (response) => {
        if (response.success) {
          this.doctors = response.data.map((doctor: any) => ({
            ...doctor,
            yearsExperience: doctor.years_experience || doctor.yearsExperience || 0,
            rating: doctor.rating || 0,
            totalReviews: doctor.total_reviews || doctor.totalReviews || 0,
            consultationFee: doctor.consultation_fee || doctor.consultationFee || 0,
            user: {
              ...doctor.user,
              profileImage: this.resolveImageUrl(doctor.user?.profileImage)
            }
          }));
          this.filteredDoctors = this.doctors;
          this.extractSpecialties();
          this.checkPreSelectedDoctor();
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading doctors:', error);
        this.loading = false;
      }
    });
  }

  private resolveImageUrl(path: string | undefined): string | undefined {
    if (!path) return undefined;
    if (path.startsWith('http')) return path;
    return `http://localhost:8080${path.startsWith('/') ? '' : '/'}${path}`;
  }

  checkPreSelectedDoctor(): void {
    const state = this.router.getCurrentNavigation()?.extras.state || history.state;
    if (state && state['selectedDoctor']) {
      const preSelected = state['selectedDoctor'];
      // Find the doctor in our loaded list to ensure we have the full object with mapped properties
      const doctor = this.doctors.find(d => d.id === preSelected.id);
      
      if (doctor) {
        this.selectedDoctor = doctor;
        this.appointmentForm.patchValue({
          specialty: doctor.specialty,
          doctorId: doctor.id
        });
        // Filter the list but keep the selection
        this.filteredDoctors = this.doctors.filter(d => d.specialty === doctor.specialty);
      }
    }
  }

  extractSpecialties(): void {
    this.specialties = [...new Set(this.doctors.map(doctor => doctor.specialty))];
  }

  onSpecialtyChange(): void {
    const specialty = this.appointmentForm.get('specialty')?.value;
    if (specialty) {
      this.filteredDoctors = this.doctors.filter(doctor => doctor.specialty === specialty);
    } else {
      this.filteredDoctors = this.doctors;
    }
    this.appointmentForm.patchValue({ doctorId: '' });
    this.selectedDoctor = null;
    this.showSlots = false;
    this.availableSlots = [];
    this.selectedSlotIso = null;
  }

  onDoctorChange(): void {
    const doctorId = this.appointmentForm.get('doctorId')?.value;
    this.selectedDoctor = this.doctors.find(d => d.id === doctorId);
    this.showSlots = false;
    this.availableSlots = [];
    this.selectedSlotIso = null;
    
    // If date is already selected, reload slots for new doctor
    const date = this.appointmentForm.get('appointmentDate')?.value;
    if (date && doctorId) {
      this.onDateChange();
    }
  }

  onDateChange(): void {
    const doctorId = this.appointmentForm.get('doctorId')?.value;
    const date = this.appointmentForm.get('appointmentDate')?.value;
    
    this.selectedSlotIso = null; // Reset selected slot when date changes
    this.message = '';
    this.showSlots = false;
    this.availableSlots = [];

    // Validate date format YYYY-MM-DD and ensure it's a complete date
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (doctorId && date && dateRegex.test(date)) {
      const year = parseInt(date.split('-')[0]);
      if (year > 1900 && year < 2100) {
        this.loadAvailableSlots(doctorId, date);
      }
    }
  }

  loadAvailableSlots(doctorId: number, date: string): void {
    this.searching = true;
    this.patientService.getAvailableSlots(doctorId, date).subscribe({
      next: (response) => {
        if (response.success) {
          this.availableSlots = response.data.filter((slot: any) => slot.available);
          this.showSlots = true;
        } else {
          this.message = response.message || 'No se pudieron cargar los horarios';
        }
        this.searching = false;
      },
      error: (error) => {
        console.error('Error loading available slots:', error);
        if (error.status === 400) {
           this.message = 'Error en la solicitud de horarios. Verifique la fecha.';
        } else {
           this.message = 'Error al cargar horarios disponibles';
        }
        this.searching = false;
      }
    });
  }

  selectSlot(slot: any): void {
    this.selectedSlotIso = slot.startTime;
    this.message = `Horario seleccionado: ${this.formatTime(slot.startTime)} - ${this.formatTime(slot.endTime)}`;
  }

  onSubmit(): void {
    if (this.appointmentForm.valid) {
      if (!this.selectedSlotIso) {
        this.message = 'Por favor seleccione un horario disponible';
        return;
      }

      this.loading = true;
      const payload = {
        ...this.appointmentForm.value,
        appointmentDate: this.selectedSlotIso // Use the full ISO string for the backend
      };

      this.patientService.createAppointment(payload).subscribe({
        next: (response) => {
          if (response.success) {
            this.message = 'Cita agendada exitosamente';
            setTimeout(() => {
              this.router.navigate(['/patient/appointments']);
            }, 2000);
          } else {
            this.message = response.message;
          }
          this.loading = false;
        },
        error: (error) => {
          this.message = 'Error al agendar la cita';
          this.loading = false;
          console.error('Create appointment error:', error);
        }
      });
    } else {
      this.message = 'Por favor complete todos los campos requeridos correctamente.';
      this.appointmentForm.markAllAsTouched();
    }
  }

  formatTime(dateString: string): string {
    return new Date(dateString).toLocaleString('es-ES', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }
}