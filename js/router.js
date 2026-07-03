/**
 * Simple Hash-based SPA Router
 */
class Router {
  constructor() {
    this.routes = {};
    this.currentRoute = null;
    window.addEventListener('hashchange', () => this.resolve());
    window.addEventListener('load', () => this.resolve());
  }

  add(hash, handler) {
    this.routes[hash] = handler;
    return this;
  }

  resolve() {
    const hash = location.hash.slice(1) || '/home';
    const handler = this.routes[hash] || this.routes['/home'];
    if (handler && this.currentRoute !== hash) {
      this.currentRoute = hash;
      handler();
      this.highlightNav(hash);
    }
  }

  highlightNav(hash) {
    document.querySelectorAll('nav a').forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${hash}`);
    });
  }

  navigate(hash) {
    location.hash = hash;
  }
}

export default Router;
