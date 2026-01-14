// --- ログインチェック ---
const loginUser = localStorage.getItem("loginUser");
if(!loginUser){
  location.href = "login.html";
}


const API_URL = "https://69669c81f6de16bde44de00c.mockapi.io/todos"; 
// ↑自分のURLに変更する

document.addEventListener('DOMContentLoaded', function () {
  const calendarEl = document.getElementById('calendar');
  const todoInput = document.getElementById("todo-input");
  const addBtn = document.getElementById("add-btn");
  const todoList = document.getElementById("todo-list");

  let selectedDate = new Date().toISOString().slice(0,10); 
  // 初期は今日の日付

  // ===== カレンダー =====
  const calendar = new FullCalendar.Calendar(calendarEl, {
    initialView: 'dayGridMonth',

    dateClick: function (info) {
      selectedDate = info.dateStr;
      todoInput.value = selectedDate + "：";
      loadTodoList(); // 日付切り替え時に再読み込み
    }
  });
  calendar.render();

  // ===== ToDo追加 =====
  addBtn.addEventListener("click", () => {
    const text = todoInput.value.replace(selectedDate + "：", "");
    if (!text) return;
    createTodoElement(text, false);
    todoInput.value = selectedDate + "：";
    saveTodoList();
  });

  // ===== ToDo要素生成 =====
  function createTodoElement(text, checked) {
    const li = document.createElement("li");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = checked;

    const span = document.createElement("span");
    span.textContent = text;
    span.style.textDecoration = checked ? "line-through" : "none";

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "削除";

    checkbox.addEventListener("change", () => {
      span.style.textDecoration = checkbox.checked ? "line-through" : "none";
      saveTodoList();
    });

    deleteBtn.addEventListener("click", () => {
      li.remove();
      saveTodoList();
    });

    li.appendChild(checkbox);
    li.appendChild(span);
    li.appendChild(deleteBtn);
    todoList.appendChild(li);
  }

  

  async function saveTodoList() {
  const items = [];
  document.querySelectorAll("#todo-list li").forEach(li => {
    const checkbox = li.querySelector("input");
    const span = li.querySelector("span");
    items.push({
  text: span.textContent,
  checked: checkbox.checked,
  date: selectedDate,
  user: loginUser
});


  });

  // --- ① 既存データ取得 ---
  const res = await fetch(API_URL);
  const data = await res.json();

  // --- ② 同じ日付の古いデータを削除 ---
  for (let item of data) {
    if (item.date === selectedDate && item.user === loginUser) {
  await fetch(`${API_URL}/${item.id}`, {
    method: "DELETE"
  });
}

  }

  // --- ③ 新しいデータを保存 ---
  for (let item of items) {
    await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(item)
    });
  }
}




 async function loadTodoList() {
   todoList.innerHTML = "";

   const res = await fetch(API_URL);
   const data = await res.json();

   const todayTodos = data.filter(item =>
  item.date === selectedDate && item.user === loginUser
);

   todayTodos.forEach(item => {
    createTodoElement(item.text, item.checked);
    });
   }



  // 初回読み込み
  loadTodoList();
});
