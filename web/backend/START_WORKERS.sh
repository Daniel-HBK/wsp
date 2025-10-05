#!/bin/bash

# Script to start multiple concurrent queue workers for scraping

cd "$(dirname "$0")/web/backend"

# Number of concurrent workers (adjust based on your needs)
WORKERS=5

echo "Starting $WORKERS concurrent queue workers..."

# Start workers in background
for i in $(seq 1 $WORKERS); do
    echo "Starting worker #$i..."
    php artisan queue:work --queue=scraping --tries=3 --timeout=90 --sleep=1 &
done

echo "✅ All $WORKERS workers started!"
echo "To stop all workers, run: pkill -f 'queue:work'"
echo ""
echo "Workers PIDs:"
jobs -p

# Wait for all background jobs
wait
