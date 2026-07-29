const RevisionItem = require('../models/RevisionItem');
const questionsDB = require('../data/questions');

// Pure function for SM-2
function updateSM2(item, quality) {
  let { interval, easeFactor, repetitions } = item;

  if (quality < 3) {
    repetitions = 0;
    interval = 1;
  } else {
    if (repetitions === 0) interval = 1;
    else if (repetitions === 1) interval = 6;
    else interval = Math.round(interval * easeFactor);

    easeFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
    easeFactor = Math.max(1.3, easeFactor);
    repetitions++;
  }

  const nextReviewDate = new Date();
  nextReviewDate.setDate(nextReviewDate.getDate() + interval);

  return { interval, easeFactor, repetitions, nextReviewDate };
}

exports.updateSM2 = updateSM2;

exports.getQueue = async (req, res) => {
  try {
    const { userId } = req.params;
    const today = new Date();
    
    const items = await RevisionItem.find({ 
      userId, 
      nextReviewDate: { $lte: today } 
    }).sort({ nextReviewDate: 1 });

    // Enrich with question text
    const enrichedItems = items.map(item => {
      let qText = 'Question text unavailable';
      const topicQuestions = questionsDB[item.topic];
      if (topicQuestions) {
        const qObj = topicQuestions.find(q => q.id === item.questionId);
        if (qObj) qText = qObj.question;
      }
      return {
        ...item.toObject(),
        questionText: qText,
        conceptName: item.conceptId // simplifying concept name to ID since ID is readable
      };
    });

    res.json({ dueCount: enrichedItems.length, items: enrichedItems });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error fetching revision queue' });
  }
};

exports.completeReview = async (req, res) => {
  try {
    const { revisionItemId, score, confidenceRating } = req.body;
    const item = await RevisionItem.findById(revisionItemId);
    
    if (!item) return res.status(404).json({ error: 'Revision item not found' });

    // Compute quality from 0 to 5
    // score is 0 or 1. confidence is 1 to 5.
    let quality = 0;
    if (score === 0) quality = 0;
    else {
      if (confidenceRating <= 2) quality = 3;
      else if (confidenceRating <= 4) quality = 4;
      else quality = 5;
    }

    const sm2Result = updateSM2(item, quality);

    item.interval = sm2Result.interval;
    item.easeFactor = sm2Result.easeFactor;
    item.repetitions = sm2Result.repetitions;
    item.nextReviewDate = sm2Result.nextReviewDate;
    item.lastReviewDate = new Date();
    item.lastScore = score;

    await item.save();

    res.json({ nextReviewDate: item.nextReviewDate });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error completing review' });
  }
};

exports.getForecast = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const today = new Date();
    today.setHours(0,0,0,0);
    const fourteenDaysFromNow = new Date(today);
    fourteenDaysFromNow.setDate(fourteenDaysFromNow.getDate() + 14);

    const items = await RevisionItem.find({
      userId,
      nextReviewDate: { $gte: today, $lte: fourteenDaysFromNow }
    });

    const forecastMap = {};
    for (let i = 0; i < 14; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() + i);
      const dateStr = d.toISOString().split('T')[0];
      forecastMap[dateStr] = 0;
    }

    items.forEach(item => {
      const dateStr = item.nextReviewDate.toISOString().split('T')[0];
      if (forecastMap[dateStr] !== undefined) {
        forecastMap[dateStr]++;
      }
    });

    const forecast = Object.keys(forecastMap).map(date => ({
      date,
      count: forecastMap[date]
    })).sort((a, b) => new Date(a.date) - new Date(b.date));

    res.json(forecast);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error fetching forecast' });
  }
};
