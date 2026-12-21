# Message Broker reel module

This source is integrated as an isolated composition in the parent Remotion
project. Its entry point is registered as `MessageBroker` (60 fps) and
`MessageBrokerPreview` (30 fps) in the parent `src/Root.tsx`.

The standalone package manifest, Remotion config, and root registration from
the delivery archive are intentionally not copied here; the parent project
provides those shared entry points and dependencies. Use the parent project's
`npm run studio`, `npm run subtitles:message-broker`,
`npm run render:message-broker:preview`, and
`npm run render:message-broker:master` commands.
