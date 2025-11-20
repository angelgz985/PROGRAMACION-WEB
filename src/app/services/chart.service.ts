import { Injectable } from '@angular/core';
import { Chart, ChartConfiguration, registerables } from 'chart.js';

@Injectable({
  providedIn: 'root'
})
export class ChartService {
  constructor() {
    Chart.register(...registerables);
  }

  // Tema de colores profesional
  private getColorScheme() {
    return {
      primary: '#4361ee',
      secondary: '#3a0ca3',
      success: '#4cc9f0',
      warning: '#f72585',
      info: '#7209b7',
      light: '#f8f9fa',
      dark: '#212529',
      gradient: {
        primary: ['#4361ee', '#3a0ca3'],
        success: ['#4cc9f0', '#4895ef'],
        warning: ['#f72585', '#b5179e']
      }
    };
  }

  createComparisonChart(
    canvasId: string,
    carreraNombre: string,
    poblacionRegistrada: number,
    poblacionEsperada: number
  ): Chart {
    const canvas = document.getElementById(canvasId) as HTMLCanvasElement;
    if (!canvas) {
      console.error(`Canvas with id ${canvasId} not found`);
      throw new Error(`Canvas element not found: ${canvasId}`);
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not get 2D context from canvas');
    }

    const colors = this.getColorScheme();

    const config: ChartConfiguration<'bar'> = {
      type: 'bar',
      data: {
        labels: ['Comparación de Población'],
        datasets: [
          {
            label: '👥 Población Registrada',
            data: [poblacionRegistrada],
            backgroundColor: this.createGradient(ctx, colors.gradient.success),
            borderColor: colors.success,
            borderWidth: 2,
            borderRadius: 8,
            barPercentage: 0.6,
          },
          {
            label: '🎯 Población Esperada',
            data: [poblacionEsperada],
            backgroundColor: this.createGradient(ctx, colors.gradient.primary),
            borderColor: colors.primary,
            borderWidth: 2,
            borderRadius: 8,
            barPercentage: 0.6,
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          title: {
            display: true,
            text: `📊 ${carreraNombre}`,
            color: colors.dark,
            font: {
              size: 16,
              weight: 'bold',
              family: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif"
            },
            padding: {
              top: 20,
              bottom: 20
            }
          },
          legend: {
            position: 'top',
            labels: {
              color: colors.dark,
              font: {
                size: 12,
                family: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif"
              },
              padding: 15,
              usePointStyle: true,
              pointStyle: 'circle'
            }
          },
          tooltip: {
            backgroundColor: 'rgba(33, 37, 41, 0.9)',
            titleColor: colors.light,
            bodyColor: colors.light,
            borderColor: colors.primary,
            borderWidth: 1,
            cornerRadius: 8,
            displayColors: true,
            callbacks: {
              label: function(context) {
                const label = context.dataset.label || '';
                const value = context.parsed.y;
                return `${label}: ${value} estudiantes`;
              }
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: {
              color: 'rgba(0, 0, 0, 0.1)',
            },
            border: {
              display: false
            },
            ticks: {
              color: colors.dark,
              font: {
                family: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif"
              },
              callback: function(value) {
                if (typeof value === 'number') {
                  return value + ' estudiantes';
                }
                return value;
              }
            },
            title: {
              display: true,
              text: 'Cantidad de Estudiantes',
              color: colors.dark,
              font: {
                size: 12,
                weight: 'bold',
                family: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif"
              }
            }
          },
          x: {
            grid: {
              display: false
            },
            border: {
              display: false
            },
            ticks: {
              color: colors.dark,
              font: {
                family: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
                size: 12
              }
            }
          }
        },
        animation: {
          duration: 1000,
        },
        interaction: {
          intersect: false,
          mode: 'index'
        }
      }
    };

    return new Chart(ctx, config);
  }

  createProgressChart(
    canvasId: string,
    carreraNombre: string,
    poblacionRegistrada: number,
    poblacionEsperada: number
  ): Chart {
    const canvas = document.getElementById(canvasId) as HTMLCanvasElement;
    if (!canvas) {
      console.error(`Canvas with id ${canvasId} not found`);
      throw new Error(`Canvas element not found: ${canvasId}`);
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not get 2D context from canvas');
    }

    const colors = this.getColorScheme();
    const porcentaje = Math.min((poblacionRegistrada / poblacionEsperada) * 100, 100);
    const restante = Math.max(0, poblacionEsperada - poblacionRegistrada);

    const config: ChartConfiguration<'doughnut'> = {
      type: 'doughnut',
      data: {
        labels: ['✅ Completado', '⏳ Restante'],
        datasets: [{
          data: [poblacionRegistrada, restante],
          backgroundColor: [
            this.getProgressColor(porcentaje),
            '#e9ecef'
          ],
          borderColor: [
            this.getProgressColor(porcentaje),
            '#dee2e6'
          ],
          borderWidth: 3,
          borderRadius: 4,
          spacing: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '70%',
        plugins: {
          title: {
            display: true,
            text: `📈 Progreso: ${carreraNombre}`,
            color: colors.dark,
            font: {
              size: 14,
              weight: 'bold',
              family: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif"
            },
            padding: {
              top: 15,
              bottom: 15
            }
          },
          legend: {
            position: 'bottom',
            labels: {
              color: colors.dark,
              font: {
                size: 11,
                family: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif"
              },
              padding: 12,
              usePointStyle: true,
              pointStyle: 'rectRounded'
            }
          },
          tooltip: {
            backgroundColor: 'rgba(33, 37, 41, 0.9)',
            titleColor: colors.light,
            bodyColor: colors.light,
            borderColor: colors.primary,
            borderWidth: 1,
            cornerRadius: 8,
            callbacks: {
              label: function(context) {
                const label = context.label;
                const value = context.parsed;
                const dataset = context.dataset;
                const total = dataset.data.reduce((a: any, b: any) => (a || 0) + (b || 0), 0) as number;

                if (total > 0) {
                  const percentage = Math.round((value / total) * 100);
                  return `${label}: ${value} estudiantes (${percentage}%)`;
                }
                return `${label}: ${value} estudiantes`;
              }
            }
          }
        },
        animation: {
          duration: 1200,
        }
      }
    };

    const progressChart = new Chart(ctx, config);

    // Plugin personalizado para texto central
    const centerTextPlugin = {
      id: 'centerText',
      beforeDraw(chart: any) {
        const { ctx, chartArea: { width, height } } = chart;
        ctx.save();

        // Texto del porcentaje
        ctx.font = `bold 20px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif`;
        ctx.fillStyle = colors.dark;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${porcentaje.toFixed(1)}%`, width / 2, height / 2 - 15);

        // Texto "Completado"
        ctx.font = `12px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif`;
        ctx.fillStyle = colors.dark;
        ctx.fillText('Completado', width / 2, height / 2 + 10);

        ctx.restore();
      }
    };

    // Registrar el plugin si no está registrado
    if (!Chart.registry.getPlugin('centerText')) {
      Chart.register(centerTextPlugin);
    }

    return progressChart;
  }

  // Métodos auxiliares
  private createGradient(ctx: CanvasRenderingContext2D, colors: string[]): CanvasGradient {
    const gradient = ctx.createLinearGradient(0, 0, 0, ctx.canvas.height);
    gradient.addColorStop(0, colors[0]);
    gradient.addColorStop(1, colors[1]);
    return gradient;
  }

  private getProgressColor(percentage: number): string {
    if (percentage >= 90) return '#28a745'; // Verde - Excelente
    if (percentage >= 75) return '#20c997'; // Verde claro - Muy bueno
    if (percentage >= 60) return '#ffc107'; // Amarillo - Bueno
    if (percentage >= 40) return '#fd7e14'; // Naranja - Regular
    return '#dc3545'; // Rojo - Bajo
  }
}
