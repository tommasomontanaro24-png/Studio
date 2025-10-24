import React from 'react';
import { useQuery } from 'react-query';
import { FaUsers, FaBuilding, FaEuroSign, FaClock } from 'react-icons/fa';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

import { useAuth } from '../../context/AuthContext';
import { dashboardService } from '../../services/dashboardService';
import StatCard from '../../components/Dashboard/StatCard';
import RecentActivity from '../../components/Dashboard/RecentActivity';
import LoadingSpinner from '../../components/UI/LoadingSpinner';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend);

const Dashboard = () => {
  const { user } = useAuth();

  const { data: stats, isLoading: statsLoading } = useQuery(
    'dashboard-stats',
    dashboardService.getStats,
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  );

  const { data: payrollData, isLoading: payrollLoading } = useQuery(
    'payroll-chart-data',
    dashboardService.getPayrollChartData,
    {
      staleTime: 5 * 60 * 1000,
    }
  );

  const { data: attendanceData, isLoading: attendanceLoading } = useQuery(
    'attendance-chart-data',
    dashboardService.getAttendanceChartData,
    {
      staleTime: 5 * 60 * 1000,
    }
  );

  const { data: recentActivity, isLoading: activityLoading } = useQuery(
    'recent-activity',
    dashboardService.getRecentActivity,
    {
      staleTime: 2 * 60 * 1000, // 2 minutes
    }
  );

  if (statsLoading || payrollLoading || attendanceLoading || activityLoading) {
    return <LoadingSpinner />;
  }

  // Chart configurations
  const payrollChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Costi del Personale - Ultimi 6 Mesi',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: function(value) {
            return '€' + value.toLocaleString('it-IT');
          },
        },
      },
    },
  };

  const attendanceChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Presenze e Assenze - Mese Corrente',
      },
    },
  };

  const costDistributionOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
      },
      title: {
        display: true,
        text: 'Distribuzione Costi Aziendali',
      },
    },
  };

  return (
    <div className="dashboard">
      {/* Header */}
      <div className="dashboard-header mb-4">
        <h1>Dashboard</h1>
        <p className="text-muted">
          Benvenuto, {user?.firstName} {user?.lastName} ({user?.role})
        </p>
      </div>

      {/* Stat Cards */}
      <div className="row mb-4">
        <div className="col-md-3 mb-3">
          <StatCard
            title="Aziende Clienti"
            value={stats?.companies || 0}
            icon={<FaBuilding />}
            color="primary"
            trend="+5%"
          />
        </div>
        <div className="col-md-3 mb-3">
          <StatCard
            title="Dipendenti Totali"
            value={stats?.employees || 0}
            icon={<FaUsers />}
            color="success"
            trend="+12%"
          />
        </div>
        <div className="col-md-3 mb-3">
          <StatCard
            title="Costo Mensile"
            value={`€${(stats?.monthlyCost || 0).toLocaleString('it-IT')}`}
            icon={<FaEuroSign />}
            color="warning"
            trend="+3%"
          />
        </div>
        <div className="col-md-3 mb-3">
          <StatCard
            title="Ore Straordinari"
            value={stats?.overtimeHours || 0}
            icon={<FaClock />}
            color="info"
            trend="-8%"
          />
        </div>
      </div>

      {/* Charts Row */}
      <div className="row mb-4">
        {/* Payroll Chart */}
        <div className="col-lg-8 mb-3">
          <div className="card">
            <div className="card-body">
              <div style={{ height: '300px' }}>
                <Line data={payrollData || {}} options={payrollChartOptions} />
              </div>
            </div>
          </div>
        </div>

        {/* Cost Distribution */}
        <div className="col-lg-4 mb-3">
          <div className="card">
            <div className="card-body">
              <div style={{ height: '300px' }}>
                <Doughnut data={stats?.costDistribution || {}} options={costDistributionOptions} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Second Charts Row */}
      <div className="row mb-4">
        {/* Attendance Chart */}
        <div className="col-lg-6 mb-3">
          <div className="card">
            <div className="card-body">
              <div style={{ height: '250px' }}>
                <Bar data={attendanceData || {}} options={attendanceChartOptions} />
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="col-lg-6 mb-3">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">Attività Recenti</h5>
            </div>
            <div className="card-body">
              <RecentActivity activities={recentActivity || []} />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <div className="card-header">
          <h5 className="mb-0">Azioni Rapide</h5>
        </div>
        <div className="card-body">
          <div className="row">
            <div className="col-md-3 mb-2">
              <button className="btn btn-primary w-100">
                <FaUsers className="me-2" />
                Nuovo Dipendente
              </button>
            </div>
            <div className="col-md-3 mb-2">
              <button className="btn btn-success w-100">
                <FaEuroSign className="me-2" />
                Calcola Buste Paga
              </button>
            </div>
            <div className="col-md-3 mb-2">
              <button className="btn btn-info w-100">
                <FaClock className="me-2" />
                Importa Presenze
              </button>
            </div>
            <div className="col-md-3 mb-2">
              <button className="btn btn-warning w-100">
                <FaBuilding className="me-2" />
                Nuova Azienda
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;