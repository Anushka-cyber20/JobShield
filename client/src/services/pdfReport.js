import { jsPDF } from 'jspdf';

export function downloadAnalysisPdf(record) {
  if (!record || !record.analysis) return;

  const { analysis, meta = {} } = record;
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 44;
  const maxWidth = pageWidth - margin * 2;
  let y = 50;

  const ensureSpace = (needed = 24) => {
    if (y + needed > pageHeight - 48) {
      doc.addPage();
      y = 50;
    }
  };

  // Header bar
  doc.setFillColor(11, 14, 17);
  doc.rect(0, 0, pageWidth, 88, 'F');
  doc.setTextColor(210, 255, 40);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('JobShield', margin, 38);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(203, 213, 225);
  doc.text('Recruitment Fraud Detection Platform — Risk Assessment Report', margin, 56);
  doc.text(
    `Generated: ${new Date(meta.analyzedAt || Date.now()).toLocaleString()}`,
    margin,
    72
  );

  y = 114;

  // Classification Summary Box
  const colorMap = {
    Genuine: [16, 185, 129],
    Fake: [239, 68, 68],
    Suspicious: [245, 158, 11],
    Uncertain: [100, 116, 139],
  };
  const accent = colorMap[analysis.classification] || [100, 116, 139];

  doc.setDrawColor(accent[0], accent[1], accent[2]);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(margin, y, maxWidth, 84, 6, 6, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(accent[0], accent[1], accent[2]);
  doc.text(`Classification: ${analysis.classification.toUpperCase()}`, margin + 16, y + 24);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(30, 41, 59);
  doc.text(
    `AI Confidence: ${analysis.confidence}%   |   Risk Level: ${analysis.riskLevel}`,
    margin + 16,
    y + 44
  );

  const metaLine = [
    meta.companyName ? `Company: ${meta.companyName}` : null,
    meta.fileName ? `File: ${meta.fileName}` : 'Source: Pasted Text',
  ]
    .filter(Boolean)
    .join('   |   ');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text(metaLine, margin + 16, y + 61);

  if (meta.jobPortalUrl) {
    doc.text(`Job Portal URL: ${meta.jobPortalUrl.slice(0, 82)}`, margin + 16, y + 75);
  }

  y += 104;

  // Disclaimer
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  const disclaimerLines = doc.splitTextToSize(
    'Note: AI Confidence reflects language-model risk assessment based on textual indicators, not externally verified corporate authenticity or calibrated statistical probability.',
    maxWidth
  );
  doc.text(disclaimerLines, margin, y);
  y += disclaimerLines.length * 12 + 12;

  const addSection = (title, content, isList = false) => {
    ensureSpace(40);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);
    doc.text(title, margin, y);
    y += 16;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(51, 65, 85);

    if (!isList) {
      const lines = doc.splitTextToSize(content || 'None', maxWidth);
      for (const line of lines) {
        ensureSpace(16);
        doc.text(line, margin, y);
        y += 14;
      }
      y += 10;
      return;
    }

    if (!content || content.length === 0) {
      ensureSpace(16);
      doc.text('None identified.', margin + 8, y);
      y += 22;
      return;
    }

    for (const item of content) {
      const lines = doc.splitTextToSize(`• ${item}`, maxWidth - 10);
      for (const line of lines) {
        ensureSpace(15);
        doc.text(line, margin + 8, y);
        y += 14;
      }
      y += 3;
    }
    y += 10;
  };

  addSection('AI Analysis Summary', analysis.summary, false);
  addSection('Red Flags Detected', analysis.redFlags, true);
  addSection('Positive Signals', analysis.positiveSignals, true);
  addSection('Recommendations', analysis.recommendations, true);
  addSection(
    'Detected Suspicious Keywords',
    analysis.suspiciousKeywords?.length ? analysis.suspiciousKeywords.join(', ') : 'None detected.',
    false
  );

  const safeCompany = (meta.companyName || 'offer-letter')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  doc.save(`jobshield-report-${safeCompany || 'analysis'}.pdf`);
}
