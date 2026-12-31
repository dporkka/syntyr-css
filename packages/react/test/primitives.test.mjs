import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MotionButton, BentoGrid, ImageBentoCard } from "../dist/index.js";

test("motion button and busy state preserve native semantics", () => {
  for (const motion of ["shimmer","ripple","gradient-border","arrow"]) {
    const html=renderToStaticMarkup(h(MotionButton,{motion,type:"submit"},"Continue"));
    assert.ok(html.includes("syn-button--"+motion));
    assert.match(html,/type="submit"/);
  }
  const busy=renderToStaticMarkup(h(MotionButton,{busy:true,disabled:false},"Saving…"));
  assert.match(busy,/disabled=""/);
  assert.match(busy,/aria-busy="true"/);
  assert.match(busy,/syn-loader syn-loader--ring/);
  assert.match(busy,/aria-hidden="true"/);
});

test("bento image components preserve semantic image and card composition", () => {
  const html=renderToStaticMarkup(h(BentoGrid,null,h(ImageBentoCard,{wide:true,image:{src:"/assets/gallery-architecture.svg",alt:"",width:480,height:270}},h("h3",null,"Featured workspace"))));
  for(const part of ["syn-bento-grid","syn-panel syn-bento-card--wide",'src="/assets/gallery-architecture.svg"','alt=""','width="480"','Featured workspace']) assert.ok(html.includes(part),part);
});
