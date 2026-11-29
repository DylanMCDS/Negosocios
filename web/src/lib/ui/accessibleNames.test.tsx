import { expect, it } from "vitest";
import { render } from "@testing-library/react";
import { unnamedControls } from "./accessibleNames";

it("unnamed_controls_helper_flags_empty_and_generic_names", () => {
  render(<div>
    <button type="button"><svg aria-hidden="true" /></button>
    <button type="button" aria-label="button">x</button>
    <a href="#x"></a>
    <input />
    <button type="button" aria-label="Borrar"><svg aria-hidden="true" /></button>
    <label>Nombre<input /></label>
    <button type="button" hidden></button>
  </div>);
  expect(unnamedControls()).toHaveLength(4);
});
