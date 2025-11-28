import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(): boolean {
    if (this.authService.isLoggedIn()) {
      const role = this.authService.getUserRole();
      
      // Permitir acceso a DOCTOR y PATIENT
      if (role === 'DOCTOR' || role === 'PATIENT') {
        return true;
      }
    }
    
    // Si no está logueado, redirigir al login
    this.router.navigate(['/auth/login']);
    return false;
  }
}