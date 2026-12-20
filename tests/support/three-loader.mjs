const vendor = new URL("../../studio/assets/vendor/three/", import.meta.url);

export function resolve(specifier, context, nextResolve) {
  if (specifier === "three") {
    return nextResolve(new URL("three.module.min.js", vendor).href, context);
  }
  if (specifier.startsWith("three/addons/")) {
    return nextResolve(new URL("addons/" + specifier.slice("three/addons/".length), vendor).href, context);
  }
  return nextResolve(specifier, context);
}
