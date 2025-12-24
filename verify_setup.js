#!/usr/bin/env node

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🔍 Skyvern + DeepSeek Setup Verification');
console.log('='.repeat(50));

let allChecksPassed = true;

function check(description, checkFn) {
  try {
    checkFn();
    console.log(`✅ ${description}`);
    return true;
  } catch (error) {
    console.log(`❌ ${description}`);
    console.log(`   Error: ${error.message}`);
    allChecksPassed = false;
    return false;
  }
}

// Check 1: Node.js version
check('Node.js version >= 16', () => {
  const version = process.version;
  const major = parseInt(version.replace('v', '').split('.')[0]);
  if (major < 16) {
    throw new Error(`Node.js ${version} is too old. Need >= 16`);
  }
});

// Check 2: Bun availability (optional)
try {
  execSync('bun --version', { stdio: 'pipe' });
  console.log('✅ Bun is available');
} catch {
  console.log('⚠️  Bun not found (optional, Node.js works too)');
}

// Check 3: Environment file
check('.env file exists', () => {
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) {
    throw new Error('.env file not found. Copy .env.example to .env');
  }
});

// Check 4: DeepSeek API key configuration
check('DeepSeek API key is configured', () => {
  const envContent = fs.readFileSync(path.join(__dirname, '.env'), 'utf8');
  if (envContent.includes('your_deepseek_api_key_here')) {
    throw new Error('DeepSeek API key not set. Update .env with your actual API key');
  }
  if (!envContent.includes('DEEPSEEK_API_KEY=')) {
    throw new Error('DEEPSEEK_API_KEY not found in .env');
  }
});

// Check 5: Dependencies installed
check('Package dependencies installed', () => {
  const nodeModulesPath = path.join(__dirname, 'node_modules');
  if (!fs.existsSync(nodeModulesPath)) {
    throw new Error('node_modules not found. Run: bun install');
  }
  
  const skyvernPath = path.join(nodeModulesPath, '@skyvern', 'client');
  if (!fs.existsSync(skyvernPath)) {
    throw new Error('@skyvern/client not installed. Run: bun install');
  }
});

// Check 6: TypeScript compilation
check('TypeScript compilation works', () => {
  try {
    execSync('bun run --check index.ts', { stdio: 'pipe' });
  } catch (error) {
    throw new Error('TypeScript compilation failed');
  }
});

// Check 7: Results directory exists
check('Results directory exists', () => {
  const resultsPath = path.join(__dirname, 'results');
  if (!fs.existsSync(resultsPath)) {
    fs.mkdirSync(resultsPath, { recursive: true });
    console.log('   Created results directory');
  }
});

// Check 8: Skyvern server health (optional)
console.log('\n🔌 Checking Skyvern server connection...');
try {
  const response = await fetch('http://localhost:8000/api/v1/health', { timeout: 3000 });
  if (response.ok) {
    const data = await response.json();
    console.log(`✅ Skyvern server: ${data.status || 'healthy'}`);
  } else {
    console.log('⚠️  Skyvern server not responding (expected if not running)');
    console.log('   To start Skyvern:');
    console.log('   1. Install Skyvern CLI: pip install skyvern');
    console.log('   2. Configure: skyvern init llm');
    console.log('   3. Start server: skyvern run all');
  }
} catch {
  console.log('⚠️  Skyvern server not responding (expected if not running)');
  console.log('   To start Skyvern:');
  console.log('   1. Install Skyvern CLI: pip install skyvern');
  console.log('   2. Configure: skyvern init llm');
  console.log('   3. Start server: skyvern run all');
}

console.log('\n' + '='.repeat(50));
if (allChecksPassed) {
  console.log('🎉 All checks passed!');
  console.log('\nNext steps:');
  console.log('1. Install Skyvern CLI: pip install skyvern');
  console.log('2. Configure Skyvern: skyvern init llm');
  console.log('3. Edit Skyvern .env file with DeepSeek configuration');
  console.log('4. Start Skyvern: skyvern run all');
  console.log('5. Run example: bun run index.ts');
} else {
  console.log('⚠️  Some checks failed. Please fix the issues above.');
}

console.log('\n📚 For detailed setup instructions, see README.md');