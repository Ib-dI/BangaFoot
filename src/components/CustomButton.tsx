// Créez un composant CustomButton.js
import React from 'react';
import { Pressable, Text } from 'react-native';

const CustomButton = ({ 
  children, 
  onPress, 
  className = '', 
  textClassName = '',
  disabled = false 
}) => {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      className={`
        active:opacity-70 
        disabled:opacity-50
        ${className}
      `}
      style={({ pressed }) => ({
        opacity: pressed ? 0.7 : 1,
      })}
    >
      {typeof children === 'string' ? (
        <Text className={textClassName}>{children}</Text>
      ) : (
        children
      )}
    </Pressable>
  );
};

export default CustomButton;