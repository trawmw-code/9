// Лабораторная работа № 9. Асинхронный JavaScript

// Вспомогательная функция для имитации задержки.
function delay(milliseconds) {
  return new Promise(resolve => setTimeout(resolve, milliseconds));
}

// ЗАДАНИЕ 1. Три асинхронные функции.
async function firstTask() {
  const item = document.getElementById("task-1");
  item.textContent = "Подготовка данных — выполняется...";
  item.className = "running";

  await delay(1000);

  item.textContent = "Подготовка данных — выполнена";
  item.className = "done";
  return "Первая задача выполнена";
}

async function secondTask() {
  const item = document.getElementById("task-2");
  item.textContent = "Обработка данных — выполняется...";
  item.className = "running";

  await delay(1500);

  item.textContent = "Обработка данных — выполнена";
  item.className = "done";
  return "Вторая задача выполнена";
}

async function thirdTask() {
  const item = document.getElementById("task-3");
  item.textContent = "Сохранение результата — выполняется...";
  item.className = "running";

  await delay(1000);

  item.textContent = "Сохранение результата — выполнено";
  item.className = "done";
  return "Третья задача выполнена";
}

// Запуск функций строго по очереди с помощью await.
async function runTasks() {
  const button = document.getElementById("run-tasks");
  const status = document.getElementById("task-status");

  button.disabled = true;
  status.textContent = "Выполнение задач началось...";

  const items = [
    ["task-1", "Подготовка данных — ожидает выполнения"],
    ["task-2", "Обработка данных — ожидает выполнения"],
    ["task-3", "Сохранение результата — ожидает выполнения"]
  ];

  items.forEach(([id, text]) => {
    const element = document.getElementById(id);
    element.textContent = text;
    element.className = "";
  });

  try {
    const result1 = await firstTask();
    console.log(result1);

    const result2 = await secondTask();
    console.log(result2);

    const result3 = await thirdTask();
    console.log(result3);

    status.textContent = "Все три задачи успешно выполнены последовательно.";
  } catch (error) {
    status.textContent = "Ошибка при выполнении задач: " + error.message;
    console.error(error);
  } finally {
    button.disabled = false;
  }
}

document.getElementById("run-tasks").addEventListener("click", runTasks);


// ЗАДАНИЕ 2. Получение постов с публичного API JSONPlaceholder.
async function loadPosts() {
  const button = document.getElementById("load-posts");
  const status = document.getElementById("posts-status");
  const list = document.getElementById("posts-list");

  button.disabled = true;
  status.textContent = "Загрузка публикаций...";
  list.innerHTML = "";

  try {
    const response = await fetch("https://jsonplaceholder.typicode.com/posts");

    // Проверяем, успешно ли сервер обработал запрос.
    if (!response.ok) {
      throw new Error("Ошибка HTTP: " + response.status);
    }

    const posts = await response.json();

    // По условию задания выводим заголовки постов в консоль.
    console.log("Заголовки постов с JSONPlaceholder:");
    posts.forEach((post, index) => {
      console.log((index + 1) + ". " + post.title);
    });

    // Дополнительно показываем первые десять заголовков на странице.
    posts.slice(0, 10).forEach(post => {
      const li = document.createElement("li");
      li.textContent = post.title;
      list.appendChild(li);
    });

    status.textContent = "Загрузка завершена. Получено постов: " + posts.length +
      ". Первые 10 заголовков показаны на странице.";
  } catch (error) {
    status.textContent = "Не удалось загрузить публикации: " + error.message;
    console.error("Ошибка при получении постов:", error);
  } finally {
    button.disabled = false;
  }
}

document.getElementById("load-posts").addEventListener("click", loadPosts);


// ЗАДАНИЕ 3. Получение курсов валют с API Беларусбанка.
async function loadCurrencyRates() {
  const button = document.getElementById("load-rates");
  const status = document.getElementById("rates-status");
  const resultBlock = document.getElementById("rates-result");
  const city = document.getElementById("city").value;

  button.disabled = true;
  status.textContent = "Получение курсов валют...";
  resultBlock.innerHTML = "";

  try {
    const url = new URL("https://belarusbank.by/api/kursExchange");
    url.searchParams.set("city", city);

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Ошибка HTTP: " + response.status);
    }

    const data = await response.json();
    console.log("Данные о курсах валют Беларусбанка:", data);

    // Преобразуем ответ API в массив строк для таблицы.
    const rates = normalizeRates(data);

    if (rates.length === 0) {
      throw new Error("Ответ получен, но формат данных не удалось распознать. Полный ответ находится в консоли.");
    }

    const table = document.createElement("table");
    table.innerHTML = `
      <thead>
        <tr>
          <th>Валюта</th>
          <th>Покупка</th>
          <th>Продажа</th>
        </tr>
      </thead>
      <tbody></tbody>
    `;

    const tbody = table.querySelector("tbody");

    rates.forEach(rate => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${escapeHTML(rate.currency)}</td>
        <td>${escapeHTML(formatRate(rate.buy))}</td>
        <td>${escapeHTML(formatRate(rate.sell))}</td>
      `;
      tbody.appendChild(row);
    });

    resultBlock.appendChild(table);
    status.textContent = "Курсы валют для города " + city + " успешно загружены.";
  } catch (error) {
    status.textContent = "Не удалось получить курсы валют: " + error.message;
    console.error("Ошибка при получении курсов валют:", error);
  } finally {
    button.disabled = false;
  }
}

// Обработка нескольких возможных полей ответа API.
function normalizeRates(data) {
  const result = [];
  const entries = Array.isArray(data)
    ? data
    : (data && Array.isArray(data.rates) ? data.rates : [data]);

  const currencies = ["USD", "EUR", "RUB", "PLN", "CNY"];

  entries.forEach(entry => {
    if (!entry || typeof entry !== "object") return;

    currencies.forEach(currency => {
      const lower = currency.toLowerCase();
      const buy = entry[currency + "_in"] ?? entry[lower + "_in"] ??
        entry[currency + "_buy"] ?? entry[lower + "_buy"];
      const sell = entry[currency + "_out"] ?? entry[lower + "_out"] ??
        entry[currency + "_sell"] ?? entry[lower + "_sell"];

      if ((buy !== undefined || sell !== undefined) &&
          !result.some(item => item.currency === currency)) {
        result.push({ currency, buy, sell });
      }
    });

    if (Array.isArray(entry.rates)) {
      entry.rates.forEach(rate => {
        const currency = rate.iso || rate.currency || rate.code;
        if (currency && (rate.buy !== undefined || rate.sell !== undefined) &&
            !result.some(item => item.currency === currency)) {
          result.push({ currency, buy: rate.buy, sell: rate.sell });
        }
      });
    }
  });

  return result;
}

function formatRate(value) {
  if (value === undefined || value === null || value === "") return "—";
  const number = Number(value);
  return Number.isFinite(number)
    ? number.toLocaleString("ru-RU", { minimumFractionDigits: 4, maximumFractionDigits: 4 })
    : String(value);
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

document.getElementById("load-rates").addEventListener("click", loadCurrencyRates);
