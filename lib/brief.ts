/** Sends the visitor to the contact form with topic and message already filled in. */
export type Brief = { topic: string; message: string };
export const sendBrief = (detail: Brief) => {
  window.dispatchEvent(new CustomEvent<Brief>("brief", { detail }));
  document.getElementById("contact")?.scrollIntoView();
};
/** Opens one of the live demos in the services section. */
export const openDemo = (id: string) => {
  window.dispatchEvent(new CustomEvent<string>("demo", { detail: id }));
  document.getElementById("services")?.scrollIntoView();
};
