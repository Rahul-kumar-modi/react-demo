const { customElements, HTMLElement } = window;

/**
 *
 * @see https://babeljs.io/docs/babel-standalone
 * @see https://codepen.io/nfreear/pen/pvopJmj
 */
export class BabelScriptElement extends HTMLElement {
  get #js () {
    return {
      babel: 'https://unpkg.com/@babel/standalone@7.28.5/babel.min.js',
      react: 'https://unpkg.com/react@18.3.1/umd/react.development.js',
      reactDOM: 'https://unpkg.com/react-dom@18.3.1/umd/react-dom.development.js'
    };
  }

  get #withReact () { return this.hasAttribute('with-react'); }

  async connectedCallback () {
    this.setAttribute('hidden', '');
    this.attachShadow({ mode: 'open' });

    if (this.#withReact) {
      await this.#appendScript(this.#js.react);
      await this.#appendScript(this.#js.reactDOM);
    }
    const bl = await this.#appendScript(this.#js.babel);

    this.#setGlobalErrorHandler();

    const outputScript = this.#babelTransformToScript();
    this.shadowRoot.appendChild(outputScript);

    console.debug('babel-script:', bl, bl.target.src, this);
  }

  #appendScript (src) {
    const scriptElem = document.createElement('script');
    return new Promise((resolve, reject) => {
      scriptElem.src = src;
      scriptElem.onerror = (ev) => reject(ev);
      scriptElem.onload = (ev) => resolve(ev);
      this.shadowRoot.appendChild(scriptElem);
    });
  }

  #babelTransformToScript () {
    console.assert(window.React, 'Expecting React global.');
    console.assert(window.ReactDOM, 'Expecting ReactDOM global.');
    console.assert(window.Babel, 'Expecting Babel global.');
    const { Babel } = window;

    // var input = 'const getMessage = () => "Hello World";';
    const output = Babel.transform(this.innerHTML, { presets: ['env', 'react'] }).code;

    const scriptElem = document.createElement('script');
    scriptElem.type = 'module';
    scriptElem.dataset.output = true;
    scriptElem.textContent = this.#wrapTryCatch(output);
    return scriptElem;
  }

  #wrapTryCatch (code) {
    return `"use strict";
  try {
    ${code.replace(/^"use strict";\n/, '')}
  } catch (ex) {
    window.__bse_error(ex);
    throw ex;
  }`;
  }

  #setGlobalErrorHandler () {
    window.__bse_error = (error) => {
      const event = new CustomEvent('babel-script:error', {
        bubbles: true,
        detail: { error }
      });
      console.warn('Error event:', event);
    };
  }
}

export default function defineBabelScriptElement () {
  customElements.define('babel-script', BabelScriptElement);
}
