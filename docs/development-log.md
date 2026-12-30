## M0.5 — Backend Foundation

**Status:** Implemented and locally verified

### Completed

- Initialized Express 5 backend.
- Configured ES modules and Nodemon.
- Added Helmet, CORS, Morgan and JSON middleware.
- Created MongoDB Atlas connection using Mongoose.
- Connected to the `restaurant_os` database.
- Implemented database-aware health endpoint.
- Added `.env.example` and protected local environment files.
- Configured Node.js test runner.

### Verification

- JavaScript syntax checks: Passed.
- MongoDB connection: Successful.
- Health endpoint: HTTP 200.
- Git environment protection: Verified.
- Git diff checks: Passed.
- Test runner: Executes successfully; no automated tests added yet.

### Pending

- Add automated backend tests.
- Implement authentication and tenant isolation.

## M1.2.1 — User Model

Status: Implemented and tested.

Completed:

- Created User Mongoose schema.
- Added email normalization and validation.
- Added unique email index.
- Protected passwordHash with select: false.
- Added account status and timestamps.
- Created seven automated model tests.
- Replaced deprecated validateSync() usage.

Testing:

- 7 tests passed.
- 0 failures.
- Git staged diff check passed.

## M1.2.2 — Restaurant Model

**Status:** Implemented and tested.

### Completed

- Created Restaurant Mongoose schema.
- Added restaurant name and slug validation.
- Added unique slug index.
- Added supported business types.
- Added restaurant lifecycle statuses.
- Added creator reference to User.
- Enabled automatic timestamps.
- Created eight automated model tests.

### Testing

- Restaurant Model: 8 tests passed.
- User Model: 7 tests passed.
- Combined: 15 tests passed.
- Zero test failures.

### Pending

- Commit and push Restaurant Model.
- Implement Branch Model.

## M1.2.3 — Branch Model

**Status:** Implemented and tested.

### Completed

- Created Branch Mongoose schema.
- Added restaurant reference.
- Added branch name and code validation.
- Added address schema.
- Added timezone and status defaults.
- Added unique branch code per restaurant index.
- Added nine automated tests.
- Replaced deprecated validateSync() calls in User Model tests.

### Testing

- Branch Model: 9 passed.
- Restaurant Model: 8 passed.
- User Model: 7 passed.
- Total: 24 passed, 0 failed.
- Mongoose deprecation warnings resolved.

### Pending

- Commit and push M1.2.3.

## M1.2.4 — Membership Model

**Status:** Implemented and tested.

### Completed

- Created Membership Mongoose schema.
- Added User and Restaurant references.
- Added five restaurant staff roles.
- Added all-branch and selected-branch access.
- Added branch ID validation and duplicate prevention.
- Added membership invitation and status fields.
- Added unique user-restaurant index.
- Added restaurant and branch lookup indexes.
- Created 12 automated tests.

### Testing

- Membership Model: 12 passed.
- Branch Model: 9 passed.
- Restaurant Model: 8 passed.
- User Model: 7 passed.
- Total: 36 passed, 0 failed.

### Pending

- Commit and push Membership Model.

### M1.2.5 — Plan Model

Status: Tests passed; pending Git commit and push.

- Created Plan Mongoose model.
- Added pricing, feature entitlements and usage limits.
- Added plan status and unique plan code index.
- Added automated validation tests.
- Total backend tests: 46 passed, 0 failed.

## M1.2.6 — Subscription Model

**Status:** Implemented and tested; pending Git commit and push.

### Completed

- Created Subscription Mongoose schema.
- Added Restaurant and Plan references.
- Added plan snapshot and billing information.
- Added monthly and yearly billing cycles.
- Added subscription lifecycle statuses.
- Added trial period validation.
- Added subscription period validation.
- Added cancellation and renewal fields.
- Added payment provider references.
- Added subscription lookup indexes.
- Added unique provider subscription index.
- Created 18 automated validation tests.

### Testing

- Subscription Model: 18 passed.
- Plan Model: 10 passed.
- Membership Model: 12 passed.
- Branch Model: 9 passed.
- Restaurant Model: 8 passed.
- User Model: 7 passed.

**Total backend tests: 64 passed, 0 failed.**

### Pending

- Review staged changes.
- Commit Subscription Model.
- Push changes to GitHub.
- Verify remote synchronization.

### M1.2.8 — Department Model

Status: Implemented and tested.

Completed:

- Created Department Mongoose schema.
- Added Restaurant reference.
- Added department name and code validation.
- Added uppercase code normalization.
- Added active/inactive status.
- Added sort order and optional description.
- Added unique restaurant and department code index.
- Added restaurant status and sort order index.
- Created 15 automated tests.

Testing:

- Department Model: 15 passed.
- Total backend tests: 96 passed, 0 failed.

### M1.2.9 — Preparation Station Model

**Status:** Implemented and tested.

#### Completed

- Created Preparation Station Mongoose schema.
- Added Restaurant and Branch references.
- Added station name and code validation.
- Added department assignments.
- Added duplicate department ID prevention.
- Added active/inactive status.
- Added sort order and description defaults.
- Added unique station code index per branch.
- Added branch status and sort index.
- Created 18 automated tests.

#### Testing

- Preparation Station Model: 18 passed.
- Existing backend tests: 96 passed.
- Total: 114 passed, 0 failed.

#### Pending

- Commit and push Preparation Station Model.

### M1.2.10 — Table Model

**Status:** Implemented and tested.

#### Completed

- Created Table Mongoose schema.
- Added Restaurant and Branch references.
- Added table number validation and uppercase normalization.
- Added table name and seating capacity.
- Added area and internal notes.
- Added active/inactive status.
- Added sort order default.
- Added unique table number index per branch.
- Added restaurant, branch, status and sort index.
- Created 15 automated tests.

#### Testing

- Table Model: 15 passed.
- Existing backend tests: 114 passed.
- Total: 129 passed, 0 failed.

#### Pending

- Commit and push Table Model.

### M1.2.11 — QR Code Model

**Status:** Implemented and tested.

#### Completed

- Created QR Code Mongoose schema.
- Added restaurant and branch references.
- Added optional table and department references.
- Added QR scope types: full_menu, department, table, counter.
- Added unique tokenHash field.
- Added active, inactive and revoked statuses.
- Added expiration and revocation timestamps.
- Added QR scope, table and department indexes.
- Created 24 automated tests.

#### Testing

- QR Code Model: 24 passed.
- Existing backend tests: 129 passed.
- Total: 153 passed, 0 failed.

#### Pending

- Commit and push QR Code Model.
- Token generation and hashing service implementation.
- Cross-tenant and QR scope validation in service layer.

### M1.2.12 — Category Model

**Status:** Implemented and tested.

#### Completed

- Created Category Mongoose schema.
- Added restaurant reference.
- Added optional branch reference.
- Added category name and description.
- Added name trimming and length validation.
- Added sort order with integer validation.
- Added active/inactive status.
- Added unique restaurant-wide category index.
- Added unique branch-specific category index.
- Added category status and sort index.
- Created 21 automated tests.

#### Testing

- Category Model: 21 passed.
- Existing backend tests: 153 passed.
- Total: 174 passed, 0 failed.

#### Pending

- Commit and push Category Model.

### M1.2.13 — Menu Item Model

**Status:** Implemented and tested.

#### Completed

- Created Menu Item Mongoose schema.
- Added restaurant and optional branch references.
- Added category reference.
- Added multiple department assignments.
- Added item name and description.
- Added image asset reference.
- Added base price in minor currency units.
- Added currency validation.
- Added embedded variants with price adjustments.
- Added modifier group references.
- Added availability settings.
- Added active/inactive status.
- Added category, department and name indexes.
- Created 44 automated tests.

#### Testing

- Menu Item Model: 44 passed.
- Existing backend tests: 174 passed.
- Total: 218 passed, 0 failed.

#### Pending

- Commit and push Menu Item Model.

### M1.2.14 — Modifier Group Model

**Status:** Implemented and tested.

#### Completed

- Created Modifier Group Mongoose schema.
- Added restaurant and optional branch references.
- Added group name and description.
- Added single and multiple selection types.
- Added required and optional selection rules.
- Added minimum and maximum selection validation.
- Added embedded modifier options.
- Added price adjustments in minor currency units.
- Added option-level active/inactive status.
- Added duplicate option name prevention.
- Added group active/inactive status.
- Added sort order.
- Added restaurant, branch, status and name indexes.
- Created 49 automated tests.

#### Testing

- Modifier Group Model: 49 passed.
- Existing backend tests: 218 passed.
- Total: 267 passed, 0 failed.

#### Pending

- Commit and push Modifier Group Model.

### M1.2.15 — Menu Item Modifier Model

**Status:** Implemented and tested.

#### Completed

- Created Menu Item Modifier mapping schema.
- Added Restaurant, Menu Item and Modifier Group references.
- Added item-specific selection overrides.
- Added minimum and maximum selection validation.
- Added display sorting and active/inactive status.
- Added unique mapping index.
- Added restaurant-scoped lookup indexes.
- Created 31 automated tests.

#### Testing

- Menu Item Modifier Model: 31 passed.
- Full backend test suite: 298 passed.
- Test suites: 15.
- Failed: 0.
- Skipped: 0.

#### Notes

- Mongoose validateSync() deprecation warnings remain.
- Cross-document ownership validation will be handled in the service layer.

#### Pending

- Commit and push Menu Item Modifier Model.

### M1.2.16 — Branch Menu Pricing Model

**Status:** Implemented and tested.

#### Completed

- Created Branch Menu Pricing Mongoose schema.
- Added Restaurant, Branch and Menu Item references.
- Added price validation in minor currency units.
- Allowed zero price for complimentary items.
- Rejected negative, decimal and unsafe integer prices.
- Added active/inactive status.
- Added unique branch and menu item index.
- Added restaurant, branch and menu item lookup indexes.
- Created 26 automated tests.

#### Testing

- Branch Menu Pricing Model: 26 passed.
- Full backend suite: 324 passed.
- Failed: 0.
- Skipped: 0.
- Test suites: 16.

#### Pending

- Commit and push Branch Menu Pricing Model.

### M1.2.17 — Menu Item Availability Model

**Status:** Implemented and tested.

#### Completed

- Created Menu Item Availability Mongoose schema.
- Added Restaurant, Branch, Menu Item and User references.
- Added available/unavailable status.
- Added optional unavailability reason.
- Added temporary unavailability expiry date.
- Added internal notes.
- Prevented expiry dates on available items.
- Added unique branch and menu item index.
- Added restaurant, branch and menu item lookup indexes.
- Created 32 automated tests.

#### Testing

- Menu Item Availability Model: 32 passed.
- Full backend suite: 356 passed.
- Failed: 0.
- Skipped: 0.
- Test suites: 17.

#### Pending

- Commit and push Menu Item Availability Model.

### Menu Item Modifier Pricing Model

**Status:** Implemented and tested.

#### Completed
- Added branch-specific modifier option pricing.
- Added restaurant, branch, menu item, modifier group and option references.
- Added integer price adjustments in minor currency units.
- Supports positive, zero and negative price adjustments.
- Added active/inactive status.
- Added unique compound index for branch, menu item, group and option.
- Added supporting lookup indexes.
- Created 33 automated tests.

#### Testing
- Model tests: 33 passed.
- Full backend suite: 389 passed.
- Failed: 0.
- Skipped: 0.

#### Pending
- Commit and push.

### Menu Item Schedule Model

**Status:** Implemented and tested.

#### Completed
- Created Menu Item Schedule Mongoose schema.
- Added restaurant, branch and menu item references.
- Added schedule name and weekday validation.
- Added HH:mm time validation.
- Added overnight schedule support.
- Added validFrom and validUntil date range validation.
- Added active/inactive status.
- Added relevant indexes.
- Created 44 automated tests.

#### Testing
- Menu Item Schedule Model: 44 passed.
- Full backend suite: 433 passed.
- Failed: 0.
- Skipped: 0.

#### Pending
- Commit and push.

### M1.2.14 — QR Code Model

**Status:** Implemented and tested.

#### Completed
- Created QR Code Mongoose schema.
- Added restaurant and branch references.
- Supported full_menu, department, table and counter QR types.
- Added conditional tableId and departmentId validation.
- Added SHA-256 tokenHash validation and normalization.
- Added optional expiration date.
- Added active, inactive and revoked statuses.
- Added unique token hash index.
- Added QR lookup indexes.
- Created 50 automated tests.

#### Testing
- QR Code Model: 50 passed.
- Full backend suite: 459 passed.
- Failed: 0.
- Skipped: 0.
- Suites: 19.

#### Pending
- Commit and push QR Code Model.

### M1.2.12 — Refresh Token Model

**Status:** Implemented and tested.

#### Completed
- Created Refresh Token Mongoose schema.
- Added User reference.
- Added SHA-256 token hash validation.
- Added token family tracking.
- Added expiration and revocation timestamps.
- Added token replacement reference.
- Added device and request metadata.
- Added unique token hash index.
- Added user session and token family indexes.
- Added TTL index for expiration.
- Created 41 automated tests.

#### Testing
- Refresh Token Model: 41 passed.
- Full backend test suite: 500 passed.
- Failed: 0.
- Skipped: 0.

#### Pending
- Commit and push Refresh Token Model.


### M1.2.12 — Authentication Foundation: JWT Utility and Refresh Token Model

**Status:** Implemented and tested.

#### Completed
- Implemented JWT access token signing and verification.
- Added issuer and audience validation.
- Added configurable access token expiration.
- Added JWT secret strength validation.
- Implemented Refresh Token Mongoose model.
- Added SHA-256 token hash validation.
- Added token family tracking and replacement references.
- Added token revocation and expiration fields.
- Added session metadata fields.

#### Testing
- JWT Utility: 18 passed.
- Refresh Token Model: 41 passed.
- Full backend test suite: 518 passed, 0 failed.
- Total test suites: 21.

#### Notes
- Mongoose validateSync() deprecation warnings remain to be addressed.

#### Pending
- Authentication service and controller implementation.
