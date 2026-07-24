import React from 'react';
import Card from './ui/Card.jsx';
import Button from './ui/Button.jsx';

// React error boundaries must be class components — there is no hook equivalent.
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('Unhandled UI error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <section className="mx-auto flex min-h-[calc(100vh-5rem)] items-center justify-center px-6 py-12 lg:px-8">
          <Card className="max-w-lg text-center">
            <p className="text-sm uppercase tracking-[0.3em] text-foreground-muted">500 error</p>
            <h1 className="mt-4 text-4xl font-semibold text-foreground">Something went wrong</h1>
            <p className="mt-4 text-sm leading-7 text-foreground-secondary">
              An unexpected error occurred while rendering this page. Try reloading, or head back home.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button onClick={() => window.location.reload()}>Reload page</Button>
              <Button variant="secondary" onClick={() => window.location.assign('/')}>
                Go home
              </Button>
            </div>
          </Card>
        </section>
      );
    }

    return this.props.children;
  }
}
