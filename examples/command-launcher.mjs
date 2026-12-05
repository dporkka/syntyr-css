/* Explicit example mount; reusable implementation lives in the optional module. */
import {enhanceCommandPalette,matchCommand} from "../integrations/headless/controls.mjs";
export {matchCommand};
if(typeof document!=="undefined"){
  const dialog=document.querySelector("[data-command-dialog]"),trigger=document.querySelector("[data-command-open]");
  if(dialog&&trigger)enhanceCommandPalette(dialog,{trigger,shortcut:true});
}
