import React from 'react';
import {useEffect,useState} from 'react';
import {staticFile} from 'remotion';
export const FontGate:React.FC<React.PropsWithChildren>=({children})=>{
 const [ready,setReady]=useState(false); const [error,setError]=useState<string|null>(null);
 useEffect(()=>{let live=true;(async()=>{try{const faces=[new FontFace('Bricolage Grotesque',`url(${staticFile('commons/fonts/bricolage-grotesque-latin-600-normal.woff2')})`,{weight:'600'}),new FontFace('Bricolage Grotesque',`url(${staticFile('commons/fonts/bricolage-grotesque-latin-800-normal.woff2')})`,{weight:'800'}),new FontFace('JetBrains Mono',`url(${staticFile('commons/fonts/jetbrains-mono-latin-500-normal.woff2')})`,{weight:'500'}),new FontFace('JetBrains Mono',`url(${staticFile('commons/fonts/jetbrains-mono-latin-700-normal.woff2')})`,{weight:'700'})];for(const f of faces)document.fonts.add(await f.load());await document.fonts.ready;if(live)setReady(true)}catch(e){if(live)setError(String(e))}})();return()=>{live=false}},[]);
 if(error)throw new Error(`Required shared font failed: ${error}`); if(!ready)return null; return <>{children}</>;
};
