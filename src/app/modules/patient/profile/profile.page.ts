import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { PatientService } from '../../../core/services/patient.service';
import { User } from '../../../shared/models/user.model';

@Component({
  selector: 'app-patient-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  standalone: false
})
export class ProfilePage implements OnInit {
  currentUser: User | null = null;
  patientProfile: any = null;
  profileForm: FormGroup;
  loading = true;
  saving = false;
  message = '';
  activeTab: string = 'personal'; // ← CAMBIA A string

  bloodTypes = [
    'A_POSITIVE', 'A_NEGATIVE', 'B_POSITIVE', 'B_NEGATIVE',
    'AB_POSITIVE', 'AB_NEGATIVE', 'O_POSITIVE', 'O_NEGATIVE'
  ];

  constructor(
    private authService: AuthService,
    private patientService: PatientService,
    private fb: FormBuilder
  ) {
    this.profileForm = this.createProfileForm();
  }

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    this.loadPatientProfile();
  }

  createProfileForm(): FormGroup {
    return this.fb.group({
      bloodType: ['', Validators.required],
      insuranceProvider: ['', Validators.required],
      insurancePolicyNumber: ['', Validators.required],
      emergencyContactName: ['', Validators.required],
      emergencyContactPhone: ['', Validators.required],
      emergencyContactRelationship: ['', Validators.required],
      allergies: [''],
      chronicConditions: ['']
    });
  }

  loadPatientProfile(): void {
    this.patientService.getProfile().subscribe({
      next: (response) => {
        if (response.success) {
          this.patientProfile = response.data;
          if (this.patientProfile) {
            this.profileForm.patchValue({
              bloodType: this.patientProfile.bloodType,
              insuranceProvider: this.patientProfile.insuranceProvider,
              insurancePolicyNumber: this.patientProfile.insurancePolicyNumber,
              emergencyContactName: this.patientProfile.emergencyContactName,
              emergencyContactPhone: this.patientProfile.emergencyContactPhone,
              emergencyContactRelationship: this.patientProfile.emergencyContactRelationship,
              allergies: Array.isArray(this.patientProfile.allergies) ? 
                        this.patientProfile.allergies.join(', ') : '',
              chronicConditions: Array.isArray(this.patientProfile.chronicConditions) ? 
                               this.patientProfile.chronicConditions.join(', ') : ''
            });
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

  onSubmit(): void {
    if (this.profileForm.valid) {
      this.saving = true;
      this.message = '';

      const formData = this.profileForm.value;
      const profileData = {
        ...formData,
        allergies: formData.allergies ? formData.allergies.split(',').map((a: string) => a.trim()) : [],
        chronicConditions: formData.chronicConditions ? 
                         formData.chronicConditions.split(',').map((c: string) => c.trim()) : []
      };

      this.patientService.updateProfile(profileData).subscribe({
        next: (response) => {
          if (response.success) {
            this.message = 'Perfil actualizado exitosamente';
            this.patientProfile = response.data;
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
setActiveTab(tab: string | undefined): void {
  this.activeTab = tab || 'personal';
}
}