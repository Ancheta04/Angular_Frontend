import { Component, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { ChatbotService } from './chatbot.service';

interface ChatMessage {
  sender: 'user' | 'bot';
  text: string;
}

@Component({
  selector: 'app-chatbot',
  templateUrl: './chatbot.component.html',
  styleUrls: ['./chatbot.component.css']
})
export class ChatbotComponent implements AfterViewChecked {

  userMessage = '';
  messages: ChatMessage[] = [
    { sender: 'bot', text: 'Hello! 🤖 How can I help you today?' }
  ];

  isLoading = false;

  @ViewChild('chatBody') chatBody!: ElementRef;

  constructor(private chatbotService: ChatbotService) {}

  ngAfterViewChecked(): void {
    this.scrollToBottom();
  }

  sendMessage(): void {
    if (!this.userMessage.trim() || this.isLoading) return;

    const text = this.userMessage.trim();

    // show user message
    this.messages.push({ sender: 'user', text });
    this.userMessage = '';
    this.isLoading = true;

    // call backend
    this.chatbotService.sendMessage(text).subscribe({
      next: (res) => {
        this.messages.push({
          sender: 'bot',
          text: res.reply
        });
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Chatbot error:', err);
        this.messages.push({
          sender: 'bot',
          text: '⚠️ Chatbot server error. Please try again.'
        });
        this.isLoading = false;
      }
    });
  }

  private scrollToBottom(): void {
    if (this.chatBody) {
      this.chatBody.nativeElement.scrollTop =
        this.chatBody.nativeElement.scrollHeight;
    }
  }
}
