import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ModalComponent } from '../modal/modal.component';
import { JsonStorageService } from '../../services/json-storage.service';
import { AuthService } from '../../services/auth.service';
import { ChartService } from '../../services/chart.service';
import { Tec } from '../../models/tecs.model';
import { Career } from '../../models/career.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, ModalComponent, FormsModule],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css']
})
export class Dashboard implements OnInit, OnDestroy {
  tecs: Tec[] = [];
  selectedTec: Tec | null = null;

  // modals
  showTecModal = false;
  showCareerModal = false;

  // editing flags
  isEditingTec = false;
  isEditingCareer = false;

  // models
  newTec: Partial<Tec> = this.getEmptyTec();
  newCareer: Partial<Career> = this.getEmptyCareer();

  // charts storage
  private charts: Map<string, any> = new Map();

  constructor(
    private storage: JsonStorageService,
    private auth: AuthService,
    private router: Router,
    private chartService: ChartService
  ) {
    if (!this.auth.isAuthenticated()) {
      this.router.navigate(['/login']);
    }
  }

  ngOnInit(): void {
    this.loadData();
  }

  ngOnDestroy(): void {
    this.charts.forEach(chart => chart.destroy());
    this.charts.clear();
  }

  private getEmptyTec(): Partial<Tec> {
    return {
      CCT: 0,
      nombre: '',
      direccion: '',
      correo: '',
      telefono: null,
      representante: '',
      puestoRepresentante: '',
      logo: undefined,
      carreras: []
    };
  }

  private getEmptyCareer(): Partial<Career> {
    return {
      nombre: '',
      clave: '',
      poblacion: '',
      poblacionEsperada: '',
      logo: undefined
    };
  }

  loadData(): void {
    this.tecs = this.storage.getAllTecs();
    // Esperar a que el DOM se renderice antes de crear las gráficas
    setTimeout(() => this.renderCharts(), 300);
  }

  getTotalStudents(tec: Tec): number {
    return tec.carreras.reduce((total, career) =>
      total + (parseInt(career.poblacion) || 0), 0);
  }

 getProgressPercentage(career: Career): string {
  const registrados = parseInt(career.poblacion) || 0;
  const esperados = parseInt(career.poblacionEsperada) || 0;
  if (esperados === 0) return '0';
  const porcentaje = (registrados / esperados) * 100;
  return Math.min(porcentaje, 100).toFixed(1); // Asegurar que no pase del 100%
}

  // -------------------------------
  // CHARTS MEJORADAS
  // -------------------------------
  private renderCharts(): void {
    if (!this.selectedTec) return;

    // Limpiar gráficas existentes
    this.charts.forEach(chart => chart.destroy());
    this.charts.clear();

    // Esperar un poco para asegurar que el DOM esté listo
    setTimeout(() => {
      this.selectedTec!.carreras.forEach(career => {
        const poblacionRegistrada = parseInt(career.poblacion) || 0;
        const poblacionEsperada = parseInt(career.poblacionEsperada) || poblacionRegistrada;

        try {
          // Comparison chart
          const comparisonChart = this.chartService.createComparisonChart(
            `comparisonChart-${career.id}`,
            career.nombre,
            poblacionRegistrada,
            poblacionEsperada
          );

          // Progress chart
          const progressChart = this.chartService.createProgressChart(
            `progressChart-${career.id}`,
            career.nombre,
            poblacionRegistrada,
            poblacionEsperada
          );

          this.charts.set(`comparisonChart-${career.id}`, comparisonChart);
          this.charts.set(`progressChart-${career.id}`, progressChart);
        } catch (error) {
          console.error(`Error creando gráficas para carrera ${career.id}:`, error);
        }
      });
    }, 100);
  }

  // -------------------------------
  // INSTITUCIONES
  // -------------------------------
  openTecModal(): void {
    this.isEditingTec = false;
    this.newTec = this.getEmptyTec();
    this.showTecModal = true;
  }

  editTec(tec: Tec): void {
    this.isEditingTec = true;
    this.newTec = { ...tec };
    this.showTecModal = true;
  }

  closeTecModal(): void {
    this.showTecModal = false;
    this.isEditingTec = false;
  }

  submitTec(): void {
    if (!this.newTec.nombre || !this.newTec.CCT) {
      alert('Nombre y CCT obligatorios');
      return;
    }

    const tecData: any = this.newTec;
    const res = this.storage.addTec(tecData);
    alert(res.message);

    if (res.success) {
      this.loadData();
      this.showTecModal = false;
    }
  }

  updateTec(): void {
    if (!this.newTec.id || !this.newTec.nombre) {
      alert('Datos incompletos');
      return;
    }

    const tecData: any = this.newTec;
    const res = this.storage.updateTec(this.newTec.id, tecData);
    alert(res.message);

    if (res.success) {
      this.loadData();
      this.showTecModal = false;
    }
  }

  deleteTec(tecId: number): void {
    if (!confirm('¿Estás seguro de eliminar esta institución? Se perderán todas sus carreras.')) return;

    const res = this.storage.deleteTec(tecId);
    alert(res.message);

    if (res.success) {
      this.loadData();
    }
  }

  handleTecLogoInput(files: FileList | null): void {
    if (!files || files.length === 0) return;
    const file = files[0];
    const reader = new FileReader();
    reader.onload = () => (this.newTec.logo = reader.result as string);
    reader.readAsDataURL(file);
  }

  // -------------------------------
  // CARRERAS
  // -------------------------------
  viewCareers(tec: Tec): void {
    this.selectedTec = tec;
    // Esperar a que se renderice la vista antes de crear gráficas
    setTimeout(() => this.renderCharts(), 300);
  }

  backToList(): void {
    this.selectedTec = null;
    this.charts.forEach(chart => chart.destroy());
    this.charts.clear();
  }

  openCareerModal(): void {
    this.isEditingCareer = false;
    this.newCareer = this.getEmptyCareer();
    this.showCareerModal = true;
  }

  editCareer(career: Career): void {
    this.isEditingCareer = true;
    this.newCareer = { ...career };
    this.showCareerModal = true;
  }

  closeCareerModal(): void {
    this.showCareerModal = false;
    this.isEditingCareer = false;
  }

  handleCareerLogoInput(files: FileList | null): void {
    if (!files || files.length === 0) return;
    const file = files[0];
    const reader = new FileReader();
    reader.onload = () => (this.newCareer.logo = reader.result as string);
    reader.readAsDataURL(file);
  }

  submitCareer(): void {
    if (!this.selectedTec) {
      alert('Selecciona institución');
      return;
    }

    if (!this.newCareer.nombre || !this.newCareer.clave) {
      alert('Nombre y clave obligatorios');
      return;
    }

    if (!this.newCareer.poblacionEsperada) {
      this.newCareer.poblacionEsperada = this.newCareer.poblacion || '0';
    }

    const careerData: any = this.newCareer;
    const res = this.storage.addCareerToTec(
      this.selectedTec.id,
      careerData
    );
    alert(res.message);

    if (res.success) {
      this.loadData();
      this.selectedTec = this.storage.getTecById(this.selectedTec.id) ?? null;
      this.showCareerModal = false;
      // Recargar gráficas después de agregar nueva carrera
      setTimeout(() => this.renderCharts(), 500);
    }
  }

  updateCareer(): void {
    if (!this.selectedTec || !this.newCareer.id) {
      alert('Datos incompletos');
      return;
    }

    const careerData: any = this.newCareer;
    const res = this.storage.updateCareer(
      this.selectedTec.id,
      this.newCareer.id,
      careerData
    );
    alert(res.message);

    if (res.success) {
      this.loadData();
      this.selectedTec = this.storage.getTecById(this.selectedTec.id) ?? null;
      this.showCareerModal = false;
      setTimeout(() => this.renderCharts(), 500);
    }
  }

  deleteCareer(careerId: number): void {
    if (!this.selectedTec) return;

    if (!confirm('¿Eliminar esta carrera?')) return;

    const res = this.storage.deleteCareer(this.selectedTec.id, careerId);
    alert(res.message);

    if (res.success) {
      this.loadData();
      this.selectedTec = this.storage.getTecById(this.selectedTec.id) ?? null;
      setTimeout(() => this.renderCharts(), 500);
    }
  }

  // -------------------------------
  // SESIÓN
  // -------------------------------
  logout(): void {
    this.auth.logout();
  }
}
