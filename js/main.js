import { AudioManager } from './audio.js';
import { Settings } from './settings.js';

document.addEventListener('DOMContentLoaded', () => {
  const audioManager = new AudioManager();
  new Settings(audioManager);
});
