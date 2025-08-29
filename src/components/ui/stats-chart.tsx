"use client";
import { useEffect, useRef, useState } from 'react';
import { Chart, registerables } from 'chart.js';
// import { useTheme } from '../theme/theme-provider';

Chart.register(...registerables);

export default function StatsChart() {
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<Chart | null>(null);
  // const { theme } = useTheme();
  const [isDarkMode, setIsDarkMode] = useState(false);

  // useEffect(() => {
  //   setIsDarkMode(theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches));
  // }, [theme]);

  useEffect(() => {
    if (chartRef.current) {
      const ctx = chartRef.current.getContext('2d');
      
      if (ctx) {
        // Destroy existing chart
        if (chartInstance.current) {
          chartInstance.current.destroy();
        }

        // Define colors based on theme
        const primaryColor = isDarkMode ? 'rgba(139, 92, 246, 0.7)' : 'rgba(124, 58, 237, 0.7)';
        const primaryColorBorder = isDarkMode ? 'rgba(139, 92, 246, 1)' : 'rgba(124, 58, 237, 1)';
        const gridColor = isDarkMode ? 'rgba(75, 85, 99, 0.2)' : 'rgba(229, 231, 235, 0.5)';
        const textColor = isDarkMode ? 'rgba(209, 213, 219, 0.8)' : 'rgba(107, 114, 128, 0.8)';

        // Create gradient
        const gradient = ctx.createLinearGradient(0, 0, 0, 200);
        gradient.addColorStop(0, primaryColor);
        gradient.addColorStop(1, isDarkMode ? 'rgba(139, 92, 246, 0.1)' : 'rgba(124, 58, 237, 0.1)');

        // Create new chart
        chartInstance.current = new Chart(ctx, {
          type: 'bar',
          data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [{
              label: 'Hours Spent',
              data: [4.5, 3.2, 5.1, 2.8, 4.3, 3.7, 2.9],
              backgroundColor: gradient,
              borderColor: primaryColorBorder,
              borderWidth: 1,
              borderRadius: 8,
              maxBarThickness: 12,
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: {
              duration: 1000,
              easing: 'easeOutQuart',
            },
            scales: {
              y: {
                beginAtZero: true,
                grid: {
                  display: true,
                  color: gridColor,
                },
                ticks: {
                  display: false,
                  color: textColor,
                },
                border: {
                  display: false,
                }
              },
              x: {
                grid: {
                  display: false,
                },
                ticks: {
                  color: textColor,
                  font: {
                    size: 10,
                  },
                },
                border: {
                  display: false,
                }
              }
            },
            plugins: {
              legend: {
                display: false,
              },
              tooltip: {
                backgroundColor: isDarkMode ? 'rgba(31, 41, 55, 0.9)' : 'rgba(255, 255, 255, 0.9)',
                titleColor: isDarkMode ? 'rgba(255, 255, 255, 0.9)' : 'rgba(31, 41, 55, 0.9)',
                bodyColor: isDarkMode ? 'rgba(209, 213, 219, 0.9)' : 'rgba(107, 114, 128, 0.9)',
                padding: 12,
                cornerRadius: 8,
                boxPadding: 4,
                titleFont: {
                  size: 12,
                  weight: 'bold',
                },
                bodyFont: {
                  size: 12,
                },
                displayColors: false,
                callbacks: {
                  title: (items) => `${items[0].label}`,
                  label: (context) => `${context.parsed.y} hours`,
                }
              }
            }
          }
        });
      }
    }

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [isDarkMode]);

  return (
    <div className="h-[180px] w-full">
      <canvas ref={chartRef}></canvas>
    </div>
  );
}
