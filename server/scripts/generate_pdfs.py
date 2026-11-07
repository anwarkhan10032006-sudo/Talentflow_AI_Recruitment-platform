import os
import matplotlib.pyplot as plt
from matplotlib.backends.backend_pdf import PdfPages

output_dir = os.path.join(os.path.dirname(__file__), 'test_documents')
os.makedirs(output_dir, exist_ok=True)

# 1. TEST B: Maya Patel - DevOps Resume (PDF)
def generate_test_b():
    path = os.path.join(output_dir, 'test_b_devops_resume.pdf')
    with PdfPages(path) as pdf:
        fig, ax = plt.subplots(figsize=(8.5, 11))
        ax.axis('off')
        
        content = """Maya Patel
Seattle, WA | +1 (555) 019-2834 | maya.patel.cloud@example.com
LinkedIn: https://linkedin.com/in/mayapatel-cloud | GitHub: https://github.com/mayapatel-devops

PROFESSIONAL SUMMARY
Senior DevOps and Cloud Infrastructure Engineer with 4+ years experience automating distributed
systems, deploying Kubernetes at scale, and architecting resilient AWS multi-region infrastructure
using Terraform and GitOps practices.

TECHNICAL SKILLS
• Cloud Platforms: Amazon Web Services (EKS, S3, IAM, CloudWatch, Route 53), Google Cloud Platform
• Infrastructure as Code: Terraform, Terragrunt, Ansible, CloudFormation
• Containers & Orchestration: Docker, Kubernetes, Helm, ArgoCD, Istio
• CI/CD & Observability: GitHub Actions, Prometheus, Grafana, Datadog
• Programming: Python, Go, Bash, YAML

WORK EXPERIENCE
Senior DevOps Engineer — CloudScale Systems (2022 - Present)
• Spearheaded migration from legacy EC2 instances to AWS EKS, reducing infrastructure costs by 32%.
• Implemented GitOps continuous delivery using ArgoCD for 40+ microservices, cutting deployment failures to <0.1%.
• Built automated Terraform modules for SOC2-compliant VPC, IAM, and KMS architectures.

DevOps / Systems Engineer — Apex Infrastructure Solutions (2020 - 2022)
• Configured Prometheus alerting and Grafana dashboards for 99.99% system availability monitoring.
• Maintained Jenkins and GitHub Actions pipelines for automated unit testing and container builds.

CERTIFICATIONS
• AWS Certified Solutions Architect - Professional (Amazon Web Services, 2023)
• Certified Kubernetes Administrator (CKA) (Cloud Native Computing Foundation, 2024)
• HashiCorp Certified: Terraform Associate (HashiCorp, 2023)

EDUCATION
Bachelor of Science in Computer Engineering — University of Washington (2016 - 2020) | GPA: 3.85/4.0

PROJECTS & ACHIEVEMENTS
• KubeAutoScaler: Open-source Kubernetes controller using custom metrics for predictive pod autoscaling.
• Speaker at KubeCon NA 2023 Community Track on GitOps Best Practices.

ADDITIONAL INFORMATION
• Availability: 2 weeks notice | Work Preference: Remote or Hybrid | Languages: English, Hindi
"""
        ax.text(0.05, 0.95, content, fontsize=9.5, family='sans-serif', verticalalignment='top', linespacing=1.3)
        pdf.savefig(fig, bbox_inches='tight')
        plt.close()
    print("[OK] Generated Test B PDF:", path)

# 2. TEST D: Marcus Vance - Multi-Page Resume (2 Pages PDF)
def generate_test_d():
    path = os.path.join(output_dir, 'test_d_multipage_resume.pdf')
    with PdfPages(path) as pdf:
        # Page 1
        fig, ax = plt.subplots(figsize=(8.5, 11))
        ax.axis('off')
        page1_content = """Marcus Vance
San Francisco, CA | marcus.vance@example.com | +1 (415) 555-0182
Portfolio: https://marcusvance.dev | LinkedIn: linkedin.com/in/marcusvance-arch

EXECUTIVE SUMMARY
Principal Software Architect with over 10 years of experience designing mission-critical enterprise systems,
microservices architectures, and event-driven distributed data pipelines. Proven leader of cross-functional
engineering teams delivering tier-1 fintech and cloud-native solutions.

CORE ARCHITECTURAL SKILLS
• Architecture Styles: Event-Driven Microservices, Domain-Driven Design (DDD), CQRS, Hexagonal Architecture
• Technologies: Java, Go, TypeScript, Node.js, Spring Boot, Apache Kafka, GraphQL, gRPC
• Data Systems: PostgreSQL, MongoDB, Cassandra, Redis, Elasticsearch, Snowflake
• Cloud & DevOps: AWS (EKS, Aurora, Lambda), Terraform, Docker, Kubernetes

PROFESSIONAL EXPERIENCE (Page 1)
Principal Software Architect — FinTech Matrix Corp (2020 - Present)
• Directed architectural redesign of core transaction ledger to an event-sourced model using Apache Kafka and PostgreSQL.
• Handled 50,000 transactions per second at sub-20ms latency with zero data loss over 3 years.
• Mentored 25+ senior engineers across 4 international development hubs.

Lead Systems Architect — Apex Enterprise Systems (2016 - 2020)
• Transformed monolithic billing platform into 14 decoupled Go and Java microservices.
• Cut API p99 response times from 850ms to 65ms while lowering compute costs by 40%.
"""
        ax.text(0.05, 0.95, page1_content, fontsize=9.5, family='sans-serif', verticalalignment='top', linespacing=1.3)
        pdf.savefig(fig, bbox_inches='tight')
        plt.close()

        # Page 2
        fig, ax = plt.subplots(figsize=(8.5, 11))
        ax.axis('off')
        page2_content = """MARCUS VANCE — RESUME (PAGE 2)

EARLIER PROFESSIONAL EXPERIENCE
Senior Software Engineer — Global Digital Solutions (2013 - 2016)
• Designed high-volume payment gateway integration connecting with Visa, Mastercard, and Stripe APIs.
• Engineered automated reconciliation jobs processing $10M+ in daily settled transactions.

EDUCATION
Master of Science in Computer Science — Stanford University (2011 - 2013)
Bachelor of Science in Software Engineering — UC Berkeley (2007 - 2011) | Magna Cum Laude

INDUSTRY CERTIFICATIONS
• TOGAF 9 Certified Enterprise Architect (The Open Group, 2021)
• AWS Certified Solutions Architect - Professional (Amazon Web Services, 2022)
• Certified Information Systems Security Professional (CISSP) (ISC2, 2020)

HONORS, PATENTS & ACHIEVEMENTS
• US Patent 10,824,912: Distributed Consensus Mechanism for Real-Time Financial Ledgers (Granted 2021).
• Keynote Speaker at Distributed Systems Summit 2023.

ADDITIONAL INFORMATION
• Availability: 30 days notice | Work Preference: Hybrid / Executive Advisory | Languages: English
"""
        ax.text(0.05, 0.95, page2_content, fontsize=9.5, family='sans-serif', verticalalignment='top', linespacing=1.3)
        pdf.savefig(fig, bbox_inches='tight')
        plt.close()
    print("[OK] Generated Test D Multi-Page PDF:", path)

# 3. TEST E: Scanned / Low-Density Stub (PDF)
def generate_test_e():
    path = os.path.join(output_dir, 'test_e_scanned_stub.pdf')
    with PdfPages(path) as pdf:
        fig, ax = plt.subplots(figsize=(8.5, 11))
        ax.axis('off')
        # Only 12 characters to trigger scanned document threshold (< 60 chars per page)
        ax.text(0.5, 0.5, "SCAN_DOC_001", fontsize=8, family='sans-serif')
        pdf.savefig(fig, bbox_inches='tight')
        plt.close()
    print("[OK] Generated Test E Scanned Stub PDF:", path)

if __name__ == '__main__':
    generate_test_b()
    generate_test_d()
    generate_test_e()
    print("[OK] All PDF files generated successfully!")
