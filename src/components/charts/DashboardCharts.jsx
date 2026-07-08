import React from 'react'
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title, PointElement, LineElement, Filler } from 'chart.js'
import { Pie, Bar, Line, Doughnut } from 'react-chartjs-2'

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title, PointElement, LineElement, Filler)

// ============================================
// PIE CHART - Status Sampah
// ============================================
export function StatusPieChart({ data }) {
  const chartData = {
    labels: ['Menunggu', 'Proses', 'Selesai', 'Batal'],
    datasets: [{
      data: [
        data?.menunggu || 0,
        data?.proses || 0,
        data?.selesai || 0,
        data?.batal || 0
      ],
      backgroundColor: ['#f59e0b', '#3b82f6', '#22c55e', '#ef4444'],
      borderWidth: 0,
      hoverOffset: 8
    }]
  }

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          padding: 20,
          usePointStyle: true,
          pointStyle: 'circle'
        }
      }
    },
    cutout: '60%'
  }

  return <Doughnut data={chartData} options={options} />
}

// ============================================
// BAR CHART - Sampah per Jenis
// ============================================
export function JenisBarChart({ data }) {
  const chartData = {
    labels: ['Organik', 'Anorganik', 'B3', 'Campuran'],
    datasets: [{
      label: 'Jumlah Sampah',
      data: [
        data?.organik || 0,
        data?.anorganik || 0,
        data?.b3 || 0,
        data?.campuran || 0
      ],
      backgroundColor: ['#22c55e', '#3b82f6', '#ef4444', '#8b5cf6'],
      borderRadius: 8,
      borderSkipped: false
    }]
  }

  const options = {
    responsive: true,
    plugins: {
      legend: {
        display: false
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0,0,0,0.05)'
        }
      },
      x: {
        grid: {
          display: false
        }
      }
    }
  }

  return <Bar data={chartData} options={options} />
}

// ============================================
// LINE CHART - Tren Pembayaran
// ============================================
export function PaymentLineChart({ data }) {
  const chartData = {
    labels: data?.labels || ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun'],
    datasets: [
      {
        label: 'Total Pembayaran',
        data: data?.values || [0, 0, 0, 0, 0, 0],
        borderColor: '#6366f1',
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointBackgroundColor: '#6366f1'
      }
    ]
  }

  const options = {
    responsive: true,
    plugins: {
      legend: {
        display: false
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0,0,0,0.05)'
        }
      },
      x: {
        grid: {
          display: false
        }
      }
    }
  }

  return <Line data={chartData} options={options} />
}

// ============================================
// DOUGHNUT CHART - Status Pembayaran
// ============================================
export function PaymentDoughnutChart({ data }) {
  const chartData = {
    labels: ['Lunas', 'Belum Bayar'],
    datasets: [{
      data: [
        data?.lunas || 0,
        data?.belum_bayar || 0
      ],
      backgroundColor: ['#22c55e', '#ef4444'],
      borderWidth: 0,
      hoverOffset: 8
    }]
  }

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          padding: 20,
          usePointStyle: true,
          pointStyle: 'circle'
        }
      }
    },
    cutout: '65%'
  }

  return <Doughnut data={chartData} options={options} />
}