export const isDemoMode = () => process.env.NEXT_PUBLIC_DEMO_MODE === "true";

export const isServerDemoMode = () =>
  process.env.DEMO_MODE === "true" ||
  process.env.NEXT_PUBLIC_DEMO_MODE === "true";
