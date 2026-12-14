FROM node:24-bookworm AS ui
WORKDIR /ui
COPY package*.json ./
RUN npm ci
COPY *.txt *.mjs *.tsx *.html *.css *.svg ./
COPY public public
RUN npm run build
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /app
COPY api/ ./
COPY --from=ui /ui/dist wwwroot
RUN dotnet publish -c Release -o /out
FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /out .
USER $APP_UID
ENTRYPOINT ["dotnet","Factory.dll"]
