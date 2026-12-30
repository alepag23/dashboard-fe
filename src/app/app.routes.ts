import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';
import { guestGuard } from './core/guards/guest-guard';

export const routes: Routes = [
    {
        path: 'login',
        loadComponent: () => import('./features/login/login').then(c => c.Login),
        canActivate: [guestGuard]
    },
    {
        path: 'register',
        loadComponent: () => import('./features/register/register').then(c => c.Register),
        canActivate: [guestGuard]

    },
    {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard').then(c => c.Dashboard),
        canActivate: [authGuard],
        children: [
            {
                path: '',
                pathMatch: 'full',
                loadComponent: () => import('./features/dashboard/dashboard-home').then(c => c.DashboardHome),
            },
            {
                path: 'map',
                loadComponent: () => import('./features/map/map').then(c => c.MapPage),
            },
            {
                path: 'vehicles/:id',
                loadComponent: () => import('./features/vehicle-detail/vehicle-detail').then(c => c.VehicleDetail),
                loadComponent: () => import('./features/dashboard/pages/overview/overview').then(c => c.Overview),
                title: 'Fleet overview',
            },
            {
                path: 'vehicles',
                pathMatch: 'full',
                loadComponent: () => import('./features/dashboard/pages/vehicles/vehicles').then(c => c.Vehicles),
                title: 'Fleet vehicles',
            },
            {
                path: 'vehicles/:id',
                loadComponent: () => import('./features/dashboard/pages/vehicle-detail/vehicle-detail').then(c => c.VehicleDetail),
                title: 'Vehicle detail',
            },
        ],
    },
    {
        path: '',
        pathMatch: 'full',
        redirectTo: 'login',
    },
    {
        path: '**',
        loadComponent: () => import('./pages/not-found/not-found').then(c => c.NotFound),
    }
];
