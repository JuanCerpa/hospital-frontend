import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms'; // ← AÑADIR ReactiveFormsModule

import { IonicModule } from '@ionic/angular';

import { MedicalRecordsPageRoutingModule } from './medical-records-routing.module';

import { MedicalRecordsPage } from './medical-records.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule, // ← AÑADIR ESTO
    IonicModule,
    MedicalRecordsPageRoutingModule
  ],
  declarations: [MedicalRecordsPage]
})
export class MedicalRecordsPageModule {}