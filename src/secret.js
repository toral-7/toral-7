// This is a game, not security: everything in this file ships to the browser.
// Never put anything private behind the locked folder.

export const PASSWORD = "lightsout"; // change me, keep it lowercase
export const HIDDEN_FILE = ".pitnote";
export const HIDDEN_HINT = btoa("the password is " + PASSWORD); // stays in sync automatically

export const UNLOCKED_NOTE = [
    "Parc fermé unlocked.",
    "Placeholder: put something good here (photos, a fun fact, a secret project idea).",
];