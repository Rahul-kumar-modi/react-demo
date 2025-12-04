const { forwardRef, useImperativeHandle } = window.React;

/**
 * <VideoPullout> React Component (JSX).
 *
 * @see https://reactalt.org/ -- 14-Mar-2025.
 */
const VideoPullout = forwardRef(function VideoPullout (props, ref) {
  useImperativeHandle(ref, () => ({
    open, close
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

  /** Dispatch event on window - a non-React practice!
   */
  function firePulloutClosedEvent () {
    window.dispatchEvent(new CustomEvent('pullout-closed'));
  }

  function videoPullout () {
    return document.querySelector('#videoPullout');
  }

  /* Native HTML <dialog> - built-in accessibility is overridden by React focus management.
  */
  return (
    <dialog id='videoPullout'>
      <h2>Video pullout</h2>
      <button onClick={close}>Close</button>
    </dialog>
  );
});

window.VideoPullout = VideoPullout;
