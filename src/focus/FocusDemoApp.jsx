// JSX.
// https://codepen.io/nfreear/pen/raeqVaV
// https://reactalt.org/ -- 14-Mar-2025.
// import 'react'; // v18.3.1 (was: 16.7.0)
// import 'react-dom';
// https://coreui.io/blog/how-to-set-focus-on-an-input-field-after-rendering-in-react/

const { VideoPullout } = window;
const { React, ReactDOM, alert } = window;
const { Fragment, useRef, useEffect, useState } = React;

console.debug('React:', React.version, React);
console.debug('ReactDOM:', ReactDOM);

const root = ReactDOM.createRoot(document.getElementById('reactApp'));

function FocusDemoApp () {
  const version = React.version;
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
    <Fragment>
      <p>React version: {version}</p>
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
    </Fragment>
  );
}

root.render(<FocusDemoApp />);
