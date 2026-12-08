export const requestRoutes = { miss: {from:'app',to:'database',then:'cache'}, hit:{from:'app',to:'cache',then:'app'} } as const;
