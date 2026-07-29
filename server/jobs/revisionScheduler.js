const cron = require('node-cron');
const RevisionItem = require('../models/RevisionItem');

exports.startScheduler = () => {
  // Run every day at 08:00
  cron.schedule('0 8 * * *', async () => {
    try {
      const today = new Date();
      
      const dueItems = await RevisionItem.aggregate([
        { $match: { nextReviewDate: { $lte: today } } },
        { $group: { _id: "$userId", count: { $sum: 1 } } }
      ]);

      dueItems.forEach(userAgg => {
        console.log(`Revision check: [${userAgg._id}] has ${userAgg.count} items due`);
        // Stub for email notification
        // sendEmailNotification(userAgg._id, userAgg.count);
      });
    } catch (err) {
      console.error('Error in revisionScheduler job:', err);
    }
  });
  
  console.log('Revision scheduler started (runs at 08:00 daily).');
};
