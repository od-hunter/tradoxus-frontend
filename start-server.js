#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Starting Tradoxus Price Server...\n');

// Start the Binance price server
const server = spawn('npx', ['tsx', 'binance-alerts-server.ts'], {
  stdio: 'inherit',
  shell: true,
  cwd: __dirname
});

server.on('error', (error) => {
  console.error('❌ Failed to start server:', error);
  process.exit(1);
});

server.on('close', (code) => {
  console.log(`\n📊 Price server exited with code ${code}`);
  process.exit(code);
});

// Handle Ctrl+C
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down price server...');
  server.kill('SIGINT');
});

console.log('✅ Price server started successfully!');
console.log('📡 Listening for real-time price updates from Binance...');
console.log('🔔 Alert monitoring is active');
console.log('\nPress Ctrl+C to stop the server\n');
