import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataService } from '../../services/data.service';
import { Tec } from '../../models/tecs.model';

@Component({
  selector: 'app-consultar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './consultar.html',
  styleUrl: './consultar.css'
})
export class Consultar implements OnInit {
  instituciones: Tec[] = [];
  loading = true;
  error = '';

  constructor(private dataService: DataService) {}

  ngOnInit(): void {
    this.loadInstitutions();
  }

  loadInstitutions(): void {
    this.loading = true;
    this.dataService.getAllTecs().subscribe({
      next: (response) => {
        if (response.success) {
          this.instituciones = response.data;
        } else {
          this.error = response.message;
        }
        this.loading = false;
      },
      error: (error) => {
        this.error = 'Error cargando instituciones';
        this.loading = false;
      }
    });
  }

  getCarrerasCount(tec: Tec): number {
    return tec.carreras_count || 0;
  }

  getTotalEstudiantes(tec: Tec): number {
    return tec.total_estudiantes || 0;
  }
}
