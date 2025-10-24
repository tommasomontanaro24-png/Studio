const { PrismaClient } = require('@prisma/client');
const Decimal = require('decimal.js');

const prisma = new PrismaClient();

// CCNL Configuration
const CCNL_CONFIG = {
  COMMERCE: {
    taxRates: {
      irpef: [0.23, 0.27, 0.38, 0.41, 0.43],
      irpefThresholds: [15000, 28000, 50000, 75000],
      regional: 0.018, // 1.8%
      municipal: 0.008 // 0.8%
    },
    socialSecurity: {
      inps: 0.0919, // 9.19%
      inail: 0.003 // 0.3%
    },
    overtimeRates: {
      weekday: 1.15, // 15% extra
      holiday: 1.30, // 30% extra
      night: 1.25 // 25% extra
    }
  },
  METALMECHANIC: {
    taxRates: {
      irpef: [0.23, 0.27, 0.38, 0.41, 0.43],
      irpefThresholds: [15000, 28000, 50000, 75000],
      regional: 0.019,
      municipal: 0.009
    },
    socialSecurity: {
      inps: 0.0919,
      inail: 0.004
    },
    overtimeRates: {
      weekday: 1.20,
      holiday: 1.35,
      night: 1.30
    }
  },
  TOURISM: {
    taxRates: {
      irpef: [0.23, 0.27, 0.38, 0.41, 0.43],
      irpefThresholds: [15000, 28000, 50000, 75000],
      regional: 0.017,
      municipal: 0.007
    },
    socialSecurity: {
      inps: 0.0919,
      inail: 0.002
    },
    overtimeRates: {
      weekday: 1.15,
      holiday: 1.25,
      night: 1.20
    }
  }
};

class PayrollService {
  async calculatePayroll(employee, year, month, attendanceData = {}) {
    try {
      const ccnlConfig = CCNL_CONFIG[employee.company.ccnlType] || CCNL_CONFIG.COMMERCE;
      
      // Get attendance data for the month
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0);
      
      const attendanceRecords = await prisma.attendance.findMany({
        where: {
          employeeId: employee.id,
          date: {
            gte: startDate,
            lte: endDate
          }
        }
      });

      // Calculate base monthly salary
      const annualSalary = new Decimal(employee.salary || 0);
      const monthlySalary = annualSalary.div(12);
      
      // Calculate working days in month
      const workingDays = this.getWorkingDays(startDate, endDate);
      const dailyRate = monthlySalary.div(workingDays);
      
      // Calculate attendance-based salary
      const { grossSalary, overtimePay, deductions } = this.calculateAttendanceSalary(
        attendanceRecords,
        dailyRate,
        monthlySalary,
        ccnlConfig,
        employee.workingHours
      );

      // Calculate taxes and social security
      const taxCalculation = this.calculateTaxes(grossSalary, ccnlConfig);
      const socialSecurityCalculation = this.calculateSocialSecurity(grossSalary, ccnlConfig);
      
      // Calculate net salary
      const totalDeductions = taxCalculation.totalTax
        .plus(socialSecurityCalculation.total)
        .plus(deductions);
      
      const netSalary = grossSalary.minus(totalDeductions);

      return {
        employeeId: employee.id,
        year,
        month,
        periodStart: startDate,
        periodEnd: endDate,
        grossSalary: grossSalary.toFixed(2),
        netSalary: netSalary.toFixed(2),
        deductions: totalDeductions.toFixed(2),
        taxes: taxCalculation.totalTax.toFixed(2),
        socialSecurity: socialSecurityCalculation.total.toFixed(2),
        overtime: overtimePay.toFixed(2),
        holidays: attendanceRecords.filter(a => a.status === 'HOLIDAY').length,
        sickDays: attendanceRecords.filter(a => a.status === 'SICK').length,
        leaveDays: attendanceRecords.filter(a => a.status === 'LEAVE').length,
        otherPayments: {},
        breakdown: {
          baseSalary: monthlySalary.toFixed(2),
          overtimePay: overtimePay.toFixed(2),
          taxBreakdown: taxCalculation.breakdown,
          socialSecurityBreakdown: socialSecurityCalculation.breakdown
        }
      };
    } catch (error) {
      console.error('Payroll calculation error:', error);
      throw new Error('Errore nel calcolo della busta paga');
    }
  }

  calculateAttendanceSalary(attendanceRecords, dailyRate, monthlySalary, ccnlConfig, weeklyHours) {
    let grossSalary = new Decimal(0);
    let overtimePay = new Decimal(0);
    let deductions = new Decimal(0);

    // Calculate based on attendance
    attendanceRecords.forEach(record => {
      switch (record.status) {
        case 'PRESENT':
          if (record.hoursWorked) {
            const dailyHours = new Decimal(record.hoursWorked);
            const standardHours = new Decimal(weeklyHours).div(5); // Assume 5 working days
            
            if (dailyHours.gt(standardHours)) {
              // Overtime
              const overtimeHours = dailyHours.minus(standardHours);
              const overtimeRate = dailyRate.div(standardHours).times(ccnlConfig.overtimeRates.weekday);
              overtimePay = overtimePay.plus(overtimeHours.times(overtimeRate));
              grossSalary = grossSalary.plus(standardHours.times(dailyRate.div(standardHours)));
            } else {
              grossSalary = grossSalary.plus(dailyHours.times(dailyRate.div(standardHours)));
            }
          }
          break;
          
        case 'HOLIDAY':
          grossSalary = grossSalary.plus(dailyRate);
          break;
          
        case 'SICK':
          // Sick leave - typically paid at reduced rate after certain days
          grossSalary = grossSalary.plus(dailyRate.times(0.5)); // 50% for simplicity
          break;
          
        case 'LEAVE':
          // Paid leave
          grossSalary = grossSalary.plus(dailyRate);
          break;
          
        case 'ABSENT':
          // No pay for unexcused absence
          deductions = deductions.plus(dailyRate);
          break;
      }
    });

    // Add base salary if no attendance records
    if (grossSalary.eq(0) && attendanceRecords.length === 0) {
      grossSalary = monthlySalary;
    }

    return {
      grossSalary: grossSalary.plus(overtimePay),
      overtimePay,
      deductions
    };
  }

  calculateTaxes(grossSalary, ccnlConfig) {
    const taxableIncome = grossSalary;
    let totalTax = new Decimal(0);
    const breakdown = {};

    // IRPEF Calculation (Italian income tax)
    const irpefRates = ccnlConfig.taxRates.irpef;
    const irpefThresholds = ccnlConfig.taxRates.irpefThresholds;
    
    let remainingIncome = taxableIncome;
    let irpefTax = new Decimal(0);
    let previousThreshold = new Decimal(0);

    for (let i = 0; i < irpefRates.length; i++) {
      const rate = new Decimal(irpefRates[i]);
      const threshold = i < irpefThresholds.length ? new Decimal(irpefThresholds[i]) : null;
      
      if (threshold && remainingIncome.gt(threshold.minus(previousThreshold))) {
        const taxableAtThisRate = threshold.minus(previousThreshold);
        irpefTax = irpefTax.plus(taxableAtThisRate.times(rate));
        remainingIncome = remainingIncome.minus(taxableAtThisRate);
        previousThreshold = threshold;
      } else {
        irpefTax = irpefTax.plus(remainingIncome.times(rate));
        break;
      }
    }

    totalTax = totalTax.plus(irpefTax);
    breakdown.irpef = irpefTax.toFixed(2);

    // Regional tax
    const regionalTax = taxableIncome.times(ccnlConfig.taxRates.regional);
    totalTax = totalTax.plus(regionalTax);
    breakdown.regional = regionalTax.toFixed(2);

    // Municipal tax
    const municipalTax = taxableIncome.times(ccnlConfig.taxRates.municipal);
    totalTax = totalTax.plus(municipalTax);
    breakdown.municipal = municipalTax.toFixed(2);

    return {
      totalTax,
      breakdown
    };
  }

  calculateSocialSecurity(grossSalary, ccnlConfig) {
    const breakdown = {};
    let total = new Decimal(0);

    // INPS (Italian social security)
    const inps = grossSalary.times(ccnlConfig.socialSecurity.inps);
    total = total.plus(inps);
    breakdown.inps = inps.toFixed(2);

    // INAIL (Italian workers' compensation)
    const inail = grossSalary.times(ccnlConfig.socialSecurity.inail);
    total = total.plus(inail);
    breakdown.inail = inail.toFixed(2);

    return {
      total,
      breakdown
    };
  }

  getWorkingDays(startDate, endDate) {
    let workingDays = 0;
    const currentDate = new Date(startDate);

    while (currentDate <= endDate) {
      const dayOfWeek = currentDate.getDay();
      // Count Monday to Friday as working days (0 = Sunday, 6 = Saturday)
      if (dayOfWeek >= 1 && dayOfWeek <= 5) {
        workingDays++;
      }
      currentDate.setDate(currentDate.getDate() + 1);
    }

    return workingDays;
  }

  async validatePayrollData(payrollData) {
    const errors = [];

    // Validate employee
    const employee = await prisma.employee.findUnique({
      where: { id: payrollData.employeeId }
    });

    if (!employee) {
      errors.push('Dipendente non valido');
    }

    // Validate amounts
    if (payrollData.grossSalary < 0) {
      errors.push('Lo stipendio lordo non può essere negativo');
    }

    if (payrollData.netSalary < 0) {
      errors.push('Lo stipendio netto non può essere negativo');
    }

    if (payrollData.netSalary > payrollData.grossSalary) {
      errors.push('Lo stipendio netto non può essere maggiore di quello lordo');
    }

    // Check for existing payroll
    const existingPayroll = await prisma.payroll.findFirst({
      where: {
        employeeId: payrollData.employeeId,
        year: payrollData.year,
        month: payrollData.month
      }
    });

    if (existingPayroll && existingPayroll.id !== payrollData.id) {
      errors.push('Busta paga già esistente per questo periodo');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
}

module.exports = new PayrollService();