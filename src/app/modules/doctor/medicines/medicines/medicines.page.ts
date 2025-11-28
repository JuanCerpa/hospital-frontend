import { Component, OnInit } from '@angular/core';
import { MedicineService } from '../../../../core/services/medicine.service';
import { Medicine } from '../../../../shared/models/medical-record.model';

@Component({
  selector: 'app-medicines',
  templateUrl: './medicines.page.html',
  styleUrls: ['./medicines.page.scss'],
  standalone: false
})
export class MedicinesPage implements OnInit {
  medicines: Medicine[] = [];
  loading = true;

  constructor(private medicineService: MedicineService) {}

  ngOnInit() {
    this.loadMedicines();
  }

  loadMedicines() {
    this.medicineService.getMedicines().subscribe({
      next: (data) => {
        this.medicines = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading medicines', err);
        this.loading = false;
      }
    });
  }
}
