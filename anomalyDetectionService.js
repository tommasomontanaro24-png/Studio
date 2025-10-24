const { PrismaClient } = require('@prisma/client');
const Decimal = require('decimal.js');

const prisma = new PrismaClient();

class AnomalyDetectionService {
  constructor() {
    this.thresholds = {
      overtime: {
        weekly: 10, // Max 10 hours per week
        monthly: 35  // Max 35 hours per month
      },
      salary: {
        variation: 0.15 // Max 15% variation from historical average
      },
      attendance: {
        absenceRate: 0.20, // Max 20% absence rate
        consecutiveAbsences: 3 // Max 3 consecutive absences
      }
    };
  }

  async initialize() {
    console.log('Anomaly Detection Service initialized');
    
    // Set up periodic checks
    setInterval(() => {
      this.runPeriodicChecks();
    }, 24 * 60 * 60 * 1000); // Run daily
  }

  async runPeriodicChecks() {
    try {
      console.log('Running periodic anomaly checks...');
      
      const tenants = await prisma.tenant.findMany();
      
      for (const tenant of tenants) {
        await this.checkPayrollAnomalies(tenant.id);
        await this.checkAttendanceAnomalies(tenant.id);
        await this.checkSalaryAnomalies(tenant.id);
      }
    } catch (error) {
      console.error('Periodic checks error:', error);
    }
  }

  async checkPayrollAnomalies(tenantId) {
    try {
      const currentMonth = new Date();
      const year = currentMonth.getFullYear();
      const month = currentMonth.getMonth() + 1;

      // Get recent payrolls
      const recentPayrolls = await prisma.payroll.findMany({
        where: {
          company: {
            tenantId
          },
          year,
          month,
          isProcessed: true
        },
        include: {
          employee: true
        }
      });

      // Check for overtime anomalies
      for (const payroll of recentPayrolls) {
        const overtimeHours = new Decimal(payroll.overtime || 0);
        
        if (overtimeHours.gt(this.thresholds.overtime.monthly)) {
          await this.createAnomalyAlert({
            tenantId,
            type: 'OVERTIME_ANOMALY',
            severity: 'HIGH',
            title: 'Eccessive ore straordinarie rilevate',
            description: `${payroll.employee.firstName} ${payroll.employee.lastName} ha accumulato ${overtimeHours.toFixed(2)} ore straordinarie nel mese corrente`,
            entityType: 'Payroll',
            entityId: payroll.id,
            metadata: {
              employeeId: payroll.employeeId,
              overtimeHours: overtimeHours.toFixed(2),
              threshold: this.thresholds.overtime.monthly,
              month,
              year
            }
          });
        }
      }
    } catch (error) {
      console.error('Payroll anomaly check error:', error);
    }
  }

  async checkAttendanceAnomalies(tenantId) {
    try {
      const currentDate = new Date();
      const last30Days = new Date(currentDate.getTime() - 30 * 24 * 60 * 60 * 1000);

      // Get attendance records for the last 30 days
      const attendanceRecords = await prisma.attendance.findMany({
        where: {
          employee: {
            company: {
              tenantId
            }
          },
          date: {
            gte: last30Days,
            lte: currentDate
          }
        },
        include: {
          employee: true
        },
        orderBy: {
          date: 'asc'
        }
      });

      // Group by employee and check for patterns
      const employeeAttendance = {};
      
      for (const record of attendanceRecords) {
        const employeeId = record.employeeId;
        
        if (!employeeAttendance[employeeId]) {
          employeeAttendance[employeeId] = {
            employee: record.employee,
            records: [],
            absenceCount: 0,
            consecutiveAbsences: 0,
            maxConsecutiveAbsences: 0
          };
        }
        
        employeeAttendance[employeeId].records.push(record);
        
        if (record.status === 'ABSENT') {
          employeeAttendance[employeeId].absenceCount++;
          employeeAttendance[employeeId].consecutiveAbsences++;
          employeeAttendance[employeeId].maxConsecutiveAbsences = Math.max(
            employeeAttendance[employeeId].maxConsecutiveAbsences,
            employeeAttendance[employeeId].consecutiveAbsences
          );
        } else {
          employeeAttendance[employeeId].consecutiveAbsences = 0;
        }
      }

      // Check for anomalies
      for (const [employeeId, data] of Object.entries(employeeAttendance)) {
        const absenceRate = data.absenceCount / data.records.length;
        
        // Check absence rate
        if (absenceRate > this.thresholds.attendance.absenceRate) {
          await this.createAnomalyAlert({
            tenantId,
            type: 'HIGH_ABSENCE_RATE',
            severity: 'MEDIUM',
            title: 'Tasso di assenza elevato',
            description: `${data.employee.firstName} ${data.employee.lastName} ha un tasso di assenza del ${(absenceRate * 100).toFixed(1)}% negli ultimi 30 giorni`,
            entityType: 'Employee',
            entityId: employeeId,
            metadata: {
              absenceRate: absenceRate.toFixed(4),
              absenceCount: data.absenceCount,
              totalDays: data.records.length,
              threshold: this.thresholds.attendance.absenceRate
            }
          });
        }

        // Check consecutive absences
        if (data.maxConsecutiveAbsences >= this.thresholds.attendance.consecutiveAbsences) {
          await this.createAnomalyAlert({
            tenantId,
            type: 'CONSECUTIVE_ABSENCES',
            severity: 'HIGH',
            title: 'Assenze consecutive',
            description: `${data.employee.firstName} ${data.employee.lastName} ha accumulato ${data.maxConsecutiveAbsences} assenze consecutive`,
            entityType: 'Employee',
            entityId: employeeId,
            metadata: {
              consecutiveAbsences: data.maxConsecutiveAbsences,
              threshold: this.thresholds.attendance.consecutiveAbsences
            }
          });
        }
      }
    } catch (error) {
      console.error('Attendance anomaly check error:', error);
    }
  }

  async checkSalaryAnomalies(tenantId) {
    try {
      // Get recent payrolls
      const recentPayrolls = await prisma.payroll.findMany({
        where: {
          company: {
            tenantId
          },
          isProcessed: true
        },
        include: {
          employee: true
        },
        orderBy: {
          createdAt: 'desc'
        },
        take: 100 // Last 100 payrolls
      });

      // Group by employee
      const employeePayrolls = {};
      
      for (const payroll of recentPayrolls) {
        const employeeId = payroll.employeeId;
        
        if (!employeePayrolls[employeeId]) {
          employeePayrolls[employeeId] = {
            employee: payroll.employee,
            salaries: []
          };
        }
        
        employeePayrolls[employeeId].salaries.push(new Decimal(payroll.grossSalary));
      }

      // Calculate statistics and check for anomalies
      for (const [employeeId, data] of Object.entries(employeePayrolls)) {
        if (data.salaries.length >= 3) { // Need at least 3 data points
          const average = data.salaries.reduce((sum, salary) => sum.plus(salary), new Decimal(0))
            .div(data.salaries.length);
          
          const latestSalary = data.salaries[0];
          const variation = latestSalary.minus(average).abs().div(average);
          
          if (variation.gt(this.thresholds.salary.variation)) {
            await this.createAnomalyAlert({
              tenantId,
              type: 'SALARY_VARIATION',
              severity: 'MEDIUM',
              title: 'Variazione anomale dello stipendio',
              description: `${data.employee.firstName} ${data.employee.lastName} ha una variazione dello stipendio del ${(variation.times(100)).toFixed(1)}% rispetto alla media storica`,
              entityType: 'Employee',
              entityId: employeeId,
              metadata: {
                latestSalary: latestSalary.toFixed(2),
                averageSalary: average.toFixed(2),
                variation: variation.toFixed(4),
                threshold: this.thresholds.salary.variation
              }
            });
          }
        }
      }
    } catch (error) {
      console.error('Salary anomaly check error:', error);
    }
  }

  async createAnomalyAlert(alertData) {
    try {
      // Create notification for all admin users in the tenant
      const adminUsers = await prisma.user.findMany({
        where: {
          tenantId: alertData.tenantId,
          role: {
            name: 'ADMIN'
          }
        }
      });

      for (const user of adminUsers) {
        await prisma.notification.create({
          data: {
            title: alertData.title,
            content: alertData.description,
            type: 'ANOMALY',
            severity: alertData.severity,
            userId: user.id,
            metadata: {
              ...alertData.metadata,
              anomalyType: alertData.type,
              entityType: alertData.entityType,
              entityId: alertData.entityId
            }
          }
        });
      }

      console.log(`Anomaly alert created: ${alertData.type} - ${alertData.title}`);
    } catch (error) {
      console.error('Create anomaly alert error:', error);
    }
  }

  async getAnomalyHistory(tenantId, filters = {}) {
    try {
      const notifications = await prisma.notification.findMany({
        where: {
          user: {
            tenantId
          },
          type: 'ANOMALY',
          ...(filters.severity && { severity: filters.severity }),
          ...(filters.startDate && {
            createdAt: {
              gte: new Date(filters.startDate)
            }
          }),
          ...(filters.endDate && {
            createdAt: {
              lte: new Date(filters.endDate)
            }
          })
        },
        include: {
          user: {
            select: {
              firstName: true,
              lastName: true,
              email: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      });

      return notifications;
    } catch (error) {
      console.error('Get anomaly history error:', error);
      throw error;
    }
  }

  async dismissAnomaly(notificationId, userId) {
    try {
      await prisma.notification.update({
        where: {
          id: notificationId,
          userId
        },
        data: {
          isRead: true
        }
      });

      return true;
    } catch (error) {
      console.error('Dismiss anomaly error:', error);
      return false;
    }
  }

  // Statistical anomaly detection using z-score
  detectStatisticalAnomalies(data, threshold = 2) {
    if (data.length < 3) return [];

    const mean = data.reduce((sum, value) => sum + value, 0) / data.length;
    const variance = data.reduce((sum, value) => sum + Math.pow(value - mean, 2), 0) / data.length;
    const stdDev = Math.sqrt(variance);

    const anomalies = [];

    data.forEach((value, index) => {
      const zScore = Math.abs((value - mean) / stdDev);
      
      if (zScore > threshold) {
        anomalies.push({
          index,
          value,
          zScore,
          mean,
          stdDev
        });
      }
    });

    return anomalies;
  }

  // Explain anomaly in natural language
  explainAnomaly(anomalyType, metadata) {
    const explanations = {
      OVERTIME_ANOMALY: () => `
        <strong>Analisi Straordinari Eccessivi:</strong><br>
        • Ore straordinarie: ${metadata.overtimeHours}h<br>
        • Soglia massima: ${metadata.threshold}h<br>
        • Superamento: ${(metadata.overtimeHours - metadata.threshold).toFixed(1)}h<br><br>
        <strong>Cause possibili:</strong><br>
        • Picco di attività aziendale<br>
        • Carenza di personale<br>
        • Problemi organizzativi<br><br>
        <strong>Azioni consigliate:</strong><br>
        • Verificare la causa dell'eccesso<br>
        • Valutare l'assunzione di personale aggiuntivo<br>
        • Monitorare lo stato di salute del dipendente
      `,
      HIGH_ABSENCE_RATE: () => `
        <strong>Analisi Tasso di Assenza:</strong><br>
        • Giorni di assenza: ${metadata.absenceCount}<br>
        • Giorni totali: ${metadata.totalDays}<br>
        • Tasso di assenza: ${(metadata.absenceRate * 100).toFixed(1)}%<br>
        • Soglia massima: ${(metadata.threshold * 100).toFixed(1)}%<br><br>
        <strong>Cause possibili:</strong><br>
        • Problemi di salute del dipendente<br>
        • Bassa motivazione<br>
        • Problemi personali<br><br>
        <strong>Azioni consigliate:</strong><br>
        • Colloquio con il dipendente<br>
        • Valutazione medica se necessario<br>
        • Analisi del clima aziendale
      `,
      SALARY_VARIATION: () => `
        <strong>Analisi Variazione Stipendio:</strong><br>
        • Stipendio attuale: €${metadata.latestSalary}<br>
        • Media storica: €${metadata.averageSalary}<br>
        • Variazione: ${(metadata.variation * 100).toFixed(1)}%<br>
        • Soglia: ${(metadata.threshold * 100).toFixed(1)}%<br><br>
        <strong>Cause possibili:</strong><br>
        • Cambio di livello contrattuale<br>
        • Variazione di ore lavorate<br>
        • Errori di calcolo<br><br>
        <strong>Azioni consigliate:</strong><br>
        • Verificare il contratto del dipendente<br>
        • Controllare i calcoli presenze<br>
        • Documentare eventuali cambiamenti
      `
    };

    return explanations[anomalyType] ? explanations[anomalyType]() : 'Anomalia rilevata ma spiegazione non disponibile.';
  }
}

module.exports = {
  anomalyDetectionService: new AnomalyDetectionService()
};