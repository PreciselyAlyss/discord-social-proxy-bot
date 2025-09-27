const { URL } = require('url');
const config = require('./config.json');

/**
 * LinkProcessor class handles detection and conversion of social media URLs
 */
class LinkProcessor {
    constructor() {
        this.platforms = config.platforms;
        this.urlRegex = /https?:\/\/(?:www\.)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(?:\/[^\s]*)?/g;
    }

    /**
     * Extract all URLs from a message content
     * @param {string} content - The message content to scan
     * @returns {string[]} Array of found URLs
     */
    extractUrls(content) {
        const urls = content.match(this.urlRegex) || [];
        return urls.filter(url => this.isValidUrl(url));
    }

    /**
     * Validate if a string is a proper URL
     * @param {string} urlString - URL to validate
     * @returns {boolean} True if valid URL
     */
    isValidUrl(urlString) {
        try {
            new URL(urlString);
            return true;
        } catch (error) {
            return false;
        }
    }

    /**
     * Check if a URL belongs to a supported social media platform
     * @param {string} urlString - URL to check
     * @returns {Object|null} Platform config if supported, null otherwise
     */
    getSupportedPlatform(urlString) {
        try {
            const url = new URL(urlString);
            const hostname = url.hostname.toLowerCase();

            for (const [platformName, platformConfig] of Object.entries(this.platforms)) {
                if (!platformConfig.enabled) continue;

                const isSupported = platformConfig.domains.some(domain => {
                    return hostname === domain || hostname.endsWith('.' + domain);
                });

                if (isSupported) {
                    return { name: platformName, config: platformConfig };
                }
            }
        } catch (error) {
            console.error('Error parsing URL:', error);
        }
        return null;
    }

    /**
     * Convert a social media URL to its proxy equivalent
     * @param {string} originalUrl - Original social media URL
     * @returns {string|null} Converted proxy URL or null if not convertible
     */
    convertUrl(originalUrl) {
        const platform = this.getSupportedPlatform(originalUrl);
        if (!platform) return null;

        try {
            const url = new URL(originalUrl);
            const proxyUrl = new URL(originalUrl);
            
            // Replace the hostname with the proxy domain
            proxyUrl.hostname = platform.config.proxyDomain;
            
            // Ensure HTTPS protocol
            proxyUrl.protocol = 'https:';

            return proxyUrl.toString();
        } catch (error) {
            console.error('Error converting URL:', error);
            return null;
        }
    }

    /**
     * Process a message and return converted URLs
     * @param {string} content - Message content to process
     * @returns {Object} Processing result with original and converted URLs
     */
    processMessage(content) {
        const urls = this.extractUrls(content);
        const conversions = [];

        for (const url of urls) {
            const convertedUrl = this.convertUrl(url);
            if (convertedUrl && convertedUrl !== url) {
                conversions.push({
                    original: url,
                    converted: convertedUrl,
                    platform: this.getSupportedPlatform(url)?.name
                });
            }
        }

        return {
            hasConversions: conversions.length > 0,
            conversions,
            totalUrls: urls.length,
            convertedCount: conversions.length
        };
    }

    /**
     * Format converted URLs into a Discord message
     * @param {Array} conversions - Array of conversion objects
     * @returns {string} Formatted message for Discord
     */
    formatResponse(conversions) {
        if (conversions.length === 0) return '';

        const template = config.messages.responseTemplate;
        const convertedUrls = conversions.map(conv => conv.converted);
        
        return `${template}\n${convertedUrls.join('\n')}`;
    }

    /**
     * Get platform statistics
     * @returns {Object} Statistics about enabled platforms
     */
    getStats() {
        const enabledPlatforms = Object.entries(this.platforms)
            .filter(([_, config]) => config.enabled)
            .map(([name, _]) => name);

        return {
            totalPlatforms: Object.keys(this.platforms).length,
            enabledPlatforms: enabledPlatforms.length,
            platforms: enabledPlatforms
        };
    }

    /**
     * Check if a specific platform is enabled
     * @param {string} platformName - Name of the platform to check
     * @returns {boolean} True if platform is enabled
     */
    isPlatformEnabled(platformName) {
        return this.platforms[platformName]?.enabled || false;
    }

    /**
     * Enable or disable a platform
     * @param {string} platformName - Name of the platform
     * @param {boolean} enabled - Whether to enable or disable
     * @returns {boolean} True if successful
     */
    setPlatformEnabled(platformName, enabled) {
        if (this.platforms[platformName]) {
            this.platforms[platformName].enabled = enabled;
            return true;
        }
        return false;
    }
}

module.exports = LinkProcessor;
