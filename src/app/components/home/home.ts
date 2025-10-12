// home.component.ts
import { Component, OnInit, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { InsumoService } from '../../services/insumos';

interface InventoryOption {
  id: string;
  title: string;
  description: string;
  icon: string;
  route: string;
  color: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './home.html',
  styleUrls: ['./home.css']
})
export class HomeComponent implements OnInit {
  currentDate = new Date();
  showInventoryModal = false;
  totalMedicamentos = 0;
  totalMaterial = 0;
  stockBajo = 0;

  inventoryOptions: InventoryOption[] = [
    {
      id: 'medicamentos',
      title: 'Medicamentos',
      description: 'Ver inventario completo de medicamentos',
      icon: 'fa-pills',
      route: '/inventario/medicamentos',
      color: 'primary'
    },
    {
      id: 'triage',
      title: 'Material de Triage',
      description: 'Ver material médico para clasificación',
      icon: 'fa-kit-medical',
      route: '/inventario/triage',
      color: 'success'
    }
  ];

  onClose(): void {
    this.showInventoryModal = false;
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.showInventoryModal = false;
    }
  }

  constructor(private insumosService: InsumoService) { }

  ngOnInit(): void {
    this.insumosService.getResumen().subscribe({
      next: (data) => {
        console.log('Resumen recibido:', data);
        this.totalMedicamentos = data.total_meds || 0;
        this.stockBajo = data.stock_bajo || 0;
        this.totalMaterial = data.total_triage || 0;
      },
      error: (error) => {
        console.error('Error obteniendo resumen:', error);
        this.totalMedicamentos = 0;
        this.stockBajo = 0;
        this.totalMaterial = 0;
      }
    });
  }

  openInventoryModal(): void {
    this.showInventoryModal = true;
  }

  closeInventoryModal(): void {
    this.showInventoryModal = false;
  }
}