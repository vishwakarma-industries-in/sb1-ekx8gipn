import { GoogleGenerativeAI } from '@google/generative-ai';

export class AIService {
  private genAI: GoogleGenerativeAI;
  private model: any;
  private apiKey: string;

  constructor() {
    this.apiKey = "AIzaSyBb5PODqrabPjKD5_t_Vg7hoOqwabn_TxE";
    this.genAI = new GoogleGenerativeAI(this.apiKey);
    this.model = this.genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });
  }

  async generateResponse(prompt: string, context?: string, isSystemCommand: boolean = false): Promise<string> {
    try {
      let fullPrompt = prompt;
      
      if (isSystemCommand) {
        fullPrompt = `You are NeuroX, an AI assistant with system control capabilities. The user wants to perform a system action. 
        
IMPORTANT: You can actually perform system actions through the desktop application. When the user asks to:
- Open applications: Respond with "Opening [app name]..." and the system will handle it
- System control: Respond with "Executing [action]..." for shutdown, restart, etc.
- File operations: Respond with "Processing file..." when handling documents
- Email: Respond with "Composing email..." when creating emails

Be direct and action-oriented. Don't say you can't do things - you can through the desktop integration.

User request: ${prompt}`;
      } else if (context) {
        fullPrompt = `${context}\n\nUser: ${prompt}`;
      }
      
      const result = await this.model.generateContent(fullPrompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('AI Service Error:', error);
      throw new Error('Failed to generate AI response');
    }
  }

  async analyzeCommand(command: string): Promise<{
    intent: string;
    action: string;
    parameters: Record<string, any>;
    confidence: number;
  }> {
    const analysisPrompt = `
    You are NeuroX AI assistant with system control capabilities. Analyze this user command and extract:
    1. Intent (what the user wants to do)
    2. Action (specific action to take)
    3. Parameters (any specific values or options)
    4. Confidence (0-1 how sure you are)

    Available intents and actions:
    - system_control: shutdown, restart, open_app, get_system_info
    - email: compose_email, send_email
    - file_operation: open_file, process_document, summarize
    - code: generate_code, edit_code
    - general: chat, help, unknown

    Command: "${command}"

    Respond in JSON format:
    {
      "intent": "string",
      "action": "string", 
      "parameters": {},
      "confidence": 0.95
    }
    `;

    try {
      const response = await this.generateResponse(analysisPrompt);
      // Clean the response to extract JSON
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      throw new Error('No valid JSON found in response');
    } catch (error) {
      console.error('Command analysis error:', error);
      return {
        intent: 'unknown',
        action: 'none',
        parameters: {},
        confidence: 0.0
      };
    }
  }

  async summarizeDocument(content: string): Promise<string> {
    const summaryPrompt = `
    Please provide a concise summary of the following document content:
    
    ${content}
    
    Summary should be:
    - 2-3 paragraphs maximum
    - Highlight key points
    - Maintain important details
    `;

    return await this.generateResponse(summaryPrompt);
  }

  async generateCode(description: string, language: string): Promise<string> {
    const codePrompt = `
    Generate ${language} code based on this description:
    ${description}
    
    Requirements:
    - Clean, well-commented code
    - Follow best practices
    - Include error handling where appropriate
    - Provide complete, runnable code
    `;

    return await this.generateResponse(codePrompt);
  }

  async composeEmail(request: string): Promise<{
    subject: string;
    body: string;
    tone: string;
  }> {
    const emailPrompt = `
    Compose an email based on this request: "${request}"
    
    Respond in JSON format:
    {
      "subject": "Email subject line",
      "body": "Email body content",
      "tone": "professional|casual|formal"
    }
    `;

    try {
      const response = await this.generateResponse(emailPrompt);
      return JSON.parse(response);
    } catch (error) {
      return {
        subject: 'Generated Email',
        body: 'I apologize, but I encountered an error generating the email content.',
        tone: 'professional'
      };
    }
  }
}

export const aiService = new AIService();