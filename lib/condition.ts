export function evaluateCondition(condition: string, resultJson: string): boolean {
  try {
    const result = JSON.parse(resultJson);
    const fn = new Function("result", "return " + condition);
    return Boolean(fn(result));
  } catch {
    return false;
  }
}
