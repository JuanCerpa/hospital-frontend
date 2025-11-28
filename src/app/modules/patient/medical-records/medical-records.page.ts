import { Component, OnInit } from '@angular/core';
import { PatientService } from '../../../core/services/patient.service';
import { MedicalRecord } from '../../../shared/models/medical-record.model';

@Component({
  selector: 'app-medical-records',
  templateUrl: './medical-records.page.html',
  styleUrls: ['./medical-records.page.scss'],
  standalone: false
})
export class MedicalRecordsPage implements OnInit {
  medicalRecords: MedicalRecord[] = [];
  loading = true;

  constructor(private patientService: PatientService) {}

  ngOnInit() {
    this.loadMedicalRecords();
  }

  loadMedicalRecords(): void {
    this.patientService.getMyMedicalRecords().subscribe({
      next: (response) => {
        if (response.success) {
          this.medicalRecords = response.data;
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading medical records:', error);
        this.loading = false;
      }
    });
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
}