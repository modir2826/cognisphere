const questionsBank = require('../data/questions');
const QuizAttempt = require('../models/QuizAttempt');

exports.startQuiz = async (req, res) => {
  try {
    const { topic } = req.query;
    if (!topic || !questionsBank[topic]) {
      return res.status(400).json({ error: 'Invalid or missing topic' });
    }

    const allQuestions = questionsBank[topic];
    
    // Select 5 random questions
    const shuffled = [...allQuestions].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, 5);

    // Strip answers before sending to client
    const safeQuestions = selected.map(q => ({
      id: q.id,
      topic: q.topic,
      type: q.type,
      question: q.question,
      options: q.options,
      difficulty: q.difficulty
    }));

    res.json(safeQuestions);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error starting quiz' });
  }
};

exports.submitQuiz = async (req, res) => {
  try {
    const { sessionId, topic, attemptData } = req.body;
    // attemptData is an array of objects: { questionId, studentAnswer, confidenceRating, responseTimeMs }

    if (!questionsBank[topic]) {
      return res.status(400).json({ error: 'Invalid topic' });
    }

    const allQuestions = questionsBank[topic];
    let score = 0;
    let fakeUnderstandingFlags = 0;
    let totalConfidence = 0;
    let totalResponseTimeMs = 0;

    const processedQuestions = attemptData.map(attempt => {
      const q = allQuestions.find(x => x.id === attempt.questionId);
      const isCorrect = q.correctAnswer === attempt.studentAnswer;
      
      if (isCorrect) score++;
      
      const flaggedFakeUnderstanding = attempt.confidenceRating >= 4 && !isCorrect;
      if (flaggedFakeUnderstanding) fakeUnderstandingFlags++;

      totalConfidence += attempt.confidenceRating;
      totalResponseTimeMs += attempt.responseTimeMs;

      return {
        questionId: q.id,
        questionText: q.question,
        options: q.options,
        correctAnswer: q.correctAnswer,
        studentAnswer: attempt.studentAnswer,
        isCorrect,
        confidenceRating: attempt.confidenceRating,
        responseTimeMs: attempt.responseTimeMs,
        flaggedFakeUnderstanding
      };
    });

    const totalQuestions = attemptData.length;
    const averageConfidence = totalConfidence / totalQuestions;
    const averageResponseTimeMs = totalResponseTimeMs / totalQuestions;

    const quizAttempt = new QuizAttempt({
      userId: req.user.userId,
      sessionId,
      topic,
      questions: processedQuestions,
      score,
      totalQuestions,
      averageConfidence
    });

    await quizAttempt.save();

    // Asynchronously call ML batch prediction
    const axios = require('axios');
    axios.post(`http://localhost:${process.env.PORT || 5000}/api/cognitive/predict-batch`, 
      { sessionId }, 
      { headers: { Authorization: req.header('Authorization') } }
    ).catch(err => console.error('Async batch predict failed:', err.message));

    // Auto-schedule spaced repetition
    const RevisionItem = require('../models/RevisionItem');
    const { updateSM2 } = require('./revisionController');
    const conceptGraph = require('../data/conceptDependencies');
    
    // Find concept ids by matching topic + difficulty
    processedQuestions.forEach(async (q) => {
      const diff = q.difficulty || 'medium';
      const conceptNode = conceptGraph.nodes.find(n => n.topic === topic && n.difficulty === diff);
      
      if (conceptNode) {
        let revisionItem = await RevisionItem.findOne({ userId: req.user.userId, questionId: q.id });
        
        let quality = 0;
        if (q.isCorrect) {
          if (q.confidenceRating <= 2) quality = 3;
          else if (q.confidenceRating <= 4) quality = 4;
          else quality = 5;
        }

        if (!revisionItem) {
          revisionItem = new RevisionItem({
            userId: req.user.userId,
            conceptId: conceptNode.id,
            topic,
            questionId: q.id,
            nextReviewDate: new Date() // will be updated by SM2
          });
        }

        const sm2Result = updateSM2(revisionItem, quality);
        
        revisionItem.interval = sm2Result.interval;
        revisionItem.easeFactor = sm2Result.easeFactor;
        revisionItem.repetitions = sm2Result.repetitions;
        revisionItem.nextReviewDate = sm2Result.nextReviewDate;
        revisionItem.lastReviewDate = new Date();
        revisionItem.lastScore = q.isCorrect ? 1 : 0;

        await revisionItem.save();
      }
    });

    res.status(201).json({
      score,
      total: totalQuestions,
      percentage: (score / totalQuestions) * 100,
      averageConfidence,
      averageResponseTimeMs,
      fakeUnderstandingFlags,
      breakdown: processedQuestions
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error submitting quiz' });
  }
};

// Extremely simple warmup questions for cognitive readiness evaluation
const WARMUP_BANK = [
  { id: 'w1', question: 'Solve: 15 * 4', options: ['45', '60', '50', '55'], answer: '60', type: 'math' },
  { id: 'w2', question: 'What is the next number: 2, 4, 8, 16, ?', options: ['24', '32', '30', '64'], answer: '32', type: 'pattern' },
  { id: 'w3', question: 'Which word is the odd one out?', options: ['Apple', 'Banana', 'Carrot', 'Mango'], answer: 'Carrot', type: 'logic' }
];

exports.getWarmup = (req, res) => {
  // Randomly select 2 questions
  const shuffled = [...WARMUP_BANK].sort(() => 0.5 - Math.random());
  const selected = shuffled.slice(0, 2);
  
  // Exclude answer for client
  const clientQuestions = selected.map(q => ({
    id: q.id,
    question: q.question,
    options: q.options,
    type: q.type
  }));

  res.json(clientQuestions);
};

exports.submitWarmup = async (req, res) => {
  try {
    const { answers, responseTimes, sessionId } = req.body;
    let correctCount = 0;
    let totalTime = 0;

    answers.forEach(a => {
      const dbQ = WARMUP_BANK.find(q => q.id === a.questionId);
      if (dbQ && dbQ.answer === a.selectedOption) correctCount++;
    });

    responseTimes.forEach(rt => totalTime += rt);
    const avgResponseTime = responseTimes.length > 0 ? totalTime / responseTimes.length : 0;

    let baselineState = 'Clear Understanding';
    
    if (correctCount === 0 && avgResponseTime > 8000) baselineState = 'Fatigue';
    else if (correctCount === 0 && avgResponseTime < 3000) baselineState = 'Guessing';
    else if (correctCount > 0 && avgResponseTime > 10000) baselineState = 'Confusion';
    
    if (sessionId) {
      const Session = require('../models/Session');
      const session = await Session.findById(sessionId);
      if (session) {
        session.behavioralLog.push({
          timestamp: Date.now(),
          event: 'warmup_baseline',
          cognitiveState: { state: baselineState, confidence: 0.8 },
          typingSpeed: 0,
          pauseDuration: avgResponseTime,
          errorCorrections: 0
        });
        await session.save();
      }
    }

    res.json({ baselineState, correctCount, avgResponseTime });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error submitting warmup' });
  }
};
