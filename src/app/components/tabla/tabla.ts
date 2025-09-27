import { Component, OnInit } from '@angular/core';
import { Insumo } from '../../modelos/insumo';
import { InsumoService } from '../../services/insumos';
import { CommonModule } from '@angular/common';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { SkeletonModule } from 'primeng/skeleton';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-tabla',
  standalone: true,
  imports: [CommonModule, ToastModule, SkeletonModule, FormsModule],
  templateUrl: './tabla.html',
  styleUrl: './tabla.css',
  providers: [MessageService] // necesario para el toast
})
export class Tabla implements OnInit {
  insumos: Insumo[] = [];
  insumosView: Insumo[] = [];
  error: string | null = null;
  loading = true;
  // búsqueda y ordenamiento
  searchTerm = '';
  sortColumn: 'nombre' | 'cantidad' | 'costo' = 'nombre';
  sortDirection: 'asc' | 'desc' = 'asc';
  // estado del modal de edición
  modalOpen = false;
  selectedInsumo: Insumo | null = null;
  editedCantidad: number | null = null;

  constructor(private insumosService: InsumoService,
              private messageService: MessageService) {}

  ngOnInit(): void {
    console.log(" Cargando insumos desde la base de datos...");
    this.insumosService.getInsumos().subscribe({
      next: (data) => {
        console.log("✅ Datos recibidos:", data);
        // Asegurar que costo sea numérico y por defecto 0
        this.insumos = (data || []).map(d => ({
          ...d,
          costo: Number((d as any)?.costo ?? 0)
        }));
        this.applyFilters();
        this.loading = false;
        if (!data || data.length === 0) {
          this.messageService.add({
            severity: 'info',
            summary: 'Sin registros',
            detail: 'No hay insumos para mostrar.',
            sticky: false,
            life: 3000
          });
        } else {
          this.messageService.add({
            severity: 'success',
            summary: 'Carga completa',
            detail: 'Los insumos se cargaron correctamente.',
            sticky: false,
            life: 3000
          });
        }

      },
      error: (err) => {
        console.error("❌ Error al cargar insumos:", err.message);
        this.error = "No se pudo cargar la lista de insumos.";
        // Mantener los skeletons visibles cuando hay error
        // this.loading permanece en true para que el template siga mostrando <p-skeleton>
        
        // Mostrar Toast de error
        this.messageService.add({ 
          severity: 'error', 
          summary: 'Error', 
          detail: this.error,
          sticky: true
        });
      }
    });
  }

  onSearchTermChange() {
    this.applyFilters();
  }

  toggleSort(column: 'nombre' | 'cantidad' | 'costo') {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.applyFilters();
  }

  private applyFilters() {
    const term = this.searchTerm.trim().toLowerCase();
    let data = [...this.insumos];
    if (term) {
      data = data.filter(i =>
        i.nombre.toLowerCase().includes(term) ||
        String(i.cantidad).includes(term) ||
        String(i.costo ?? 0).includes(term)
      );
    }

    data.sort((a, b) => {
      let comp = 0;
      if (this.sortColumn === 'nombre') {
        comp = a.nombre.localeCompare(b.nombre);
      } else if (this.sortColumn === 'cantidad') {
        comp = (a.cantidad ?? 0) - (b.cantidad ?? 0);
      } else {
        comp = (a.costo ?? 0) - (b.costo ?? 0);
      }
      return this.sortDirection === 'asc' ? comp : -comp;
    });

    this.insumosView = data;
  }

  openEdit(insumo: Insumo) {
    this.selectedInsumo = insumo;
    this.editedCantidad = insumo.cantidad;
    this.modalOpen = true;
  }

  closeEdit() {
    this.modalOpen = false;
    this.selectedInsumo = null;
    this.editedCantidad = null;
  }

  saveEdit() {
    if (!this.selectedInsumo) return;
    const cantidad = Number(this.editedCantidad);
    if (Number.isNaN(cantidad)) {
      this.messageService.add({ severity: 'warn', summary: 'Dato inválido', detail: 'La cantidad debe ser numérica.' });
      return;
    }
    if (cantidad === this.selectedInsumo.cantidad) {
      this.messageService.add({ severity: 'info', summary: 'Sin cambios', detail: 'No se realizaron modificaciones.' });
      this.closeEdit();
      return;
    }

    this.insumosService.updateInsumo(this.selectedInsumo.id, { cantidad }).subscribe({
      next: (actualizado) => {
        const idx = this.insumos.findIndex(i => i.id === actualizado.id);
        if (idx !== -1) this.insumos[idx] = { ...this.insumos[idx], ...actualizado };
        this.applyFilters();
        this.messageService.add({ severity: 'success', summary: 'Actualizado', detail: `Stock actualizado.` });
        this.closeEdit();
      },
      error: (err) => {
        this.messageService.add({ severity: 'error', summary: 'Error al actualizar', detail: err.message || 'Ocurrió un error.' });
      }
    });
  }

  eliminar(insumo: Insumo) {
    const ok = window.confirm(`¿Seguro que deseas eliminar el insumo ${insumo.nombre} (ID ${insumo.id})?`);
    if (!ok) return;

    this.insumosService.deleteInsumo(insumo.id).subscribe({
      next: () => {
        this.insumos = this.insumos.filter(i => i.id !== insumo.id);
        this.applyFilters();
        this.messageService.add({ severity: 'success', summary: 'Eliminado', detail: `Insumo ${insumo.id} eliminado.` });
      },
      error: (err) => {
        this.messageService.add({ severity: 'error', summary: 'Error al eliminar', detail: err.message || 'Ocurrió un error.' });
      }
    });
  }
}

