import { Component, OnInit, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Categoria } from '../../models/categoria';
import { Producto } from '../../models/producto';
import { CategoriaService } from '../../services/categoria.service';
import { ProductoService } from '../../services/producto.service';
import { NotificacionService } from '../../services/notificacion.service';

@Component({
  selector: 'app-producto-page',
  imports: [ReactiveFormsModule, DecimalPipe],
  templateUrl: './producto-page.html'
})
export class ProductoPage implements OnInit {
  private readonly service = inject(ProductoService);
  private readonly categoriaService = inject(CategoriaService);
  private readonly notificacion = inject(NotificacionService);
  private readonly fb = inject(FormBuilder);

  readonly productos = signal<Producto[]>([]);
  readonly categorias = signal<Categoria[]>([]);
  readonly editandoId = signal<number | null>(null);

  readonly form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.maxLength(100)]],
    precio: [0, [Validators.required, Validators.min(0.1)]],
    categoriaId: [0, [Validators.required, Validators.min(1)]]
  });

  ngOnInit(): void {
    this.listar();
    this.categoriaService.listar().subscribe({
      next: data => this.categorias.set(data),
      error: () => this.categorias.set([])
    });
  }

  listar(): void {
    this.service.listar().subscribe({
      next: data => this.productos.set(data),
      error: () => this.productos.set([])
    });
  }

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const producto: Producto = this.form.getRawValue();
    const id = this.editandoId();
    const peticion = id
      ? this.service.actualizar(id, producto)
      : this.service.guardar(producto);

    peticion.subscribe({
      next: () => {
        this.notificacion.exito(id ? 'Producto actualizado' : 'Producto registrado');
        this.cancelar();
        this.listar();
      },
      error: () => {}
    });
  }

  editar(producto: Producto): void {
    this.editandoId.set(producto.id ?? null);
    this.form.setValue({
      nombre: producto.nombre,
      precio: producto.precio,
      categoriaId: producto.categoriaId
    });
  }

  eliminar(producto: Producto): void {
    if (!producto.id || !confirm(`¿Eliminar el producto "${producto.nombre}"?`)) {
      return;
    }
    this.service.eliminar(producto.id).subscribe({
      next: () => {
        this.notificacion.exito('Producto eliminado');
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
