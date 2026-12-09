# Restaurant OS — Development Log

This file is the project progress record. Update it at the end of every meaningful development session.

## Project baseline

- Product: Restaurant OS (working name).
- Stage: Planning / pre-development.
- Architecture: Multi-tenant modular monolith.
- Repository approach: pnpm monorepo.
- Frontend: React + Vite + Tailwind CSS.
- Backend: Node.js + Express.
- Database: MongoDB Atlas + Mongoose.
- Realtime: Socket.IO.
- Inventory: deferred.
- AI: deferred.

## Confirmed product decisions

- Target market: small cafés, restaurants and larger chains.
- Onboarding: self-registration and Platform Admin creation.
- Ordering: QR-based.
- Payment: online and pay-at-counter.
- Customization: owner-configurable features constrained by subscription entitlements.
- Roles: Platform Admin, Owner, Manager, Cashier, Kitchen Staff and Waiter.
- Frontend applications: admin, customer and kitchen apps in one monorepo.
- Departments are configurable, not hardcoded.
- Department-specific QR codes and full-menu QR codes are supported.
- A table session can contain multiple orders from different department QR codes.
- Separate preparation tickets route work to the appropriate stations.
- Consolidated table billing is required.
- Inventory and AI are not part of the initial release.

## Session entries

### Session 0 — Product planning and architecture baseline

**Status:** Planning decisions recorded.

**Completed**
- Defined Restaurant OS product direction.
- Established target market and initial feature scope.
- Chose React, Vite, Tailwind, Node.js, Express, MongoDB, Mongoose and Socket.IO.
- Chose modular monolith and pnpm monorepo.
- Defined initial user roles.
- Defined self-service and platform-admin onboarding.
- Defined online and counter payment options.
- Defined subscription entitlements plus owner customization.
- Designed department-specific QR ordering concept.
- Distinguished departments from preparation stations.
- Defined table sessions, separate orders/tickets and consolidated billing.
- Deferred inventory and AI.
- Established mandatory Git commit/push checkpoints.

**Tests:** No application code exists yet; no software tests performed.

**GitHub:** Repository not yet created or verified.

**Pending**
- Create the six project documents in the repository.
- Initialize pnpm workspace and application scaffolds.
- Create Git repository and GitHub remote.
- Establish environment templates and ignore rules.
- Implement backend health check and MongoDB connection.

**Next session:** M0 — Project initialization and GitHub setup.

## Required entry template

### Session N — [Date / session title]

**Completed**
- [Feature/module and summary]

**Files changed**
- [Paths]

**Tests**
- [Commands and results]

**Git**
- Branch:
- Commit:
- Commit hash:
- Push status:
- GitHub verification:

**Issues and resolutions**
- [Issue and fix]

**Pending**
- [Outstanding work]

**Next session**
- [Next task]

## Progress rules

- Do not mark a feature complete based only on code being written.
- Record test results and any limitations.
- Record the exact commit hash and verify the remote push.
- If GitHub push fails, mark the feature as locally committed but not pushed.
- Update this log at each session stop.
- Do not claim work was completed or pushed unless evidence was provided or verified.
