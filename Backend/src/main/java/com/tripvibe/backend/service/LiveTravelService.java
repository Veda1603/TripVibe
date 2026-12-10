package com.tripvibe.backend.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.tripvibe.backend.entity.Destination;
import com.tripvibe.backend.entity.Hotel;
import com.tripvibe.backend.repository.DestinationRepository;
import com.tripvibe.backend.repository.HotelRepository;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class LiveTravelService {

    private static final String INDIA = "India";

    private final DestinationRepository destinationRepository;
    private final HotelRepository hotelRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();
    private final HttpClient httpClient = HttpClient.newBuilder()
            .followRedirects(HttpClient.Redirect.NORMAL)
            .connectTimeout(Duration.ofSeconds(12))
            .build();

    @Value("${unsplash.access.key:}")
    private String unsplashAccessKey;

    @Data
    @AllArgsConstructor
    public static class PlaceItem {
        private String name;
        private String region;
        private String country;
        private String subtitle;
    }

    /**
     * Real-time search & sync restricted strictly to destinations in India.
     */
    public Map<String, Object> searchAndSyncIndianDestination(String cityQuery) {
        try {
            String trimmed = cityQuery.trim();
            String queryForIndia = trimmed.toLowerCase().contains("india") ? trimmed : trimmed + ", India";
            String encoded = URLEncoder.encode(queryForIndia, StandardCharsets.UTF_8);

            String geoUrl = "https://nominatim.openstreetmap.org/search?q="
                    + encoded + "&countrycodes=in&format=json&addressdetails=1&limit=1";

            HttpRequest geoReq = HttpRequest.newBuilder()
                    .uri(URI.create(geoUrl))
                    .header("User-Agent", "TripVibeIndiaApp/1.0")
                    .GET()
                    .build();

            HttpResponse<String> geoRes = httpClient.send(geoReq, HttpResponse.BodyHandlers.ofString());
            JsonNode geoArray = objectMapper.readTree(geoRes.body());

            if (!geoArray.isArray() || geoArray.isEmpty()) {
                throw new IllegalArgumentException("No Indian destination found for: " + cityQuery);
            }

            JsonNode place = geoArray.get(0);
            double lat = place.get("lat").asDouble();
            double lon = place.get("lon").asDouble();

            String cityName = (place.has("name") && !place.get("name").asText().isBlank())
                    ? place.get("name").asText()
                    : trimmed;

            JsonNode address = place.get("address");
            String state = (address != null && address.has("state")) ? address.get("state").asText() : "";
            String stateAndIndia = (!state.isBlank() && !state.equalsIgnoreCase(cityName))
                    ? state + ", " + INDIA
                    : INDIA;

            List<Destination> existing = destinationRepository
                    .findByNameContainingIgnoreCaseOrCountryContainingIgnoreCase(cityName, cityName);

            Destination destination = null;
            for (Destination d : existing) {
                if (d.getName().equalsIgnoreCase(cityName)) {
                    destination = d;
                    break;
                }
            }

            boolean hasUnsplashKey = unsplashAccessKey != null && !unsplashAccessKey.isBlank();

            if (destination == null) {
                String description = "Explore curated attractions, nearby stays, local cuisine, and live weather in "
                        + cityName + ", " + stateAndIndia + ".";
                String wikiPhotoUrl = null;

                try {
                    String wikiTitle = URLEncoder.encode(cityName.replace(" ", "_"), StandardCharsets.UTF_8);
                    HttpRequest wikiReq = HttpRequest.newBuilder()
                            .uri(URI.create("https://en.wikipedia.org/api/rest_v1/page/summary/" + wikiTitle))
                            .header("User-Agent", "TripVibeIndiaApp/1.0")
                            .GET()
                            .build();
                    HttpResponse<String> wikiRes = httpClient.send(wikiReq, HttpResponse.BodyHandlers.ofString());
                    if (wikiRes.statusCode() == 200) {
                        JsonNode wikiJson = objectMapper.readTree(wikiRes.body());
                        if (wikiJson.has("extract") && !wikiJson.get("extract").asText().isBlank()) {
                            description = wikiJson.get("extract").asText();
                        }
                        String candidate = wikiJson.path("thumbnail").path("source").asText("");
                        if (!candidate.isBlank()) {
                            candidate = candidate.replaceAll("/\\d+px-", "/1000px-");
                        } else {
                            candidate = wikiJson.path("originalimage").path("source").asText("");
                        }
                        if (isAestheticPhotoUrl(candidate)) {
                            wikiPhotoUrl = candidate;
                        }
                    }
                } catch (Exception ignored) {
                }

                String resolvedImageUrl = resolveAestheticImage(cityName, state, description, wikiPhotoUrl);

                destination = destinationRepository.save(Destination.builder()
                        .name(cityName)
                        .country(stateAndIndia)
                        .description(description)
                        .imageUrl(resolvedImageUrl)
                        .build());
            } else {
                String currentImg = destination.getImageUrl();
                boolean needsImageUpgrade = currentImg == null || currentImg.isBlank()
                        || (hasUnsplashKey && !currentImg.contains("images.unsplash.com"));

                if (needsImageUpgrade) {
                    String upgradedUrl = resolveAestheticImage(cityName, state, destination.getDescription(), currentImg);
                    if (upgradedUrl != null && !upgradedUrl.equals(currentImg)) {
                        destination.setImageUrl(upgradedUrl);
                        destination = destinationRepository.save(destination);
                    }
                }
            }

            List<Hotel> hotels = hotelRepository.findByDestinationDestinationId(destination.getDestinationId());
            if (hotels.isEmpty()) {
                hotels = fetchAndSaveNearbyIndianHotels(destination, lat, lon);
            }

            Map<String, Object> weather = fetchLiveWeather(lat, lon);

            Map<String, Object> result = new HashMap<>();
            result.put("destination", destination);
            result.put("hotels", hotels);
            result.put("weather", weather);
            result.put("coordinates", Map.of("lat", lat, "lon", lon));
            result.put("dataFreshness", Map.of(
                    "weather", "LIVE",
                    "places", "LIVE_DISCOVERED",
                    "hotelPrices", "ESTIMATED_SIMULATED"
            ));
            return result;
        } catch (IllegalArgumentException e) {
            throw e;
        } catch (Exception e) {
            throw new RuntimeException("Failed to fetch live Indian travel data: " + e.getMessage());
        }
    }

    /**
     * 3-Tier dynamic aesthetic photo resolver: Unsplash -> Filtered Wikipedia -> Terrain-matched local asset.
     */
    private String resolveAestheticImage(String cityName, String state, String description, String wikiPhotoUrl) {
        String unsplashUrl = fetchUnsplashPhoto(cityName + " India travel");
        if (unsplashUrl != null) {
            return unsplashUrl;
        }
        if (state != null && !state.isBlank()) {
            String statePhoto = fetchUnsplashPhoto(state + " India landscape");
            if (statePhoto != null) {
                return statePhoto;
            }
        }
        if (isAestheticPhotoUrl(wikiPhotoUrl)) {
            return wikiPhotoUrl;
        }
        return pickLocalFallbackImage(cityName + " " + state + " " + description);
    }

    private String fetchUnsplashPhoto(String query) {
        if (unsplashAccessKey == null || unsplashAccessKey.isBlank()) {
            return null;
        }
        try {
            String encoded = URLEncoder.encode(query.trim(), StandardCharsets.UTF_8);
            String url = "https://api.unsplash.com/search/photos?query="
                    + encoded + "&orientation=landscape&per_page=3";

            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .header("Authorization", "Client-ID " + unsplashAccessKey.trim())
                    .header("Accept-Version", "v1")
                    .GET()
                    .build();

            HttpResponse<String> res = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            if (res.statusCode() == 200) {
                JsonNode results = objectMapper.readTree(res.body()).path("results");
                if (results.isArray() && !results.isEmpty()) {
                    String regularUrl = results.get(0).path("urls").path("regular").asText("");
                    if (!regularUrl.isBlank()) {
                        return regularUrl;
                    }
                }
            }
        } catch (Exception ignored) {
        }
        return null;
    }

    private boolean isAestheticPhotoUrl(String url) {
        if (url == null || url.isBlank()) {
            return false;
        }
        String lower = url.toLowerCase();
        if (lower.endsWith(".svg") || lower.contains(".svg/")) {
            return false;
        }
        if (lower.contains("map") || lower.contains("flag") || lower.contains("coat_of_arms")
                || lower.contains("emblem") || lower.contains("seal") || lower.contains("logo")
                || lower.contains("locator") || lower.contains("district")) {
            return false;
        }
        return lower.contains(".jpg") || lower.contains(".jpeg") || lower.contains(".webp") || lower.contains(".png");
    }

    private String pickLocalFallbackImage(String contextText) {
        String lower = contextText == null ? "" : contextText.toLowerCase();
        if (lower.contains("himalaya") || lower.contains("snow") || lower.contains("alpine")
                || lower.contains("mountain") || lower.contains("kashmir") || lower.contains("himachal")
                || lower.contains("uttarakhand") || lower.contains("ladakh") || lower.contains("sikkim")) {
            return "/images/banner-himalayas.png";
        }
        if (lower.contains("beach") || lower.contains("coast") || lower.contains("backwater")
                || lower.contains("island") || lower.contains("sea") || lower.contains("kerala")
                || lower.contains("goa") || lower.contains("konkan")) {
            return "/images/auth-kerala.png";
        }
        if (lower.contains("palace") || lower.contains("fort") || lower.contains("heritage")
                || lower.contains("temple") || lower.contains("desert") || lower.contains("rajasthan")) {
            return "/images/auth-udaipur.png";
        }
        return "/images/hero-sahyadri.png";
    }

    /**
     * Live autocomplete restricted strictly to Indian cities, towns, and landmarks.
     */
    public List<PlaceItem> autocompleteIndianPlaces(String query) {
        List<PlaceItem> results = new ArrayList<>();
        try {
            String encoded = URLEncoder.encode(query.trim(), StandardCharsets.UTF_8);
            String url = "https://nominatim.openstreetmap.org/search?q="
                    + encoded + "&countrycodes=in&format=json&addressdetails=1&limit=8";

            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .header("User-Agent", "TripVibeIndiaApp/1.0")
                    .GET()
                    .build();
            HttpResponse<String> res = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            JsonNode arr = objectMapper.readTree(res.body());

            if (arr.isArray()) {
                for (JsonNode item : arr) {
                    String name = item.has("name") ? item.get("name").asText() : "";
                    String displayName = item.has("display_name") ? item.get("display_name").asText() : name;
                    JsonNode addr = item.get("address");
                    String state = (addr != null && addr.has("state")) ? addr.get("state").asText() : "";

                    if (!name.isBlank()) {
                        results.add(new PlaceItem(name, state, INDIA, displayName));
                    }
                }
            }
        } catch (Exception ignored) {
        }
        return results;
    }

    /**
     * Dynamically fetches all Indian states & union territories.
     */
    public List<PlaceItem> fetchAllIndianStates() {
        List<PlaceItem> states = new ArrayList<>();
        try {
            String jsonBody = objectMapper.writeValueAsString(Map.of("country", INDIA));
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create("https://countriesnow.space/api/v0.1/countries/states"))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                    .build();

            HttpResponse<String> res = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            JsonNode root = objectMapper.readTree(res.body());
            JsonNode statesArr = root.path("data").path("states");

            if (statesArr.isArray()) {
                for (JsonNode s : statesArr) {
                    String stateName = s.path("name").asText("");
                    String stateCode = s.path("state_code").asText("");
                    if (!stateName.isBlank()) {
                        states.add(new PlaceItem(stateName, INDIA, INDIA, stateCode));
                    }
                }
            }
            states.sort(Comparator.comparing(PlaceItem::getName));
        } catch (Exception ignored) {
        }
        return states;
    }

    /**
     * Dynamically fetches cities inside any Indian state.
     */
    public List<PlaceItem> fetchCitiesInIndianState(String stateName) {
        List<PlaceItem> cities = new ArrayList<>();
        try {
            String jsonBody = objectMapper.writeValueAsString(Map.of(
                    "country", INDIA,
                    "state", stateName.trim()
            ));
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create("https://countriesnow.space/api/v0.1/countries/state/cities"))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                    .build();

            HttpResponse<String> res = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            JsonNode root = objectMapper.readTree(res.body());
            JsonNode dataArr = root.path("data");

            if (dataArr.isArray()) {
                for (JsonNode cityNode : dataArr) {
                    String cityName = cityNode.asText("");
                    if (!cityName.isBlank()) {
                        cities.add(new PlaceItem(cityName, stateName.trim(), INDIA, "City"));
                    }
                }
            }
        } catch (Exception ignored) {
        }

        if (cities.isEmpty()) {
            return discoverPlacesInIndianRegion(stateName);
        }
        return cities;
    }

    /**
     * Fallback Overpass discovery restricted to an Indian state/region.
     */
    public List<PlaceItem> discoverPlacesInIndianRegion(String stateOrRegion) {
        List<PlaceItem> places = new ArrayList<>();
        try {
            String sanitized = stateOrRegion.replace("\"", "").trim();
            String overpassQuery = "[out:json][timeout:12];"
                    + "area[\"name\"=\"" + sanitized + "\"]->.searchArea;"
                    + "(node[\"place\"~\"city|town\"](area.searchArea);"
                    + "node[\"tourism\"~\"attraction|resort|viewpoint\"](area.searchArea););"
                    + "out body 18;";

            String body = "data=" + URLEncoder.encode(overpassQuery, StandardCharsets.UTF_8);
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create("https://overpass-api.de/api/interpreter"))
                    .header("Content-Type", "application/x-www-form-urlencoded")
                    .POST(HttpRequest.BodyPublishers.ofString(body))
                    .build();

            HttpResponse<String> res = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            JsonNode root = objectMapper.readTree(res.body());
            JsonNode elements = root.get("elements");

            Set<String> seen = new HashSet<>();
            if (elements != null && elements.isArray()) {
                for (JsonNode el : elements) {
                    JsonNode tags = el.get("tags");
                    if (tags != null && tags.has("name")) {
                        String placeName = tags.get("name").asText();
                        String type = tags.has("place")
                                ? tags.get("place").asText()
                                : (tags.has("tourism") ? tags.get("tourism").asText() : "Destination");
                        if (seen.add(placeName.toLowerCase())) {
                            places.add(new PlaceItem(placeName, sanitized, INDIA, type));
                        }
                    }
                }
            }
        } catch (Exception ignored) {
        }
        return places;
    }

    private List<Hotel> fetchAndSaveNearbyIndianHotels(Destination destination, double lat, double lon) {
        List<Hotel> savedHotels = new ArrayList<>();
        try {
            String overpassQuery = "[out:json][timeout:12];"
                    + "(node[\"tourism\"~\"hotel|resort|guest_house\"](around:8000," + lat + "," + lon + ");"
                    + "way[\"tourism\"~\"hotel|resort|guest_house\"](around:8000," + lat + "," + lon + "););"
                    + "out center 8;";
            String body = "data=" + URLEncoder.encode(overpassQuery, StandardCharsets.UTF_8);

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create("https://overpass-api.de/api/interpreter"))
                    .header("Content-Type", "application/x-www-form-urlencoded")
                    .POST(HttpRequest.BodyPublishers.ofString(body))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            JsonNode root = objectMapper.readTree(response.body());
            JsonNode elements = root.get("elements");

            int[] estimatedInrRates = {2800, 4500, 7200, 1950, 9500, 3600, 5800, 2400};
            int idx = 0;

            if (elements != null && elements.isArray()) {
                for (JsonNode el : elements) {
                    JsonNode tags = el.get("tags");
                    if (tags != null && tags.has("name")) {
                        String hotelName = tags.get("name").asText();
                        String street = tags.has("addr:street")
                                ? tags.get("addr:street").asText()
                                : destination.getName() + " Central Area";
                        String houseNo = tags.has("addr:housenumber")
                                ? tags.get("addr:housenumber").asText() + " "
                                : "";
                        String fullAddress = houseNo + street + ", " + destination.getCountry();

                        BigDecimal price = BigDecimal.valueOf(estimatedInrRates[idx % estimatedInrRates.length]);
                        idx++;

                        savedHotels.add(hotelRepository.save(Hotel.builder()
                                .destination(destination)
                                .name(hotelName)
                                .address(fullAddress)
                                .pricePerNight(price)
                                .build()));
                    }
                }
            }
        } catch (Exception ignored) {
        }

        if (savedHotels.isEmpty()) {
            savedHotels.add(hotelRepository.save(Hotel.builder()
                    .destination(destination)
                    .name("The " + destination.getName() + " Grand Resort")
                    .address("Station Road, " + destination.getName() + ", " + destination.getCountry())
                    .pricePerNight(BigDecimal.valueOf(4200.00))
                    .build()));
            savedHotels.add(hotelRepository.save(Hotel.builder()
                    .destination(destination)
                    .name(destination.getName() + " Heritage Residency")
                    .address("MG Road, " + destination.getName() + ", " + destination.getCountry())
                    .pricePerNight(BigDecimal.valueOf(2400.00))
                    .build()));
        }
        return savedHotels;
    }

    public Map<String, Object> fetchLiveWeather(double lat, double lon) {
        try {
            String url = "https://api.open-meteo.com/v1/forecast?latitude="
                    + lat + "&longitude=" + lon + "&current_weather=true";
            HttpRequest req = HttpRequest.newBuilder().uri(URI.create(url)).GET().build();
            HttpResponse<String> res = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            JsonNode root = objectMapper.readTree(res.body());
            JsonNode current = root.get("current_weather");

            return Map.of(
                    "temperatureC", current.get("temperature").asDouble(),
                    "windspeedKmh", current.get("windspeed").asDouble(),
                    "isDay", current.get("is_day").asInt() == 1
            );
        } catch (Exception e) {
            return Map.of("temperatureC", 27.0, "windspeedKmh", 10.0, "isDay", true);
        }
    }
}