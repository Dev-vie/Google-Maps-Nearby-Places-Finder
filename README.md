# Nearby Places Finder

A lightweight frontend starter for a Google Maps Nearby Places Finder demo.

## What this frontend does

- Lets users search by place type and location
- Supports browser geolocation
- Shows results as responsive cards
- Includes a map preview panel for later Google Maps integration
- Falls back to demo data if the API is unavailable

## Expected API contract

The frontend will call:

`GET /api/nearby?type=cafe&location=Bandung`

Expected response shape:

```json
{
  "places": [
    {
      "name": "Kopi Atelier",
      "rating": 4.9,
      "address": "Jl. Braga No. 22",
      "distance": "0.3 km",
      "openNow": true
    }
  ]
}
```

If no backend is connected, the page uses built-in demo data.

## Run

Open `index.html` in a browser.

## Handoff for Person 2

- Implement the `/api/nearby` endpoint
- Return Google Places data in the shape above
- Set `window.APP_CONFIG.apiBaseUrl` if the backend is hosted on a different origin
- Replace the map preview with the real Google Maps embed or JS API integration
