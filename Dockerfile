# syntax=docker/dockerfile:1

# Stage 1: Install Composer vendor dependencies (needed by Filament Vite theme & PHP runtime)
FROM composer:2 AS backend-vendor
WORKDIR /app/backend
COPY backend/composer.json backend/composer.lock ./
RUN composer install --no-dev --no-interaction --prefer-dist --optimize-autoloader --no-scripts --ignore-platform-reqs

# Stage 2: Build Laravel & Filament custom Vite theme assets
FROM node:22-bookworm-slim AS backend-assets
WORKDIR /app/backend
COPY backend/package.json ./
RUN npm install
COPY backend/ ./
COPY --from=backend-vendor /app/backend/vendor ./vendor
RUN npm run build

# Stage 3: Build Next.js frontend configured for unified same-origin (/api, /admin)
FROM node:22-bookworm-slim AS frontend-build
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
ENV NEXT_TELEMETRY_DISABLED=1
ENV NEXT_PUBLIC_API_URL=/api
ENV NEXT_PUBLIC_ADMIN_URL=/admin
ENV NEXT_PUBLIC_FRONTEND_ONLY=false
RUN npm run build

# Stage 3: Unified Runtime (Nginx -> Next.js :3000 + Laravel Apache/PHP 8.4 :8000)
FROM php:8.4-apache-bookworm

RUN apt-get update && apt-get install -y --no-install-recommends \
    nginx \
    git \
    curl \
    unzip \
    zip \
    libpq-dev \
    libicu-dev \
    libzip-dev \
    libpng-dev \
    libjpeg62-turbo-dev \
    libfreetype6-dev \
    && docker-php-ext-configure gd --with-freetype --with-jpeg \
    && docker-php-ext-install -j"$(nproc)" \
        pdo_pgsql \
        pgsql \
        intl \
        zip \
        bcmath \
        gd \
        opcache \
    && a2enmod rewrite headers \
    && rm -f /etc/nginx/sites-enabled/default /etc/nginx/conf.d/default.conf \
    && echo "ServerName localhost" > /etc/apache2/conf-available/servername.conf \
    && a2enconf servername \
    && rm -rf /var/lib/apt/lists/*

# Copy Node.js 22 runtime binary matching Debian Bookworm glibc
COPY --from=frontend-build /usr/local/bin/node /usr/local/bin/node
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

# Configure Apache DocumentRoot for Laravel
ENV APACHE_DOCUMENT_ROOT=/var/www/html/public
RUN sed -ri -e 's!/var/www/html!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/sites-available/*.conf \
    && sed -ri -e 's!/var/www/!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/apache2.conf /etc/apache2/conf-available/*.conf \
    && sed -ri -e 's/AllowOverride None/AllowOverride All/g' /etc/apache2/apache2.conf

# Install Laravel backend
WORKDIR /var/www/html
COPY backend/composer.json backend/composer.lock ./
RUN composer install --no-dev --no-interaction --prefer-dist --optimize-autoloader --no-scripts

COPY backend/ ./
COPY --from=backend-assets /app/backend/public/build ./public/build

RUN APP_KEY=base64:AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA= \
    sh -c 'composer dump-autoload --optimize --no-interaction && php artisan package:discover --ansi && php artisan filament:assets' \
    && mkdir -p storage/framework/sessions storage/framework/views storage/framework/cache storage/logs bootstrap/cache \
    && chown -R www-data:www-data storage bootstrap/cache \
    && chmod -R 775 storage bootstrap/cache

# Install built Next.js frontend
WORKDIR /app/frontend
COPY --from=frontend-build /app/frontend/package.json /app/frontend/next.config.ts ./
COPY --from=frontend-build /app/frontend/node_modules ./node_modules
COPY --from=frontend-build /app/frontend/.next ./.next
COPY --from=frontend-build /app/frontend/public ./public

# Configure Nginx reverse proxy & unified supervisor entrypoint
RUN mkdir -p /etc/nginx/templates
COPY docker/nginx.conf.template /etc/nginx/templates/default.conf.template
COPY docker/entrypoint.sh /usr/local/bin/unified-entrypoint.sh
RUN sed -i 's/\r$//' /etc/nginx/templates/default.conf.template /usr/local/bin/unified-entrypoint.sh \
    && chmod +x /usr/local/bin/unified-entrypoint.sh

WORKDIR /var/www/html
EXPOSE 8080
ENTRYPOINT ["/usr/local/bin/unified-entrypoint.sh"]
