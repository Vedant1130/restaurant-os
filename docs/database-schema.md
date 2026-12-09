# Restaurant OS — Database Design

**Version:** 1.0 | **Status:** Conceptual baseline; refine before model implementation

This document defines collections and relationships. It is not yet a final Mongoose schema contract. Field names, enums, indexes and validation must be finalized in implementation tasks.

## 1. Modeling conventions

- Use MongoDB ObjectIds for internal references.
- Tenant-owned records include `restaurantId`.
- Branch-scoped records include `branchId`.
- Include `createdAt` and `updatedAt` timestamps.
- Add `createdBy`/`updatedBy` where auditability matters.
- Use explicit status enums.
- Avoid unbounded arrays in parent documents.
- Snapshot commercial details into orders and payment records.
- Store money as integer minor units (e.g. paise) or a carefully defined Decimal128 strategy; do not use binary floating-point for financial calculations.
- Store dates in UTC and apply the restaurant/branch timezone for reporting and display.

## 2. Core collections

### restaurants
Suggested fields:
- `_id`
- `name`
- `slug`
- `logoAssetId`
- `status` (`pending`, `active`, `suspended`, `closed`)
- `defaultTimezone`
- `defaultCurrency`
- `createdBy`
- timestamps

Indexes:
- Unique `slug` (global, unless product later chooses tenant-specific domains).
- `status`.

### branches
- `_id`
- `restaurantId`
- `name`
- `code`
- `address`
- `timezone`
- `status`
- timestamps

Indexes:
- Unique `{ restaurantId, code }`.
- `{ restaurantId, status }`.

### users
- `_id`
- `name`
- `email`
- `phone`
- `passwordHash`
- `status`
- `emailVerifiedAt`
- `lastLoginAt`
- timestamps

Indexes:
- Unique normalized email, subject to account identity policy.
- Phone index if phone-based login is adopted.

### memberships
Connects users to restaurants and defines their tenant roles.
- `_id`
- `restaurantId`
- `userId`
- `role` (`owner`, `manager`, `cashier`, `kitchen`, `waiter`)
- `branchIds` or explicit branch assignment records
- `permissionOverrides` if supported
- `status`
- timestamps

Indexes:
- Unique `{ restaurantId, userId }`.
- `{ userId, status }`.
- `{ restaurantId, branchIds }` as appropriate to the final representation.

Platform Admin should be represented through a separate platform-level authorization model or explicit platform role/permission system, not a fake restaurant membership.

### plans
- `_id`
- `name`
- `code`
- `price`
- `billingInterval`
- `features`
- `limits`
- `status`
- timestamps

### subscriptions
- `_id`
- `restaurantId`
- `planId`
- `status`
- `currentPeriodStart`
- `currentPeriodEnd`
- `trialEndsAt`
- `provider`
- `providerSubscriptionId`
- timestamps

Indexes:
- `{ restaurantId, status }`.
- Unique provider identifiers where applicable.

### restaurantSettings
- `_id`
- `restaurantId`
- `branding`
- `ordering`
- `billing`
- `notifications`
- `modulePreferences`
- `publishedVersion`
- timestamps

Use a bounded settings document. Validate allowed keys and values server-side.

### categories
- `_id`
- `restaurantId`
- optional `branchId` if categories vary by branch
- `name`
- `description`
- `sortOrder`
- `status`
- timestamps

### menuItems
- `_id`
- `restaurantId`
- optional `branchId` for branch-specific availability/overrides
- `categoryId`
- `departmentIds`
- `name`
- `description`
- `imageAssetId`
- `basePriceMinor`
- `currency`
- `variants`
- `modifierGroupIds`
- `availability`
- `status`
- timestamps

Keep item configuration bounded. If variants/modifiers become large or independently managed, model them as separate collections.

### departments
- `_id`
- `restaurantId`
- optional `branchId` (decision: global, branch-specific or both must be finalized)
- `name`
- `code`
- `description`
- `sortOrder`
- `status`
- timestamps

Indexes:
- Unique `{ restaurantId, branchId, code }` with an appropriate strategy for global departments.
- `{ restaurantId, status }`.

### preparationStations
- `_id`
- `restaurantId`
- `branchId`
- `name`
- `departmentIds`
- `status`
- `displaySettings`
- timestamps

A station is a preparation destination, not necessarily the same thing as a menu department.

### tables
- `_id`
- `restaurantId`
- `branchId`
- `label` or `number`
- `section`
- `capacity`
- `status`
- timestamps

Indexes:
- Unique `{ restaurantId, branchId, label }`.

### qrCodes
- `_id`
- `restaurantId`
- `branchId`
- optional `tableId`
- `scopeType` (`full_menu`, `department`, `table`, `counter`)
- `departmentIds`
- `tokenHash`
- `status`
- `expiresAt` if applicable
- `createdBy`
- `revokedAt`
- timestamps

Never store a reusable raw secret token if a hash lookup design is used. Generate high-entropy random tokens and only show the raw token when generating the QR URL.

### tableSessions
- `_id`
- `restaurantId`
- `branchId`
- `tableId`
- `sessionNumber`
- `status` (`open`, `bill_requested`, `payment_pending`, `closed`, `cancelled`)
- `openedAt`
- `closedAt`
- `openedBy`
- `closedBy`
- timestamps

Indexes:
- `{ restaurantId, branchId, tableId, status }`.
- A partial unique index may enforce one open session per table, after confirming the desired business rule.

### orders
- `_id`
- `restaurantId`
- `branchId`
- `tableSessionId` (nullable for takeaway/counter)
- `tableId` (nullable)
- `source` (`customer_qr`, `pos`, `waiter`)
- `status`
- `idempotencyKey`
- `items` (bounded order snapshot)
- `subtotalMinor`
- `discountMinor`
- `taxMinor`
- `serviceChargeMinor`
- `totalMinor`
- `currency`
- `customerAccessTokenHash` or equivalent secure tracking mechanism
- `statusHistory`
- timestamps

Indexes:
- Unique `{ restaurantId, idempotencyKey }` where idempotency key is supplied.
- `{ restaurantId, branchId, createdAt }`.
- `{ restaurantId, tableSessionId, createdAt }`.
- `{ restaurantId, status, createdAt }`.

### orderTickets
- `_id`
- `restaurantId`
- `branchId`
- `orderId`
- `tableSessionId`
- `preparationStationId`
- `departmentId`
- `status`
- `items` (ticket item snapshots)
- `priority`
- `acceptedAt`
- `startedAt`
- `readyAt`
- `completedAt`
- timestamps

Indexes:
- `{ restaurantId, branchId, preparationStationId, status, createdAt }`.
- `{ restaurantId, orderId }`.

### payments
- `_id`
- `restaurantId`
- `branchId`
- `orderIds` and/or `tableSessionId`
- `method` (`online`, `cash`, `counter_other`)
- `provider`
- `providerPaymentId`
- `status` (`created`, `pending`, `authorized`, `captured`, `failed`, `refunded`, `partially_refunded`)
- `amountMinor`
- `currency`
- `idempotencyKey`
- `verifiedAt`
- timestamps

Indexes:
- Unique provider payment/event identifiers as appropriate.
- `{ restaurantId, tableSessionId, status }`.

### expenses
- `_id`
- `restaurantId`
- `branchId`
- `category`
- `amountMinor`
- `currency`
- `description`
- `occurredAt`
- `createdBy`
- timestamps

### notifications
- `_id`
- `restaurantId`
- optional `branchId`
- `recipientUserId` or recipient scope
- `type`
- `payload`
- `readAt`
- timestamps

### auditLogs
Recommended for sensitive actions:
- `_id`
- `actorUserId`
- `restaurantId` where applicable
- `branchId` where applicable
- `action`
- `resourceType`
- `resourceId`
- safe metadata
- timestamp

Do not store passwords, access tokens, payment secrets or unnecessary sensitive data in logs.

## 3. Key relationships

- Restaurant has many branches.
- Restaurant has many memberships.
- User has many memberships.
- Restaurant has one active settings configuration.
- Restaurant has departments and menu categories.
- Menu items belong to categories and can be associated with departments.
- Branch has tables and preparation stations.
- QR codes resolve to a restaurant/branch and optionally a table and department scope.
- Table has table sessions over time.
- Table session has many orders.
- Order has many preparation tickets and payment records.
- Preparation ticket routes to a preparation station.

## 4. Department QR example

A café configures:
- Food department -> Hot Kitchen.
- Drinks department -> Drinks Counter.
- Desserts department -> Dessert Station.

It creates:
- Food QR for table 12.
- Drinks QR for table 12.
- Full-menu QR for table 12.

A customer submits a drinks order and then a food order. Both orders reference the same open table session, while each generates the appropriate station ticket. The session can later be billed together.

## 5. Financial data rules

- Never calculate totals using client-submitted prices.
- Store amounts in minor units or a consistent decimal representation.
- Snapshot applied tax/charge rates and amounts.
- Define whether revenue analytics include or exclude tax, discounts, refunds and service charges.
- Reconcile payment provider events idempotently.
- Preserve an audit trail for adjustments and refunds.

## 6. Deferred inventory

No inventory collections or stock deduction logic are required for the MVP. Future collections may include inventory items, recipes, suppliers, purchase orders and stock movements. Do not create speculative models until inventory requirements are approved.

## 7. Schema implementation checklist

Before each model is implemented:
1. Confirm tenant and branch scope.
2. Define fields and enums.
3. Define required/optional fields.
4. Define indexes and uniqueness.
5. Define deletion/archive behavior.
6. Define validation and ownership rules.
7. Add model tests.
8. Add tenant-isolation tests.
