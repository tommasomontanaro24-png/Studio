const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { calculatePayroll } = require('../services/payrollService');
const { generatePayslipPDF } = require('../services/pdfService');
const Joi = require('joi');

const router = express.Router();
const prisma = new PrismaClient();

// Get payrolls for a company
router.get('/company/:companyId', authenticateToken, async (req, res) => {
  try {
    const { companyId } = req.params;
    const { year, month, employeeId } = req.query;

    // Verify company belongs to user's tenant
    const company = await prisma.company.findFirst({
      where: {
        id: companyId,
        tenantId: req.user.tenantId
      }
    });

    if (!company) {
      return res.status(403).json({ error: 'Azienda non autorizzata' });
    }

    const whereClause = {
      companyId,
      ...(year && { year: parseInt(year) }),
      ...(month && { month: parseInt(month) }),
      ...(employeeId && { employeeId })
    };

    const payrolls = await prisma.payroll.findMany({
      where: whereClause,
      include: {
        employee: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            taxCode: true,
            jobTitle: true
          }
        }
      },
      orderBy: [
        { year: 'desc' },
        { month: 'desc' },
        { employee: { lastName: 'asc' } }
      ]
    });

    res.json(payrolls);
  } catch (error) {
    console.error('Get payrolls error:', error);
    res.status(500).json({ error: 'Errore durante il recupero delle buste paga' });
  }
});

// Calculate payroll for an employee
router.post('/calculate', authenticateToken, requireRole(['ADMIN', 'OPERATOR']), async (req, res) => {
  try {
    const { employeeId, year, month, attendanceData } = req.body;

    // Verify employee belongs to user's tenant
    const employee = await prisma.employee.findFirst({
      where: {
        id: employeeId,
        company: {
          tenantId: req.user.tenantId
        }
      },
      include: {
        company: true
      }
    });

    if (!employee) {
      return res.status(403).json({ error: 'Dipendente non autorizzato' });
    }

    // Calculate payroll
    const payrollData = await calculatePayroll(employee, year, month, attendanceData);

    res.json({
      message: 'Busta paga calcolata con successo',
      payroll: payrollData
    });
  } catch (error) {
    console.error('Calculate payroll error:', error);
    res.status(500).json({ error: 'Errore durante il calcolo della busta paga' });
  }
});

// Create or update payroll
router.post('/', authenticateToken, requireRole(['ADMIN', 'OPERATOR']), async (req, res) => {
  try {
    const {
      employeeId,
      year,
      month,
      periodStart,
      periodEnd,
      grossSalary,
      netSalary,
      deductions,
      taxes,
      socialSecurity,
      overtime,
      holidays,
      sickDays,
      leaveDays,
      otherPayments
    } = req.body;

    // Verify employee belongs to user's tenant
    const employee = await prisma.employee.findFirst({
      where: {
        id: employeeId,
        company: {
          tenantId: req.user.tenantId
        }
      },
      include: {
        company: true
      }
    });

    if (!employee) {
      return res.status(403).json({ error: 'Dipendente non autorizzato' });
    }

    // Check if payroll already exists
    const existingPayroll = await prisma.payroll.findFirst({
      where: {
        employeeId,
        year,
        month
      }
    });

    let payroll;

    if (existingPayroll) {
      // Update existing payroll
      payroll = await prisma.payroll.update({
        where: { id: existingPayroll.id },
        data: {
          periodStart: new Date(periodStart),
          periodEnd: new Date(periodEnd),
          grossSalary,
          netSalary,
          deductions,
          taxes,
          socialSecurity,
          overtime,
          holidays,
          sickDays,
          leaveDays,
          otherPayments,
          isProcessed: false
        }
      });
    } else {
      // Create new payroll
      payroll = await prisma.payroll.create({
        data: {
          employeeId,
          companyId: employee.companyId,
          year,
          month,
          periodStart: new Date(periodStart),
          periodEnd: new Date(periodEnd),
          grossSalary,
          netSalary,
          deductions,
          taxes,
          socialSecurity,
          overtime,
          holidays,
          sickDays,
          leaveDays,
          otherPayments
        }
      });
    }

    // Create audit log
    await prisma.auditLog.create({
      data: {
        action: existingPayroll ? 'PAYROLL_UPDATED' : 'PAYROLL_CREATED',
        entity: 'Payroll',
        entityId: payroll.id,
        userId: req.user.id,
        changes: { employeeId, year, month }
      }
    });

    res.status(existingPayroll ? 200 : 201).json({
      message: existingPayroll ? 'Busta paga aggiornata' : 'Busta paga creata',
      payroll
    });
  } catch (error) {
    console.error('Create payroll error:', error);
    res.status(500).json({ error: 'Errore durante la creazione della busta paga' });
  }
});

// Process payroll (finalize and generate PDF)
router.post('/process/:payrollId', authenticateToken, requireRole(['ADMIN', 'OPERATOR']), async (req, res) => {
  try {
    const { payrollId } = req.params;

    // Verify payroll belongs to user's tenant
    const payroll = await prisma.payroll.findFirst({
      where: {
        id: payrollId,
        company: {
          tenantId: req.user.tenantId
        }
      },
      include: {
        employee: {
          include: {
            company: true
          }
        }
      }
    });

    if (!payroll) {
      return res.status(403).json({ error: 'Busta paga non autorizzata' });
    }

    // Process payroll
    const processedPayroll = await prisma.payroll.update({
      where: { id: payrollId },
      data: {
        isProcessed: true,
        processedAt: new Date()
      }
    });

    // Generate PDF
    const pdfBuffer = await generatePayslipPDF(processedPayroll, payroll.employee);

    // Save document
    const document = await prisma.document.create({
      data: {
        name: `Busta paga ${payroll.employee.lastName} ${payroll.employee.firstName} - ${payroll.month}/${payroll.year}`,
        type: 'PAYSLIP',
        fileUrl: `payrolls/${payrollId}.pdf`,
        mimeType: 'application/pdf',
        employeeId: payroll.employeeId,
        companyId: payroll.companyId
      }
    });

    // Create audit log
    await prisma.auditLog.create({
      data: {
        action: 'PAYROLL_PROCESSED',
        entity: 'Payroll',
        entityId: payrollId,
        userId: req.user.id,
        changes: { processed: true }
      }
    });

    res.json({
      message: 'Busta paga processata con successo',
      payroll: processedPayroll,
      document
    });
  } catch (error) {
    console.error('Process payroll error:', error);
    res.status(500).json({ error: 'Errore durante l\'elaborazione della busta paga' });
  }
});

// Get payroll statistics
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const { year, month, companyId } = req.query;

    const whereClause = {
      company: {
        tenantId: req.user.tenantId
      },
      ...(year && { year: parseInt(year) }),
      ...(month && { month: parseInt(month) }),
      ...(companyId && { companyId })
    };

    const stats = await prisma.payroll.groupBy({
      by: ['companyId'],
      where: whereClause,
      _sum: {
        grossSalary: true,
        netSalary: true,
        deductions: true,
        taxes: true,
        socialSecurity: true,
        overtime: true
      },
      _count: {
        id: true
      }
    });

    const companies = await prisma.company.findMany({
      where: {
        id: { in: stats.map(s => s.companyId) }
      },
      select: { id: true, name: true }
    });

    const statsWithCompanies = stats.map(stat => ({
      ...stat,
      company: companies.find(c => c.id === stat.companyId)
    }));

    res.json(statsWithCompanies);
  } catch (error) {
    console.error('Get payroll stats error:', error);
    res.status(500).json({ error: 'Errore durante il recupero delle statistiche' });
  }
});

// Delete payroll
router.delete('/:payrollId', authenticateToken, requireRole(['ADMIN']), async (req, res) => {
  try {
    const { payrollId } = req.params;

    // Verify payroll belongs to user's tenant
    const payroll = await prisma.payroll.findFirst({
      where: {
        id: payrollId,
        company: {
          tenantId: req.user.tenantId
        }
      }
    });

    if (!payroll) {
      return res.status(403).json({ error: 'Busta paga non autorizzata' });
    }

    await prisma.payroll.delete({
      where: { id: payrollId }
    });

    // Create audit log
    await prisma.auditLog.create({
      data: {
        action: 'PAYROLL_DELETED',
        entity: 'Payroll',
        entityId: payrollId,
        userId: req.user.id
      }
    });

    res.json({ message: 'Busta paga eliminata con successo' });
  } catch (error) {
    console.error('Delete payroll error:', error);
    res.status(500).json({ error: 'Errore durante l\'eliminazione della busta paga' });
  }
});

module.exports = router;