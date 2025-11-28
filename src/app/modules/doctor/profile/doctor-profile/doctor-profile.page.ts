import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../../../core/services/auth.service';
import { DoctorService } from '../../../../core/services/doctor.service';
import { User } from '../../../../shared/models/user.model';
import { DoctorProfile } from '../../../../shared/models/doctor.model';

@Component({
  selector: 'app-doctor-profile',
  templateUrl: './doctor-profile.page.html',
  styleUrls: ['./doctor-profile.page.scss'],
  standalone: false
})
export class DoctorProfilePage implements OnInit {
  currentUser: User | null = null;
  doctorProfile: DoctorProfile | null = null;
  profileForm: FormGroup;
  scheduleForm: FormGroup;
  loading = true;
  saving = false;
  message = '';
  activeTab = 'profile';

  specialties = [
    'CARDIOLOGY',
    'DERMATOLOGY', 
    'NEUROLOGY',
    'PEDIATRICS',
    'ORTHOPEDICS',
    'GYNECOLOGY',
    'OPHTHALMOLOGY',
    'PSYCHIATRY'
  ];

  daysOfWeek = [
    { key: 'lunes', label: 'Lunes' },
    { key: 'martes', label: 'Martes' },
    { key: 'miercoles', label: 'Miércoles' },
    { key: 'jueves', label: 'Jueves' },
    { key: 'viernes', label: 'Viernes' },
    { key: 'sabado', label: 'Sábado' },
    { key: 'domingo', label: 'Domingo' }
  ];

  timeSlots = this.generateTimeSlots();

  constructor(
    private authService: AuthService,
    private doctorService: DoctorService,
    private fb: FormBuilder
  ) {
    this.profileForm = this.createProfileForm();
    this.scheduleForm = this.createScheduleForm();
  }

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    this.loadDoctorProfile();
  }

  createProfileForm(): FormGroup {
    return this.fb.group({
      specialty: ['', Validators.required],
      licenseNumber: ['', Validators.required],
      consultationFee: ['', [Validators.required, Validators.min(0)]],
      yearsExperience: ['', [Validators.required, Validators.min(0)]],
      education: ['', Validators.required]
    });
  }

  createScheduleForm(): FormGroup {
    const formGroup: any = {};
    this.daysOfWeek.forEach(day => {
      formGroup[`${day.key}_active`] = [false];
      formGroup[`${day.key}_start`] = ['09:00'];
      formGroup[`${day.key}_end`] = ['17:00'];
    });
    return this.fb.group(formGroup);
  }

  generateTimeSlots(): string[] {
    const slots = [];
    for (let hour = 0; hour < 24; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        slots.push(time);
      }
    }
    return slots;
  }

  loadDoctorProfile(): void {
    this.doctorService.getProfile().subscribe({
      next: (response) => {
        if (response.success) {
          this.doctorProfile = response.data;
          if (this.doctorProfile) {
            this.profileForm.patchValue({
              specialty: this.doctorProfile.specialty,
              licenseNumber: this.doctorProfile.licenseNumber,
              consultationFee: this.doctorProfile.consultationFee,
              yearsExperience: this.doctorProfile.yearsExperience,
              education: this.doctorProfile.education
            });

            // Cargar horario si existe
            if (this.doctorProfile.workSchedule) {
              this.loadWorkSchedule(this.doctorProfile.workSchedule);
            }
          }
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading profile:', error);
        this.loading = false;
      }
    });
  }

  loadWorkSchedule(workSchedule: string): void {
    try {
      const schedule = JSON.parse(workSchedule);
      this.daysOfWeek.forEach(day => {
        if (schedule[day.key]) {
          this.scheduleForm.patchValue({
            [`${day.key}_active`]: true,
            [`${day.key}_start`]: schedule[day.key].start,
            [`${day.key}_end`]: schedule[day.key].end
          });
        }
      });
    } catch (error) {
      console.error('Error parsing work schedule:', error);
    }
  }

  buildWorkSchedule(): string {
    const schedule: any = {};
    this.daysOfWeek.forEach(day => {
      const isActive = this.scheduleForm.get(`${day.key}_active`)?.value;
      if (isActive) {
        schedule[day.key] = {
          start: this.scheduleForm.get(`${day.key}_start`)?.value,
          end: this.scheduleForm.get(`${day.key}_end`)?.value
        };
      }
    });
    return JSON.stringify(schedule);
  }

  onSubmit(): void {
    if (this.profileForm.valid) {
      this.saving = true;
      this.message = '';

      const profileData = {
        ...this.profileForm.value,
        workSchedule: this.buildWorkSchedule()
      };

      this.doctorService.updateProfile(profileData).subscribe({
        next: (response) => {
          if (response.success) {
            this.message = 'Perfil actualizado exitosamente';
            this.doctorProfile = response.data;
          } else {
            this.message = response.message;
          }
          this.saving = false;
        },
        error: (error) => {
          this.message = 'Error al actualizar el perfil';
          this.saving = false;
          console.error('Update profile error:', error);
        }
      });
    }
  }

  // Método corregido para subir imagen
  uploadProfileImage(event: any): void {
    const file = event.target.files[0];
    if (file && this.doctorProfile?.id) {
      this.saving = true;
      this.doctorService.updateProfileImage(this.doctorProfile.id, file).subscribe({
        next: (response) => {
          if (response.success) {
            this.message = 'Foto de perfil actualizada exitosamente';
            this.loadDoctorProfile(); // Recargar perfil
          }
          this.saving = false;
        },
        error: (error) => {
          this.message = 'Error al subir la foto';
          this.saving = false;
          console.error('Upload image error:', error);
        }
      });
    } else {
      this.message = 'No se pudo subir la imagen. Perfil no disponible.';
    }
  }

  // MÉTODO CORREGIDO - Acepta string o undefined
  setActiveTab(tab: string | undefined): void {
    this.activeTab = tab || 'profile';
  }

  getParsedWorkSchedule(): any {
    if (this.doctorProfile?.workSchedule) {
      try {
        return JSON.parse(this.doctorProfile.workSchedule);
      } catch (error) {
        return null;
      }
    }
    return null;
  }

  formatScheduleTime(time: string): string {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  }
}