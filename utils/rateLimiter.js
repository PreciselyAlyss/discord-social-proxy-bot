const config = require('../config.json');

/**
 * Rate limiter to prevent spam and abuse
 */
class RateLimiter {
    constructor() {
        this.userLimits = new Map(); // userId -> { count, resetTime }
        this.globalLimits = new Map(); // 'global' -> { count, resetTime }
        this.config = config.features.rateLimiting;
        
        // Clean up expired entries every 5 minutes
        setInterval(() => this.cleanup(), 5 * 60 * 1000);
    }

    /**
     * Check if a user is rate limited
     * @param {string} userId - Discord user ID
     * @returns {boolean} True if rate limited
     */
    isRateLimited(userId) {
        if (!this.config.enabled) return false;

        const now = Date.now();
        const oneMinute = 60 * 1000;

        // Check user-specific rate limit
        const userLimit = this.userLimits.get(userId);
        if (userLimit) {
            if (now < userLimit.resetTime) {
                if (userLimit.count >= this.config.maxResponsesPerUser) {
                    return true;
                }
            } else {
                // Reset expired limit
                this.userLimits.delete(userId);
            }
        }

        // Check global rate limit
        const globalLimit = this.globalLimits.get('global');
        if (globalLimit) {
            if (now < globalLimit.resetTime) {
                if (globalLimit.count >= this.config.maxResponsesPerMinute) {
                    return true;
                }
            } else {
                // Reset expired limit
                this.globalLimits.delete('global');
            }
        }

        return false;
    }

    /**
     * Record a usage for rate limiting
     * @param {string} userId - Discord user ID
     */
    recordUsage(userId) {
        if (!this.config.enabled) return;

        const now = Date.now();
        const oneMinute = 60 * 1000;

        // Record user usage
        const userLimit = this.userLimits.get(userId);
        if (userLimit && now < userLimit.resetTime) {
            userLimit.count++;
        } else {
            this.userLimits.set(userId, {
                count: 1,
                resetTime: now + oneMinute
            });
        }

        // Record global usage
        const globalLimit = this.globalLimits.get('global');
        if (globalLimit && now < globalLimit.resetTime) {
            globalLimit.count++;
        } else {
            this.globalLimits.set('global', {
                count: 1,
                resetTime: now + oneMinute
            });
        }
    }

    /**
     * Get remaining uses for a user
     * @param {string} userId - Discord user ID
     * @returns {Object} Remaining uses and reset time
     */
    getRemainingUses(userId) {
        const now = Date.now();
        const userLimit = this.userLimits.get(userId);
        const globalLimit = this.globalLimits.get('global');

        let userRemaining = this.config.maxResponsesPerUser;
        let globalRemaining = this.config.maxResponsesPerMinute;
        let resetTime = now;

        if (userLimit && now < userLimit.resetTime) {
            userRemaining = Math.max(0, this.config.maxResponsesPerUser - userLimit.count);
            resetTime = Math.max(resetTime, userLimit.resetTime);
        }

        if (globalLimit && now < globalLimit.resetTime) {
            globalRemaining = Math.max(0, this.config.maxResponsesPerMinute - globalLimit.count);
            resetTime = Math.max(resetTime, globalLimit.resetTime);
        }

        return {
            remaining: Math.min(userRemaining, globalRemaining),
            resetTime: resetTime,
            userRemaining,
            globalRemaining
        };
    }

    /**
     * Clean up expired rate limit entries
     */
    cleanup() {
        const now = Date.now();

        // Clean up user limits
        for (const [userId, limit] of this.userLimits.entries()) {
            if (now >= limit.resetTime) {
                this.userLimits.delete(userId);
            }
        }

        // Clean up global limits
        for (const [key, limit] of this.globalLimits.entries()) {
            if (now >= limit.resetTime) {
                this.globalLimits.delete(key);
            }
        }
    }

    /**
     * Get rate limiter statistics
     * @returns {Object} Current rate limiter stats
     */
    getStats() {
        return {
            activeUsers: this.userLimits.size,
            globalLimitsActive: this.globalLimits.size,
            config: this.config
        };
    }

    /**
     * Reset rate limits for a specific user (admin function)
     * @param {string} userId - Discord user ID
     */
    resetUserLimits(userId) {
        this.userLimits.delete(userId);
    }

    /**
     * Reset all rate limits (admin function)
     */
    resetAllLimits() {
        this.userLimits.clear();
        this.globalLimits.clear();
    }
}

module.exports = RateLimiter;
