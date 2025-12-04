const { VideoPullout } = window;
const { React, ReactDOM, alert } = window;
const { useRef, useEffect, useState } = React;

console.debug('React:', React.version, React);
console.debug('ReactDOM:', ReactDOM);

const rootElement = document.querySelector('react-root');
console.assert(rootElement, 'rootElement');
const root = ReactDOM.createRoot(rootElement);

/**
 * <FocusDemoApp> React Component (JSX).
 *
 * @see https://coreui.io/blog/how-to-set-focus-on-an-input-field-after-rendering-in-react/
 * @see https://reactalt.org/ -- 14-Mar-2025.
 */
function FocusDemoApp () {
  const { version } = React;
  const inputRef = useRef(null);
  const pulloutTriggerRef = useRef(null);
  const pulloutRef = useRef(null);
  const [pulloutOpen, setPulloutOpen] = useState(false);

  useEffect(() => {
    // inputRef.current.focus()
  }, []);

  window.addEventListener('pullout-closed', (ev) => {
    console.debug('pullout-closed event');
    manageFocus();

    setPulloutOpen(false);
  });

  /** Accessibility: manage keyboard focus.
   */
  function manageFocus () {
    if (pulloutOpen) {
      pulloutTriggerRef.current.focus();
    } else {
      inputRef.current.focus();
    }
  }

  function showVideoPullout (ev) {
    console.debug('showVideoPullout:', ev);

    pulloutRef.current.open();

    setPulloutOpen(true);
  }

  function brokenFocus () {
    alert('Broken focus ...');

    manageFocus();
  }

  return (
    <>
      <p>React version: <tt>{version}</tt></p>
      <p>
        <button onClick={brokenFocus}>Broken Focus</button>
      </p>
      <p>
        <button onClick={showVideoPullout} ref={pulloutTriggerRef}>Launch video</button>
      </p>
      <VideoPullout ref={pulloutRef} />
      <p>
        <input ref={inputRef} aria-label='Type here' placeholder='Type here' />
        <button>Send</button>
      </p>
    </>
  );
}

root.render(<FocusDemoApp />);
