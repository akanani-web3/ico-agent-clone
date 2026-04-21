if (typeof globalThis.__filename === "undefined") {
    globalThis.__filename = import.meta.filename
}

if (typeof globalThis.__dirname === "undefined") {
    globalThis.__dirname = import.meta.dirname
}

if (typeof (globalThis as any).exports === "undefined") {
    (globalThis as any).exports = {};
}

export { AppServerModule as default } from './app/app.module.server';
