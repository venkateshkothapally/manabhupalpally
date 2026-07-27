const { PrismaClient: SQLitePrisma } = require('@prisma/client');
const { PrismaClient: PGPrisma } = require('@prisma/client');

async function migrateData() {
  // Connect to SQLite (local)
  const sqliteClient = new SQLitePrisma({
    datasources: { db: { url: 'file:./prisma/db/custom.db' } },
  });

  // Connect to PostgreSQL (Supabase Cloud)
  const pgClient = new PGPrisma({
    datasources: {
      db: { url: process.env.DATABASE_URL },
    },
  });

  await sqliteClient.$connect();
  await pgClient.$connect();

  console.log('✅ Connected to both databases');

  // Migrate data table by table
  const migrations = [
    { name: 'Page', model: 'page' },
    { name: 'Category', model: 'category' },
    { name: 'Card', model: 'card' },
    { name: 'Setting', model: 'setting' },
    { name: 'Article', model: 'article' },
    { name: 'LatestUpdate', model: 'latestUpdate' },
    { name: 'Advertisement', model: 'advertisement' },
    { name: 'SocialLink', model: 'socialLink' },
    { name: 'Newspaper', model: 'newspaper' },
    { name: 'LegalPage', model: 'legalPage' },
    { name: 'Bookmark', model: 'bookmark' },
    { name: 'History', model: 'history' },
    { name: 'AdminUser', model: 'adminUser' },
    { name: 'Subscriber', model: 'subscriber' },
  ];

  for (const { name, model } of migrations) {
    try {
      // @ts-ignore
      const records = await sqliteClient[model].findMany();
      if (records.length > 0) {
        // @ts-ignore
        await pgClient[model].createMany({ data: records, skipDuplicates: true });
        console.log(`✅ Migrated ${records.length} ${name} records`);
      } else {
        console.log(`ℹ️  No ${name} records to migrate`);
      }
    } catch (err) {
      console.error(`❌ Failed to migrate ${name}:`, err.message);
    }
  }

  await sqliteClient.$disconnect();
  await pgClient.$disconnect();
  console.log('\n🎉 Migration completed!');
}

migrateData().catch(console.error);

