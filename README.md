# Discord Social Media Proxy Bot

A Discord bot that automatically detects social media links in messages and responds with embed-friendly proxy versions to improve user experience by allowing direct viewing without requiring logins or external clicks.

## 🌟 Features

### Core Functionality
- **Automatic Link Detection**: Monitors all messages for social media links
- **Proxy Conversion**: Converts links to embed-friendly versions
- **Multi-Platform Support**: Supports TikTok, Twitter/X, Instagram, and Reddit
- **Rate Limiting**: Prevents spam with configurable rate limits
- **Slash Commands**: Admin commands for bot configuration
- **Comprehensive Logging**: Detailed logging for monitoring and debugging

### Supported Platforms

| Platform | Original Domain | Proxy Domain | Status |
|----------|----------------|--------------|--------|
| TikTok | `tiktok.com` | `vxtiktok.com` | ✅ |
| Twitter/X | `twitter.com`, `x.com` | `vxtwitter.com` | ✅ |
| Instagram | `instagram.com` | `ddinstagram.com` | ✅ |
| Reddit | `reddit.com` | `rxddit.com` | ✅ |

## 🚀 Quick Start

### Prerequisites
- Node.js 16.9.0 or higher
- A Discord application and bot token
- Basic knowledge of Discord bot setup

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd discord-social-proxy-bot
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env
   ```
   
   Edit `.env` and add your Discord bot token:
   ```env
   DISCORD_TOKEN=your_bot_token_here
   NODE_ENV=production
   ```

4. **Configure the bot** (optional)
   
   Edit `config.json` to customize:
   - Platform settings
   - Rate limiting
   - Response messages
   - Bot behavior

5. **Start the bot**
   ```bash
   npm start
   ```

## 🔧 Configuration

### Environment Variables

| Variable | Required | Description | Default |
|----------|----------|-------------|---------|
| `DISCORD_TOKEN` | ✅ | Discord bot token | - |
| `NODE_ENV` | ❌ | Environment (development/production) | `development` |
| `BOT_PREFIX` | ❌ | Command prefix (legacy) | `!` |

### Bot Configuration (`config.json`)

#### Platform Settings
```json
{
  "platforms": {
    "tiktok": {
      "enabled": true,
      "domains": ["tiktok.com", "www.tiktok.com", "m.tiktok.com", "vm.tiktok.com"],
      "proxyDomain": "vxtiktok.com"
    }
  }
}
```

#### Rate Limiting
```json
{
  "features": {
    "rateLimiting": {
      "enabled": true,
      "maxResponsesPerMinute": 5,
      "maxResponsesPerUser": 3
    }
  }
}
```

#### Custom Messages
```json
{
  "messages": {
    "responseTemplate": "🔗 Embed-friendly links:",
    "errorMessage": "❌ Sorry, I couldn't process that link.",
    "rateLimitMessage": "⏰ Please wait before requesting more conversions."
  }
}
```

## 🎯 Usage

### Automatic Link Conversion

The bot automatically monitors messages and converts supported social media links:

**Input:**
```
Check out this cool video: https://tiktok.com/@user/video/1234567890
```

**Bot Response:**
```
🔗 Embed-friendly links:
https://vxtiktok.com/@user/video/1234567890
```

### Slash Commands

#### `/proxy-config status`
Shows current bot configuration and statistics.

#### `/proxy-config platform <name> <enabled>`
Enable or disable specific platforms.
- `name`: Platform name (tiktok, twitter, instagram, reddit)
- `enabled`: true/false

#### `/proxy-config ratelimit [user]`
View rate limiting information for all users or a specific user.

## 🔒 Permissions

### Required Bot Permissions
- `View Channels` - To see messages in channels
- `Send Messages` - To reply with converted links
- `Read Message History` - To process messages
- `Use Slash Commands` - For configuration commands

### Admin Commands
Slash commands require `Manage Server` permission by default.

## 🛠️ Development

### Project Structure
```
discord-social-proxy-bot/
├── index.js              # Main bot entry point
├── linkProcessor.js      # URL detection and conversion logic
├── config.json          # Bot configuration
├── package.json         # Dependencies and scripts
├── commands/            # Slash commands
│   ├── index.js         # Command handler
│   └── config.js        # Configuration commands
├── utils/               # Utility functions
│   ├── rateLimiter.js   # Rate limiting logic
│   └── logger.js        # Logging utility
└── README.md           # This file
```

### Development Scripts
```bash
# Start with auto-restart on changes
npm run dev

# Start normally
npm start

# Run tests (when implemented)
npm test
```

### Adding New Platforms

1. **Update `config.json`**:
   ```json
   {
     "platforms": {
       "newplatform": {
         "enabled": true,
         "domains": ["example.com", "www.example.com"],
         "proxyDomain": "proxy.example.com"
       }
     }
   }
   ```

2. **Update slash command choices** in `commands/config.js`:
   ```javascript
   .addChoices(
     { name: 'New Platform', value: 'newplatform' }
   )
   ```

3. **Test the integration** with sample URLs.

## 📊 Monitoring

### Logging Levels
- **ERROR**: Critical errors and exceptions
- **WARN**: Warnings and rate limit hits
- **INFO**: General information and conversions
- **DEBUG**: Detailed debugging information

### Log Format
```
[2024-01-01T12:00:00.000Z] [INFO] URL Conversion {
  "userId": "123456789",
  "guildId": "987654321",
  "platform": "tiktok",
  "originalUrl": "https://tiktok.com/@user/video/123",
  "convertedUrl": "https://vxtiktok.com/@user/video/123"
}
```

## 🔧 Troubleshooting

### Common Issues

#### Bot not responding to messages
1. Check bot permissions in the channel
2. Verify `MESSAGE_CONTENT` intent is enabled
3. Ensure bot is online and connected

#### Commands not appearing
1. Wait up to 1 hour for global command registration
2. Check bot has `applications.commands` scope
3. Verify bot permissions

#### Rate limiting issues
1. Check rate limit configuration in `config.json`
2. Use `/proxy-config ratelimit` to check current limits
3. Adjust limits based on server needs

#### Links not converting
1. Verify the platform is enabled in config
2. Check if the domain is supported
3. Look for errors in bot logs

### Debug Mode
Set `NODE_ENV=development` for verbose logging:
```bash
NODE_ENV=development npm start
```

## 🤝 Contributing

### Guidelines
1. Follow existing code style and patterns
2. Add comprehensive error handling
3. Include JSDoc comments for functions
4. Test with various URL formats
5. Update documentation for new features

### Pull Request Process
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request with clear description

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

### Getting Help
1. Check this README for common solutions
2. Review the troubleshooting section
3. Check bot logs for error messages
4. Create an issue with detailed information

### Reporting Bugs
When reporting bugs, please include:
- Bot version and Node.js version
- Error messages from logs
- Steps to reproduce the issue
- Expected vs actual behavior
- Server and channel configuration

## 🔮 Roadmap

### Planned Features
- [ ] Database integration for server-specific settings
- [ ] Web dashboard for configuration
- [ ] Analytics and usage statistics
- [ ] Additional platform support
- [ ] Custom proxy domain configuration
- [ ] Reaction-based conversion triggers
- [ ] Automatic message deletion (with permissions)

### Version History
- **v1.0.0** - Initial release with core functionality
  - Automatic link detection and conversion
  - Rate limiting and error handling
  - Slash commands for configuration
  - Support for TikTok, Twitter/X, Instagram, Reddit

---

**Made with ❤️ for the Discord community**
