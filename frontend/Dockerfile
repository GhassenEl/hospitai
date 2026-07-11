FROM node:20-alpine AS build
WORKDIR /app
COPY package.json ./
RUN npm install
COPY . .
RUN npx ng build --configuration=production 2>/dev/null || npx ng build

FROM nginx:1.27-alpine
COPY --from=build /app/dist/hospitai/browser /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
