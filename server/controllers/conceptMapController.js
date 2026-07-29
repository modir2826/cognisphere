const conceptGraph = require('../data/conceptDependencies');
const QuizAttempt = require('../models/QuizAttempt');

exports.getConceptMap = async (req, res) => {
  try {
    const userId = req.user.userId;
    const attempts = await QuizAttempt.find({ userId });

    // Map questions to topics
    // In our system, a topic has questions. But how do we map questions to specific nodes?
    // Let's assume we map by topic string matching or difficulty proxy.
    // For simplicity, we aggregate scores by topic, and if a node's difficulty is 'easy', it gets easy question scores.
    // Actually, let's look for matching tags or just use the topic wide score if we don't have exact concept tags in questions.
    // Wait, the prompt says "match by topic + difficulty" for spaced repetition.
    // Let's use topic + difficulty for concept mastery too.
    
    const stats = {};
    attempts.forEach(a => {
      a.questions.forEach(q => {
        // Assume q has difficulty. If not, fallback.
        const diff = q.difficulty || 'medium';
        const key = `${a.topic}-${diff}`;
        if (!stats[key]) stats[key] = { correct: 0, total: 0 };
        stats[key].total += 1;
        if (q.isCorrect) stats[key].correct += 1;
      });
    });

    const enrichedNodes = conceptGraph.nodes.map(node => {
      const key = `${node.topic}-${node.difficulty}`;
      let attempted = false;
      let mastered = false;
      let avgScore = 0;
      let recommendRevision = false;

      if (stats[key]) {
        attempted = true;
        avgScore = (stats[key].correct / stats[key].total) * 100;
        if (avgScore >= 75) {
          mastered = true;
        } else {
          recommendRevision = true;
        }
      }

      return {
        ...node,
        attempted,
        mastered,
        avgScore,
        recommendRevision
      };
    });

    res.json({ nodes: enrichedNodes, edges: conceptGraph.edges });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error fetching concept map' });
  }
};

exports.getPrerequisites = async (req, res) => {
  try {
    const { conceptId } = req.params;
    
    // Find all ancestors via BFS
    const ancestors = new Set();
    let queue = [conceptId];
    
    while (queue.length > 0) {
      const current = queue.shift();
      const parents = conceptGraph.edges.filter(e => e.target === current).map(e => e.source);
      parents.forEach(p => {
        if (!ancestors.has(p)) {
          ancestors.add(p);
          queue.push(p);
        }
      });
    }

    // Return the ancestors array with mastery logic (simplified for this endpoint as per prompt)
    // Actually, prompt says "Returns all ancestor nodes... Includes mastery status for each."
    // Let's reuse the logic
    const userId = req.user.userId;
    const attempts = await QuizAttempt.find({ userId });
    const stats = {};
    attempts.forEach(a => {
      a.questions.forEach(q => {
        const diff = q.difficulty || 'medium';
        const key = `${a.topic}-${diff}`;
        if (!stats[key]) stats[key] = { correct: 0, total: 0 };
        stats[key].total += 1;
        if (q.isCorrect) stats[key].correct += 1;
      });
    });

    const ancestorNodes = conceptGraph.nodes.filter(n => ancestors.has(n.id)).map(node => {
      const key = `${node.topic}-${node.difficulty}`;
      let mastered = false;
      if (stats[key]) {
        const avgScore = (stats[key].correct / stats[key].total) * 100;
        if (avgScore >= 75) mastered = true;
      }
      return { ...node, mastered };
    });

    res.json(ancestorNodes);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error fetching prerequisites' });
  }
};
