const { customElements, HTMLElement } = window;

/**
 *
 * @customElement babel-script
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

  get #importIds () {
    return this.hasAttribute('imports') ? this.getAttribute('imports').split(/,[ ]*/) : [];
  }

  async connectedCallback () {
    this.setAttribute('hidden', '');
    this.attachShadow({ mode: 'open' });

    if (this.#withReact) {
      await this.#appendScript(this.#js.react);
      await this.#appendScript(this.#js.reactDOM);
    }
    const bl = await this.#appendScript(this.#js.babel);

    this.#setGlobalErrorHandler();

    const scriptEls = this.#importSources.map(async ({ id, src }) => await this.#fetchAndTransform(id, src));

    const innerScriptElem = await this.#babelTransformToScript(this.innerHTML);
    scriptEls.push(innerScriptElem);

    console.debug('Scripts:', scriptEls);

    Promise.all(scriptEls).then(SCR => SCR.forEach(el => this.shadowRoot.appendChild(el)));

    console.debug('babel-script:', this.#importSources, bl, bl.target.src, this);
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

  async #babelTransformToScript (inputCode) {
    this.#assertBabelEtc();
    const { Babel } = window;

    // var input = 'const getMessage = () => "Hello World";';
    const output = Babel.transform(inputCode, { presets: ['env', 'react'] }).code;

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

  get #importSources () {
    return this.#importIds.map((iid) => {
      const found = this.#importMap.find(([id, src]) => id === iid);
      return found ? { id: iid, src: found[1] } : { id: iid, src: null };
    });
  }

  get #importMap () {
    const elem = document.querySelector('script[ type = importmap ]');
    const data = elem ? JSON.parse(elem.textContent) : null;
    return data ? Object.entries(data.imports) : [];
  }

  async #fetchAndTransform (id, scriptUrl) {
    const resp = await fetch(scriptUrl);
    const code = resp.ok ? await resp.text() : null;
    const elem = code ? await this.#babelTransformToScript(code) : this.#fetchError(resp);
    elem.dataset.importId = id;
    return elem;
  }

  #fetchError (resp) {
    const elem = document.createElement('x-error');
    elem.setAttribute('http-status', resp.status);
    elem.setAttribute('url', resp.url);
    console.error('Error fetching:', resp.status, resp.url, elem);
    return elem;
  }

  #assertBabelEtc () {
    console.assert(window.React, 'Expecting React global.');
    console.assert(window.ReactDOM, 'Expecting ReactDOM global.');
    console.assert(window.Babel, 'Expecting Babel global.');
  }
}

export default function defineBabelScriptElement () {
  customElements.define('babel-script', BabelScriptElement);
}
