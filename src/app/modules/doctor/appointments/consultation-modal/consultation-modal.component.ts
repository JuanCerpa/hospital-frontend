import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ModalController, ToastController } from '@ionic/angular';
import { Appointment } from '../../../../shared/models/appointment.model';
import { Medicine } from '../../../../shared/models/medical-record.model';
import { MedicineService } from '../../../../core/services/medicine.service';
import { MedicalRecordService } from '../../../../core/services/medical-record.service';

@Component({
  selector: 'app-consultation-modal',
  templateUrl: './consultation-modal.component.html',
  styleUrls: ['./consultation-modal.component.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, FormsModule]
})
export class ConsultationModalComponent implements OnInit {
  @Input() appointment!: Appointment;

  medicines: Medicine[] = [];
  filteredMedicines: Medicine[] = [];
  searchTerm: string = '';

  diagnosis: string = '';
  treatment: string = '';
  notes: string = '';
  symptoms: string = '';

  prescriptions: any[] = []; // { medicine: Medicine, dosage: string, instructions: string }

  constructor(
    private modalCtrl: ModalController,
    private medicineService: MedicineService,
    private medicalRecordService: MedicalRecordService,
    private toastCtrl: ToastController
  ) {}

  ngOnInit() {
    this.loadMedicines();
    this.symptoms = this.appointment.symptoms;
  }

  loadMedicines() {
    this.medicineService.getMedicines().subscribe({
      next: (data) => {
        this.medicines = data;
        this.filteredMedicines = data;
      },
      error: (err) => console.error('Error loading medicines', err)
    });
  }

  filterMedicines(event: any) {
    const searchTerm = event.target.value.toLowerCase();
    this.filteredMedicines = this.medicines.filter(m => 
      m.name.toLowerCase().includes(searchTerm) || 
      m.genericName.toLowerCase().includes(searchTerm)
    );
  }

  isPrescribed(medicine: Medicine): boolean {
    return !!this.prescriptions.find(p => p.medicine.id === medicine.id);
  }

  addPrescription(medicine: Medicine) {
    // Check if already added
    if (this.isPrescribed(medicine)) {
      return;
    }

    this.prescriptions.push({
      medicine: medicine,
      dosage: '',
      instructions: '',
      duration: '',
      frequency: '',
      quantityPrescribed: 1
    });
    this.presentToast(`Agregado: ${medicine.name}`);
  }

  removePrescription(index: number) {
    this.prescriptions.splice(index, 1);
  }

  removePrescriptionByMedId(medId: number) {
    const index = this.prescriptions.findIndex(p => p.medicine.id === medId);
    if (index > -1) {
      this.removePrescription(index);
    }
  }

  incrementQty(prescription: any) {
    if (prescription.quantityPrescribed < prescription.medicine.stock) {
      prescription.quantityPrescribed++;
    } else {
      this.presentToast(`Stock máximo alcanzado para ${prescription.medicine.name}`);
    }
  }

  decrementQty(prescription: any) {
    if (prescription.quantityPrescribed > 1) {
      prescription.quantityPrescribed--;
    }
  }

  async saveConsultation() {
    if (!this.diagnosis || !this.treatment) {
      this.presentToast('Por favor complete el diagnóstico y tratamiento');
      return;
    }

    const recordData = {
      appointmentId: this.appointment.id,
      symptoms: this.symptoms,
      diagnosis: this.diagnosis,
      treatment: this.treatment,
      notes: this.notes,
      vitalSigns: { // Placeholder, could be added to form
        bloodPressure: '120/80',
        heartRate: 70,
        temperature: 36.5,
        respiratoryRate: 16,
        oxygenSaturation: 98,
        weight: 70,
        height: 170,
        bmi: 24.2
      },
      prescriptions: this.prescriptions.map(p => ({
        medicineId: p.medicine.id,
        dosage: p.dosage,
        frequency: p.frequency,
        duration: p.duration,
        instructions: p.instructions,
        quantityPrescribed: p.quantityPrescribed
      }))
    };

    // Call service to save
    this.medicalRecordService.createMedicalRecord(recordData).subscribe({
      next: async (response) => {
        await this.presentToast('Consulta guardada exitosamente');
        this.modalCtrl.dismiss({
          role: 'confirm',
          data: response
        });
      },
      error: async (error) => {
        console.error('Error saving consultation:', error);
        await this.presentToast('Error al guardar la consulta');
      }
    });
  }

  cancel() {
    this.modalCtrl.dismiss(null, 'cancel');
  }

  async presentToast(message: string) {
    const toast = await this.toastCtrl.create({
      message: message,
      duration: 2000,
      position: 'bottom'
    });
    toast.present();
  }
}
