// 🌤️ Weather & Time App — Smart All-Cities Version with Default School Address

const timeEl = document.getElementById("time");
const greetingEl = document.getElementById("greeting");
const cityEl = document.getElementById("city");
const temperatureEl = document.getElementById("temperature");
const conditionsEl = document.getElementById("conditions");
const searchBtn = document.getElementById("search-btn");
const cityInput = document.getElementById("city-input");
const body = document.body;

const apiKey = "a7b08a8842ae8f50960241c80bc16fa5";
const SCHOOL_ADDRESS = "107 Wahdat Road, Muslim Town, Lahore, Pakistan";

let timeInterval; // so time updates can reset when city changes

// ---------- Time + Greeting (based on timezone) ----------
function updateTimeWithTimezone(offsetInSeconds) {
  clearInterval(timeInterval);

  function update() {
    const now = new Date();
    // Convert offset (sec) to ms and add to UTC
    const local = new Date(now.getTime() + offsetInSeconds * 1000);
    const h = String(local.getUTCHours()).padStart(2, "0");
    const m = String(local.getUTCMinutes()).padStart(2, "0");
    const s = String(local.getUTCSeconds()).padStart(2, "0");

    // ⏰ Add clock emoji before time
    timeEl.textContent = `⏰ ${h}:${m}:${s}`;

    let g = "Hello!";
    const hour = local.getUTCHours();
    if (hour < 12) g = "☀️ Good morning!";
    else if (hour < 18) g = "🌤️ Good afternoon!";
    else g = "🌙 Good night!";
    greetingEl.textContent = g;
  }

  update();
  timeInterval = setInterval(update, 1000);
}

// ---------- Weather helpers ----------
async function getWeatherByCoords(lat, lon, displayName = "") {
  const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error("Weather fetch failed");
    const data = await res.json();
    updateWeatherUI(data, displayName);
    updateTimeWithTimezone(data.timezone); // 🌎 time changes with city
  } catch (err) {
    console.error("Weather error:", err);
    cityEl.textContent = displayName || "Weather error";
    temperatureEl.textContent = "--°C";
    conditionsEl.textContent = "--";
    body.style.background = "linear-gradient(135deg, #74ebd5, #ACB6E5)";
  }
}

async function getWeatherByCity(city) {
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error("City not found");
    const data = await res.json();
    updateWeatherUI(data);
    updateTimeWithTimezone(data.timezone); // 🌎 time changes with searched city
  } catch (err) {
    console.error("City weather error:", err);
    cityEl.textContent = "Bro that doesn’t exist, u r dumb 😭";
    temperatureEl.textContent = "--°C";
    conditionsEl.textContent = "--";
  }
}

// ---------- UI update ----------
function updateWeatherUI(data, displayName = "") {
  const place =
    displayName && displayName.trim()
      ? displayName
      : data.name
      ? `${data.name}, ${data.sys.country || ""}`.replace(/,\s*$/, "")
      : "Unknown";

  cityEl.textContent = place;
  temperatureEl.textContent =
    data.main && data.main.temp ? `${Math.round(data.main.temp)}°C` : "--°C";
  const cond =
    data.weather && data.weather[0] && data.weather[0].main
      ? data.weather[0].main
      : "---";
  updateVisuals(cond);
}

// ---------- Visuals ----------
function updateVisuals(condition) {
  let bg = "";
  let emoji = "";
  const cond = (condition || "").toLowerCase();

  switch (cond) {
    case "clear":
      bg = "linear-gradient(135deg, #00c6ff, #0072ff)";
      emoji = "☀️";
      createParticles("☀️");
      break;
    case "clouds":
      bg = "linear-gradient(135deg, #d7d2cc, #304352)";
      emoji = "☁️";
      createParticles("☁️");
      break;
    case "rain":
      bg = "linear-gradient(135deg, #4e54c8, #8f94fb)";
      emoji = "🌧️";
      createParticles("💧");
      break;
    case "drizzle":
      bg = "linear-gradient(135deg, #89f7fe, #66a6ff)";
      emoji = "🌦️";
      createParticles("💧");
      break;
    case "thunderstorm":
      bg = "linear-gradient(135deg, #373b44, #4286f4)";
      emoji = "⛈️";
      createParticles("⚡");
      break;
    case "snow":
      bg = "linear-gradient(135deg, #e6dada, #274046)";
      emoji = "❄️";
      createParticles("❄️");
      break;
    case "mist":
    case "fog":
      bg = "linear-gradient(135deg, #bdc3c7, #2c3e50)";
      emoji = "🌫️";
      createParticles("🌫️");
      break;
    case "haze":
      bg = "linear-gradient(135deg, #d7d2cc, #757f9a)";
      emoji = "🌫️";
      createParticles("🌫️");
      break;
    case "smoke":
      bg = "linear-gradient(135deg, #606c88, #3f4c6b)";
      emoji = "💨";
      createParticles("💨");
      break;
    case "dust":
    case "sand":
      bg = "linear-gradient(135deg, #c79081, #dfa579)";
      emoji = "🌪️";
      createParticles("🌪️");
      break;
    default:
      bg = "linear-gradient(135deg, #74ebd5, #ACB6E5)";
      emoji = "🌈";
      createParticles("✨");
  }

  body.style.background = bg;
  const formattedCondition =
    condition.charAt(0).toUpperCase() + condition.slice(1).toLowerCase();
  conditionsEl.textContent = `${emoji} ${formattedCondition}`;
}

function createParticles(symbol) {
  document.querySelectorAll(".particle").forEach((p) => p.remove());
  for (let i = 0; i < 15; i++) {
    const particle = document.createElement("div");
    particle.classList.add("particle");
    particle.textContent = symbol;
    particle.style.left = Math.random() * 100 + "vw";
    particle.style.animationDuration = 3 + Math.random() * 5 + "s";
    body.appendChild(particle);
  }
}

// ---------- Geocoding ----------
async function nominatimSearch(query, limit = 5) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&q=${encodeURIComponent(
    query
  )}&limit=${limit}`;
  const res = await fetch(url, {
    headers: { "User-Agent": "WeatherTimeApp/1.0 (your-email@example.com)" },
  });
  return await res.json();
}

function buildShortDisplayFromAddress(addr) {
  const road =
    addr.road ||
    addr.pedestrian ||
    addr.footway ||
    addr.house_number ||
    "";
  const area =
    addr.neighbourhood || addr.suburb || addr.village || addr.hamlet || "";
  const city =
    addr.city || addr.town || addr.village || addr.county || addr.state || "";
  const country = addr.country_code ? addr.country_code.toUpperCase() : "";

  const parts = [];
  if (road) parts.push(road);
  if (!road && area) parts.push(area);
  if (city && !parts.join(" ").toLowerCase().includes(city.toLowerCase()))
    parts.push(city);
  if (country) parts.push(country);
  return parts.join(", ");
}

function pickBestNominatimResult(results, preferredCity = "Lahore") {
  if (!results || results.length === 0) return null;
  const pref = results.find((r) => {
    const a = r.address || {};
    const cityFields = [a.city, a.town, a.village, a.county, a.state]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    if (cityFields.includes(preferredCity.toLowerCase())) return true;
    if ((r.display_name || "").toLowerCase().includes(preferredCity.toLowerCase()))
      return true;
    return false;
  });
  if (pref) return pref;

  const preferTypes = ["road", "residential", "street", "house", "neighbourhood", "suburb"];
  for (const t of preferTypes) {
    const found = results.find(
      (r) =>
        (r.type && r.type.toLowerCase() === t) ||
        (r.class && r.class.toLowerCase() === t) ||
        (r.address &&
          (r.address.road || r.address.house_number || r.address.neighbourhood))
    );
    if (found) return found;
  }

  return results[0];
}

// ---------- Default school load ----------
async function loadDefaultSchoolWeather() {
  try {
    const results = await nominatimSearch(SCHOOL_ADDRESS, 3);
    if (results && results.length > 0) {
      const best = results[0];
      const lat = best.lat;
      const lon = best.lon;
      const addr = best.address || {};
      const short = buildShortDisplayFromAddress(addr) || best.display_name;
      cityEl.textContent = short || SCHOOL_ADDRESS;
      await getWeatherByCoords(lat, lon, short || SCHOOL_ADDRESS);
      return;
    }
    cityEl.textContent = SCHOOL_ADDRESS;
    await getWeatherByCity("Lahore, PK");
  } catch (err) {
    console.error("Default school load error:", err);
    cityEl.textContent = SCHOOL_ADDRESS;
    await getWeatherByCity("Lahore, PK");
  }
}

// ---------- Smart global search ----------
async function searchLocation(query) {
  try {
    const results = await nominatimSearch(query, 5);
    if (!results || results.length === 0) {
      cityEl.textContent = "Bro that doesn’t exist, u r dumb 😭";
      return;
    }

    const best = pickBestNominatimResult(results, "Lahore");
    const addr = best.address || {};
    let short = buildShortDisplayFromAddress(addr) || best.display_name;

    if (!short || short.trim().length < 3) {
      const fallbackCity =
        addr.city || addr.town || addr.village || "Unknown";
      const cc = addr.country_code ? addr.country_code.toUpperCase() : "";
      short = `${query}, ${fallbackCity}, ${cc}`;
    }

    cityEl.textContent = short;
    await getWeatherByCoords(best.lat, best.lon, short);
  } catch (err) {
    console.error("Search error:", err);
    cityEl.textContent = "Search error";
  }
}

// ---------- UI wiring ----------
searchBtn.addEventListener("click", () => {
  const q = cityInput.value.trim();
  if (!q) return;
  searchLocation(q);
});
cityInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    const q = cityInput.value.trim();
    if (!q) return;
    searchLocation(q);
  }
});

// ---------- Start ----------
loadDefaultSchoolWeather();
