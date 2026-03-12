# Cleanup Scripts - Delete All Bookings and Payments

This guide will help you delete all bookings and payments from the database while preserving yacht data.

## What Gets Deleted

- ✅ **All Bookings** from yacht-service database
- ✅ **All Payments** from both yacht-service and payment-service databases
- ✅ **Associated payments** will be cascade deleted automatically

## What Gets Preserved

- ✅ **All Yachts** and their data (name, description, price, capacity, location, type, status, imageUrl)
- ✅ **Database structure** (tables, indexes, relationships)
- ✅ **All Users** (authentication data remains intact)

## How to Run Cleanup

### Option 1: Using Docker Compose (Recommended)

Make sure your services are running:
```bash
cd server
docker compose up -d
```

Then run the cleanup scripts:

```bash
# Clean yacht-service database (bookings + payments in yacht db)
docker compose exec yacht-service node cleanup-data.js

# Clean payment-service database (payments in payment db)
docker compose exec payment-service node cleanup-data.js
```

### Option 2: Using npm scripts (if services are running locally)

```bash
# Clean yacht-service database
cd server/yacht-service
npm run cleanup

# Clean payment-service database
cd server/payment-service
npm run cleanup
```

### Option 3: Direct node execution

```bash
# Clean yacht-service database
cd server/yacht-service
node cleanup-data.js

# Clean payment-service database
cd server/payment-service
node cleanup-data.js
```

## What the Scripts Do

### yacht-service/cleanup-data.js
1. Counts existing bookings and payments
2. Deletes all bookings (payments cascade automatically)
3. Deletes any remaining payments (orphaned records)
4. Verifies yacht data is preserved
5. Shows summary of deleted records

### payment-service/cleanup-data.js
1. Counts existing payments
2. Deletes all payments
3. Verifies deletion completed
4. Shows summary

## Important Notes

⚠️ **WARNING**: These scripts permanently delete data. This action cannot be undone!

- Make sure you have a backup if needed
- The scripts will show you what will be deleted before proceeding
- Yacht data is always preserved
- All bookings and payments will be removed

## After Cleanup

After running the cleanup:
1. ✅ Yacht data remains intact
2. ✅ You can start creating new bookings
3. ✅ New payments will be created with fresh IDs
4. ✅ All test data is removed

## Troubleshooting

If you get connection errors:
- Make sure Docker containers are running: `docker compose ps`
- Check database connection strings in `.env` files
- Verify services can connect to their respective databases

If you get permission errors:
- Make sure you're running the script with appropriate permissions
- Check database user permissions in `.env` files
