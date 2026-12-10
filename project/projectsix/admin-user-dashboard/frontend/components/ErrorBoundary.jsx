import { Component } from "react";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);

    this.state = {
      hasError: false,
      error: null,
    };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error, errorInfo) {
    /*
     * In a production application this is where
     * we could send the error to an error-monitoring
     * service such as Sentry.
     */
    console.error("React Error Boundary:", error);

    console.error("Component Stack:", errorInfo.componentStack);
  }

  handleReload() {
    window.location.reload();
  }

  handleGoHome() {
    window.location.href = "/";
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "24px",
          }}
        >
          <div
            style={{
              maxWidth: "600px",
              textAlign: "center",
            }}
          >
            <h1>Something went wrong</h1>

            <p>An unexpected error occurred while rendering this page.</p>

            {import.meta.env.DEV && this.state.error && (
              <pre
                style={{
                  textAlign: "left",
                  overflow: "auto",
                  padding: "16px",
                }}
              >
                {this.state.error.message}
              </pre>
            )}

            <div>
              <button type="button" onClick={() => this.handleReload()}>
                Reload Page
              </button>

              <button type="button" onClick={() => this.handleGoHome()}>
                Go Home
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
