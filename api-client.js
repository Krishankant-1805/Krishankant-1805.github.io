// GRINDSET API Client
// Replace localStorage operations with API calls

const API_BASE_URL = 'http://localhost:5000/api';

class GrindsetAPI {
  constructor() {
    this.token = localStorage.getItem('grindset_token');
  }

  // Authentication
  async login(email, password) {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (response.ok) {
      this.token = data.token;
      localStorage.setItem('grindset_token', this.token);
      return data;
    } else {
      throw new Error(data.error);
    }
  }

  async register(userData) {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(userData)
    });

    const data = await response.json();

    if (response.ok) {
      this.token = data.token;
      localStorage.setItem('grindset_token', this.token);
      return data;
    } else {
      throw new Error(data.error);
    }
  }

  async getCurrentUser() {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: {
        'Authorization': `Bearer ${this.token}`
      }
    });

    const data = await response.json();

    if (response.ok) {
      return data.user;
    } else {
      throw new Error(data.error);
    }
  }

  // Workouts
  async getWorkoutSchedule() {
    const response = await fetch(`${API_BASE_URL}/workouts/schedule`, {
      headers: {
        'Authorization': `Bearer ${this.token}`
      }
    });

    const data = await response.json();

    if (response.ok) {
      return data.schedule;
    } else {
      throw new Error(data.error);
    }
  }

  async updateWorkoutSchedule(schedule) {
    const response = await fetch(`${API_BASE_URL}/workouts/schedule`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.token}`
      },
      body: JSON.stringify({ schedule })
    });

    const data = await response.json();

    if (response.ok) {
      return data.schedule;
    } else {
      throw new Error(data.error);
    }
  }

  async logWorkout(workoutData) {
    const response = await fetch(`${API_BASE_URL}/workouts/log`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.token}`
      },
      body: JSON.stringify(workoutData)
    });

    const data = await response.json();

    if (response.ok) {
      return data.workout;
    } else {
      throw new Error(data.error);
    }
  }

  // Meals
  async addMeal(mealData) {
    const response = await fetch(`${API_BASE_URL}/meals`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.token}`
      },
      body: JSON.stringify(mealData)
    });

    const data = await response.json();

    if (response.ok) {
      return data.meal;
    } else {
      throw new Error(data.error);
    }
  }

  async getMeals(date = null) {
    const url = date
      ? `${API_BASE_URL}/meals?date=${date}`
      : `${API_BASE_URL}/meals`;

    const response = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${this.token}`
      }
    });

    const data = await response.json();

    if (response.ok) {
      return data;
    } else {
      throw new Error(data.error);
    }
  }

  async searchFoods(query) {
    const response = await fetch(`${API_BASE_URL}/meals/foods/search?q=${encodeURIComponent(query)}`, {
      headers: {
        'Authorization': `Bearer ${this.token}`
      }
    });

    const data = await response.json();

    if (response.ok) {
      return data.foods;
    } else {
      throw new Error(data.error);
    }
  }

  // Progress
  async getWaterIntake() {
    const response = await fetch(`${API_BASE_URL}/progress/water`, {
      headers: {
        'Authorization': `Bearer ${this.token}`
      }
    });

    const data = await response.json();

    if (response.ok) {
      return data.waterIntake;
    } else {
      throw new Error(data.error);
    }
  }

  async updateWaterIntake(glasses) {
    const response = await fetch(`${API_BASE_URL}/progress/water`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.token}`
      },
      body: JSON.stringify({ glasses })
    });

    const data = await response.json();

    if (response.ok) {
      return data.waterIntake;
    } else {
      throw new Error(data.error);
    }
  }

  async logSleep(sleepData) {
    const response = await fetch(`${API_BASE_URL}/progress/sleep`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.token}`
      },
      body: JSON.stringify(sleepData)
    });

    const data = await response.json();

    if (response.ok) {
      return data.sleep;
    } else {
      throw new Error(data.error);
    }
  }

  async logCardio(cardioData) {
    const response = await fetch(`${API_BASE_URL}/progress/cardio`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.token}`
      },
      body: JSON.stringify(cardioData)
    });

    const data = await response.json();

    if (response.ok) {
      return data.cardio;
    } else {
      throw new Error(data.error);
    }
  }

  async addProgressEntry(progressData) {
    const response = await fetch(`${API_BASE_URL}/progress`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.token}`
      },
      body: JSON.stringify(progressData)
    });

    const data = await response.json();

    if (response.ok) {
      return data.progress;
    } else {
      throw new Error(data.error);
    }
  }

  // Logout
  logout() {
    this.token = null;
    localStorage.removeItem('grindset_token');
  }
}

// Create global API instance
const api = new GrindsetAPI();

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = GrindsetAPI;
}