import React from 'react'; export const GlowText:React.FC<React.PropsWithChildren>=({children})=><span style={{textShadow:'0 0 18px currentColor'}}>{children}</span>;
