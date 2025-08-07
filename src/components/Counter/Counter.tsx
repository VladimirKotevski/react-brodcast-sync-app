'use client';

import React from 'react';
import {Typography, Box, Paper } from '@mui/material';
import useSession from '../../hooks/useSession';
import CustomButton from '../Buttons/CustomButton';

export function CounterComponent() {
  const {
    counter,
    updateCounter,
  } = useSession();

  const value = typeof counter === 'number' ? counter : counter?.value ?? 0;
  const { updatedBy: lastUpdatedBy, updatedAt: lastUpdatedAt } = counter;

  return (
    <Paper elevation={3} sx={{ p: 2, width: '100%' }}>
      <Typography variant="h6" gutterBottom>
        Counter
      </Typography>
      <Typography variant="body1" gutterBottom>
        Value: {value}
      </Typography>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
        <CustomButton variant="contained" onClick={() => updateCounter(value + 1)}>
          +
        </CustomButton>
        <CustomButton variant="contained" onClick={() => updateCounter(value - 1)}>
          -
        </CustomButton>
      </Box>
      <Typography variant="caption" display="block">
        Last updated by: {lastUpdatedBy}
      </Typography>
      <Typography variant="caption" display="block">
        At: {lastUpdatedAt ? new Date(lastUpdatedAt).toLocaleString() : 'N/A'}
      </Typography>
    </Paper>
  );
}