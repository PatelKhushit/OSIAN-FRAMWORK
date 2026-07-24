import { writeFileSync } from 'node:fs';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { env } from '../config/env.js';
import { Category } from '../models/Category.js';
import { Tool } from '../models/Tool.js';
import { Favorite } from '../models/Favorite.js';
import { Review } from '../models/Review.js';
import { PremiumService } from '../models/PremiumService.js';

const KEEP_CATEGORY_NAMES = ['Geolocation Intelligence', 'Reverse Image Search', 'Breach & Leak Databases', 'Phone Intelligence'];

async function main() {
  await connectDatabase();
  console.log(`Connected to MongoDB database "${env.MONGODB_DB}"`);

  const allCategories = await Category.find({});
  const categoriesToRemove = allCategories.filter((c) => !KEEP_CATEGORY_NAMES.includes(c.name));
  const categoryIdsToRemove = categoriesToRemove.map((c) => c._id);

  console.log(`Categories to keep: ${KEEP_CATEGORY_NAMES.join(', ')}`);
  console.log(`Categories to remove (${categoriesToRemove.length}): ${categoriesToRemove.map((c) => c.name).join(', ')}`);

  const toolsToRemove = await Tool.find({ category: { $in: categoryIdsToRemove } });
  const toolIdsToRemove = toolsToRemove.map((t) => t._id);

  const [favoritesToRemove, reviewsToRemove, premiumToRemove] = await Promise.all([
    Favorite.find({ tool: { $in: toolIdsToRemove } }),
    Review.find({ tool: { $in: toolIdsToRemove } }),
    PremiumService.find({ tool: { $in: toolIdsToRemove } }),
  ]);

  const backup = {
    timestamp: new Date().toISOString(),
    categories: categoriesToRemove,
    tools: toolsToRemove,
    favorites: favoritesToRemove,
    reviews: reviewsToRemove,
    premiumServices: premiumToRemove,
  };
  const backupPath = process.env.BACKUP_PATH || 'reduceCategories.backup.json';
  writeFileSync(backupPath, JSON.stringify(backup, null, 2));
  console.log(`Backup written: ${backupPath} (${toolsToRemove.length} tools, ${favoritesToRemove.length} favorites, ${reviewsToRemove.length} reviews, ${premiumToRemove.length} premium listings)`);

  const [favResult, reviewResult, premResult] = await Promise.all([
    Favorite.deleteMany({ tool: { $in: toolIdsToRemove } }),
    Review.deleteMany({ tool: { $in: toolIdsToRemove } }),
    PremiumService.deleteMany({ tool: { $in: toolIdsToRemove } }),
  ]);
  const toolResult = await Tool.deleteMany({ _id: { $in: toolIdsToRemove } });
  const categoryResult = await Category.deleteMany({ _id: { $in: categoryIdsToRemove } });

  console.log('Deleted:');
  console.log(`  categories: ${categoryResult.deletedCount}`);
  console.log(`  tools: ${toolResult.deletedCount}`);
  console.log(`  favorites: ${favResult.deletedCount}`);
  console.log(`  reviews: ${reviewResult.deletedCount}`);
  console.log(`  premiumServices: ${premResult.deletedCount}`);

  const remaining = await Category.find({}).sort({ order: 1, name: 1 });
  console.log(`Remaining categories (${remaining.length}): ${remaining.map((c) => `${c.name} [${c.toolCount}]`).join(', ')}`);

  await disconnectDatabase();
  process.exit(0);
}

main().catch((error) => {
  console.error('reduceCategories failed:', error);
  process.exit(1);
});
