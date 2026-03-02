const spinner = document.getElementById("loading-spinner");
const countryInfo = document.getElementById("country-info");
const borderSection = document.getElementById("bordering-countries");
const errorMessage = document.getElementById("error-message");
 spinner.classList.add("hidden");
async function searchCountry(countryName) {
    try {
    
        if (!countryName) {
            errorMessage.textContent = "Please enter a country name.";
            return;
        }

        
        errorMessage.textContent = "";
        countryInfo.innerHTML = "";
        borderSection.innerHTML = "";

        spinner.classList.remove("hidden");

        const response = await fetch(
            `https://restcountries.com/v3.1/name/${countryName}?fullText=true`
        );

        if (!response.ok) {
            throw new Error("Country not found.");
        }

        const data = await response.json();
        const country = data[0];

        // Update DOM with country info
        countryInfo.innerHTML = `
            <h2>${country.name.common}</h2>
            <p><strong>Capital:</strong> ${country.capital ? country.capital[0] : "N/A"}</p>
            <p><strong>Population:</strong> ${country.population.toLocaleString()}</p>
            <p><strong>Region:</strong> ${country.region}</p>
            <img src="${country.flags.svg}" alt="${country.name.common} flag">
        `;

        //Fetch bordering countries (parallel requests = faster)
        if (country.borders && country.borders.length > 0) {
            const borderPromises = country.borders.map(code =>
                fetch(`https://restcountries.com/v3.1/alpha/${code}`)
                    .then(res => res.json())
            );

            const borderResults = await Promise.all(borderPromises);

            borderResults.forEach(result => {
                const borderCountry = result[0];

                const div = document.createElement("div");
                div.classList.add("border-country");

                div.innerHTML = `
                    <p>${borderCountry.name.common}</p>
                    <img src="${borderCountry.flags.svg}" 
                         alt="${borderCountry.name.common} flag" 
                         width="80">
                `;

                borderSection.appendChild(div);
            });
        } else {
            borderSection.innerHTML = "<p>No bordering countries.</p>";
        }

    } catch (error) {
        errorMessage.textContent = error.message;
        console.error("Error:", error);
    } finally {
        // Hide loading spinner
        spinner.classList.add("hidden");
    }
}

// Click event
document.getElementById("search-btn").addEventListener("click", () => {
    const country = document.getElementById("country-input").value.trim();
    searchCountry(country);
});

// Enter key support
document.getElementById("country-input").addEventListener("keypress", (event) => {
    if (event.key === "Enter") {
        searchCountry(event.target.value.trim());
    }
});