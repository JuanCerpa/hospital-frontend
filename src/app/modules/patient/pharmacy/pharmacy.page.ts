import { Component, OnInit } from '@angular/core';
import { MedicineService } from '../../../core/services/medicine.service';
import { Medicine } from '../../../shared/models/medical-record.model';
import { AlertController, ToastController } from '@ionic/angular';

@Component({
  selector: 'app-pharmacy',
  templateUrl: './pharmacy.page.html',
  styleUrls: ['./pharmacy.page.scss'],
  standalone: false
})
export class PharmacyPage implements OnInit {
  medicines: Medicine[] = [];
  filteredMedicines: Medicine[] = [];
  searchTerm: string = '';

  constructor(
    private medicineService: MedicineService,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController
  ) {}

  ngOnInit() {
    this.loadMedicines();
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
      m.genericName.toLowerCase().includes(searchTerm) ||
      m.description.toLowerCase().includes(searchTerm)
    );
  }

  async buyMedicine(medicine: Medicine) {
    const alert = await this.alertCtrl.create({
      header: 'Comprar Medicamento',
      subHeader: medicine.name,
      message: `Precio: $${medicine.price}`,
      inputs: [
        {
          name: 'quantity',
          type: 'number',
          placeholder: 'Cantidad',
          min: 1,
          max: medicine.stock,
          value: 1
        }
      ],
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Comprar',
          handler: (data) => {
            this.processPurchase(medicine, data.quantity);
          }
        }
      ]
    });

    await alert.present();
  }

  processPurchase(medicine: Medicine, quantity: number) {
    if (quantity > medicine.stock) {
      this.presentToast('No hay suficiente stock', 'danger');
      return;
    }

    this.medicineService.purchaseMedicine(medicine.id, quantity).subscribe({
      next: () => {
        this.presentToast('Compra realizada con éxito', 'success');
        this.loadMedicines(); // Refresh stock
      },
      error: (err) => {
        console.error('Error purchasing', err);
        this.presentToast('Error al realizar la compra', 'danger');
      }
    });
  }

  async presentToast(message: string, color: string = 'primary') {
    const toast = await this.toastCtrl.create({
      message: message,
      duration: 2000,
      color: color,
      position: 'bottom'
    });
    toast.present();
  }
}
