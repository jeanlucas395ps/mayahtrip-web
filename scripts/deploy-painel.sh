#!/usr/bin/env bash
# Deploy do mayahtrip-web em https://painel.mayahtrip.com
# Enquanto o Angular não existir, publica só o index.html de placeholder.
#
# Uso: ./scripts/deploy-painel.sh
set -euo pipefail

WEB_DIR="$(cd "$(dirname "$0")/.." && pwd)"
SSH_HOST="${DEPLOY_SSH_HOST:-root@72.62.138.110}"
TARGET_DIR="${DEPLOY_TARGET_DIR:-/var/www/painel}"
DOMAIN="${DEPLOY_TARGET_DOMAIN:-painel.mayahtrip.com}"

ssh_teste() { ssh -o StrictHostKeyChecking=accept-new "$SSH_HOST" "$@"; }
info() { printf '\n==> %s\n' "$*"; }

info "1/3 Garantindo vhost SPA de $DOMAIN"
ssh_teste "bash -s" <<BOOT
set -euo pipefail
a2enmod rewrite headers >/dev/null
mkdir -p "$TARGET_DIR"
chown -R www-data:www-data "$TARGET_DIR"

cat > /etc/apache2/sites-available/${DOMAIN}.conf <<'VHOST'
<VirtualHost *:80>
    ServerName ${DOMAIN}
    ServerAlias www.${DOMAIN}
    RewriteEngine on
    RewriteCond %{SERVER_NAME} =www.${DOMAIN} [OR]
    RewriteCond %{SERVER_NAME} =${DOMAIN}
    RewriteRule ^ https://%{SERVER_NAME}%{REQUEST_URI} [END,NE,R=permanent]
</VirtualHost>
VHOST

if [[ -f /etc/letsencrypt/live/${DOMAIN}/fullchain.pem ]]; then
  cat > /etc/apache2/sites-available/${DOMAIN}-le-ssl.conf <<VHOST
<IfModule mod_ssl.c>
<VirtualHost *:443>
    ServerName ${DOMAIN}
    ServerAlias www.${DOMAIN}
    DocumentRoot ${TARGET_DIR}
    <Directory ${TARGET_DIR}>
        Options FollowSymLinks
        AllowOverride All
        Require all granted
        RewriteEngine On
        RewriteBase /
        RewriteRule ^index\\.html\$ - [L]
        RewriteCond %{REQUEST_FILENAME} !-f
        RewriteCond %{REQUEST_FILENAME} !-d
        RewriteRule . /index.html [L]
    </Directory>
    ErrorLog \\\${APACHE_LOG_DIR}/painel-error.log
    CustomLog \\\${APACHE_LOG_DIR}/painel-access.log combined
    SSLCertificateFile /etc/letsencrypt/live/${DOMAIN}/fullchain.pem
    SSLCertificateKeyFile /etc/letsencrypt/live/${DOMAIN}/privkey.pem
    Include /etc/letsencrypt/options-ssl-apache.conf
</VirtualHost>
</IfModule>
VHOST
  a2ensite ${DOMAIN}-le-ssl.conf >/dev/null
fi

a2ensite ${DOMAIN}.conf >/dev/null
apache2ctl configtest
systemctl reload apache2
BOOT

info "2/3 Publicando placeholder (ou dist/ quando o Angular existir)"
ssh_teste "mkdir -p $TARGET_DIR && find $TARGET_DIR -mindepth 1 -delete"

if [[ -d "$WEB_DIR/dist/browser" && -f "$WEB_DIR/dist/browser/index.html" ]]; then
  rsync -az --delete "$WEB_DIR/dist/browser/" "$SSH_HOST:$TARGET_DIR/"
elif [[ -d "$WEB_DIR/dist" && -f "$WEB_DIR/dist/index.html" ]]; then
  rsync -az --delete "$WEB_DIR/dist/" "$SSH_HOST:$TARGET_DIR/"
else
  scp -o StrictHostKeyChecking=accept-new "$WEB_DIR/index.html" "$SSH_HOST:$TARGET_DIR/index.html"
fi

ssh_teste "chown -R www-data:www-data $TARGET_DIR"

info "3/3 Checagem"
curl -sS -o /dev/null -w "https_home=%{http_code}\n" "https://$DOMAIN/"
curl -sS "https://$DOMAIN/" | grep -E '<h1>|OK|placeholder|mayahtrip' | head -5
info "Deploy painel OK → https://$DOMAIN"
