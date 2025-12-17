import React, { useState } from 'react';
import './Ai.css';

function parseContent(answer) {
  const bolded = answer.replace(/\*\*(.+?)\*\*/g, '<span class="bold">$1</span>');
  
  // Handle numbered lists - convert to clean bullet points
  if (/\d+\.\s/.test(answer)) {
    const lines = bolded.split('\n').filter(Boolean);
    return (
      <div className="clean-list">
        {lines.map((line, idx) => (
          <div key={idx} className="list-item">
            <span className="bullet-dot"></span>
            <span className="list-content" dangerouslySetInnerHTML={{__html: line.replace(/^\d+\.\s/, '')}} />
          </div>
        ))}
      </div>
    );
  }
  
  // Handle bullet lists
  if (/^[-*]\s/m.test(answer)) {
    const lines = bolded.split('\n').filter(line => /^[-*]\s/.test(line));
    return (
      <div className="clean-list">
        {lines.map((line, idx) => (
          <div key={idx} className="list-item">
            <span className="bullet-dot"></span>
            <span className="list-content" dangerouslySetInnerHTML={{__html: line.replace(/^[-*]\s/, '')}} />
          </div>
        ))}
      </div>
    );
  }
  
  return <div className="answer-text" dangerouslySetInnerHTML={{__html: bolded}} />;
}

function Ai() {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const askQuestion = async () => {
    if (!question.trim()) return;
    
    const questionMessage = {
      id: Date.now() + '-q',
      type: 'question',
      content: question,
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, questionMessage]);
    setLoading(true);
    
    try {
      const res = await fetch('http://localhost:5000/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question })
      });
      const data = await res.json();
      
      const answerMessage = {
        id: Date.now() + '-a',
        type: 'answer',
        content: data.answer,
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, answerMessage]);
    } catch (error) {
      const errorMessage = {
        id: Date.now() + '-e',
        type: 'answer',
        content: 'Error connecting to backend. Please check your connection and try again.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    }
    
    setLoading(false);
    setQuestion('');
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      askQuestion();
    }
  };

  const setSuggestion = (suggestion) => {
    setQuestion(suggestion);
  };

  return (
    <div className="ai-app">
      {/* Header */}
      <div className="header">
        <div className="header-content">
          <div className="logo-section">
            <div className="ai-logo">🤖</div>
            <h1 className="main-title">Ask Aura AI</h1>
          </div>
          <p className="subtitle">Get intelligent answers to your interview questions and professional inquiries</p>
        </div>
      </div>

      {/* Chat Container */}
      <div className="chat-container">
        <div className="chat-header">
          <div className="chat-title">
            <span className="bot-icon">🤖</span>
            AI Assistant
            <span className="status-badge">Online</span>
          </div>
        </div>
        
        {/* Messages */}
        <div className="messages-container">
          {messages.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🤖</div>
              <h3>Ready to help!</h3>
              <p>Ask me anything about interviews, career advice, or professional development.</p>
            </div>
          ) : (
            messages.map((message) => (
              <div key={message.id} className={`message ${message.type}`}>
                <div className="message-avatar">
                  {message.type === 'answer' ? '🤖' : '👤'}
                </div>
                <div className="message-content">
                  <div className="message-bubble">
                    {message.type === 'answer' ? parseContent(message.content) : message.content}
                  </div>
                  <div className="message-time">
                    {message.timestamp.toLocaleTimeString()}
                  </div>
                </div>
              </div>
            ))
          )}
          
          {loading && (
            <div className="message answer">
              <div className="message-avatar">🤖</div>
              <div className="message-content">
                <div className="message-bubble loading">
                  <div className="loading-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                  AI is thinking...
                </div>
              </div>
            </div>
          )}
        </div>
        
        {/* Input */}
        <div className="input-container">
          <div className="input-wrapper">
            <input
              className="question-input"
              type="text"
              value={question}
              onChange={e => setQuestion(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your question here..."
              disabled={loading}
            />
            <button 
              onClick={askQuestion} 
              className="send-btn" 
              disabled={loading || !question.trim()}
            >
              {loading ? '⏳' : '➤'}
            </button>
          </div>
          <p className="input-hint">Press Enter to send • Powered by Aura AI</p>
        </div>
      </div>
      
      {/* Quick suggestions */}
      <div className="suggestions">
        <p className="suggestions-title">Try asking about:</p>
        <div className="suggestions-buttons">
          {[
            "Interview preparation tips",
            "Common behavioral questions", 
            "Technical interview advice",
            "Salary negotiation strategies"
          ].map((suggestion) => (
            <button
              key={suggestion}
              className="suggestion-btn"
              onClick={() => setSuggestion(suggestion)}
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Ai;