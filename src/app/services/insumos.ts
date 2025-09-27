import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError, of } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { Insumo } from '../modelos/insumo';
import { Triage } from '../modelos/triage';

@Injectable({
  providedIn: 'root'
})
export class InsumoService {
  private baseUrl = 'http://localhost:4000/api';
  private medicamentosURL = `${this.baseUrl}/medicamentos`;
  private triageURL = `${this.baseUrl}/triage`;
  
  private insumosCache: Insumo[] | null = null;
  private triageCache: Triage[] | null = null;

  constructor(private http: HttpClient) { }

  // Obtener todos los medicamentos
  getInsumos(): Observable<Insumo[]> {
    if (this.insumosCache) {
    
      return of(this.insumosCache);
    }

    return this.http.get<Insumo[]>(this.medicamentosURL).pipe(
      tap(data => this.insumosCache = data),
      catchError((error) => {
        console.error("❌ Error en la llamada HTTP:", error.message || error);
        return throwError(() => new Error('No se pudo obtener la lista de insumos'));
      })
    );
  }

  // Obtener el material de triage
  getMaterial_Triage(): Observable<Triage[]> {
    if (this.triageCache) {
    
      return of(this.triageCache);
    }

    return this.http.get<Triage[]>(this.triageURL).pipe(
      tap(data => this.triageCache = data),
      catchError((error) => {
        console.error("❌ Error en la llamada HTTP:", error.message || error);
        return throwError(() => new Error('No se pudo obtener la lista de insumos'));
      })
    );
  }

  // Actualizar cantidad de un material de triage por ID
  updateTriage(id: number, payload: Partial<Pick<Triage, 'cantidad'>>): Observable<Triage> {
    if (!id) {
      return throwError(() => new Error('ID es requerido'));
    }
    if (payload.cantidad === undefined) {
      return throwError(() => new Error('Debe proporcionar cantidad a actualizar'));
    }

    return this.http.put<Triage>(`${this.triageURL}/${id}`, payload).pipe(
      tap((updated) => {
        if (this.triageCache) {
          const idx = this.triageCache.findIndex(t => t.id === updated.id);
          if (idx !== -1) {
            this.triageCache[idx] = { ...this.triageCache[idx], ...updated };
          }
        }
      }),
      catchError((error) => {
        console.error(' Error al actualizar triage:', error);
        return throwError(() => new Error('Error al actualizar triage: ' + (error.error?.message || error.message)));
      })
    );
  }

  // Agregar un nuevo medicamento
  addInsumo(insumo: Omit<Insumo, 'id'>): Observable<Insumo> {
    console.log(" Enviando insumo al servidor:", insumo);
    return this.http.post<Insumo>(this.medicamentosURL, insumo).pipe(
      tap(newInsumo => {
        // Actualiza la cache si ya estaba cargada
        if (this.insumosCache) {
          this.insumosCache.push(newInsumo);
        }
      }),
      catchError((error) => {
        console.error(" Error completo al agregar insumo:", error);
        console.error("Status:", error.status);
        console.error("Error message:", error.message);
        console.error("Error response:", error.error);
        return throwError(() => new Error('No se pudo agregar el insumo: ' + (error.error?.message || error.message)));
      })
    );
  }

  // Actualizar un medicamento parcialmente por ID (nombre y/o cantidad)
  updateInsumo(id: number, payload: Partial<Pick<Insumo, 'nombre' | 'cantidad'>>): Observable<Insumo> {
    if (!id) {
      return throwError(() => new Error('ID es requerido'));
    }
    if (payload.nombre === undefined && payload.cantidad === undefined) {
      return throwError(() => new Error('Debe proporcionar al menos un campo a actualizar (nombre o cantidad)'));
    }

    return this.http.put<Insumo>(`${this.medicamentosURL}/${id}`, payload).pipe(
      tap((updated) => {
        if (this.insumosCache) {
          const idx = this.insumosCache.findIndex(i => i.id === updated.id);
          if (idx !== -1) {
            this.insumosCache[idx] = { ...this.insumosCache[idx], ...updated };
          }
        }
      }),
      catchError((error) => {
        console.error(' Error al actualizar insumo:', error);
        return throwError(() => new Error('Error al actualizar insumo: ' + (error.error?.message || error.message)));
      })
    );
  }

  // Eliminar un medicamento por ID
  deleteInsumo(id: number): Observable<{ message: string; insumo: Insumo } | Insumo> {
    if (!id) {
      return throwError(() => new Error('ID es requerido'));
    }

    return this.http.delete<{ message: string; insumo: Insumo } | Insumo>(`${this.medicamentosURL}/${id}`).pipe(
      tap((res: any) => {
        const deleted: Insumo | undefined = res?.insumo ?? res;
        if (this.insumosCache && deleted) {
          this.insumosCache = this.insumosCache.filter(i => i.id !== (deleted.id ?? id));
        } else if (this.insumosCache) {
          this.insumosCache = this.insumosCache.filter(i => i.id !== id);
        }
      }),
      catchError((error) => {
        console.error(' Error al eliminar medicamento:', error);
        return throwError(() => new Error('Error al eliminar medicamento: ' + (error.error?.message || error.message)));
      })
    );
  }

  // Método opcional para invalidar la cache
  clearCache() {
    this.insumosCache = null;
  }
}