# Email Troubleshooting Guide

## ✅ Email Configuration Status

**Nodemailer Test**: ✅ **PASSED**
- Connection verified successfully
- Test email sent successfully
- Email credentials are correct

---

## 🔍 Why You're Not Receiving Emails

### Issue Analysis

The email system works in two parts:
1. **Nodemailer** ✅ Working (tested successfully)
2. **Inngest** ⚠️ Needs verification (handles email triggers)

---

## 📧 Email Types & Triggers

### 1. Welcome Email (on Sign Up)
**Trigger**: When a new user signs up
**Event**: `app/user.created`
**Function**: `sendSignUpEmail`

**How it works**:
1. User signs up via `signUpWithEmail` action
2. If signup succeeds, triggers Inngest event `app/user.created`
3. Inngest function `sendSignUpEmail` processes the event
4. Generates personalized intro using Gemini AI
5. Sends welcome email via Nodemailer

**Why you might not receive it**:
- ❌ Inngest dev server not running or not connected
- ❌ Event not being triggered (signup might be failing silently)
- ❌ Inngest function not registered properly
- ❌ Check Inngest dashboard for errors

### 2. Daily News Summary Email
**Trigger**: 
- Cron: Daily at 12:00 PM (`0 12 * * *`)
- Manual: Event `app/send.daily.news`
**Function**: `sendDailyNewsSummary`

**Why you might not receive it**:
- ⏰ Cron only runs at 12:00 PM daily
- ❌ No users in database
- ❌ Inngest cron not configured properly
- ❌ Check Inngest dashboard for scheduled runs

---

## 🔧 Troubleshooting Steps

### Step 1: Verify Inngest is Running

1. **Check Inngest Dev Server**:
   - Open: `http://localhost:8288`
   - Should see Inngest dashboard
   - Check if functions are registered:
     - `sign-up-email`
     - `daily-news-summary`

2. **Check Server Logs**:
   - Look for Inngest connection messages
   - Check for any error messages

### Step 2: Test Welcome Email

1. **Sign up a new user**:
   - Go to: `http://localhost:3000/sign-up`
   - Create a new account
   - Check browser console for errors

2. **Check Inngest Dashboard**:
   - Go to: `http://localhost:8288`
   - Look for event: `app/user.created`
   - Check if function `sign-up-email` ran
   - Check for any errors

3. **Manual Trigger** (for testing):
   ```typescript
   // You can manually trigger the event from Inngest dashboard
   // Or add this to a test script:
   await inngest.send({
     name: 'app/user.created',
     data: { 
       email: 'test@example.com', 
       name: 'Test User',
       country: 'US',
       investmentGoals: 'Growth',
       riskTolerance: 'Medium',
       preferredIndustry: 'Tech'
     }
   });
   ```

### Step 3: Test Daily News Email

1. **Check if cron is scheduled**:
   - Inngest dashboard → Functions → `daily-news-summary`
   - Should show cron schedule: `0 12 * * *`

2. **Manual trigger**:
   - In Inngest dashboard → Trigger event
   - Event name: `app/send.daily.news`
   - Or wait until 12:00 PM

3. **Check for users**:
   - Ensure you have users in MongoDB
   - Users need email and name fields

### Step 4: Check Common Issues

#### Issue: Inngest Not Connected
**Symptoms**:
- Events not appearing in dashboard
- Functions not showing as registered

**Solution**:
1. Restart Inngest dev server:
   ```bash
   npx inngest-cli@latest dev
   ```
2. Ensure Next.js server is running
3. Check Inngest API route: `http://localhost:3000/api/inngest`

#### Issue: Events Not Triggering
**Symptoms**:
- Signup succeeds but no email
- No events in Inngest dashboard

**Solution**:
1. Check `signUpWithEmail` function:
   - Ensure `inngest.send()` is being called
   - Check for errors in console
   - Verify response from Better Auth

2. Add logging:
   ```typescript
   console.log('Sending Inngest event:', {
     name: 'app/user.created',
     data: { email, name: fullName, ... }
   });
   ```

#### Issue: Gmail Blocking Emails
**Symptoms**:
- Email test works but production emails don't arrive
- Emails in spam folder

**Solution**:
1. Check spam/junk folder
2. Verify sender email is correct
3. Check Gmail security settings
4. Ensure App Password is used (not regular password)

#### Issue: Gemini API Errors
**Symptoms**:
- Welcome email fails
- News summary fails
- Errors in Inngest dashboard

**Solution**:
1. Verify `GEMINI_API_KEY` in `.env`
2. Check Gemini API quota/limits
3. Check Inngest logs for AI inference errors

---

## 🧪 Testing Checklist

- [ ] Nodemailer test passes (`npm run test:email`)
- [ ] Inngest dev server running (`http://localhost:8288`)
- [ ] Next.js server running (`http://localhost:3000`)
- [ ] Functions registered in Inngest dashboard
- [ ] MongoDB connected and has users
- [ ] Gmail App Password configured correctly
- [ ] Gemini API key configured
- [ ] Check spam folder for emails

---

## 🚀 Quick Test Commands

### Test Email Configuration
```bash
npm run test:email
```

### Test Database Connection
```bash
npm run test:db
```

### Check Inngest Functions
1. Open: `http://localhost:8288`
2. Check Functions tab
3. Look for registered functions

### Manual Event Trigger (via Inngest Dashboard)
1. Go to Inngest dashboard
2. Click "Trigger Event"
3. Event name: `app/user.created`
4. Add test data:
   ```json
   {
     "email": "your-email@example.com",
     "name": "Test User",
     "country": "US",
     "investmentGoals": "Growth",
     "riskTolerance": "Medium",
     "preferredIndustry": "Tech"
   }
   ```

---

## 📊 Current Status

✅ **Nodemailer**: Working perfectly
✅ **Email Credentials**: Valid
⚠️ **Inngest**: Needs verification
⚠️ **Event Triggers**: Need to check

---

## 🔍 Next Steps

1. **Verify Inngest is running**:
   - Check `http://localhost:8288`
   - Ensure functions are registered

2. **Test signup flow**:
   - Sign up a new user
   - Check Inngest dashboard for event
   - Check email inbox (and spam)

3. **Check logs**:
   - Next.js server logs
   - Inngest dashboard logs
   - Browser console

4. **If still not working**:
   - Check Inngest connection
   - Verify event is being sent
   - Check function execution logs
   - Verify Gemini API is working

---

## 💡 Common Solutions

### Solution 1: Restart Everything
```bash
# Stop all servers
# Then restart:
npm run dev
# In another terminal:
npx inngest-cli@latest dev
```

### Solution 2: Check Inngest Sync
- Inngest needs to sync with your Next.js app
- Ensure `/api/inngest` route is accessible
- Check Inngest dashboard shows your functions

### Solution 3: Verify Event Data
- Check if `signUpWithEmail` is actually calling `inngest.send()`
- Verify the event data structure matches what the function expects
- Check for any errors in the signup process

---

**Most Likely Issue**: Inngest dev server might not be properly connected or events aren't being triggered. Check the Inngest dashboard at `http://localhost:8288` to see if events are being received.

