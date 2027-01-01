import React from 'react';
import Svg, { Path, Rect } from 'react-native-svg';

interface SignalGProps {
  size?: number;
}

/** GIGMASTA Signal G mark with stage-gold and coral performance accents. */
export function SignalGLogo({ size = 36 }: SignalGProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <Rect x={6} y={25} width={4} height={14} rx={2} fill="#E45B55" />
      <Rect x={12} y={19} width={4} height={26} rx={2} fill="#F0B44C" />
      <Rect x={18} y={23} width={4} height={18} rx={2} fill="#19A89D" />
      <Path
        d="M24 20.5C27.4 15.2 33.4 12 40.2 12C46.5 12 52 14.8 55.4 19.3L48.1 24.4C46.2 21.8 43.3 20.3 40 20.3C34.2 20.3 29.8 24.6 29.8 32C29.8 39.4 34.2 43.7 40.2 43.7C44.9 43.7 48.6 41.3 49.7 37.3H40V29.8H58.2V33C58.2 44.5 50.8 52 40 52C32.4 52 26 48 22.8 41.8"
        fill="#151A20"
      />
      <Path d="M28 24.5L40 32L28 39.5V24.5Z" fill="#F0B44C" />
    </Svg>
  );
}
