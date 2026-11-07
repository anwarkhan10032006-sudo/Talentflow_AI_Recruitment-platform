import os
import matplotlib.pyplot as plt
from matplotlib.backends.backend_pdf import PdfPages

output_dir = os.path.join(os.path.dirname(__file__), 'test_documents')
os.makedirs(output_dir, exist_ok=True)

def generate_auditor_pdf():
    path = os.path.join(output_dir, 'test_senior_auditor_resume.pdf')
    with PdfPages(path) as pdf:
        fig, ax = plt.subplots(figsize=(8.5, 11))
        ax.axis('off')
        
        content = """David Keller, CPA, CIA
Chicago, IL | +1 (312) 555-0193 | david.keller.audit@example.com
LinkedIn: https://linkedin.com/in/david-keller-audit | Portfolio: https://davidkeller.cpa

PROFESSIONAL SUMMARY
Senior Internal Auditor and Risk Specialist with over 6 years of experience leading Sarbanes-Oxley (SOX)
compliance audits, financial statement evaluations, enterprise risk assessments, and forensic investigations.
Proven track record of designing data-driven audit testing procedures and presenting audit findings to Executive Committees.

CERTIFICATIONS & EDUCATION
• Certified Public Accountant (CPA)
• State Board of Accountancy | Active License
• Certified Internal Auditor (CIA)
• Institute of Internal Auditors (IIA)
• Bachelor of Science in Accounting & Finance
• University of Illinois | Graduated May 2021
• Honors: Magna Cum Laude | GPA: 3.85/4.0

PROFESSIONAL EXPERIENCE
Senior Internal Auditor — Grant Thornton LLP (2021 - Present)
• Directed financial and operational audits across 12 mid-cap client organizations, testing over 250 internal control matrices.
• Conducted fraud risk assessments and operational audits covering revenue recognition, treasury, and inventory management.
• Automated audit testing scripts using Python and SQL, reducing sample testing cycle time by 35%.

Internal Audit Associate — Baker Tilly US (2019 - 2021)
• Evaluated SOX 404 compliance controls for publicly traded manufacturing and technology entities.
• Documented business process narratives, flowcharts, and risk control matrices (RCMs).

CORE SKILLS & COMPETENCIES
• Audit & Compliance: Internal Audit, SOX Compliance, GAAP, US GAAS, Risk Assessment, COSO Framework
• Financial Analysis: Financial Reporting, Variance Analysis, Forensic Accounting, Internal Controls
• Technical & Data Tools: Python, SQL, Advanced Excel (VBA), Power BI, Alteryx

ACHIEVEMENTS
• Grant Thornton Audit Innovation Award 2023 for Python-based automated sampling model.
• Keynote Speaker at IIA Chicago Chapter Conference on Continuous Auditing 2024.

ADDITIONAL INFORMATION
• Availability: 30 days notice | Work Preference: Hybrid (Chicago) | Languages: English
"""
        ax.text(0.05, 0.95, content, fontsize=9.5, family='sans-serif', verticalalignment='top', linespacing=1.3)
        pdf.savefig(fig, bbox_inches='tight')
        plt.close()
    print("[OK] Generated Senior Internal Auditor PDF:", path)

if __name__ == '__main__':
    generate_auditor_pdf()
