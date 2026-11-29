import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT || 5173;
const BASE_URL = `http://localhost:${PORT}`;

async function verifyAllLinks() {
  console.log(`\n======================================================`);
  console.log(`🚀 Starting Comprehensive 507-URL Verification Audit`);
  console.log(`🎯 Testing Target Server: ${BASE_URL}`);
  console.log(`======================================================\n`);

  const scratchPath = path.resolve(__dirname, '../src/app/data/catalog/phase4Catalog.ts');
  const targetLinksPath = '/Users/jindal/.gemini/antigravity/brain/0cee8687-1afc-4d44-949e-d1e612ce346a/scratch/target_links.json';

  let targetUrls = [];
  if (fs.existsSync(targetLinksPath)) {
    targetUrls = JSON.parse(fs.readFileSync(targetLinksPath, 'utf-8'));
  } else {
    console.error('❌ Target links file not found!');
    process.exit(1);
  }

  console.log(`📋 Total URLs to audit: ${targetUrls.length}\n`);

  let successCount = 0;
  let failed = [];

  const BATCH_SIZE = 25;
  for (let i = 0; i < targetUrls.length; i += BATCH_SIZE) {
    const chunk = targetUrls.slice(i, i + BATCH_SIZE);
    
    await Promise.all(
      chunk.map(async (fullUrl) => {
        const parsed = new URL(fullUrl);
        const pathAndQuery = parsed.pathname + parsed.search;
        const testUrl = `${BASE_URL}${pathAndQuery}`;

        try {
          const res = await fetch(testUrl, {
            headers: { 'User-Agent': 'DataRadix-SEO-Audit-Bot/1.0' },
          });

          if (res.status === 200) {
            successCount++;
          } else {
            failed.push({ path: pathAndQuery, status: res.status });
          }
        } catch (err) {
          failed.push({ path: pathAndQuery, error: err.message });
        }
      })
    );

    const progress = Math.min(i + BATCH_SIZE, targetUrls.length);
    process.stdout.write(`⏳ Progress: ${progress}/${targetUrls.length} verified...\r`);
  }

  console.log(`\n\n======================================================`);
  console.log(`📊 Audit Results Summary:`);
  console.log(`   ✅ Succeeded (200 OK): ${successCount}/${targetUrls.length}`);
  console.log(`   ❌ Failed: ${failed.length}/${targetUrls.length}`);
  console.log(`   📈 Success Rate: ${((successCount / targetUrls.length) * 100).toFixed(2)}%`);
  console.log(`======================================================\n`);

  if (failed.length > 0) {
    console.error('❌ Failed URLs detail:');
    console.table(failed);
    process.exit(1);
  } else {
    console.log('🎉 100% HEALTH CHECK PASSED! All 507 URLs resolve with HTTP 200.');
  }
}

verifyAllLinks().catch((err) => {
  console.error('Fatal error in link verification:', err);
  process.exit(1);
});
