import os
import uuid
from sqlalchemy.orm import Session
from datetime import datetime
from fastapi import HTTPException, status

from app.models.scan_history import ScanHistory
from app.models.evidence import EvidenceVault
from app.models.audit_log import AuditLog
from app.core.config import settings
from app.core.logging_config import logger

# Import ReportLab elements
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors

class ReportGenerator:
    @staticmethod
    def generate_complaint_text(scan: ScanHistory, evidence: EvidenceVault) -> str:
        res = scan.results_json
        face_match = res.get("face_match", {})
        detectors = res.get("detectors_breakdown", {})
        
        text = f"""
FORMAL CYBERCRIME COMPLAINT
Date: {datetime.utcnow().strftime('%Y-%m-%d')}
To: Cyber Crime Investigation Division / Law Enforcement Agency

SUBJECT: Report of Unauthorized Facial Identity Theft and AI Deepfake Manipulation

1. COMPLAINANT / VICTIM INFORMATION
- Platform Registered ID: {scan.user_id}
- Verification Status: Face Registered and Verified Twin

2. INCIDENT OVERVIEW
On {scan.created_at.strftime('%Y-%m-%d %H:%M:%S UTC')}, the AI Digital Twin Guardian detection system identified a severe security violation involving the complainant's face.
- Target Media Name: {scan.media_name}
- Target Media Type: {scan.media_type}
- Threat Classification: {scan.threat_category}
- Unified Risk Score: {scan.risk_score * 100:.1f}% (Level: {scan.threat_level})

3. FORENSIC EVIDENCE AND CRYPTOGRAPHIC PROOF
- Digital Evidence ID: {evidence.id}
- File Content Hash (SHA-256): {evidence.sha256_hash}
- Timestamp of Sealing: {evidence.timestamp.strftime('%Y-%m-%d %H:%M:%S UTC')}
- Deepfake Voting consensus:
  * Face Match with Twin: {face_match.get('match_percentage', 0):.1f}%
  * Deepfake Probability: {detectors.get('deepfake', 0):.1f}%
  * Face Swap Probability: {detectors.get('face_swap', 0):.1f}%
  * Image Morph Probability: {detectors.get('morph', 0):.1f}%
  * Metadata/Source Integrity: {res.get('metadata_integrity', 100):.1f}%

4. DESCRIPTION OF MANIPULATION / EXPLAINABLE AI FINDINGS
The analysis engine identified the following structural and visual anomalies:
{', '.join(res.get('explainable_ai', {}).get('anomalies', []))}

5. PRAYER / DEMAND FOR INVESTIGATION
The complainant requests immediate action to locate the unauthorized source of this media, trace its metadata origins, and initiate civil or criminal proceedings under applicable digital identity and cybersecurity statutes.

Signed electronically under seal by AI Digital Twin Guardian Vault.
"""
        return text.strip()

    @staticmethod
    def generate_takedown_text(scan: ScanHistory, evidence: EvidenceVault) -> str:
        text = f"""
DMCA / DIGITAL RIGHTS COUNTER-MISUSE TAKEDOWN NOTICE
Date: {datetime.utcnow().strftime('%Y-%m-%d')}
To: Copyright / Safety / Abuse Department (Social Media Platform / Host)

SUBJECT: Urgent Takedown Demand: Unauthorized Use of Facial Biometrics & NCII Deepfake

Dear Sir/Madam,

I am writing on behalf of the registered face owner (ID: {scan.user_id}) protected by the AI Digital Twin Guardian Platform. We demand the immediate removal of unauthorized media displaying my facial likeness.

The details of the unauthorized media are as follows:
- File Name / Context: {scan.media_name}
- Platform ID / Incident Hash: {evidence.sha256_hash}
- Scan Reference Timestamp: {scan.created_at.strftime('%Y-%m-%d %H:%M:%S UTC')}
- Detection Confidence: {scan.risk_score * 100:.1f}% Match and Deepfake Probability

AI Explainability Verdict:
Our digital identity engine detected unauthorized Face-Swap/Deepfake manipulation ({scan.threat_category}) matching the registered biometric twin. Under the Digital Millennium Copyright Act (DMCA), Right of Publicity laws, and policies regarding Non-Consensual Intimate Images (NCII), any platform distribution of this face swap without explicit consent is illegal.

I declare under penalty of perjury that the information in this notification is accurate, and that I am the authorized digital twin guardian representing the biometric identity holder.

Kindly remove this media immediately and suspend the offending account to prevent further harm.

Sincerely,
AI Digital Twin Guardian Security Team
Vault Seal ID: {evidence.id}
"""
        return text.strip()

    @staticmethod
    def compile_pdf_report(db: Session, scan_id: uuid.UUID) -> str:
        """Compile a formal ReportLab PDF and save it. Returns file path."""
        scan = db.query(ScanHistory).filter(ScanHistory.id == scan_id).first()
        if not scan:
            raise HTTPException(status_code=404, detail="Scan record not found")
            
        evidence = db.query(EvidenceVault).filter(EvidenceVault.scan_id == scan_id).first()
        if not evidence:
            raise HTTPException(status_code=404, detail="Evidence seal not found")

        pdf_filename = f"Guardian_Report_{scan.id}.pdf"
        pdf_path = os.path.join(settings.SECURE_STORAGE_PATH, pdf_filename)

        try:
            # Setup document
            doc = SimpleDocTemplate(
                pdf_path,
                pagesize=letter,
                rightMargin=40, leftMargin=40, topMargin=40, bottomMargin=40
            )
            
            styles = getSampleStyleSheet()
            
            # Custom styles
            title_style = ParagraphStyle(
                'ReportTitle',
                parent=styles['Heading1'],
                fontSize=20,
                textColor=colors.HexColor('#0F172A'), # Navy/Slate
                spaceAfter=15
            )
            
            section_heading = ParagraphStyle(
                'SectionHeading',
                parent=styles['Heading2'],
                fontSize=14,
                textColor=colors.HexColor('#1E293B'),
                spaceBefore=10,
                spaceAfter=6
            )
            
            body_style = ParagraphStyle(
                'ReportBody',
                parent=styles['Normal'],
                fontSize=10,
                textColor=colors.HexColor('#334155'),
                leading=14,
                spaceAfter=8
            )

            code_style = ParagraphStyle(
                'ReportCode',
                parent=styles['Normal'],
                fontName='Courier',
                fontSize=8.5,
                textColor=colors.HexColor('#0F172A'),
                leading=11,
                spaceAfter=5
            )

            story = []

            # Title
            story.append(Paragraph("<b>AI DIGITAL TWIN GUARDIAN</b>", title_style))
            story.append(Paragraph("<b>OFFICIAL FORENSIC INCIDENT REPORT</b>", ParagraphStyle('Sub', parent=title_style, fontSize=12, textColor=colors.HexColor('#64748B'))))
            story.append(Spacer(1, 10))

            # Header Metadata Table
            data = [
                ["Incident ID:", str(scan.id), "Evidence Sealed ID:", str(evidence.id)],
                ["Threat Category:", scan.threat_category, "Threat Level:", f"<b>{scan.threat_level}</b>"],
                ["Generated On:", datetime.utcnow().strftime('%Y-%m-%d %H:%M:%S UTC'), "SHA-256 Hash:", evidence.sha256_hash[:16] + "..."]
            ]
            t = Table(data, colWidths=[100, 160, 110, 160])
            t.setStyle(TableStyle([
                ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#F8FAFC')),
                ('TEXTCOLOR', (0,0), (-1,-1), colors.HexColor('#334155')),
                ('ALIGN', (0,0), (-1,-1), 'LEFT'),
                ('FONTNAME', (0,0), (-1,-1), 'Helvetica'),
                ('FONTSIZE', (0,0), (-1,-1), 9),
                ('BOTTOMPADDING', (0,0), (-1,-1), 4),
                ('TOPPADDING', (0,0), (-1,-1), 4),
                ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#E2E8F0')),
            ]))
            story.append(t)
            story.append(Spacer(1, 15))

            # Section 1: AI Scoring & Diagnostics
            story.append(Paragraph("1. MULTI-MODEL VOTING CONSENSUS & TRUST SCORES", section_heading))
            scores = scan.results_json.get("detectors_breakdown", {})
            face_match = scan.results_json.get("face_match", {})
            
            score_data = [
                ["Model Engine", "Model Target Description", "Score Probability"],
                ["Face Twin Similarity", "Comparison against registered biometrics", f"{face_match.get('match_percentage', 0):.2f}%"],
                ["Deepfake Detector", "GAN Face generation verification", f"{scores.get('deepfake', 0):.2f}%"],
                ["Face Swap Detector", "Resolution and boundary discontinuity", f"{scores.get('face_swap', 0):.2f}%"],
                ["Morphing Detector", "Double edge morph alignment verification", f"{scores.get('morph', 0):.2f}%"],
                ["NSFW / NCII Detector", "Explicit content and exposure check", f"{scores.get('nsfw_explicit', 0):.2f}%"]
            ]
            st = Table(score_data, colWidths=[130, 260, 140])
            st.setStyle(TableStyle([
                ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#1E293B')),
                ('TEXTCOLOR', (0,0), (-1,0), colors.whitesmoke),
                ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#E2E8F0')),
                ('FONTSIZE', (0,0), (-1,-1), 9),
                ('ALIGN', (0,0), (-1,-1), 'LEFT'),
                ('ALIGN', (2,0), (2,-1), 'RIGHT'),
                ('TOPPADDING', (0,0), (-1,-1), 5),
                ('BOTTOMPADDING', (0,0), (-1,-1), 5),
            ]))
            story.append(st)
            story.append(Spacer(1, 15))

            # Section 2: AI Explainability Verdict
            story.append(Paragraph("2. EXPLAINABLE AI DIAGNOSTICS & ANOMALIES", section_heading))
            explain_text = f"<b>Risk Explanation:</b> {scan.explanation}<br/><br/>"
            explain_text += "<b>Visual Anomalies Flagged:</b><br/>"
            for anomaly in scan.results_json.get("explainable_ai", {}).get("anomalies", []):
                explain_text += f"- {anomaly}<br/>"
            
            story.append(Paragraph(explain_text, body_style))
            story.append(Spacer(1, 15))

            # Section 3: Cybercrime Report Draft
            story.append(Paragraph("3. LAW ENFORCEMENT COMPLAINT DRAFT", section_heading))
            complaint_text = ReportGenerator.generate_complaint_text(scan, evidence)
            # Format text replacing newlines with HTML breaks
            complaint_html = complaint_text.replace("\n", "<br/>")
            story.append(Paragraph(f"<font color='#0F172A'>{complaint_html}</font>", code_style))
            story.append(Spacer(1, 15))

            # Section 4: Platform Takedown
            story.append(Paragraph("4. PLATFORM DMCA TAKEDOWN NOTICE DRAFT", section_heading))
            takedown_text = ReportGenerator.generate_takedown_text(scan, evidence)
            takedown_html = takedown_text.replace("\n", "<br/>")
            story.append(Paragraph(f"<font color='#0F172A'>{takedown_html}</font>", code_style))
            story.append(Spacer(1, 15))

            # Section 5: Cryptographic Chain-of-Custody Log
            story.append(Paragraph("5. CRYPTOGRAPHIC CHAIN-OF-CUSTODY & AUDIT TRAIL", section_heading))
            audit_text = ""
            for audit in evidence.audit_trail:
                audit_text += f"[{audit.get('timestamp')}] {audit.get('event')} - {audit.get('details')}<br/>"
            story.append(Paragraph(audit_text, code_style))

            # Build Document
            doc.build(story)
            logger.info(f"Compiled PDF report for scan {scan_id} at {pdf_path}")
            
            # Log action
            audit_log = AuditLog(
                user_id=scan.user_id,
                action="PDF_REPORT_GENERATED",
                details=f"Generated PDF incident report for scan ID: {scan_id}. File name: {pdf_filename}"
            )
            db.add(audit_log)
            db.commit()

            return pdf_path
        except Exception as e:
            logger.error(f"Failed to generate PDF Report: {e}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Failed to compile PDF Report: {e}"
            )
