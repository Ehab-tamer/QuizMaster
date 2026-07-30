export class Question {
  constructor(data, index, totalQuestions, quiz, audioManager) {
    this.category = data.category;
    this.type = data.type;
    this.difficulty = data.difficulty;
    this.question = this.decodeHTML(data.question);
    this.correctAnswer = this.decodeHTML(data.correct_answer);
    this.incorrectAnswers = data.incorrect_answers.map(ans => this.decodeHTML(ans));
    
    this.index = index;
    this.totalQuestions = totalQuestions;
    this.quiz = quiz;
    this.audioManager = audioManager;

    this.allAnswers = this.shuffleAnswers();
    this.answered = false;
    this.timerInterval = null;
    this.timeLeft = 15;

    this.handleKeyDown = this.handleKeyDown.bind(this);
  }

  decodeHTML(html) {
    const txt = document.createElement('textarea');
    txt.innerHTML = html;
    return txt.value;
  }

  shuffleAnswers() {
    if (this.type === 'boolean') {
      return ['True', 'False'];
    }
    const answers = [this.correctAnswer, ...this.incorrectAnswers];
    return answers.sort(() => Math.random() - 0.5);
  }

  render() {
    document.getElementById('quiz-category-badge').textContent = this.category;
    document.getElementById('quiz-progress').textContent = `Question ${this.index + 1} / ${this.totalQuestions}`;
    document.getElementById('question-text').textContent = this.question;

    const answersContainer = document.getElementById('answers-container');
    answersContainer.innerHTML = '';

    this.allAnswers.forEach((ans, idx) => {
      const btn = document.createElement('button');
      btn.className = 'answer-btn';
      btn.dataset.index = idx;
      
      const keyNumber = idx + 1;
      btn.innerHTML = `
        <span>${ans}</span>
        <span class="key-badge">${keyNumber}</span>
      `;

      btn.addEventListener('click', () => this.checkAnswer(ans, btn));
      answersContainer.appendChild(btn);
    });

    document.addEventListener('keydown', this.handleKeyDown);

    this.startTimer();
  }

  handleKeyDown(e) {
    if (this.answered) return;
    const keyNum = parseInt(e.key, 10);
    if (!isNaN(keyNum) && keyNum >= 1 && keyNum <= this.allAnswers.length) {
      const targetBtn = document.querySelectorAll('.answer-btn')[keyNum - 1];
      if (targetBtn) {
        this.checkAnswer(this.allAnswers[keyNum - 1], targetBtn);
      }
    }
  }

  startTimer() {
    this.timeLeft = 15;
    const timerBar = document.getElementById('timer-bar');
    timerBar.style.width = '100%';
    timerBar.classList.remove('warning');

    this.timerInterval = setInterval(() => {
      this.timeLeft--;
      const percentage = (this.timeLeft / 15) * 100;
      timerBar.style.width = `${percentage}%`;

      if (this.timeLeft <= 5) {
        timerBar.classList.add('warning');
      }

      if (this.timeLeft <= 0) {
        this.stopTimer();
        this.handleTimeout();
      }
    }, 1000);
  }

  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  handleTimeout() {
    if (this.answered) return;
    this.answered = true;

    this.highlightAnswers(null);
    this.audioManager.playIncorrect();

    setTimeout(() => {
      this.cleanup();
      this.quiz.nextQuestion();
    }, 1500);
  }

  checkAnswer(selectedAnswer, clickedBtn) {
    if (this.answered) return;
    this.answered = true;
    this.stopTimer();

    const isCorrect = selectedAnswer === this.correctAnswer;

    if (isCorrect) {
      this.quiz.incrementScore();
      clickedBtn.classList.add('correct');
      this.audioManager.playCorrect();
    } else {
      clickedBtn.classList.add('incorrect');
      this.highlightAnswers(selectedAnswer);
      this.audioManager.playIncorrect();
    }

    setTimeout(() => {
      this.cleanup();
      this.quiz.nextQuestion();
    }, 1500);
  }

  highlightAnswers(selectedAnswer) {
    const buttons = document.querySelectorAll('.answer-btn');
    buttons.forEach((btn, idx) => {
      btn.classList.add('disabled');
      const ansText = this.allAnswers[idx];
      if (ansText === this.correctAnswer) {
        btn.classList.add('correct');
      }
    });
  }

  cleanup() {
    document.removeEventListener('keydown', this.handleKeyDown);
  }
}
