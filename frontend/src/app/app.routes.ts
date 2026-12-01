import { Routes } from '@angular/router';
import { ParticipanteComponent } from './pages/participante/participante.component';
import { OrganizadorComponent } from './pages/organizador/organizador.component';

export const routes: Routes = [
  { path: '', redirectTo: 'participante', pathMatch: 'full' },
  { path: 'participante', component: ParticipanteComponent },
  { path: 'organizador', component: OrganizadorComponent },
  { path: '**', redirectTo: 'participante' },
];
