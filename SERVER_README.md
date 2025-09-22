# 🚀 Tradoxus Price Server

Real-time cryptocurrency price tracking and alert system using Binance WebSocket.

## ⚡ Quick Start

```bash
# Start the price server
npm run server

# Or start directly
npm run server:price
```

## 🔧 What This Does

- **Real-time price tracking** from Binance WebSocket
- **Alert monitoring** for price conditions
- **WebSocket server** for frontend clients
- **Automatic reconnection** on connection loss
- **Comprehensive logging** for debugging

## 📊 Supported Features

- ✅ **Real-time updates** (<1 second)
- ✅ **All major crypto pairs** (BTC, ETH, BNB, etc.)
- ✅ **Price alerts** (above/below, percentage changes, volume spikes)
- ✅ **Multiple delivery methods** (email, SMS, push, in-app)
- ✅ **Automatic reconnection**
- ✅ **Error handling**

## 🛠️ Commands

```bash
# Start price server
npm run server

# Start price server (direct)
npm run server:price

# Start alert server (same as price)
npm run server:alerts

# Start Next.js app
npm run dev
```

## 📡 How It Works

1. **Connects to Binance WebSocket** for real-time price data
2. **Monitors active alerts** from your database
3. **Checks price conditions** on every update
4. **Triggers notifications** when conditions are met
5. **Broadcasts updates** to connected frontend clients

## 🔍 Monitoring

The server provides detailed logs:
- Connection status
- Price updates
- Alert triggers
- Error messages
- Performance metrics

## 🚨 Troubleshooting

### Server won't start:
- Check if port 8080 is available
- Verify `assets.json` exists
- Run `npm install` to install dependencies

### No price updates:
- Check internet connection
- Verify Binance API is accessible
- Check server logs for errors

### Alerts not triggering:
- Verify alerts are active in database
- Check alert conditions and values
- Ensure notification services are configured

## 📁 Files

- `binance-alerts-server.ts` - Main server file
- `start-server.js` - Startup script
- `assets.json` - Supported cryptocurrency pairs
- `lib/services/alert-monitor.ts` - Alert monitoring logic
- `lib/services/notifications.ts` - Notification delivery

## 🔗 Integration

The server runs on port 8080 and provides:
- WebSocket endpoint for real-time price updates
- REST API for alert management
- Database integration for alert storage
- Multiple notification channels

Connect your frontend to `ws://localhost:8080` for real-time updates!
