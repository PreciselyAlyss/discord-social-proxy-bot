# Discord Bot Setup Guide

This guide will walk you through setting up your Discord Social Media Proxy Bot from scratch.

## 📋 Prerequisites

- Node.js 16.9.0 or higher installed
- A Discord account
- Basic command line knowledge

## 🤖 Creating a Discord Application

### Step 1: Create Application
1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Click "New Application"
3. Enter a name for your bot (e.g., "Social Media Proxy Bot")
4. Click "Create"

### Step 2: Create Bot User
1. In your application, go to the "Bot" section
2. Click "Add Bot"
3. Confirm by clicking "Yes, do it!"

### Step 3: Configure Bot Settings
1. **Username**: Set a memorable username
2. **Avatar**: Upload an avatar (optional)
3. **Public Bot**: Disable if you only want to use it on your servers
4. **Require OAuth2 Code Grant**: Keep disabled
5. **Privileged Gateway Intents**:
   - ✅ Enable "Message Content Intent" (required for reading messages)

### Step 4: Get Bot Token
1. In the "Bot" section, click "Reset Token"
2. Copy the token and save it securely
3. **⚠️ Never share this token publicly!**

## 🔗 Bot Permissions & Invite

### Step 5: Set OAuth2 Scopes
1. Go to "OAuth2" → "URL Generator"
2. Select scopes:
   - ✅ `bot`
   - ✅ `applications.commands`

### Step 6: Set Bot Permissions
Select these permissions:
- ✅ View Channels
- ✅ Send Messages
- ✅ Read Message History
- ✅ Use Slash Commands

### Step 7: Generate Invite Link
1. Copy the generated URL at the bottom
2. Open the URL in your browser
3. Select the server to add the bot to
4. Authorize the bot

## ⚙️ Bot Configuration

### Step 8: Set Up Environment
1. Create a `.env` file in your project directory:
   ```env
   DISCORD_TOKEN=your_bot_token_here
   NODE_ENV=production
   ```

2. Replace `your_bot_token_here` with your actual bot token

### Step 9: Install and Start
```bash
# Install dependencies
npm install

# Test the configuration
node test.js

# Start the bot
npm start
```

## ✅ Verification

### Check Bot Status
1. Your bot should appear online in your Discord server
2. You should see startup messages in the console
3. Try sending a social media link to test conversion

### Test Commands
1. Use `/proxy-config status` to check bot configuration
2. Use `/proxy-config platform` to manage platforms
3. Use `/proxy-config ratelimit` to check rate limits

## 🔧 Troubleshooting

### Bot Not Responding
- ✅ Check bot token is correct
- ✅ Verify "Message Content Intent" is enabled
- ✅ Ensure bot has proper permissions in channels
- ✅ Check console for error messages

### Commands Not Appearing
- ⏰ Wait up to 1 hour for global command registration
- ✅ Verify bot has `applications.commands` scope
- ✅ Check bot permissions in server settings

### Permission Issues
- ✅ Ensure bot role is above other roles it needs to interact with
- ✅ Check channel-specific permissions
- ✅ Verify bot has required permissions listed above

## 🎯 Next Steps

1. **Customize Configuration**: Edit `config.json` to adjust settings
2. **Monitor Usage**: Check logs for conversion activity
3. **Server-Specific Setup**: Configure per-server settings using slash commands
4. **Community Guidelines**: Inform your community about the bot's functionality

## 📞 Support

If you encounter issues:
1. Check the troubleshooting section above
2. Review bot logs for error messages
3. Verify all setup steps were completed correctly
4. Check the main README.md for additional information

---

**🎉 Congratulations! Your Discord Social Media Proxy Bot is now ready to use!**
