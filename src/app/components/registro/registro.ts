import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { InsumoService } from '../../services/insumos';
import { Insumo } from '../../modelos/insumo';

@Component({
  selector: 'app-registro',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ToastModule],
  templateUrl: './registro.html',
  styleUrl: './registro.css',
  providers: [MessageService]
})
export class Registro {
  form: FormGroup;
  loading = false;

  constructor(
    private fb: FormBuilder,
    private insumoService: InsumoService,
    private messageService: MessageService
  ) {
    this.form = this.fb.group({
      nombre: ['', [Validators.required, Validators.maxLength(100)]],
      cantidad: [null, [Validators.required, Validators.min(0)]]
    });
  }

  get nombre() { return this.form.get('nombre'); }
  get cantidad() { return this.form.get('cantidad'); }

  onSubmit() {
    if (this.form.invalid || this.loading) return;
    this.loading = true;

    const payload: Omit<Insumo, 'id'> = {
      nombre: this.nombre!.value,
      cantidad: Number(this.cantidad!.value),
      costo: 0
    };

    this.insumoService.addInsumo(payload).subscribe({
      next: (nuevo) => {
        this.loading = false;
        this.form.reset();
        this.messageService.add({
          severity: 'success',
          summary: 'Registro exitoso',
          detail: `Insumo "${nuevo.nombre}" agregado (cantidad: ${nuevo.cantidad}).`,
          life: 3000
        });
      },
      error: (err) => {
        this.loading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: err?.message || 'No se pudo registrar el insumo',
          sticky: true
        });
      }
    });
  }
}
