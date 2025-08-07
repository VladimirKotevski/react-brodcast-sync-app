'use client';

import React from 'react';
import {
  Box,
  Typography,
  List,
  Paper,
} from '@mui/material';
import useSession from '../../hooks/useSession';
import CustomButton from '../Buttons/CustomButton';
import ChatArea from '../Chat/ChatArea';

export function Chat() {
  const {
    users,
    messages,
    typingUsers,
    sendMessage,
    markTyping,
    userId,
    deleteMessage
  } = useSession();

  const getUsername = (uid: string): string => {
    const user = users?.find(u => u.userId.trim() === uid.trim());
    return user?.username || 'Unknown';
  };

  return (
    <Paper sx={{ p: 3 }} elevation={3}>
      <Typography variant="h5" gutterBottom>
        Chat
      </Typography>

      <List sx={{ maxHeight: 300, overflowY: 'auto', mb: 2 }}>
        {messages.map((msg) => (
          <Box
            key={msg.id}
            sx={{
              display: 'flex',
              justifyContent: msg.userId === userId ? 'flex-end' : 'flex-start',
            }}
          >
            <Box
              sx={{
                backgroundColor: msg.userId === userId ? '#DCF8C6' : '#FFF',
                p: 1,
                m: '4px 0',
                borderRadius: 2,
                width: '100%',
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  flexWrap: 'wrap',
                }}
              >
                <Box
                  sx={{
                    flex: '1 1 auto',
                    minWidth: 0,
                    pr: 1,
                    wordBreak: 'break-word',
                    width: {
                      xs: '65%', 
                      sm: '80%' 
                    }
                  }}
                >
                  <strong>{msg.userId === userId ? 'You' : msg.username}</strong>: {msg.text}
                </Box>
                {msg.userId === userId && (
                  <Box sx={{ flexShrink: 0 }}>
                    <CustomButton size="small" onClick={() => deleteMessage(msg.id)}>
                      Delete
                    </CustomButton>
                  </Box>
                )}
              </Box>
            </Box>
          </Box>
        ))}
      </List>

      <Box mb={1}>
        {Array.from(typingUsers)
          .filter(uid => uid !== userId)
          .map(uid => (
            <Typography key={uid} variant="caption" color="text.secondary">
              {getUsername(uid)} is typing...
            </Typography>
          ))}
      </Box>

      <ChatArea sendMessage={sendMessage} markTyping={markTyping} />
    </Paper>
  );
}