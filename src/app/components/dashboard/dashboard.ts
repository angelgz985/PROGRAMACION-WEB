import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ModalComponent } from '../modal/modal.component';
import { DataService } from '../../services/data.service';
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
  currentUser: any = null;

  // modals
  showTecModal = false;
  showCareerModal = false;
  showExportModal = false;
  showProfileModal = false;

  // editing flags
  isEditingTec = false;
  isEditingCareer = false;

  // models
  newTec: Partial<Tec> = this.getEmptyTec();
  newCareer: Partial<Career> = this.getEmptyCareer();
  exportOptions = {
    format: 'json' as 'json' | 'txt',
    includeUsers: false,
    includeInstitutions: true,
    includeCareers: true
  };

  // file upload
  selectedFile: File | null = null;

  // loading states
  loading = false;
  loadingTecs = false;

  // charts storage
  private charts: Map<string, any> = new Map();

  constructor(
    private dataService: DataService,
    private auth: AuthService,
    private router: Router,
    private chartService: ChartService
  ) {
    if (!this.auth.isAuthenticated()) {
      this.router.navigate(['/login']);
    }
  }

  ngOnInit(): void {
    this.currentUser = this.auth.getCurrentUser();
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
      telefono: '',
      representante: '',
      puestoRepresentante: '',
      logo: '',
      carreras: []
    };
  }

  private getEmptyCareer(): Partial<Career> {
    return {
      nombre: '',
      clave: '',
      poblacion: 0,
      poblacionEsperada: 0,
      logo: ''
    };
  }

  loadData(): void {
    this.loadingTecs = true;
    this.dataService.getAllTecs().subscribe({
      next: (response) => {
        if (response.success) {
          this.tecs = response.data;
        } else {
          this.showAlert('Error cargando instituciones: ' + response.message, 'error');
        }
        this.loadingTecs = false;
      },
      error: (error) => {
        this.showAlert('Error de conexión al cargar instituciones', 'error');
        this.loadingTecs = false;
      }
    });
  }

  getTotalStudents(tec: Tec): number {
    return tec.total_estudiantes || 0;
  }

  getProgressPercentage(career: Career): string {
    const registrados = career.poblacion || 0;
    const esperados = career.poblacionEsperada || 0;
    if (esperados === 0) return '0';
    const porcentaje = (registrados / esperados) * 100;
    return Math.min(porcentaje, 100).toFixed(1);
  }

  getProgressPercentageNumber(career: Career): number {
    const registrados = career.poblacion || 0;
    const esperados = career.poblacionEsperada || 0;
    if (esperados === 0) return 0;
    const porcentaje = (registrados / esperados) * 100;
    return Math.min(porcentaje, 100);
  }

  // ========== FILE OPERATIONS ==========
  onFileSelected(event: any): void {
    const file: File = event.target.files[0];
    if (file) {
      this.selectedFile = file;
    }
  }

  importExcel(): void {
    if (!this.selectedFile) {
      this.showAlert('Selecciona un archivo Excel', 'error');
      return;
    }

    // Nota: La funcionalidad de importar Excel necesitaría ser implementada en el backend
    this.showAlert('Funcionalidad de importar Excel no disponible temporalmente', 'info');
    this.selectedFile = null;
  }

  exportData(): void {
    // Nota: La funcionalidad de exportar necesitaría ser implementada en el backend
    this.showAlert('Funcionalidad de exportar no disponible temporalmente', 'info');
    this.showExportModal = false;
  }

  // ========== PROFILE MANAGEMENT ==========
  toggleProfileModal(): void {
    this.showProfileModal = !this.showProfileModal;
  }

  openProfileModal(): void {
    this.showProfileModal = true;
  }

  closeProfileModal(): void {
    this.showProfileModal = false;
  }

  onProfileImageSelected(event: any): void {
    const file: File = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        const profileData = { imagen: reader.result as string };
        this.dataService.updateUserProfile(profileData).subscribe({
          next: (response) => {
            if (response.success) {
              this.auth.updateUserProfile(profileData);
              this.currentUser = this.auth.getCurrentUser();
              this.showAlert('Imagen de perfil actualizada exitosamente', 'success');
            }
          },
          error: (error) => {
            this.showAlert('Error actualizando imagen de perfil', 'error');
          }
        });
      };
      reader.readAsDataURL(file);
    }
  }

  // ========== CHARTS ==========
  private renderCharts(): void {
    if (!this.selectedTec?.carreras) return;

    // Limpiar gráficas existentes
    this.charts.forEach((chart) => {
      if (chart && typeof chart.destroy === 'function') {
        try {
          chart.destroy();
        } catch (error) {
          console.error('Error destruyendo gráfica:', error);
        }
      }
    });
    this.charts.clear();

    // Esperar a que el DOM esté listo
    setTimeout(() => {
      if (!this.selectedTec?.carreras) return;

      this.selectedTec.carreras.forEach((career: Career) => {
        if (!career?.id) return;

        const poblacionRegistrada = career.poblacion || 0;
        const poblacionEsperada = career.poblacionEsperada || poblacionRegistrada;

        try {
          // Gráfica de comparación
          const comparisonChart = this.chartService.createComparisonChart(
            `comparisonChart-${career.id}`,
            career.nombre,
            poblacionRegistrada,
            poblacionEsperada
          );

          // Gráfica de progreso
          const progressChart = this.chartService.createProgressChart(
            `progressChart-${career.id}`,
            career.nombre,
            poblacionRegistrada,
            poblacionEsperada
          );

          if (comparisonChart) {
            this.charts.set(`comparisonChart-${career.id}`, comparisonChart);
          }
          if (progressChart) {
            this.charts.set(`progressChart-${career.id}`, progressChart);
          }
        } catch (error) {
          console.error(`Error creando gráficas para ${career.nombre}:`, error);
        }
      });

      // Gráfica de tendencia
      if (this.selectedTec.carreras.length > 0) {
        const trendChart = this.chartService.createTrendChart(
          'trendChart',
          this.selectedTec.nombre
        );

        if (trendChart) {
          this.charts.set('trendChart', trendChart);
        }
      }
    }, 400);
  }

  // ========== INSTITUTIONS ==========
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
      this.showAlert('Nombre y CCT son obligatorios', 'error');
      return;
    }

    this.loading = true;
    const tecData: any = this.newTec;

    const operation = this.isEditingTec && this.newTec.id
      ? this.dataService.updateTec(this.newTec.id, tecData)
      : this.dataService.addTec(tecData);

    operation.subscribe({
      next: (response) => {
        if (response.success) {
          this.showAlert(response.message, 'success');
          this.loadData();
          this.showTecModal = false;
        } else {
          this.showAlert(response.message, 'error');
        }
        this.loading = false;
      },
      error: (error) => {
        this.showAlert('Error procesando la institución', 'error');
        this.loading = false;
      }
    });
  }

  updateTec(): void {
    this.submitTec();
  }

  deleteTec(tecId: number): void {
    if (!confirm('¿Estás seguro de eliminar esta institución? Se perderán todas sus carreras.')) return;

    this.dataService.deleteTec(tecId).subscribe({
      next: (response) => {
        if (response.success) {
          this.showAlert(response.message, 'success');
          this.loadData();
          if (this.selectedTec?.id === tecId) {
            this.backToList();
          }
        } else {
          this.showAlert(response.message, 'error');
        }
      },
      error: (error) => {
        this.showAlert('Error eliminando institución', 'error');
      }
    });
  }

  handleTecLogoInput(event: any): void {
    const files: FileList = event.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    const reader = new FileReader();
    reader.onload = () => (this.newTec.logo = reader.result as string);
    reader.readAsDataURL(file);
  }

  // ========== CAREERS ==========
  viewCareers(tec: Tec): void {
    this.loading = true;
    this.dataService.getTecById(tec.id!).subscribe({
      next: (response) => {
        if (response.success) {
          this.selectedTec = response.data;
          setTimeout(() => this.renderCharts(), 300);
        } else {
          this.showAlert('Error cargando detalles de la institución', 'error');
        }
        this.loading = false;
      },
      error: (error) => {
        this.showAlert('Error de conexión', 'error');
        this.loading = false;
      }
    });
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

  handleCareerLogoInput(event: any): void {
    const files: FileList = event.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    const reader = new FileReader();
    reader.onload = () => (this.newCareer.logo = reader.result as string);
    reader.readAsDataURL(file);
  }

  submitCareer(): void {
    if (!this.selectedTec) {
      this.showAlert('Selecciona una institución', 'error');
      return;
    }

    if (!this.newCareer.nombre || !this.newCareer.clave) {
      this.showAlert('Nombre y clave son obligatorios', 'error');
      return;
    }

    if (!this.newCareer.poblacionEsperada) {
      this.newCareer.poblacionEsperada = this.newCareer.poblacion || 0;
    }

    this.loading = true;
    const careerData: any = this.newCareer;

    const operation = this.isEditingCareer && this.newCareer.id && this.selectedTec.id
      ? this.dataService.updateCareer(this.selectedTec.id, this.newCareer.id, careerData)
      : this.selectedTec.id
        ? this.dataService.addCareerToTec(this.selectedTec.id, careerData)
        : null;

    if (!operation) {
      this.showAlert('Error: ID de institución no válido', 'error');
      this.loading = false;
      return;
    }

    operation.subscribe({
      next: (response) => {
        if (response.success) {
          this.showAlert(response.message, 'success');
          this.loadData();
          // Recargar los detalles de la institución seleccionada
          if (this.selectedTec?.id) {
            this.viewCareers(this.selectedTec);
          }
          this.showCareerModal = false;
        } else {
          this.showAlert(response.message, 'error');
        }
        this.loading = false;
      },
      error: (error) => {
        this.showAlert('Error procesando la carrera', 'error');
        this.loading = false;
      }
    });
  }

  updateCareer(): void {
    this.submitCareer();
  }

  deleteCareer(careerId: number): void {
    if (!this.selectedTec || !this.selectedTec.id) return;
    if (!confirm('¿Estás seguro de eliminar esta carrera?')) return;

    this.dataService.deleteCareer(this.selectedTec.id, careerId).subscribe({
      next: (response) => {
        if (response.success) {
          this.showAlert(response.message, 'success');
          this.loadData();
          // Recargar los detalles de la institución seleccionada
          if (this.selectedTec?.id) {
            this.viewCareers(this.selectedTec);
          }
        } else {
          this.showAlert(response.message, 'error');
        }
      },
      error: (error) => {
        this.showAlert('Error eliminando carrera', 'error');
      }
    });
  }

  // ========== SESSION ==========
  logout(): void {
    this.auth.logout();
  }

  // ========== HELPER METHODS ==========
  private showAlert(message: string, type: 'success' | 'error' | 'info' | 'warning'): void {
    // Puedes implementar un sistema de alertas más sofisticado aquí
    if (type === 'error' || type === 'warning') {
      alert(`⚠ ${message}`);
    } else {
      alert(`✅ ${message}`);
    }
  }

  // Helper para obtener carreras de una institución
  getCareers(tec: Tec): Career[] {
    return tec.carreras || [];
  }

  // Helper para verificar si el usuario es admin
  isAdmin(): boolean {
    return this.currentUser?.rol === 'admin';
  }
}
