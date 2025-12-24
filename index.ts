import { SkyvernClient } from "@skyvern/client";
import * as fs from "fs";
import * as path from "path";

// ============================================================================
// CONFIGURATION INTERFACES
// ============================================================================

interface Config {
  skyvernBaseUrl: string;
  deepseekApiKey: string;
  deepseekModel: string;
  deepseekApiBase: string;
}

interface TaskDefinition {
  name: string;
  prompt: string;
  url: string;
}

interface TaskResult {
  id: string;
  name: string;
  prompt: string;
  url: string;
  status: "pending" | "running" | "completed" | "failed";
  result?: any;
  error?: {
    type: string;
    message: string;
    details?: any;
  };
  timestamp: string;
  duration: number;
}

interface ExecutionSummary {
  metadata: {
    timestamp: string;
    skyvernVersion: string;
    deepseekModel: string;
    totalTasks: number;
  };
  results: TaskResult[];
  summary: {
    totalTasks: number;
    completed: number;
    failed: number;
    totalDuration: number;
  };
}

// ============================================================================
// ERROR HANDLING
// ============================================================================

class SkyvernError extends Error {
  constructor(
    message: string,
    public taskId?: string,
    public errorType: string = "TASK_ERROR"
  ) {
    super(message);
    this.name = "SkyvernError";
  }
}

class ConfigurationError extends SkyvernError {
  constructor(message: string) {
    super(message, undefined, "CONFIGURATION_ERROR");
    this.name = "ConfigurationError";
  }
}

class NetworkError extends SkyvernError {
  constructor(message: string, taskId?: string) {
    super(message, taskId, "NETWORK_ERROR");
    this.name = "NetworkError";
  }
}

// ============================================================================
// ENVIRONMENT VALIDATION
// ============================================================================

function validateEnvironment(): Config {
  const requiredEnvVars = [
    "DEEPSEEK_API_KEY",
    "SKYVERN_BASE_URL",
  ];

  const missingVars = requiredEnvVars.filter(
    (varName) => !process.env[varName] || process.env[varName] === "your_deepseek_api_key_here"
  );

  if (missingVars.length > 0) {
    throw new ConfigurationError(
      `Missing or invalid environment variables: ${missingVars.join(", ")}\n` +
      `Please check your .env file and ensure all required variables are set.`
    );
  }

  return {
    skyvernBaseUrl: process.env.SKYVERN_BASE_URL || "http://localhost:8000",
    deepseekApiKey: process.env.DEEPSEEK_API_KEY!,
    deepseekModel: process.env.DEEPSEEK_MODEL || "deepseek-chat",
    deepseekApiBase: process.env.DEEPSEEK_API_BASE || "https://api.deepseek.com/v1",
  };
}

// ============================================================================
// TASK DEFINITIONS
// ============================================================================

function getExampleTasks(): TaskDefinition[] {
  return [
    {
      name: "Hacker News Scraper",
      prompt: "Get the top 5 stories from Hacker News homepage. Return as JSON with title, points, and comments.",
      url: "https://news.ycombinator.com"
    },
    {
      name: "GitHub Trending",
      prompt: "Get the top 3 trending repositories on GitHub today. Return name, description, and stars.",
      url: "https://github.com/trending"
    },
    {
      name: "Weather Check",
      prompt: "Get current temperature and weather condition for New York City.",
      url: "https://weather.com"
    }
  ];
}

// ============================================================================
// TASK EXECUTION
// ============================================================================

async function executeTask(
  client: SkyvernClient,
  taskDef: TaskDefinition,
  taskIndex: number
): Promise<TaskResult> {
  const startTime = Date.now();
  const taskId = `task_${Date.now()}_${taskIndex}`;
  
  console.log(`\n📋 Task ${taskIndex + 1}: ${taskDef.name}`);
  console.log(`   URL: ${taskDef.url}`);
  console.log(`   Prompt: ${taskDef.prompt.substring(0, 80)}...`);
  
  const result: TaskResult = {
    id: taskId,
    name: taskDef.name,
    prompt: taskDef.prompt,
    url: taskDef.url,
    status: "running",
    timestamp: new Date().toISOString(),
    duration: 0
  };

  try {
    console.log(`   ⏳ Starting execution...`);
    
    const taskResponse = await client.runTask({
      body: {
        prompt: taskDef.prompt,
        url: taskDef.url,
        max_steps: 20
      }
    });

    const duration = Date.now() - startTime;
    
    result.status = "completed";
    result.duration = duration;
    result.result = {
      taskId: taskResponse.run_id,
      status: taskResponse.status,
      output: taskResponse.output,
      failureReason: taskResponse.failure_reason,
      screenshotUrls: taskResponse.screenshot_urls,
      recordingUrl: taskResponse.recording_url
    };

    console.log(`   ✅ Completed in ${(duration / 1000).toFixed(2)}s`);
    console.log(`   📊 Status: ${taskResponse.status}`);
    
    if (taskResponse.output) {
      console.log(`   📝 Output data available`);
    }

    return result;

  } catch (error: any) {
    const duration = Date.now() - startTime;
    
    result.status = "failed";
    result.duration = duration;
    result.error = {
      type: error.name || "UNKNOWN_ERROR",
      message: error.message || "Unknown error occurred",
      details: error.response?.data || error.stack
    };

    console.log(`   ❌ Failed in ${(duration / 1000).toFixed(2)}s`);
    console.log(`   🔴 Error: ${error.message}`);
    
    if (error.response?.status) {
      console.log(`   📡 Status Code: ${error.response.status}`);
    }

    return result;
  }
}

// ============================================================================
// OUTPUT MANAGEMENT
// ============================================================================

function saveResultsToJson(results: TaskResult[]): void {
  const outputDir = path.join(process.cwd(), "results");
  const outputPath = path.join(outputDir, "task_results.json");
  
  const summary: ExecutionSummary = {
    metadata: {
      timestamp: new Date().toISOString(),
      skyvernVersion: "1.0.6",
      deepseekModel: process.env.DEEPSEEK_MODEL || "deepseek-chat",
      totalTasks: results.length
    },
    results: results,
    summary: {
      totalTasks: results.length,
      completed: results.filter(r => r.status === "completed").length,
      failed: results.filter(r => r.status === "failed").length,
      totalDuration: results.reduce((sum, r) => sum + r.duration, 0)
    }
  };

  try {
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    
    fs.writeFileSync(
      outputPath,
      JSON.stringify(summary, null, 2)
    );
    
    console.log(`\n💾 Results saved to: ${outputPath}`);
  } catch (error: any) {
    console.error(`❌ Failed to save results: ${error.message}`);
  }
}

function displayConsoleSummary(results: TaskResult[]): void {
  console.log("\n" + "=".repeat(60));
  console.log("📊 EXECUTION SUMMARY");
  console.log("=".repeat(60));
  
  const completed = results.filter(r => r.status === "completed").length;
  const failed = results.filter(r => r.status === "failed").length;
  const totalDuration = results.reduce((sum, r) => sum + r.duration, 0) / 1000;
  
  console.log(`Total Tasks: ${results.length}`);
  console.log(`✅ Completed: ${completed}`);
  console.log(`❌ Failed: ${failed}`);
  console.log(`⏱️  Total Duration: ${totalDuration.toFixed(2)}s`);
  console.log(`📈 Success Rate: ${((completed / results.length) * 100).toFixed(1)}%`);
  
  console.log("\n" + "-".repeat(60));
  console.log("📋 TASK DETAILS");
  console.log("-".repeat(60));
  
  results.forEach((result, index) => {
    const statusIcon = result.status === "completed" ? "✅" : "❌";
    console.log(`${statusIcon} ${index + 1}. ${result.name}`);
    console.log(`   Status: ${result.status.toUpperCase()}`);
    console.log(`   Duration: ${(result.duration / 1000).toFixed(2)}s`);
    
    if (result.status === "failed" && result.error) {
      console.log(`   Error: ${result.error.message}`);
    }
    
    if (result.status === "completed" && result.result?.output) {
      console.log(`   Data: Output available`);
    }
    
    console.log();
  });
}

// ============================================================================
// MAIN EXECUTION
// ============================================================================

async function main() {
  console.log("🚀 Skyvern + DeepSeek Integration Test");
  console.log("=".repeat(50));
  
  try {
    // 1. Validate environment
    console.log("🔍 Validating environment configuration...");
    const config = validateEnvironment();
    console.log("✅ Environment validation passed");
    console.log(`   Skyvern URL: ${config.skyvernBaseUrl}`);
    console.log(`   DeepSeek Model: ${config.deepseekModel}`);
    
    // 2. Initialize Skyvern client
    console.log("\n🔌 Initializing Skyvern client...");
    const client = new SkyvernClient({
      baseUrl: config.skyvernBaseUrl,
      // No API key needed for local Skyvern
    });
    console.log("✅ Skyvern client initialized");
    
    // 3. Get task definitions
    const tasks = getExampleTasks();
    console.log(`\n📋 Loaded ${tasks.length} example tasks`);
    
    // 4. Execute tasks sequentially
    const results: TaskResult[] = [];
    
    for (let i = 0; i < tasks.length; i++) {
      const task = tasks[i];
      const result = await executeTask(client, task, i);
      results.push(result);
      
      // Small delay between tasks to avoid rate limiting
      if (i < tasks.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
    
    // 5. Display summary
    displayConsoleSummary(results);
    
    // 6. Save results to JSON
    saveResultsToJson(results);
    
    // 7. Final status
    const completedCount = results.filter(r => r.status === "completed").length;
    if (completedCount === tasks.length) {
      console.log("\n🎉 All tasks completed successfully!");
    } else if (completedCount > 0) {
      console.log(`\n⚠️  ${completedCount}/${tasks.length} tasks completed successfully`);
    } else {
      console.log("\n❌ All tasks failed. Please check your configuration and network connection.");
    }
    
    console.log("\n📁 Check 'results/task_results.json' for detailed results.");
    
  } catch (error: any) {
    console.error("\n💥 FATAL ERROR:");
    console.error("=".repeat(50));
    
    if (error instanceof ConfigurationError) {
      console.error("Configuration Error:");
      console.error(error.message);
      console.error("\nPlease ensure your .env file is properly configured.");
      console.error("Copy .env.example to .env and fill in your DeepSeek API key.");
    } else if (error instanceof NetworkError) {
      console.error("Network Error:");
      console.error(error.message);
      console.error("\nPlease ensure Skyvern server is running:");
      console.error("1. Install Skyvern CLI: pip install skyvern");
      console.error("2. Configure: skyvern init llm");
      console.error("3. Start server: skyvern run all");
    } else {
      console.error("Unexpected Error:");
      console.error(error.message);
      console.error("\nStack Trace:");
      console.error(error.stack);
    }
    
    process.exit(1);
  }
}

// ============================================================================
// ENTRY POINT
// ============================================================================

if (import.meta.main) {
  // Load environment variables
  require('dotenv').config();
  
  // Execute main function
  main().catch(error => {
    console.error("Unhandled error in main execution:", error);
    process.exit(1);
  });
}