import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { NotificacionService } from '../services/notificacion.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const notificacion = inject(NotificacionService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      notificacion.error(mensaje(error));
      console.error(`${req.method} ${req.url} -> ${error.status}`, error);
      return throwError(() => error);
    })
  );
};

function mensaje(error: HttpErrorResponse): string {
  switch (error.status) {
    case 0:
      return 'Sin conexión con el Gateway o bloqueado por CORS';
    case 400:
      return 'Datos inválidos';
    case 404:
      return 'Registro no encontrado';
    case 503:
      return 'Servicio no disponible, intente en unos segundos';
    default:
      return error.status >= 500 ? 'Error en el servidor' : `Error ${error.status}`;
  }
}
