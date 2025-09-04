const ajouterButton = document.getElementById("ajouter");
const text = document.getElementById("text");
const list = document.getElementById("list");

function getTasksFromStorage() {
  return JSON.parse(localStorage.getItem("tasks")) || [];
}

function saveTasksToStorage(tasks) {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function createTaskElement(task) {
  const checkedAttr = task.completed ? "checked" : "";
  const disabledAttr = task.completed ? "disabled" : "";

  const item = `
      <div class="list-item" data-id="${task.id}">
        <input type="checkbox" class="check-item" ${checkedAttr} />
        <li class="${task.completed ? "checked" : ""}">${task.text}</li>
        <button type="button" class="modifier" ${disabledAttr}><i class="fa-solid fa-pen-to-square"></i></button>
        <button type="button" class="supprimer" ${disabledAttr}><i class="fa-solid fa-trash"></i></button>
      </div>
    `;
  list.insertAdjacentHTML("beforeend", item);
}

function loadTasks() {
  const tasks = getTasksFromStorage();
  list.innerHTML = "";
  tasks.forEach(createTaskElement);
}

function ajouterTask(e) {
  e.preventDefault();
  const taskText = text.value.trim();
  if (taskText === "") {
    alert("Veuillez écrire une tâche");
    return;
  }

  const task = {
    id: Date.now(),
    text: taskText,
    completed: false,
  };

  const tasks = getTasksFromStorage();
  tasks.push(task);
  saveTasksToStorage(tasks);
  createTaskElement(task);
  text.value = "";
}

function updateTasksFromDOM() {
  const taskElements = document.querySelectorAll(".list-item");
  const updatedTasks = [];

  taskElements.forEach((item) => {
    const id = parseInt(item.dataset.id);
    const text = item.querySelector("li").textContent;
    const completed = item.querySelector(".check-item").checked;

    updatedTasks.push({ id, text, completed });
  });

  saveTasksToStorage(updatedTasks);
}

ajouterButton.addEventListener("click", ajouterTask);

list.addEventListener("click", function (e) {
  const button = e.target.closest("button");
  if (!button) return;

  const listItem = button.closest(".list-item");

  if (button.classList.contains("supprimer")) {
    listItem.remove();
    updateTasksFromDOM();
  } else if (button.classList.contains("modifier")) {
    const li = listItem.querySelector("li");
    const input = document.createElement("input");
    input.type = "text";
    input.className = "input-modifier";
    input.value = li.textContent;
    li.replaceWith(input);

    const icon = button.querySelector("i");
    icon.classList.replace("fa-pen-to-square", "fa-check");
    button.classList.replace("modifier", "valider");
  } else if (button.classList.contains("valider")) {
    const input = listItem.querySelector(".input-modifier");
    const newLi = document.createElement("li");
    newLi.textContent = input.value;
    newLi.className = listItem.querySelector(".check-item").checked
      ? "checked"
      : "";
    input.replaceWith(newLi);

    const icon = button.querySelector("i");
    icon.classList.replace("fa-check", "fa-pen-to-square");
    button.classList.replace("valider", "modifier");

    updateTasksFromDOM();
  }
});

list.addEventListener("change", function (e) {
  if (e.target.classList.contains("check-item")) {
    const li = e.target.parentElement.querySelector("li");
    const suppButton = e.target.parentElement.querySelector(".supprimer");
    const modifButton = e.target.parentElement.querySelector(".modifier");

    const isChecked = e.target.checked;
    li.classList.toggle("checked", isChecked);
    if (suppButton) suppButton.disabled = isChecked;
    if (modifButton) modifButton.disabled = isChecked;

    updateTasksFromDOM();
  }
});

// Charger les tâches dès le chargement de la page
window.addEventListener("DOMContentLoaded", loadTasks);
