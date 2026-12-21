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
