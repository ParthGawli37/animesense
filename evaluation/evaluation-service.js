import { ChromeLocalStorageEngine } from '../storage/chrome-local-storage.js';
import { generateUniqueId } from '../utils/id-generator.js';
const STORAGE_KEYS_EVAL = {
  SESSIONS: 'animesense_eval_sessions',
  FEEDBACK: 'animesense_eval_feedback',
  ACTIVE_SESSION: 'animesense_eval_active_session'
};
export class EvaluationService {
  constructor(engine) {
    this.engine = engine || new ChromeLocalStorageEngine();
  }

  /**
   * Starts a new evaluation session upon recommendation generation.
   */
  async createSession(recommendations, profileConfidence, activeFeaturesCount) {
    const sessionId = generateUniqueId('sess');
    const now = Date.now();
    const sessionItems = recommendations.map((rec, index) => ({
      animeId: rec.anime.id,
      rank: index + 1,
      finalScore: rec.breakdown.totalScore,
      personalScore: rec.breakdown.personalScore,
      scoreBreakdown: rec.breakdown,
      viewedDetails: false,
      copiedTitle: false,
      markedComplete: false
    }));
    const session = {
      id: sessionId,
      startedAt: now,
      profileConfidence,
      activeFeaturesCount,
      recommendations: sessionItems
    };

    // Save active session
    await this.engine.set(STORAGE_KEYS_EVAL.ACTIVE_SESSION, session);

    // Append to historical sessions (max 50 sessions stored)
    const sessions = (await this.engine.get(STORAGE_KEYS_EVAL.SESSIONS)) || [];
    sessions.push(session);
    const trimmed = sessions.slice(-50);
    await this.engine.set(STORAGE_KEYS_EVAL.SESSIONS, trimmed);
    return session;
  }
  async getActiveSession() {
    return this.engine.get(STORAGE_KEYS_EVAL.ACTIVE_SESSION);
  }

  /**
   * Records explicit user feedback (USEFUL, NOT_FOR_ME, MAYBE_LATER).
   * CRITICAL: Does NOT modify or pollute the core UserTasteProfile!
   */
  async recordFeedback(animeId, feedbackType, notes) {
    const session = await this.getActiveSession();
    const item = session?.recommendations.find(r => r.animeId === animeId);
    const rank = item ? item.rank : 1;
    const finalScore = item ? item.finalScore : 0.5;
    const personalScore = item ? item.personalScore : 0.5;
    const scoreBreakdown = item ? item.scoreBreakdown : {};
    const profileConfidence = session ? session.profileConfidence : 'NONE';
    const now = Date.now();
    const feedbackEntry = {
      id: generateUniqueId('fb'),
      sessionId: session?.id || 'manual',
      animeId,
      feedback: feedbackType,
      rank,
      finalScore,
      personalScore,
      scoreBreakdown,
      profileConfidence,
      timestamp: now,
      notes
    };

    // Update item in active session and historical sessions
    if (session && item) {
      item.feedback = feedbackType;
      item.feedbackTimestamp = now;
      await this.engine.set(STORAGE_KEYS_EVAL.ACTIVE_SESSION, session);
      const sessions = (await this.engine.get(STORAGE_KEYS_EVAL.SESSIONS)) || [];
      const sessIdx = sessions.findIndex(s => s.id === session.id);
      if (sessIdx >= 0) {
        sessions[sessIdx] = session;
        await this.engine.set(STORAGE_KEYS_EVAL.SESSIONS, sessions);
      }
    }

    // Append to evaluation feedback log
    const feedbackList = (await this.engine.get(STORAGE_KEYS_EVAL.FEEDBACK)) || [];
    feedbackList.push(feedbackEntry);
    const trimmed = feedbackList.slice(-200);
    await this.engine.set(STORAGE_KEYS_EVAL.FEEDBACK, trimmed);
    return feedbackEntry;
  }

  /**
   * Tracks user funnel actions within the active session.
   */
  async trackSessionAction(animeId, action) {
    const session = await this.getActiveSession();
    if (!session) return;
    const item = session.recommendations.find(r => r.animeId === animeId);
    if (!item) return;
    if (action === 'VIEW_DETAILS') item.viewedDetails = true;
    if (action === 'COPY_TITLE') item.copiedTitle = true;
    if (action === 'MARK_COMPLETE') item.markedComplete = true;
    await this.engine.set(STORAGE_KEYS_EVAL.ACTIVE_SESSION, session);
    const sessions = (await this.engine.get(STORAGE_KEYS_EVAL.SESSIONS)) || [];
    const sessIdx = sessions.findIndex(s => s.id === session.id);
    if (sessIdx >= 0) {
      sessions[sessIdx] = session;
      await this.engine.set(STORAGE_KEYS_EVAL.SESSIONS, sessions);
    }
  }

  /**
   * Computes comprehensive evaluation metrics broken down by rank position.
   */
  async getEvaluationMetricsSummary() {
    const sessions = (await this.engine.get(STORAGE_KEYS_EVAL.SESSIONS)) || [];
    const feedbackList = (await this.engine.get(STORAGE_KEYS_EVAL.FEEDBACK)) || [];
    let totalServed = 0;
    let totalDetails = 0;
    let totalCopied = 0;
    let totalCompleted = 0;
    let usefulCount = 0;
    let notForMeCount = 0;
    let maybeLaterCount = 0;
    const rankSuccess = {
      top1: {
        total: 0,
        successes: 0
      },
      top3: {
        total: 0,
        successes: 0
      },
      top5: {
        total: 0,
        successes: 0
      },
      top10: {
        total: 0,
        successes: 0
      }
    };
    let totalRankSum = 0;
    let interactionsCount = 0;
    for (const sess of sessions) {
      for (const item of sess.recommendations) {
        totalServed++;
        if (item.viewedDetails) totalDetails++;
        if (item.copiedTitle) totalCopied++;
        if (item.markedComplete) totalCompleted++;
        const isSuccess = item.feedback === 'USEFUL' || item.copiedTitle || item.markedComplete;
        if (item.viewedDetails || item.copiedTitle || item.markedComplete || item.feedback) {
          totalRankSum += item.rank;
          interactionsCount++;
        }

        // Rank breakdown
        if (item.rank === 1) {
          rankSuccess.top1.total++;
          if (isSuccess) rankSuccess.top1.successes++;
        }
        if (item.rank <= 3) {
          rankSuccess.top3.total++;
          if (isSuccess) rankSuccess.top3.successes++;
        }
        if (item.rank <= 5) {
          rankSuccess.top5.total++;
          if (isSuccess) rankSuccess.top5.successes++;
        }
        if (item.rank <= 10) {
          rankSuccess.top10.total++;
          if (isSuccess) rankSuccess.top10.successes++;
        }
      }
    }
    for (const fb of feedbackList) {
      if (fb.feedback === 'USEFUL') usefulCount++;
      if (fb.feedback === 'NOT_FOR_ME') notForMeCount++;
      if (fb.feedback === 'MAYBE_LATER') maybeLaterCount++;
    }
    const overallSuccessRate = totalServed > 0 ? Number(((usefulCount + totalCopied + totalCompleted) / totalServed).toFixed(3)) : 0;
    const top1Rate = rankSuccess.top1.total > 0 ? rankSuccess.top1.successes / rankSuccess.top1.total : 0;
    const top3Rate = rankSuccess.top3.total > 0 ? rankSuccess.top3.successes / rankSuccess.top3.total : 0;
    const top5Rate = rankSuccess.top5.total > 0 ? rankSuccess.top5.successes / rankSuccess.top5.total : 0;
    const top10Rate = rankSuccess.top10.total > 0 ? rankSuccess.top10.successes / rankSuccess.top10.total : 0;
    const avgRank = interactionsCount > 0 ? Number((totalRankSum / interactionsCount).toFixed(1)) : 0;
    return {
      totalSessions: sessions.length,
      totalRecommendationsServed: totalServed,
      totalDetailsViewed: totalDetails,
      totalTitlesCopied: totalCopied,
      totalMarkedComplete: totalCompleted,
      feedbackCounts: {
        useful: usefulCount,
        notForMe: notForMeCount,
        maybeLater: maybeLaterCount,
        totalFeedback: feedbackList.length
      },
      successRates: {
        overall: overallSuccessRate,
        top1: Number(top1Rate.toFixed(3)),
        top3: Number(top3Rate.toFixed(3)),
        top5: Number(top5Rate.toFixed(3)),
        top10: Number(top10Rate.toFixed(3))
      },
      averageRankBeforeInteraction: avgRank,
      funnelConversion: {
        exposureToEngagement: totalServed > 0 ? Number((totalDetails / totalServed).toFixed(3)) : 0,
        engagementToIntent: totalDetails > 0 ? Number((totalCopied / totalDetails).toFixed(3)) : 0,
        intentToCommitment: totalCopied > 0 ? Number((totalCompleted / totalCopied).toFixed(3)) : 0
      }
    };
  }

  /**
   * Exports all evaluation logs for manual offline review.
   */
  async exportEvaluationData() {
    const sessions = (await this.engine.get(STORAGE_KEYS_EVAL.SESSIONS)) || [];
    const feedback = (await this.engine.get(STORAGE_KEYS_EVAL.FEEDBACK)) || [];
    const metrics = await this.getEvaluationMetricsSummary();
    const dump = {
      version: '0.9.0',
      exportedAt: new Date().toISOString(),
      evaluationMetrics: metrics,
      sessions,
      feedback
    };
    return JSON.stringify(dump, null, 2);
  }
  async clearEvaluationData() {
    await this.engine.remove(STORAGE_KEYS_EVAL.SESSIONS);
    await this.engine.remove(STORAGE_KEYS_EVAL.FEEDBACK);
    await this.engine.remove(STORAGE_KEYS_EVAL.ACTIVE_SESSION);
  }
}