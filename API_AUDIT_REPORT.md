# API Audit Report

## Overview
This document provides a comprehensive review of all APIs in the Signalist Stock Tracker application.

---

## 1. Next.js API Routes

### 1.1 Inngest API Route
**Location:** `app/api/inngest/route.ts`

**Methods:** GET, POST, PUT

**Purpose:** Handles Inngest webhook events for background job processing

**Functions Registered:**
- `sendSignUpEmail` - Sends welcome email when user signs up
- `sendDailyNewsSummary` - Sends daily news summary emails (cron: 12:00 daily)

**Status:** ✅ Properly configured

---

## 2. Server Actions (Next.js Server Actions)

### 2.1 Authentication Actions
**Location:** `lib/actions/auth.actions.ts`

#### `signUpWithEmail`
- **Parameters:** `{ email, password, fullName, country, investmentGoals, riskTolerance, preferredIndustry }`
- **Returns:** `{ success: boolean, data?: any, error?: string }`
- **Functionality:**
  - Creates user account via Better Auth
  - Triggers Inngest event `app/user.created` for welcome email
- **Error Handling:** ✅ Catches errors and returns success: false
- **Status:** ✅ Working

#### `signInWithEmail`
- **Parameters:** `{ email, password }`
- **Returns:** `{ success: boolean, data?: any, error?: string }`
- **Functionality:** Authenticates user via Better Auth
- **Error Handling:** ✅ Catches errors and returns success: false
- **Status:** ✅ Working

#### `signOut`
- **Parameters:** None
- **Returns:** `{ success?: boolean, error?: string }`
- **Functionality:** Signs out user via Better Auth
- **Error Handling:** ⚠️ Catches errors but doesn't return success on success path
- **Status:** ⚠️ Minor issue - should return success: true on success

---

### 2.2 Finnhub API Actions
**Location:** `lib/actions/finnhub.actions.ts`

#### `getNews`
- **Parameters:** `symbols?: string[]` (optional array of stock symbols)
- **Returns:** `Promise<MarketNewsArticle[]>`
- **Functionality:**
  - Fetches company-specific news if symbols provided
  - Falls back to general market news if no symbols or no results
  - Returns max 6 articles
  - Uses round-robin selection for multiple symbols
- **Caching:** 300 seconds (5 minutes) for company news, 300 seconds for general news
- **Error Handling:** ✅ Catches errors and throws descriptive error
- **API Endpoint:** `https://finnhub.io/api/v1/company-news` or `/news?category=general`
- **Status:** ✅ Working

#### `searchStocks`
- **Parameters:** `query?: string` (optional search query)
- **Returns:** `Promise<StockWithWatchlistStatus[]>`
- **Functionality:**
  - If no query: returns top 10 popular stocks from constants
  - If query provided: searches Finnhub API
  - Returns max 15 results
  - Includes watchlist status (always false - needs enhancement)
- **Caching:** 1800 seconds (30 minutes) for search, 3600 seconds (1 hour) for profiles
- **Error Handling:** ✅ Returns empty array on error (graceful degradation)
- **API Endpoint:** `https://finnhub.io/api/v1/search` or `/stock/profile2`
- **Status:** ✅ Working (but watchlist status always false)

---

### 2.3 User Actions
**Location:** `lib/actions/user.actions.ts`

#### `getAllUsersForNewsEmail`
- **Parameters:** None
- **Returns:** `Promise<Array<{ id: string, email: string, name: string }>>`
- **Functionality:**
  - Fetches all users with email and name from MongoDB
  - Used by daily news summary function
- **Error Handling:** ✅ Returns empty array on error
- **Status:** ✅ Working

---

### 2.4 Watchlist Actions
**Location:** `lib/actions/watchlist.actions.ts`

#### `getWatchlistSymbolsByEmail`
- **Parameters:** `email: string`
- **Returns:** `Promise<string[]>` (array of stock symbols)
- **Functionality:**
  - Finds user by email in MongoDB
  - Retrieves all watchlist symbols for that user
- **Error Handling:** ✅ Returns empty array on error or if user not found
- **Status:** ✅ Working

---

## 3. Better Auth API

### 3.1 Configuration
**Location:** `lib/better-auth/auth.ts`

**Features Enabled:**
- Email/Password authentication
- MongoDB adapter
- Next.js cookies plugin
- Auto sign-in after registration
- Password length: 8-128 characters
- Email verification: Disabled

**API Methods Used:**
- `auth.api.signUpEmail()` - User registration
- `auth.api.signInEmail()` - User login
- `auth.api.signOut()` - User logout
- `auth.api.getSession()` - Get current session

### 3.2 Missing API Route Handler
**⚠️ ISSUE FOUND:** Better Auth typically requires an API route handler at `/api/auth/[...all]/route.ts` to expose its REST API endpoints.

**Current Status:** ❌ **MISSING** - No Better Auth API route handler found

**Impact:** 
- Better Auth may not expose its standard REST endpoints
- Client-side authentication might not work properly
- The library might be using internal API calls only

**Recommendation:** Create `app/api/auth/[...all]/route.ts` with Better Auth handler

---

## 4. External APIs

### 4.1 Finnhub API
**Base URL:** `https://finnhub.io/api/v1`

**Endpoints Used:**
1. `/company-news` - Company-specific news
2. `/news?category=general` - General market news
3. `/search` - Stock symbol search
4. `/stock/profile2` - Company profile information

**Authentication:** API key via `NEXT_PUBLIC_FINNHUB_API_KEY` or `FINNHUB_API_KEY` env var

**Status:** ✅ Properly integrated

### 4.2 TradingView Widgets
**Base URL:** `https://s3.tradingview.com/external-embedding/embed-widget-`

**Widgets Used:**
- `symbol-info.js`
- `advanced-chart.js`
- `technical-analysis.js`
- `company-profile.js`
- `financials.js`
- `market-overview.js`
- `stock-heatmap.js`
- `timeline.js`
- `market-quotes.js`

**Status:** ✅ Client-side widgets (not API calls)

### 4.3 Gemini AI API
**Usage:** Via Inngest AI step for:
- Welcome email personalization
- News summary generation

**Model:** `gemini-2.5-flash-lite`

**Status:** ✅ Integrated via Inngest

---

## 5. Inngest Functions

### 5.1 `sendSignUpEmail`
**Location:** `lib/inngest/functions.ts`

**Trigger:** Event `app/user.created`

**Steps:**
1. Generates personalized welcome intro using Gemini AI
2. Sends welcome email via Nodemailer

**Status:** ✅ Working

### 5.2 `sendDailyNewsSummary`
**Location:** `lib/inngest/functions.ts`

**Trigger:** 
- Cron: `0 12 * * *` (daily at 12:00)
- Event: `app/send.daily.news`

**Steps:**
1. Fetches all users
2. For each user: gets watchlist symbols → fetches news
3. Summarizes news using Gemini AI
4. Sends email via Nodemailer

**Status:** ✅ Working

---

## 6. Issues Found

### Critical Issues
1. **❌ Missing Better Auth API Route Handler**
   - **Location:** Should be at `app/api/auth/[...all]/route.ts`
   - **Impact:** Better Auth REST endpoints may not be accessible
   - **Fix Required:** Create route handler

### Minor Issues
1. **⚠️ `signOut` function doesn't return success on success**
   - **Location:** `lib/actions/auth.actions.ts:36-43`
   - **Fix:** Return `{ success: true }` on successful sign out

2. **⚠️ `searchStocks` always returns `isInWatchlist: false`**
   - **Location:** `lib/actions/finnhub.actions.ts:169`
   - **Impact:** Watchlist status not populated in search results
   - **Fix:** Need to check actual watchlist status for each symbol

3. **⚠️ Error messages could be more descriptive**
   - Some catch blocks only log to console without returning detailed error info
   - Consider returning more specific error messages to clients

---

## 7. Recommendations

### High Priority
1. **Add Better Auth API Route Handler**
   ```typescript
   // app/api/auth/[...all]/route.ts
   import { auth } from "@/lib/better-auth/auth";
   import { toNextJsHandler } from "better-auth/next-js";
   
   export const { GET, POST } = toNextJsHandler(auth);
   ```

2. **Fix `signOut` return value**
   - Return success status consistently

### Medium Priority
3. **Enhance `searchStocks` to include actual watchlist status**
   - Query watchlist for current user
   - Map results to include correct `isInWatchlist` value

4. **Add API rate limiting**
   - Consider rate limiting for Finnhub API calls
   - Add request throttling for server actions

5. **Add input validation**
   - Validate email format, password strength
   - Sanitize stock symbols before API calls

### Low Priority
6. **Add API documentation**
   - Document all server actions
   - Add JSDoc comments with parameter descriptions

7. **Add monitoring/logging**
   - Log API errors to external service
   - Track API usage metrics

---

## 8. Security Considerations

### ✅ Good Practices
- Server actions use `'use server'` directive
- API keys stored in environment variables
- Password length validation (8-128 chars)
- MongoDB connection properly handled

### ⚠️ Areas for Improvement
1. **Error messages** - Some errors might leak sensitive info
2. **Rate limiting** - No rate limiting on server actions
3. **Input sanitization** - Stock symbols should be validated/sanitized
4. **CORS** - Verify CORS settings if needed for external API calls

---

## Summary

**Total APIs Found:**
- Next.js API Routes: 1 (Inngest)
- Server Actions: 7
- Inngest Functions: 2
- External APIs: 2 (Finnhub, Gemini via Inngest)

**Status:**
- ✅ Working: 8
- ⚠️ Minor Issues: 2
- ❌ Critical Issues: 1 (Missing Better Auth route)

**Overall Health:** 🟡 Good (with one critical issue to address)

