const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');
const { Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType, BorderStyle } = require('docx');

const docsDir = path.join(__dirname, 'test_documents');
if (!fs.existsSync(docsDir)) fs.mkdirSync(docsDir, { recursive: true });

// 1. Generate Test B: DevOps Engineer Resume (PDF)
function generateTestBPdf() {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const filePath = path.join(docsDir, 'test_b_devops_resume.pdf');
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    // Header
    doc.fontSize(22).font('Helvetica-Bold').text('Maya Patel', { align: 'center' });
    doc.fontSize(10).font('Helvetica').text('Seattle, WA | +1 (555) 019-2834 | maya.patel.cloud@example.com', { align: 'center' });
    doc.text('LinkedIn: linkedin.com/in/mayapatel-cloud | GitHub: github.com/mayapatel-devops', { align: 'center' });
    doc.moveDown(1);

    // Summary
    doc.fontSize(14).font('Helvetica-Bold').text('PROFESSIONAL SUMMARY');
    doc.fontSize(10).font('Helvetica').text(
      'Senior DevOps and Cloud Infrastructure Engineer with 4+ years of experience automating distributed systems, deploying Kubernetes at scale, and architecting resilient AWS multi-region infrastructure using Terraform and GitOps practices.'
    );
    doc.moveDown(0.8);

    // Technical Skills
    doc.fontSize(14).font('Helvetica-Bold').text('TECHNICAL SKILLS');
    doc.fontSize(10).font('Helvetica').text('• Cloud Platforms: Amazon Web Services (EKS, S3, IAM, CloudWatch, Route 53), Google Cloud Platform');
    doc.text('• Infrastructure as Code: Terraform, Terragrunt, Ansible, CloudFormation');
    doc.text('• Containers & Orchestration: Docker, Kubernetes, Helm, ArgoCD, Istio');
    doc.text('• CI/CD & Observability: GitHub Actions, GitLab CI, Prometheus, Grafana, Datadog');
    doc.text('• Programming & Scripting: Python, Go, Bash, YAML');
    doc.moveDown(0.8);

    // Work Experience
    doc.fontSize(14).font('Helvetica-Bold').text('WORK EXPERIENCE');
    doc.fontSize(11).font('Helvetica-Bold').text('Senior DevOps Engineer — CloudScale Systems (2022 - Present)');
    doc.fontSize(10).font('Helvetica').text('• Spearheaded migration from legacy EC2 instances to AWS EKS, reducing infrastructure costs by 32%.');
    doc.text('• Implemented GitOps continuous delivery using ArgoCD for 40+ microservices, cutting deployment failures to <0.1%.');
    doc.text('• Built automated Terraform modules for SOC2-compliant VPC, IAM, and KMS architectures.');
    doc.moveDown(0.5);

    doc.fontSize(11).font('Helvetica-Bold').text('DevOps / Cloud Engineer — Apex Infrastructure Solutions (2020 - 2022)');
    doc.fontSize(10).font('Helvetica').text('• Configured Prometheus alerting and Grafana dashboards for 99.99% system availability monitoring.');
    doc.text('• Maintained Jenkins and GitHub Actions pipelines for automated unit testing and container builds.');
    doc.moveDown(0.8);

    // Certifications
    doc.fontSize(14).font('Helvetica-Bold').text('CERTIFICATIONS');
    doc.fontSize(10).font('Helvetica').text('• AWS Certified Solutions Architect - Professional (Amazon Web Services, 2023)');
    doc.text('• Certified Kubernetes Administrator (CKA) (Cloud Native Computing Foundation, 2024)');
    doc.text('• HashiCorp Certified: Terraform Associate (HashiCorp, 2023)');
    doc.moveDown(0.8);

    // Education
    doc.fontSize(14).font('Helvetica-Bold').text('EDUCATION');
    doc.fontSize(10).font('Helvetica').text('Bachelor of Science in Computer Engineering — University of Washington (2016 - 2020) | GPA: 3.85');
    doc.moveDown(0.8);

    // Projects & Additional Info
    doc.fontSize(14).font('Helvetica-Bold').text('PROJECTS & ACHIEVEMENTS');
    doc.fontSize(10).font('Helvetica').text('• KubeAutoScaler: Open-source Kubernetes controller using custom metrics for predictive HPA.');
    doc.text('• Speaker at KubeCon NA 2023 Community Track on GitOps Best Practices.');
    doc.moveDown(0.5);

    doc.fontSize(14).font('Helvetica-Bold').text('ADDITIONAL INFORMATION');
    doc.fontSize(10).font('Helvetica').text('• Availability: 2 weeks notice | Work Preference: Remote or Hybrid | Languages: English, Hindi');

    doc.end();
    stream.on('finish', () => resolve(filePath));
    stream.on('error', reject);
  });
}

// 2. Generate Test C: Machine Learning Engineer Resume (DOCX)
async function generateTestCDocx() {
  const filePath = path.join(docsDir, 'test_c_ml_resume.docx');

  const doc = new Document({
    sections: [
      {
        properties: {},
        children: [
          new Paragraph({
            text: 'Elena Rostova, Ph.D.',
            heading: HeadingLevel.HEADING_1,
          }),
          new Paragraph({
            children: [
              new TextRun('Boston, MA | +1 (617) 555-0149 | elena.rostova.ai@example.com\n'),
              new TextRun('LinkedIn: linkedin.com/in/elena-rostova-ai | GitHub: github.com/erostova-ai'),
            ],
          }),
          new Paragraph({ text: '' }),

          new Paragraph({
            text: 'PROFESSIONAL SUMMARY',
            heading: HeadingLevel.HEADING_2,
          }),
          new Paragraph({
            text: 'Lead Machine Learning and Deep Learning Specialist with 5+ years building and deploying generative AI, LLM fine-tuning pipelines, and computer vision systems. Expertise in PyTorch, Transformers, CUDA optimization, and distributed training on GPU clusters.',
          }),
          new Paragraph({ text: '' }),

          new Paragraph({
            text: 'EDUCATION',
            heading: HeadingLevel.HEADING_2,
          }),
          new Paragraph({
            children: [
              new TextRun({ text: 'Ph.D. in Computer Science (Artificial Intelligence) — MIT (2018 - 2022)\n', bold: true }),
              new TextRun('Dissertation: Efficient Parameter Fine-Tuning for Large Pre-trained Models | Advisor: Dr. R. Adams\n'),
              new TextRun({ text: 'B.S. in Applied Mathematics & Computer Science — Carnegie Mellon University (2014 - 2018)\n', bold: true }),
              new TextRun('Graduated Magna Cum Laude | GPA: 3.92/4.0'),
            ],
          }),
          new Paragraph({ text: '' }),

          new Paragraph({
            text: 'TECHNICAL SKILLS',
            heading: HeadingLevel.HEADING_2,
          }),
          new Paragraph({
            text: '• Machine Learning & AI: PyTorch, TensorFlow, HuggingFace Transformers, DeepSpeed, Ray Train, LoRA/PEFT, LangChain',
          }),
          new Paragraph({
            text: '• Languages & Computing: Python, C++, CUDA, SQL, R',
          }),
          new Paragraph({
            text: '• MLOps & Vector Stores: MLflow, Kubeflow, Pinecone, Milvus, Triton Inference Server, Docker',
          }),
          new Paragraph({ text: '' }),

          new Paragraph({
            text: 'WORK EXPERIENCE',
            heading: HeadingLevel.HEADING_2,
          }),
          new Paragraph({
            children: [
              new TextRun({ text: 'Lead AI Engineer — NeuralMatrix Labs (2022 - Present)\n', bold: true }),
              new TextRun('• Fine-tuned 7B parameter open-source LLMs on proprietary domain datasets using QLoRA, achieving a 94.2% domain-accuracy score.\n'),
              new TextRun('• Designed real-time semantic search and retrieval-augmented generation (RAG) architecture servicing 500k queries/day.\n'),
              new TextRun('• Reduced inference latency by 40% utilizing TensorRT-LLM and vLLM dynamic batching.'),
            ],
          }),
          new Paragraph({ text: '' }),

          new Paragraph({
            text: 'INTERNSHIPS',
            heading: HeadingLevel.HEADING_2,
          }),
          new Paragraph({
            children: [
              new TextRun({ text: 'AI Research Intern — DeepMind Technologies (Summer 2021)\n', bold: true }),
              new TextRun('• Conducted reinforcement learning experiments on multi-agent decision models.\n'),
              new TextRun('• Co-authored research published in ICML 2022 workshop proceedings.'),
            ],
          }),
          new Paragraph({ text: '' }),

          new Paragraph({
            text: 'CERTIFICATIONS',
            heading: HeadingLevel.HEADING_2,
          }),
          new Paragraph({
            text: '• Deep Learning Specialization — DeepLearning.AI / Coursera (2021)',
          }),
          new Paragraph({
            text: '• TensorFlow Developer Certificate — Google Developers (2020)',
          }),
          new Paragraph({ text: '' }),

          new Paragraph({
            text: 'ACHIEVEMENTS & PUBLICATIONS',
            heading: HeadingLevel.HEADING_2,
          }),
          new Paragraph({
            text: '• Published 4 peer-reviewed conference papers (NeurIPS 2022, ICML 2021, CVPR 2021).',
          }),
          new Paragraph({
            text: '• Winner: Global AI Grand Challenge 2022 ($25,000 top prize for multimodal diagnosis prototype).',
          }),
          new Paragraph({ text: '' }),

          new Paragraph({
            text: 'ADDITIONAL INFORMATION',
            heading: HeadingLevel.HEADING_2,
          }),
          new Paragraph({
            text: '• Availability: 30 days notice | Work Preference: Remote or Hybrid | Languages: English, Russian',
          }),
        ],
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(filePath, buffer);
  return filePath;
}

// 3. Generate Test D: Multi-page PDF Resume (2 Pages)
function generateTestDMultiPagePdf() {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const filePath = path.join(docsDir, 'test_d_multipage_resume.pdf');
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    // === PAGE 1 ===
    doc.fontSize(22).font('Helvetica-Bold').text('Marcus Vance', { align: 'center' });
    doc.fontSize(10).font('Helvetica').text('San Francisco, CA | marcus.vance@example.com | +1 (415) 555-0182', { align: 'center' });
    doc.text('Portfolio: https://marcusvance.dev | LinkedIn: linkedin.com/in/marcusvance-arch', { align: 'center' });
    doc.moveDown(1.5);

    doc.fontSize(13).font('Helvetica-Bold').text('EXECUTIVE SUMMARY');
    doc.fontSize(10).font('Helvetica').text(
      'Principal Software Architect with over 10 years of experience designing mission-critical enterprise systems, microservices architectures, and event-driven distributed data pipelines. Proven leader of cross-functional engineering teams delivering tier-1 fintech and cloud-native solutions.'
    );
    doc.moveDown(1);

    doc.fontSize(13).font('Helvetica-Bold').text('CORE ARCHITECTURAL SKILLS');
    doc.fontSize(10).font('Helvetica').text('• Architecture Styles: Event-Driven Microservices, Domain-Driven Design (DDD), CQRS, Hexagonal Architecture');
    doc.text('• Technologies: Java, Go, TypeScript, Node.js, Spring Boot, Apache Kafka, GraphQL, gRPC');
    doc.text('• Data Systems: PostgreSQL, MongoDB, Cassandra, Redis, Elasticsearch, Snowflake');
    doc.text('• Cloud & DevOps: AWS (EKS, Aurora, Lambda), Terraform, Docker, Kubernetes');
    doc.moveDown(1);

    doc.fontSize(13).font('Helvetica-Bold').text('EXPERIENCE (CONTINUED ON PAGE 2)');
    doc.fontSize(11).font('Helvetica-Bold').text('Principal Software Architect — FinTech Matrix Corp (2020 - Present)');
    doc.fontSize(10).font('Helvetica').text('• Directed architectural redesign of core transaction ledger to an event-sourced model using Apache Kafka and PostgreSQL.');
    doc.text('• Handled 50,000 transactions per second at sub-20ms latency with zero data loss over 3 years.');
    doc.text('• Mentored 25+ senior engineers across 4 international development hubs.');
    doc.moveDown(1);

    doc.fontSize(11).font('Helvetica-Bold').text('Lead Systems Architect — Apex Enterprise Systems (2016 - 2020)');
    doc.fontSize(10).font('Helvetica').text('• Transformed monolithic billing platform into 14 decoupled Go and Java microservices.');
    doc.text('• Cut API p99 response times from 850ms to 65ms while lowering compute costs by 40%.');

    // === PAGE 2 ===
    doc.addPage();

    doc.fontSize(14).font('Helvetica-Bold').text('MARCUS VANCE — RESUME (PAGE 2)', { align: 'center' });
    doc.moveDown(1);

    doc.fontSize(13).font('Helvetica-Bold').text('EARLIER PROFESSIONAL EXPERIENCE');
    doc.fontSize(11).font('Helvetica-Bold').text('Senior Software Engineer — Global Digital Solutions (2013 - 2016)');
    doc.fontSize(10).font('Helvetica').text('• Designed high-volume payment gateway integration connecting with Visa, Mastercard, and Stripe APIs.');
    doc.text('• Engineered automated reconciliation jobs processing $10M+ in daily settled transactions.');
    doc.moveDown(1);

    doc.fontSize(13).font('Helvetica-Bold').text('EDUCATION');
    doc.fontSize(10).font('Helvetica').text('Master of Science in Computer Science — Stanford University (2011 - 2013)');
    doc.text('Bachelor of Science in Software Engineering — UC Berkeley (2007 - 2011) | Magna Cum Laude');
    doc.moveDown(1);

    doc.fontSize(13).font('Helvetica-Bold').text('INDUSTRY CERTIFICATIONS');
    doc.fontSize(10).font('Helvetica').text('• TOGAF 9 Certified Enterprise Architect (The Open Group, 2021)');
    doc.text('• AWS Certified Solutions Architect - Professional (Amazon Web Services, 2022)');
    doc.text('• Certified Information Systems Security Professional (CISSP) (ISC2, 2020)');
    doc.moveDown(1);

    doc.fontSize(13).font('Helvetica-Bold').text('HONORS & PATENTS');
    doc.fontSize(10).font('Helvetica').text('• US Patent 10,824,912: Distributed Consensus Mechanism for Real-Time Financial Ledgers (Granted 2021).');
    doc.text('• Keynote Speaker at Distributed Systems Summit 2023.');
    doc.moveDown(1);

    doc.fontSize(13).font('Helvetica-Bold').text('ADDITIONAL INFORMATION');
    doc.fontSize(10).font('Helvetica').text('• Availability: 30 days notice | Work Preference: Hybrid / Executive Advisory | Languages: English');

    doc.end();
    stream.on('finish', () => resolve(filePath));
    stream.on('error', reject);
  });
}

// 4. Generate Test E: Scanned / Low-Text Density Document
function generateTestEScannedDoc() {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const filePath = path.join(docsDir, 'test_e_scanned_stub.pdf');
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    // Intentionally tiny text amount (< 60 chars per page threshold for scanned detection)
    doc.fontSize(8).text('SCAN_IMG_001');

    doc.end();
    stream.on('finish', () => resolve(filePath));
    stream.on('error', reject);
  });
}

async function main() {
  console.log('Generating test documents...');
  const b = await generateTestBPdf();
  console.log('✅ Generated Test B PDF:', b);
  const c = await generateTestCDocx();
  console.log('✅ Generated Test C DOCX:', c);
  const d = await generateTestDMultiPagePdf();
  console.log('✅ Generated Test D Multi-page PDF:', d);
  const e = await generateTestEScannedDoc();
  console.log('✅ Generated Test E Scanned Stub PDF:', e);
  console.log('🎉 All test documents generated successfully!');
}

main().catch(err => {
  console.error('Error generating documents:', err);
  process.exit(1);
});
