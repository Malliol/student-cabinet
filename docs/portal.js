document.querySelectorAll('[data-tabs]').forEach(group => {
  const tabs = [...group.querySelectorAll('[role=tab]')];
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  function select(index, focus = false) {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
    if (focus) tabs[index].focus();
  }
  function followHash() {
    const target = document.getElementById(location.hash.slice(1));
    if (!target) return;
    const index = panels.findIndex(panel => panel.contains(target));
    if (index >= 0) {
      select(index);
      requestAnimationFrame(() => target.scrollIntoView());
    }
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(index));
    tab.addEventListener('keydown', event => {
      const shifts = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
      if (event.key === 'Home' || event.key === 'End' || event.key in shifts) {
        event.preventDefault();
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 :
          (index + shifts[event.key] + tabs.length) % tabs.length;
        select(next, true);
      }
    });
  });
  select(0);
  followHash();
  window.addEventListener('hashchange', followHash);
});

const zoom = document.getElementById('zoom');
if (zoom) zoom.addEventListener('change', () => {
  document.getElementById('chart').classList.toggle('zoom', zoom.value === 'week');
});

document.querySelectorAll('.lab-card').forEach(button => {
  button.addEventListener('click', () => {
    const expand = button.getAttribute('aria-expanded') !== 'true';
    document.querySelectorAll('.lab-card').forEach(other => {
      const active = other === button && expand;
      other.setAttribute('aria-expanded', String(active));
      document.getElementById(other.getAttribute('aria-controls')).hidden = !active;
    });
  });
});

const fullImage = document.getElementById('image-full');
if (fullImage) {
  const viewport = document.getElementById('image-viewport');
  const readout = document.getElementById('scale');
  let scale = 1;
  function apply() {
    fullImage.style.width = Math.round(fullImage.naturalWidth * scale) + 'px';
    readout.textContent = Math.round(scale * 100) + '%';
  }
  fullImage.addEventListener('load', apply);
  document.getElementById('minus').addEventListener('click', () => { scale = Math.max(.15, scale / 1.25); apply(); });
  document.getElementById('plus').addEventListener('click', () => { scale = Math.min(4, scale * 1.25); apply(); });
  document.getElementById('fit').addEventListener('click', () => {
    scale = Math.min(1, (viewport.clientWidth - 24) / fullImage.naturalWidth);
    apply();
  });
}
