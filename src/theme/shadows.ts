import { Platform } from 'react-native';

export const shadow = (opacity = 0.15, radius = 8, y = 4): object =>
  Platform.OS === 'web'
    ? { boxShadow: `0px ${y}px ${radius * 2}px rgba(0,0,0,${opacity})` }
    : {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: y },
        shadowOpacity: opacity,
        shadowRadius: radius,
        elevation: radius,
      };
