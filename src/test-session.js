// Resume only when the saved answers and the next question agree.
export function restoreTest(raw, versionCount) {
  try {
    const test = JSON.parse(raw);
    const { at, questions, position } = test;
    if (
      !Number.isFinite(at) ||
      !Array.isArray(questions) ||
      !questions.length ||
      !Number.isInteger(position) ||
      position < 0 ||
      position > questions.length
    )
      return null;
    const valid = questions.every(
      ({ id, version, right }, index) =>
        typeof id === "string" &&
        Number.isInteger(version) &&
        version >= 0 &&
        version < versionCount(id) &&
        (index < position ? typeof right === "boolean" : right === undefined),
    );
    return valid ? test : null;
  } catch {
    return null;
  }
}
