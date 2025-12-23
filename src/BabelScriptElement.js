const { customElements, HTMLElement } = window;

/**
 * <babel-script>
 * - Supports JSX via Babel Standalone
 * - Supports React via `with-react`
 * - Supports import maps via `imports="a:b, c"`
 */
export class BabelScriptElement extends HTMLElement {

  /* CDN sources */
  get #js () {
    return {
      babel: 'https://unpkg.com/@babel/standalone@7.28.5/babel.min.js',
      react: 'https://unpkg.com/react@18.3.1/umd/react.development.js',
      reactDOM: 'https://unpkg.com/react-dom@18.3.1/umd/react-dom.development.js'
    };
  }

  get #withReact () {
    return this.hasAttribute('with-react');
  }

  /* Parse: imports="a:b, c" */
  get #importIds () {
    return this.hasAttribute('imports')
      ? this.getAttribute('imports').split(/,\s*/).filter(Boolean)
      : [];
  }

  /* Convert imports to ES module statements */
  #getImportStatements () {
    return this.#importIds.map(id => `import "${id}";`).join('\n');
  }

  async connectedCallback () {
    this.setAttribute('hidden', '');
    this.attachShadow({ mode: 'open' });

    // Load React globals if requested
    if (this.#withReact) {
      await this.#appendScript(this.#js.react);
      await this.#appendScript(this.#js.reactDOM);
    }

    // Load Babel
    await this.#appendScript(this.#js.babel);

    this.#setGlobalErrorHandler();
    this.#assertBabelEtc();

    // Combine imports + user code
    const finalCode = `
${this.#getImportStatements()}

${this.innerHTML}
`;

    // Transform & execute
    const scriptElem = await this.#babelTransformToScript(finalCode);
    this.shadowRoot.appendChild(scriptElem);
  }

  /* Append external script */
  #appendScript (src) {
    const scriptElem = document.createElement('script');
    scriptElem.src = src;

    return new Promise((resolve, reject) => {
      scriptElem.onload = resolve;
      scriptElem.onerror = reject;
      this.shadowRoot.appendChild(scriptElem);
    });
  }

  /* Babel transform JSX → JS */
  async #babelTransformToScript (inputCode) {
    const { Babel } = window;

    const output = Babel.transform(inputCode, {
      presets: ['env', 'react']
    }).code;

    const scriptElem = document.createElement('script');
    scriptElem.type = 'module';
    scriptElem.dataset.output = 'true';
    scriptElem.textContent = this.#wrapTryCatch(output);

    return scriptElem;
  }

  /* Safe execution */
  #wrapTryCatch (code) {
    return `"use strict";
try {
${code.replace(/^"use strict";\n/, '')}
} catch (ex) {
  window.__bse_error(ex);
  throw ex;
}`;
  }

  /* Error forwarding */
  #setGlobalErrorHandler () {
    window.__bse_error = (error) => {
      this.dispatchEvent(
        new CustomEvent('babel-script:error', {
          bubbles: true,
          detail: { error }
        })
      );
      console.error('babel-script error:', error);
    };
  }

  /* Sanity checks */
  #assertBabelEtc () {
    if (this.#withReact) {
      console.assert(window.React, 'React not loaded');
      console.assert(window.ReactDOM, 'ReactDOM not loaded');
    }
    console.assert(window.Babel, 'Babel not loaded');
  }
}

/* Register element */
export default function defineBabelScriptElement () {
  customElements.define('babel-script', BabelScriptElement);
}
