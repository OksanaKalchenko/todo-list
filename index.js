const filterMenuList = document.querySelector(".filter-menu-list");
const filterMenuButton = document.querySelector(".filter-menu-btn");
const filterMenuItems = document.querySelectorAll(".filter-menu-item");
const filterMenuButtonText = document.querySelector(".filter-menu-btn__text");
const filterMenuButtonImage = document.querySelector(".filter-menu-btn__image");

const openPopupButton = document.querySelector(".add-note-button");
const closePopupButton = document.querySelector(".popup__close");
const popup = document.querySelector(".popup");

const form = document.getElementById("todo-form");
const input = document.querySelector(".field__input-popup");

const taskTemplate = document.querySelector("#task-template").content;
const tasksList = document.querySelector(".todo__list");

const noTaskElement = document.querySelector(".todo__list-empty");
const searchInput = document.querySelector(".field__input");

const deleteAllTasksButton = document.querySelector(".delete-all-button");
const undoButton = document.querySelector(".undo-button");
const undoTimer = document.querySelector(".undo-timer");

let currentFilter = "all";
let deletedTask = null; // удаленная задача
let deletedTaskPrevSibling = null; // соседний элемент удаленной задачи
let allDeletedTasks = null; // для отмены удаления всех карточек

let countdownInterval = null; // для таймера

// состояние кнопки удаления всех задач
function updateDeleteAllButtonState() {
  const tasks = document.querySelectorAll(".task");

  if (tasks.length === 0) {
    deleteAllTasksButton.disabled = true;
    deleteAllTasksButton.classList.add("delete-all-button_disabled");
  } else {
    deleteAllTasksButton.disabled = false;
    deleteAllTasksButton.classList.remove("delete-all-button_disabled");
  }
}

// картинка empty
function updateEmptyState() {
  const tasks = document.querySelectorAll(".task");
  let visibleTasksCount = 0;

  tasks.forEach((task) => {
    if (task.style.display !== "none") {
      visibleTasksCount++;
    }
  });

  if (visibleTasksCount === 0) {
    noTaskElement.classList.remove("no-task_hidden");
  } else {
    noTaskElement.classList.add("no-task_hidden");
  }
}

// создание задачи
function createNewTask(taskText) {
  const taskElement = taskTemplate.querySelector(".todo__item").cloneNode(true);

  const taskInput = taskElement.querySelector(".todo-item__text");
  taskInput.value = taskText;

  // удаление задачи
  const deleteButton = taskElement.querySelector(".todo-item__delete-button");
  deleteButton.addEventListener("click", () => {
    allDeletedTasks = null;
    deletedTask = taskElement;
    deletedTaskPrevSibling = taskElement.previousElementSibling;
    taskElement.remove();
    showUndo();

    updateDeleteAllButtonState();
    filterTasks(currentFilter);
  });

  // редактирование задачи
  const saveButton = taskElement.querySelector(".save-button");
  const cancelButton = taskElement.querySelector(".cancel-button");
  const editButton = taskElement.querySelector(".todo-item__edit-button");

  let oldValue = "";
  editButton.addEventListener("click", () => {
    oldValue = taskInput.value;

    editButton.classList.remove("todo-item__button_active");
    deleteButton.classList.remove("todo-item__button_active");
    saveButton.classList.add("todo-item__button_active");
    cancelButton.classList.add("todo-item__button_active");

    taskInput.disabled = false;
    taskInput.focus();
  });

  saveButton.addEventListener("click", () => {
    taskInput.disabled = true;
    updateButtonsView();
  });

  cancelButton.addEventListener("click", () => {
    taskInput.value = oldValue;
    taskInput.disabled = true;
    updateButtonsView();
  });

  function updateButtonsView() {
    editButton.classList.add("todo-item__button_active");
    deleteButton.classList.add("todo-item__button_active");
    saveButton.classList.remove("todo-item__button_active");
    cancelButton.classList.remove("todo-item__button_active");
  }

  // чекбокс
  const checkbox = taskElement.querySelector('input[type="checkbox"]');
  checkbox.addEventListener("change", () => {
    filterTasks(currentFilter);
  });

  return taskElement;
}

// добавление задачи
function handleCreateTask(event) {
  event.preventDefault();

  const taskText = input.value.trim();
  if (!taskText) {
    closePopup(popup);
    return;
  }

  const newTask = createNewTask(taskText);
  tasksList.append(newTask);

  input.value = "";
  closePopup(popup);

  updateDeleteAllButtonState();
  filterTasks(currentFilter);
}

form.addEventListener("submit", handleCreateTask);

// фильтр и поиск по задачам
function filterTasks(filterValue) {
  currentFilter = filterValue;

  const tasks = document.querySelectorAll(".task");
  const searchText = searchInput.value.toLowerCase();

  tasks.forEach((task) => {
    const taskText = task.querySelector(".todo-item__text").value.toLowerCase();

    const isChecked = task.querySelector('input[type="checkbox"]').checked;

    let matchesFilter = true;

    if (filterValue === "complete") {
      matchesFilter = isChecked;
    } else if (filterValue === "incomplete") {
      matchesFilter = !isChecked;
    }

    const matchesSearch = searchText === "" || taskText.includes(searchText);

    if (matchesFilter && matchesSearch) {
      task.style.display = "flex";
    } else {
      task.style.display = "none";
    }
  });

  updateEmptyState();
  updateDeleteAllButtonState();
}

searchInput.addEventListener("input", () => {
  filterTasks(currentFilter);
});

// удаление всех задач
deleteAllTasksButton.addEventListener("click", () => {
  const allTasks = document.querySelectorAll(".task");

  if (allTasks.length === 0) return;

  allDeletedTasks = Array.from(allTasks);

  deletedTask = null;
  deletedTaskPrevSibling = null;

  allTasks.forEach((task) => task.remove());

  showUndo();
  updateDeleteAllButtonState();
  updateEmptyState();
});

//отмена удаления
function showUndo() {
  clearInterval(countdownInterval);

  undoButton.classList.add("undo-button-visible");

  let timer = 5;
  undoTimer.textContent = timer;

  const circle = document.querySelector(".circle");
  const circleL = Math.round(2 * 3.14 * 11);

  //анимация кружочка
  function updateCircle(secondsLeft) {
    const progress = secondsLeft / 5; //какая часть круга должна быть видна
    const offset = circleL * (1 - progress); //насколько нужно отодвинуть штрих
    circle.style.strokeDasharray = circleL;
    circle.style.strokeDashoffset = offset;
  }

  updateCircle(5);

  countdownInterval = setInterval(() => {
    timer--;
    undoTimer.textContent = timer;
    updateCircle(timer);

    if (timer === 0) {
      clearInterval(countdownInterval);
      hideUndo();
    }
  }, 1000);
}

function hideUndo() {
  clearInterval(countdownInterval);
  undoButton.classList.remove("undo-button-visible");
  deletedTask = null;
  deletedTaskPrevSibling = null;
  allDeletedTasks = null;
}

undoButton.addEventListener("click", () => {
  if (allDeletedTasks && allDeletedTasks.length > 0) {
    allDeletedTasks.forEach((task) => {
      tasksList.appendChild(task);
    });
    allDeletedTasks = null;
  } else if (deletedTask) {
    if (deletedTaskPrevSibling) {
      deletedTaskPrevSibling.after(deletedTask);
    } else {
      tasksList.append(deletedTask);
    }
    deletedTask = null;
    deletedTaskPrevSibling = null;
  }

  hideUndo();
  updateDeleteAllButtonState();
  filterTasks(currentFilter);
});

// меню с фильтрами
filterMenuButton.addEventListener("click", () => {
  filterMenuList.classList.toggle("filter-menu-list--visible");
  filterMenuButtonImage.classList.toggle("filter-menu-btn__image--rotated");
});

filterMenuItems.forEach((item) => {
  item.addEventListener("click", (event) => {
    event.stopPropagation();

    const value = item.dataset.value;
    currentFilter = value;

    filterMenuButtonText.textContent = item.textContent;

    filterTasks(value);

    filterMenuList.classList.remove("filter-menu-list--visible");
    filterMenuButtonImage.classList.remove("filter-menu-btn__image--rotated");
  });
});

document.addEventListener("click", (event) => {
  if (
    event.target !== filterMenuButton &&
    !filterMenuButton.contains(event.target)
  ) {
    filterMenuList.classList.remove("filter-menu-list--visible");
    filterMenuButtonImage.classList.remove("filter-menu-btn__image--rotated");
  }
});

// попап (открытие/закрытие)
function openPopup(popup) {
  popup.classList.add("popup_is-opened");
}

function closePopup(popup) {
  popup.classList.remove("popup_is-opened");
}

openPopupButton.addEventListener("click", () => {
  openPopup(popup);
  input.focus();
});

closePopupButton.addEventListener("click", () => {
  closePopup(popup);
});
