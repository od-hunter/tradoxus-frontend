import WebSocket from 'ws';
import http from 'node:http';
import winston from 'winston';
import fs from 'node:fs';
import path from 'node:path';
import { AlertsService } from './lib/services/alerts';
import { NotificationService } from './lib/services/notifications';
import type { Alert } from './lib/types/alerts';

// Read coin pairs from assets.json at the project root
const assetsPath = path.join(__dirname, 'assets.json');
let COIN_PAIRS: string[];
try {
  COIN_PAIRS = JSON.parse(fs.readFileSync(assetsPath, 'utf-8'));
} catch (err) {
  console.error('Failed to load assets.json:', (err as Error).message);
  process.exit(1);
}

// Logging setup
const logger = winston.createLogger({
  transports: [new winston.transports.Console()],
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.printf(({ timestamp, level, message }) => `${timestamp} [${level}]: ${message}`)
  )
});

// WebSocket server for frontend clients
const server = http.createServer();
const wss = new WebSocket.Server({ server });

const clients: WebSocket[] = [];
const clientSelectedSymbol = new Map<WebSocket, string>(); // ws -> symbol
const priceCache = new Map<string, { price: number; timestamp: number; change24h: number; volume24h: number; lastAccessed: number }>(); // symbol -> { price, timestamp, change24h, volume24h, lastAccessed }
const previousPrices = new Map<string, { price: number; lastAccessed: number }>(); // symbol -> { price, lastAccessed }
const volumeHistory = new Map<string, { volumes: number[]; lastAccessed: number }>(); // symbol -> { volumes, lastAccessed }
let notificationService: NotificationService | null = null;
const alertCache = new Map<string, Alert[]>();
let lastAlertRefresh = 0;
const ALERT_CACHE_TTL = 30000; // 30 seconds

// Deduplication: Track last trigger time per alert to prevent spam
const alertLastTriggered = new Map<string, number>();
const ALERT_COOLDOWN_MS = 60000; // 1 minute cooldown between triggers

// Latency monitoring
const latencyStats = {
  totalTriggers: 0,
  under2s: 0,
  over2s: 0,
  maxLatency: 0,
  avgLatency: 0
};

// Memory management configuration
const CLEANUP_INTERVAL = 60 * 60 * 1000; // 1 hour
const MAX_MAP_SIZE = 1000; // Maximum entries per map
const MAX_VOLUME_HISTORY_LENGTH = 1440; // 24 hours of data (1 update per minute)
let cleanupInterval: NodeJS.Timeout | null = null;

// Initialize notification system
async function initializeNotificationService() {
  try {
    notificationService = new NotificationService();
    notificationService.startRetryProcessing();
    logger.info('Notification system initialized with retry mechanism');
  } catch (error) {
    logger.error('Failed to initialize notification service:', (error as Error).message);
  }
}

// Memory cleanup functions
function getActiveSymbols(): Set<string> {
  const activeSymbols = new Set<string>();
  
  // Get symbols from COIN_PAIRS
  for (const symbol of Object.keys(COIN_PAIRS)) {
    activeSymbols.add(symbol.toLowerCase());
  }
  
  // Get symbols from current WebSocket streams (if connected)
  if (binanceWS && isConnected) {
    // This would require parsing the current stream URL, but for now we rely on COIN_PAIRS
    // In a more sophisticated implementation, you could track the current stream symbols
  }
  
  return activeSymbols;
}

function evictOldestEntries<T extends { lastAccessed: number }>(map: Map<string, T>, maxSize: number): void {
  if (map.size <= maxSize) return;
  
  const entries = Array.from(map.entries());
  entries.sort((a, b) => a[1].lastAccessed - b[1].lastAccessed);
  
  const toRemove = entries.slice(0, map.size - maxSize);
  for (const [key] of toRemove) {
    map.delete(key);
  }
  
  logger.debug(`Evicted ${toRemove.length} oldest entries from map`);
}

function cleanupInactiveSymbols(): void {
  const activeSymbols = getActiveSymbols();
  const now = Date.now();
  let cleanedCount = 0;
  
  // Clean up priceCache
  for (const [symbol, data] of priceCache.entries()) {
    if (!activeSymbols.has(symbol)) {
      priceCache.delete(symbol);
      cleanedCount++;
    }
  }
  
  // Clean up previousPrices
  for (const [symbol, data] of previousPrices.entries()) {
    if (!activeSymbols.has(symbol)) {
      previousPrices.delete(symbol);
      cleanedCount++;
    }
  }
  
  // Clean up volumeHistory
  for (const [symbol, data] of volumeHistory.entries()) {
    if (!activeSymbols.has(symbol)) {
      volumeHistory.delete(symbol);
      cleanedCount++;
    }
  }
  
  // Clean up old alert trigger times (older than 24 hours)
  const currentTime = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;
  for (const [alertId, lastTriggered] of alertLastTriggered.entries()) {
    if (currentTime - lastTriggered > dayMs) {
      alertLastTriggered.delete(alertId);
      cleanedCount++;
    }
  }
  
  // Apply size limits with LRU eviction
  evictOldestEntries(priceCache, MAX_MAP_SIZE);
  evictOldestEntries(previousPrices, MAX_MAP_SIZE);
  evictOldestEntries(volumeHistory, MAX_MAP_SIZE);
  
  // Clean up old volume history entries
  for (const [symbol, data] of volumeHistory.entries()) {
    if (data.volumes.length > MAX_VOLUME_HISTORY_LENGTH) {
      data.volumes = data.volumes.slice(-MAX_VOLUME_HISTORY_LENGTH);
    }
  }
  
  logger.info(`Memory cleanup completed: removed ${cleanedCount} inactive symbols, current sizes - priceCache: ${priceCache.size}, previousPrices: ${previousPrices.size}, volumeHistory: ${volumeHistory.size}`);
}

function startMemoryCleanup(): void {
  if (cleanupInterval) return;
  
  cleanupInterval = setInterval(() => {
    try {
      cleanupInactiveSymbols();
    } catch (error) {
      logger.error('Error during memory cleanup:', (error as Error).message);
    }
  }, CLEANUP_INTERVAL);
  
  logger.info(`Memory cleanup started with ${CLEANUP_INTERVAL / 60000} minute intervals`);
}

function stopMemoryCleanup(): void {
  if (cleanupInterval) {
    clearInterval(cleanupInterval);
    cleanupInterval = null;
    logger.info('Memory cleanup stopped');
  }
}

// Manual cleanup function for immediate cleanup
function forceCleanup(): void {
  logger.info('Forcing immediate memory cleanup...');
  cleanupInactiveSymbols();
}

// Get cached alerts for a symbol
async function getCachedAlertsForSymbol(symbol: string): Promise<Alert[]> {
  const now = Date.now();
  
  // Check if cache is stale
  if (now - lastAlertRefresh > ALERT_CACHE_TTL) {
    try {
      // Refresh all alerts efficiently
      const allAlerts = await AlertsService.getAllActiveAlerts();
      alertCache.clear();
      
      // Group by symbol
      for (const alert of allAlerts) {
        const existing = alertCache.get(alert.symbol) ?? [];
        existing.push(alert);
        alertCache.set(alert.symbol, existing);
      }
      
      lastAlertRefresh = now;
      logger.debug(`Refreshed alert cache with ${allAlerts.length} alerts`);
    } catch (error) {
      logger.error('Failed to refresh alert cache:', error);
    }
  }
  
  return alertCache.get(symbol) || [];
}

// Get alerts for a specific symbol (more efficient for single symbol checks)
async function getAlertsForSymbol(symbol: string): Promise<Alert[]> {
  const now = Date.now();
  
  // For single symbol queries, we can be more efficient
  // Check if we have cached data that's not too stale
  if (alertCache.has(symbol) && (now - lastAlertRefresh < ALERT_CACHE_TTL)) {
    return alertCache.get(symbol) || [];
  }
  
  // If cache is stale or symbol not in cache, fetch directly from database
  try {
    const alerts = await AlertsService.getActiveAlertsForSymbol(symbol);
    
    // Update cache for this symbol
    alertCache.set(symbol, alerts);
    
    logger.debug(`Fetched ${alerts.length} alerts for symbol ${symbol}`);
    return alerts;
  } catch (error) {
    logger.error(`Failed to fetch alerts for symbol ${symbol}:`, error);
    return [];
  }
}

// Health monitoring
let healthCheckInterval: NodeJS.Timeout | null = null;

function startHealthMonitoring() {
  healthCheckInterval = setInterval(() => {
    const now = Date.now();
    const connectionAge = now - connectionStartTime;
    const timeSinceLastPong = now - lastPongTime;

    // Check if connection is older than 24 hours (23.5 hours to be safe)
    if (connectionAge > 23.5 * 60 * 60 * 1000) {
      logger.info('Connection approaching 24-hour limit, reconnecting...');
      if (binanceWS) {
        binanceWS.close();
      }
      return;
    }

    // Check if we haven't received a pong in over 60 seconds
    if (timeSinceLastPong > 60000) {
      logger.warn('No pong received in 60 seconds, reconnecting...');
      if (binanceWS) {
        binanceWS.close();
      }
      return;
    }

    // Log connection health every 5 minutes
    if (connectionAge % (5 * 60 * 1000) < 1000) {
      logger.info(`Connection health: Age ${Math.round(connectionAge / 60000)}min, Messages: ${messageCount}, Last pong: ${Math.round(timeSinceLastPong / 1000)}s ago`);
    }
  }, 10000); // Check every 10 seconds
}

function stopHealthMonitoring() {
  if (healthCheckInterval) {
    clearInterval(healthCheckInterval);
    healthCheckInterval = null;
  }
}

// Enhanced price update handler with alert checking
async function handlePriceUpdate(data: Buffer) {
  try {
    const message = JSON.parse(data.toString());
    
    // Handle combined stream format: {"stream":"<streamName>","data":<rawPayload>}
    let tickerData: { s: string; c: string; E: number; P: string; v: string } | undefined;
    if (message.stream && message.data) {
      // Combined stream format
      tickerData = message.data as { s: string; c: string; E: number; P: string; v: string };
    } else if (message.e === '24hrTicker') {
      // Direct ticker format
      tickerData = message as { s: string; c: string; E: number; P: string; v: string };
    } else {
      // Unknown format, skip
      return;
    }

    if (!tickerData) return;

    const { s: symbol, c: price, E: timestamp, P: change24h, v: volume24h } = tickerData;
    const currentPrice = Number.parseFloat(price);
    const symbolLower = symbol.toLowerCase();

    const now = Date.now();
    
    // Store previous price for change calculations
    const prevPriceData = previousPrices.get(symbolLower);
    const prevPrice = prevPriceData?.price || currentPrice;
    previousPrices.set(symbolLower, { price: currentPrice, lastAccessed: now });

    // Calculate price change percentage
    const priceChangePercent = prevPrice !== 0 ? ((currentPrice - prevPrice) / prevPrice) * 100 : 0;

    // Update price cache
    priceCache.set(symbolLower, {
      price: currentPrice,
      timestamp,
      change24h: Number.parseFloat(change24h) || 0,
      volume24h: Number.parseFloat(volume24h) || 0,
      lastAccessed: now
    });

    // Update volume history for spike detection
    if (volume24h) {
      const volumeData = volumeHistory.get(symbolLower);
      const volumes = volumeData?.volumes || [];
      volumes.push(Number.parseFloat(volume24h));
      // Keep only last 24 hours of volume data (assuming 1 update per minute)
      if (volumes.length > MAX_VOLUME_HISTORY_LENGTH) {
        volumes.shift();
      }
      volumeHistory.set(symbolLower, { volumes, lastAccessed: now });
    }

    // Check alerts for this symbol (with efficient symbol-scoped query)
    if (notificationService) {
      try {
        const alerts = await getAlertsForSymbol(symbolLower);
        const volumeData = volumeHistory.get(symbolLower);
        const volumes = volumeData?.volumes || [];
        const avgVolume = volumes.length > 0 ? volumes.reduce((a, b) => a + b, 0) / volumes.length : 0;
        const currentVolume = volumes[volumes.length - 1] || 0;
        
        // Batch update operations
        const updatePromises: Promise<void>[] = [];
        
        for (const alert of alerts) {
          const result = AlertsService.checkAlertCondition(
            alert,
            currentPrice,
            prevPrice,
            currentVolume,
            avgVolume
          );

          if (result.triggered) {
            const now = Date.now();
            const lastTriggered = alertLastTriggered.get(alert.id) || 0;
            
            // Check cooldown to prevent duplicate notifications
            if (now - lastTriggered < ALERT_COOLDOWN_MS) {
              logger.debug(`Alert ${alert.id} in cooldown, skipping notification`);
              continue;
            }
            
            // Measure latency from price update to alert trigger
            const priceUpdateTime = tickerData.E || now;
            const latency = now - priceUpdateTime;
            
            // Update latency stats
            latencyStats.totalTriggers++;
            if (latency <= 2000) {
              latencyStats.under2s++;
            } else {
              latencyStats.over2s++;
            }
            latencyStats.maxLatency = Math.max(latencyStats.maxLatency, latency);
            latencyStats.avgLatency = (latencyStats.avgLatency * (latencyStats.totalTriggers - 1) + latency) / latencyStats.totalTriggers;
            
            logger.info(`Alert triggered: ${alert.name} - ${result.reason} (latency: ${latency}ms)`);
            
            // Log latency performance every 10 triggers
            if (latencyStats.totalTriggers % 10 === 0) {
              logger.info(`Latency stats: ${latencyStats.under2s}/${latencyStats.totalTriggers} under 2s (${Math.round(latencyStats.under2s/latencyStats.totalTriggers*100)}%), avg: ${Math.round(latencyStats.avgLatency)}ms, max: ${latencyStats.maxLatency}ms`);
            }
            
            // Update last triggered time
            alertLastTriggered.set(alert.id, now);
            
            // Record the trigger
            updatePromises.push(AlertsService.recordAlertTrigger(
              alert.id,
              alert.symbol,
              result.currentPrice,
              result.condition,
              result.targetValue
            ));

            // Send notifications (don't await to avoid blocking)
            notificationService.sendAlertNotification({
              id: alert.id,
              alertId: alert.id,
              userId: alert.userId,
              symbol: alert.symbol,
              name: alert.name,
              condition: alert.condition,
              currentPrice: result.currentPrice,
              targetValue: result.targetValue,
              triggeredAt: new Date(),
              deliveryMethods: alert.deliveryMethods
                .filter(method => method.isEnabled)
                .map(method => method.type),
            }).catch(error => {
              logger.error(`Failed to send notification for alert ${alert.id}:`, error);
            });
          }

          // Update last checked time
          updatePromises.push(AlertsService.updateAlertLastChecked(alert.id));
        }
        
        // Execute all updates in parallel
        await Promise.allSettled(updatePromises);
      } catch (error) {
        logger.error(`Error checking alerts for ${symbolLower}:`, error);
      }
    }

    // Broadcast to all connected clients
    const priceData = {
      symbol: symbolLower,
      price: currentPrice,
      timestamp,
      change24h: Number.parseFloat(change24h) || 0,
      volume24h: Number.parseFloat(volume24h) || 0,
      priceChangePercent
    };

    // Send to all connected clients
    for (const client of clients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify(priceData));
      }
    }

    // Log price update
    logger.info(`${symbol}: $${currentPrice.toFixed(2)} (${priceChangePercent >= 0 ? '+' : ''}${priceChangePercent.toFixed(2)}%)`);

  } catch (error) {
    logger.error('Error handling price update:', (error as Error).message);
  }
}

// Binance WebSocket connection
let binanceWS: WebSocket | null = null;
let isConnected = false;
let reconnectInterval: NodeJS.Timeout | null = null;
let lastPongTime = Date.now();
let connectionStartTime = Date.now();
let messageCount = 0;
let lastMessageTime = Date.now();

function connectToBinance() {
  return new Promise<void>((resolve, reject) => {
    try {
      // Get all unique symbols from COIN_PAIRS
      const symbols = Object.keys(COIN_PAIRS).map(symbol => symbol.toLowerCase());
      const streams = symbols.map(s => `${s}@ticker`).join('/');
      const wsUrl = `wss://stream.binance.com:9443/stream?streams=${streams}`;
      
      logger.info(`Connecting to Binance WebSocket for ${symbols.length} symbols`);
      
      binanceWS = new WebSocket(wsUrl);
      
      binanceWS.on('open', () => {
        logger.info('Connected to Binance WebSocket');
        isConnected = true;
        connectionStartTime = Date.now();
        lastPongTime = Date.now();
        messageCount = 0;
        
        if (reconnectInterval) {
          clearInterval(reconnectInterval);
          reconnectInterval = null;
        }
        
        // Start health monitoring
        startHealthMonitoring();
        
        resolve();
      });

      binanceWS.on('message', async (data: Buffer) => {
        try {
          // Handle ping/pong frames
          if (data.length === 0) {
            // Empty message is likely a ping, send pong
            if (binanceWS && binanceWS.readyState === WebSocket.OPEN) {
              binanceWS.pong();
              lastPongTime = Date.now();
            }
            return;
          }

          // Check rate limiting (5 messages per second)
          const now = Date.now();
          if (now - lastMessageTime < 200) { // 200ms = 5 messages per second
            logger.warn('Rate limit approaching, throttling messages');
            return;
          }
          lastMessageTime = now;
          messageCount++;

          await handlePriceUpdate(data);
        } catch (error) {
          logger.error('Error processing WebSocket message:', error);
        }
      });

      binanceWS.on('pong', () => {
        lastPongTime = Date.now();
        logger.debug('Received pong from Binance');
      });

      binanceWS.on('close', (code: number, reason: Buffer) => {
        logger.warn(`Binance WebSocket connection closed: ${code} - ${reason}`);
        isConnected = false;
        stopHealthMonitoring();
        scheduleReconnect();
      });

      binanceWS.on('error', (error: Error) => {
        logger.error('Binance WebSocket error:', error);
        isConnected = false;
        stopHealthMonitoring();
        reject(error);
      });

    } catch (error: unknown) {
      reject(error instanceof Error ? error : new Error(String(error)));
    }
  });
}

function scheduleReconnect() {
  if (reconnectInterval) return;
  
  logger.info('Scheduling reconnection in 5 seconds...');
  reconnectInterval = setInterval(async () => {
    try {
      await connectToBinance();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      logger.error('Reconnection failed:', message);
    }
  }, 5000);
}

// WebSocket server for frontend clients
wss.on('connection', (ws: WebSocket) => {
  logger.info('New client connected');
  clients.push(ws);

  // Send current price data for all symbols
  for (const [symbol, data] of priceCache.entries()) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({
        symbol,
        price: data.price,
        timestamp: data.timestamp,
        change24h: data.change24h,
        volume24h: data.volume24h,
        priceChangePercent: 0 // Will be calculated on next update
      }));
    }
  }

  ws.on('message', (message: Buffer) => {
    try {
      const data = JSON.parse(message.toString());
      
      if (data.type === 'selectSymbol') {
        clientSelectedSymbol.set(ws, data.symbol);
        logger.info(`Client selected symbol: ${data.symbol}`);
      }
    } catch (error) {
      logger.error('Error processing client message:', (error as Error).message);
    }
  });

  ws.on('close', () => {
    logger.info('Client disconnected');
    const index = clients.indexOf(ws);
    if (index > -1) {
      clients.splice(index, 1);
    }
    clientSelectedSymbol.delete(ws);
  });

  ws.on('error', (error) => {
    logger.error('Client WebSocket error:', error);
  });
});

// Start the server
const PORT = process.env.PORT || 8080;
server.listen(PORT, () => {
  logger.info(`Binance alerts server running on port ${PORT}`);
  
  // Initialize notification service
  initializeNotificationService();
  
  // Start memory cleanup
  startMemoryCleanup();
  
  // Connect to Binance
  connectToBinance().catch(error => {
    logger.error('Failed to connect to Binance:', (error as Error).message);
    scheduleReconnect();
  });
});

// Graceful shutdown
process.on('SIGINT', () => {
  logger.info('Shutting down server...');
  
  // Stop health monitoring
  stopHealthMonitoring();
  
  // Stop memory cleanup
  stopMemoryCleanup();
  
  if (binanceWS) {
    binanceWS.close();
  }
  
  if (reconnectInterval) {
    clearInterval(reconnectInterval);
  }
  
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});

export { server, wss, clients, priceCache, forceCleanup, latencyStats };
