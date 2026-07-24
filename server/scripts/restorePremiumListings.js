import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { env } from '../config/env.js';
import { Tool } from '../models/Tool.js';
import { PremiumService } from '../models/PremiumService.js';
import { User } from '../models/User.js';
import { PREMIUM_TOOL_NAMES } from './seedData.js';

async function main() {
  await connectDatabase();
  console.log(`Connected to MongoDB database "${env.MONGODB_DB}"`);

  const admin = await User.findOne({ role: 'admin' });
  if (!admin) throw new Error('No admin user found');

  const planNames = ['Featured', 'Sponsored', 'Verified Partner'];
  let priority = PREMIUM_TOOL_NAMES.length;

  for (const toolName of PREMIUM_TOOL_NAMES) {
    const tool = await Tool.findOne({ name: toolName });
    if (!tool) {
      console.log(`  ! tool not found: ${toolName}`);
      priority -= 1;
      continue;
    }

    const existing = await PremiumService.findOne({ tool: tool._id });
    if (!existing) {
      await PremiumService.create({
        tool: tool._id,
        planName: planNames[priority % planNames.length],
        priority,
        createdBy: admin._id,
      });
      await Tool.updateOne({ _id: tool._id }, { $set: { isPremiumListing: true } });
      console.log(`  + premium listing: ${tool.name}`);
    } else {
      console.log(`  = already premium: ${tool.name}`);
    }
    priority -= 1;
  }

  const finalList = await PremiumService.find({}).populate('tool', 'name');
  console.log('Premium listings now:', finalList.map((p) => p.tool?.name));

  await disconnectDatabase();
  process.exit(0);
}

main().catch((error) => {
  console.error('restorePremiumListings failed:', error);
  process.exit(1);
});
