'use client';

import React, { useState } from 'react';
import CustomButton from '../Buttons/CustomButton';
import TextField from '@mui/material/TextField';

function ChatArea({ sendMessage, markTyping }: { sendMessage: (text: string, expiresInMs?: number) => void; markTyping: () => void }) {
  const [input, setInput] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);
    markTyping();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && input.trim() !== '') {
      sendMessage(input.trim());
      setInput('');
    }
  };

  const sendExpiringMessage = () => {
    if (input.trim() === '') return;
    sendMessage(input.trim(), 5000);
    setInput('');
  };

  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      <TextField
        value={input}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder="Type your message..."
        variant="outlined"
        size="small"
        style={{ flex: '0 0 80%' }}
      />
      <CustomButton onClick={sendExpiringMessage}
       style={{ flex: '0 0 20%' }}
       margin='0'
      >
        expiring message
      </CustomButton>
    </div>
  );
}

export default ChatArea;