require('dotenv').config();
const { Client, GatewayIntentBits, Events, PermissionFlagsBits, REST, Routes } = require('discord.js');
const LinkProcessor = require('./linkProcessor');
const RateLimiter = require('./utils/rateLimiter');
const logger = require('./utils/logger');
const CommandHandler = require('./commands');
const config = require('./config.json');

/**
 * Discord Social Media Proxy Bot
 * Automatically converts social media links to embed-friendly versions
 */
class SocialProxyBot {
    constructor() {
        // Initialize Discord client with required intents
        this.client = new Client({
            intents: [
                GatewayIntentBits.Guilds,
                GatewayIntentBits.GuildMessages,
                GatewayIntentBits.MessageContent
            ]
        });

        // Initialize components
        this.linkProcessor = new LinkProcessor();
        this.rateLimiter = new RateLimiter();
        this.commandHandler = new CommandHandler(this.client);
        
        // Bot state
        this.isReady = false;
        this.processedMessages = new Set(); // Prevent duplicate processing
        
        // Make bot instance accessible from client
        this.client.socialProxyBot = this;
        
        // Setup event handlers
        this.setupEventHandlers();
    }

    /**
     * Setup Discord client event handlers
     */
    setupEventHandlers() {
        // Bot ready event
        this.client.once(Events.ClientReady, (readyClient) => {
            this.isReady = true;
            logger.logStartup({
                username: readyClient.user.username,
                id: readyClient.user.id,
                guildCount: readyClient.guilds.cache.size
            });
            
            console.log(`✅ ${readyClient.user.tag} is online and ready!`);
            console.log(`📊 Monitoring ${readyClient.guilds.cache.size} servers`);
            console.log(`🔗 Supporting ${this.linkProcessor.getStats().enabledPlatforms} platforms`);
        });

        // Message creation event
        this.client.on(Events.MessageCreate, async (message) => {
            await this.handleMessage(message);
        });

        // Interaction (slash command) event
        this.client.on(Events.InteractionCreate, async (interaction) => {
            await this.commandHandler.handleInteraction(interaction);
        });

        // Error handling
        this.client.on(Events.Error, (error) => {
            logger.logError(error, { event: 'ClientError' });
        });

        // Warning handling
        this.client.on(Events.Warn, (warning) => {
            logger.warn('Discord Warning', { warning });
        });

        // Graceful shutdown
        process.on('SIGINT', () => this.shutdown());
        process.on('SIGTERM', () => this.shutdown());
    }

    /**
     * Handle incoming messages
     * @param {Message} message - Discord message object
     */
    async handleMessage(message) {
        try {
            // Skip if bot is not ready
            if (!this.isReady) return;

            // Skip if message is from a bot (including self)
            if (message.author.bot && config.features.ignoreBots) return;

            // Skip if message is from this bot
            if (message.author.id === this.client.user.id && config.features.ignoreSelf) return;

            // Skip if already processed (prevent duplicates)
            if (this.processedMessages.has(message.id)) return;

            // Skip if no content
            if (!message.content || message.content.trim().length === 0) return;

            // Check bot permissions
            if (!this.hasRequiredPermissions(message.channel)) {
                logger.warn('Missing permissions in channel', {
                    channelId: message.channel.id,
                    guildId: message.guild?.id
                });
                return;
            }

            // Check rate limiting
            if (this.rateLimiter.isRateLimited(message.author.id)) {
                logger.logRateLimit(message.author.id);
                
                // Optionally send rate limit message (only once per minute per user)
                const rateLimitKey = `ratelimit_${message.author.id}`;
                if (!this.processedMessages.has(rateLimitKey)) {
                    this.processedMessages.add(rateLimitKey);
                    setTimeout(() => this.processedMessages.delete(rateLimitKey), 60000);
                    
                    await this.sendRateLimitMessage(message);
                }
                return;
            }

            // Process the message for social media links
            const result = this.linkProcessor.processMessage(message.content);

            if (result.hasConversions) {
                // Mark message as processed
                this.processedMessages.add(message.id);
                
                // Record rate limit usage
                this.rateLimiter.recordUsage(message.author.id);

                // Send response with converted links
                await this.sendConversionResponse(message, result.conversions);

                // Log conversions
                for (const conversion of result.conversions) {
                    logger.logConversion(
                        message.author.id,
                        message.guild?.id || 'DM',
                        conversion
                    );
                }

                logger.debug('Message processed successfully', {
                    messageId: message.id,
                    userId: message.author.id,
                    conversions: result.convertedCount
                });
            }

        } catch (error) {
            logger.logError(error, {
                messageId: message.id,
                userId: message.author.id,
                guildId: message.guild?.id
            });
        }
    }

    /**
     * Check if bot has required permissions in a channel
     * @param {Channel} channel - Discord channel
     * @returns {boolean} True if has required permissions
     */
    hasRequiredPermissions(channel) {
        if (!channel.guild) return true; // DM channels

        const botMember = channel.guild.members.cache.get(this.client.user.id);
        if (!botMember) return false;

        const permissions = channel.permissionsFor(botMember);
        
        return permissions.has([
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.SendMessages,
            PermissionFlagsBits.ReadMessageHistory
        ]);
    }

    /**
     * Send conversion response message
     * @param {Message} originalMessage - Original message with social media links
     * @param {Array} conversions - Array of conversion objects
     */
    async sendConversionResponse(originalMessage, conversions) {
        try {
            const responseContent = this.linkProcessor.formatResponse(conversions);
            
            if (responseContent) {
                await originalMessage.reply({
                    content: responseContent,
                    allowedMentions: { repliedUser: false } // Don't ping the user
                });
            }
        } catch (error) {
            logger.logError(error, {
                context: 'sendConversionResponse',
                messageId: originalMessage.id
            });
            
            // Try to send error message if possible
            try {
                await originalMessage.reply({
                    content: config.messages.errorMessage,
                    allowedMentions: { repliedUser: false }
                });
            } catch (replyError) {
                logger.logError(replyError, {
                    context: 'sendErrorResponse',
                    messageId: originalMessage.id
                });
            }
        }
    }

    /**
     * Send rate limit message
     * @param {Message} message - Original message
     */
    async sendRateLimitMessage(message) {
        try {
            const remaining = this.rateLimiter.getRemainingUses(message.author.id);
            const resetTime = Math.ceil((remaining.resetTime - Date.now()) / 1000);
            
            await message.reply({
                content: `${config.messages.rateLimitMessage} (Reset in ${resetTime}s)`,
                allowedMentions: { repliedUser: false }
            });
        } catch (error) {
            logger.logError(error, {
                context: 'sendRateLimitMessage',
                messageId: message.id
            });
        }
    }

    /**
     * Register slash commands with Discord
     */
    async registerCommands() {
        try {
            const token = process.env.DISCORD_TOKEN;
            const clientId = this.client.user.id;
            
            if (!token || !clientId) {
                throw new Error('Missing token or client ID for command registration');
            }

            const rest = new REST().setToken(token);
            const commands = this.commandHandler.getCommandData();

            logger.info('Registering slash commands...');
            console.log('📝 Registering slash commands...');

            // Register commands globally
            await rest.put(
                Routes.applicationCommands(clientId),
                { body: commands }
            );

            console.log(`✅ Successfully registered ${commands.length} slash commands globally`);
            logger.info(`Registered ${commands.length} slash commands globally`);

        } catch (error) {
            logger.logError(error, { context: 'commandRegistration' });
            console.error('❌ Failed to register commands:', error.message);
        }
    }

    /**
     * Start the bot
     */
    async start() {
        try {
            const token = process.env.DISCORD_TOKEN;
            
            if (!token) {
                throw new Error('DISCORD_TOKEN environment variable is required');
            }

            logger.info('Starting Discord Social Media Proxy Bot...');
            console.log('🚀 Starting Discord Social Media Proxy Bot...');
            
            await this.client.login(token);
            
            // Register commands after login
            await this.registerCommands();
        } catch (error) {
            logger.logError(error, { context: 'botStartup' });
            console.error('❌ Failed to start bot:', error.message);
            process.exit(1);
        }
    }

    /**
     * Graceful shutdown
     */
    async shutdown() {
        logger.info('Shutting down bot...');
        console.log('🛑 Shutting down bot...');
        
        try {
            this.client.destroy();
            process.exit(0);
        } catch (error) {
            logger.logError(error, { context: 'shutdown' });
            process.exit(1);
        }
    }

    /**
     * Get bot statistics
     * @returns {Object} Bot statistics
     */
    getStats() {
        return {
            isReady: this.isReady,
            guildCount: this.client.guilds?.cache.size || 0,
            userCount: this.client.users?.cache.size || 0,
            processedMessages: this.processedMessages.size,
            linkProcessor: this.linkProcessor.getStats(),
            rateLimiter: this.rateLimiter.getStats(),
            uptime: this.client.uptime
        };
    }
}

// Create and start the bot
const bot = new SocialProxyBot();

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
    logger.error('Unhandled Promise Rejection', {
        reason: reason?.message || reason,
        stack: reason?.stack
    });
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
    logger.logError(error, { context: 'uncaughtException' });
    console.error('Uncaught Exception:', error);
    process.exit(1);
});

// Start the bot
bot.start();

module.exports = SocialProxyBot;
