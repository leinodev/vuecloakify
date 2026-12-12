import { readBuildState } from "./build-context.js";

/** Only literal message identifiers may enter generated FreeMarker expressions. */
export function validateMessageKey(key: string): void {
  if (typeof key !== "string" || !/^[a-zA-Z0-9_.:-]+$/.test(key)) {
    throw new Error("[vuecloakify] Invalid message key. Use letters, digits, dots, underscores, colons or hyphens.");
  }
}

/** Translate a message collected during setup or declared in the build configuration. */
export function msg(key: string, fallback = key): string {
  const state = readBuildState();
  if (state) {
    validateMessageKey(key);
    if (state.debug) return fallback;
    state.messageKeys?.add(key);
    return `@@${key}@@`;
  }
  const messages = (globalThis as { KC_MESSAGES?: Record<string, string> }).KC_MESSAGES;
  return messages && Object.hasOwn(messages, key) && typeof messages[key] === "string"
    ? messages[key]
    : fallback;
}

/** Translate each string-array element in Keycloak, e.g. requiredAction.UPDATE_PASSWORD. */
export function ftlMessageItem(prefix: string): (item: string) => string {
  if (prefix !== "") validateMessageKey(prefix);
  return (item) => `msg(${JSON.stringify(prefix)} + ${item})`;
}
