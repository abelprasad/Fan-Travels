document.addEventListener("DOMContentLoaded", () => {
    const tripList = document.getElementById("trip-list");
    const form = document.getElementById("trip-form");

    // Load existing trips
    fetch("http://localhost:5000/api/trips")
        .then(res => res.json())
        .then(data => {
            tripList.innerHTML = "";
            if (data.length === 0) {
                tripList.innerHTML = "<p>No trips yet. Add one below!</p>";
            }
            data.forEach(trip => {
                const card = document.createElement("div");
                card.className = "card";
                card.innerHTML = `
                    <h3>${trip.destination}</h3>
                    <p><strong>Date:</strong> ${trip.date}</p>
                    <p>${trip.notes}</p>
                `;
                tripList.appendChild(card);
            });
        });

    // Handle form submission
    form.addEventListener("submit", (e) => {
        e.preventDefault();
        const newTrip = {
            destination: form.destination.value,
            date: form.date.value,
            notes: form.notes.value
        };

        fetch("http://localhost:5000/api/trips", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(newTrip)
        })
        .then(res => res.json())
        .then(() => location.reload())
        .catch(err => console.error("Error adding trip:", err));
    });
});
