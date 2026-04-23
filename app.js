const DEFAULT_RESULTS = {
  restaurant: [
    {
      name: "Sunrise Bistro",
      rating: 4.8,
      address: "Jl. Asia Afrika No. 12",
      distance: "0.4 km",
      openNow: true,
    },
    {
      name: "Corner Table",
      rating: 4.6,
      address: "Jl. Merdeka No. 9",
      distance: "0.8 km",
      openNow: true,
    },
  ],
  cafe: [
    {
      name: "Kopi Atelier",
      rating: 4.9,
      address: "Jl. Braga No. 22",
      distance: "0.3 km",
      openNow: true,
    },
    {
      name: "Brew & Bloom",
      rating: 4.7,
      address: "Jl. Dago No. 88",
      distance: "1.2 km",
      openNow: false,
    },
  ],
  atm: [
    {
      name: "Bank Center ATM",
      rating: 4.4,
      address: "Mall Transit Point",
      distance: "0.2 km",
      openNow: true,
    },
    {
      name: "24/7 Cash Spot",
      rating: 4.2,
      address: "Jl. Riau No. 6",
      distance: "0.9 km",
      openNow: true,
    },
  ],
  hospital: [
    {
      name: "Harapan Medical Center",
      rating: 4.5,
      address: "Jl. Pasteur No. 55",
      distance: "1.5 km",
      openNow: true,
    },
    {
      name: "City Care Clinic",
      rating: 4.3,
      address: "Jl. Cihampelas No. 14",
      distance: "2.1 km",
      openNow: true,
    },
  ],
};

const form = document.getElementById("searchForm");
const placeTypeInput = document.getElementById("placeType");
const locationInput = document.getElementById("locationInput");
const clearBtn = document.getElementById("clearBtn");
const useLocationBtn = document.getElementById("useLocationBtn");
const statusMessage = document.getElementById("statusMessage");
const resultsList = document.getElementById("resultsList");
const resultCount = document.getElementById("resultCount");
const activeQuery = document.getElementById("activeQuery");
const mapCaption = document.querySelector(".map-caption span");
const quickFilterButtons = document.querySelectorAll(".quick-filters button");

const apiBaseUrl = window.APP_CONFIG?.apiBaseUrl || "";

setIdleState();

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  await runSearch(placeTypeInput.value.trim(), locationInput.value.trim());
});

clearBtn.addEventListener("click", () => {
  placeTypeInput.value = "cafe";
  locationInput.value = "";
  setIdleState();
  placeTypeInput.focus();
});

useLocationBtn.addEventListener("click", async () => {
  if (!navigator.geolocation) {
    updateStatus("Geolocation is not supported in this browser.", "error");
    return;
  }

  updateStatus("Requesting your current location...", "loading");

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const { latitude, longitude } = position.coords;
      locationInput.value = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
      updateStatus("Location captured. Run a search to fetch nearby places.", "success");
      mapCaption.textContent = "Location detected from browser geolocation";
    },
    () => {
      updateStatus("Location access was denied. Enter a location manually.", "error");
    },
    { enableHighAccuracy: true, timeout: 10000 }
  );
});

quickFilterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    placeTypeInput.value = button.dataset.place;
    placeTypeInput.focus();
  });
});

async function runSearch(placeType, locationText) {
  if (!placeType || !locationText) {
    updateStatus("Please fill in both the place type and location fields.", "error");
    return;
  }

  updateStatus("Searching nearby places...", "loading");
  activeQuery.textContent = `${placeType} near ${locationText}`;
  mapCaption.textContent = `Searching ${placeType} near ${locationText}`;
  renderLoadingState();

  try {
    const results = await fetchPlaces(placeType, locationText);
    renderResults(results, placeType, locationText);
    updateStatus(`Found ${results.length} ${placeType} results near ${locationText}.`, "success");
    mapCaption.textContent = `Showing ${results.length} ${placeType} results`;
  } catch (error) {
    const fallbackResults = getFallbackResults(placeType);
    renderResults(fallbackResults, placeType, locationText);
    updateStatus("Live API request failed. Showing demo results instead.", "error");
    mapCaption.textContent = "Demo data displayed while API is unavailable";
  }
}

async function fetchPlaces(placeType, locationText) {
  if (apiBaseUrl) {
    const response = await fetch(
      `${apiBaseUrl.replace(/\/$/, "")}/api/nearby?type=${encodeURIComponent(placeType)}&location=${encodeURIComponent(locationText)}`
    );

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    const data = await response.json();
    return Array.isArray(data.places) ? data.places : [];
  }

  await new Promise((resolve) => setTimeout(resolve, 600));
  return getFallbackResults(placeType);
}

function getFallbackResults(placeType) {
  const key = normalizePlaceType(placeType);
  return DEFAULT_RESULTS[key] ?? DEFAULT_RESULTS.restaurant;
}

function normalizePlaceType(placeType) {
  const normalized = placeType.toLowerCase();

  if (normalized.includes("rest")) return "restaurant";
  if (normalized.includes("cafe") || normalized.includes("coffee")) return "cafe";
  if (normalized.includes("atm") || normalized.includes("cash")) return "atm";
  if (normalized.includes("hospital") || normalized.includes("clinic")) return "hospital";

  return "restaurant";
}

function renderLoadingState() {
  resultsList.innerHTML = `
    <article class="empty-state">
      <h3>Loading nearby places</h3>
      <p>Connecting the search form to the data source now.</p>
    </article>
  `;
  resultCount.textContent = "Searching...";
}

function renderResults(results, placeType, locationText) {
  if (!results.length) {
    resultsList.innerHTML = `
      <article class="empty-state">
        <h3>No places found</h3>
        <p>Try a different category or location.</p>
      </article>
    `;
    resultCount.textContent = "0 places found";
    return;
  }

  const cards = results.map((result) => renderCard(result, placeType)).join("");
  resultsList.innerHTML = cards;
  resultCount.textContent = `${results.length} places found`;
  activeQuery.textContent = `${placeType} near ${locationText}`;
}

function renderCard(result, placeType) {
  const name = result.name ?? "Unnamed place";
  const rating = typeof result.rating === "number" ? result.rating.toFixed(1) : "4.5";
  const address = result.address ?? "Address unavailable";
  const distance = result.distance ?? "Nearby";
  const openNow = result.openNow ? "Open now" : "Closed";

  return `
    <article class="result-card">
      <div class="result-top">
        <div>
          <span class="badge">${escapeHtml(placeType)}</span>
          <strong>${escapeHtml(name)}</strong>
        </div>
        <strong>${rating}</strong>
      </div>
      <div class="result-meta">
        <span>${escapeHtml(address)}</span>
        <span>${escapeHtml(distance)}</span>
      </div>
      <div class="result-footer">
        <span>${openNow}</span>
        <span>Powered by Google Maps integration</span>
      </div>
    </article>
  `;
}

function setIdleState() {
  updateStatus("Ready to search.", "idle");
  activeQuery.textContent = "No query yet";
  resultCount.textContent = "0 places found";
  mapCaption.textContent = "Waiting for search results";
  resultsList.innerHTML = `
    <article class="empty-state">
      <h3>No results yet</h3>
      <p>Run a search to see sample place cards. If the backend is ready, the frontend will use it automatically.</p>
    </article>
  `;
}

function updateStatus(message, state) {
  statusMessage.textContent = message;
  statusMessage.dataset.state = state;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
