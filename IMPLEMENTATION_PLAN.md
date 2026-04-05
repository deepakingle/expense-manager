# Personal Expense Manager — Full Implementation Plan
> Feed this document to Claude Code. It contains every instruction needed to scaffold, implement, and run the complete application.

---

## ⚠️ Hard Constraints — Read Before Writing Any Code

These rules are **non-negotiable** and must be respected in every file generated:

### ❌ No Reactive / Async Programming
- Do **NOT** use Spring WebFlux, Project Reactor, or RxJava under any circumstances.
- Do **NOT** use `Mono<>`, `Flux<>`, `CompletableFuture`, `@Async`, `DeferredResult`, `WebClient`, or any reactive/async type as a return type or parameter.
- All controller methods must return **plain Java objects** (`ResponseEntity<T>`, POJOs, `List<T>`, etc.).
- All service methods must be **synchronous** — no `Future`, no reactive streams, no callback chains.
- Use `spring-boot-starter-web` (Servlet/MVC) exclusively. Do **NOT** add `spring-boot-starter-webflux` to `pom.xml`.
- The embedded server is **Tomcat** (default). Do not switch to Netty or Undertow.

### ❌ No DevOps / Deployment Tooling
- Do **NOT** generate any `Dockerfile`, `docker-compose.yml`, `.dockerignore`, Kubernetes manifests, Helm charts, Ansible playbooks, Terraform files, CI/CD pipeline files (`.github/workflows`, `Jenkinsfile`, `buildspec.yml`), or any other infrastructure-as-code.
- The application runs directly on the developer's local machine via `mvn spring-boot:run` and `npm run dev`. No containerisation of any kind.

---

## 0. Project Overview

Build a **Personal Expense Management** web application with:
- **Backend**: Java 17 + Spring Boot 3.x (Spring MVC — synchronous, blocking), REST API, Spring Security (JWT), SQLite via JPA/Hibernate
- **Frontend**: React 18, Vite, Recharts (charts), Axios, React Router v6, Tailwind CSS
- **Theme**: Gmail-inspired light blue — `#1a73e8` primary, white surfaces, clean sans-serif typography (use `DM Sans` for body, `Sora` for headings)
- **Roles**: `ADMIN` (manage users) and `USER` (manage own data)

---

## 1. Repository / Folder Structure

```
expense-manager/
├── backend/                        # Spring Boot project (Maven)
│   ├── src/main/java/com/expensemanager/
│   │   ├── ExpenseManagerApplication.java
│   │   ├── config/
│   │   │   ├── SecurityConfig.java
│   │   │   ├── JwtConfig.java
│   │   │   └── CorsConfig.java
│   │   ├── entity/
│   │   │   ├── User.java
│   │   │   ├── Expense.java
│   │   │   ├── Income.java
│   │   │   └── TradingLog.java
│   │   ├── repository/
│   │   │   ├── UserRepository.java
│   │   │   ├── ExpenseRepository.java
│   │   │   ├── IncomeRepository.java
│   │   │   └── TradingLogRepository.java
│   │   ├── service/
│   │   │   ├── UserService.java
│   │   │   ├── ExpenseService.java
│   │   │   ├── IncomeService.java
│   │   │   └── TradingLogService.java
│   │   ├── controller/
│   │   │   ├── AuthController.java
│   │   │   ├── UserController.java
│   │   │   ├── ExpenseController.java
│   │   │   ├── IncomeController.java
│   │   │   ├── TradingLogController.java
│   │   │   └── DashboardController.java
│   │   ├── dto/
│   │   │   ├── LoginRequest.java
│   │   │   ├── LoginResponse.java
│   │   │   ├── CreateUserRequest.java
│   │   │   ├── ExpenseDTO.java
│   │   │   ├── IncomeDTO.java
│   │   │   ├── TradingLogDTO.java
│   │   │   └── DashboardSummaryDTO.java
│   │   ├── security/
│   │   │   ├── JwtTokenProvider.java
│   │   │   ├── JwtAuthenticationFilter.java
│   │   │   └── CustomUserDetailsService.java
│   │   └── exception/
│   │       ├── GlobalExceptionHandler.java
│   │       └── ResourceNotFoundException.java
│   ├── src/main/resources/
│   │   ├── application.properties
│   │   └── data.sql                # Seed admin user
│   └── pom.xml
│
└── frontend/                       # React + Vite project
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── package.json
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── api/
        │   └── axiosClient.js
        ├── context/
        │   └── AuthContext.jsx
        ├── hooks/
        │   ├── useExpenses.js
        │   ├── useIncome.js
        │   └── useTradingLogs.js
        ├── pages/
        │   ├── LoginPage.jsx
        │   ├── DashboardPage.jsx
        │   ├── ExpensesPage.jsx
        │   ├── IncomePage.jsx
        │   ├── TradingPage.jsx
        │   └── AdminPage.jsx
        ├── components/
        │   ├── layout/
        │   │   ├── AppShell.jsx
        │   │   ├── Sidebar.jsx
        │   │   └── TopBar.jsx
        │   ├── charts/
        │   │   ├── ExpensePieChart.jsx
        │   │   └── MonthlyBarChart.jsx
        │   ├── expenses/
        │   │   ├── AddExpenseForm.jsx
        │   │   ├── ExpenseTable.jsx
        │   │   └── ExpenseFilters.jsx
        │   ├── income/
        │   │   ├── AddIncomeForm.jsx
        │   │   └── IncomeTable.jsx
        │   ├── trading/
        │   │   ├── AddTradingLogForm.jsx
        │   │   └── TradingLogTable.jsx
        │   ├── admin/
        │   │   ├── CreateUserForm.jsx
        │   │   └── UserList.jsx
        │   └── ui/
        │       ├── Button.jsx
        │       ├── Input.jsx
        │       ├── Select.jsx
        │       ├── Modal.jsx
        │       ├── Card.jsx
        │       ├── Badge.jsx
        │       └── Spinner.jsx
        └── styles/
            └── index.css
```

---

## 2. Backend Implementation

### 2.1 `pom.xml` — Key Dependencies

> **Constraint**: Use `spring-boot-starter-web` only. Do NOT add `spring-boot-starter-webflux`. The embedded server must remain Tomcat (the default). No reactive dependencies of any kind.

```xml
<dependencies>
  <!-- Spring Boot Starters — Synchronous MVC stack only -->
  <dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-web</artifactId></dependency>
  <dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-data-jpa</artifactId></dependency>
  <dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-security</artifactId></dependency>
  <dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-validation</artifactId></dependency>

  <!-- SQLite -->
  <dependency><groupId>org.xerial</groupId><artifactId>sqlite-jdbc</artifactId><version>3.45.1.0</version></dependency>
  <dependency><groupId>org.hibernate.orm</groupId><artifactId>hibernate-community-dialects</artifactId></dependency>

  <!-- JWT -->
  <dependency><groupId>io.jsonwebtoken</groupId><artifactId>jjwt-api</artifactId><version>0.12.5</version></dependency>
  <dependency><groupId>io.jsonwebtoken</groupId><artifactId>jjwt-impl</artifactId><version>0.12.5</version><scope>runtime</scope></dependency>
  <dependency><groupId>io.jsonwebtoken</groupId><artifactId>jjwt-jackson</artifactId><version>0.12.5</version><scope>runtime</scope></dependency>

  <!-- Lombok -->
  <dependency><groupId>org.projectlombok</groupId><artifactId>lombok</artifactId><optional>true</optional></dependency>
</dependencies>
```

---

### 2.2 `application.properties`

```properties
# Server
server.port=8080

# SQLite JPA
spring.datasource.url=jdbc:sqlite:expense_manager.db
spring.datasource.driver-class-name=org.sqlite.JDBC
spring.jpa.database-platform=org.hibernate.community.dialect.SQLiteDialect
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=false

# JWT
app.jwt.secret=YourSuperSecretKeyThatIsAtLeast256BitsLong_ChangeInProduction!
app.jwt.expiration-ms=86400000

# CORS
app.cors.allowed-origins=http://localhost:5173
```

---

### 2.3 Entities

#### `User.java`
```java
@Entity @Table(name = "users") @Data @NoArgsConstructor @AllArgsConstructor @Builder
public class User {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String username;

    @Column(nullable = false)
    private String password;   // BCrypt encoded

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private Role role;         // ADMIN | USER

    private boolean active = true;

    public enum Role { ADMIN, USER }
}
```

#### `Expense.java`
```java
@Entity @Table(name = "expenses") @Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Expense {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private String description;

    @Column(nullable = false)
    private BigDecimal amount;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private Category category;

    @Column(nullable = false)
    private LocalDate date;

    private String notes;

    public enum Category {
        FOOD, TRANSPORT, UTILITIES, HEALTH, ENTERTAINMENT,
        SHOPPING, EDUCATION, RENT, EMI, OTHER
    }
}
```

#### `Income.java`
```java
@Entity @Table(name = "income") @Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Income {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private BigDecimal salary;

    @Column(nullable = false)
    private BigDecimal investment;   // Monthly investment / SIP amount

    @Column(nullable = false)
    private Integer month;           // 1–12

    @Column(nullable = false)
    private Integer year;

    private String notes;
}
```

#### `TradingLog.java`
```java
@Entity @Table(name = "trading_logs") @Data @NoArgsConstructor @AllArgsConstructor @Builder
public class TradingLog {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private LocalDate tradeDate;

    @Column(nullable = false)
    private String instrument;   // e.g. "NIFTY 24000 CE"

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private TradeType tradeType;  // PROFIT | LOSS

    @Column(nullable = false)
    private BigDecimal amount;   // Always positive; tradeType determines sign

    private String notes;

    public enum TradeType { PROFIT, LOSS }
}
```

---

### 2.4 Repositories

All extend `JpaRepository`. Add these custom query methods:

```java
// ExpenseRepository
List<Expense> findByUserOrderByDateDesc(User user);
List<Expense> findByUserAndDateBetweenOrderByDateDesc(User user, LocalDate from, LocalDate to);
List<Expense> findByUserAndDescriptionContainingIgnoreCaseOrderByDateDesc(User user, String keyword);

@Query("SELECT e.category, SUM(e.amount) FROM Expense e WHERE e.user = :user AND YEAR(e.date) = :year AND MONTH(e.date) = :month GROUP BY e.category")
List<Object[]> sumByCategoryForMonth(@Param("user") User user, @Param("year") int year, @Param("month") int month);

@Query("SELECT YEAR(e.date), MONTH(e.date), SUM(e.amount) FROM Expense e WHERE e.user = :user GROUP BY YEAR(e.date), MONTH(e.date) ORDER BY YEAR(e.date), MONTH(e.date)")
List<Object[]> monthlyTotals(@Param("user") User user);

// IncomeRepository
Optional<Income> findByUserAndMonthAndYear(User user, int month, int year);
List<Income> findByUserOrderByYearDescMonthDesc(User user);

// TradingLogRepository
List<TradingLog> findByUserOrderByTradeDateDesc(User user);
List<TradingLog> findByUserAndTradeDateBetweenOrderByTradeDateDesc(User user, LocalDate from, LocalDate to);
```

---

### 2.5 Services

> **Constraint**: All service methods are **synchronous and blocking**. Return types are plain Java objects (`List<T>`, `Optional<T>`, POJOs). No `Mono`, `Flux`, `CompletableFuture`, or `@Async` anywhere in the service layer.

#### `UserService.java`
- `createUser(CreateUserRequest)` — ADMIN only; encode password, save, return DTO
- `getAllUsers()` — ADMIN only
- `changePassword(userId, newPassword)` — ADMIN or self
- `getCurrentUser(principal)` — resolve from SecurityContext

#### `ExpenseService.java`
- `addExpense(ExpenseDTO, principal)` → saved Expense
- `getExpenses(principal, filters)` — apply keyword / date range filters
- `updateExpense(id, ExpenseDTO, principal)` — ownership check
- `deleteExpense(id, principal)` — ownership check
- `getExpenseSummary(principal, view)` — view = DAILY | MONTHLY | YEARLY; returns `Map<Category, BigDecimal>`
- `getMonthlyBarData(principal)` — returns list of `{year, month, total}`

#### `IncomeService.java`
- `addOrUpdateIncome(IncomeDTO, principal)` — upsert by user+month+year
- `getAllIncome(principal)` → sorted list
- `deleteIncome(id, principal)`

#### `TradingLogService.java`
- `addLog(TradingLogDTO, principal)`
- `getLogs(principal, from, to)` — date range optional
- `deleteLog(id, principal)`
- `getSummary(principal)` — returns `{totalProfit, totalLoss, net}`

#### `DashboardController` exposes `/api/dashboard/summary` returning:
```json
{
  "currentMonthExpenses": 12400.00,
  "currentMonthIncome": 85000.00,
  "currentMonthInvestment": 10000.00,
  "foProfitThisMonth": 5000.00,
  "topCategories": [{"category":"FOOD","amount":3200.00}, ...],
  "recentExpenses": [...]
}
```

---

### 2.6 Security

#### `JwtTokenProvider.java`
- `generateToken(UserDetails)` → signed JWT with username + role claim, expiry from config
- `getUsernameFromToken(token)` → parse claim
- `validateToken(token)` → boolean

#### `JwtAuthenticationFilter.java`
- Extends `OncePerRequestFilter`
- Extract Bearer token from `Authorization` header
- Validate → set `UsernamePasswordAuthenticationToken` in `SecurityContextHolder`

#### `SecurityConfig.java`
```java
@Bean
SecurityFilterChain filterChain(HttpSecurity http) {
    http
      .csrf(csrf -> csrf.disable())
      .sessionManagement(s -> s.sessionCreationPolicy(STATELESS))
      .authorizeHttpRequests(auth -> auth
          .requestMatchers("/api/auth/**").permitAll()
          .requestMatchers("/api/admin/**").hasRole("ADMIN")
          .anyRequest().authenticated()
      )
      .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);
    return http.build();
}
```

---

### 2.7 REST Controllers & Endpoints

> **Constraint**: All controller methods return `ResponseEntity<T>` or a plain POJO — never `Mono<>`, `Flux<>`, or `DeferredResult`. Use standard `@RestController` with `@GetMapping`, `@PostMapping`, etc. (Spring MVC annotations only).

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/login` | Public | Returns JWT |
| GET | `/api/dashboard/summary` | USER | Dashboard KPIs |
| GET | `/api/expenses` | USER | All expenses (supports `?keyword=&from=&to=`) |
| POST | `/api/expenses` | USER | Add expense |
| PUT | `/api/expenses/{id}` | USER | Update expense |
| DELETE | `/api/expenses/{id}` | USER | Delete expense |
| GET | `/api/expenses/summary?view=MONTHLY&year=2024&month=6` | USER | Pie chart data |
| GET | `/api/expenses/monthly-totals` | USER | Bar chart data |
| GET | `/api/income` | USER | All income records |
| POST | `/api/income` | USER | Add/update monthly income |
| DELETE | `/api/income/{id}` | USER | Delete income record |
| GET | `/api/trading` | USER | All F&O logs |
| POST | `/api/trading` | USER | Add F&O log |
| DELETE | `/api/trading/{id}` | USER | Delete log |
| GET | `/api/trading/summary` | USER | Profit/loss summary |
| GET | `/api/admin/users` | ADMIN | List all users |
| POST | `/api/admin/users` | ADMIN | Create user |
| PUT | `/api/admin/users/{id}/password` | ADMIN | Reset password |
| DELETE | `/api/admin/users/{id}` | ADMIN | Deactivate user |

---

### 2.8 Seed Data (`data.sql`)

```sql
-- Only inserts if table is empty
INSERT INTO users (username, password, role, active)
SELECT 'admin', '$2a$10$...bcryptHashOfAdmin123...', 'ADMIN', 1
WHERE NOT EXISTS (SELECT 1 FROM users WHERE username = 'admin');
```

> **Note to Claude Code**: Use `BCryptPasswordEncoder` in a `@Bean CommandLineRunner` instead of raw SQL to generate the initial admin user on first startup. Default credentials: `admin` / `Admin@123`.

---

## 3. Frontend Implementation

### 3.1 `package.json` — Key Dependencies

```json
{
  "dependencies": {
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "react-router-dom": "^6.22.0",
    "axios": "^1.6.0",
    "recharts": "^2.12.0",
    "react-hook-form": "^7.51.0",
    "date-fns": "^3.6.0",
    "lucide-react": "^0.378.0",
    "@tanstack/react-query": "^5.32.0"
  },
  "devDependencies": {
    "vite": "^5.2.0",
    "@vitejs/plugin-react": "^4.2.0",
    "tailwindcss": "^3.4.0",
    "postcss": "^8.4.0",
    "autoprefixer": "^10.4.0"
  }
}
```

---

### 3.2 Tailwind Config

```js
// tailwind.config.js
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          50:  "#e8f0fe",
          100: "#c5d8fd",
          400: "#669df6",
          500: "#4285f4",
          600: "#1a73e8",   // Gmail blue — main brand color
          700: "#1557b0",
          900: "#0d47a1",
        },
        surface: "#ffffff",
        muted:   "#f8f9fa",
        border:  "#e8eaed",
        text: {
          primary:   "#202124",
          secondary: "#5f6368",
          disabled:  "#9aa0a6",
        }
      },
      fontFamily: {
        sans:    ["DM Sans", "sans-serif"],
        heading: ["Sora", "sans-serif"],
      },
      borderRadius: { xl: "12px", "2xl": "16px" },
      boxShadow: {
        card: "0 1px 3px rgba(60,64,67,0.15), 0 1px 2px rgba(60,64,67,0.06)",
        "card-hover": "0 4px 12px rgba(60,64,67,0.2)",
      }
    }
  }
}
```

---

### 3.3 Google Fonts — Add to `index.html`

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Sora:wght@400;600;700&display=swap" rel="stylesheet">
```

---

### 3.4 `axiosClient.js`

```js
import axios from "axios";

const api = axios.create({ baseURL: "http://localhost:8080/api" });

api.interceptors.request.use(config => {
  const token = localStorage.getItem("jwt");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem("jwt");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

export default api;
```

---

### 3.5 `AuthContext.jsx`

```jsx
export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("user");
    return stored ? JSON.parse(stored) : null;
  });

  const login = async (username, password) => {
    const { data } = await api.post("/auth/login", { username, password });
    localStorage.setItem("jwt", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    setUser(data.user);
  };

  const logout = () => {
    localStorage.clear();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAdmin: user?.role === "ADMIN" }}>
      {children}
    </AuthContext.Provider>
  );
}
```

---

### 3.6 Routing — `App.jsx`

```jsx
<Routes>
  <Route path="/login" element={<LoginPage />} />
  <Route element={<ProtectedRoute />}>
    <Route element={<AppShell />}>
      <Route path="/" element={<DashboardPage />} />
      <Route path="/expenses" element={<ExpensesPage />} />
      <Route path="/income" element={<IncomePage />} />
      <Route path="/trading" element={<TradingPage />} />
      <Route path="/admin" element={<AdminRoute><AdminPage /></AdminRoute>} />
    </Route>
  </Route>
</Routes>
```

---

### 3.7 Layout Components

#### `AppShell.jsx`
- Full-height flex container: `<Sidebar />` (fixed, 240px wide) + main area
- Main area: `<TopBar />` (sticky, 64px) + `<Outlet />`

#### `Sidebar.jsx`
- White background, left border `border-r border-border`
- Logo / App name at top (use a small wallet icon from lucide-react)
- Nav items with active highlight: `bg-primary-50 text-primary-600 font-medium`
- Nav links: Dashboard, Expenses, Income, Trading, Admin (only if ADMIN)
- Logout button at bottom

#### `TopBar.jsx`
- Page title (dynamic per route)
- User avatar / username badge top-right
- Quick "Add Expense" button (`bg-primary-600 text-white`)

---

### 3.8 Pages — Detailed Component Spec

#### `LoginPage.jsx`
- Centered card (max-w-md, shadow-card, rounded-2xl)
- App logo + "Expense Manager" heading (font-heading)
- Username + Password inputs
- "Sign In" button (full-width, primary blue)
- Error toast on invalid credentials

#### `DashboardPage.jsx`

Render in this order:
1. **KPI Cards row** (4 cards side-by-side):
   - This Month's Expenses (red accent)
   - Monthly Income (green accent)
   - Monthly Investment (blue accent)
   - F&O Net P&L (profit green / loss red based on sign)
2. **Charts row** (2 columns):
   - `<ExpensePieChart />` — expense breakdown this month
   - `<MonthlyBarChart />` — last 6 months expenses bar
3. **Recent Expenses** — last 5, minimal table with category badge

#### `ExpensesPage.jsx`
- Header: "Expenses" title + "Add Expense" button (opens `<Modal>`)
- `<ExpenseFilters />` — search by keyword, date-from, date-to pickers, category dropdown
- `<ExpenseTable />` — sortable columns: Date, Description, Category, Amount, Actions (Edit/Delete)
- Tab bar: Daily | Monthly | Yearly → updates pie chart view below table

#### `IncomePage.jsx`
- Month/Year selector at top
- `<AddIncomeForm />` inline card: Salary + Investment fields
- `<IncomeTable />` — year grouped, showing month, salary, investment, total

#### `TradingPage.jsx`
- Summary strip: Total Profit | Total Loss | Net P&L (color coded)
- "Add Trade" button → modal with: Date, Instrument, Trade Type (PROFIT/LOSS), Amount, Notes
- `<TradingLogTable />` — Date, Instrument, Type (badge), Amount

#### `AdminPage.jsx`
- "Create User" button → modal with username, password, role fields
- `<UserList />` — table of all users with Role badge, Active status, Reset Password / Deactivate actions

---

### 3.9 Chart Components

#### `ExpensePieChart.jsx`
```jsx
// Use Recharts PieChart
// Props: { data: [{category, amount}], view: "DAILY"|"MONTHLY"|"YEARLY" }
// Colors: use a palette of 10 distinct brand-aligned colors
// Show legend below chart
// Tooltip: "₹{amount}" formatted with Indian locale (en-IN)
```

Colors array (use in order):
`["#1a73e8","#ea4335","#34a853","#fbbc04","#ff6d00","#46bdc6","#7c4dff","#f06292","#00897b","#8d6e63"]`

#### `MonthlyBarChart.jsx`
```jsx
// Use Recharts BarChart
// X-axis: "Jan 2024", "Feb 2024" … last 12 months
// Y-axis: ₹ amount
// Bar color: primary-600 (#1a73e8)
// Tooltip formatted in Indian locale
```

---

### 3.10 Reusable UI Components

#### `Card.jsx`
```jsx
// <Card> wraps children in: rounded-xl bg-surface shadow-card p-6
// Optional: <Card.Header>, <Card.Body>, <Card.Footer>
```

#### `Button.jsx`
```jsx
// variants: "primary" (blue), "secondary" (outlined), "danger" (red), "ghost"
// sizes: "sm", "md", "lg"
// Always show loading spinner when disabled + loading prop
```

#### `Input.jsx`
```jsx
// Full-width, rounded-lg border border-border
// Focus: ring-2 ring-primary-600 border-primary-600
// Error state: border-red-500 + error message below
```

#### `Modal.jsx`
```jsx
// Backdrop: fixed inset-0 bg-black/40 backdrop-blur-sm
// Dialog: centered, max-w-lg, rounded-2xl, shadow-xl
// Header with title + X close button
// Footer with Cancel + primary action buttons
```

#### `Badge.jsx`
```jsx
// category badges: small pill with category-specific bg color
// role badges: ADMIN (blue), USER (gray)
// trade type: PROFIT (green), LOSS (red)
```

---

### 3.11 Number Formatting

Format all currency values using Indian numbering system throughout:
```js
const formatINR = (amount) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 })
    .format(amount);
```

---

## 4. Database Schema (Auto-created by Hibernate, shown for reference)

```sql
CREATE TABLE users (
    id       INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role     TEXT NOT NULL CHECK(role IN ('ADMIN','USER')),
    active   INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE expenses (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id     INTEGER NOT NULL REFERENCES users(id),
    description TEXT NOT NULL,
    amount      REAL NOT NULL,
    category    TEXT NOT NULL,
    date        TEXT NOT NULL,   -- ISO-8601: YYYY-MM-DD
    notes       TEXT
);

CREATE TABLE income (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id    INTEGER NOT NULL REFERENCES users(id),
    salary     REAL NOT NULL,
    investment REAL NOT NULL,
    month      INTEGER NOT NULL,
    year       INTEGER NOT NULL,
    notes      TEXT,
    UNIQUE(user_id, month, year)
);

CREATE TABLE trading_logs (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id     INTEGER NOT NULL REFERENCES users(id),
    trade_date  TEXT NOT NULL,
    instrument  TEXT NOT NULL,
    trade_type  TEXT NOT NULL CHECK(trade_type IN ('PROFIT','LOSS')),
    amount      REAL NOT NULL,
    notes       TEXT
);
```

---

## 5. Implementation Order for Claude Code

Follow this sequence to avoid dependency issues:

### Phase 1 — Backend Foundation
1. Create Maven project with `pom.xml`
2. Create `application.properties`
3. Implement all entities (`User`, `Expense`, `Income`, `TradingLog`)
4. Implement all repositories
5. Implement `JwtTokenProvider`, `JwtAuthenticationFilter`, `CustomUserDetailsService`
6. Implement `SecurityConfig`
7. Create seed admin user via `CommandLineRunner`

### Phase 2 — Backend Business Logic
8. Implement all DTOs
9. Implement `UserService` + `AuthController`
10. Implement `ExpenseService` + `ExpenseController`
11. Implement `IncomeService` + `IncomeController`
12. Implement `TradingLogService` + `TradingLogController`
13. Implement `DashboardController`
14. Implement `GlobalExceptionHandler`
15. **Test all endpoints** with curl or HTTP client before frontend

### Phase 3 — Frontend Foundation
16. Scaffold with `npm create vite@latest frontend -- --template react`
17. Install all dependencies
18. Configure Tailwind, update `index.html` with Google Fonts
19. Implement `axiosClient.js`
20. Implement `AuthContext`, `ProtectedRoute`, `AdminRoute`
21. Implement routing in `App.jsx`
22. Implement all reusable UI components (`Button`, `Input`, `Modal`, `Card`, `Badge`, `Spinner`)

### Phase 4 — Frontend Pages
23. Implement `LoginPage`
24. Implement `AppShell`, `Sidebar`, `TopBar`
25. Implement `DashboardPage` with KPI cards
26. Implement `ExpensePieChart` and `MonthlyBarChart`
27. Implement `ExpensesPage` (table, filters, add/edit modal)
28. Implement `IncomePage`
29. Implement `TradingPage`
30. Implement `AdminPage`

### Phase 5 — Polish
31. Add loading states (skeletons or spinner) to all data-fetching components
32. Add toast notifications for success/error actions
33. Ensure fully responsive (sidebar collapses on mobile using hamburger)
34. Validate all forms with `react-hook-form`

---

## 6. Running the Application

### Backend
```bash
cd backend
mvn spring-boot:run
# Starts on http://localhost:8080
# SQLite DB file: expense_manager.db created in project root
# Default admin: admin / Admin@123
```

### Frontend
```bash
cd frontend
npm install
npm run dev
# Starts on http://localhost:5173
```

---

## 7. Key Design Decisions & Constraints

| Concern | Decision |
|---------|----------|
| **Programming model** | Synchronous / blocking Spring MVC only. No WebFlux, no reactive types, no `@Async` |
| **Embedded server** | Tomcat (Spring Boot default). No Netty, no Undertow |
| **Deployment** | Run directly with `mvn spring-boot:run` and `npm run dev`. No Docker, no containers, no CI/CD |
| Auth | Stateless JWT; token stored in `localStorage` |
| DB | SQLite via `sqlite-jdbc` + Hibernate; no migration tool needed (ddl-auto=update) |
| User isolation | All queries filtered by `user_id`; users cannot see each other's data |
| Admin scope | Only ADMIN can create/list/deactivate users; data access remains per-user |
| Currency | All amounts stored as REAL (SQLite); displayed with Indian locale `en-IN` |
| Date handling | Stored as `LocalDate` (TEXT in SQLite as ISO-8601); frontend uses `date-fns` |
| CORS | `CorsConfig.java` allows `http://localhost:5173`; restrict in production |
| Password reset | Admin resets password; user cannot self-reset in MVP (add forgot-password later) |

---

## 8. Out of Scope (Future Enhancements)

- Export to CSV/PDF
- Email notifications / monthly summaries
- Multi-currency support
- OAuth2 / Social login
- Budget limits & alerts
- Recurring expenses

---

*End of Implementation Plan. Feed this file to Claude Code and follow the phased implementation order.*
