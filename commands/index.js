const { Collection } = require('discord.js');
const fs = require('fs');
const path = require('path');

/**
 * Command handler for loading and managing slash commands
 */
class CommandHandler {
    constructor(client) {
        this.client = client;
        this.commands = new Collection();
        this.loadCommands();
    }

    /**
     * Load all command files from the commands directory
     */
    loadCommands() {
        const commandsPath = __dirname;
        const commandFiles = fs.readdirSync(commandsPath)
            .filter(file => file.endsWith('.js') && file !== 'index.js');

        for (const file of commandFiles) {
            const filePath = path.join(commandsPath, file);
            try {
                const command = require(filePath);
                
                if ('data' in command && 'execute' in command) {
                    this.commands.set(command.data.name, command);
                    console.log(`✅ Loaded command: ${command.data.name}`);
                } else {
                    console.warn(`⚠️  Command ${file} is missing required "data" or "execute" property`);
                }
            } catch (error) {
                console.error(`❌ Error loading command ${file}:`, error);
            }
        }
    }

    /**
     * Handle slash command interactions
     * @param {Interaction} interaction - Discord interaction object
     */
    async handleInteraction(interaction) {
        if (!interaction.isChatInputCommand()) return;

        const command = this.commands.get(interaction.commandName);

        if (!command) {
            console.error(`No command matching ${interaction.commandName} was found.`);
            return;
        }

        try {
            await command.execute(interaction);
        } catch (error) {
            console.error(`Error executing command ${interaction.commandName}:`, error);
            
            const errorResponse = {
                content: 'There was an error while executing this command!',
                ephemeral: true
            };

            if (interaction.replied || interaction.deferred) {
                await interaction.followUp(errorResponse);
            } else {
                await interaction.reply(errorResponse);
            }
        }
    }

    /**
     * Get all command data for registration
     * @returns {Array} Array of command data objects
     */
    getCommandData() {
        return Array.from(this.commands.values()).map(command => command.data.toJSON());
    }

    /**
     * Get command by name
     * @param {string} name - Command name
     * @returns {Object|null} Command object or null if not found
     */
    getCommand(name) {
        return this.commands.get(name) || null;
    }

    /**
     * Get all command names
     * @returns {Array} Array of command names
     */
    getCommandNames() {
        return Array.from(this.commands.keys());
    }

    /**
     * Reload a specific command
     * @param {string} commandName - Name of the command to reload
     * @returns {boolean} True if successfully reloaded
     */
    reloadCommand(commandName) {
        try {
            const command = this.commands.get(commandName);
            if (!command) return false;

            // Delete from require cache
            const commandPath = path.join(__dirname, `${commandName}.js`);
            delete require.cache[require.resolve(commandPath)];

            // Reload the command
            const newCommand = require(commandPath);
            this.commands.set(newCommand.data.name, newCommand);
            
            console.log(`🔄 Reloaded command: ${commandName}`);
            return true;
        } catch (error) {
            console.error(`❌ Error reloading command ${commandName}:`, error);
            return false;
        }
    }
}

module.exports = CommandHandler;
