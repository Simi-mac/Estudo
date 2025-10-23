import React, { useState, useRef, useEffect } from 'react';
import type { ChatMessage } from './types';
import { getFinancialAdvice } from './services/geminiService';
import ChatBubble from './components/ChatBubble';
import InputField from './components/InputField';
import LoadingSpinner from './components/LoadingSpinner';
import Questionnaire from './components/Questionnaire';
import type { Assessment } from './types';

const App: React.FC = () => {
  const [showQuestionnaire, setShowQuestionnaire] = useState(true);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [userInput, setUserInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatHistory]);
  
  const handleQuestionnaireComplete = (assessment: Assessment) => {
    const { score, feedback } = assessment;
    let scoreFeedback = '';
    if (score < 40) {
      scoreFeedback = 'Este é um ponto de partida. Não se preocupe, com foco e os hábitos certos, você pode melhorar muito sua situação!';
    } else if (score < 75) {
      scoreFeedback = 'Você já tem uma base! Com alguns ajustes, sua saúde financeira pode ficar ainda mais forte.';
    } else {
      scoreFeedback = 'Parabéns, você está no caminho certo! Continue assim e explore maneiras de otimizar ainda mais suas finanças.';
    }

    const initialMessage = `
Olá! Obrigado por responder.

**Sua pontuação de saúde financeira é de ${score.toFixed(0)}%.**

${scoreFeedback}

**Aqui estão alguns pontos que podemos melhorar juntos:**
${feedback.map(item => `- ${item}`).join('\n')}

Vamos começar? Me faça uma pergunta sobre um desses tópicos ou qualquer outra dúvida que você tenha!
    `;

    setChatHistory([{ role: 'model', text: initialMessage.trim() }]);
    setShowQuestionnaire(false);
  };


  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim() || isLoading) return;

    const userMessage: ChatMessage = { role: 'user', text: userInput };
    setChatHistory((prev) => [...prev, userMessage]);
    setUserInput('');
    setIsLoading(true);

    try {
      const responseText = await getFinancialAdvice(userInput);
      const modelMessage: ChatMessage = { role: 'model', text: responseText };
      setChatHistory((prev) => [...prev, modelMessage]);
    } catch (error) {
      console.error('Error fetching financial advice:', error);
      const errorMessage: ChatMessage = {
        role: 'model',
        text: 'Desculpe, ocorreu um erro ao processar sua solicitação. Por favor, tente novamente mais tarde.',
      };
      setChatHistory((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  if (showQuestionnaire) {
     return (
        <div className="flex flex-col h-screen bg-slate-100 font-sans">
            <header className="bg-slate-800 text-white p-4 shadow-md">
                <div className="container mx-auto max-w-4xl">
                <h1 className="text-2xl font-bold flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 mr-3 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M8.433 7.418c.158-.103.346-.195.574-.277.228-.082.48-.124.74-.124.26 0 .512.042.74.124.228.082.416.174.574.277a1.53 1.53 0 01.574.545c.158.21.237.45.237.712 0 .262-.079.504-.237.712a1.53 1.53 0 01-.574.545c-.158.103-.346.195-.574.277-.228.082-.48.124-.74.124a1.74 1.74 0 01-.74-.124c-.228-.082-.416-.174-.574-.277a1.53 1.53 0 01-.574-.545c-.158-.21-.237-.45-.237-.712 0-.262.079.504.237.712a1.53 1.53 0 01.574-.545zM10 18a8 8 0 100-16 8 8 0 000 16z" />
                    </svg>
                    Diagnóstico Financeiro Inicial
                </h1>
                </div>
            </header>
            <main className="flex-grow p-4 overflow-y-auto container mx-auto max-w-4xl">
                <Questionnaire onComplete={handleQuestionnaireComplete} />
            </main>
        </div>
     );
  }

  return (
    <div className="flex flex-col h-screen bg-slate-100 font-sans">
      <header className="bg-slate-800 text-white p-4 shadow-md">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-2xl font-bold flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 mr-3 text-green-400" viewBox="0 0 20 20" fill="currentColor">
              <path d="M8.433 7.418c.158-.103.346-.195.574-.277.228-.082.48-.124.74-.124.26 0 .512.042.74.124.228.082.416.174.574.277a1.53 1.53 0 01.574.545c.158.21.237.45.237.712 0 .262-.079.504-.237.712a1.53 1.53 0 01-.574.545c-.158.103-.346.195-.574.277-.228.082-.48.124-.74.124a1.74 1.74 0 01-.74-.124c-.228-.082-.416-.174-.574-.277a1.53 1.53 0 01-.574-.545c-.158-.21-.237-.45-.237-.712 0-.262.079.504.237-.712a1.53 1.53 0 01.574-.545zM10 18a8 8 0 100-16 8 8 0 000 16z" />
            </svg>
            Educação Financeira para Iniciantes
          </h1>
        </div>
      </header>
      <main ref={chatContainerRef} className="flex-grow p-4 overflow-y-auto container mx-auto max-w-4xl">
        <div className="space-y-4">
          {chatHistory.map((msg, index) => (
            <ChatBubble key={index} message={msg.text} role={msg.role} />
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="flex items-center space-x-2 bg-gray-200 text-gray-800 rounded-lg p-3 max-w-prose">
                <LoadingSpinner />
                <span>Pensando...</span>
              </div>
            </div>
          )}
        </div>
      </main>
      <footer className="bg-white border-t border-slate-200 p-4">
        <div className="container mx-auto max-w-4xl">
          <InputField
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            onSubmit={handleSendMessage}
            isLoading={isLoading}
          />
        </div>
      </footer>
    </div>
  );
};

export default App;