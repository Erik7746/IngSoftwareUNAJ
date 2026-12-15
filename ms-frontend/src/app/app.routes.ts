import { Routes } from '@angular/router';
import { CategoriaPage } from './pages/categoria/categoria-page';
import { ProductoPage } from './pages/producto/producto-page';

export const routes: Routes = [
  { path: 'categorias', component: CategoriaPage },
  { path: 'productos', component: ProductoPage },
  { path: '', redirectTo: 'categorias', pathMatch: 'full' },
  { path: '**', redirectTo: 'categorias' }
];
