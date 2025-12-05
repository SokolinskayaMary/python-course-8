const display = document.getElementById("calc-display");
const historyList = document.getElementById("history-list");
const clearHistoryBtn = document.getElementById("clear-history-btn");

const analyticsCount = document.getElementById("analytics-count");
const analyticsSum = document.getElementById("analytics-sum");
const analyticsAvg = document.getElementById("analytics-avg");
const analyticsMin = document.getElementById("analytics-min");
const analyticsMax = document.getElementById("analytics-max");
const analyticsLast = document.getElementById("analytics-last");

let currentExpression = "";
const history = [];

function updateDisplay(value) {
    display.value = value;
}

function appendToExpression(value) {
    currentExpression += value;
    updateDisplay(currentExpression);
}

function clearAll() {
    currentExpression = "";
    updateDisplay("");
}

function backspace() {
    if (!currentExpression) return;
    currentExpression = currentExpression.slice(0, -1);
    updateDisplay(currentExpression);
}

function calculate() {
    if (!currentExpression) {
        return;
    }

    let result;
    try {
        const safeExpression = currentExpression;
        const fn = new Function('"use strict"; return (' + safeExpression + ");");
        result = fn();
        if (!isFinite(result)) {
            throw new Error("Неверный результат");
        }
    } catch (err) {
        updateDisplay("Ошибка");
        return;
    }

    const resultStr = String(result);
    addToHistory(currentExpression, resultStr);
    currentExpression = resultStr;
    updateDisplay(resultStr);
    updateAnalytics();
}

function addToHistory(expression, result) {
    const timestamp = new Date().toLocaleString();
    const record = { expression, result, timestamp };
    history.push(record);

    const item = document.createElement("div");
    item.className = "history-item";
    item.textContent = `[${timestamp}] ${expression} = ${result}`;
    historyList.prepend(item);
}

function clearHistory() {
    history.length = 0;
    historyList.innerHTML = "";
    resetAnalytics();
}

function resetAnalytics() {
    analyticsCount.textContent = "0";
    analyticsSum.textContent = "0";
    analyticsAvg.textContent = "0";
    analyticsMin.textContent = "—";
    analyticsMax.textContent = "—";
    analyticsLast.textContent = "—";
}

function updateAnalytics() {
    const numericResults = history
        .map(item => Number(item.result))
        .filter(value => !Number.isNaN(value) && Number.isFinite(value));

    const count = numericResults.length;

    if (count === 0) {
        resetAnalytics();
        return;
    }

    const sum = numericResults.reduce((acc, val) => acc + val, 0);
    const avg = sum / count;
    const min = Math.min(...numericResults);
    const max = Math.max(...numericResults);
    const last = numericResults[numericResults.length - 1];

    analyticsCount.textContent = String(count);
    analyticsSum.textContent = String(sum);
    analyticsAvg.textContent = avg.toFixed(2);
    analyticsMin.textContent = String(min);
    analyticsMax.textContent = String(max);
    analyticsLast.textContent = String(last);
}

function handleButtonClick(event) {
    const button = event.target;
    if (!button.classList.contains("btn")) return;

    const action = button.getAttribute("data-action");
    const value = button.getAttribute("data-value");

    if (action === "clear") {
        clearAll();
        return;
    }

    if (action === "backspace") {
        backspace();
        return;
    }

    if (action === "equal") {
        calculate();
        return;
    }

    if (value !== null) {
        appendToExpression(value);
    }
}

function handleKeyboard(event) {
    const key = event.key;

    if (key >= "0" && key <= "9") {
        appendToExpression(key);
        event.preventDefault();
        return;
    }

    if (key === "." || key === ",") {
        appendToExpression(".");
        event.preventDefault();
        return;
    }

    if (key === "+" || key === "-" || key === "*" || key === "/") {
        appendToExpression(key);
        event.preventDefault();
        return;
    }

    if (key === "Enter" || key === "=") {
        calculate();
        event.preventDefault();
        return;
    }

    if (key === "Backspace") {
        backspace();
        event.preventDefault();
        return;
    }

    if (key === "Escape") {
        clearAll();
        event.preventDefault();
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const buttonsContainer = document.querySelector(".calc-buttons");
    buttonsContainer.addEventListener("click", handleButtonClick);

    clearHistoryBtn.addEventListener("click", clearHistory);

    document.addEventListener("keydown", handleKeyboard);

    resetAnalytics();
});
