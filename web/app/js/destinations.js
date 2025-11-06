document.addEventListener("DOMContentLoaded", () => {
    fetch("http://localhost:5000/api/destinations")
        .then(response => response.json())
        .then(data => {
            const container = document.getElementById("destination-list");
            data.forEach(dest => {
                const card = document.createElement("div");
                card.className = "card";
                card.innerHTML = `
                    <h3>${dest.name}</h3>
                    <p>${dest.description}</p>
                    <p><strong>Location:</strong> ${dest.country}</p>
                `;
                container.appendChild(card);
            });
        })
        .catch(err => console.error("Error loading destinations:", err));
});
 
