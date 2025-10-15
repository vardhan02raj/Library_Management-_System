// Application State
let currentUser = null;
let users = [
  {
    id: 1,
    username: "john_doe",
    email: "john@example.com",
    firstName: "John",
    lastName: "Doe",
    familyId: 1,
    avatar: "👨"
  },
  {
    id: 2,
    username: "jane_doe",
    email: "jane@example.com",
    firstName: "Jane",
    lastName: "Doe",
    familyId: 1,
    avatar: "👩"
  }
];

let pets = [
  {
    id: 1,
    name: "Buddy",
    type: "Dog",
    breed: "Golden Retriever",
    dateOfBirth: "2020-03-15",
    photo: "🐕",
    medicalHistory: "Vaccinated, neutered, no known allergies",
    ownedBy: [1, 2],
    createdBy: 1,
    familyId: 1,
    healthStatus: "excellent"
  },
  {
    id: 2,
    name: "Whiskers",
    type: "Cat",
    breed: "Persian",
    dateOfBirth: "2019-07-22",
    photo: "🐱",
    medicalHistory: "Indoor cat, all vaccinations up to date",
    ownedBy: [1, 2],
    createdBy: 2,
    familyId: 1,
    healthStatus: "good"
  }
];

let tasks = [
  {
    id: 1,
    petId: 1,
    title: "Morning Feeding",
    description: "Feed Buddy his morning meal - 2 cups of dry food",
    type: "feeding",
    frequency: "daily",
    time: "08:00",
    nextDue: "2025-01-21T08:00:00",
    assignedTo: 1,
    completed: false,
    priority: "high"
  },
  {
    id: 2,
    petId: 1,
    title: "Evening Walk",
    description: "30 minute walk around the neighborhood",
    type: "exercise",
    frequency: "daily",
    time: "18:00",
    nextDue: "2025-01-21T18:00:00",
    assignedTo: 2,
    completed: false,
    priority: "medium"
  },
  {
    id: 3,
    petId: 2,
    title: "Litter Box Cleaning",
    description: "Clean and refresh litter box",
    type: "hygiene",
    frequency: "daily",
    time: "19:00",
    nextDue: "2025-01-21T19:00:00",
    assignedTo: 1,
    completed: false,
    priority: "high"
  },
  {
    id: 4,
    petId: 2,
    title: "Grooming Session",
    description: "Brush Whiskers and trim nails",
    type: "grooming",
    frequency: "weekly",
    nextDue: "2025-01-22T14:00:00",
    assignedTo: 1,
    completed: false,
    priority: "low"
  }
];

const taskTypes = {
  feeding: { color: "#22c55e", icon: "🍽️", label: "Feeding" },
  medical: { color: "#ef4444", icon: "🏥", label: "Medical" },
  exercise: { color: "#3b82f6", icon: "🏃", label: "Exercise" },
  hygiene: { color: "#f59e0b", icon: "🧼", label: "Hygiene" },
  grooming: { color: "#8b5cf6", icon: "✂️", label: "Grooming" }
};

const petTypeIcons = {
  Dog: "🐕",
  Cat: "🐱",
  Bird: "🦜",
  Fish: "🐠",
  Rabbit: "🐰",
  Hamster: "🐹"
};

// Utility Functions
function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

function formatTime(dateString) {
  const date = new Date(dateString);
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  });
}

function formatDateTime(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = date - now;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  if (diffDays === -1) return 'Yesterday';
  if (diffDays < -1) return 'Overdue';
  if (diffDays < 7) return `In ${diffDays} days`;
  
  return formatDate(dateString);
}

function generateId() {
  return Date.now() + Math.random();
}

// Navigation Functions
function switchView(viewName) {
  console.log('Switching to view:', viewName);
  
  // Update nav items
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.remove('active');
  });
  const activeNav = document.querySelector(`[data-view="${viewName}"]`);
  if (activeNav) activeNav.classList.add('active');
  
  // Update views
  document.querySelectorAll('.view').forEach(view => {
    view.classList.remove('active');
  });
  const targetView = document.getElementById(`${viewName}View`);
  if (targetView) targetView.classList.add('active');
  
  // Load view content
  switch(viewName) {
    case 'dashboard':
      updateDashboard();
      break;
    case 'pets':
      loadPetsView();
      break;
    case 'tasks':
      loadTasksView();
      break;
    case 'family':
      loadFamilyView();
      break;
  }
}

// Dashboard Functions
function updateDashboard() {
  console.log('Updating dashboard');
  updateStats();
  loadUpcomingTasks();
  loadDashboardPets();
}

function updateStats() {
  if (!currentUser) return;
  
  const userPets = pets.filter(pet => pet.familyId === currentUser.familyId);
  const userTasks = tasks.filter(task => {
    const pet = pets.find(p => p.id === task.petId);
    return pet && pet.familyId === currentUser.familyId;
  });
  const pendingTasks = userTasks.filter(task => !task.completed);
  const todayTasks = userTasks.filter(task => {
    const taskDate = new Date(task.nextDue);
    const today = new Date();
    return taskDate.toDateString() === today.toDateString() && !task.completed;
  });
  
  const totalPetsEl = document.getElementById('totalPets');
  const pendingTasksEl = document.getElementById('pendingTasks');
  const todayTasksEl = document.getElementById('todayTasks');
  
  if (totalPetsEl) totalPetsEl.textContent = userPets.length;
  if (pendingTasksEl) pendingTasksEl.textContent = pendingTasks.length;
  if (todayTasksEl) todayTasksEl.textContent = todayTasks.length;
}

function loadUpcomingTasks() {
  const container = document.getElementById('upcomingTasks');
  if (!container || !currentUser) return;
  
  const userTasks = tasks.filter(task => {
    const pet = pets.find(p => p.id === task.petId);
    return pet && pet.familyId === currentUser.familyId && !task.completed;
  })
  .sort((a, b) => new Date(a.nextDue) - new Date(b.nextDue))
  .slice(0, 5);
  
  container.innerHTML = userTasks.map(task => {
    const pet = pets.find(p => p.id === task.petId);
    const taskType = taskTypes[task.type] || taskTypes.feeding;
    const isOverdue = new Date(task.nextDue) < new Date();
    
    return `
      <div class="task-item ${isOverdue ? 'overdue' : ''}">
        <div class="task-type-icon" style="background: ${taskType.color}20; color: ${taskType.color}">
          ${taskType.icon}
        </div>
        <div class="task-content">
          <h4 class="task-title">${task.title}</h4>
          <div class="task-meta">
            ${pet?.name} • ${formatDateTime(task.nextDue)} at ${formatTime(task.nextDue)}
          </div>
        </div>
        <div class="task-actions">
          <button class="task-complete-btn" onclick="completeTask(${task.id})">
            ✓ Complete
          </button>
        </div>
      </div>
    `;
  }).join('');
  
  if (userTasks.length === 0) {
    container.innerHTML = '<p style="color: var(--color-text-secondary); text-align: center; padding: 2rem;">No upcoming tasks</p>';
  }
}

function loadDashboardPets() {
  const container = document.getElementById('dashboardPets');
  if (!container || !currentUser) return;
  
  const userPets = pets.filter(pet => pet.familyId === currentUser.familyId).slice(0, 3);
  
  container.innerHTML = userPets.map(pet => {
    const age = new Date().getFullYear() - new Date(pet.dateOfBirth).getFullYear();
    
    return `
      <div class="pet-card" onclick="switchView('pets')">
        <div class="pet-header">
          <div class="pet-avatar">${pet.photo}</div>
          <div class="pet-info">
            <h3>${pet.name}</h3>
            <div class="pet-type">${pet.type} • ${age} years old</div>
          </div>
        </div>
        <div class="pet-details">
          <div class="pet-detail">
            <span class="pet-detail-label">Health:</span>
            <span class="health-status ${pet.healthStatus}">${pet.healthStatus}</span>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// Pet Management Functions
function loadPetsView() {
  console.log('Loading pets view');
  const container = document.getElementById('petsGrid');
  if (!container || !currentUser) return;
  
  const userPets = pets.filter(pet => pet.familyId === currentUser.familyId);
  
  container.innerHTML = userPets.map(pet => {
    const age = new Date().getFullYear() - new Date(pet.dateOfBirth).getFullYear();
    const petTasks = tasks.filter(task => task.petId === pet.id && !task.completed).length;
    
    return `
      <div class="pet-card">
        <div class="pet-header">
          <div class="pet-avatar">${pet.photo}</div>
          <div class="pet-info">
            <h3>${pet.name}</h3>
            <div class="pet-type">${pet.breed} • ${pet.type}</div>
          </div>
        </div>
        <div class="pet-details">
          <div class="pet-detail">
            <span class="pet-detail-label">Age:</span>
            <span class="pet-detail-value">${age} years old</span>
          </div>
          <div class="pet-detail">
            <span class="pet-detail-label">Health Status:</span>
            <span class="health-status ${pet.healthStatus}">${pet.healthStatus}</span>
          </div>
          <div class="pet-detail">
            <span class="pet-detail-label">Pending Tasks:</span>
            <span class="pet-detail-value">${petTasks}</span>
          </div>
          <div class="pet-detail">
            <span class="pet-detail-label">Born:</span>
            <span class="pet-detail-value">${formatDate(pet.dateOfBirth)}</span>
          </div>
        </div>
        <div class="pet-actions">
          <button class="btn btn--sm btn--primary" onclick="editPet(${pet.id})">Edit</button>
          <button class="btn btn--sm btn--secondary" onclick="switchView('tasks')">Tasks</button>
        </div>
      </div>
    `;
  }).join('');
  
  if (userPets.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 4rem; color: var(--color-text-secondary);">
        <h3>No pets yet</h3>
        <p>Add your first pet to get started!</p>
        <button class="btn btn--primary" onclick="showAddPetModal()">+ Add Pet</button>
      </div>
    `;
  }
}

function showAddPetModal() {
  console.log('Showing add pet modal');
  const modal = document.getElementById('petModal');
  const title = document.getElementById('petModalTitle');
  const form = document.getElementById('petForm');
  
  if (title) title.textContent = 'Add New Pet';
  if (form) form.reset();
  if (modal) modal.classList.remove('hidden');
}

function editPet(petId) {
  console.log('Editing pet:', petId);
  const pet = pets.find(p => p.id === petId);
  if (!pet) return;
  
  const modal = document.getElementById('petModal');
  const title = document.getElementById('petModalTitle');
  
  if (title) title.textContent = 'Edit Pet';
  
  const nameField = document.getElementById('petName');
  const typeField = document.getElementById('petType');
  const breedField = document.getElementById('petBreed');
  const dobField = document.getElementById('petDOB');
  const historyField = document.getElementById('petMedicalHistory');
  
  if (nameField) nameField.value = pet.name;
  if (typeField) typeField.value = pet.type;
  if (breedField) breedField.value = pet.breed;
  if (dobField) dobField.value = pet.dateOfBirth;
  if (historyField) historyField.value = pet.medicalHistory || '';
  
  const form = document.getElementById('petForm');
  if (form) form.dataset.editId = petId;
  if (modal) modal.classList.remove('hidden');
}

function hidePetModal() {
  console.log('Hiding pet modal');
  const modal = document.getElementById('petModal');
  const form = document.getElementById('petForm');
  
  if (modal) modal.classList.add('hidden');
  if (form) delete form.dataset.editId;
}

function handlePetSubmit(e) {
  e.preventDefault();
  console.log('Handling pet submit');
  
  const form = e.target;
  const editId = form.dataset.editId;
  
  const petData = {
    name: document.getElementById('petName').value,
    type: document.getElementById('petType').value,
    breed: document.getElementById('petBreed').value,
    dateOfBirth: document.getElementById('petDOB').value,
    medicalHistory: document.getElementById('petMedicalHistory').value
  };
  
  if (editId) {
    // Update existing pet
    const petIndex = pets.findIndex(p => p.id == editId);
    if (petIndex !== -1) {
      pets[petIndex] = { ...pets[petIndex], ...petData };
    }
  } else {
    // Add new pet
    const newPet = {
      id: generateId(),
      ...petData,
      photo: petTypeIcons[petData.type] || '🐾',
      ownedBy: [currentUser.id],
      createdBy: currentUser.id,
      familyId: currentUser.familyId,
      healthStatus: 'good'
    };
    pets.push(newPet);
  }
  
  hidePetModal();
  loadPetsView();
  updateDashboard();
}

// Task Management Functions
function loadTasksView() {
  console.log('Loading tasks view');
  const container = document.getElementById('tasksContainer');
  if (!container || !currentUser) return;
  
  const filter = document.getElementById('taskFilter').value;
  
  let userTasks = tasks.filter(task => {
    const pet = pets.find(p => p.id === task.petId);
    return pet && pet.familyId === currentUser.familyId;
  });
  
  // Apply filter
  switch(filter) {
    case 'pending':
      userTasks = userTasks.filter(task => !task.completed);
      break;
    case 'completed':
      userTasks = userTasks.filter(task => task.completed);
      break;
    case 'overdue':
      userTasks = userTasks.filter(task => !task.completed && new Date(task.nextDue) < new Date());
      break;
  }
  
  userTasks.sort((a, b) => new Date(a.nextDue) - new Date(b.nextDue));
  
  container.innerHTML = userTasks.map(task => {
    const pet = pets.find(p => p.id === task.petId);
    const taskType = taskTypes[task.type] || taskTypes.feeding;
    const isOverdue = new Date(task.nextDue) < new Date() && !task.completed;
    const assignedUser = users.find(u => u.id === task.assignedTo);
    
    return `
      <div class="task-card ${task.completed ? 'completed' : ''} ${isOverdue ? 'overdue' : ''}">
        <div class="task-priority ${task.priority}"></div>
        <div class="task-type-icon" style="background: ${taskType.color}20; color: ${taskType.color}">
          ${taskType.icon}
        </div>
        <div class="task-main">
          <div class="task-header">
            <h3 class="task-name">${task.title}</h3>
            <div class="task-actions">
              ${!task.completed ? `<button class="task-complete-btn" onclick="completeTask(${task.id})">✓ Complete</button>` : ''}
            </div>
          </div>
          <p class="task-description">${task.description}</p>
          <div class="task-footer">
            <div class="task-due">
              <span>⏰</span>
              <span>${formatDateTime(task.nextDue)} at ${formatTime(task.nextDue)}</span>
            </div>
            <div class="task-pet">
              <span>${pet?.photo}</span>
              <span>${pet?.name}</span>
            </div>
            <div class="task-assigned">
              <span>${assignedUser?.avatar}</span>
              <span>${assignedUser?.firstName}</span>
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');
  
  if (userTasks.length === 0) {
    container.innerHTML = '<p style="color: var(--color-text-secondary); text-align: center; padding: 2rem;">No tasks found</p>';
  }
  
  updateTaskPetOptions();
}

function showAddTaskModal() {
  console.log('Showing add task modal');
  const modal = document.getElementById('taskModal');
  const title = document.getElementById('taskModalTitle');
  const form = document.getElementById('taskForm');
  
  if (title) title.textContent = 'Add New Task';
  if (form) form.reset();
  updateTaskPetOptions();
  if (modal) modal.classList.remove('hidden');
}

function updateTaskPetOptions() {
  const select = document.getElementById('taskPet');
  if (!select || !currentUser) return;
  
  const userPets = pets.filter(pet => pet.familyId === currentUser.familyId);
  
  select.innerHTML = '<option value="">Select Pet</option>' + 
    userPets.map(pet => `<option value="${pet.id}">${pet.photo} ${pet.name}</option>`).join('');
}

function hideTaskModal() {
  console.log('Hiding task modal');
  const modal = document.getElementById('taskModal');
  if (modal) modal.classList.add('hidden');
}

function handleTaskSubmit(e) {
  e.preventDefault();
  console.log('Handling task submit');
  
  const taskData = {
    petId: parseInt(document.getElementById('taskPet').value),
    title: document.getElementById('taskTitle').value,
    description: document.getElementById('taskDescription').value,
    type: document.getElementById('taskType').value,
    frequency: document.getElementById('taskFrequency').value,
    time: document.getElementById('taskTime').value,
    priority: document.getElementById('taskPriority').value
  };
  
  // Calculate next due date
  const now = new Date();
  const [hours, minutes] = taskData.time.split(':');
  const nextDue = new Date(now);
  nextDue.setHours(parseInt(hours), parseInt(minutes), 0, 0);
  
  if (nextDue <= now) {
    nextDue.setDate(nextDue.getDate() + 1);
  }
  
  const newTask = {
    id: generateId(),
    ...taskData,
    nextDue: nextDue.toISOString(),
    assignedTo: currentUser.id,
    completed: false,
    createdBy: currentUser.id
  };
  
  tasks.push(newTask);
  hideTaskModal();
  loadTasksView();
  updateDashboard();
}

function completeTask(taskId) {
  console.log('Completing task:', taskId);
  const taskIndex = tasks.findIndex(t => t.id === taskId);
  if (taskIndex !== -1) {
    tasks[taskIndex].completed = true;
    tasks[taskIndex].completedAt = new Date().toISOString();
    
    updateDashboard();
    loadTasksView();
  }
}

// Family Management Functions
function loadFamilyView() {
  console.log('Loading family view');
  const container = document.getElementById('familyMembers');
  if (!container || !currentUser) return;
  
  const familyMembers = users.filter(user => user.familyId === currentUser.familyId);
  
  container.innerHTML = familyMembers.map(member => {
    const memberTasks = tasks.filter(task => task.assignedTo === member.id && !task.completed).length;
    const memberPets = pets.filter(pet => pet.ownedBy.includes(member.id)).length;
    
    return `
      <div class="family-member">
        <div class="member-avatar">${member.avatar}</div>
        <h3 class="member-name">${member.firstName} ${member.lastName}</h3>
        <p class="member-email">${member.email}</p>
        <div class="member-stats" style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
          <div class="stat-item">
            <span class="stat-number">${memberPets}</span>
            <span class="stat-label">Pets</span>
          </div>
          <div class="stat-item">
            <span class="stat-number">${memberTasks}</span>
            <span class="stat-label">Tasks</span>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function logout() {
  console.log('Logging out');
  currentUser = null;
  document.getElementById('app').classList.add('hidden');
  document.getElementById('authModal').classList.remove('hidden');
}

function updateUserDisplay() {
  if (currentUser) {
    const nameEl = document.getElementById('currentUserName');
    const avatarEl = document.getElementById('currentUserAvatar');
    
    if (nameEl) nameEl.textContent = `${currentUser.firstName} ${currentUser.lastName}`;
    if (avatarEl) avatarEl.textContent = currentUser.avatar;
  }
}

// Initialize Application
document.addEventListener('DOMContentLoaded', function() {
  console.log('DOM loaded, initializing app');
  
  // Auto-login for demo
  currentUser = users[0];
  updateUserDisplay();
  document.getElementById('authModal').classList.add('hidden');
  document.getElementById('app').classList.remove('hidden');
  updateDashboard();
  
  // Navigation
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', function() {
      switchView(this.dataset.view);
    });
  });
  
  // Logout
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', logout);
  }
  
  // Quick Actions
  const quickAddTask = document.getElementById('quickAddTask');
  if (quickAddTask) {
    quickAddTask.addEventListener('click', showAddTaskModal);
  }
  
  const quickAddPet = document.getElementById('quickAddPet');
  if (quickAddPet) {
    quickAddPet.addEventListener('click', showAddPetModal);
  }
  
  const addPetBtn = document.getElementById('addPetBtn');
  if (addPetBtn) {
    addPetBtn.addEventListener('click', showAddPetModal);
  }
  
  const addTaskBtn = document.getElementById('addTaskBtn');
  if (addTaskBtn) {
    addTaskBtn.addEventListener('click', showAddTaskModal);
  }
  
  // Modal Events
  const closePetModal = document.getElementById('closePetModal');
  if (closePetModal) {
    closePetModal.addEventListener('click', hidePetModal);
  }
  
  const cancelPetModal = document.getElementById('cancelPetModal');
  if (cancelPetModal) {
    cancelPetModal.addEventListener('click', hidePetModal);
  }
  
  const petForm = document.getElementById('petForm');
  if (petForm) {
    petForm.addEventListener('submit', handlePetSubmit);
  }
  
  const closeTaskModal = document.getElementById('closeTaskModal');
  if (closeTaskModal) {
    closeTaskModal.addEventListener('click', hideTaskModal);
  }
  
  const cancelTaskModal = document.getElementById('cancelTaskModal');
  if (cancelTaskModal) {
    cancelTaskModal.addEventListener('click', hideTaskModal);
  }
  
  const taskForm = document.getElementById('taskForm');
  if (taskForm) {
    taskForm.addEventListener('submit', handleTaskSubmit);
  }
  
  // Task Filter
  const taskFilter = document.getElementById('taskFilter');
  if (taskFilter) {
    taskFilter.addEventListener('change', loadTasksView);
  }
  
  // Close modals on backdrop click
  document.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal')) {
      if (e.target.id === 'petModal') hidePetModal();
      if (e.target.id === 'taskModal') hideTaskModal();
    }
  });
});

// Make functions globally available for onclick handlers
window.switchView = switchView;
window.completeTask = completeTask;
window.editPet = editPet;
window.showAddPetModal = showAddPetModal;
window.showAddTaskModal = showAddTaskModal;