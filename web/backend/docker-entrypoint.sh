#!/bin/bash
set -e

echo "Starting Laravel application setup..."

# Wait for MySQL to be ready
echo "Waiting for MySQL to be ready..."
max_attempts=30
attempt=0
export MYSQL_PWD="$DB_PASSWORD"
until mysql -h "$DB_HOST" -u "$DB_USERNAME" --skip-ssl -e "SELECT 1" > /dev/null 2>&1; do
    attempt=$((attempt + 1))
    if [ $attempt -gt $max_attempts ]; then
        echo "MySQL failed to become ready after $max_attempts attempts"
        exit 1
    fi
    echo "MySQL is unavailable - sleeping (attempt $attempt/$max_attempts)"
    sleep 2
done
unset MYSQL_PWD
echo "MySQL is ready!"

# Create .env if it doesn't exist
if [ ! -f .env ]; then
    echo "Creating .env file..."
    cp .env.example .env
fi

# Generate application key if not set
if ! grep -q "APP_KEY=base64:" .env; then
    echo "Generating application key..."
    php artisan key:generate --force
fi

# Run database migrations (skip for queue workers)
if [[ "$*" != *"queue:work"* ]] && [[ "$*" != *"schedule:work"* ]]; then
    echo "Running database migrations..."
    php artisan migrate --force || {
        echo "Migration failed, but continuing... (tables may already exist)"
    }
else
    echo "Skipping migrations for worker/scheduler..."
fi

# Clear and cache configuration
echo "Optimizing application..."
php artisan config:cache

# Only cache routes and views if they exist
if [ -f "routes/web.php" ] || [ -f "routes/api.php" ]; then
    php artisan route:cache || echo "Route caching skipped"
fi

if [ -d "resources/views" ]; then
    php artisan view:cache || echo "View caching skipped"
fi

# Set proper permissions
echo "Setting permissions..."
chown -R www-data:www-data /var/www/storage /var/www/bootstrap/cache
chmod -R 775 /var/www/storage /var/www/bootstrap/cache

echo "Laravel application is ready!"

# Debug: Show what command will be executed
echo "Executing command: $@"
echo "Number of arguments: $#"
echo "First argument: $1"
echo "All arguments:"
for arg in "$@"; do
    echo "  - $arg"
done

# Execute the main command (php-fpm or queue worker)
echo "About to exec..."
exec "$@"
echo "This line should never print"
