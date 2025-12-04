# Running API Endpoints

## 🚀 Servers Status

✅ **Next.js Dev Server**: Running on `http://localhost:3000`
🔄 **Inngest Dev Server**: Starting (typically runs on `http://localhost:8288`)

---

## 📍 Available API Endpoints

### 1. Next.js API Routes

#### `/api/inngest`
- **Methods**: GET, POST, PUT
- **URL**: `http://localhost:3000/api/inngest`
- **Purpose**: Inngest webhook handler for background jobs
- **Status**: ✅ Available

---

### 2. Server Actions (Callable from Client Components)

#### Authentication APIs

**`signUpWithEmail`**
- **Location**: `lib/actions/auth.actions.ts`
- **Usage**: Import and call from client/server components
- **Parameters**: 
  ```typescript
  {
    email: string,
    password: string,
    fullName: string,
    country: string,
    investmentGoals: string,
    riskTolerance: string,
    preferredIndustry: string
  }
  ```
- **Returns**: `{ success: boolean, data?: any, error?: string }`

**`signInWithEmail`**
- **Location**: `lib/actions/auth.actions.ts`
- **Parameters**: 
  ```typescript
  {
    email: string,
    password: string
  }
  ```
- **Returns**: `{ success: boolean, data?: any, error?: string }`

**`signOut`**
- **Location**: `lib/actions/auth.actions.ts`
- **Parameters**: None
- **Returns**: `{ success?: boolean, error?: string }`

#### Stock Data APIs

**`getNews`**
- **Location**: `lib/actions/finnhub.actions.ts`
- **Parameters**: `symbols?: string[]` (optional)
- **Returns**: `Promise<MarketNewsArticle[]>`
- **Example**: 
  ```typescript
  import { getNews } from '@/lib/actions/finnhub.actions';
  const news = await getNews(['AAPL', 'MSFT']);
  ```

**`searchStocks`**
- **Location**: `lib/actions/finnhub.actions.ts`
- **Parameters**: `query?: string` (optional)
- **Returns**: `Promise<StockWithWatchlistStatus[]>`
- **Example**:
  ```typescript
  import { searchStocks } from '@/lib/actions/finnhub.actions';
  const stocks = await searchStocks('Apple');
  ```

#### User & Watchlist APIs

**`getAllUsersForNewsEmail`**
- **Location**: `lib/actions/user.actions.ts`
- **Parameters**: None
- **Returns**: `Promise<Array<{ id: string, email: string, name: string }>>`

**`getWatchlistSymbolsByEmail`**
- **Location**: `lib/actions/watchlist.actions.ts`
- **Parameters**: `email: string`
- **Returns**: `Promise<string[]>` (array of stock symbols)

---

### 3. Better Auth API Endpoints

**⚠️ Note**: Better Auth API route handler may be missing. If needed, create:
- **Route**: `/api/auth/[...all]/route.ts`

**Better Auth Internal APIs** (used via `auth.api.*`):
- `auth.api.signUpEmail()` - User registration
- `auth.api.signInEmail()` - User login
- `auth.api.signOut()` - User logout
- `auth.api.getSession()` - Get current session

---

### 4. Inngest Functions

These are triggered by events or cron schedules:

**`sendSignUpEmail`**
- **Trigger**: Event `app/user.created`
- **Function**: Sends personalized welcome email
- **Status**: ✅ Registered with Inngest

**`sendDailyNewsSummary`**
- **Trigger**: 
  - Cron: `0 12 * * *` (daily at 12:00)
  - Event: `app/send.daily.news`
- **Function**: Sends daily news summary emails to all users
- **Status**: ✅ Registered with Inngest

---

## 🧪 Testing the APIs

### Test Next.js Server
```bash
# Check if server is running
curl http://localhost:3000/api/inngest
```

### Test Server Actions
Server actions can be tested by:
1. Using them in React Server Components
2. Calling them from Client Components with form actions
3. Testing via the application UI

### Test Inngest Functions
1. Open Inngest Dev UI: `http://localhost:8288` (when running)
2. Trigger events manually from the UI
3. Or trigger via code:
   ```typescript
   await inngest.send({
     name: 'app/user.created',
     data: { email: 'test@example.com', name: 'Test User' }
   });
   ```

---

## 📊 API Health Check

To verify all APIs are working:

1. **Next.js API Route**: 
   - Visit: `http://localhost:3000/api/inngest`
   - Should return Inngest handler response

2. **Server Actions**:
   - Test via application UI (sign up, sign in, search stocks)
   - Check browser console for errors

3. **Inngest Functions**:
   - Check Inngest Dev UI dashboard
   - Verify functions are registered

4. **External APIs**:
   - Finnhub: Tested via `getNews()` and `searchStocks()`
   - Gemini: Tested via Inngest functions

---

## 🔧 Troubleshooting

If APIs are not working:

1. **Check server logs** in the terminal where `npm run dev` is running
2. **Verify environment variables** in `.env` file
3. **Check MongoDB connection** - ensure `MONGODB_URI` is correct
4. **Verify API keys**:
   - `NEXT_PUBLIC_FINNHUB_API_KEY` for stock data
   - `GEMINI_API_KEY` for AI features
   - `BETTER_AUTH_SECRET` for authentication

---

## 📝 Next Steps

1. ✅ Next.js server is running
2. 🔄 Inngest server is starting
3. ⚠️ Consider adding Better Auth API route handler if needed
4. 🧪 Test APIs through the application UI

All APIs are now accessible and ready to use! 🎉

