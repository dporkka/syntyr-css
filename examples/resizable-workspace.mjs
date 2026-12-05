/* Explicit example mount; reusable implementation lives in the optional module. */
import {enhanceResizableWorkspace} from "../integrations/headless/controls.mjs";
for(const workspace of document.querySelectorAll("[data-syn-resizable]"))enhanceResizableWorkspace(workspace);
