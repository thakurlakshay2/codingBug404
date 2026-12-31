import React, {useEffect, useLayoutEffect, useRef, useState} from "react";
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import * as THREE from "three";
import "@fontsource/poppins/800.css";
import {createPost} from "./post";
import STAGE from "./worlds/stage";
import timeline from "./reel/timeline.json";
import sims from "./reel/sims.json";

function build(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(1080, 1920, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const width = Math.round(1080 * window.devicePixelRatio);
  const height = Math.round(1920 * window.devicePixelRatio);
  const post = createPost(renderer, width, height);
  const worlds: Record<string, unknown> = {};

  return (time: number) => {
    const shot =
      timeline.shots.find((item) => time < item.t1) ??
      timeline.shots[timeline.shots.length - 1];
    const worldName = shot.world;
    worlds[worldName] ??= STAGE[worldName].create(
      renderer,
      {
        W: width,
        H: height,
        depth: post.depth,
        sim: (sims as Record<string, unknown>)[worldName],
      },
    );

    let shock = 0;
    let impact = 0;
    let flip = 0;
    for (const impactTime of timeline.impacts) {
      const distance = time - impactTime;
      if (distance >= -0.001) {
        shock += Math.exp(-Math.max(0, distance) * 6);
      }
      if (distance >= -0.001 && distance < 0.099) {
        impact = 1;
        flip = distance >= 0.032 && distance < 0.065 ? 1 : 0;
      }
    }

    const view = (worlds[worldName] as (time: number, marks: unknown, shock: number) => {
      scene: THREE.Scene;
      cam: THREE.Camera;
      vol: THREE.Texture | null;
    })(time - shot.t0, shot.marks, shock);

    post.render(view.scene, view.cam, {
      vol: view.vol,
      fx: {shock, impact, flip},
      t: time,
    });
  };
}

const Caption: React.FC<{time: number}> = ({time}) => {
  const line = timeline.lines.find(
    (item) => time >= item.t0 && time < item.t1,
  );
  const baseStyle: React.CSSProperties = {
    position: "absolute",
    left: 70,
    right: 130,
    textAlign: "center",
    fontFamily: 'Poppins, "Noto Sans", sans-serif',
    fontWeight: 800,
  };

  return (
    <>
      <div
        style={{
          ...baseStyle,
          top: 170,
          fontSize: 46,
          color: "#fff",
        }}
      >
        <span
          style={{
            background: "rgba(0,0,0,.55)",
            padding: "12px 30px",
            borderRadius: 40,
          }}
        >
          {timeline.topic}
        </span>
      </div>
      {line && (
        <div
          style={{
            ...baseStyle,
            top: 1300,
            fontSize: 66,
            lineHeight: 1.3,
            textShadow: "0 4px 18px #000, 0 0 4px #000",
          }}
        >
          {line.words.map((word, index) => (
            <span
              key={index}
              style={{
                color:
                  time >= word.t0 && time < word.t1
                    ? "#ffd24a"
                    : word.hl
                      ? "#7fe7ff"
                      : "#fff",
              }}
            >
              {word.text}{" "}
            </span>
          ))}
        </div>
      )}
    </>
  );
};

export const AIChild: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef<((time: number) => void) | null>(null);
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("AI Child font"));

  useEffect(() => {
    document.fonts
      .load("800 60px Poppins")
      .finally(() => {
        setReady(true);
        continueRender(handle);
      });
  }, [handle]);

  useLayoutEffect(() => {
    if (!ready || !canvasRef.current) {
      return;
    }
    drawRef.current ??= build(canvasRef.current);
    drawRef.current(frame / fps);
  }, [frame, fps, ready]);

  return (
    <AbsoluteFill>
      <canvas ref={canvasRef} style={{width: 1080, height: 1920}} />
      <Caption time={frame / fps} />
    </AbsoluteFill>
  );
};
