"use strict";

// Escape dynamic values before inserting them into HTML.
const escapeHtml = (value = "") => {
    return String(value).replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
    })[char]);
};

module.exports = {
    escapeHtml,
};