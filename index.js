let items = [
  "Сделать проектную работу",
  "Полить цветы",
  "Пройти туториал по Реакту",
  "Сделать фронт для своего проекта",
  "Прогуляться по улице в солнечный день",
  "Помыть посуду",
];

const listElement = document.querySelector(".to-do__list");
const formElement = document.querySelector(".to-do__form");
const inputElement = document.querySelector(".to-do__input");
const template = document.querySelector("#to-do__item-template");
const itemTemplate = template.content.querySelector(".to-do__item");
const storageKey = "tasks";

function loadTasks() {
  const savedTasks = localStorage.getItem(storageKey);
  if (savedTasks === null) {
    return items;
  }

  try {
    const tasks = JSON.parse(savedTasks);
    return Array.isArray(tasks) && tasks.every((task) => typeof task === "string")
      ? tasks
      : items;
  } catch {
    return items;
  }
}

function getTasksFromDOM() {
  const itemsNamesElements = listElement.querySelectorAll(".to-do__item-text");
  const tasks = [];

  itemsNamesElements.forEach((element) => {
    tasks.push(element.textContent);
  });

  return tasks;
}

function saveTasks(tasks) {
  localStorage.setItem(storageKey, JSON.stringify(tasks));
}

function syncTasks() {
  items = getTasksFromDOM();
  saveTasks(items);
}

function prependTask(itemName) {
  const newItem = createItem(itemName);
  listElement.prepend(newItem);
  syncTasks();
}

function pastePlainText(event) {
  event.preventDefault();
  const text = event.clipboardData.getData("text/plain");
  const selection = window.getSelection();
  if (!text || !selection.rangeCount) {
    return;
  }

  const range = selection.getRangeAt(0);
  const textNode = document.createTextNode(text);
  range.deleteContents();
  range.insertNode(textNode);
  selection.collapseToEnd();
}

function createItem(item) {
  const clone = itemTemplate.cloneNode(true);
  const textElement = clone.querySelector(".to-do__item-text");
  const deleteButton = clone.querySelector(".to-do__item-button_type_delete");
  const duplicateButton = clone.querySelector(".to-do__item-button_type_duplicate");
  const editButton = clone.querySelector(".to-do__item-button_type_edit");

  textElement.textContent = item;

  deleteButton.addEventListener("click", () => {
    clone.remove();
    syncTasks();
  });

  duplicateButton.addEventListener("click", () => {
    const itemName = textElement.textContent;
    prependTask(itemName);
  });

  editButton.addEventListener("click", () => {
    textElement.contentEditable = "true";
    textElement.focus();
  });

  textElement.addEventListener("paste", pastePlainText);

  textElement.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.isComposing) {
      event.preventDefault();
      textElement.blur();
    }
  });

  textElement.addEventListener("blur", () => {
    textElement.contentEditable = "false";
    syncTasks();
  });

  return clone;
}

function handleSubmit(event) {
  event.preventDefault();
  const itemName = inputElement.value.trim();
  if (!itemName) {
    return;
  }

  prependTask(itemName);
  inputElement.value = "";
}

formElement.addEventListener("submit", handleSubmit);

items = loadTasks();
items.forEach((item) => {
  listElement.append(createItem(item));
});
