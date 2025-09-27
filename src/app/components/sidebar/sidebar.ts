import { Component, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Tema } from '../../services/tema';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css'
})
export class Sidebar {
  isCollapsed = true;
  inventarioOpen = false;

  constructor(public temaServicio: Tema, private el: ElementRef) {}

  get isDark() {
    return this.temaServicio.theme() === 'dark';
  }

  toggleTheme() {
    this.temaServicio.toggleTheme();
  }

  onMouseEnter() {
    this.isCollapsed = false;
  }

  onMouseLeave() {
    this.isCollapsed = true;
    this.inventarioOpen = false;
  }

  toggleInventario() {
    // Evitar abrir submenu si está colapsado; primero expandimos
    if (this.isCollapsed) {
      this.isCollapsed = false;
    }
    this.inventarioOpen = !this.inventarioOpen;
  }
}
