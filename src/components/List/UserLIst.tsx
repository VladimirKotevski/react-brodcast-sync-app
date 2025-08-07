'use client';

import React, { useEffect, useState } from 'react';
import { Box, List, ListItem, ListItemText, Typography, Avatar, Fade } from '@mui/material';
import useSession from '../../hooks/useSession';
import { User } from '@/src/interfaces/session/Session.type';

export function UserList() {
    const { users } = useSession();
    const [prevUserIds, setPrevUserIds] = useState<Set<string>>(new Set());

    const userList: User[] = Object.entries(users).map(([userId, data]) => ({
        userId,
        username: data.username || `User-${userId.slice(0, 5)}`,
        lastActive: data.lastActive,
        isConnected: data.isConnected ?? true,
    }));

    const currentUserIds = new Set(userList.map((user) => user.userId));
    const newUsers = Array.from(currentUserIds).filter((id) => !prevUserIds.has(id));
    const leftUsers = Array.from(prevUserIds).filter((id) => !currentUserIds.has(id));

    useEffect(() => {
        setPrevUserIds(currentUserIds);
    }, [users]);

    return (
        <Box sx={{ p: 2, maxWidth: 600, margin: 'auto' }}>
            <Typography variant="h6" gutterBottom>
                Users
            </Typography>

            <List>
                {userList.map((user) => {
                    const isNew = newUsers.includes(user.userId);
                    const isLeft = leftUsers.includes(user.userId);
                    const isOnline = user.isConnected;

                    return (
                        <Fade in key={user.userId}>
                            <ListItem
                                sx={{
                                    bgcolor: isNew ? '#e8f5e9' : 'transparent',
                                    opacity: isLeft ? 0.5 : 1,
                                }}
                            >
                                <Avatar
                                    sx={{
                                        mr: 2,
                                        bgcolor: isLeft ? 'error.main' : 'primary.main',
                                        position: 'relative',
                                    }}
                                >
                                    {user.username.charAt(0).toUpperCase()}
                                    <Box
                                        sx={{
                                            position: 'absolute',
                                            bottom: 0,
                                            right: 0,
                                            width: 12,
                                            height: 12,
                                            borderRadius: '50%',
                                            bgcolor: isOnline ? 'green' : 'gray',
                                            border: '2px solid white',
                                        }}
                                    />
                                </Avatar>

                                <ListItemText
                                    primary={
                                        <span style={{ color: isLeft ? 'red' : 'inherit' }}>
                                            {user.username} {isLeft ? '(left)' : ''}
                                        </span>
                                    }
                                    secondary={
                                        isOnline
                                            ? 'Online now'
                                            : `Last active: ${new Date(user.lastActive).toLocaleTimeString()}`
                                    }
                                />
                            </ListItem>
                        </Fade>
                    );
                })}
            </List>
        </Box>
    );
}