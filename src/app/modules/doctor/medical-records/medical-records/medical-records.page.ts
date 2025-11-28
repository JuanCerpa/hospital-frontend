import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DoctorService } from '../../../../core/services/doctor.service';
import { Appointment } from '../../../../shared/models/appointment.model';
import { MedicalRecordRequest, PrescriptionRequest } from '../../../../shared/models/medical-record.model';

@Component({
  selector: 'app-medical-records',
  templateUrl: './medical-records.page.html',
  styleUrls: ['./medical-records.page.scss'],
  standalone: false
})
export class MedicalRecordsPage implements OnInit {
  appointments: Appointment[] = [];
  medicalRecordForm: FormGroup;
  prescriptionForm: FormGroup;
  selectedAppointment: Appointment | null = null;
  loading = false;
  showPrescriptionForm = false;
  message = '';

  // Datos de ejemplo para medicinas (deberías tener un servicio para esto)
  medicines = [
    { id: 1, name: 'Paracetamol' },
    { id: 2, name: 'Ibuprofeno' },
    { id: 3, name: 'Amoxicilina' },
    { id: 4, name: 'Loratadina' }
  ];

  constructor(
    private doctorService: DoctorService,
    private fb: FormBuilder
  ) {
    this.medicalRecordForm = this.createMedicalRecordForm();
    this.prescriptionForm = this.createPrescriptionForm();
  }

  ngOnInit() {
    this.loadAppointments();
  }

  createMedicalRecordForm(): FormGroup {
    return this.fb.group({
      appointmentId: ['', Validators.required],
      symptoms: ['', Validators.required],
      diagnosis: ['', Validators.required],
      treatment: ['', Validators.required],
      notes: [''],
      vitalSigns: this.fb.group({
        bloodPressure: [''],
        heartRate: [''],
        temperature: [''],
        respiratoryRate: [''],
        oxygenSaturation: [''],
        weight: [''],
        height: [''],
        bmi: ['']
      })
    });
  }

  createPrescriptionForm(): FormGroup {
    return this.fb.group({
      medicineId: ['', Validators.required],
      dosage: ['', Validators.required],
      frequency: ['', Validators.required],
      duration: ['', Validators.required],
      instructions: [''],
      quantityPrescribed: ['', [Validators.required, Validators.min(1)]]
    });
  }

  loadAppointments(): void {
    this.doctorService.getAppointments().subscribe({
      next: (response) => {
        if (response.success) {
          this.appointments = response.data;
        }
      },
      error: (error) => {
        console.error('Error loading appointments:', error);
      }
    });
  }

  selectAppointment(appointment: Appointment): void {
  this.selectedAppointment = appointment;
  this.medicalRecordForm.patchValue({
    appointmentId: appointment.id // ← Quitar el "this.selectedAppointment"
  });
  this.showPrescriptionForm = false;
  this.message = '';
}

  onSubmitMedicalRecord(): void {
    if (this.medicalRecordForm.valid) {
      this.loading = true;
      this.doctorService.createMedicalRecord(this.medicalRecordForm.value).subscribe({
        next: (response) => {
          if (response.success) {
            this.message = 'Historia clínica creada exitosamente';
            this.medicalRecordForm.reset();
            this.selectedAppointment = null;
            this.showPrescriptionForm = false;
          } else {
            this.message = response.message;
          }
          this.loading = false;
        },
        error: (error) => {
          this.message = 'Error al crear la historia clínica';
          this.loading = false;
          console.error('Create medical record error:', error);
        }
      });
    }
  }

  togglePrescriptionForm(): void {
    this.showPrescriptionForm = !this.showPrescriptionForm;
    if (this.showPrescriptionForm) {
      this.prescriptionForm.reset();
    }
  }

  onSubmitPrescription(): void {
    if (this.prescriptionForm.valid && this.selectedAppointment) {
      this.loading = true;
      // En un caso real, necesitarías el ID del registro médico creado
      const medicalRecordId = 1; // Esto debería venir de la historia clínica recién creada
      
      this.doctorService.addPrescription(medicalRecordId, this.prescriptionForm.value).subscribe({
        next: (response) => {
          if (response.success) {
            this.message = 'Prescripción agregada exitosamente';
            this.prescriptionForm.reset();
            this.showPrescriptionForm = false;
          } else {
            this.message = response.message;
          }
          this.loading = false;
        },
        error: (error) => {
          this.message = 'Error al agregar la prescripción';
          this.loading = false;
          console.error('Add prescription error:', error);
        }
      });
    }
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleString('es-ES');
  }
}