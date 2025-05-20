
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Users } from 'lucide-react';

const GameChat: React.FC = () => {
  const [messages, setMessages] = useState<{sender: string; text: string; timestamp: Date}[]>([
    {
      sender: 'System',
      text: 'Welcome to Tactical Control!',
      timestamp: new Date()
    },
    {
      sender: 'System',
      text: 'Game started. Good luck!',
      timestamp: new Date()
    }
  ]);
  const [newMessage, setNewMessage] = useState('');
  
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim()) {
      setMessages([
        ...messages, 
        {
          sender: 'Player 1',
          text: newMessage,
          timestamp: new Date()
        }
      ]);
      setNewMessage('');
    }
  };
  
  return (
    <div className="flex flex-col h-full bg-game-dark-charcoal rounded-md">
      <div className="p-2 border-b border-game-neutral flex items-center">
        <Users size={16} className="mr-2" />
        <span className="font-bold">Game Chat</span>
      </div>
      
      <div className="flex-1 p-2 overflow-y-auto space-y-2">
        {messages.map((msg, index) => (
          <div key={index} className="text-sm">
            <span className={`font-bold ${msg.sender === 'System' ? 'text-game-accent' : 'text-game-light'}`}>
              {msg.sender}:
            </span>{' '}
            <span className="text-game-light">{msg.text}</span>
            <span className="text-xs text-game-neutral ml-2">
              {msg.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
            </span>
          </div>
        ))}
      </div>
      
      <form onSubmit={handleSendMessage} className="p-2 flex items-center border-t border-game-neutral">
        <Input 
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type a message..."
          className="bg-game-dark text-game-light border-game-neutral"
        />
        <Button 
          type="submit" 
          variant="ghost" 
          className="ml-2 bg-game-accent text-white hover:bg-game-accent-light"
        >
          Send
        </Button>
      </form>
    </div>
  );
};

export default GameChat;
