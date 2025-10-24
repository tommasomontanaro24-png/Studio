const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  log: [
    { emit: 'event', level: 'query' },
    { emit: 'stdout', level: 'error' },
    { emit: 'stdout', level: 'info' },
    { emit: 'stdout', level: 'warn' }
  ]
});

// Multi-tenant middleware
prisma.$use(async (params, next) => {
  const tenantId = params.args?.data?.tenantId || params.args?.where?.tenantId;
  
  if (tenantId && params.action === 'create') {
    params.args.data.tenantId = tenantId;
  }
  
  return next(params);
});

module.exports = prisma;