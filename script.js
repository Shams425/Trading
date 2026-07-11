// DOM Element Selectors
const accountInput = document.getElementById('account-balance');
const riskInput = document.getElementById('risk-percent');
const entryInput = document.getElementById('entry-price');
const stopPercentInput = document.getElementById('stop-loss-percent');
const stopPriceInput = document.getElementById('stop-loss');
const calculateBtn = document.getElementById('calculate-btn');

// Custom Alert System (Lasts 1 Minute / 60,000ms)
function showCustomAlert(message) {
    const container = document.getElementById('notification-container');

    const toast = document.createElement('div');
    toast.className = 'toast-notification';

    toast.innerHTML = `
        <span class="toast-close">&times;</span>
        <strong>System Note:</strong><br>${message}
    `;

    // Manual Close Button Action
    toast.querySelector('.toast-close').addEventListener('click', () => {
        toast.remove();
    });

    container.appendChild(toast);

    // Auto-destruct after exactly 1 minute
    setTimeout(() => {
        if (toast) toast.remove();
    }, 60000);
}

// 💡 New Feature: Automatically Calculate Stop Loss Price based on % Distance chosen
function updateCalculatedStopLoss() {
    const entryPrice = parseFloat(entryInput.value);
    const stopPercent = parseFloat(stopPercentInput.value);

    if (!isNaN(entryPrice) && !isNaN(stopPercent)) {
        // Stop Loss Price = Entry Price minus the specified percentage
        const calculatedStopPrice = entryPrice * (1 - (stopPercent / 100));
        stopPriceInput.value = calculatedStopPrice.toFixed(4); // Supports decimals for lower-priced crypto tokens
    }
}

// Event Listeners for real-time calculations
entryInput.addEventListener('input', updateCalculatedStopLoss);
stopPercentInput.addEventListener('input', updateCalculatedStopLoss);

// Main Calculation Logic
function calculateRisk() {
    const accountBalance = parseFloat(accountInput.value);
    const riskPercent = parseFloat(riskInput.value);
    const entryPrice = parseFloat(entryInput.value);
    const stopLoss = parseFloat(stopPriceInput.value);

    // Validation using our custom notification instead of window.alert
    if (isNaN(accountBalance) || isNaN(riskPercent) || isNaN(entryPrice) || isNaN(stopLoss)) {
        showCustomAlert("Please fill out all fields with valid numbers to run the mathematical script accurately.");
        return;
    }

    if (stopLoss >= entryPrice) {
        showCustomAlert("Calculation Warning: Stop loss calculation error. Your stop loss configuration must sit strictly below your Token Entry Price.");
        return;
    }

    // Mathematical Equations
    const dollarRisk = accountBalance * (riskPercent / 100);
    const priceRiskPerUnit = entryPrice - stopLoss;
    const positionSize = dollarRisk / priceRiskPerUnit;
    const notionalValue = positionSize * entryPrice;
    const stopDistancePercent = (priceRiskPerUnit / entryPrice) * 100;

    // Push calculations back to HTML display fields
    document.getElementById('res-position-size').innerText = `${positionSize.toFixed(2)} units`;
    document.getElementById('res-notional').innerText = `$${notionalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} notional`;

    document.getElementById('res-dollar-risk').innerText = `$${dollarRisk.toFixed(2)}`;
    document.getElementById('res-risk-percentage').innerText = `${riskPercent.toFixed(2)}% of account`;

    document.getElementById('res-stop-distance').innerText = `${stopDistancePercent.toFixed(2)}%`;

    document.getElementById('res-summary-text').innerText =
        `With a $${accountBalance.toLocaleString()} account risking ${riskPercent}%, you are risking $${dollarRisk.toFixed(2)} on this trade. ` +
        `Trade ${positionSize.toFixed(2)} units. Total risk exposure is perfectly limited to your parameters.`;
}

// Trigger initial setup calculations
calculateBtn.addEventListener('click', calculateRisk);
updateCalculatedStopLoss();
calculateRisk();