import React from 'react';
import '@fontsource/bricolage-grotesque/600.css';
import '@fontsource/bricolage-grotesque/800.css';
import '@fontsource/jetbrains-mono/500.css';
import '@fontsource/jetbrains-mono/700.css';
export const SANS='Bricolage Grotesque';
export const MONO='JetBrains Mono';
export const FontGate:React.FC<React.PropsWithChildren> = ({children}) => <>{children}</>;
