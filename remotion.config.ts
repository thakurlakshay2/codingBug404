import { resolve } from "node:path";
import { Config } from "@remotion/cli/config";

// Three.js needs the ANGLE renderer. If a render comes out black on some machine,
// try: Config.setChromiumOpenGlRenderer('swangle');
Config.setChromiumOpenGlRenderer("angle");
Config.setOverwriteOutput(true);
Config.setVideoImageFormat("jpeg");
Config.setPixelFormat("yuv420p");
Config.setCrf(18);
Config.setJpegQuality(92);
Config.overrideWebpackConfig((currentConfiguration) => ({
  ...currentConfiguration,
  resolve: {
    ...currentConfiguration.resolve,
    alias: {
      ...currentConfiguration.resolve?.alias,
      "@commons": resolve("commons/src"),
      "@projects": resolve("src"),
    },
  },
}));
