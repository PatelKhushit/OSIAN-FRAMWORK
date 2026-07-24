import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { env } from '../config/env.js';
import { Category } from '../models/Category.js';
import { Tool } from '../models/Tool.js';
import { PremiumService } from '../models/PremiumService.js';
import { User } from '../models/User.js';
import { Review } from '../models/Review.js';
import { ensureAdminUser } from './ensureAdminUser.js';
import { syncCategoryToolCount } from '../services/tool.service.js';
import { recomputeToolRatingStats } from '../services/review.service.js';
import { CATEGORIES, TOOLS_BY_CATEGORY, PREMIUM_TOOL_NAMES } from './seedData.js';
import { REVIEW_STATUS } from '../config/constants.js';

async function seedCategories() {
  const categoryByName = {};
  for (const categoryData of CATEGORIES) {
    let category = await Category.findOne({ name: categoryData.name });
    if (!category) {
      category = await Category.create(categoryData);
      console.log(`  + category: ${category.name}`);
    }
    categoryByName[categoryData.name] = category;
  }
  return categoryByName;
}

async function seedTools(categoryByName, adminUser) {
  const toolByName = {};
  for (const [categoryName, tools] of Object.entries(TOOLS_BY_CATEGORY)) {
    const category = categoryByName[categoryName];
    for (const toolData of tools) {
      let tool = await Tool.findOne({ name: toolData.name });
      if (!tool) {
        tool = await Tool.create({ ...toolData, category: category._id, createdBy: adminUser._id });
        console.log(`  + tool: ${tool.name}`);
      }
      toolByName[tool.name] = tool;
    }
    await syncCategoryToolCount(category._id);
  }
  return toolByName;
}

async function seedPremiumServices(toolByName, adminUser) {
  const planNames = ['Featured', 'Sponsored', 'Verified Partner'];
  let priority = PREMIUM_TOOL_NAMES.length;

  for (const toolName of PREMIUM_TOOL_NAMES) {
    const tool = toolByName[toolName];
    if (!tool) continue;

    const existing = await PremiumService.findOne({ tool: tool._id });
    if (!existing) {
      await PremiumService.create({
        tool: tool._id,
        planName: planNames[priority % planNames.length],
        priority,
        createdBy: adminUser._id,
      });
      await Tool.updateOne({ _id: tool._id }, { $set: { isPremiumListing: true } });
      console.log(`  + premium listing: ${tool.name}`);
    }
    priority -= 1;
  }
}

const DEMO_USERS = [
  { username: 'analyst_riley', email: 'riley@blackvault.demo', password: 'demo1234' },
  { username: 'analyst_morgan', email: 'morgan@blackvault.demo', password: 'demo1234' },
  { username: 'analyst_devon', email: 'devon@blackvault.demo', password: 'demo1234' },
];

const DEMO_REVIEWS = [
  { tool: 'PimEyes', rating: 5, comment: 'Unsettlingly effective facial recognition search. Handle results responsibly.', status: REVIEW_STATUS.APPROVED },
  { tool: 'PimEyes', rating: 4, comment: 'Great hit rate, though the pricing tiers add up fast for regular use.', status: REVIEW_STATUS.APPROVED },
  { tool: 'DeHashed', rating: 5, comment: 'Fast, well-indexed breach search. First stop for credential exposure checks.', status: REVIEW_STATUS.APPROVED },
  { tool: 'Truecaller', rating: 5, comment: 'Caller ID coverage is excellent, spam detection is surprisingly accurate.', status: REVIEW_STATUS.APPROVED },
  { tool: 'TinEye', rating: 4, comment: 'Solid for a first pass on image origin tracing, good default in any workflow.', status: REVIEW_STATUS.PENDING },
  { tool: 'IPinfo', rating: 3, comment: 'Useful but free-tier accuracy on ISP data varies a fair bit by region.', status: REVIEW_STATUS.PENDING },
];

async function seedDemoData(toolByName) {
  const users = [];
  for (const demoUser of DEMO_USERS) {
    let user = await User.findOne({ username: demoUser.username });
    if (!user) {
      user = await User.create(demoUser);
      console.log(`  + demo user: ${user.username}`);
    }
    users.push(user);
  }

  const affectedTools = new Map();
  for (let i = 0; i < DEMO_REVIEWS.length; i += 1) {
    const reviewData = DEMO_REVIEWS[i];
    const tool = toolByName[reviewData.tool];
    const user = users[i % users.length];
    if (!tool || !user) continue;

    const existing = await Review.findOne({ user: user._id, tool: tool._id });
    if (!existing) {
      await Review.create({
        user: user._id,
        tool: tool._id,
        rating: reviewData.rating,
        comment: reviewData.comment,
        status: reviewData.status,
        moderatedBy: reviewData.status === REVIEW_STATUS.APPROVED ? users[0]._id : null,
        moderatedAt: reviewData.status === REVIEW_STATUS.APPROVED ? new Date() : null,
      });
      affectedTools.set(tool._id.toString(), tool._id);
      console.log(`  + review: ${user.username} -> ${tool.name}`);
    }
  }

  for (const toolId of affectedTools.values()) {
    await recomputeToolRatingStats(toolId);
  }
}

async function main() {
  await connectDatabase();
  console.log(`Connected to MongoDB database "${env.MONGODB_DB}"`);

  console.log('Seeding admin user...');
  const admin = await ensureAdminUser();

  console.log('Seeding categories...');
  const categoryByName = await seedCategories();

  console.log('Seeding tools...');
  const toolByName = await seedTools(categoryByName, admin);

  console.log('Seeding premium listings...');
  await seedPremiumServices(toolByName, admin);

  if (!env.IS_PRODUCTION) {
    console.log('Seeding demo users and reviews (non-production only)...');
    await seedDemoData(toolByName);
  }

  console.log('Seed complete.');
  await disconnectDatabase();
  process.exit(0);
}

main().catch((error) => {
  console.error('Seed failed:', error);
  process.exit(1);
});
