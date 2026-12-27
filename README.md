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


<img width="1836" height="995" alt="image" src="https://github.com/user-attachments/assets/0ce27b47-049e-4bda-a0e7-f6eee902a80a" />
<img width="1486" height="1000" alt="image" src="https://github.com/user-attachments/assets/08d3ca91-a948-4fb7-b489-5363ea694369" />
<img width="1916" height="1018" alt="image" src="https://github.com/user-attachments/assets/4fb484f0-e542-4bc6-b81d-9b463a48046d" />
<img width="1906" height="1020" alt="image" src="https://github.com/user-attachments/assets/551b6c3c-2ee8-4992-bdd7-c5ab0273a4b1" />
<img width="1917" height="1015" alt="image" src="https://github.com/user-attachments/assets/7798a736-1ca6-4260-889f-fc4385cdf534" />
<img width="1882" height="995" alt="image" src="https://github.com/user-attachments/assets/69d502f2-cd7b-4082-a629-8eb7171970ed" />




