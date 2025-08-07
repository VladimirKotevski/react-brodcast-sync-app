import React from 'react';
import { Button, ButtonProps } from '@mui/material';

interface CustomButtonProps extends Omit<ButtonProps, 'color'> {
  color?: string;
  hoverColor?: string;
  borderRadius?: string;
  textColor?: string;
  padding?: string;
  border?: string;
  fontSize?: string;
  boxShadow?: string;
  lineHeight?: string;
  gap?: string;
  margin?: string;
  fontWeight?: string;
}


const CustomButton: React.FC<CustomButtonProps> = ({
  color = '#4811BC',
  hoverColor = '#4f2d99',
  borderRadius = '24px',
  textColor = '#fff',
  padding = '8px',
  border = 'none',
  fontSize = '12px',
  margin = '0 16px',
  boxShadow,
  lineHeight,
  gap,
  fontWeight,
  children,
  ...props
}) => {
  return (
    <Button
      sx={{
        backgroundColor: color,
        color: textColor,
        borderRadius: borderRadius,
        fontSize: fontSize,
        padding: padding,
        border: border,
        boxShadow: boxShadow,
        lineHeight: lineHeight,
        gap: gap,
        margin: margin,
        fontWeight: fontWeight,
        '&:hover': {
          backgroundColor: hoverColor,
        },
        '@media (max-width:475px)': {
          fontSize: '10px',
          padding: '3px 10px'
        },
      }}
      {...props}
    >
      {children}
    </Button>
  );
};

export default CustomButton;