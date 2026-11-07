const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

async function backup() {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupDir = path.join(__dirname, '..', 'backup', `talentflow_backup_${timestamp}`);
  fs.mkdirSync(backupDir, { recursive: true });

  console.log(`Starting database backup to: ${backupDir}`);
  await mongoose.connect('mongodb://localhost:27017/talentflow');
  const db = mongoose.connection.db;

  const collections = await db.listCollections().toArray();
  const summary = {};

  for (const col of collections) {
    const docs = await db.collection(col.name).find({}).toArray();
    const filePath = path.join(backupDir, `${col.name}.json`);
    fs.writeFileSync(filePath, JSON.stringify(docs, null, 2), 'utf8');
    summary[col.name] = docs.length;
    console.log(`✓ Backed up collection [${col.name}] (${docs.length} records) -> ${col.name}.json`);
  }

  const summaryPath = path.join(backupDir, 'backup_summary.json');
  fs.writeFileSync(summaryPath, JSON.stringify({ timestamp, summary }, null, 2), 'utf8');

  console.log(`\n✅ Backup successfully completed! Total collections: ${collections.length}`);
  console.log(`Backup Location: ${backupDir}`);

  await mongoose.disconnect();
}

backup().catch((err) => {
  console.error('Backup failed:', err);
  process.exit(1);
});
