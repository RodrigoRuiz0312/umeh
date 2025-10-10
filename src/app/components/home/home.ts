// home.component.ts
import { Component, OnInit, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

interface DashboardStats {
  totalInsumos: number;
  insumosStockBajo: number;
  materialesMedicos: number;
  proximosVencimientos: number;
}

interface InsumoAlerta {
  id: number;
  nombre: string;
  stock: number;
  stockMinimo: number;
  fechaVencimiento?: Date;
  categoria: string;
}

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

  dashboardStats: DashboardStats = {
    totalInsumos: 0,
    insumosStockBajo: 0,
    materialesMedicos: 0,
    proximosVencimientos: 0
  };

  alertasInsumos: InsumoAlerta[] = [];

  constructor() { }

  ngOnInit(): void {
    this.loadDashboardData();
    this.loadAlertas();
  }

  private loadDashboardData(): void {
    // Aquí conectarás con tu API para obtener las estadísticas
    // Por ahora, datos de ejemplo:
    this.dashboardStats = {
      totalInsumos: 245,
      insumosStockBajo: 12,
      materialesMedicos: 89,
      proximosVencimientos: 5
    };
  }

  private loadAlertas(): void {
    // Aquí conectarás con tu API para obtener alertas
    // Por ahora, datos de ejemplo:
    this.alertasInsumos = [
      {
        id: 1,
        nombre: 'Paracetamol 500mg',
        stock: 5,
        stockMinimo: 20,
        categoria: 'Medicamentos'
      },
      {
        id: 2,
        nombre: 'Jeringas 5ml',
        stock: 15,
        stockMinimo: 50,
        fechaVencimiento: new Date('2025-10-15'),
        categoria: 'Material Médico'
      },
      {
        id: 3,
        nombre: 'Guantes de Látex',
        stock: 3,
        stockMinimo: 25,
        categoria: 'Insumos'
      }
    ];
  }

  openInventoryModal(): void {
    this.showInventoryModal = true;
  }

  closeInventoryModal(): void {
    this.showInventoryModal = false;
  }

  getAlertClass(alerta: InsumoAlerta): string {
    if (alerta.stock <= alerta.stockMinimo * 0.3) {
      return 'critical';
    } else if (alerta.stock <= alerta.stockMinimo) {
      return 'warning';
    }
    return 'info';
  }

  getAlertIcon(alerta: InsumoAlerta): string {
    if (alerta.stock <= alerta.stockMinimo * 0.3) {
      return 'icon-alert-circle';
    } else if (alerta.fechaVencimiento) {
      return 'icon-calendar';
    }
    return 'icon-alert-triangle';
  }
}