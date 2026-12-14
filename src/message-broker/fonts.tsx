import React, {useEffect, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';

// Fonts ship inside public/fonts, so nothing needs to be installed on the computer.
const FACES: [string, string, string][] = [
  ['Bricolage Grotesque', '600', 'bricolage-grotesque-latin-600-normal.woff2'],
  ['Bricolage Grotesque', '800', 'bricolage-grotesque-latin-800-normal.woff2'],
  ['JetBrains Mono', '500', 'jetbrains-mono-latin-500-normal.woff2'],
  ['JetBrains Mono', '700', 'jetbrains-mono-latin-700-normal.woff2'],
];

export const SANS = '"Bricolage Grotesque", "Segoe UI", system-ui, sans-serif';
export const MONO = '"JetBrains Mono", Menlo, ui-monospace, monospace';

export const FontGate: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender('Loading fonts'));

  useEffect(() => {
    Promise.all(
      FACES.map(async ([family, weight, file]) => {
        const face = new FontFace(family, `url(${staticFile('message-broker/fonts/' + file)})`, {weight});
        await face.load();
        document.fonts.add(face);
      }),
    )
      .catch((e) => console.error('Font load failed, using fallbacks', e))
      .finally(() => {
        setReady(true);
        continueRender(handle);
      });
  }, [handle]);

  return ready ? <>{children}</> : null;
};
