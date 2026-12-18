/* Introducción panorámica y entrada al renderizador WebGL local. */
(() => {
  const $ = (s) => document.querySelector(s);
  window.ParapetSound = (name, ...args) => { try { Aud.play(name, ...args); } catch (_) {} };
  window.ParapetGoNext = () => Flow.go(3, 'fog');

  E.Scenes[12] = {
    canvas: false,
    enter() {
      Voces68.say(["s12_0006", "s12_0007", "s12_0008", "s12_0009"]);
      for(const im of document.querySelectorAll('#s12 img[data-src]'))if(!im.getAttribute('src'))im.src=im.dataset.src;
      const button = $('#parapetStart');
      if (!button) return;
      // El botón queda activo desde que aparece la panorámica. Si se toca
      // durante el fundido de salida, la acción queda en cola hasta que Flow
      // termine la transición, en lugar de descartarse como un toque fallido.
      let requested = false;
      button.disabled = false;
      button.onclick = async () => {
        if (requested) return;
        requested = true;
        button.disabled = true;
        const buttonLabel = button.querySelector('b');
        const originalLabel = buttonLabel?.textContent || 'Comenzar el cruce';
        if (buttonLabel) buttonLabel.textContent = 'MANTENÉ EL CELULAR VERTICAL';
        // En iOS la lectura del giroscopio requiere permiso dentro del toque real.
        // La espera también permite promediar lecturas con el teléfono vertical.
        try { await window.Parapet3D?.enableTilt?.(); } catch (_) {}
        if (buttonLabel) buttonLabel.textContent = originalLabel;
        const startWhenReady = () => {
          if (Flow.cur() !== 12 || !button.isConnected) return;
          if (Flow.busy()) {
            window.setTimeout(startWhenReady, 60);
            return;
          }
          Flow.go(2, 'fog', () => {});
        };
        startWhenReady();
      };
    },leave(){for(const im of document.querySelectorAll('#s12 img[data-src]'))im.removeAttribute('src')}
  };

  E.Scenes[2] = {
    canvas: false,
    enter() {
      const game = $('#parapetGame');
      game.classList.add('active');
      game.setAttribute('aria-hidden', 'false');
      try {
        if (!window.Parapet3D || typeof window.Parapet3D.enter !== 'function') {
          throw new Error('El renderizador 3D local no se pudo cargar. Recargá la página e intentá otra vez.');
        }
        window.Parapet3D.enter();
      } catch (err) {
        console.error(err);
        const panel = $('#p3dError');
        panel.hidden = false;
        panel.querySelector('[data-error]').textContent = err?.message || 'No se pudo iniciar WebGL.';
      }
    },
    leave() {
      $('#parapetGame').classList.remove('active');
      $('#parapetGame').setAttribute('aria-hidden', 'true');
      window.Parapet3D?.leave();
    }
  };
})();
