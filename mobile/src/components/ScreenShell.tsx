import React from 'react';
import { Platform, View, ViewProps } from 'react-native';

interface ScreenShellProps extends ViewProps {
  maxWidth?: number;
  children: React.ReactNode;
}

/**
 * Responsive container keeping phones edge-to-edge while centering content cleanly
 * on tablets and desktop browsers so cards/forms never stretch across 1280px+.
 */
export function ScreenShell({ maxWidth = 960, style, children, ...rest }: ScreenShellProps) {
  return (
    <View
      style={[
        {
          width: '100%',
          maxWidth: Platform.OS === 'web' ? maxWidth : undefined,
          alignSelf: 'center',
        },
        style,
      ]}
      {...rest}
    >
      {children}
    </View>
  );
}
