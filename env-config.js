const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Get color argument from CLI
const args = process.argv.slice(2);
const serverArg = args.find(arg => arg.startsWith('--server='));

if (!serverArg) {
  console.error('Please provide a --server argument, e.g., --server=aws');
  process.exit(1);
}

const server = serverArg.split('=')[1];
const envFilePath = path.join(__dirname, 'src/environments/environment.ts');

if (!fs.existsSync(envFilePath)) {
  console.error(`Cannot find environment.ts at ${envFilePath}`);
  process.exit(1);
}

// Read and update the file
let content = fs.readFileSync(envFilePath, 'utf-8');

// Replace existing color or append if not found
if (content.includes('server')) {
  content = content.replace(/server:\s*['"](.*?)['"]/, `server: "${server}"`);
}

// Write updated file
fs.writeFileSync(envFilePath, content, 'utf-8');
console.log(`Updated server to '${server}' in environment.ts`);