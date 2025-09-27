import { Routes } from '@angular/router';
import { Tabla } from './components/tabla/tabla';
import { HomeComponent } from './components/home/home';
import { Registro } from './components/registro/registro';
import { MatTriage } from './components/mat-triage/mat-triage';


export const routes: Routes = [
    { path: '', redirectTo: 'dashboard', pathMatch: 'full' } ,
    { path: 'dashboard', component: HomeComponent },
    { path: 'insumos', component: Tabla },
    { path: 'registro', component: Registro },
    { path: 'inventario/medicamentos', component: Tabla },
    { path: 'inventario/triage', component: MatTriage },
    { path: '**', redirectTo: '' }
];