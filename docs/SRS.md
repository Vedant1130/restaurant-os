# Restaurant OS — Software Requirements Specification

**Version:** 1.0  
**Status:** Initial baseline — pre-development  
**Product type:** Multi-tenant restaurant-management SaaS

## 1. Purpose

Restaurant OS is a customizable platform for cafés, restaurants, bakeries, quick-service restaurants, cloud kitchens and multi-branch restaurant groups. It combines restaurant operations, QR-based ordering, POS and billing, kitchen workflows, payments and analytics.

This document defines the initial product scope and functional requirements. Detailed technical contracts may evolve during implementation; material changes must be reflected here.

## 2. Product goals

- Simplify day-to-day restaurant operations.
- Give customers a convenient QR-based ordering experience.
- Support department-specific ordering and preparation workflows.
- Let each restaurant configure its enabled features and customer experience.
- Support independent restaurants and multi-branch groups.
- Provide useful sales and operational analytics.
- Monetize through subscription plans and feature entitlements.

## 3. Scope

### 3.1 Initial release

1. Authentication and authorization.
2. Restaurant onboarding through self-registration and platform-admin creation.
3. Restaurant and branch management.
4. Staff membership and role-based permissions.
5. Subscription plans and feature entitlements.
6. Restaurant branding and operational customization.
7. Menu categories, items, variants and modifiers.
8. Configurable departments and preparation stations.
9. Table and QR-code management.
10. Customer QR menu, cart and order placement.
11. Table sessions and consolidated billing.
12. POS and billing.
13. Kitchen display and real-time order updates.
14. Online and counter payment workflows.
15. Sales and operational analytics.

### 3.2 Explicitly deferred

- Inventory and ingredient management.
- AI assistant, recommendations and forecasting.
- Advanced supplier and purchase-order workflows.

The data model should not prevent these capabilities being added later. Deferred features must not be represented as implemented functionality.

## 4. Users and roles

| Role | Main responsibilities |
|---|---|
| Platform Admin | Manage SaaS tenants, plans, platform settings and support |
| Owner | Manage restaurant/group settings, branches, staff, subscriptions and reports |
| Manager | Manage assigned branch operations, menu availability, tables and orders |
| Cashier | POS, billing, payment collection and receipts |
| Kitchen Staff | View assigned station tickets and update preparation status |
| Waiter | Manage assigned tables, create/add orders and request bills |

Permissions must be enforced by the backend. A role name alone is not sufficient: access must also be constrained by restaurant membership, branch assignment and specific permission grants. Platform Admin is a platform-level role and is not automatically a restaurant member.

## 5. Functional requirements

### FR-01 Authentication and account security
- Users can register, sign in and sign out.
- Passwords are securely hashed.
- Access and refresh-token lifecycle is managed securely.
- Password recovery is supported.
- Authenticated endpoints enforce authorization.
- Refresh-token revocation and session invalidation are supported.

### FR-02 Restaurant onboarding
- A restaurant owner can self-register and create a restaurant.
- A Platform Admin can create a restaurant and invite/assign its owner.
- Onboarding captures restaurant identity and an initial branch.
- Subscription selection/assignment and initial setup are supported.
- Restaurant status and onboarding progress are tracked.

### FR-03 Restaurant and branch management
- Owners can create, update and deactivate branches.
- Branches belong to exactly one restaurant.
- Staff can be assigned to permitted branches.
- Branch-specific operational settings can be configured.
- Group-level and branch-level reporting can be distinguished.

### FR-04 Membership and RBAC
- A user can have memberships in one or more restaurants where permitted.
- Memberships define role, permissions and branch scope.
- The backend derives tenant context from authenticated membership, not an untrusted client-supplied tenant ID.
- All relevant queries and mutations enforce tenant and branch scope.

### FR-05 Subscription and feature entitlements
- Plans define feature entitlements and configurable limits.
- A restaurant has a subscription and entitlement state.
- Owners can disable features that their plan allows.
- Owners cannot enable features not included in their plan.
- Server-side checks enforce entitlements; hiding a UI control is not sufficient.
- Subscription status, renewal and expiry are recorded.

### FR-06 Restaurant customization
- Owners can configure branding, logo, colors and theme.
- Owners can configure ordering modes and permitted payment methods.
- Owners can configure billing options such as applicable taxes and service charges.
- Owners can enable or disable entitled operational modules.
- Configuration is validated against plan entitlements and permissions.
- Public customer pages apply the restaurant's published configuration.

### FR-07 Menu management
- Authorized staff can create and manage categories and menu items.
- Items support name, description, image, price and availability.
- Items can have variants and configurable modifiers/add-ons.
- Items can be associated with one or more departments where the business rules allow it.
- Customer-visible prices and item details are validated and served by the backend.
- Orders preserve an immutable snapshot of item names, prices, taxes and selected modifiers at order time.

### FR-08 Departments and preparation stations
- Restaurants can create, rename, activate and deactivate departments.
- Examples include Food, Drinks, Desserts, Bakery, Starters and Main Course.
- Departments may be configured at restaurant or branch scope, according to the final business rule.
- Preparation stations are configurable, such as Food Kitchen, Drinks Counter or Dessert Station.
- Menu items can be routed to a preparation station.
- Department and station configuration is not hardcoded.

### FR-09 QR-code management
The platform supports:
- Full-menu QR codes.
- Department-specific QR codes.
- Table-specific QR codes.
- Counter/takeaway QR codes.

A QR configuration resolves to a restaurant, branch, optional table/session context and permitted department/menu scope. QR tokens must be cryptographically random, unguessable and stored as hashes where practical. QR codes can be generated, printed, deactivated and rotated. Server-side validation is mandatory.

### FR-10 Customer ordering
- Customers can order without creating an account.
- Customers can browse the menu permitted by the scanned QR.
- Customers can select variants and modifiers.
- Customers can add items to a cart and submit an order.
- The server revalidates item availability, price, tax and QR scope at checkout.
- Customers can see their order status using a secure order-access mechanism.
- A customer using a department QR sees only the permitted department scope, while a full-menu QR can show the complete enabled menu.

### FR-11 Table sessions and consolidated orders
- A table can have an active dining session.
- A session can contain multiple order submissions.
- A customer can order from more than one department QR during the same session.
- Separate preparation tickets are generated for the appropriate stations.
- All relevant orders remain linked to the table session.
- Authorized staff can generate a consolidated bill for the session.
- Session closure follows payment and operational rules configured by the restaurant.

### FR-12 Order management
- Orders support a defined lifecycle, including submitted, accepted, in preparation, ready, served/completed and cancelled states as applicable.
- Invalid state transitions are rejected by the backend.
- Orders record source, branch, table/session where applicable, items, totals and status history.
- Duplicate submissions are controlled using idempotency mechanisms.
- Cancellation and refund rules are auditable.

### FR-13 Kitchen display
- Kitchen staff see tickets for authorized preparation stations.
- New tickets arrive in real time, with a refresh/recovery mechanism.
- Staff can update ticket/item preparation status.
- Ready items/orders are visible to authorized service staff and customers.
- Station queues are isolated by restaurant and branch.

### FR-14 Payments
- The platform supports online payment and pay-at-counter workflows.
- Online payments use a payment provider and verified server-side webhooks.
- The frontend cannot declare a payment successful.
- Payment operations are idempotent and have auditable statuses.
- Counter payments are recorded by authorized staff.
- Partial or split payments may be supported subject to the finalized billing rules.
- Refunds and failed payments have explicit states.

### FR-15 POS and billing
- Authorized staff can create orders through POS.
- POS supports dine-in and takeaway workflows.
- Bills can combine eligible orders from a table session.
- Tax, service charge and discount calculations are server-validated and configurable.
- Receipts and billing history are available to authorized users.
- Financial records retain snapshots of applied rates and amounts.

### FR-16 Analytics
Initial analytics include:
- Revenue and order counts.
- Average order value.
- Daily and monthly sales trends.
- Best-selling and low-performing menu items.
- Department-wise sales.
- Branch-wise comparisons.
- Payment-method breakdown.
- Peak-hour analysis.

Metric definitions, timezone handling, refunds, discounts and tax treatment must be documented so reports are consistent.

### FR-17 Deferred inventory
Inventory is excluded from the initial release. Future inventory may include ingredients, stock levels, purchase records, stock movements and wastage. Order and menu models should remain extensible without implementing inventory deductions now.

### FR-18 Deferred AI
AI is excluded from the initial release. Future possibilities include a restaurant assistant, demand forecasting and menu intelligence. Do not add AI dependencies or claim AI capabilities in the MVP.

## 6. Core workflows

### 6.1 Department QR order
1. Customer scans a QR code.
2. Backend validates its token and resolves restaurant/branch/table and permitted departments.
3. Customer sees the permitted menu.
4. Customer selects items and modifiers.
5. Backend revalidates availability and calculates totals.
6. Order is created and linked to the active table session where applicable.
7. Department/station-specific preparation tickets are created.
8. Kitchen updates ticket status; customer/staff receive authorized updates.

### 6.2 Food and drinks in one table session
A customer may scan a Drinks QR and submit a drinks order, then scan a Food QR and submit a food order. These are separate order submissions and preparation tickets, but can belong to one table session. Authorized staff can produce one consolidated bill. The exact rules for who can open/close sessions and whether guests can join a session must be finalized before implementation.

### 6.3 Payment
- Online: create payment intent/order server-side, verify provider signature/webhook, update payment and order state idempotently.
- Counter: order remains unpaid until an authorized cashier records and confirms the payment.

## 7. Non-functional requirements

### Security
- Password hashing using a suitable password-hashing algorithm.
- Secure token storage and rotation.
- RBAC plus tenant and branch authorization.
- Input validation and output shaping.
- Rate limiting and secure HTTP headers.
- Secret management through environment variables.
- Verified payment webhooks.
- Audit logs for sensitive administrative and financial actions.
- No secrets or production customer data in Git.

### Reliability and consistency
- Critical multi-document operations use MongoDB transactions where appropriate.
- Production MongoDB deployment must support transactions (replica set/sharded cluster).
- Idempotency for order/payment operations.
- Explicit order, ticket and payment state machines.
- Backups and tested recovery procedures.

### Performance and scalability
- Index common tenant-scoped queries.
- Paginate large result sets.
- Avoid unbounded embedded arrays.
- Optimize menu and public QR reads.
- Use a scalable deployment and object storage for media.

### Maintainability
- Modular backend structure.
- Shared validation and types where useful.
- Automated tests and API documentation.
- Consistent code style and naming.
- Documentation updated when decisions change.

## 8. Acceptance principles

A feature is complete only when:
1. Its acceptance criteria are met.
2. Relevant automated/manual tests pass.
3. Authorization and tenant boundaries are checked.
4. No known blocking regression remains.
5. Documentation is updated.
6. A meaningful Git commit is created.
7. The commit is pushed to GitHub and push success is verified.

## 9. Assumptions and open decisions

The following require confirmation during detailed design:
- Whether departments are restaurant-wide, branch-specific or both.
- Whether a menu item can belong to multiple departments.
- Whether one QR can include multiple departments.
- Guest access and session joining rules.
- Exact order and ticket state transitions.
- Tax, service charge, discount and refund rules.
- Payment provider and supported payment methods.
- Subscription billing provider, trial and grace-period rules.
- Whether customer order tracking uses a short-lived signed token or another secure mechanism.
- Analytics definitions and timezone policy.
