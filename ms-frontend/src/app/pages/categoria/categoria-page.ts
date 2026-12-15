import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Categoria } from '../../models/categoria';
import { CategoriaService } from '../../services/categoria.service';
import { NotificacionService } from '../../services/notificacion.service';

@Component({
  selector: 'app-categoria-page',
  imports: [ReactiveFormsModule],
  templateUrl: './categoria-page.html'
})
export class CategoriaPage implements OnInit {
  private readonly service = inject(CategoriaService);
  private readonly notificacion = inject(NotificacionService);
  private readonly fb = inject(FormBuilder);

  readonly categorias = signal<Categoria[]>([]);
  readonly editandoId = signal<number | null>(null);

  readonly form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.maxLength(100)]]
  });

  ngOnInit(): void {
    this.listar();
  }

  listar(): void {
    this.service.listar().subscribe({
      next: data => this.categorias.set(data),
      error: () => this.categorias.set([]) // el aviso lo muestra errorInterceptor
    });
  }

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const categoria: Categoria = this.form.getRawValue();
    const id = this.editandoId();
    const peticion = id
      ? this.service.actualizar(id, categoria)
      : this.service.guardar(categoria);

    peticion.subscribe({
      next: () => {
        this.notificacion.exito(id ? 'Categoría actualizada' : 'Categoría registrada');
        this.cancelar();
        this.listar();
      },
      error: () => {}
    });
  }

  editar(categoria: Categoria): void {
    this.editandoId.set(categoria.id ?? null);
    this.form.setValue({ nombre: categoria.nombre });
  }

  eliminar(categoria: Categoria): void {
    if (!categoria.id || !confirm(`¿Eliminar la categoría "${categoria.nombre}"?`)) {
      return;
    }
    this.service.eliminar(categoria.id).subscribe({
      next: () => {
        this.notificacion.exito('Categoría eliminada');
        this.listar();
      },
      error: () => {}
    });
  }

  cancelar(): void {
    this.editandoId.set(null);
    this.form.reset();
  }
}
