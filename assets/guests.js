// =====================================================================
//  GUESTS AND QUESTIONS
// =====================================================================
//  The guest list, the questions and your answers come from the Google
//  Sheet (tab "Domande per sito e invitati"). After editing the sheet, run
//      python3 tools/sync_guests.py
//  which rewrites assets/guests-data.js. Don't edit that file by hand.
//
//  This file only holds the fallback questions for guests who have no
//  question of their own in the sheet (or whose name isn't found).
// =====================================================================

// Guests whose name is not in the list above get one of these questions
// (always the same one for the same name).
window.DEFAULT_QUESTIONS = [
  { it: "Se Laura e Alessandro fossero due cani, che razze sarebbero?", en: "If Laura and Alessandro were two dogs, what breeds would they be?" },
  { it: "Che titolo dareste a un ritratto di Laura e Alessandro?", en: "What title would you give a portrait of Laura and Alessandro?" },
  { it: "Qual è il vostro ricordo più bello con gli sposi?", en: "What is your favourite memory with the couple?" },
  { it: "Descrivete Laura e Alessandro in tre parole (una deve riguardare i cani).", en: "Describe Laura and Alessandro in three words (one must be about dogs)." }
];

// Optional: where to send the answers (e.g. a Google Apps Script web app or
// a Formspree form URL). Leave empty while testing: answers then stay only in
// the guest's own browser.
window.ANSWERS_ENDPOINT = "https://script.google.com/macros/s/AKfycbxHZx6DJDVlPAw-_DWegf_BWeGOMbMLlmHM7WUg6qTOCIWNIeASBMCdnQTnzus3g2F5/exec";
