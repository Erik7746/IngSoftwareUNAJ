import { Injectable, signal } from '@angular/core';

export interface Notificacion {
  tipo: 'exito' | 'error';
  mensaje: string;
}

@Injectable({ providedIn: 'root' })
export class NotificacionService {
  readonly actual = signal<Notificacion | null>(null);
  private timer?: ReturnType<typeof setTimeout>;

  exito(mensaje: string): void {
    this.mostrar({ tipo: 'exito', mensaje });
  }

  error(mensaje: string): void {
    this.mostrar({ tipo: 'error', mensaje });
  }

  cerrar(): void {
    this.actual.set(null);
  }

  private mostrar(notificacion: Notificacion): void {
    this.actual.set(notificacion);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.actual.set(null), 4000);
  }
}
