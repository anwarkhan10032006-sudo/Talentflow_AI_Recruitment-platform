const mongoose = require('mongoose');

async function updateAuditJobs() {
  await mongoose.connect('mongodb://127.0.0.1:27017/talentflow');
  const jobsColl = mongoose.connection.db.collection('jobs');

  await jobsColl.updateOne(
    { company: 'Alpha Corp', title: 'Audit Job' },
    {
      $set: {
        department: 'Internal Audit & Financial Controls',
        description: 'Execute risk-based internal audits, audit sampling, and evaluate SOX compliance controls.',
        requiredSkills: ['Internal Auditing', 'SOX Compliance', 'Risk Assessment', 'Financial Reporting', 'Continuous Auditing'],
      },
    }
  );

  await jobsColl.updateOne(
    { company: 'Beta Corp', title: 'Audit Job' },
    {
      $set: {
        department: 'IT Audit & Risk Management',
        description: 'Perform operational audits, internal control assessments, and continuous auditing analytics.',
        requiredSkills: ['Internal Auditing', 'Risk Assessment', 'SOX Compliance', 'Data Analytics', 'Continuous Auditing'],
      },
    }
  );

  await jobsColl.updateOne(
    { company: 'Gamma Corp', title: 'Audit Job' },
    {
      $set: {
        department: 'Corporate Governance & Compliance',
        description: 'Manage GAAP financial reporting audit cycles and enterprise risk evaluations.',
        requiredSkills: ['Internal Auditing', 'SOX Compliance', 'Financial Reporting', 'Risk Assessment', 'GAAP'],
      },
    }
  );

  console.log('✅ Audit Jobs successfully updated with authentic audit skills!');
  process.exit(0);
}

updateAuditJobs().catch((err) => {
  console.error(err);
  process.exit(1);
});
