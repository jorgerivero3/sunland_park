// Corrections from people in the mall: POST sends one, GET and DELETE are for whoever has the key (the page is /notes.html).
import { handlers } from './_notes.js';
export const { GET, POST, DELETE } = handlers();
