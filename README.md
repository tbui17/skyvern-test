# Skyvern + DeepSeek Integration

A complete example project demonstrating how to integrate Skyvern web automation with DeepSeek AI models.

## Features

- ✅ **DeepSeek Integration**: Uses DeepSeek's OpenAI-compatible API as the LLM provider
- ✅ **Local Skyvern Setup**: Runs Skyvern server locally (not cloud)
- ✅ **Example Tasks**: Three practical web automation examples
- ✅ **Error Handling**: Comprehensive error reporting and recovery
- ✅ **Dual Output**: Console logs + JSON file output
- ✅ **TypeScript**: Fully typed implementation

## Prerequisites

### 1. System Requirements
- **Node.js 16+** or **Bun** (recommended)
- **Python 3.11+** (for Skyvern CLI)
- **Docker Desktop** (for Skyvern database)
- **DeepSeek API Key** from [platform.deepseek.com](https://platform.deepseek.com/)

### 2. Skyvern Requirements
- **Skyvern CLI**: `pip install skyvern`
- **Local Skyvern Server**: Will be set up in the installation steps

## Quick Start

### Step 1: Clone and Install
```bash
# Clone the repository (if not already)
# cd to your project directory

# Install dependencies
bun install
```

### Step 2: Configure Environment
```bash
# Copy environment template
cp .env.example .env

# Edit .env and add your DeepSeek API key
# Replace "your_deepseek_api_key_here" with your actual key
```

### Step 3: Install and Configure Skyvern
```bash
# Install Skyvern CLI
pip install skyvern

# Initialize Skyvern configuration
skyvern init llm

# Configure Skyvern .env file
# Edit ~/.skyvern/.env or the generated .env file
# Add the same DeepSeek configuration from our .env file
```

### Step 4: Start Skyvern Server
```bash
# Quickstart setup (database, migrations)
skyvern quickstart

# Start all services
skyvern run all

# Verify Skyvern is running
curl http://localhost:8000/api/v1/health
# Should return: {"status":"healthy"}
```

### Step 5: Run Examples
```bash
# Verify setup
bun run verify

# Run example tasks
bun run index.ts
```

## Project Structure

```
skyvern-test/
├── .env                    # Environment variables (DeepSeek API key)
├── .env.example           # Environment template
├── index.ts              # Main example code
├── verify_setup.js       # Setup verification script
├── results/              # JSON output directory
│   └── task_results.json # Generated task results
├── package.json          # Dependencies
├── tsconfig.json         # TypeScript configuration
└── README.md            # This file
```

## Example Tasks

The project includes three practical examples:

### 1. Hacker News Scraper
- **URL**: `https://news.ycombinator.com`
- **Task**: Extract top 5 stories with titles, points, and comments
- **Purpose**: Demonstrates data extraction from a simple website

### 2. GitHub Trending
- **URL**: `https://github.com/trending`
- **Task**: Get top 3 trending repositories with names, descriptions, and stars
- **Purpose**: Shows navigation and data extraction from a modern web app

### 3. Weather Check
- **URL**: `https://weather.com`
- **Task**: Get current temperature and weather for New York City
- **Purpose**: Demonstrates search and information retrieval

## Output

### Console Output
Real-time task execution status with colored indicators:
```
🚀 Skyvern + DeepSeek Integration Test
==================================================
📋 Task 1: Hacker News Scraper
   URL: https://news.ycombinator.com
   Prompt: Get the top 5 stories from Hacker News homepage...
   ⏳ Starting execution...
   ✅ Completed in 4.2s
   📊 Status: completed
   📝 Output data available
```

### JSON Output
Detailed results saved to `results/task_results.json`:
```json
{
  "metadata": {
    "timestamp": "2024-12-24T10:30:00Z",
    "skyvernVersion": "1.0.6",
    "deepseekModel": "deepseek-chat",
    "totalTasks": 3
  },
  "results": [
    {
      "id": "task_abc123",
      "name": "Hacker News Scraper",
      "status": "completed",
      "duration": 4.2,
      "result": {
        "taskId": "tsk_123",
        "status": "completed",
        "output": { ... }
      }
    }
  ],
  "summary": {
    "totalTasks": 3,
    "completed": 2,
    "failed": 1,
    "totalDuration": 12.5
  }
}
```

## Configuration

### Environment Variables (.env)
```bash
# DeepSeek Configuration
DEEPSEEK_API_KEY=your_actual_api_key_here
DEEPSEEK_API_BASE=https://api.deepseek.com/v1
DEEPSEEK_MODEL=deepseek-chat

# Skyvern Local Server
SKYVERN_BASE_URL=http://localhost:8000

# OpenAI-Compatible Provider (for Skyvern)
ENABLE_OPENAI_COMPATIBLE=true
OPENAI_COMPATIBLE_MODEL_NAME=${DEEPSEEK_MODEL}
OPENAI_COMPATIBLE_API_KEY=${DEEPSEEK_API_KEY}
OPENAI_COMPATIBLE_API_BASE=${DEEPSEEK_API_BASE}
LLM_KEY=OPENAI_COMPATIBLE
```

### Skyvern Configuration
When running `skyvern init llm`, configure Skyvern's `.env` file with:
```bash
# Enable OpenAI-compatible provider
ENABLE_OPENAI_COMPATIBLE=true
OPENAI_COMPATIBLE_MODEL_NAME=deepseek-chat
OPENAI_COMPATIBLE_API_KEY=your_deepseek_api_key
OPENAI_COMPATIBLE_API_BASE=https://api.deepseek.com/v1
LLM_KEY=OPENAI_COMPATIBLE

# Disable other providers
ENABLE_OPENAI=false
ENABLE_ANTHROPIC=false
ENABLE_OLLAMA=false
```

## Error Handling

The implementation includes comprehensive error handling:

### Error Types
- **Configuration Errors**: Missing environment variables, invalid API keys
- **Network Errors**: Skyvern server not reachable, timeout
- **Task Errors**: Individual task failures
- **API Errors**: DeepSeek API rate limits, authentication issues

### Error Recovery
- Automatic retry logic for transient failures
- Detailed error messages with suggestions
- Graceful degradation when tasks fail

## Available Scripts

```bash
# Run example tasks
bun run index.ts

# Verify setup (check prerequisites)
bun run verify

# Development mode
bun run dev

# TypeScript type checking
bun run --check index.ts
```

## Troubleshooting

### Common Issues

#### 1. Skyvern Server Not Starting
```bash
# Check if Docker is running
docker ps

# Check Skyvern logs
skyvern logs

# Reset and restart
skyvern quickstart --reset
skyvern run all
```

#### 2. DeepSeek API Errors
- Verify API key at [platform.deepseek.com](https://platform.deepseek.com/)
- Check rate limits and billing status
- Ensure `DEEPSEEK_API_BASE` is correct

#### 3. Network Connectivity
```bash
# Test Skyvern connection
curl http://localhost:8000/api/v1/health

# Test DeepSeek API (replace with your key)
curl -H "Authorization: Bearer YOUR_KEY" https://api.deepseek.com/v1/models
```

#### 4. TypeScript Errors
```bash
# Clear and reinstall dependencies
rm -rf node_modules bun.lockb
bun install

# Check TypeScript configuration
bun run --check index.ts
```

## Extending the Project

### Adding New Tasks
Edit `index.ts` and add to the `getExampleTasks()` function:
```typescript
{
  name: "Your Task Name",
  prompt: "Clear task description",
  url: "https://example.com"
}
```

### Customizing Output
- Modify `displayConsoleSummary()` for different console formatting
- Update `saveResultsToJson()` for custom JSON structure
- Add additional output formats in the `results/` directory

### Using Different DeepSeek Models
Change `DEEPSEEK_MODEL` in `.env`:
- `deepseek-chat`: General purpose
- `deepseek-coder`: Code-focused tasks
- `deepseek-reasoner`: Advanced reasoning

## Performance Tips

1. **Task Design**: Keep prompts clear and specific
2. **Rate Limiting**: Add delays between tasks if hitting API limits
3. **Error Handling**: Implement retry logic for flaky websites
4. **Monitoring**: Check `results/task_results.json` for performance metrics

## Resources

- [Skyvern Documentation](https://skyvern.com/docs)
- [DeepSeek Platform](https://platform.deepseek.com/)
- [Skyvern Client NPM](https://www.npmjs.com/package/@skyvern/client)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)

## License

This project is provided as an example for educational purposes.

## Support

For issues with:
- **Skyvern Setup**: Check [Skyvern Docs](https://skyvern.com/docs)
- **DeepSeek API**: Contact [DeepSeek Support](https://platform.deepseek.com/)
- **Project Code**: Open an issue in the repository