import React, { useState } from 'react';
import AccordionItem from './AccordionItem';
import type { Assessment } from '../types';

interface QuestionnaireProps {
    onComplete: (assessment: Assessment) => void;
}

const questions = {
    habits: [
        { id: 'track_expenses', text: 'Você acompanha seus ganhos e gastos mensais?', options: ['Sempre', 'Às vezes', 'Nunca'], points: [2, 1, 0], feedback: 'Acompanhar seus ganhos e gastos é o primeiro passo para ter controle sobre seu dinheiro.' },
        { id: 'budget', text: 'Você possui um orçamento mensal?', options: ['Sim', 'Não'], points: [2, 0], feedback: 'Criar um orçamento ajuda a garantir que seu dinheiro está indo para onde você mais precisa.' },
        { id: 'savings', text: 'Você consegue guardar uma parte do seu dinheiro todo mês?', options: ['Sim, consistentemente', 'Sim, mas nem sempre', 'Não'], points: [2, 1, 0], feedback: 'Desenvolver o hábito de poupar é crucial para alcançar metas e ter segurança.' },
    ],
    consumption: [
        { id: 'impulse', text: 'Com que frequência você faz compras por impulso?', options: ['Raramente/Nunca', 'Ocasionalmente', 'Frequentemente'], points: [2, 1, 0], feedback: 'Controlar compras por impulso libera mais dinheiro para seus objetivos.' },
        { id: 'compare_prices', text: 'Você costuma pesquisar preços antes de uma compra importante?', options: ['Sempre', 'Às vezes', 'Nunca'], points: [2, 1, 0], feedback: 'Pesquisar preços pode gerar uma economia significativa a longo prazo.' },
        { id: 'credit_card', text: 'Você possui dívidas no cartão de crédito?', options: ['Não', 'Sim, mas estou pagando', 'Sim, e está aumentando'], points: [2, 1, 0], feedback: 'Entender e quitar dívidas de juros altos, como as do cartão, é uma prioridade.' },
    ],
    financial_life: [
        { id: 'emergency_fund', text: 'Você tem uma reserva de emergência (equivalente a 3-6 meses de seus custos)?', options: ['Sim, completa', 'Tenho um pouco guardado', 'Não tenho'], points: [2, 1, 0], feedback: 'A reserva de emergência te protege de imprevistos sem precisar se endividar.' },
        { id: 'investments', text: 'Você investe seu dinheiro?', options: ['Sim, regularmente', 'Tenho alguns investimentos', 'Não'], points: [2, 1, 0], feedback: 'Investir é o que fará seu dinheiro trabalhar para você e crescer ao longo do tempo.' },
    ],
};

const allQuestions = [...questions.habits, ...questions.consumption, ...questions.financial_life];
const MAX_SCORE = allQuestions.reduce((sum, q) => sum + Math.max(...q.points), 0);

const Questionnaire: React.FC<QuestionnaireProps> = ({ onComplete }) => {
    const [openAccordion, setOpenAccordion] = useState<string | null>('habits');
    const [answers, setAnswers] = useState<Record<string, string>>({});

    const handleToggle = (id: string) => {
        setOpenAccordion(openAccordion === id ? null : id);
    };

    const handleAnswerChange = (questionId: string, value: string) => {
        setAnswers(prev => ({ ...prev, [questionId]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        let score = 0;
        const feedback: string[] = [];

        for(const q of allQuestions) {
            const answer = answers[q.id];
            if(answer) {
                const answerIndex = q.options.indexOf(answer);
                if (answerIndex !== -1) {
                    const points = q.points[answerIndex];
                    score += points;
                    if (points < Math.max(...q.points)) { // Add feedback for non-optimal answers
                        feedback.push(q.feedback);
                    }
                }
            } else {
                 feedback.push(q.feedback);
            }
        }
        
        const finalGoal = answers['final_goal'] || 'Não especificado';

        const emailBody = `
Respostas do Questionário Financeiro:

**Hábitos**
${questions.habits.map(q => `- ${q.text}: ${answers[q.id] || 'Não respondido'}`).join('\n')}

**Consumo**
${questions.consumption.map(q => `- ${q.text}: ${answers[q.id] || 'Não respondido'}`).join('\n')}

**Vida Financeira**
${questions.financial_life.map(q => `- ${q.text}: ${answers[q.id] || 'Não respondido'}`).join('\n')}

**Meta Principal**
- ${finalGoal}
        `.trim().replace(/\n/g, '%0D%0A').replace(/ /g, '%20');

        const mailtoLink = `mailto:Simi.maceno@gmail.com?subject=Respostas%20do%20Questionário%20Financeiro&body=${emailBody}`;
        window.open(mailtoLink, '_blank');

        onComplete({ score: (score / MAX_SCORE) * 100, feedback });
    };

    const isFormComplete = allQuestions.every(q => !!answers[q.id]) && !!answers.final_goal?.trim();

    const renderQuestion = (q: typeof allQuestions[0]) => (
        <div key={q.id} className="mb-6">
            <p className="block text-slate-800 mb-3 font-medium">{q.text}</p>
            <div className="space-y-2">
                {q.options.map((opt: string) => (
                    <label key={opt} htmlFor={`${q.id}-${opt}`} className="flex items-center cursor-pointer p-2 rounded-lg hover:bg-slate-200/60 transition-colors duration-150 border border-transparent has-[:checked]:bg-blue-50 has-[:checked]:border-blue-300">
                        <input 
                            type="radio" 
                            id={`${q.id}-${opt}`} 
                            name={q.id} 
                            value={opt} 
                            onChange={e => handleAnswerChange(q.id, e.target.value)} 
                            required 
                            className="h-4 w-4 mr-3 text-blue-600 border-gray-300 focus:ring-blue-500 focus:ring-2"
                        />
                        <span className="text-slate-800">{opt}</span>
                    </label>
                ))}
            </div>
        </div>
    );

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
             <p className="text-slate-700 mb-6">Para começar, preciso entender um pouco sobre sua vida financeira. Por favor, responda às perguntas abaixo. Suas respostas nos ajudarão a traçar o melhor caminho para você!</p>
            <AccordionItem title="1. Hábitos Financeiros" isOpen={openAccordion === 'habits'} onToggle={() => handleToggle('habits')}>
                {questions.habits.map(renderQuestion)}
            </AccordionItem>
            <AccordionItem title="2. Consumo" isOpen={openAccordion === 'consumption'} onToggle={() => handleToggle('consumption')}>
                 {questions.consumption.map(renderQuestion)}
            </AccordionItem>
            <AccordionItem title="3. Vida Financeira e Metas" isOpen={openAccordion === 'financial_life'} onToggle={() => handleToggle('financial_life')}>
                 {questions.financial_life.map(renderQuestion)}
                 <div className="mt-6">
                    <label htmlFor="final_goal" className="block text-slate-800 mb-2 font-medium">Qual é a sua principal meta financeira que você gostaria de alcançar?</label>
                    <textarea 
                        id="final_goal" 
                        name="final_goal" 
                        rows={3} 
                        className="w-full p-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none mt-1"
                        placeholder="Ex: Comprar uma casa, fazer uma viagem, me aposentar, etc."
                        onChange={e => handleAnswerChange('final_goal', e.target.value)}
                        required
                    />
                </div>
            </AccordionItem>

            <button
                type="submit"
                className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors"
                disabled={!isFormComplete}
                >
                Enviar Respostas e Ver Minha Análise
            </button>
        </form>
    );
};

export default Questionnaire;