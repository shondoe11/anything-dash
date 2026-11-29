import { Component } from 'react';
import PropTypes from 'prop-types';
import { Alert, Button } from 'react-bootstrap';

//& catches render errs in routed page so 1 broken widget shows message instead of blanking whole app
export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('render error:', error, info.componentStack);
  }

  componentDidUpdate(prevProps) {
    //~ clear err whn resetKey (route) changes so navigating away recovers
    if (this.state.error && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ error: null });
    }
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <Alert variant="danger" className="my-4">
        <Alert.Heading>Something went wrong</Alert.Heading>
        <p>This page hit an unexpected error. Try again, or use the navigation bar to open another section.</p>
        <Button variant="outline-danger" size="sm" onClick={() => this.setState({ error: null })}>
          Try again
        </Button>
      </Alert>
    );
  }
}

ErrorBoundary.propTypes = {
  children: PropTypes.node.isRequired,
  resetKey: PropTypes.string,
};
