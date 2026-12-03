#!/bin/sh
set -eu

PORT_VALUE="${PORT:-8080}"
echo "[unified] Starting Jelajahin (6-Table 3NF ERD Edition) on port ${PORT_VALUE}..."

# 1. Bind Apache (Laravel backend) strictly to loopback port 8000
sed -ri "s/^Listen .*/Listen 127.0.0.1:8000/g" /etc/apache2/ports.conf
sed -ri "s/<VirtualHost [^>]+>/<VirtualHost 127.0.0.1:8000>/g" /etc/apache2/sites-available/000-default.conf

cd /var/www/html

if [ -z "${APP_KEY:-}" ]; then
  echo "[unified] WARNING: APP_KEY is not set; generating ephemeral runtime key."
  APP_KEY="$(php -r 'echo "base64:" . base64_encode(random_bytes(32));')"
  export APP_KEY
fi

export LOG_CHANNEL="${LOG_CHANNEL:-stderr}"
export SESSION_DRIVER="${SESSION_DRIVER:-file}"
export CACHE_STORE="${CACHE_STORE:-file}"
export QUEUE_CONNECTION="${QUEUE_CONNECTION:-sync}"

mkdir -p storage/framework/sessions storage/framework/views storage/framework/cache storage/logs bootstrap/cache
chown -R www-data:www-data storage bootstrap/cache

php artisan config:clear || true
php artisan route:clear || true
php artisan view:clear || true
php artisan storage:link || true

# 2. Wait for database readiness
ATTEMPTS=0
until php -r '
require "vendor/autoload.php";
$app = require "bootstrap/app.php";
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
try {
    Illuminate\Support\Facades\DB::connection()->getPdo();
    exit(0);
} catch (Throwable $e) {
    fwrite(STDERR, $e->getMessage() . "\n");
    exit(1);
}
'; do
  ATTEMPTS=$((ATTEMPTS + 1))
  if [ "$ATTEMPTS" -ge 20 ]; then
    echo "[unified] ERROR: Could not connect to database after 20 attempts." >&2
    exit 1
  fi
  echo "[unified] Waiting for database (${ATTEMPTS}/20)..."
  sleep 2
done

# 3. Install exact 6-table 3NF ERD schema ONLY when DB is fresh (zero Laravel system tables!)
DB_READY="$(php -r '
require "vendor/autoload.php";
$app = require "bootstrap/app.php";
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
$hasUsers = Illuminate\Support\Facades\Schema::hasTable("users");
$hasReservasi = Illuminate\Support\Facades\Schema::hasTable("reservasi_tikets");
$hasAntrean = Illuminate\Support\Facades\Schema::hasTable("antrean_virtuals");
echo ($hasUsers && $hasReservasi && $hasAntrean) ? "yes" : "no";
')"

if [ "${FORCE_INSTALL_ERD_DB:-false}" = "true" ] || [ "$DB_READY" = "no" ]; then
  echo "[unified] Installing exact 6-table 3NF ERD schema + initial seed (0 extra Laravel tables)..."
  php artisan jelajahin:install-db --seed
else
  echo "[unified] Existing 6-table 3NF schema detected; preserving live records."
  php -r '
  require "vendor/autoload.php";
  $app = require "bootstrap/app.php";
  $app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
  Illuminate\Support\Facades\Schema::dropIfExists("migrations");
  $tables = array_map(
      fn ($r) => $r->tablename,
      Illuminate\Support\Facades\DB::select("SELECT tablename FROM pg_tables WHERE schemaname = '\''public'\'' ORDER BY tablename")
  );
  echo "[unified] Verified live PostgreSQL tables (" . count($tables) . "): " . implode(", ", $tables) . PHP_EOL;
  '
  if [ "${AUTO_SEED:-auto}" = "auto" ]; then
    IS_EMPTY="$(php -r '
    require "vendor/autoload.php";
    $app = require "bootstrap/app.php";
    $app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
    echo App\Models\User::count() === 0 ? "yes" : "no";
    ')"
    if [ "$IS_EMPTY" = "yes" ]; then
      echo "[unified] Empty users table detected; running initial seed..."
      php artisan db:seed --force
    fi
  fi
fi

chown -R www-data:www-data storage bootstrap/cache

# 4. Start Apache (Laravel) on 127.0.0.1:8000
echo "[unified] Launching Laravel Apache server on 127.0.0.1:8000..."
apache2-foreground &
APACHE_PID=$!

# 5. Start Next.js frontend on 127.0.0.1:3000
echo "[unified] Launching Next.js server on 127.0.0.1:3000..."
(
  cd /app/frontend
  NODE_ENV=production \
  HOSTNAME=127.0.0.1 \
  PORT=3000 \
  INTERNAL_API_URL="http://127.0.0.1:8000/api" \
  exec /usr/local/bin/node ./node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3000
) &
NEXT_PID=$!

# Wait for both upstreams so healthcheck only passes when full stack is ready
READY_TRIES=0
until curl -fsS http://127.0.0.1:8000/up >/dev/null 2>&1 && curl -fsS http://127.0.0.1:3000/ >/dev/null 2>&1; do
  READY_TRIES=$((READY_TRIES + 1))
  if ! kill -0 "$APACHE_PID" 2>/dev/null; then
    echo "[unified] ERROR: Apache exited prematurely." >&2
    exit 1
  fi
  if ! kill -0 "$NEXT_PID" 2>/dev/null; then
    echo "[unified] ERROR: Next.js exited prematurely." >&2
    exit 1
  fi
  if [ "$READY_TRIES" -ge 30 ]; then
    echo "[unified] WARNING: Upstreams slow to respond after 30s; starting Nginx anyway."
    break
  fi
  sleep 1
done

# 6. Render Nginx config (enable IPv6 listener when supported by container kernel)
IPV6_LINE=""
if [ -f /proc/net/if_inet6 ]; then
  IPV6_LINE="listen [::]:${PORT_VALUE};"
fi

sed \
  -e "s/__PORT__/${PORT_VALUE}/g" \
  -e "s|__IPV6_LISTEN__|${IPV6_LINE}|g" \
  /etc/nginx/templates/default.conf.template > /etc/nginx/conf.d/jelajahin.conf

if ! nginx -t >/dev/null 2>&1; then
  sed \
    -e "s/__PORT__/${PORT_VALUE}/g" \
    -e "s|__IPV6_LISTEN__||g" \
    /etc/nginx/templates/default.conf.template > /etc/nginx/conf.d/jelajahin.conf
  nginx -t
fi

echo "[unified] Launching Nginx reverse proxy on port ${PORT_VALUE}..."
nginx -g "daemon off;" &
NGINX_PID=$!

cleanup() {
  echo "[unified] Shutting down services..."
  kill -TERM "$NGINX_PID" "$NEXT_PID" "$APACHE_PID" 2>/dev/null || true
  wait "$NGINX_PID" "$NEXT_PID" "$APACHE_PID" 2>/dev/null || true
  exit 0
}

trap cleanup TERM INT

while true; do
  if ! kill -0 "$APACHE_PID" 2>/dev/null; then
    echo "[unified] ERROR: Apache process died." >&2
    kill -TERM "$NGINX_PID" "$NEXT_PID" 2>/dev/null || true
    exit 1
  fi
  if ! kill -0 "$NEXT_PID" 2>/dev/null; then
    echo "[unified] ERROR: Next.js process died." >&2
    kill -TERM "$NGINX_PID" "$APACHE_PID" 2>/dev/null || true
    exit 1
  fi
  if ! kill -0 "$NGINX_PID" 2>/dev/null; then
    echo "[unified] ERROR: Nginx process died." >&2
    kill -TERM "$NEXT_PID" "$APACHE_PID" 2>/dev/null || true
    exit 1
  fi
  sleep 2
done
