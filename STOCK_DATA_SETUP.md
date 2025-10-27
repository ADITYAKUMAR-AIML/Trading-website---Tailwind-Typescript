# Real Stock Data Setup Guide

## 🚀 Getting Real Stock Data Working

Your virtual trading app now supports **real stock data** from multiple sources! Here's how to set it up:

### Option 1: Supabase Function (Recommended)
1. **Create a Supabase project** at https://supabase.com/dashboard
2. **Deploy the stock price function**:
   - Copy the `supabase/functions/get-stock-price/index.ts` file
   - Deploy it to your Supabase project
3. **Get your API credentials**:
   - Go to Settings > API in your Supabase dashboard
   - Copy Project URL and anon key
4. **Create `.env` file**:
   ```
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=your_anon_key_here
   ```

### Option 2: Direct API (Fallback)
If Supabase function fails, the app automatically falls back to **Yahoo Finance API** which is free and doesn't require API keys!

### 🧪 Testing
1. **Open** `http://localhost:8080`
2. **Click "Test API"** button to test both methods
3. **Click "Create Demo Holdings"** to add test stocks
4. **Check console logs** for detailed debugging info

### 📊 What You'll See
- ✅ **Real-time stock prices** from Yahoo Finance
- ✅ **Accurate P&L calculations** based on current market prices
- ✅ **Automatic fallback** if one API fails
- ✅ **Detailed logging** for debugging

### 🔧 Troubleshooting
- **Check browser console** for error messages
- **Try different stock symbols** (AAPL, MSFT, GOOGL, etc.)
- **Use "Refresh Prices"** button to update data
- **Toggle between mock/real prices** for testing

The app now prioritizes **real stock data** and only falls back to mock data if both APIs fail!

