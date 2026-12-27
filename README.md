# ClaimFlow
Insurance claim management platform.

**Tech:** Java, Spring Boot, Spring Cloud Gateway, Keycloak,
Angular, PostgreSQL, Docker

## Features
- Customer and officer roles
- Claim approval workflow with duplicate check and risk flags
- Dashboard, search and policy management

## Run locally
1. `docker compose up -d`
2. `docker compose exec claim-db psql -U postgres -c "create database claimdb;"`
3. At http://localhost:8085 (admin/admin), import `claimflow-realm.json`
4. Start policy-service, claim-service and api-gateway
5. In `claim-ui`: `npm install`, then `npx ng serve --proxy-config proxy.conf.json`

## Known limitations
- Customers can claim on any policy
- Service ports are not secured