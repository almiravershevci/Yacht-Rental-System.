# yacht-rental-system

/client - npm start
/server - docker compose up --build

admin user - username: almira@example.com password: 123

(teammates run this, after migrations are already created)
Auth Migrations -> docker compose exec auth-service npx prisma migrate deploy
User Migrations -> docker compose exec user-service npx prisma migrate deploy
Payment Migrations -> docker compose exec payment-service npx prisma migrate deploy
Contact Migrations -> docker compose exec contact-service npx prisma migrate deploy

Yacht-service note:
Prisma migrations were broken due to a missing committed migration.
We standardized yacht-service to use prisma db push instead of migrate dev.
To set up DB locally, just run:
docker compose exec yacht-service npx prisma db push
docker compose exec yacht-service npx prisma generate

Creating a new migration (adding new tables, updating columns or whatever):
docker compose exec payment-service \
npx prisma migrate dev --name <migration_name>
docker compose exec contact-service \
npx prisma migrate dev --name <migration_name>

Prisma studio:
/auth-service -> docker compose exec auth-service npx prisma studio --port 5555
/user-service -> docker compose exec user-service npx prisma studio --port 5557
/yacht-service -> docker compose exec yacht-service npx prisma studio --port 5556
/payment-service -> docker compose exec payment-service npx prisma studio --port 5558
/contact-service -> docker compose exec contact-service npx prisma studio --port 5559

for OTP: docker exec -it server-redis-1 redis-cli  
 /GET otp: write the user id

# Monitoring & Logging

ELK Stack (Elasticsearch, Logstash, Kibana):

- Elasticsearch: http://localhost:9200
- Kibana: http://localhost:5601
- Logstash: Receives logs on port 5044 (HTTP) and 5000 (TCP/UDP)

Prometheus & Grafana:

- Prometheus: http://localhost:9090
- Grafana: http://localhost:3000 (admin/admin)
- Node Exporter: http://localhost:9100

Logging Service Migrations:
docker compose exec logging-service npx prisma migrate deploy

## Testing Logging & Monitoring

See `server/TESTING_GUIDE.md` for comprehensive testing instructions for:

- ELK Stack (Kibana, Elasticsearch, Logstash)
- Logging Service API
- Prometheus Metrics
- Grafana Dashboards
- End-to-end log flow verification
