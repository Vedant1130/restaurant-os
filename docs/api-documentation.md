# Restaurant OS — API Design Baseline

**Version:** 1.0 | **Status:** Proposed route inventory; contracts to be finalized per module

## 1. Conventions

- Base path: `/api/v1` (recommended; confirm during server setup).
- JSON request/response bodies unless a file upload is explicitly required.
- Authentication: bearer access token for protected APIs.
- Validation: Zod at request boundaries.
- Tenant context: resolved server-side from authenticated membership.
- Branch scope: verified against membership permissions.
- Pagination: cursor or page-based pagination with a consistent response contract.
- Errors: consistent machine-readable error codes and human-readable messages.

Suggested success envelope:

```json
{
  "success": true,
  "data": {},
  "meta": {}
}
```

Suggested error envelope:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": []
  }
}
```

Do not expose stack traces, database details, secrets or internal provider payloads to clients.

## 2. Authentication

| Method | Route | Purpose |
|---|---|---|
| POST | `/auth/register` | Create user account where open registration is supported |
| POST | `/auth/login` | Authenticate |
| POST | `/auth/refresh` | Rotate/refresh session |
| POST | `/auth/logout` | Revoke session |
| POST | `/auth/forgot-password` | Start password recovery |
| POST | `/auth/reset-password` | Complete password recovery |
| GET | `/auth/me` | Current user and permitted memberships |

## 3. Platform administration

| Method | Route | Purpose |
|---|---|---|
| POST | `/platform/restaurants` | Create restaurant |
| GET | `/platform/restaurants` | List/manage tenants |
| PATCH | `/platform/restaurants/:id/status` | Change tenant status |
| POST | `/platform/restaurants/:id/invitations` | Invite owner |
| CRUD | `/platform/plans` | Manage subscription plans |
| GET | `/platform/analytics` | Platform-level reporting |

All routes require explicit platform permissions and audit logging.

## 4. Restaurant and branch management

| Method | Route | Purpose |
|---|---|---|
| POST | `/restaurants` | Self-service restaurant creation |
| GET | `/restaurants/current` | Current tenant details |
| PATCH | `/restaurants/current` | Update restaurant profile |
| GET | `/branches` | List permitted branches |
| POST | `/branches` | Create branch |
| GET | `/branches/:id` | Branch details |
| PATCH | `/branches/:id` | Update branch |
| PATCH | `/branches/:id/status` | Activate/deactivate branch |

## 5. Membership and staff

| Method | Route | Purpose |
|---|---|---|
| GET | `/memberships` | List restaurant memberships |
| POST | `/memberships/invitations` | Invite staff |
| PATCH | `/memberships/:id` | Change role/branch scope |
| PATCH | `/memberships/:id/status` | Activate/deactivate membership |
| GET | `/permissions` | Get effective permissions |

## 6. Subscription and configuration

| Method | Route | Purpose |
|---|---|---|
| GET | `/subscriptions/current` | Current subscription |
| POST | `/subscriptions/checkout` | Start subscription checkout |
| POST | `/subscriptions/cancel` | Request cancellation |
| GET | `/settings` | Read restaurant settings |
| PATCH | `/settings` | Update validated settings |
| GET | `/features` | Effective feature entitlements |

The backend must reject settings that exceed the subscription entitlement.

## 7. Menu, departments and stations

| Method | Route | Purpose |
|---|---|---|
| CRUD | `/menu/categories` | Manage categories |
| CRUD | `/menu/items` | Manage menu items |
| GET | `/menu/items/:id` | Item details |
| PATCH | `/menu/items/:id/availability` | Change availability |
| CRUD | `/departments` | Manage departments |
| CRUD | `/stations` | Manage preparation stations |
| PATCH | `/menu/items/:id/routing` | Configure department/station routing |

CRUD means the appropriate GET, POST, PATCH and DELETE/archival operations. Hard deletion of records referenced by orders should generally be avoided.

## 8. Tables and QR

| Method | Route | Purpose |
|---|---|---|
| CRUD | `/tables` | Manage tables |
| POST | `/qr-codes` | Create QR configuration |
| GET | `/qr-codes` | List QR configurations |
| POST | `/qr-codes/:id/rotate` | Rotate/revoke token |
| PATCH | `/qr-codes/:id/status` | Activate/deactivate QR |
| GET | `/public/qr/:token` | Resolve public QR context |

Public QR resolution must be rate-limited and must not expose internal IDs or private restaurant data unnecessarily.

## 9. Public customer ordering

| Method | Route | Purpose |
|---|---|---|
| GET | `/public/menu/:token` | Fetch menu allowed by QR scope |
| POST | `/public/table-sessions/:token/join` | Join/open session if policy allows |
| POST | `/public/orders` | Submit customer order |
| GET | `/public/orders/:accessToken` | Read authorized order status |
| POST | `/public/orders/:accessToken/cancel-request` | Request cancellation if allowed |

The server resolves tenant, branch, table and department scope from the QR token. The client cannot choose arbitrary tenant IDs or prices.

## 10. Table sessions and orders

| Method | Route | Purpose |
|---|---|---|
| GET | `/table-sessions` | List authorized sessions |
| POST | `/table-sessions` | Open session through authorized staff |
| GET | `/table-sessions/:id` | Session details |
| POST | `/table-sessions/:id/orders` | Add an order to session |
| POST | `/table-sessions/:id/request-bill` | Request bill |
| POST | `/table-sessions/:id/close` | Close session under policy |
| GET | `/orders` | List authorized orders |
| GET | `/orders/:id` | Order details |
| PATCH | `/orders/:id/status` | Validated status transition |

## 11. Kitchen

| Method | Route | Purpose |
|---|---|---|
| GET | `/kitchen/tickets` | List tickets for authorized station |
| GET | `/kitchen/tickets/:id` | Ticket details |
| PATCH | `/kitchen/tickets/:id/status` | Update ticket state |
| PATCH | `/kitchen/tickets/:id/items/:itemId/status` | Update item state if item-level workflow is enabled |

## 12. POS and billing

| Method | Route | Purpose |
|---|---|---|
| POST | `/pos/orders` | Create staff-entered order |
| POST | `/billing/table-sessions/:id/preview` | Preview consolidated bill |
| POST | `/billing/table-sessions/:id/finalize` | Finalize bill |
| GET | `/billing/:id` | Read bill |
| GET | `/billing/:id/receipt` | Generate/read receipt |

## 13. Payments

| Method | Route | Purpose |
|---|---|---|
| POST | `/payments/intents` | Create online payment request |
| POST | `/payments/counter` | Record counter payment |
| GET | `/payments/:id` | Payment status |
| POST | `/payments/webhooks/:provider` | Provider webhook endpoint |
| POST | `/payments/:id/refund` | Initiate authorized refund |

Webhook routes verify provider signatures and process events idempotently. Never trust a browser callback as proof of payment.

## 14. Analytics

| Method | Route | Purpose |
|---|---|---|
| GET | `/analytics/overview` | Summary metrics |
| GET | `/analytics/sales` | Sales trends |
| GET | `/analytics/items` | Menu-item performance |
| GET | `/analytics/departments` | Department performance |
| GET | `/analytics/branches` | Branch comparisons |
| GET | `/analytics/payments` | Payment breakdown |

All analytics endpoints enforce tenant and branch scope and use documented metric definitions.

## 15. Realtime events

Suggested Socket.IO events:
- `order.created`
- `ticket.created`
- `ticket.status_changed`
- `order.status_changed`
- `table_session.updated`
- `notification.created`

Clients must authenticate and be authorized before joining rooms. API reads remain the source of truth after reconnects.

## 16. API implementation checklist

For each endpoint:
1. Define request and response schemas.
2. Define authentication requirements.
3. Define permission and tenant scope.
4. Define branch scope.
5. Define validation and error codes.
6. Define idempotency/concurrency behavior where needed.
7. Add unit and integration tests.
8. Add API documentation and examples.
9. Verify unauthorized and cross-tenant requests fail.
