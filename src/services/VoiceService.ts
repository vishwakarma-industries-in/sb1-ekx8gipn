export class VoiceService {
  private recognition: any;
  private synthesis: SpeechSynthesis;
  private isListening: boolean = false;
  private hasPermission: boolean = false;
  private wakeWords: string[] = ['hey neurox', 'neurox', 'assistant'];

  constructor() {
    this.synthesis = window.speechSynthesis;
    this.initializeSpeechRecognition();
  }

  private initializeSpeechRecognition() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      this.recognition = new SpeechRecognition();
      
      this.recognition.continuous = true;
      this.recognition.interimResults = true;
      this.recognition.lang = 'en-US';

      this.recognition.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => result[0])
          .map((result: any) => result.transcript)
          .join('');

        if (event.results[event.results.length - 1].isFinal) {
          this.processVoiceCommand(transcript.toLowerCase().trim());
        }
      };

      this.recognition.onerror = (event: any) => {
        if (event.error === 'not-allowed') {
          console.warn('Microphone access denied. Please allow microphone permissions for this site.');
          this.hasPermission = false;
          // Dispatch event to notify UI about permission issue
          window.dispatchEvent(new CustomEvent('microphonePermissionDenied', {
            detail: { error: 'Microphone access denied. Please allow microphone permissions in your browser settings.' }
          }));
        } else {
          console.error('Speech recognition error:', event.error);
        }
        this.isListening = false;
      };

      this.recognition.onend = () => {
        if (this.isListening) {
          this.recognition.start(); // Restart if we're supposed to be listening
        }
      };
    }
  }

  startListening(): void {
    if (!this.isSupported()) {
      console.warn('Speech recognition not supported in this browser');
      return;
    }

    if (this.recognition && !this.isListening) {
      try {
        this.isListening = true;
        this.recognition.start();
        console.log('Voice recognition started');
      } catch (error) {
        console.error('Failed to start voice recognition:', error);
        this.isListening = false;
      }
    }
  }

  stopListening(): void {
    if (this.recognition && this.isListening) {
      this.isListening = false;
      this.recognition.stop();
      console.log('Voice recognition stopped');
    }
  }

  private processVoiceCommand(transcript: string): void {
    // Check for wake words
    const hasWakeWord = this.wakeWords.some(word => transcript.includes(word));
    
    if (hasWakeWord) {
      // Remove wake word and process command
      let command = transcript;
      this.wakeWords.forEach(word => {
        command = command.replace(word, '').trim();
      });

      if (command.length > 0) {
        // Dispatch voice command event
        window.dispatchEvent(new CustomEvent('voiceCommand', { 
          detail: { command, transcript } 
        }));
      }
    }
  }

  speak(text: string, options: { rate?: number; pitch?: number; volume?: number } = {}): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.synthesis) {
        reject(new Error('Speech synthesis not supported'));
        return;
      }

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = options.rate || 1;
      utterance.pitch = options.pitch || 1;
      utterance.volume = options.volume || 1;

      utterance.onend = () => resolve();
      utterance.onerror = (event) => reject(event);

      this.synthesis.speak(utterance);
    });
  }

  getAvailableVoices(): SpeechSynthesisVoice[] {
    return this.synthesis.getVoices();
  }

  isSupported(): boolean {
    return 'speechSynthesis' in window && 
           ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window);
  }

  async requestMicrophonePermission(): Promise<boolean> {
    try {
      if ('permissions' in navigator) {
        const permission = await navigator.permissions.query({ name: 'microphone' as PermissionName });
        this.hasPermission = permission.state === 'granted';
        return this.hasPermission;
      }
      return true; // Assume permission if API not available
    } catch (error) {
      console.warn('Could not check microphone permission:', error);
      return true;
    }
  }

  getPermissionStatus(): boolean {
    return this.hasPermission;
  }
}

export const voiceService = new VoiceService();