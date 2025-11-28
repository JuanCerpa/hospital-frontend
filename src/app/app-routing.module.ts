import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth-guard';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'auth/login',
    pathMatch: 'full'
  },
  {
    path: 'auth/login',
    loadChildren: () => import('./modules/auth/login/login.module').then(m => m.LoginPageModule)
  },
  {
    path: 'auth/register',
    loadChildren: () => import('./modules/auth/register/register.module').then(m => m.RegisterPageModule)
  },
  // Rutas de Doctor
  {
    path: 'doctor/dashboard',
    loadChildren: () => import('./modules/doctor/dashboard/doctor-dashboard/doctor-dashboard.module').then(m => m.DoctorDashboardPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'doctor/appointments',
    loadChildren: () => import('./modules/doctor/appointments/appointments/appointments.module').then(m => m.AppointmentsPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'doctor/profile',
    loadChildren: () => import('./modules/doctor/profile/doctor-profile/doctor-profile.module').then(m => m.DoctorProfilePageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'doctor/medical-records',
    loadChildren: () => import('./modules/doctor/medical-records/medical-records/medical-records.module').then(m => m.MedicalRecordsPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'doctor/medicines',
    loadChildren: () => import('./modules/doctor/medicines/medicines/medicines.module').then(m => m.MedicinesPageModule),
    canActivate: [AuthGuard]
  },
  // Rutas de Patient
  {
    path: 'patient/dashboard',
    loadChildren: () => import('./modules/patient/dashboard/dashboard.module').then(m => m.DashboardPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'patient/appointments',
    loadChildren: () => import('./modules/patient/appointments/appointments.module').then(m => m.AppointmentsPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'patient/book-appointment',
    loadChildren: () => import('./modules/patient/book-appointment/book-appointment.module').then(m => m.BookAppointmentPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'patient/medical-records',
    loadChildren: () => import('./modules/patient/medical-records/medical-records.module').then(m => m.MedicalRecordsPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'patient/profile',
    loadChildren: () => import('./modules/patient/profile/profile.module').then(m => m.ProfilePageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'patient/doctor-detail/:id',
    loadChildren: () => import('./modules/patient/doctor-detail/doctor-detail.module').then(m => m.DoctorDetailPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: '**',
    redirectTo: 'auth/login'
  }
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule { }