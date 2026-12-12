const API_KEY = "YOUR_OPENWEATHERMAP_API_KEY"; // Replace with your OpenWeatherMap API key

const cityInput = document.getElementById("city-input");
const searchBtn = document.getElementById("search-weather-btn");
const weatherDisplay = document.getElementById("weather-display");

const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");

let tasks = JSON.parse(localStorage.getItem("dashboard_tasks")) || [];

function saveTasks() {
  localStorage.setItem("dashboard_tasks", JSON.stringify(tasks));
}

function renderTasks() {
  taskList.innerHTML = "";
  tasks.forEach((task, index) => {
    const li = document.createElement("li");
    li.className = `task-item ${task.completed ? "completed" : ""}`;

    const span = document.createElement("span");
    span.textContent = task.text;
    span.style.cursor = "pointer";
    span.onclick = () => {
      tasks[index].completed = !tasks[index].completed;
      saveTasks();
      renderTasks();
    };

    const delBtn = document.createElement("button");
    delBtn.textContent = "Delete";
    delBtn.className = "delete-btn";
    delBtn.onclick = () => {
      tasks.splice(index, 1);
      saveTasks();
      renderTasks();
    };

    li.append(span, delBtn);
    taskList.appendChild(li);
  });
}

taskForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = taskInput.value.trim();
  if (!text) return;
  tasks.push({ text, completed: false });
  taskInput.value = "";
  saveTasks();
  renderTasks();
});

async function fetchWeather(city) {
  if (!city) return;
  weatherDisplay.innerHTML = `<p class="muted">Fetching weather for ${city}...</p>`;

  try {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&appid=${API_KEY}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("City not found or invalid API key.");
    const data = await res.json();

    weatherDisplay.innerHTML = `
      <strong>${data.name}, ${data.sys.country}</strong><br/>
      Temperature: <strong>${data.main.temp.toFixed(1)} °C</strong> (Feels like ${data.main.feels_like.toFixed(1)} °C)<br/>
      Condition: ${data.weather[0].description}<br/>
      Humidity: ${data.main.humidity}% | Wind: ${data.wind.speed} m/s
    `;
  } catch (err) {
    weatherDisplay.innerHTML = `<p style="color:#dc2626;">${err.message}</p>`;
  }
}

searchBtn.addEventListener("click", () => fetchWeather(cityInput.value.trim()));
cityInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") fetchWeather(cityInput.value.trim());
});

renderTasks();
