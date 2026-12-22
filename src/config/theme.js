(function (global) {
  "use strict";

  const ns = (global.CeramicTheodolite = global.CeramicTheodolite || {});

  /**
   * Pottery-Kiln visual palette and rendering tokens.
   */
  ns.THEME = Object.freeze({
    colors: {
      kilnCharcoal: "#161210",
      sootSlate: "#221C18",
      fireboxUmber: "#2E2520",
      clayBorder: "#4A372D",
      terracotta: "#C85A32",
      burntSienna: "#9E3F20",
      kilnEmber: "#FF7B29",
      moltenGold: "#F4B942",
      bisqueCream: "#EFE3D0",
      rawKaolin: "#C8B8A4",
      ashMuted: "#8F7E6F",
      celadonGlaze: "#4E8C7C",
      cobaltOxide: "#2F5D8A",
      gridLine: "rgba(200, 184, 164, 0.09)",
      gridMajor: "rgba(244, 185, 66, 0.16)"
    },
    fonts: {
      display: "Georgia, 'Palatino Linotype', serif",
      mono: "Consolas, 'Cascadia Code', monospace"
    }
  });
})(window);
