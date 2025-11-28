import { Component, ElementRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: false
})
export class RegisterPage {
  registerForm: FormGroup;
  loading = false;
  message = '';
  passwordFieldType: string = 'password';
  selectedRole: string = 'PATIENT';
  
  // Variables para manejo de imágenes
  @ViewChild('fileInput') fileInput!: ElementRef;
  profileImage: File | null = null;
  profileImagePreview: string | null = null;
  imageError: string = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.registerForm = this.createRegisterForm();
  }

  createRegisterForm(): FormGroup {
    return this.fb.group({
      // Información común
      role: ['PATIENT', [Validators.required]],
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]],
      phone: ['', [Validators.required]],
      dateOfBirth: ['', [Validators.required]],
      gender: ['', [Validators.required]],
      address: ['', [Validators.required]],
      
      // Información específica para doctores
      specialty: [''],
      licenseNumber: [''],
      yearsExperience: [0],
      consultationFee: [0],
      education: ['']
    }, {
      validators: this.passwordMatchValidator
    });
  }

  // Métodos para manejo de imágenes
  triggerFileInput(): void {
    this.fileInput.nativeElement.click();
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      // Validar tipo de archivo
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
      if (!validTypes.includes(file.type)) {
        this.imageError = 'Formato no válido. Use JPG, PNG o GIF.';
        return;
      }

      // Validar tamaño (5MB máximo)
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxSize) {
        this.imageError = 'La imagen es demasiado grande. Máximo 5MB.';
        return;
      }

      this.imageError = '';
      this.profileImage = file;

      // Crear vista previa
      const reader = new FileReader();
      reader.onload = () => {
        this.profileImagePreview = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  removeImage(): void {
    this.profileImage = null;
    this.profileImagePreview = null;
    this.fileInput.nativeElement.value = '';
    this.imageError = '';
  }

  passwordMatchValidator(form: FormGroup) {
    const password = form.get('password');
    const confirmPassword = form.get('confirmPassword');
    
    if (password && confirmPassword && password.value !== confirmPassword.value) {
      confirmPassword.setErrors({ passwordMismatch: true });
    } else {
      confirmPassword?.setErrors(null);
    }
  }

  onRoleChange(): void {
    this.selectedRole = this.registerForm.get('role')?.value;
    
    // Actualizar validadores para campos de doctor
    const doctorFields = ['specialty', 'licenseNumber', 'yearsExperience', 'consultationFee', 'education'];
    
    doctorFields.forEach(field => {
      const control = this.registerForm.get(field);
      if (this.selectedRole === 'DOCTOR') {
        control?.setValidators([Validators.required]);
      } else {
        control?.clearValidators();
        control?.setValue(''); // Limpiar valores
      }
      control?.updateValueAndValidity();
    });

    // Limpiar imagen si cambia de doctor a paciente
    if (this.selectedRole !== 'DOCTOR') {
      this.removeImage();
    }
  }

  onSubmit(): void {
    if (this.registerForm.valid) {
      this.loading = true;
      this.message = '';

      const formData = this.registerForm.value;
      
      // Crear FormData para enviar archivos
      const submitData = new FormData();

      // Agregar datos del formulario como campos individuales
      submitData.append('firstName', formData.firstName);
      submitData.append('lastName', formData.lastName);
      submitData.append('email', formData.email);
      submitData.append('password', formData.password);
      submitData.append('phone', formData.phone);
      submitData.append('dateOfBirth', formData.dateOfBirth);
      submitData.append('gender', formData.gender);
      submitData.append('role', formData.role);
      submitData.append('address', formData.address);

      // Solo agregar campos de doctor si es necesario
      if (this.selectedRole === 'DOCTOR') {
        submitData.append('specialty', formData.specialty);
        submitData.append('licenseNumber', formData.licenseNumber);
        submitData.append('yearsExperience', formData.yearsExperience.toString());
        submitData.append('consultationFee', formData.consultationFee.toString());
        submitData.append('education', formData.education);

        // Agregar imagen si existe
        if (this.profileImage) {
          submitData.append('profileImage', this.profileImage);
        }
      }

      console.log('Enviando datos de registro...');

      this.authService.register(submitData).subscribe({
        next: (response) => {
          console.log('Respuesta del backend:', response);
          if (response.success) {
            this.message = '✅ Registro exitoso. Redirigiendo al login...';
            setTimeout(() => {
              this.router.navigate(['/auth/login']);
            }, 2000);
          } else {
            this.message = '❌ ' + (response.message || 'Error en el registro');
          }
          this.loading = false;
        },
        error: (error) => {
          console.error('Error completo:', error);
          console.error('Error details:', error.error);
          
          if (error.error && error.error.message) {
            this.message = '❌ ' + error.error.message;
          } else {
            this.message = '❌ Error en el servidor. Intente nuevamente.';
          }
          this.loading = false;
        }
      });
    } else {
      console.log('Formulario inválido', this.registerForm.errors);
      this.message = '❌ Por favor complete todos los campos requeridos correctamente.';
      // Marcar todos los campos como touched para mostrar errores
      Object.keys(this.registerForm.controls).forEach(key => {
        this.registerForm.get(key)?.markAsTouched();
      });
    }
  }

  togglePasswordVisibility(): void {
    this.passwordFieldType = this.passwordFieldType === 'password' ? 'text' : 'password';
  }

  goToLogin(): void {
    this.router.navigate(['/auth/login']);
  }
}