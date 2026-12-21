FROM php:8.3-apache

RUN apt-get update \
    && apt-get install -y --no-install-recommends libpq-dev \
    && docker-php-ext-install pdo_pgsql \
    && rm -rf /var/lib/apt/lists/* \
    && a2enmod rewrite \
    && cp "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini"

COPY docker/apache.conf /etc/apache2/sites-available/000-default.conf
COPY public/ /var/www/html/public/
COPY src/ /var/www/html/src/
COPY routes/ /var/www/html/routes/
COPY bin/ /var/www/html/bin/
COPY database/ /var/www/html/database/
COPY docker/entrypoint.sh /usr/local/bin/workout-entrypoint
RUN chmod +x /usr/local/bin/workout-entrypoint

ENTRYPOINT ["workout-entrypoint"]
CMD ["apache2-foreground"]
