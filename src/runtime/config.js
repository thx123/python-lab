// Python itself comes from this address, the first time some code runs. Nothing else is remote.
// The version must match the "pyodide" package in package.json, which the unit tests use.
export const pythonUrl = "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/";

export const limits = {
  loadSeconds: 120,
  runSeconds: 5,
  outputCharacters: 10_000,
};
