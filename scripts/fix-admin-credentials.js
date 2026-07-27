// Admin credentials fix script — runs on both SQLite (local) and PostgreSQL (Supabase)
const { PrismaClient } = require('@prisma/client');
const { createHash } = require('crypto');
const path = require('path');

function hashPassword(pwd) {
  return createHash('sha256').update(pwd + '|venkat-insights-salt').digest('hex');
}

async function fixAdminCredentials() {
  const USERNAME = 'Admin';
  const PASSWORD = 'Venkat@83659';
  const hashedPassword = hashPassword(PASSWORD);

  console.log('\n🔧 Admin Credentials Fix Tool');
  console.log('   Username: ' + USERNAME);
  console.log('   Password: ' + PASSWORD);
  console.log('   Hash: ' + hashedPassword + '\n');

  // ---------- Fix Local SQLite ----------
  console.log('📦 Fixing LOCAL SQLite database...');
  const sqliteClient = new PrismaClient({
    datasources: {
      db: { url: 'file:' + path.join(process.cwd(), 'prisma/db/custom.db') },
    },
  });

  try {
    await sqliteClient.$connect();

    // Delete ALL existing admin users
    const existingUsers = await sqliteClient.adminUser.findMany();
    for (const user of existingUsers) {
      await sqliteClient.adminUser.delete({ where: { id: user.id } });
      console.log('   ✅ Deleted local admin user: ' + user.username);
    }

    const newUser = await sqliteClient.adminUser.create({
      data: { username: USERNAME, passwordHash: hashedPassword },
    });
    console.log('   ✅ Created new local admin user: ' + newUser.username);

    await sqliteClient.$disconnect();
    console.log('   ✅ Local SQLite database fixed!\n');
  } catch (err) {
    console.error('   ❌ SQLite error:', err.message);
    console.log('   ℹ️  This is expected if schema.prisma uses PostgreSQL provider only.');
    console.log('   ℹ️  The local DB will be auto-fixed on next server restart via auth GET route.\n');
    try { await sqliteClient.$disconnect(); } catch {}
  }

  // ---------- Fix Supabase Cloud (PostgreSQL) ----------
  console.log('☁️  Fixing SUPABASE Cloud database...');
  const pgClient = new PrismaClient({
    datasources: {
      db: { url: process.env.DATABASE_URL },
    },
  });

  try {
    await pgClient.$connect();

    // Delete ALL admin users from cloud
    const cloudAdmins = await pgClient.adminUser.findMany();
    for (const user of cloudAdmins) {
      await pgClient.adminUser.delete({ where: { id: user.id } });
      console.log('   ✅ Deleted cloud admin user: ' + user.username);
    }

    const newCloudUser = await pgClient.adminUser.create({
      data: { username: USERNAME, passwordHash: hashedPassword },
    });
    console.log('   ✅ Created new cloud admin user: ' + newCloudUser.username);

    // Also update settings in cloud
    try {
      await pgClient.setting.upsert({
        where: { key: 'adminUsername' },
        create: { key: 'adminUsername', value: USERNAME },
        update: { value: USERNAME },
      });
      await pgClient.setting.upsert({
        where: { key: 'adminPassword' },
        create: { key: 'adminPassword', value: PASSWORD },
        update: { value: PASSWORD },
      });
      console.log('   ✅ Updated cloud settings');
    } catch (e) {
      console.log('   ℹ️  Settings update note: ' + e.message);
    }

    await pgClient.$disconnect();
    console.log('   ✅ Supabase cloud database fixed!\n');
  } catch (err) {
    console.error('   ❌ Supabase error:', err.message);
    console.log('   ℹ️  Make sure DATABASE_URL is set correctly in .env file');
    try { await pgClient.$disconnect(); } catch {}
  }

  console.log('🎉 Done! Both databases should now have matching admin credentials.');
  console.log('   Login with => Username: "' + USERNAME + '" / Password: "' + PASSWORD + '"\n');
}

fixAdminCredentials().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
