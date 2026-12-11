import React from 'react';

export function SceneFallback({ image, label }: { image: string; label: string }) {
  return (
    <div className="flex h-full w-full items-center justify-center" role="img" aria-label={label}>
      <img
        src={`${import.meta.env.BASE_URL}${image}`}
        alt=""
        className="max-h-[45%] max-w-[55%] object-contain opacity-80"
      />
    </div>
  );
}

export class SceneErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
