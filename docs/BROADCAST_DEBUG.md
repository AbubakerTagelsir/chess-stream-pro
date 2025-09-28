# 🚨 Broadcast Creation Failed - Troubleshooting Guide

## 🔍 **The Error**
```
Error updating broadcast title: Error: Live broadcast not found
```

## 🎯 **Root Cause Analysis**

The error sequence is:
1. **Broadcast Creation Fails** → Returns `null` or invalid broadcast
2. **Broadcast ID Missing** → `broadcastSettings.currentBroadcastId` is null
3. **Title Update Fails** → Tries to update non-existent broadcast → 404 error

## ✅ **Fixes Applied**

### **1. Enhanced Error Logging**
- Added detailed console logs to track broadcast creation
- Better error messages for debugging

### **2. Fixed Broadcast ID Storage**
- Added `currentBroadcastId` to broadcast settings
- Proper TypeScript typing for broadcast settings

### **3. Improved Error Handling**
- Broadcast creation now returns `null` on failure (not mock data)
- Title update is wrapped in try-catch and won't fail the whole request
- Better validation of broadcast response

### **4. Fixed Switch Game Logic**
- Only tries to update title if broadcast ID exists
- Uses actual broadcast ID instead of hardcoded value

## 🧪 **Step-by-Step Debugging**

### **Step 1: Check Authentication**
```bash
# Open in browser:
http://localhost:3000/api/debug-youtube

# Should show:
{
  "success": true,
  "debug": {
    "hasStoredTokens": true,
    "hasAccessToken": true,
    "channelName": "Your Channel Name",
    "serviceReady": true
  }
}
```

### **Step 2: Check Console Logs**
When you click "Start Broadcast", look for these logs:

**✅ Success Logs:**
```
Attempting to create YouTube live broadcast: {...}
YouTube API response: { id: "abc123", title: "...", status: "..." }
Broadcast created successfully: { id: "abc123", ... }
```

**❌ Failure Logs:**
```
Error creating live broadcast: { error: "...", stack: "..." }
Broadcast creation failed - no broadcast returned
```

### **Step 3: Test Minimal Broadcast Creation**
```bash
# Create a test endpoint
curl -X POST http://localhost:3000/api/broadcast \
  -H "Content-Type: application/json" \
  -d '{"action":"start"}'
```

## 🔧 **Common Issues & Solutions**

### **Issue 1: "YouTube not connected"**
**Solution:**
1. Go to http://localhost:3000/admin
2. Click "Connect YouTube"
3. Complete OAuth flow
4. Verify connection in debug endpoint

### **Issue 2: "Authentication expired"**
**Solution:**
```bash
# Delete stored tokens
rm .youtube-tokens.json

# Re-authenticate
# Go to admin page → Connect YouTube
```

### **Issue 3: "API Quota Exceeded"**
**Solution:**
- Check Google Cloud Console → YouTube Data API v3
- Verify quota limits
- Enable YouTube Live Streaming API if not enabled

### **Issue 4: "Live Streaming Not Enabled"**
**Solution:**
1. Go to YouTube Studio
2. Settings → Channel → Features
3. Enable "Live streaming"
4. Verify phone number if required

## 📋 **Pre-Flight Checklist**

Before testing broadcast creation:

- [ ] **YouTube account connected** (green checkmark in admin)
- [ ] **Live streaming enabled** on YouTube channel
- [ ] **YouTube Data API v3** enabled in Google Cloud
- [ ] **YouTube Live Streaming API** enabled in Google Cloud
- [ ] **OAuth credentials** properly configured
- [ ] **Tokens stored** (check `.youtube-tokens.json` exists)

## 🎯 **Expected Behavior Now**

### **Successful Flow:**
1. Click "Start Broadcast"
2. See: "Creating YouTube broadcast..." in console
3. See: "YouTube API response: {...}" with actual ID
4. See: "Broadcast created! ID: abc123" in UI
5. Check YouTube Studio → should see new live stream

### **Failure Flow:**
1. Click "Start Broadcast"  
2. See detailed error in console
3. See "Failed to create YouTube broadcast" in UI
4. No broadcast created in YouTube Studio

## 🚀 **Next Steps**

1. **Start dev server**: `npm run dev`
2. **Check debug endpoint**: http://localhost:3000/api/debug-youtube
3. **Test broadcast creation** with console open
4. **Check YouTube Studio** for created broadcasts

---

**The broadcast creation should now work with proper error handling! 🎉**

If you still get errors, share the console logs and I'll help debug further.