# EXOPLANETS

A clean, scientific platform for exploring confirmed exoplanets using public data from the NASA Exoplanet Archive.

## Current status

The web application foundation uses React, TypeScript and Vite. The current milestone includes a responsive scientific dashboard and a live exoplanet catalogue.

## Stack

- React + TypeScript + Vite
- NASA Exoplanet Archive TAP service
- Lucide React icons
- Responsive CSS design

## Run locally

```bash
npm install
npm run dev
```

## NASA data connection

The browser requests data from the local route `/api/exoplanets`. Vite forwards this request to the NASA Exoplanet Archive TAP endpoint:

`https://exoplanetarchive.ipac.caltech.edu/TAP/sync`

This development proxy avoids making a cross-origin request directly from the browser, which is blocked by the archive's CORS policy. The same proxy is configured for Vite preview.

For production hosting, replace the Vite development proxy with a server-side API route or the planned NestJS backend. A Vite proxy is not a production backend.

NASA Exoplanet Archive: https://exoplanetarchive.ipac.caltech.edu/

The interface distinguishes unavailable measurements from zero values. Scientific values should be interpreted with their source references and uncertainties where available.
