import { PrismaClient } from '@prisma/client';
import path from 'path';

// Connect to SQLite (local)
const sqliteClient = new PrismaClient({
  datasources: {
    db: { url: `file:${path.join(process.cwd(), 'prisma/db/custom.db')}` },
  },
});

// Connect to PostgreSQL (Supabase Cloud)
const pgClient = new PrismaClient({
  datasources: {
    db: { url: process.env.DATABASE_URL! },
  },
});

async function migrateData() {
  await sqliteClient.$connect();
  await pgClient.$connect();

  console.log('✅ Connected to both databases');

  // Migrate data table by table
  const migrations = [
    { name: 'Page', model: 'page' as const },
    { name: 'Category', model: 'category' as const },
    { name: 'Card', model: 'card' as const },
    { name: 'Setting', model: 'setting' as const },
    { name: 'Article', model: 'article' as const },
    { name: 'LatestUpdate', model: 'latestUpdate' as const },
    { name: 'Advertisement', model: 'advertisement' as const },
    { name: 'SocialLink', model: 'socialLink' as const },
    { name: 'Newspaper', model: 'newspaper' as const },
    { name: 'LegalPage', model: 'legalPage' as const },
    { name: 'Bookmark', model: 'bookmark' as const },
    { name: 'History', model: 'history' as const },
    { name: 'AdminUser', model: 'adminUser' as const },
    { name: 'Subscriber', model: 'subscriber' as const },
  ];

  for (const { name, model } of migrations) {
    try {
      const records = await (sqliteClient[model] as any).findMany();
      if (records.length > 0) {
        await (pgClient[model] as any).createMany({ data: records, skipDuplicates: true });
        console.log(`✅ Migrated ${records.length} ${name} records`);
      } else {
        console.log(`ℹ️  No ${name} records to migrate`);
      }
    } catch (err: any) {
      console.error(`❌ Failed to migrate ${name}:`, err.message);
    }
  }

  await sqliteClient.$disconnect();
  await pgClient.$disconnect();
  console.log('\n🎉 Migration completed! Your database is now in Supabase cloud!');
}

migrateData().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});

