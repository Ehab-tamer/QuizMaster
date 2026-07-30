import { Quiz } from './quiz.js';

export class Settings {
  constructor(audioManager) {
    this.audioManager = audioManager;
    this.form = document.getElementById('quiz-form');
    this.categorySelect = document.getElementById('category');
    this.difficultySelect = document.getElementById('difficulty');
    this.amountInput = document.getElementById('amount');

    this.init();
  }

  async init() {
    await this.fetchCategories();
    this.form.addEventListener('submit', (e) => this.startQuiz(e));
  }

  showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const target = document.getElementById(screenId);
    if (target) target.classList.add('active');
  }

  async fetchCategories() {
    try {
      const res = await fetch('https://opentdb.com/api_category.php');
      const data = await res.json();
      
      if (data.trivia_categories) {
        data.trivia_categories.forEach(cat => {
          const option = document.createElement('option');
          option.value = cat.id;
          option.textContent = cat.name;
          this.categorySelect.appendChild(option);
        });
      }
    } catch (err) {
      console.error('Failed to fetch categories:', err);
    }
  }

  getApiUrl() {
    const amount = this.amountInput.value || 10;
    const category = this.categorySelect.value;
    const difficulty = this.difficultySelect.value;

    let url = `https://opentdb.com/api.php?amount=${amount}`;

    if (category !== 'any') {
      url += `&category=${category}`;
    }
    if (difficulty !== 'any') {
      url += `&difficulty=${difficulty}`;
    }

    return url;
  }

  async startQuiz(e) {
    e.preventDefault();
    this.showScreen('loading-screen');

    const apiUrl = this.getApiUrl();

    try {
      const res = await fetch(apiUrl);
      const data = await res.json();

      if (data.response_code === 0 && data.results.length > 0) {
        new Quiz(data.results, this.audioManager, () => {
          this.showScreen('settings-screen');
        });
      } else {
        alert('No questions found for the selected criteria. Please try different options!');
        this.showScreen('settings-screen');
      }
    } catch (err) {
      console.error('Error fetching quiz data:', err);
      alert('Failed to load questions. Please check your connection and try again.');
      this.showScreen('settings-screen');
    }
  }
}
