#!/usr/bin/env bash
# Deploy do mayahtrip-web em https://painel.mayahtrip.com
#
# Uso: ./scripts/deploy-painel.sh
set -euo pipefail

WEB_DIR="$(cd "$(dirname "$0")/.." && pwd)"
SSH_HOST="${DEPLOY_SSH_HOST:-root@72.62.138.110}"
TARGET_DIR="${DEPLOY_TARGET_DIR:-/var/www/painel}"
DOMAIN="${DEPLOY_TARGET_DOMAIN:-painel.mayahtrip.com}"
WEB_SRC="${DEPLOY_WEB_SRC:-/var/www/src/mayahtrip-web}"
API_BASE="${DEPLOY_API_BASE:-https://api-v2.mayahtrip.com}"

ssh_teste() { ssh -o StrictHostKeyChecking=accept-new "$SSH_HOST" "$@"; }
info() { printf '\n==> %s\n' "$*"; }

info "1/4 Bootstrap Node + vhost SPA ($DOMAIN)"
ssh_teste "bash -s" <<BOOT
set -euo pipefail
export DEBIAN_FRONTEND=noninteractive
NODE_MAJOR="\$(node -v 2>/dev/null | sed -n 's/^v\\([0-9]*\\).*/\\1/p' || true)"
if [[ "\${NODE_MAJOR:-0}" -lt 26 ]]; then
  curl -fsSL https://deb.nodesource.com/setup_26.x | bash -
  apt-get install -y nodejs
fi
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

info "2/4 Sincronizando código"
ssh_teste "mkdir -p $WEB_SRC"
rsync -az --delete \
  --exclude '.git' \
  --exclude 'node_modules' \
  --exclude 'dist' \
  --exclude '.angular' \
  "$WEB_DIR/" "$SSH_HOST:$WEB_SRC/"

info "3/4 Build e publicação em $TARGET_DIR"
ssh_teste "bash -s" <<EOF
set -euo pipefail
cd "$WEB_SRC"
npm ci
npm run build
SRC_BUILD="$WEB_SRC/dist/browser"
if [[ ! -d "\$SRC_BUILD" ]]; then
  SRC_BUILD="$WEB_SRC/dist"
fi
test -f "\$SRC_BUILD/index.html"
rsync -a --delete "\$SRC_BUILD/" "$TARGET_DIR/"
cat > "$TARGET_DIR/config.js" <<CFG
window.__MAYAHTRIP_API_BASE__ = '$API_BASE';
CFG
chown -R www-data:www-data "$TARGET_DIR"
EOF

info "4/4 Checagem"
sleep 1
curl -sS -o /dev/null -w "https_home=%{http_code}\n" "https://$DOMAIN/"
curl -sS "https://$DOMAIN/config.js"
echo
info "Deploy painel OK → https://$DOMAIN (API $API_BASE)"
