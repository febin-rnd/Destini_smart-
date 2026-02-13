const GEOAPIFY_KEY = "ffb55fa62f6b4a2791cd22e3d995294d";

async function suggestTrip() {
    const totalBudget = parseFloat(document.getElementById('totalBudget').value);
    const totalDays = parseInt(document.getElementById('totalDays').value);

    if (!totalBudget || !totalDays) {
        alert("Please enter both budget and days!");
        return;
    }

    const dailyBudget = totalBudget / totalDays;

    // Select city based on budget
    let city = { name: "Hanoi, Vietnam", lat: 21.0285, lon: 105.8542, cost: 30 };

    if (dailyBudget > 250) {
        city = { name: "Reykjavik, Iceland", lat: 64.1265, lon: -21.8174, cost: 300 };
    } 
    else if (dailyBudget > 100) {
        city = { name: "Tokyo, Japan", lat: 35.6762, lon: 139.6503, cost: 180 };
    } 
    else if (dailyBudget > 50) {
        city = { name: "Lisbon, Portugal", lat: 38.7223, lon: -9.1393, cost: 75 };
    }

    const placesUrl = `https://api.geoapify.com/v2/places?categories=tourism.sights&filter=circle:${city.lon},${city.lat},5000&limit=6&apiKey=${GEOAPIFY_KEY}`;

    try {
        const response = await fetch(placesUrl);

        if (!response.ok) {
            throw new Error("API request failed");
        }

        const data = await response.json();

        const sights = data.features || [];

        const sightsList = document.getElementById('sights-list');
        sightsList.innerHTML = "";

        let markers = "";

        if (sights.length === 0) {
            sightsList.innerHTML = "<li>No major attractions found.</li>";
        }

        sights.forEach(place => {
            const name = place.properties.name || "Unnamed attraction";
            const lat = place.geometry.coordinates[1];
            const lon = place.geometry.coordinates[0];

            const li = document.createElement("li");
            li.textContent = name;
            sightsList.appendChild(li);

            markers += `&marker=lonlat:${lon},${lat};type:material;color:%23ff0000;icon:star`;
        });

        const mapUrl = `https://maps.geoapify.com/v1/staticmap?style=osm-bright-smooth&width=800&height=400&center=lonlat:${city.lon},${city.lat}&zoom=13${markers}&apiKey=${GEOAPIFY_KEY}`;

        document.getElementById("map").src = mapUrl;

        document.getElementById('destination-name').innerText = city.name;
        document.getElementById('destination-info').innerText = 
            `Based on your budget of $${dailyBudget.toFixed(0)} per day, this destination is a great match!`;
        document.getElementById('daily-cost').innerText = city.cost;

        document.getElementById('result-container').classList.remove('hidden');

    } catch (error) {
        console.error("Error fetching sights:", error);
        alert("Error loading travel data. Check your API key or internet connection.");
    }
}
