// =====================================================================
//  RSVP: where the answers go
// =====================================================================
//  mode: "email"    the button opens a ready-written email or WhatsApp (no setup; the
//                   address is `email` below or, if empty, the first one in
//                   the Contatti section of the page)
//        "google"   answers are sent to a Google Form and land in its Sheet
//        "endpoint" answers are posted to a form service (Formspree and similar)
//
//  For "google": open the form, menu > "Get pre-filled link", fill every
//  question with a recognisable word, copy the link. The address before
//  "viewform" plus "formResponse" is `action`; each "entry.123456" in the
//  link is the id of one question.
//  `sheet` (used first when filled): the address of the Apps Script web app
//  (https://script.google.com/macros/s/XXXX/exec) that writes each answer into the
//  tab "RSVP" of the guest sheet; if it cannot be reached, the guest sees an error
//  and can try again. The script is in tools/apps-script-rsvp.gs.
window.RSVP_CONFIG = {
  sheet: "https://script.google.com/macros/s/AKfycbxHZx6DJDVlPAw-_DWegf_BWeGOMbMLlmHM7WUg6qTOCIWNIeASBMCdnQTnzus3g2F5/exec",
  mode: "email",
  email: "",                    // if empty and no address is on the page, WhatsApp is used
  whatsapp: "",                 // e.g. "+39 ...": opens WhatsApp with the answer (off: answers go to the sheet only)
  deadline: "",                 // e.g. "2027-04-30": shown as "please reply by ..."
  google: {
    action: "",                 // https://docs.google.com/forms/d/e/XXXX/formResponse
    fields: { name: "", attending: "", diet: "", notes: "", lang: "", by: "" }
  },
  endpoint: ""                  // https://formspree.io/f/XXXX
};
