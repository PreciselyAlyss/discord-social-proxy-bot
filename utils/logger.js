/**
 * Simple logging utility with different levels
 */
class Logger {
    constructor() {
        this.levels = {
            ERROR: 0,
            WARN: 1,
            INFO: 2,
            DEBUG: 3
        };
        
        this.currentLevel = process.env.NODE_ENV === 'production' 
            ? this.levels.INFO 
            : this.levels.DEBUG;
    }

    /**
     * Format log message with timestamp and level
     * @param {string} level - Log level
     * @param {string} message - Log message
     * @param {Object} data - Additional data to log
     * @returns {string} Formatted log message
     */
    formatMessage(level, message, data = null) {
        const timestamp = new Date().toISOString();
        const baseMessage = `[${timestamp}] [${level}] ${message}`;
        
        if (data) {
            return `${baseMessage} ${JSON.stringify(data, null, 2)}`;
        }
        
        return baseMessage;
    }

    /**
     * Log error message
     * @param {string} message - Error message
     * @param {Error|Object} error - Error object or additional data
     */
    error(message, error = null) {
        if (this.currentLevel >= this.levels.ERROR) {
            const logData = error instanceof Error 
                ? { error: error.message, stack: error.stack }
                : error;
            console.error(this.formatMessage('ERROR', message, logData));
        }
    }

    /**
     * Log warning message
     * @param {string} message - Warning message
     * @param {Object} data - Additional data
     */
    warn(message, data = null) {
        if (this.currentLevel >= this.levels.WARN) {
            console.warn(this.formatMessage('WARN', message, data));
        }
    }

    /**
     * Log info message
     * @param {string} message - Info message
     * @param {Object} data - Additional data
     */
    info(message, data = null) {
        if (this.currentLevel >= this.levels.INFO) {
            console.log(this.formatMessage('INFO', message, data));
        }
    }

    /**
     * Log debug message
     * @param {string} message - Debug message
     * @param {Object} data - Additional data
     */
    debug(message, data = null) {
        if (this.currentLevel >= this.levels.DEBUG) {
            console.log(this.formatMessage('DEBUG', message, data));
        }
    }

    /**
     * Log URL conversion event
     * @param {string} userId - Discord user ID
     * @param {string} guildId - Discord guild ID
     * @param {Object} conversion - Conversion details
     */
    logConversion(userId, guildId, conversion) {
        this.info('URL Conversion', {
            userId,
            guildId,
            platform: conversion.platform,
            originalUrl: this.sanitizeUrl(conversion.original),
            convertedUrl: this.sanitizeUrl(conversion.converted)
        });
    }

    /**
     * Log rate limit event
     * @param {string} userId - Discord user ID
     * @param {string} type - Type of rate limit hit
     */
    logRateLimit(userId, type = 'user') {
        this.warn('Rate Limit Hit', {
            userId,
            type,
            timestamp: new Date().toISOString()
        });
    }

    /**
     * Log bot startup
     * @param {Object} botInfo - Bot information
     */
    logStartup(botInfo) {
        this.info('Bot Started', {
            botName: botInfo.username,
            botId: botInfo.id,
            guildCount: botInfo.guildCount,
            version: require('../package.json').version
        });
    }

    /**
     * Log error events
     * @param {Error} error - Error object
     * @param {Object} context - Additional context
     */
    logError(error, context = {}) {
        this.error('Bot Error', {
            message: error.message,
            stack: error.stack,
            context
        });
    }

    /**
     * Sanitize URL for logging (remove sensitive parameters)
     * @param {string} url - URL to sanitize
     * @returns {string} Sanitized URL
     */
    sanitizeUrl(url) {
        try {
            const urlObj = new URL(url);
            // Remove potentially sensitive query parameters
            const sensitiveParams = ['token', 'key', 'auth', 'session'];
            
            for (const param of sensitiveParams) {
                if (urlObj.searchParams.has(param)) {
                    urlObj.searchParams.set(param, '[REDACTED]');
                }
            }
            
            return urlObj.toString();
        } catch (error) {
            return url; // Return original if parsing fails
        }
    }

    /**
     * Set log level
     * @param {string} level - Log level (ERROR, WARN, INFO, DEBUG)
     */
    setLevel(level) {
        if (this.levels[level] !== undefined) {
            this.currentLevel = this.levels[level];
            this.info(`Log level set to ${level}`);
        } else {
            this.warn(`Invalid log level: ${level}`);
        }
    }
}

// Export singleton instance
module.exports = new Logger();
