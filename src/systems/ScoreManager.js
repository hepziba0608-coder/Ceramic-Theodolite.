(function (global) {
  "use strict";

  const ns = (global.CeramicTheodolite = global.CeramicTheodolite || {});
  const PROGRESS_KEY = "ceramicTheodolite_progress_v1";

  /**
   * Tracks campaign progress, per-level best scores, and completion times.
   */
  class ScoreManager {
    constructor() {
      this.records = this._load();
    }

    _load() {
      try {
        const raw = global.localStorage && global.localStorage.getItem(PROGRESS_KEY);
        return raw ? JSON.parse(raw) : {};
      } catch (_err) {
        return {};
      }
    }

    _save() {
      try {
        if (global.localStorage) {
          global.localStorage.setItem(PROGRESS_KEY, JSON.stringify(this.records));
        }
      } catch (_err) {
        // Ignore storage errors
      }
    }

    calculateLevelScore(parTime, elapsedSeconds, thermalHits) {
      const base = 1000;
      const timeBonus = Math.max(0, Math.round((parTime - elapsedSeconds) * 18));
      const penalty = (thermalHits || 0) * 150;
      return Math.max(250, base + timeBonus - penalty);
    }

    recordCompletion(levelId, parTime, elapsedSeconds, thermalHits) {
      const score = this.calculateLevelScore(parTime, elapsedSeconds, thermalHits);
      const key = String(levelId);
      const prev = this.records[key];
      const bestScore = prev ? Math.max(prev.bestScore, score) : score;
      const bestTime = prev ? Math.min(prev.bestTime, elapsedSeconds) : elapsedSeconds;

      this.records[key] = {
        completed: true,
        bestScore,
        bestTime
      };
      this._save();

      return {
        score,
        bestScore,
        bestTime,
        isNewBest: !prev || score > prev.bestScore
      };
    }

    getLevelRecord(levelId) {
      return this.records[String(levelId)] || null;
    }

    getTotalScore() {
      return Object.values(this.records).reduce(
        (sum, rec) => sum + (rec && rec.bestScore ? rec.bestScore : 0),
        0
      );
    }

    getCompletedCount() {
      return Object.values(this.records).filter((rec) => rec && rec.completed).length;
    }
  }

  ns.ScoreManager = ScoreManager;
})(window);
