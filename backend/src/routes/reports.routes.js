import { Router } from 'express';
import PDFDocument from 'pdfkit';
import prisma from '../../shared/lib/prisma.js';
import { authenticate } from '../../shared/middleware/auth.js';

const router = Router();

function startOfDay(d) { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
function startOfMonth(d) { return new Date(d.getFullYear(), d.getMonth(), 1); }
function startOfYear(d) { return new Date(d.getFullYear(), 0, 1); }

router.get('/dashboard', authenticate, async (_req, res) => {
  const now = new Date();
  const [totalExtinguishers, activeCount, pendingInspections, overdueInspections, expiredCount, maintenanceCount] =
    await Promise.all([
      prisma.fireExtinguisher.count(),
      prisma.fireExtinguisher.count({ where: { status: 'ACTIVE' } }),
      prisma.inspection.count({ where: { status: 'SCHEDULED' } }),
      prisma.inspection.count({ where: { status: 'OVERDUE' } }),
      prisma.fireExtinguisher.count({
        where: { OR: [{ status: 'EXPIRED' }, { expiryDate: { lt: now } }] },
      }),
      prisma.maintenanceLog.count({
        where: { maintenanceDate: { gte: startOfMonth(now) } },
      }),
    ]);

  res.json({
    success: true,
    data: {
      totalExtinguishers,
      activeCount,
      pendingInspections,
      overdueInspections,
      expiredCount,
      maintenanceThisMonth: maintenanceCount,
      generatedAt: now.toISOString(),
    },
  });
});

router.get('/inventory', authenticate, async (_req, res) => {
  const now = new Date();
  const total = await prisma.fireExtinguisher.count();
  const daily = await prisma.fireExtinguisher.count({ where: { createdAt: { gte: startOfDay(now) } } });
  const monthly = await prisma.fireExtinguisher.count({ where: { createdAt: { gte: startOfMonth(now) } } });
  const yearly = await prisma.fireExtinguisher.count({ where: { createdAt: { gte: startOfYear(now) } } });
  const byType = await prisma.fireExtinguisher.groupBy({ by: ['type'], _count: { type: true } });
  const byStatus = await prisma.fireExtinguisher.groupBy({ by: ['status'], _count: { status: true } });
  const bySize = await prisma.fireExtinguisher.groupBy({ by: ['size'], _count: { size: true } });

  res.json({
    success: true,
    data: { total, daily, monthly, yearly, byType, byStatus, bySize, generatedAt: now.toISOString() },
  });
});

router.get('/inspections', authenticate, async (_req, res) => {
  const [scheduled, completed, overdue, cancelled] = await Promise.all([
    prisma.inspection.count({ where: { status: 'SCHEDULED' } }),
    prisma.inspection.count({ where: { status: 'COMPLETED' } }),
    prisma.inspection.count({ where: { status: 'OVERDUE' } }),
    prisma.inspection.count({ where: { status: 'CANCELLED' } }),
  ]);

  const upcoming = await prisma.inspection.findMany({
    where: { status: 'SCHEDULED' },
    include: { extinguisher: true, inspector: { select: { firstName: true, lastName: true } } },
    orderBy: { inspectionDate: 'asc' },
    take: 20,
  });

  res.json({
    success: true,
    data: { scheduled, completed, overdue, cancelled, upcoming, generatedAt: new Date().toISOString() },
  });
});

router.get('/compliance', authenticate, async (_req, res) => {
  const now = new Date();
  const thirtyDays = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  const ninetyDays = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);

  const [expired, expiringSoon, upcomingInspections, active, total] = await Promise.all([
    prisma.fireExtinguisher.findMany({
      where: { OR: [{ status: 'EXPIRED' }, { expiryDate: { lt: now } }] },
      orderBy: { expiryDate: 'asc' },
    }),
    prisma.fireExtinguisher.findMany({
      where: { expiryDate: { gte: now, lte: ninetyDays }, status: 'ACTIVE' },
      orderBy: { expiryDate: 'asc' },
    }),
    prisma.inspection.findMany({
      where: { status: 'SCHEDULED', inspectionDate: { lte: thirtyDays } },
      include: { extinguisher: true },
      orderBy: { inspectionDate: 'asc' },
    }),
    prisma.fireExtinguisher.count({ where: { status: 'ACTIVE', expiryDate: { gte: now } } }),
    prisma.fireExtinguisher.count(),
  ]);

  res.json({
    success: true,
    data: {
      expired,
      expiringSoon,
      upcomingInspections,
      complianceRate: total ? Math.round((active / total) * 100) : 100,
      compliantCount: active,
      total,
      generatedAt: now.toISOString(),
    },
  });
});

router.get('/maintenance', authenticate, async (_req, res) => {
  const history = await prisma.maintenanceLog.findMany({
    include: {
      extinguisher: { select: { serialNumber: true, location: true } },
      inspector: { select: { firstName: true, lastName: true } },
    },
    orderBy: { maintenanceDate: 'desc' },
    take: 50,
  });

  const frequency = await prisma.maintenanceLog.groupBy({
    by: ['extinguisherId'],
    _count: { extinguisherId: true },
    orderBy: { _count: { extinguisherId: 'desc' } },
    take: 10,
  });

  res.json({
    success: true,
    data: { history, frequency, recent: history.slice(0, 10), generatedAt: new Date().toISOString() },
  });
});

function rowsToCsv(headers, rows) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  return [headers.join(','), ...rows.map((r) => r.map(esc).join(','))].join('\n');
}

router.get('/export/csv/:reportType', authenticate, async (req, res) => {
  const { reportType } = req.params;
  let csv = '';
  let filename = 'report.csv';

  if (reportType === 'inventory') {
    const items = await prisma.fireExtinguisher.findMany({ orderBy: { serialNumber: 'asc' } });
    csv = rowsToCsv(
      ['Serial Number', 'Location', 'Type', 'Size', 'Status', 'Installation Date', 'Expiry Date'],
      items.map((e) => [e.serialNumber, e.location, e.type, e.size, e.status, e.installationDate.toISOString().slice(0, 10), e.expiryDate.toISOString().slice(0, 10)]),
    );
    filename = 'inventory-report.csv';
  } else if (reportType === 'inspections') {
    const items = await prisma.inspection.findMany({
      include: { extinguisher: true, inspector: true },
      orderBy: { inspectionDate: 'desc' },
    });
    csv = rowsToCsv(
      ['Extinguisher Serial', 'Location', 'Inspector', 'Date', 'Time', 'Status', 'Notes'],
      items.map((i) => [
        i.extinguisher.serialNumber,
        i.extinguisher.location,
        i.inspector ? `${i.inspector.firstName} ${i.inspector.lastName}` : '',
        i.inspectionDate.toISOString().slice(0, 10),
        i.inspectionTime,
        i.status,
        i.resultNotes || '',
      ]),
    );
    filename = 'inspection-report.csv';
  } else if (reportType === 'compliance') {
    const items = await prisma.fireExtinguisher.findMany({ orderBy: { expiryDate: 'asc' } });
    csv = rowsToCsv(
      ['Serial Number', 'Location', 'Status', 'Expiry Date', 'Compliance'],
      items.map((e) => [
        e.serialNumber,
        e.location,
        e.status,
        e.expiryDate.toISOString().slice(0, 10),
        e.status === 'ACTIVE' && e.expiryDate > new Date() ? 'COMPLIANT' : 'NON-COMPLIANT',
      ]),
    );
    filename = 'compliance-report.csv';
  } else if (reportType === 'maintenance') {
    const items = await prisma.maintenanceLog.findMany({
      include: { extinguisher: true, inspector: true },
      orderBy: { maintenanceDate: 'desc' },
    });
    csv = rowsToCsv(
      ['Extinguisher Serial', 'Location', 'Inspector', 'Date', 'Action Taken', 'Issues Identified', 'Notes'],
      items.map((m) => [
        m.extinguisher.serialNumber,
        m.extinguisher.location,
        `${m.inspector.firstName} ${m.inspector.lastName}`,
        m.maintenanceDate.toISOString().slice(0, 10),
        m.actionTaken,
        m.issuesIdentified || '',
        m.notesAndRecommendations || '',
      ]),
    );
    filename = 'maintenance-report.csv';
  } else {
    return res.status(400).json({ success: false, message: 'Invalid report type. Use: inventory, inspections, compliance, maintenance' });
  }

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.send(csv);
});

router.get('/export/pdf/:reportType', authenticate, async (req, res) => {
  const { reportType } = req.params;
  const doc = new PDFDocument({ margin: 50 });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${reportType}-report.pdf"`);
  doc.pipe(res);

  doc.rect(0, 0, doc.page.width, 80).fill('#dc2626');
  doc.fillColor('#ffffff').fontSize(22).text('TZW LTD — Fire Extinguisher Management System', 50, 20, { align: 'center' });
  doc.fontSize(13).text(`${reportType.toUpperCase()} REPORT`, { align: 'center' });
  doc.moveDown(3);
  doc.fillColor('#6b7280').fontSize(10).text(`Generated: ${new Date().toLocaleString()}`, { align: 'right' });
  doc.moveDown();
  doc.moveTo(50, doc.y).lineTo(545, doc.y).strokeColor('#dc2626').lineWidth(2).stroke();
  doc.moveDown();

  if (reportType === 'inventory') {
    const items = await prisma.fireExtinguisher.findMany({ orderBy: { serialNumber: 'asc' } });
    const byStatus = items.reduce((a, e) => { a[e.status] = (a[e.status] || 0) + 1; return a; }, {});

    doc.fillColor('#111827').fontSize(14).text('Summary', { underline: true });
    doc.moveDown(0.5);
    doc.fontSize(10).fillColor('#374151').text(`Total Extinguishers: ${items.length}`);
    Object.entries(byStatus).forEach(([s, c]) => doc.text(`  ${s}: ${c}`));
    doc.moveDown();

    doc.fillColor('#111827').fontSize(14).text('Inventory List', { underline: true });
    doc.moveDown(0.5);
    items.forEach((e, i) => {
      if (doc.y > 700) doc.addPage();
      doc.fillColor('#dc2626').fontSize(11).text(`${i + 1}. ${e.serialNumber}`);
      doc.fillColor('#374151').fontSize(9).text(`   Location: ${e.location}  |  Type: ${e.type}  |  Size: ${e.size}  |  Status: ${e.status}`);
      doc.fillColor('#6b7280').fontSize(9).text(`   Installed: ${e.installationDate.toLocaleDateString()}  |  Expires: ${e.expiryDate.toLocaleDateString()}`);
      doc.moveDown(0.5);
    });
  } else if (reportType === 'inspections') {
    const items = await prisma.inspection.findMany({
      include: { extinguisher: true, inspector: true },
      orderBy: { inspectionDate: 'desc' },
    });
    doc.fillColor('#111827').fontSize(14).text('Inspection Records', { underline: true });
    doc.moveDown(0.5);
    items.forEach((i, idx) => {
      if (doc.y > 700) doc.addPage();
      doc.fillColor('#dc2626').fontSize(11).text(`${idx + 1}. ${i.extinguisher.serialNumber} — [${i.status}]`);
      doc.fillColor('#374151').fontSize(9).text(`   Location: ${i.extinguisher.location}`);
      doc.fillColor('#374151').fontSize(9).text(`   Date: ${i.inspectionDate.toLocaleDateString()} at ${i.inspectionTime}`);
      if (i.inspector) doc.fontSize(9).text(`   Inspector: ${i.inspector.firstName} ${i.inspector.lastName}`);
      if (i.resultNotes) doc.fillColor('#6b7280').fontSize(9).text(`   Notes: ${i.resultNotes}`);
      doc.moveDown(0.5);
    });
  } else if (reportType === 'compliance') {
    const now = new Date();
    const items = await prisma.fireExtinguisher.findMany({ orderBy: { expiryDate: 'asc' } });
    const expired = items.filter((e) => e.expiryDate < now);
    const compliant = items.filter((e) => e.status === 'ACTIVE' && e.expiryDate >= now);

    doc.fillColor('#111827').fontSize(14).text('Compliance Summary', { underline: true });
    doc.moveDown(0.5);
    doc.fontSize(10).fillColor('#374151').text(`Total: ${items.length}  |  Compliant: ${compliant.length}  |  Non-Compliant: ${expired.length}`);
    doc.text(`Compliance Rate: ${items.length ? Math.round((compliant.length / items.length) * 100) : 100}%`);
    doc.moveDown();

    doc.fillColor('#dc2626').fontSize(12).text('Expired Units', { underline: true });
    doc.moveDown(0.3);
    expired.forEach((e, i) => {
      if (doc.y > 700) doc.addPage();
      doc.fillColor('#374151').fontSize(9).text(`${i + 1}. ${e.serialNumber} — ${e.location} — Expired: ${e.expiryDate.toLocaleDateString()}`);
    });
    doc.moveDown();
    doc.fillColor('#374151').fontSize(12).text('All Units', { underline: true });
    doc.moveDown(0.3);
    items.forEach((e, i) => {
      if (doc.y > 700) doc.addPage();
      const compliance = e.status === 'ACTIVE' && e.expiryDate >= now ? 'COMPLIANT' : 'NON-COMPLIANT';
      doc.fontSize(9).text(`${i + 1}. ${e.serialNumber} | ${e.location} | Exp: ${e.expiryDate.toLocaleDateString()} | ${compliance}`);
    });
  } else if (reportType === 'maintenance') {
    const logs = await prisma.maintenanceLog.findMany({
      include: { extinguisher: true, inspector: true },
      orderBy: { maintenanceDate: 'desc' },
    });
    doc.fillColor('#111827').fontSize(14).text('Maintenance Records', { underline: true });
    doc.moveDown(0.5);
    logs.forEach((l, idx) => {
      if (doc.y > 700) doc.addPage();
      doc.fillColor('#dc2626').fontSize(11).text(`${idx + 1}. ${l.extinguisher.serialNumber}`);
      doc.fillColor('#374151').fontSize(9).text(`   Location: ${l.extinguisher.location}`);
      doc.fontSize(9).text(`   Date: ${l.maintenanceDate.toLocaleDateString()}`);
      doc.fontSize(9).text(`   Inspector: ${l.inspector.firstName} ${l.inspector.lastName}`);
      doc.fontSize(9).text(`   Action: ${l.actionTaken}`);
      if (l.issuesIdentified) doc.fillColor('#6b7280').fontSize(9).text(`   Issues: ${l.issuesIdentified}`);
      if (l.notesAndRecommendations) doc.fillColor('#6b7280').fontSize(9).text(`   Notes: ${l.notesAndRecommendations}`);
      doc.moveDown(0.5);
    });
  }

  doc.end();
});

export default router;
