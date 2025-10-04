const API_URL = "https://restcountries.com/v3.1/all?fields=name,flags,capital,region,population,cca3,languages,currencies,timezones,maps";

const countryList = document.getElementById("countryList");
const statusEl = document.getElementById("status");
const searchInput = document.getElementById("search");
const regionFilter = document.getElementById("regionFilter");
const sortFilter = document.getElementById("sortFilter");
const darkToggle = document.getElementById("darkToggle");
const showFavoritesBtn = document.getElementById("showFavorites");

const modal = document.getElementById("modal");
const modalContent = document.getElementById("modalDetails");
const closeBtn = modal.querySelector(".close-btn");

let countries = [];
let filtered = [];
let favorites = new Set(JSON.parse(localStorage.getItem("favorites") || "[]"));

// Load countries
async function loadCountries() {
  try {
    statusEl.textContent = "Loading...";
    const res = await axios.get(API_URL);
    countries = res.data;
    filtered = countries;
    renderCountries();
    statusEl.textContent = "";
  } catch (err) {
    statusEl.textContent = "Error loading countries.";
    console.error(err);
  }
}

// Render country cards
function renderCountries() {
  countryList.innerHTML = "";
  if (filtered.length === 0) {
    statusEl.textContent = "Not found";
    return;
  }
  statusEl.textContent = "";

  filtered.forEach(c => {
    const li = document.createElement("li");
    li.className = "country-card";

    const isFavorite = favorites.has(c.cca3);

    li.innerHTML = `
      <img src="${c.flags.svg}" alt="Flag of ${c.name.common}">
      <h3>${c.name.common}</h3>
      <p><strong>Region:</strong> ${c.region}</p>
      <p><strong>Population:</strong> ${c.population.toLocaleString()}</p>
      <button class="details-btn">View Details</button>
      <button class="favorite-btn ${isFavorite ? "active" : ""}">⭐</button>
    `;

    // Button events
    li.querySelector(".details-btn").addEventListener("click", () => showDetails(c));
    li.querySelector(".favorite-btn").addEventListener("click", (e) => toggleFavorite(c.cca3, e.target));

    countryList.appendChild(li);
  });
}

// Apply filters and sorting
function applyFilters() {
  const query = searchInput.value.toLowerCase();
  const region = regionFilter.value;
  const sort = sortFilter.value;

  filtered = countries.filter(c => {
    const matchesRegion = region === "all" || c.region === region;
    const matchesQuery = c.name.common.toLowerCase().includes(query);
    return matchesRegion && matchesQuery;
  });

  // Sorting
  if (sort === "asc") {
    filtered.sort((a, b) => a.population - b.population);
  } else if (sort === "desc") {
    filtered.sort((a, b) => b.population - a.population);
  }

  renderCountries();
}

// Show details in modal
function showDetails(c) {
  const borders = c.borders
    ? c.borders.map(code => {
        const neighbor = countries.find(n => n.cca3 === code);
        return neighbor ? neighbor.name.common : code;
      }).join(", ")
    : "None";

  modalContent.innerHTML = `
    <h2>${c.name.common}</h2>
    <img src="${c.flags.svg}" alt="Flag of ${c.name.common}">
    <p><strong>Capital:</strong> ${c.capital ? c.capital.join(", ") : "N/A"}</p>
    <p><strong>Languages:</strong> ${c.languages ? Object.values(c.languages).join(", ") : "N/A"}</p>
    <p><strong>Currencies:</strong> ${
      c.currencies
        ? Object.values(c.currencies).map(cur => `${cur.name} (${cur.symbol})`).join(", ")
        : "N/A"
    }</p>
    <p><strong>Timezones:</strong> ${c.timezones ? c.timezones.join(", ") : "N/A"}</p>
    <p><strong>Borders:</strong> ${borders}</p>
    <p><a href="${c.maps.googleMaps}" target="_blank">View on Google Maps</a></p>
  `;
  modal.style.display = "flex";
}

// Favorites toggle
function toggleFavorite(code, btn) {
  if (favorites.has(code)) {
    favorites.delete(code);
    btn.classList.remove("active");
  } else {
    favorites.add(code);
    btn.classList.add("active");
  }
  localStorage.setItem("favorites", JSON.stringify([...favorites]));
}

// Show favorites only
showFavoritesBtn.addEventListener("click", () => {
  filtered = countries.filter(c => favorites.has(c.cca3));
  renderCountries();
});

// Dark mode
darkToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
});

// Close modal
closeBtn.addEventListener("click", () => modal.style.display = "none");
modal.addEventListener("click", (e) => { if (e.target === modal) modal.style.display = "none"; });

// Attach events
searchInput.addEventListener("input", applyFilters);
regionFilter.addEventListener("change", applyFilters);
sortFilter.addEventListener("change", applyFilters);

// Init
loadCountries();
