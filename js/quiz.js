import { Question } from './question.js';

export class Quiz {
  constructor(questionsData, audioManager, onRestartCallback) {
    this.questionsData = questionsData;
    this.audioManager = audioManager;
    this.onRestart = onRestartCallback;
    
    this.score = 0;
    this.currentIndex = 0;
    this.currentQuestion = null;

    this.init();
  }

  init() {
    this.showScreen('quiz-screen');
    this.renderCurrentQuestion();
  }

  showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const target = document.getElementById(screenId);
    if (target) target.classList.add('active');
  }

  renderCurrentQuestion() {
    if (this.currentIndex < this.questionsData.length) {
      const qData = this.questionsData[this.currentIndex];
      this.currentQuestion = new Question(
        qData,
        this.currentIndex,
        this.questionsData.length,
        this,
        this.audioManager
      );
      this.currentQuestion.render();
    } else {
      this.endQuiz();
    }
  }

  incrementScore() {
    this.score++;
  }

  nextQuestion() {
    this.currentIndex++;
    this.renderCurrentQuestion();
  }

  endQuiz() {
    this.showScreen('results-screen');
    
    const finalScoreEl = document.getElementById('final-score');
    const totalScoreTextEl = document.getElementById('total-score-text');
    const resultTitleEl = document.getElementById('result-title');
    const resultPercentageEl = document.getElementById('result-percentage');

    const total = this.questionsData.length;
    const percentage = Math.round((this.score / total) * 100);

    finalScoreEl.textContent = this.score;
    totalScoreTextEl.textContent = `out of ${total}`;
    resultPercentageEl.textContent = `You scored ${percentage}%`;

    if (percentage >= 80) {
      resultTitleEl.textContent = '🎉 Mastermind Performance!';
      this.audioManager.playVictory();
    } else if (percentage >= 50) {
      resultTitleEl.textContent = '👏 Great Job!';
      this.audioManager.playVictory();
    } else {
      resultTitleEl.textContent = '💪 Keep Practicing!';
    }

    const restartBtn = document.getElementById('restart-btn');
    restartBtn.onclick = () => {
      if (this.onRestart) this.onRestart();
    };
  }
}
