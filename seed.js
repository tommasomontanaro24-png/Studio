const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Starting database seed...');

  // Create roles
  const adminRole = await prisma.role.upsert({
    where: { name: 'ADMIN' },
    update: {},
    create: {
      name: 'ADMIN',
      displayName: 'Amministratore Studio',
      permissions: [
        'companies:read', 'companies:create', 'companies:update', 'companies:delete',
        'employees:read', 'employees:create', 'employees:update', 'employees:delete',
        'payroll:read', 'payroll:create', 'payroll:update', 'payroll:delete',
        'attendance:read', 'attendance:create', 'attendance:update', 'attendance:delete',
        'documents:read', 'documents:create', 'documents:update', 'documents:delete',
        'users:read', 'users:create', 'users:update', 'users:delete',
        'settings:read', 'settings:update',
        'reports:read',
        'subscription:read', 'subscription:update'
      ]
    }
  });

  const operatorRole = await prisma.role.upsert({
    where: { name: 'OPERATOR' },
    update: {},
    create: {
      name: 'OPERATOR',
      displayName: 'Operatore Studio',
      permissions: [
        'companies:read', 'companies:create', 'companies:update',
        'employees:read', 'employees:create', 'employees:update',
        'payroll:read', 'payroll:create', 'payroll:update',
        'attendance:read', 'attendance:create', 'attendance:update',
        'documents:read', 'documents:create', 'documents:update',
        'reports:read'
      ]
    }
  });

  const hrRole = await prisma.role.upsert({
    where: { name: 'HR_COMPANY' },
    update: {},
    create: {
      name: 'HR_COMPANY',
      displayName: 'Referente HR Azienda',
      permissions: [
        'employees:read',
        'payroll:read',
        'attendance:read', 'attendance:create', 'attendance:update',
        'documents:read',
        'messages:read', 'messages:create'
      ]
    }
  });

  const employeeRole = await prisma.role.upsert({
    where: { name: 'EMPLOYEE' },
    update: {},
    create: {
      name: 'EMPLOYEE',
      displayName: 'Dipendente',
      permissions: [
        'payroll:read',
        'documents:read',
        'messages:read', 'messages:create'
      ]
    }
  });

  // Create tenant (studio)
  const studio = await prisma.tenant.upsert({
    where: { code: 'STUDIO_DEMO' },
    update: {},
    create: {
      name: 'Studio Consulenza del Lavoro Demo',
      code: 'STUDIO_DEMO',
      vatNumber: 'IT12345678901',
      address: 'Via Roma 123',
      city: 'Milano',
      province: 'MI',
      postalCode: '20100',
      email: 'info@studio-demo.it',
      phone: '+39 02 1234567',
      website: 'https://studio-demo.it',
      settings: {
        timezone: 'Europe/Rome',
        currency: 'EUR',
        language: 'it',
        dateFormat: 'DD/MM/YYYY',
        firstDayOfWeek: 1
      }
    }
  });

  // Create admin user
  const hashedPassword = await bcrypt.hash('admin123', 12);
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@studio-demo.it' },
    update: {},
    create: {
      email: 'admin@studio-demo.it',
      password: hashedPassword,
      firstName: 'Mario',
      lastName: 'Rossi',
      phone: '+39 02 1234567',
      roleId: adminRole.id,
      tenantId: studio.id,
      isActive: true
    }
  });

  // Create demo companies
  const company1 = await prisma.company.upsert({
    where: { vatNumber: 'IT98765432109' },
    update: {},
    create: {
      name: 'Tecnologie Avanzate SRL',
      legalName: 'Tecnologie Avanzate SRL',
      vatNumber: 'IT98765432109',
      taxCode: '98765432109',
      ccnlType: 'METALMECHANIC',
      address: 'Via delle Industrie 45',
      city: 'Milano',
      province: 'MI',
      postalCode: '20100',
      email: 'hr@tecnologie-avanzate.it',
      phone: '+39 02 9876543',
      website: 'https://tecnologie-avanzate.it',
      tenantId: studio.id,
      settings: {
        workingHours: 40,
        overtimeRate: 1.15,
        holidayPolicy: 'standard',
        payrollDay: 27
      }
    }
  });

  const company2 = await prisma.company.upsert({
    where: { vatNumber: 'IT55555555555' },
    update: {},
    create: {
      name: 'Commercio Globale SPA',
      legalName: 'Commercio Globale Società per Azioni',
      vatNumber: 'IT55555555555',
      taxCode: '55555555555',
      ccnlType: 'COMMERCE',
      address: 'Corso Vittorio Emanuele 100',
      city: 'Milano',
      province: 'MI',
      postalCode: '20121',
      email: 'hr@commercio-globale.it',
      phone: '+39 02 5555555',
      website: 'https://commercio-globale.it',
      tenantId: studio.id,
      settings: {
        workingHours: 38,
        overtimeRate: 1.10,
        holidayPolicy: 'enhanced',
        payrollDay: 25
      }
    }
  });

  const company3 = await prisma.company.upsert({
    where: { vatNumber: 'IT77777777777' },
    update: {},
    create: {
      name: 'Hotel Excellence',
      legalName: 'Hotel Excellence SRL',
      vatNumber: 'IT77777777777',
      taxCode: '77777777777',
      ccnlType: 'TOURISM',
      address: 'Via del Mare 12',
      city: 'Rimini',
      province: 'RN',
      postalCode: '47900',
      email: 'hr@hotel-excellence.it',
      phone: '+39 0541 777777',
      website: 'https://hotel-excellence.it',
      tenantId: studio.id,
      settings: {
        workingHours: 40,
        overtimeRate: 1.15,
        holidayPolicy: 'tourism',
        payrollDay: 30
      }
    }
  });

  // Create demo employees
  const employees = [
    {
      firstName: 'Giuseppe',
      lastName: 'Verdi',
      email: 'g.verdi@tecnologie-avanzate.it',
      taxCode: 'VRDGPP80A01F205X',
      hireDate: new Date('2020-01-15'),
      jobTitle: 'Senior Developer',
      level: 'IV Livello',
      classification: 'Impiegato',
      contractType: 'CDI',
      workingHours: 40,
      salary: 35000,
      companyId: company1.id
    },
    {
      firstName: 'Anna',
      lastName: 'Bianchi',
      email: 'a.bianchi@tecnologie-avanzate.it',
      taxCode: 'BNCNNA85B42F205Y',
      hireDate: new Date('2021-03-10'),
      jobTitle: 'Project Manager',
      level: 'V Livello',
      classification: 'Impiegato',
      contractType: 'CDI',
      workingHours: 40,
      salary: 42000,
      companyId: company1.id
    },
    {
      firstName: 'Marco',
      lastName: 'Neri',
      email: 'm.neri@commercio-globale.it',
      taxCode: 'NRIMRC90C12F205Z',
      hireDate: new Date('2019-05-20'),
      jobTitle: 'Sales Manager',
      level: 'III Livello',
      classification: 'Impiegato',
      contractType: 'CDI',
      workingHours: 38,
      salary: 38000,
      companyId: company2.id
    },
    {
      firstName: 'Laura',
      lastName: 'Rossi',
      email: 'l.rossi@commercio-globale.it',
      taxCode: 'RSSLRA88D14F205A',
      hireDate: new Date('2022-02-01'),
      jobTitle: 'Marketing Specialist',
      level: 'II Livello',
      classification: 'Impiegato',
      contractType: 'CDI',
      workingHours: 38,
      salary: 28000,
      companyId: company2.id
    },
    {
      firstName: 'Paolo',
      lastName: 'Ferrari',
      email: 'p.ferrari@hotel-excellence.it',
      taxCode: 'FRRPLU87E15F205B',
      hireDate: new Date('2018-06-01'),
      jobTitle: 'Reception Manager',
      level: 'IV Livello',
      classification: 'Impiegato',
      contractType: 'CDI',
      workingHours: 40,
      salary: 32000,
      companyId: company3.id
    },
    {
      firstName: 'Sara',
      lastName: 'Galli',
      email: 's.galli@hotel-excellence.it',
      taxCode: 'GLLSRA92F16F205C',
      hireDate: new Date('2023-01-10'),
      jobTitle: 'Housekeeping Supervisor',
      level: 'III Livello',
      classification: 'Operaio',
      contractType: 'CDI',
      workingHours: 40,
      salary: 26000,
      companyId: company3.id
    }
  ];

  for (const employeeData of employees) {
    await prisma.employee.upsert({
      where: { taxCode: employeeData.taxCode },
      update: {},
      create: employeeData
    });
  }

  // Create demo attendance records for current month
  const currentDate = new Date();
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const allEmployees = await prisma.employee.findMany();

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    const dayOfWeek = date.getDay();
    
    // Skip weekends for this demo
    if (dayOfWeek === 0 || dayOfWeek === 6) continue;

    for (const employee of allEmployees) {
      // Random attendance status (80% present, 10% holiday, 5% sick, 5% other)
      const random = Math.random();
      let status = 'PRESENT';
      let hoursWorked = employee.workingHours / 5; // Daily hours
      let overtime = 0;

      if (random > 0.8 && random <= 0.9) {
        status = 'HOLIDAY';
        hoursWorked = 0;
      } else if (random > 0.9 && random <= 0.95) {
        status = 'SICK';
        hoursWorked = 0;
      } else if (random > 0.95) {
        status = 'ABSENT';
        hoursWorked = 0;
      }

      // Add some overtime randomly (10% chance)
      if (Math.random() > 0.9) {
        overtime = Math.floor(Math.random() * 3) + 1; // 1-3 hours
      }

      await prisma.attendance.upsert({
        where: {
          employeeId_date: {
            employeeId: employee.id,
            date: date
          }
        },
        update: {},
        create: {
          employeeId: employee.id,
          companyId: employee.companyId,
          date: date,
          checkIn: status === 'PRESENT' ? new Date(year, month, day, 9, 0, 0) : null,
          checkOut: status === 'PRESENT' ? new Date(year, month, day, 17, 30, 0) : null,
          hoursWorked: status === 'PRESENT' ? hoursWorked : 0,
          overtime: overtime,
          status: status,
          notes: status === 'SICK' ? 'Malattia' : status === 'HOLIDAY' ? 'Ferie' : null
        }
      });
    }
  }

  // Create demo payrolls for last 3 months
  for (let i = 0; i < 3; i++) {
    const payrollMonth = month - i;
    const payrollYear = payrollMonth < 0 ? year - 1 : year;
    const adjustedMonth = payrollMonth < 0 ? payrollMonth + 12 : payrollMonth;

    for (const employee of allEmployees) {
      // Calculate basic salary
      const monthlySalary = employee.salary / 12;
      
      // Get attendance for this month
      const monthAttendance = await prisma.attendance.findMany({
        where: {
          employeeId: employee.id,
          date: {
            gte: new Date(payrollYear, adjustedMonth, 1),
            lt: new Date(payrollYear, adjustedMonth + 1, 1)
          }
        }
      });

      const workingDays = monthAttendance.filter(a => a.status === 'PRESENT').length;
      const holidays = monthAttendance.filter(a => a.status === 'HOLIDAY').length;
      const sickDays = monthAttendance.filter(a => a.status === 'SICK').length;
      const totalOvertime = monthAttendance.reduce((sum, a) => sum + (a.overtime || 0), 0);

      // Calculate gross salary
      const dailyRate = monthlySalary / 22; // Assuming 22 working days
      const baseSalary = dailyRate * workingDays;
      const holidayPay = dailyRate * holidays;
      const sickPay = sickDays > 2 ? dailyRate * 0.5 * Math.max(0, sickDays - 2) : 0; // Reduced pay after 2 days
      const overtimePay = totalOvertime * dailyRate / 8 * 1.15; // 15% extra for overtime
      
      const grossSalary = baseSalary + holidayPay + sickPay + overtimePay;
      
      // Calculate deductions (simplified)
      const taxRate = 0.23; // IRPEF base rate
      const socialSecurityRate = 0.0919; // INPS rate
      
      const taxes = grossSalary * taxRate;
      const socialSecurity = grossSalary * socialSecurityRate;
      const totalDeductions = taxes + socialSecurity;
      
      const netSalary = grossSalary - totalDeductions;

      await prisma.payroll.upsert({
        where: {
          employeeId_year_month: {
            employeeId: employee.id,
            year: payrollYear,
            month: adjustedMonth + 1
          }
        },
        update: {},
        create: {
          employeeId: employee.id,
          companyId: employee.companyId,
          year: payrollYear,
          month: adjustedMonth + 1,
          periodStart: new Date(payrollYear, adjustedMonth, 1),
          periodEnd: new Date(payrollYear, adjustedMonth + 1, 0),
          grossSalary: Math.round(grossSalary),
          netSalary: Math.round(netSalary),
          deductions: Math.round(totalDeductions),
          taxes: Math.round(taxes),
          socialSecurity: Math.round(socialSecurity),
          overtime: Math.round(overtimePay),
          holidays: holidays,
          sickDays: sickDays,
          leaveDays: 0,
          isProcessed: true,
          processedAt: new Date()
        }
      });
    }
  }

  // Create demo documents
  const documents = [
    {
      name: 'Contratto Collettivo Commercio 2023-2025',
      type: 'CONTRACT',
      fileUrl: 'contracts/ccnl-commercio-2023-2025.pdf',
      mimeType: 'application/pdf',
      companyId: company2.id
    },
    {
      name: 'Regolamento Aziendale Tecnologie Avanzate',
      type: 'OTHER',
      fileUrl: 'policies/regolamento-tecnologie-avanzate.pdf',
      mimeType: 'application/pdf',
      companyId: company1.id
    },
    {
      name: 'Procedure Sicurezza Hotel Excellence',
      type: 'OTHER',
      fileUrl: 'safety/procedure-sicurezza-hotel.pdf',
      mimeType: 'application/pdf',
      companyId: company3.id
    }
  ];

  for (const doc of documents) {
    await prisma.document.upsert({
      where: { name: doc.name },
      update: {},
      create: doc
    });
  }

  // Create demo notifications
  const notifications = [
    {
      title: 'Scadenza UNIEMENS - Mese Corrente',
      content: 'Ricordarsi di inviare il file UNIEMENS per il mese corrente entro il 16 del mese',
      type: 'DEADLINE',
      severity: 'HIGH',
      userId: adminUser.id,
      actionUrl: '/payroll/export'
    },
    {
      title: 'Nuovo Dipendente Aggiunto',
      content: 'Sara Galli è stata aggiunta al sistema e necessita configurazione iniziale',
      type: 'GENERAL',
      severity: 'INFO',
      userId: adminUser.id,
      actionUrl: '/employees'
    },
    {
      title: 'Anomalia Rilevata - Ore Straordinarie',
      content: 'Giuseppe Verdi ha accumulato 45 ore straordinarie questo mese',
      type: 'ANOMALY',
      severity: 'WARNING',
      userId: adminUser.id,
      actionUrl: '/employees/giuseppe-verdi'
    }
  ];

  for (const notification of notifications) {
    await prisma.notification.create({
      data: notification
    });
  }

  console.log('Database seed completed successfully!');
  console.log('Demo credentials:');
  console.log('Email: admin@studio-demo.it');
  console.log('Password: admin123');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });