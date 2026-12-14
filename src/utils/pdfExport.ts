import { jsPDF } from 'jspdf';
import type { RoadmapData } from '../types';

export function exportRoadmapToPdf(roadmap: RoadmapData, studentName: string) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 48;

  doc.setFillColor(14, 42, 30);
  doc.rect(0, 0, pageWidth, 84, 'F');

  doc.setTextColor(198, 242, 78);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('SkillSetu — Personalized Placement Roadmap', 40, 38);

  doc.setTextColor(255, 249, 240);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Prepared for ${studentName} · Target: ${roadmap.target_role} · Duration: ${roadmap.duration_weeks} Weeks`, 40, 60);

  y = 112;
  doc.setTextColor(26, 26, 26);

  roadmap.tasks.forEach((task) => {
    if (y > 750) {
      doc.addPage();
      y = 48;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    const status = task.completed ? '[DONE]' : '[ ]';
    doc.text(`${status} Week ${task.week} · Day ${task.day}: ${task.topic}`, 40, y);
    y += 15;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(90, 90, 90);
    const theoryLines = doc.splitTextToSize(`15-min Theory: ${task.theory_15m}`, pageWidth - 80);
    doc.text(theoryLines, 48, y);
    y += theoryLines.length * 12;

    const taskLines = doc.splitTextToSize(`Practice: ${task.practice_task}`, pageWidth - 80);
    doc.text(taskLines, 48, y);
    y += taskLines.length * 12;

    doc.text(`Video: ${task.video_url} | Docs: ${task.docs_url}`, 48, y);
    y += 18;
    doc.setTextColor(26, 26, 26);
  });

  doc.save(`SkillSetu_${roadmap.target_role.replace(/\s+/g, '_')}_Roadmap.pdf`);
}

export function exportAssessmentCertificatePdf(params: {
  studentName: string;
  college: string;
  mode: string;
  companyPattern: string;
  scorePercent: number;
  certificateId: string;
  rank: number;
}) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  const w = doc.internal.pageSize.getWidth();
  const h = doc.internal.pageSize.getHeight();

  doc.setFillColor(255, 249, 240);
  doc.rect(0, 0, w, h, 'F');

  doc.setDrawColor(14, 42, 30);
  doc.setLineWidth(6);
  doc.rect(28, 28, w - 56, h - 56);

  doc.setDrawColor(198, 242, 78);
  doc.setLineWidth(2);
  doc.rect(38, 38, w - 76, h - 76);

  doc.setFillColor(14, 42, 30);
  doc.rect(38, 38, w - 76, 84, 'F');

  doc.setTextColor(198, 242, 78);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('SKILLSETU', 64, 82);

  doc.setTextColor(255, 249, 240);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.text('VERIFIED PLACEMENT ASSESSMENT CERTIFICATE', w - 64, 82, { align: 'right' });

  doc.setTextColor(26, 26, 26);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(14);
  doc.text('This certifies that', w / 2, 175, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(34);
  doc.setTextColor(14, 42, 30);
  doc.text(params.studentName, w / 2, 224, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(14);
  doc.setTextColor(80, 80, 80);
  doc.text(params.college || 'Engineering Batch 2026', w / 2, 252, { align: 'center' });

  doc.setTextColor(26, 26, 26);
  doc.setFontSize(15);
  doc.text(
    `successfully completed the ${params.companyPattern} (${params.mode}) Assessment`,
    w / 2,
    302,
    { align: 'center' }
  );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(26);
  doc.setTextColor(255, 138, 92);
  doc.text(`Score: ${params.scorePercent}% · Batch Rank #${params.rank}`, w / 2, 355, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(107, 107, 107);
  doc.text(`Certificate ID: ${params.certificateId}`, 68, h - 72);
  doc.text(`Issued on ${new Date().toLocaleDateString('en-IN', { dateStyle: 'long' })}`, w - 68, h - 72, {
    align: 'right',
  });

  doc.save(`SkillSetu_Certificate_${params.certificateId}.pdf`);
}
