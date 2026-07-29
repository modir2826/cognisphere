const Session = require('../models/Session');
const User = require('../models/User');

exports.startSession = async (req, res) => {
  try {
    const { topic } = req.body;
    const session = new Session({
      userId: req.user.userId,
      topic,
      startTime: Date.now()
    });
    await session.save();
    res.status(201).json({ sessionId: session._id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error starting session' });
  }
};

exports.logBehavior = async (req, res) => {
  try {
    const { sessionId, snapshot } = req.body;
    // snapshot: { timestamp, typingSpeed, pauseDuration, backspaceCount, correctionBursts, tabSwitches }
    
    await Session.findByIdAndUpdate(sessionId, {
      $push: { behavioralLog: snapshot }
    });

    res.status(200).json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error logging behavior' });
  }
};

exports.endSession = async (req, res) => {
  try {
    const { sessionId } = req.body;
    
    const session = await Session.findById(sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    session.endTime = Date.now();
    await session.save();

    // Compute baseline stats if this is the first session (or just update them)
    const user = await User.findById(req.user.userId);
    
    if (session.behavioralLog && session.behavioralLog.length > 0) {
      const totalSnaps = session.behavioralLog.length;
      let totalTyping = 0, totalPause = 0, totalBackspace = 0;

      session.behavioralLog.forEach(snap => {
        totalTyping += (snap.typingSpeed || 0);
        totalPause += (snap.pauseDuration || 0);
        totalBackspace += (snap.backspaceCount || 0);
      });

      const avgTyping = totalTyping / totalSnaps;
      const avgPause = totalPause / totalSnaps;
      const avgBackspace = totalBackspace / totalSnaps;

      // Update baseline if not set, or average it out (simplistic implementation for MVP)
      const currentProfile = user.cognitiveProfile || {};
      
      user.cognitiveProfile = {
        baselineTypingSpeed: currentProfile.baselineTypingSpeed ? (currentProfile.baselineTypingSpeed + avgTyping) / 2 : avgTyping,
        averagePauseMs: currentProfile.averagePauseMs ? (currentProfile.averagePauseMs + avgPause) / 2 : avgPause,
        averageBackspaceRate: currentProfile.averageBackspaceRate ? (currentProfile.averageBackspaceRate + avgBackspace) / 2 : avgBackspace
      };

      await user.save();
    }

    res.status(200).json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error ending session' });
  }
};

exports.getHistory = async (req, res) => {
  try {
    const { userId } = req.params;
    const sessions = await Session.find({ userId })
      .sort({ startTime: -1 })
      .limit(10)
      .select('topic startTime endTime behavioralLog');

    const history = sessions.map(s => ({
      sessionId: s._id,
      topic: s.topic,
      startTime: s.startTime,
      endTime: s.endTime,
      snapshotCount: s.behavioralLog ? s.behavioralLog.length : 0
    }));

    res.json(history);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error getting session history' });
  }
};

exports.getReplay = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const session = await Session.findById(sessionId);
    if (!session) return res.status(404).json({ error: 'Session not found' });

    res.json(session.behavioralLog || []);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error getting session replay' });
  }
};
