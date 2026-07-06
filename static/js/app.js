document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const form = document.getElementById('predict-form');
    const brandSelect = document.getElementById('brand-select');
    const fuelSelect = document.getElementById('fuel-select');
    const transSelect = document.getElementById('trans-select');
    const sellerSelect = document.getElementById('seller-select');
    const predictBtn = document.getElementById('predict-btn');
    const btnText = predictBtn.querySelector('.btn-text');
    const btnIcon = predictBtn.querySelector('.btn-icon');
    const btnLoader = predictBtn.querySelector('.btn-loader');
    const resultBox = document.getElementById('result-box');
    const priceValue = document.getElementById('price-value');
    const priceValueLakhs = document.getElementById('price-value-lakhs');
    const indicatorFill = resultBox.querySelector('.indicator-fill');

    // Chart instances (stored globally to destroy/recreate if needed)
    let brandChart, fuelChart, transChart, scatterChart;

    // Load initial metadata and statistics
    fetchMetadata();
    fetchStats();

    // Fetch Metadata to populate form selectors
    async function fetchMetadata() {
        try {
            const response = await fetch('/api/metadata');
            const data = await response.json();
            if (response.ok) {
                // Populate Brands
                data.brands.forEach(brand => {
                    const option = document.createElement('option');
                    option.value = brand;
                    option.textContent = brand;
                    brandSelect.appendChild(option);
                });

                // Populate Fuel Types
                data.fuel_types.forEach(fuel => {
                    const option = document.createElement('option');
                    option.value = fuel;
                    option.textContent = fuel;
                    fuelSelect.appendChild(option);
                });

                // Populate Transmission Types
                data.transmission_types.forEach(trans => {
                    const option = document.createElement('option');
                    option.value = trans;
                    option.textContent = trans;
                    transSelect.appendChild(option);
                });

                // Populate Seller Types
                data.seller_types.forEach(seller => {
                    const option = document.createElement('option');
                    option.value = seller;
                    option.textContent = seller;
                    sellerSelect.appendChild(option);
                });

                // Assign default median values as placeholders
                const ranges = data.numerical_ranges;
                document.getElementById('age-input').placeholder = `e.g. ${Math.round(ranges.vehicle_age.median)}`;
                document.getElementById('km-input').placeholder = `e.g. ${Math.round(ranges.km_driven.median)}`;
                document.getElementById('mileage-input').placeholder = `e.g. ${ranges.mileage.median.toFixed(1)}`;
                document.getElementById('engine-input').placeholder = `e.g. ${Math.round(ranges.engine.median)}`;
                document.getElementById('power-input').placeholder = `e.g. ${ranges.max_power.median.toFixed(1)}`;
                document.getElementById('seats-input').placeholder = `e.g. ${Math.round(ranges.seats.median)}`;
            }
        } catch (error) {
            console.error('Error fetching metadata:', error);
        }
    }

    // Fetch stats and render charts
    async function fetchStats() {
        try {
            const response = await fetch('/api/stats');
            const data = await response.json();
            if (response.ok) {
                renderCharts(data);
            }
        } catch (error) {
            console.error('Error fetching statistics:', error);
        }
    }

    // Render Chart.js visualisations
    function renderCharts(statsData) {
        // Global configuration overrides
        Chart.defaults.color = '#9ca3af';
        Chart.defaults.font.family = "'Inter', sans-serif";
        const gridColor = 'rgba(255, 255, 255, 0.05)';

        // 1. Brand Price Bar Chart (Converting prices to Lakhs for easier reading)
        const brandLakhs = statsData.brand_stats.prices.map(p => p / 100000);
        const ctxBrand = document.getElementById('brandChart').getContext('2d');
        brandChart = new Chart(ctxBrand, {
            type: 'bar',
            data: {
                labels: statsData.brand_stats.labels,
                datasets: [{
                    label: 'Avg Price (Lakhs)',
                    data: brandLakhs,
                    backgroundColor: 'rgba(6, 182, 212, 0.7)',
                    borderColor: 'rgb(6, 182, 212)',
                    borderWidth: 1,
                    borderRadius: 4
                }]
            },
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    x: { grid: { color: gridColor }, border: { dash: [4, 4] } },
                    y: { grid: { display: false } }
                }
            }
        });

        // 2. Fuel Type Doughnut Chart
        const ctxFuel = document.getElementById('fuelChart').getContext('2d');
        fuelChart = new Chart(ctxFuel, {
            type: 'doughnut',
            data: {
                labels: statsData.fuel_stats.labels,
                datasets: [{
                    data: statsData.fuel_stats.counts,
                    backgroundColor: [
                        'rgba(139, 92, 246, 0.8)', // Violet
                        'rgba(6, 182, 212, 0.8)', // Cyan
                        'rgba(236, 72, 153, 0.8)', // Pink
                        'rgba(16, 185, 129, 0.8)', // Green
                        'rgba(245, 158, 11, 0.8)'  // Amber
                    ],
                    borderColor: 'rgba(11, 12, 22, 0.6)',
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'right',
                        labels: { boxWidth: 12, padding: 8 }
                    }
                },
                cutout: '65%'
            }
        });

        // 3. Transmission comparison (Manual vs Automatic prices in Lakhs)
        const transLakhs = statsData.trans_stats.prices.map(p => p / 100000);
        const ctxTrans = document.getElementById('transChart').getContext('2d');
        transChart = new Chart(ctxTrans, {
            type: 'bar',
            data: {
                labels: statsData.trans_stats.labels,
                datasets: [{
                    label: 'Avg Price (Lakhs)',
                    data: transLakhs,
                    backgroundColor: [
                        'rgba(6, 182, 212, 0.7)',
                        'rgba(139, 92, 246, 0.7)'
                    ],
                    borderColor: [
                        'rgb(6, 182, 212)',
                        'rgb(139, 92, 246)'
                    ],
                    borderWidth: 1,
                    borderRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    y: { grid: { color: gridColor } },
                    x: { grid: { display: false } }
                }
            }
        });

        // 4. Age vs Price Scatter Plot (converting prices to Lakhs)
        const scatterData = statsData.scatter_stats.ages.map((age, i) => {
            return { x: age, y: statsData.scatter_stats.prices[i] / 100000 };
        });
        const ctxScatter = document.getElementById('scatterChart').getContext('2d');
        scatterChart = new Chart(ctxScatter, {
            type: 'scatter',
            data: {
                datasets: [{
                    label: 'Cars',
                    data: scatterData,
                    backgroundColor: 'rgba(236, 72, 153, 0.7)',
                    borderColor: 'rgb(236, 72, 153)',
                    pointRadius: 4,
                    hoverPointRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    x: {
                        title: { display: true, text: 'Vehicle Age (Years)', font: { size: 10 } },
                        grid: { color: gridColor }
                    },
                    y: {
                        title: { display: true, text: 'Selling Price (Lakhs)', font: { size: 10 } },
                        grid: { color: gridColor }
                    }
                }
            }
        });
    }

    // Standard INR Formatter (Formats 1250000 -> 12,50,000)
    function formatINR(number) {
        let x = Math.round(number).toString();
        let lastThree = x.substring(x.length - 3);
        let otherNumbers = x.substring(0, x.length - 3);
        if (otherNumbers !== '') {
            lastThree = ',' + lastThree;
        }
        let res = otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + lastThree;
        return res;
    }

    // Form Submission for Predict API
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Show loading state
        btnText.classList.add('hidden');
        btnIcon.classList.add('hidden');
        btnLoader.classList.remove('hidden');
        predictBtn.disabled = true;
        resultBox.classList.add('hidden');

        // Gather form fields
        const formData = new FormData(form);
        const payload = {};
        formData.forEach((value, key) => {
            payload[key] = value;
        });

        try {
            const response = await fetch('/api/predict', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });
            const data = await response.json();

            if (response.ok && data.status === 'success') {
                // Render predictions
                priceValue.textContent = formatINR(data.predicted_price);
                priceValueLakhs.textContent = data.predicted_price_lakhs.toFixed(2);
                
                // Show box
                resultBox.classList.remove('hidden');

                // Adjust indicator bar gauge (based on typical price bounds, capping at 30 Lakhs)
                const relativeFactor = Math.min(100, (data.predicted_price / 2500000) * 100);
                indicatorFill.style.width = `${relativeFactor}%`;
                
                // Smooth scroll to results on mobile
                resultBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            } else {
                alert(`Error: ${data.message || 'Valuation failed.'}`);
            }
        } catch (error) {
            console.error('Prediction network error:', error);
            alert('Valuation request failed due to a network connection error.');
        } finally {
            // Restore button state
            btnText.classList.remove('hidden');
            btnIcon.classList.remove('hidden');
            btnLoader.classList.add('hidden');
            predictBtn.disabled = false;
        }
    });
});
