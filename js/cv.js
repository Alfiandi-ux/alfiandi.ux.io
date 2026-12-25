/* =========================================================
   CV page
   ========================================================= */
(function () {
  "use strict";

  const printButton = document.getElementById("printCv");
  if (printButton) {
    printButton.addEventListener("click", () => window.print());
  }
})();
