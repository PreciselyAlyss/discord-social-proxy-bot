const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const config = require('../config.json');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('proxy-config')
        .setDescription('Configure the Social Media Proxy Bot')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
        .addSubcommand(subcommand =>
            subcommand
                .setName('status')
                .setDescription('Show current bot configuration and statistics')
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('platform')
                .setDescription('Enable or disable a specific platform')
                .addStringOption(option =>
                    option
                        .setName('name')
                        .setDescription('Platform name')
                        .setRequired(true)
                        .addChoices(
                            { name: 'TikTok', value: 'tiktok' },
                            { name: 'Twitter/X', value: 'twitter' },
                            { name: 'Instagram', value: 'instagram' },
                            { name: 'Reddit', value: 'reddit' }
                        )
                )
                .addBooleanOption(option =>
                    option
                        .setName('enabled')
                        .setDescription('Enable or disable the platform')
                        .setRequired(true)
                )
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('ratelimit')
                .setDescription('View rate limiting information')
                .addUserOption(option =>
                    option
                        .setName('user')
                        .setDescription('Check rate limit for specific user')
                        .setRequired(false)
                )
        ),

    async execute(interaction) {
        const subcommand = interaction.options.getSubcommand();

        try {
            switch (subcommand) {
                case 'status':
                    await this.handleStatus(interaction);
                    break;
                case 'platform':
                    await this.handlePlatform(interaction);
                    break;
                case 'ratelimit':
                    await this.handleRateLimit(interaction);
                    break;
                default:
                    await interaction.reply({
                        content: '❌ Unknown subcommand.',
                        ephemeral: true
                    });
            }
        } catch (error) {
            console.error('Error executing config command:', error);
            
            const errorMessage = interaction.replied || interaction.deferred
                ? { content: '❌ An error occurred while executing the command.', ephemeral: true }
                : { content: '❌ An error occurred while executing the command.', ephemeral: true };
                
            if (interaction.replied || interaction.deferred) {
                await interaction.followUp(errorMessage);
            } else {
                await interaction.reply(errorMessage);
            }
        }
    },

    async handleStatus(interaction) {
        // Get bot instance from client
        const bot = interaction.client.socialProxyBot;
        if (!bot) {
            await interaction.reply({
                content: '❌ Bot instance not found.',
                ephemeral: true
            });
            return;
        }

        const stats = bot.getStats();
        const linkProcessorStats = stats.linkProcessor;

        const embed = new EmbedBuilder()
            .setTitle('🔗 Social Media Proxy Bot Status')
            .setColor(0x00AE86)
            .addFields(
                {
                    name: '📊 Bot Statistics',
                    value: [
                        `**Status:** ${stats.isReady ? '🟢 Online' : '🔴 Offline'}`,
                        `**Servers:** ${stats.guildCount}`,
                        `**Users:** ${stats.userCount}`,
                        `**Uptime:** ${this.formatUptime(stats.uptime)}`
                    ].join('\n'),
                    inline: true
                },
                {
                    name: '🔗 Link Processing',
                    value: [
                        `**Platforms:** ${linkProcessorStats.enabledPlatforms}/${linkProcessorStats.totalPlatforms}`,
                        `**Processed Messages:** ${stats.processedMessages}`,
                        `**Active Platforms:** ${linkProcessorStats.platforms.join(', ')}`
                    ].join('\n'),
                    inline: true
                },
                {
                    name: '⏱️ Rate Limiting',
                    value: [
                        `**Status:** ${config.features.rateLimiting.enabled ? '🟢 Enabled' : '🔴 Disabled'}`,
                        `**Max per User:** ${config.features.rateLimiting.maxResponsesPerUser}/min`,
                        `**Max Global:** ${config.features.rateLimiting.maxResponsesPerMinute}/min`,
                        `**Active Users:** ${stats.rateLimiter.activeUsers}`
                    ].join('\n'),
                    inline: false
                }
            )
            .setTimestamp()
            .setFooter({
                text: `Version ${require('../package.json').version}`,
                iconURL: interaction.client.user.displayAvatarURL()
            });

        // Add platform status
        const platformStatus = [];
        for (const [name, platformConfig] of Object.entries(config.platforms)) {
            const status = platformConfig.enabled ? '🟢' : '🔴';
            const proxyDomain = platformConfig.proxyDomain;
            platformStatus.push(`${status} **${name.charAt(0).toUpperCase() + name.slice(1)}** → \`${proxyDomain}\``);
        }

        embed.addFields({
            name: '🌐 Platform Status',
            value: platformStatus.join('\n'),
            inline: false
        });

        await interaction.reply({ embeds: [embed], ephemeral: true });
    },

    async handlePlatform(interaction) {
        const platformName = interaction.options.getString('name');
        const enabled = interaction.options.getBoolean('enabled');

        // Get bot instance from client
        const bot = interaction.client.socialProxyBot;
        if (!bot) {
            await interaction.reply({
                content: '❌ Bot instance not found.',
                ephemeral: true
            });
            return;
        }

        const success = bot.linkProcessor.setPlatformEnabled(platformName, enabled);

        if (success) {
            const status = enabled ? 'enabled' : 'disabled';
            const emoji = enabled ? '🟢' : '🔴';
            
            await interaction.reply({
                content: `${emoji} **${platformName.charAt(0).toUpperCase() + platformName.slice(1)}** platform has been **${status}**.`,
                ephemeral: true
            });
        } else {
            await interaction.reply({
                content: `❌ Platform **${platformName}** not found.`,
                ephemeral: true
            });
        }
    },

    async handleRateLimit(interaction) {
        const targetUser = interaction.options.getUser('user');
        
        // Get bot instance from client
        const bot = interaction.client.socialProxyBot;
        if (!bot) {
            await interaction.reply({
                content: '❌ Bot instance not found.',
                ephemeral: true
            });
            return;
        }

        if (targetUser) {
            // Show rate limit info for specific user
            const remaining = bot.rateLimiter.getRemainingUses(targetUser.id);
            const isLimited = bot.rateLimiter.isRateLimited(targetUser.id);
            
            const embed = new EmbedBuilder()
                .setTitle(`⏱️ Rate Limit Status for ${targetUser.username}`)
                .setColor(isLimited ? 0xFF0000 : 0x00AE86)
                .addFields(
                    {
                        name: 'Current Status',
                        value: isLimited ? '🔴 Rate Limited' : '🟢 Available',
                        inline: true
                    },
                    {
                        name: 'Remaining Uses',
                        value: `${remaining.remaining}/${config.features.rateLimiting.maxResponsesPerUser}`,
                        inline: true
                    },
                    {
                        name: 'Reset Time',
                        value: remaining.resetTime > Date.now() 
                            ? `<t:${Math.floor(remaining.resetTime / 1000)}:R>`
                            : 'Now',
                        inline: true
                    }
                )
                .setThumbnail(targetUser.displayAvatarURL())
                .setTimestamp();

            await interaction.reply({ embeds: [embed], ephemeral: true });
        } else {
            // Show general rate limit statistics
            const stats = bot.rateLimiter.getStats();
            
            const embed = new EmbedBuilder()
                .setTitle('⏱️ Rate Limiting Statistics')
                .setColor(0x00AE86)
                .addFields(
                    {
                        name: 'Configuration',
                        value: [
                            `**Status:** ${stats.config.enabled ? '🟢 Enabled' : '🔴 Disabled'}`,
                            `**Max per User:** ${stats.config.maxResponsesPerUser}/minute`,
                            `**Max Global:** ${stats.config.maxResponsesPerMinute}/minute`
                        ].join('\n'),
                        inline: true
                    },
                    {
                        name: 'Current Activity',
                        value: [
                            `**Active Users:** ${stats.activeUsers}`,
                            `**Global Limits:** ${stats.globalLimitsActive}`
                        ].join('\n'),
                        inline: true
                    }
                )
                .setTimestamp();

            await interaction.reply({ embeds: [embed], ephemeral: true });
        }
    },

    formatUptime(uptime) {
        if (!uptime) return 'Unknown';
        
        const seconds = Math.floor(uptime / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);

        if (days > 0) return `${days}d ${hours % 24}h ${minutes % 60}m`;
        if (hours > 0) return `${hours}h ${minutes % 60}m`;
        if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
        return `${seconds}s`;
    }
};
