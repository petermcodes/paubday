# Server Configuration Guide

> Note: This project is fully static and the RSVP button redirects guests to an external Google Form.

## Quick Deploy (5 minutes)

### Option 1: GitHub Pages (Free, Recommended for static preview only)
```bash
# 1. Initialize git repo
git init
git add .
git commit -m "Initial deployment"

# 2. Push to GitHub
git remote add origin https://github.com/yourusername/swandebutante.git
git branch -M main
git push -u origin main

# 3. Enable Pages in GitHub Settings
# Settings → Pages → Source: main branch → Save

# Your site will be live at: https://yourusername.github.io/swandebutante
```

> Note: GitHub Pages can host the frontend, and the RSVP button now redirects to an external Google Form for responses.

---

## Option 2: Netlify (Free, Production Ready)
```bash
# 1. Install Netlify CLI
npm install -g netlify-cli

# 2. Deploy
netlify deploy --prod --dir=.

# Your site will be live in seconds
# Get custom domain: Netlify Settings → Custom Domain
```

---

## Option 3: Traditional Web Server

### Apache (.htaccess)
```apache
# Enable compression
<IfModule mod_deflate.c>
    AddOutputFilterByType DEFLATE text/html
    AddOutputFilterByType DEFLATE text/plain
    AddOutputFilterByType DEFLATE text/xml
    AddOutputFilterByType DEFLATE text/css
    AddOutputFilterByType DEFLATE text/javascript
    AddOutputFilterByType DEFLATE application/javascript
    AddOutputFilterByType DEFLATE application/xhtml+xml
    AddOutputFilterByType DEFLATE application/xml
    AddOutputFilterByType DEFLATE image/svg+xml
</IfModule>

# Set cache headers
<IfModule mod_expires.c>
    ExpiresActive On
    
    # Cache CSS and JS for 1 year
    ExpiresByType text/css "access plus 1 year"
    ExpiresByType application/javascript "access plus 1 year"
    ExpiresByType text/javascript "access plus 1 year"
    
    # Cache HTML for 1 day
    ExpiresByType text/html "access plus 1 day"
</IfModule>

# Add headers
<IfModule mod_headers.c>
    # Prevent caching of index.html
    <FilesMatch "^index\.html$">
        Header set Cache-Control "public, max-age=3600"
    </FilesMatch>
    
    # Cache CSS and JS long-term
    <FilesMatch "\.(css|js)$">
        Header set Cache-Control "public, max-age=31536000, immutable"
    </FilesMatch>
    
    # Security headers
    Header set X-Content-Type-Options "nosniff"
    Header set X-Frame-Options "SAMEORIGIN"
    Header set X-XSS-Protection "1; mode=block"
</IfModule>

# Enable HTTPS redirect
<IfModule mod_rewrite.c>
    RewriteEngine On
    RewriteCond %{HTTPS} off
    RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
</IfModule>
```

### Nginx (nginx.conf)
```nginx
server {
    listen 443 ssl http2;
    server_name yourdomain.com;
    
    # SSL certificates
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    
    # Performance
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;
    
    # Gzip compression
    gzip on;
    gzip_types text/html text/css text/javascript application/javascript text/xml application/xml;
    gzip_min_length 1000;
    gzip_comp_level 5;
    gzip_vary on;
    
    # Root directory
    root /var/www/yourdomain.com;
    index index.html;
    
    # Cache policy for static assets
    location ~* \.(css|js)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
    
    location ~* \.(html)$ {
        expires 1d;
        add_header Cache-Control "public";
    }
    
    # Security headers
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    
    # Redirect HTTP to HTTPS
    error_page 497 https://$host$request_uri;
}

server {
    listen 80;
    server_name yourdomain.com;
    return 301 https://$server_name$request_uri;
}
```

### Node.js/Express
```javascript
const express = require('express');
const compression = require('compression');
const path = require('path');

const app = express();

// Enable compression
app.use(compression());

// Serve static files with proper caching
app.use(express.static(path.join(__dirname), {
  maxAge: '1y',
  etag: false
}));

// Override caching for HTML
app.use((req, res, next) => {
  if (req.path === '/' || req.path === '/index.html') {
    res.set('Cache-Control', 'public, max-age=3600');
  }
  next();
});

// Security headers
app.use((req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('X-Frame-Options', 'SAMEORIGIN');
  res.set('X-XSS-Protection', '1; mode=block');
  next();
});

// Serve index.html for SPA
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(3000, () => console.log('Server running on port 3000'));
```

---

## CDN Configuration

### Cloudflare Rules
```
Rule 1: Cache Everything
Match: https://yourdomain.com/*
Action: Cache Level - Cache Everything

Rule 2: Compression
Match: All requests
Action: Brotli Compression (higher ratio than gzip)

Rule 3: Browser Cache TTL
Match: https://yourdomain.com/*
Action: Browser Cache TTL - 30 minutes
```

### AWS CloudFront
```json
{
  "Origin": {
    "DomainName": "yourdomain.s3.amazonaws.com",
    "S3OriginConfig": {}
  },
  "DefaultCacheBehavior": {
    "ViewerProtocolPolicy": "redirect-to-https",
    "AllowedMethods": ["GET", "HEAD"],
    "CachedMethods": ["GET", "HEAD"],
    "Compress": true,
    "ForwardedValues": {
      "QueryString": false,
      "Cookies": {"Forward": "none"}
    },
    "DefaultTTL": 86400,
    "MaxTTL": 31536000
  }
}
```

---

## SSL/TLS Setup (Free)

### Let's Encrypt (Certbot)
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install certbot python3-certbot-apache

# Generate certificate
sudo certbot certonly --apache -d yourdomain.com -d www.yourdomain.com

# Auto-renew (runs daily)
sudo systemctl enable certbot.timer
sudo systemctl start certbot.timer
```

---

## Performance Testing

### Before Going Live
```bash
# Test compression
curl -I -H "Accept-Encoding: gzip, deflate" https://yourdomain.com/script.js

# Expected: Content-Encoding: gzip

# Test caching headers
curl -I https://yourdomain.com/script.js
# Expected: Cache-Control: public, max-age=31536000, immutable

# Test loading speed
time curl -o /dev/null https://yourdomain.com/

# Check PageSpeed
# https://pagespeed.web.dev/
```

---

## Monitoring

### Essential Metrics
- Page Load Time (target: <3s)
- First Contentful Paint (target: <1.8s)
- Cumulative Layout Shift (target: <0.1)
- Total Blocking Time (target: <200ms)

### Tools
- Google PageSpeed Insights: https://pagespeed.web.dev/
- GTmetrix: https://gtmetrix.com/
- WebPageTest: https://www.webpagetest.org/

---

## Environment Variables (if needed)

Create `.env` file (don't commit):
```
SITE_NAME=Swan Princess Debut
SITE_URL=https://yourdomain.com
ANALYTICS_ID=UA-XXXXXXXXX-X
```

---

## Backup Strategy

```bash
# Daily backup
0 2 * * * tar -czf /backups/site-$(date +\%Y\%m\%d).tar.gz /var/www/yourdomain.com

# Keep 30 days
find /backups -name "site-*.tar.gz" -mtime +30 -delete
```

---

## Rollback Procedure

If something breaks:
```bash
# Restore from backup
tar -xzf /backups/site-20260602.tar.gz -C /var/www/

# Or revert git
git revert <commit-hash>
git push origin main

# Or pull previous version
git checkout v1.0.0
git push origin main --force
```

---

## Maintenance Schedule

- ✅ Weekly: Check error logs
- ✅ Monthly: Review Core Web Vitals
- ✅ Quarterly: Security audit
- ✅ Annually: Full performance audit

