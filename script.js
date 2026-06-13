const STORAGE_KEY = "todo-app-items";

const form = document.getElementById("todoForm");
const input = document.getElementById("todoInput");
const list = document.getElementById("todoList");
const filters = document.getElementById("filters");
const counter = document.getElementById("counter");
const clearCompletedBtn = document.getElementById("clearCompleted");
const emptyState = document.getElementById("emptyState");
const todayEl = document.getElementById("today");

let todos = loadTodos();
let currentFilter = "all";

function loadTodos() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function addTodo(text) {
  todos.unshift({
    id: Date.now().toString(),
    text,
    done: false,
  });
  saveTodos();
  render();
}

function toggleTodo(id) {
  const todo = todos.find((t) => t.id === id);
  if (todo) {
    todo.done = !todo.done;
    saveTodos();
    render();
  }
}

function deleteTodo(id) {
  todos = todos.filter((t) => t.id !== id);
  saveTodos();
  render();
}

function clearCompleted() {
  todos = todos.filter((t) => !t.done);
  saveTodos();
  render();
}

function getFilteredTodos() {
  if (currentFilter === "active") return todos.filter((t) => !t.done);
  if (currentFilter === "completed") return todos.filter((t) => t.done);
  return todos;
}

function render() {
  const visible = getFilteredTodos();
  list.innerHTML = "";

  visible.forEach((todo) => {
    const li = document.createElement("li");
    li.className = "todo-item" + (todo.done ? " is-done" : "");
    li.dataset.id = todo.id;

    const check = document.createElement("span");
    check.className = "todo-item__check";
    check.addEventListener("click", () => toggleTodo(todo.id));

    const text = document.createElement("span");
    text.className = "todo-item__text";
    text.textContent = todo.text;
    text.addEventListener("click", () => toggleTodo(todo.id));

    const del = document.createElement("button");
    del.className = "todo-item__delete";
    del.textContent = "✕";
    del.setAttribute("aria-label", "删除");
    del.addEventListener("click", () => deleteTodo(todo.id));

    li.append(check, text, del);
    list.appendChild(li);
  });

  emptyState.style.display = visible.length === 0 ? "block" : "none";

  const remaining = todos.filter((t) => !t.done).length;
  counter.textContent = `${remaining} 个未完成`;
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  addTodo(text);
  input.value = "";
  input.focus();
});

filters.addEventListener("click", (e) => {
  const btn = e.target.closest(".filters__btn");
  if (!btn) return;
  currentFilter = btn.dataset.filter;
  [...filters.children].forEach((b) => b.classList.toggle("is-active", b === btn));
  render();
});

clearCompletedBtn.addEventListener("click", clearCompleted);

todayEl.textContent = new Date().toLocaleDateString("zh-CN", {
  year: "numeric",
  month: "long",
  day: "numeric",
  weekday: "long",
});

render();
