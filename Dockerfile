FROM nginx:alpine
COPY index.html serviceworker.js /usr/share/nginx/html/
COPY images/ /usr/share/nginx/html/images/
COPY lang/ /usr/share/nginx/html/lang/
COPY scripts/ /usr/share/nginx/html/scripts/
COPY styles/ /usr/share/nginx/html/styles/
