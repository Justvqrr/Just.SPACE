export function solveKepler(M, e, tol = 1e-8, maxIter = 12) {
  M = ((M % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  let E = M + e * Math.sin(M);
  for (let i = 0; i < maxIter; i++) {
    const sinE = Math.sin(E);
    const cosE = Math.cos(E);
    const f = E - e * sinE - M;
    const fp = 1 - e * cosE;
    const dE = f / fp;
    E -= dE;
    if (Math.abs(dE) < tol) break;
  }
  return E;
}

export function trueAnomaly(E, e) {
  return 2 * Math.atan2(
    Math.sqrt(1 + e) * Math.sin(E / 2),
    Math.sqrt(1 - e) * Math.cos(E / 2)
  );
}

export function radius(a, e, nu) {
  return a * (1 - e * e) / (1 + e * Math.cos(nu));
}
