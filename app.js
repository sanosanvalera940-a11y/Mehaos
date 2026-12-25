
const $ = id => document.getElementById(id);

const lock = $("lockScreen");
const home = $("homeScreen");
const win = $("appWindow");
const cc = $("controlCenter");

function updateClock() {
  const now = new Date();
  const time = now.toLocaleTimeString("ru-RU", {
    hour: "2-digit",
    minute: "2-digit"
  });

  $("lockTime").textContent = time;
  $("statusTime").textContent = time;
  $("homeClock").textContent = time;

  $("lockDate").textContent = now.toLocaleDateString("ru-RU", {
    weekday: "long",
    day: "numeric",
    month: "long"
  });

  $("homeDate").textContent = $("lockDate").textContent;
}

updateClock();
setInterval(updateClock, 1000);

let startY = 0;

lock.addEventListener("touchstart", e => {
  startY = e.touches[0].clientY;
});

lock.addEventListener("touchend", e => {
  if (startY - e.changedTouches[0].clientY > 50) {
    unlock();
  }
});

lock.addEventListener("click", unlock);

function unlock() {
  lock.classList.add("hidden");
  home.classList.remove("hidden");
}

function openApp(name) {
  const titles = {
    phone: "Телефон",
    messages: "Сообщения",
    photos: "Фото",
    camera: "Камера",
    settings: "Настройки",
    calculator: "Калькулятор",
    notes: "Заметки",
    browser: "Safari"
  };

  $("appTitle").textContent = titles[name] || name;
  $("appContent").innerHTML = "";

  const content = $("appContent");

  if (name === "settings") {
    content.innerHTML = `
      <h2>Настройки</h2>
      <div class="setting-row">Wi-Fi <b>Включено</b></div>
      <div class="setting-row">Bluetooth <b>Включено</b></div>
      <div class="setting-row">Обои</div>
      <div class="setting-row">Внешний вид</div>
      <div class="setting-row">О системе</div>
      <p>MehaOS 1.0</p>
    `;

    content.querySelectorAll(".setting-row").forEach(row => {
      row.style.cssText =
        "background:#fff;padding:18px;margin:8px 0;border-radius:14px";
      row.onclick = () => {
        alert(row.textContent);
      };
    });
  }

  if (name === "notes") {
    content.innerHTML = `
      <h2>Заметки</h2>
      <textarea id="noteText" rows="12"
        placeholder="Напишите заметку..."></textarea>
      <button id="saveNote">Сохранить</button>
      <p id="noteStatus"></p>
    `;

    const field = $("noteText");
    field.value = localStorage.getItem("mehaNote") || "";

    $("saveNote").onclick = () => {
      localStorage.setItem("mehaNote", field.value);
      $("noteStatus").textContent = "Сохранено!";
    };
  }

  if (name === "calculator") {
    content.innerHTML = `
      <h2>Калькулятор</h2>
      <input id="calcInput" placeholder="Например: 12*5+4">
      <button id="calculate">Вычислить</button>
      <h2 id="calcResult"></h2>
    `;

    $("calculate").onclick = () => {
      const expression = $("calcInput").value;

      if (!/^[0-9+*/(). -]+$/.test(expression)) {
        $("calcResult").textContent = "Ошибка";
        return;
      }

      try {
        const result = Function(
          '"use strict"; return (' + expression + ')'
        )();

        $("calcResult").textContent =
          Number.isFinite(result) ? result : "Ошибка";
      } catch {
        $("calcResult").textContent = "Ошибка";
      }
    };
  }

  if (name === "browser") {
    content.innerHTML = `
      <h2>Safari</h2>
      <input id="browserUrl" placeholder="Введите адрес сайта">
      <button id="browserGo">Открыть</button>
      <p>Сайты открываются в браузере телефона.</p>
    `;

    $("browserGo").onclick = () => {
      let url = $("browserUrl").value.trim();

      if (!url) return;
      if (!/^https?:\/\//i.test(url)) {
        url = "https://" + url;
      }

      if (!/^https?:\/\/[^ ]+$/i.test(url)) return;

      window.open(url, "_system");
    };
  }

  if (name === "photos") {
    content.innerHTML = `
      <h2>Фото</h2>
      <p>Локальная галерея будет подключена следующим этапом.</p>
      <input type="file" accept="image/*" id="photoPicker">
      <div id="photoPreview"></div>
    `;

    $("photoPicker").onchange = e => {
      const file = e.target.files[0];
      if (!file) return;

      const image = document.createElement("img");
      image.src = URL.createObjectURL(file);
      image.style.cssText =
        "width:100%;border-radius:15px;margin-top:15px";

      $("photoPreview").replaceChildren(image);
    };
  }

  if (name === "camera") {
    content.innerHTML = `
      <h2>Камера</h2>
      <p>Для полноценной камеры потребуется подключение Android Camera API.</p>
    `;
  }

  if (name === "phone") {
    content.innerHTML = `
      <h2>Телефон</h2>
      <p>Демонстрационная панель набора номера.</p>
      <input id="phoneNumber" type="tel" placeholder="Номер телефона">
      <button id="callButton">Позвонить</button>
    `;

    $("callButton").onclick = () => {
      const number = $("phoneNumber").value.replace(/[^0-9+]/g, "");
      if (number) location.href = "tel:" + number;
    };
  }

  if (name === "messages") {
    content.innerHTML = `
      <h2>Сообщения</h2>
      <p>Здесь будет собственный интерфейс сообщений MehaOS.</p>
    `;
  }

  home.classList.add("hidden");
  win.classList.remove("hidden");
}

document.querySelectorAll("[data-app]").forEach(button => {
  button.addEventListener("click", () => {
    openApp(button.dataset.app);
  });
});

$("backButton").onclick = () => {
  win.classList.add("hidden");
  home.classList.remove("hidden");
};

document.querySelectorAll(".cc-toggle").forEach(button => {
  button.onclick = () => {
    button.classList.toggle("active");
  };
});

$("closeCC").onclick = () => {
  cc.classList.add("hidden");
};

let gestureStart = null;

document.addEventListener("touchstart", e => {
  gestureStart = {
    x: e.touches[0].clientX,
    y: e.touches[0].clientY
  };
}, { passive: true });

document.addEventListener("touchend", e => {
  if (!gestureStart) return;

  const x = e.changedTouches[0].clientX;
  const y = e.changedTouches[0].clientY;

  if (gestureStart.y < 35 && y - gestureStart.y > 80) {
    cc.classList.remove("hidden");
  }

  if (gestureStart.y > window.innerHeight - 35 &&
      gestureStart.y - y > 80) {
    if (!win.classList.contains("hidden")) {
      win.classList.add("hidden");
      home.classList.remove("hidden");
    }
  }

  gestureStart = null;
}, { passive: true });
