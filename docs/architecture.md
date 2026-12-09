# Restaurant OS — System Architecture

**Version:** 1.0 | **Status:** Initial baseline

## 1. Architecture overview

Restaurant OS uses a multi-tenant modular-monolith architecture.

- One backend deployment initially.
- Clearly separated domain modules.
- Shared MongoDB Atlas deployment with tenant-scoped documents.
- Three frontend applications in a pnpm monorepo.
- Socket.IO for authorized real-time events.
- External payment provider and object storage integrations.

Microservices are not part of the MVP. Modules may be extracted later if scaling or organizational needs justify it.

## 2. High-level components

### Client applications
1. `admin-web`: owner, manager, cashier, waiter and platform administration experiences, with role-aware navigation.
2. `customer-web`: public QR menu, cart, checkout and order tracking.
3. `kitchen-web`: station-specific preparation display.

### Backend
Node.js + Express API with:
- Authentication and membership resolution.
- Authorization and tenant/branch scope enforcement.
- Request validation.
- Domain modules.
- Centralized error handling.
- Socket.IO event delivery.
- External provider adapters.

### Data and infrastructure
- MongoDB Atlas with Mongoose.
- Object storage for logos and menu images.
- Payment gateway integration.
- Centralized logs, metrics and error monitoring.
- Backups and recovery procedures.

## 3. Backend module boundaries

Suggested modules:
- `auth`
- `users`
- `restaurants`
- `memberships`
- `branches`
- `subscriptions`
- `entitlements`
- `settings`
- `menu`
- `departments`
- `stations`
- `tables`
- `qr`
- `table-sessions`
- `orders`
- `order-tickets`
- `payments`
- `pos`
- `analytics`
- `notifications`
- `audit`

Each module should own its routes/controllers, service logic, data models and validation schemas. Modules should call other modules through service interfaces rather than importing each other's internal implementation arbitrarily.

## 4. Multi-tenancy and authorization

### Tenant resolution
For authenticated requests:
1. Validate the access token.
2. Resolve the active restaurant membership.
3. Verify membership status and requested branch scope.
4. Attach trusted tenant context to the request.
5. Apply tenant and branch scope to all relevant reads and writes.

For public QR requests:
1. Receive an opaque QR token.
2. Hash/lookup the token.
3. Verify it is active and not expired/revoked.
4. Resolve restaurant, branch, table and permitted department scope.
5. Apply public endpoint rate limits and order constraints.

Never trust a client-supplied `restaurantId`, `branchId`, role or permission as proof of access.

### Isolation strategy
Use shared collections with `restaurantId` on tenant-owned documents. Include `branchId` on branch-scoped documents. Create compound indexes that begin with tenant scope for common queries. Centralize tenant-scoped repository/query helpers and test for cross-tenant access.

Platform Admin access must be explicit, permissioned and audited; it must not become an accidental bypass in ordinary tenant APIs.

## 5. Customization and entitlement evaluation

Keep subscription entitlements separate from owner preferences.

Effective access is determined by:
- Plan entitlement.
- Subscription status and limits.
- Restaurant configuration (owner may turn an entitled feature off).
- User permission.
- Branch applicability.

A disabled or unavailable feature must be enforced by backend APIs, not merely hidden in the UI. Configuration writes must be validated against the active plan.

## 6. Department QR and kitchen routing

### Domain concepts
- Department: business grouping such as Food, Drinks or Desserts.
- Preparation station: operational destination such as Hot Kitchen or Drinks Counter.
- QR configuration: public entry point with a defined scope.
- Table session: active dining context.
- Order: customer submission.
- Order ticket: preparation work routed to a station.

### Recommended flow
QR token -> QR resolver -> public menu scope -> customer cart -> server-side price/availability validation -> order -> tickets grouped by preparation station -> Socket.IO events -> kitchen updates -> customer/staff updates.

A department-specific QR filters the public menu to its permitted department scope. A full-menu QR can expose all published departments. A table session can contain multiple order submissions from different QR codes. The system should retain separate orders/tickets while allowing a consolidated session bill.

### Important design rule
Do not equate department and preparation station. A department is a menu/business classification; a station is where work is prepared. They may have a default mapping, but a department may route to more than one station and a station may serve more than one department if the restaurant configures it.

## 7. Order, ticket and payment consistency

- Order state, ticket state and payment state are separate state machines.
- An order may generate multiple tickets.
- Ticket completion does not automatically mean the entire table session is paid.
- Payment success must be confirmed server-side.
- Use idempotency keys for order creation and payment operations.
- Use MongoDB transactions for critical multi-document changes where needed.
- Use an outbox/retry strategy if reliable event delivery becomes necessary; do not rely on an in-memory Socket.IO emit as the only record of a business event.

## 8. Real-time communication

Socket.IO rooms should be scoped to trusted restaurant and branch identifiers, with authorization at connection and subscription time. Customer connections must be scoped to their specific order/session access token. Clients should recover state through authenticated API reads after reconnecting; sockets are notifications, not the system of record.

Example event names:
- `order.created`
- `ticket.created`
- `ticket.status_changed`
- `order.status_changed`
- `table_session.updated`

## 9. Payment integration

Use a provider adapter so the application domain is not coupled to one gateway. For an Indian launch, Razorpay may be evaluated, subject to current commercial, compliance and technical review.

The server creates payment requests. Provider signatures/webhooks are verified server-side. Webhook handling must be idempotent and reconcile payment state. The browser redirect or client callback alone is never proof of payment.

## 10. Monorepo structure

```text
restaurant-os/
├── apps/
│   ├── admin-web/
│   ├── customer-web/
│   └── kitchen-web/
├── server/
│   └── src/
│       ├── config/
│       ├── middleware/
│       ├── modules/
│       ├── sockets/
│       ├── utils/
│       └── app.js
├── packages/
│   ├── shared/
│   ├── validation/
│   └── ui/
├── docs/
├── package.json
├── pnpm-workspace.yaml
└── README.md
```

## 11. Frontend boundaries

- Admin app owns restaurant management and staff workflows.
- Customer app is public-facing, mobile-first and installable as a PWA if desired.
- Kitchen app is optimized for large displays/tablets and station queues.
- Shared packages may contain design tokens, reusable primitives, shared validation and API contracts.
- Do not share privileged server logic with browser bundles.

## 12. Security baseline

- Helmet and appropriate CORS allowlists.
- Rate limits on authentication and public QR endpoints.
- Zod validation at API boundaries.
- Password hashing with bcrypt or Argon2.
- Secure refresh-token lifecycle and cookie settings where cookies are used.
- CSRF protections when cookie-based authentication requires them.
- No secrets in source control.
- Audit important permission, payment, subscription and configuration changes.
- Restrict image uploads by size, MIME type and storage policy.
- Keep dependencies updated and scan them periodically.

## 13. Deployment evolution

Initial environments:
- Local development.
- Staging.
- Production.

Keep environment-specific configuration outside source control. Production MongoDB must support transactions. Use managed object storage for media and a managed hosting strategy for the API and frontend applications. Add monitoring, structured logs, health checks, backups and rollback procedures before production launch.

## 14. Architecture decision records

Record material decisions in `docs/adr/` using:
- Context.
- Decision.
- Alternatives considered.
- Consequences.
- Date and status.

Initial decisions:
- Modular monolith for MVP.
- pnpm monorepo.
- MongoDB with Mongoose.
- Shared database with logical tenant isolation.
- Separate customer, admin and kitchen frontends.
- Department and station are distinct concepts.
- Inventory and AI deferred.
