import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Medicine } from '../../shared/models/medical-record.model';

@Injectable({
  providedIn: 'root'
})
export class MedicineService {
  private baseUrl = environment.baseUrl;

  private mockMedicines: Medicine[] = [
    {
      id: 1,
      name: 'Paracetamol',
      genericName: 'Acetaminofén',
      description: 'Analgésico y antipirético eficaz para el control del dolor leve a moderado y la fiebre.',
      category: 'ANALGESIC',
      manufacturer: 'Genérico',
      stock: 100,
      minStock: 10,
      price: 5.00,
      expirationDate: '2026-12-31',
      requiresPrescription: false,
      sideEffects: 'Nauseas, erupciones cutáneas',
      dosageInstructions: '500mg cada 8 horas',
      active: true,
      imageUrl: 'https://nrnmdzzbtihxfvyvpops.supabase.co/storage/v1/object/public/medicines-images/download.jfif',
      createdAt: new Date().toISOString()
    },
    {
      id: 2,
      name: 'Amoxicilina',
      genericName: 'Amoxicilina',
      description: 'Antibiótico de amplio espectro utilizado para tratar infecciones bacterianas.',
      category: 'ANTIBIOTIC',
      manufacturer: 'Bayer',
      stock: 50,
      minStock: 5,
      price: 12.50,
      expirationDate: '2025-06-30',
      requiresPrescription: true,
      sideEffects: 'Diarrea, malestar estomacal',
      dosageInstructions: '500mg cada 8 horas por 7 días',
      active: true,
      imageUrl: 'https://nrnmdzzbtihxfvyvpops.supabase.co/storage/v1/object/public/medicines-images/download%20(1).jfif',
      createdAt: new Date().toISOString()
    },
    {
      id: 3,
      name: 'Ibuprofeno',
      genericName: 'Ibuprofeno',
      description: 'Antiinflamatorio no esteroideo (AINE) utilizado para tratar el dolor, la fiebre y la inflamación.',
      category: 'ANALGESIC',
      manufacturer: 'Pfizer',
      stock: 75,
      minStock: 15,
      price: 8.00,
      expirationDate: '2027-01-15',
      requiresPrescription: false,
      sideEffects: 'Acidez estomacal, mareos',
      dosageInstructions: '400mg cada 6-8 horas',
      active: true,
      imageUrl: 'https://nrnmdzzbtihxfvyvpops.supabase.co/storage/v1/object/public/medicines-images/360_F_320340368_3S52L7ICrOQTWmbaTbPtxzwtgJXttUrm.jpg',
      createdAt: new Date().toISOString()
    },
    {
      id: 4,
      name: 'Loratadina',
      genericName: 'Loratadina',
      description: 'Antihistamínico que reduce los efectos de la histamina química natural en el cuerpo.',
      category: 'ANTIHISTAMINE',
      manufacturer: 'Mk',
      stock: 200,
      minStock: 20,
      price: 4.50,
      expirationDate: '2026-05-20',
      requiresPrescription: false,
      sideEffects: 'Dolor de cabeza, somnolencia',
      dosageInstructions: '10mg una vez al día',
      active: true,
      imageUrl: 'https://nrnmdzzbtihxfvyvpops.supabase.co/storage/v1/object/public/medicines-images/Loratadina_10MG_30C_BE.webp',
      createdAt: new Date().toISOString()
    },
    {
      id: 5,
      name: 'Omeprazol',
      genericName: 'Omeprazol',
      description: 'Reduce la cantidad de ácido producido en el estómago.',
      category: 'OTHER',
      manufacturer: 'Genfar',
      stock: 30,
      minStock: 5,
      price: 6.00,
      expirationDate: '2025-11-11',
      requiresPrescription: true,
      sideEffects: 'Dolor de cabeza, dolor abdominal',
      dosageInstructions: '20mg antes del desayuno',
      active: true,
      imageUrl: 'https://nrnmdzzbtihxfvyvpops.supabase.co/storage/v1/object/public/medicines-images/omeprazol.webp',
      createdAt: new Date().toISOString()
    }
  ];

  constructor(private http: HttpClient) { }

  getMedicines(): Observable<Medicine[]> {
    return of(this.mockMedicines);
  }

  getMedicine(id: number): Observable<Medicine> {
    const medicine = this.mockMedicines.find(m => m.id === id);
    if (medicine) {
      return of(medicine);
    }
    return this.http.get<Medicine>(`${this.baseUrl}/medicines/${id}`);
  }

  purchaseMedicine(medicineId: number, quantity: number): Observable<any> {
    return this.http.post(`${this.baseUrl}/medicines/purchase`, { medicineId, quantity });
  }

  // Helper to upload image (assuming backend handles the actual Supabase upload)
  uploadImage(file: File): Observable<{ imageUrl: string }> {
    const formData = new FormData();
    return this.http.post<{ imageUrl: string }>(`${this.baseUrl}/upload/image`, formData);
  }
}
