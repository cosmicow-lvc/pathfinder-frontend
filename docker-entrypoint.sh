#!/bin/sh
set -eu

cat > /usr/share/nginx/html/env-config.js <<EOF
window.__ENV__ = {
  VITE_GRAPHQL_URL: "${VITE_GRAPHQL_URL:-http://localhost:3000/graphql}",
  VITE_USE_MOCKS: "${VITE_USE_MOCKS:-false}"
};
EOF

exec nginx -g "daemon off;"
