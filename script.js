"use strict";

// Hent lister fra localStorage.
let lists = JSON.parse(localStorage.getItem("lists")) || {
  Standard: [],
};
// vi laver let variablen fordi at vi fortæller java at med "operatorane ||" skal den bruge det der står i localstory hvis der er noget, altså hvis det er truthy, hvis ikke der findes noget, skal et bruge et tomt array.

let currentList = localStorage.getItem("currentList") || "Standard";
// Det er det samme vi fortæller den hver, hvor vi siger, hvis current list er standart, så brug den ellers brug næste.
let isLatestFirst = JSON.parse(localStorage.getItem("isLatestFirst")) ?? true;
// hent værdierne fra local storage og hvis ikke det findes, så brug true

// ENTER tilføjer todo
document.getElementById("todoInput").addEventListener("keypress", function (e) {
  if (e.key === "Enter") addTodo();
});

// viser gældene dato ved siden af todo h1
function showTodayDate() {
  const dateSpan = document.getElementById("todayDate");

  const today = new Date();
  const day = String(today.getDate()).padStart(2, "0");
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const year = today.getFullYear();

  dateSpan.textContent = ` ${day}.${month}.${year}`;
}
showTodayDate();

// denne funktion gør at vi kan skifte imellem listerne vi har lavet
function switchList(name) {
  currentList = name;
  localStorage.setItem("currentList", name);
  renderTabs();
  renderTodos();
}

function createNewList() {
  const name = prompt("Navn på ny liste:");
  //hvis der ikke indtastes noget, så stopper funktionen
  //her bruger vi NOT operatoren for at tjekke om name er flasy eller om funktionen kan køre videre.
  if (!name) return;

  // hvis listen ikke findes, så opret den og skift til den liste
  if (!lists[name]) {
    lists[name] = [];
    saveLists();
    switchList(name);
  }
}

// Åbn/luk sektion
function toggleSection(section) {
  const content = document.getElementById(`${section}-section`);
  const header = content.previousElementSibling;

  content.classList.toggle("expanded");
  header.classList.toggle("active");
}

// Tilføj todo
function addTodo() {
  const input = document.getElementById("todoInput");
  const text = input.value.trim();

  if (!text) return;

  const todo = {
    id: Date.now(),
    text,
    completed: false,
    timestamp: new Date().toISOString(),
  };

  lists[currentList].push(todo);
  saveLists();
  input.value = "";
  renderTodos();
}

// Slet todo
function sletTodo(id) {
  lists[currentList] = lists[currentList].filter((todo) => todo.id !== id);
  saveLists();
  renderTodos();
}

// Denne slet liste funktion er lavet i koorespondace med copiolot for at finde frem til at slette lister man har oprettet
function deleteList(name) {
  if (name === "Standard") return; // Beskytter standard-listen

  delete lists[name];
  saveLists();

  // skift til Standard eller en anden liste
  const firstList = Object.keys(lists)[0];
  switchList(firstList);
}

// Toggle completed det er den funktion der marekere todo som færdig eller ikke færdig.
function toggleComplete(id) {
  lists[currentList] = lists[currentList].map((todo) => (todo.id === id ? { ...todo, completed: !todo.completed } : todo));
  saveLists();
  renderTodos();
}

// Sortering
function toggleSort() {
  isLatestFirst = !isLatestFirst;
  saveTodos();
  renderTodos();
  console.log(toggleSort);
}

// Denne funktion er lavet i koorespondance med Copiolot, for at få hjælp til at lave faner og slette listerne igen.
function renderTabs() {
  const container = document.getElementById("listTabContainer");
  container.innerHTML = "";

  Object.keys(lists).forEach((name) => {
    const wrapper = document.createElement("div");
    wrapper.className = "listTabWrapper";

    // selve fanen
    const btn = document.createElement("button");
    btn.className = "listTab" + (name === currentList ? " active" : "");
    btn.textContent = name;
    btn.onclick = () => switchList(name);

    // lille kryds i hjørnet
    const deleteBtn = document.createElement("button");
    deleteBtn.className = "deleteListBtn";
    deleteBtn.textContent = "×";

    deleteBtn.onclick = (e) => {
      e.stopPropagation(); // forhindrer klik i at skifte liste
      deleteList(name);
    };

    wrapper.appendChild(btn);
    wrapper.appendChild(deleteBtn);
    container.appendChild(wrapper);
  });
}

// Render todos
function renderTodos() {
  const uncompleteList = document.getElementById("uncompleteList");
  const completeList = document.getElementById("completeList");

  uncompleteList.innerHTML = "";
  completeList.innerHTML = "";

  const todos = lists[currentList];

  const sortedTodos = [...todos].sort((a, b) => {
    const dateA = new Date(a.timestamp);
    const dateB = new Date(b.timestamp);
    return isLatestFirst ? dateB - dateA : dateA - dateB;
  });

  let completedCount = 0;
  let uncompletedCount = 0;

  sortedTodos.forEach((todo) => {
    const li = document.createElement("li");
    li.className = `todo_item ${todo.completed ? "completed" : ""}`;

    li.innerHTML = `
      <i class="${todo.completed ? "fa-solid fa-circle-check" : "fa-regular fa-circle"} todoCheckIcon"
         onclick="toggleComplete(${todo.id})"
         style="cursor:pointer; color:#574a43; margin-right: 10px">
      </i>
      <span class="todo_text">${todo.text}</span>
      <button class="sletBtn" onclick="sletTodo(${todo.id})">X</button>
    `;

    if (todo.completed) {
      completeList.appendChild(li);
      completedCount++;
    } else {
      uncompleteList.appendChild(li);
      uncompletedCount++;
    }
  });

  document.getElementById("completedCount").textContent = completedCount;
  document.getElementById("uncompletedCount").textContent = uncompletedCount;

  const button = document.querySelector(".sortBtn");
  button.innerHTML = isLatestFirst ? "Sorter efter ældst" : "Sorter efter nyest";
}

function saveLists() {
  localStorage.setItem("lists", JSON.stringify(lists));
  localStorage.setItem("isLatestFirst", JSON.stringify(isLatestFirst));
}

// Gem i localStorage
function saveTodos() {
  localStorage.setItem("todos", JSON.stringify(todos));
  localStorage.setItem("isLatestFirst", JSON.stringify(isLatestFirst));
}
renderTabs();
renderTodos();

console.log(renderTodos);
console.log(addTodo);
console.log(showTodayDate);
