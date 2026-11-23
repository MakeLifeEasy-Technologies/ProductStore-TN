(() => {
  const installButton = document.getElementById("installAppButton");
  if (!installButton || !("serviceWorker" in navigator)) return;

  let installPrompt = null;
  const isStandalone = () =>
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;

  const hideInstallButton = () => {
    installButton.classList.add("hidden");
  };

  if (isStandalone()) {
    hideInstallButton();
  } else {
    installButton.classList.remove("hidden");
  }

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    installPrompt = event;
    installButton.classList.remove("hidden");
    installButton.textContent = "Install app";
  });

  installButton.addEventListener("click", async () => {
    if (isStandalone()) {
      hideInstallButton();
      return;
    }

    if (installPrompt) {
      installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice && choice.outcome === "accepted") hideInstallButton();
      installPrompt = null;
      return;
    }

    const isIOS = /iphone|ipad|ipod/i.test(window.navigator.userAgent);
    if (isIOS) {
      window.alert('To install MakeLifeEasy Store on iPhone or iPad:\n1. Open this page in Safari.\n2. Tap the Share button.\n3. Choose "Add to Home Screen".\n4. Tap "Add".');
    } else {
      window.alert('To install MakeLifeEasy Store:\nOpen your browser menu and choose "Install app" or "Add to Home screen".');
    }
  });

  window.addEventListener("appinstalled", () => {
    installPrompt = null;
    hideInstallButton();
  });

  navigator.serviceWorker.register("/service-worker.js", { scope: "/" })
    .catch((error) => console.warn("MakeLifeEasy offline support could not be enabled:", error));
})();
