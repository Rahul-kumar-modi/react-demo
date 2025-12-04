// JSX.
// https://reactalt.org/ -- 14-Mar-2025.
// import 'react'; // v18.3.1 (was: 16.7.0)
// import 'react-dom';
// https://coreui.io/blog/how-to-set-focus-on-an-input-field-after-rendering-in-react/

const { forwardRef, useImperativeHandle } = window.React;

const VideoPullout = forwardRef(function VideoPullout (props, ref) {
  useImperativeHandle(ref, () => ({
    open
  }));

  function open () {
    console.debug('VideoPullout.open:');

    videoPullout().showModal();
  }

  function close (ev) {
    console.debug('VideoPullout.close:', ev);

    videoPullout().close();

    firePulloutClosedEvent();
  }

  function firePulloutClosedEvent () {
    window.dispatchEvent(new CustomEvent('pullout-closed'));
  }

  function videoPullout () {
    return document.querySelector('#videoPullout');
  }

  return (
    <dialog id='videoPullout'>
      <h2>Video pullout</h2>
      <button onClick={close}>Close</button>
    </dialog>
  );
});

window.VideoPullout = VideoPullout;
