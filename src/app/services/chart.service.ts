import { Injectable } from '@angular/core';
import { Chart, registerables } from 'chart.js';

@Injectable({
  providedIn: 'root'
})
export class ChartService {
  constructor() {
    Chart.register(...registerables);
  }

  createComparisonChart(canvasId: string, careerName: string, registrados: number, esperados: number): Chart | null {
    try {
      const canvas = document.getElementById(canvasId);
      if (!canvas) {
        console.warn(`Canvas ${canvasId} no encontrado`);
        return null;
      }

      const ctx = (canvas as HTMLCanvasElement).getContext('2d');
      if (!ctx) {
        console.warn('No se pudo obtener el contexto 2D');
        return null;
      }

      // Colores modernos y accesibles
      const colors = {
        registrados: '#3498db',
        esperados: '#2ecc71'
      };

      return new Chart(ctx, {
        type: 'bar',
        data: {
          labels: ['Estudiantes Registrados', 'Meta Esperada'],
          datasets: [{
            label: careerName,
            data: [registrados, esperados],
            backgroundColor: [
              this.createGradient(ctx, colors.registrados),
              this.createGradient(ctx, colors.esperados)
            ],
            borderColor: [colors.registrados, colors.esperados],
            borderWidth: 2,
            borderRadius: 12,
            barPercentage: 0.7,
            categoryPercentage: 0.8,
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            title: {
              display: true,
              text: `📊 ${careerName}`,
              font: {
                size: 16,
                weight: 'bold' as const
              },
              color: '#1a202c',
              padding: { top: 10, bottom: 20 }
            },
            legend: {
              display: false
            },
            tooltip: {
              backgroundColor: 'rgba(26, 32, 44, 0.95)',
              titleFont: {
                size: 13,
                weight: 'bold' as const
              },
              bodyFont: {
                size: 14
              },
              padding: 16,
              cornerRadius: 10,
              displayColors: false,
              callbacks: {
                label: function(context) {
                  const value = context.parsed.y;
                  const label = context.label.toLowerCase();
                  return ` ${value} estudiantes ${label}`;
                },
                title: function() {
                  return careerName;
                }
              }
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              grid: {
                color: 'rgba(0, 0, 0, 0.06)'
              },
              ticks: {
                font: {
                  size: 12
                },
                color: '#4a5568',
                padding: 10,
                callback: function(value) {
                  return value + ' estudiantes';
                }
              },
              title: {
                display: true,
                text: 'Cantidad de Estudiantes',
                font: {
                  size: 13,
                  weight: 'bold' as const
                },
                color: '#2d3748'
              }
            },
            x: {
              grid: {
                display: false
              },
              ticks: {
                font: {
                  size: 13,
                  weight: 'bold' as const
                },
                color: '#2d3748'
              }
            }
          },
          animation: {
            duration: 1500,
            easing: 'easeOutQuart'
          }
        }
      });
    } catch (error) {
      console.error('Error creando gráfica de comparación:', error);
      return null;
    }
  }

  createProgressChart(canvasId: string, careerName: string, registrados: number, esperados: number): Chart | null {
    try {
      const canvas = document.getElementById(canvasId);
      if (!canvas) {
        console.warn(`Canvas ${canvasId} no encontrado`);
        return null;
      }

      const ctx = (canvas as HTMLCanvasElement).getContext('2d');
      if (!ctx) {
        console.warn('No se pudo obtener el contexto 2D');
        return null;
      }

      const porcentaje = esperados > 0 ? Math.min((registrados / esperados) * 100, 100) : 0;
      const remaining = 100 - porcentaje;

      // Color basado en el progreso
      let progressColor;
      if (porcentaje >= 80) {
        progressColor = '#27ae60'; // Verde - Excelente
      } else if (porcentaje >= 60) {
        progressColor = '#f39c12'; // Naranja - Bueno
      } else {
        progressColor = '#e74c3c'; // Rojo - Necesita mejora
      }

      return new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: [
            `✅ Logrado: ${porcentaje.toFixed(1)}%`,
            `🎯 Restante: ${remaining.toFixed(1)}%`
          ],
          datasets: [{
            data: [porcentaje, remaining],
            backgroundColor: [progressColor, '#e2e8f0'],
            borderColor: [this.darkenColor(progressColor, 20), '#cbd5e0'],
            borderWidth: 3,
            borderRadius: 6,
            spacing: 3,
            hoverOffset: 20
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '70%',
          plugins: {
            title: {
              display: true,
              text: `📈 Progreso de Inscripción`,
              font: {
                size: 16,
                weight: 'bold' as const
              },
              color: '#1a202c',
              padding: { top: 10, bottom: 20 }
            },
            legend: {
              position: 'bottom',
              labels: {
                font: {
                  size: 12
                },
                color: '#4a5568',
                padding: 20,
                usePointStyle: true
              }
            },
            tooltip: {
              backgroundColor: 'rgba(26, 32, 44, 0.95)',
              bodyFont: {
                size: 13
              },
              padding: 12,
              cornerRadius: 8,
              displayColors: true,
              callbacks: {
                label: function(context) {
                  const value = context.parsed;
                  return ` ${context.label}: ${value.toFixed(1)}%`;
                }
              }
            }
          },
          animation: {
            duration: 2000,
            easing: 'easeOutQuart'
          }
        }
      });
    } catch (error) {
      console.error('Error creando gráfica de progreso:', error);
      return null;
    }
  }

  createTrendChart(canvasId: string, careerName: string): Chart | null {
    try {
      const canvas = document.getElementById(canvasId);
      if (!canvas) {
        console.warn(`Canvas ${canvasId} no encontrado`);
        return null;
      }

      const ctx = (canvas as HTMLCanvasElement).getContext('2d');
      if (!ctx) {
        console.warn('No se pudo obtener el contexto 2D');
        return null;
      }

      // Datos de ejemplo para tendencia
      const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
      const trendData = [65, 59, 80, 81, 56, 55, 70, 75, 82, 78, 85, 90];

      return new Chart(ctx, {
        type: 'line',
        data: {
          labels: months,
          datasets: [{
            label: 'Tendencia de Inscripciones',
            data: trendData,
            backgroundColor: this.createGradient(ctx, '#9b59b6', 0.3),
            borderColor: '#9b59b6',
            borderWidth: 3,
            fill: true,
            tension: 0.4,
            pointBackgroundColor: '#8e44ad',
            pointBorderColor: '#ffffff',
            pointBorderWidth: 2,
            pointRadius: 6,
            pointHoverRadius: 8
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            title: {
              display: true,
              text: `📊 Tendencia - ${careerName}`,
              font: {
                size: 16,
                weight: 'bold' as const
              },
              color: '#1a202c',
              padding: { top: 10, bottom: 20 }
            },
            legend: {
              display: false
            },
            tooltip: {
              backgroundColor: 'rgba(26, 32, 44, 0.95)',
              bodyFont: {
                size: 13
              },
              padding: 12,
              cornerRadius: 8
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              grid: {
                color: 'rgba(0, 0, 0, 0.06)'
              },
              ticks: {
                font: {
                  size: 12
                },
                color: '#4a5568'
              },
              title: {
                display: true,
                text: 'Inscripciones',
                font: {
                  size: 13,
                  weight: 'bold' as const
                },
                color: '#2d3748'
              }
            },
            x: {
              grid: {
                color: 'rgba(0, 0, 0, 0.05)'
              },
              ticks: {
                font: {
                  size: 12
                },
                color: '#4a5568'
              }
            }
          },
          animation: {
            duration: 2000,
            easing: 'easeOutQuart'
          }
        }
      });
    } catch (error) {
      console.error('Error creando gráfica de tendencia:', error);
      return null;
    }
  }

  // Métodos auxiliares
  private createGradient(ctx: CanvasRenderingContext2D, color: string, alpha: number = 0.8): CanvasGradient {
    const gradient = ctx.createLinearGradient(0, 0, 0, 400);
    const rgb = this.hexToRgb(color);
    gradient.addColorStop(0, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`);
    gradient.addColorStop(1, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha * 0.4})`);
    return gradient;
  }

  private hexToRgb(hex: string): { r: number, g: number, b: number } {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : { r: 0, g: 0, b: 0 };
  }

  private darkenColor(color: string, percent: number): string {
    const num = parseInt(color.replace("#", ""), 16);
    const amt = Math.round(2.55 * percent);
    const R = (num >> 16) - amt;
    const G = (num >> 8 & 0x00FF) - amt;
    const B = (num & 0x0000FF) - amt;
    return "#" + (
      0x1000000 +
      (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
      (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
      (B < 255 ? B < 1 ? 0 : B : 255)
    ).toString(16).slice(1);
  }
}
