import { strict as assert } from "node:assert";
import { TodoParser } from "../src/services/todoParser";

describe("TodoParser", () => {
  it("parses TODO/FIXME comments with optional owner", () => {
    const parser = new TodoParser();
    const content = [
      "// TODO(alex): tighten validation",
      "# FIXME: handle null values",
      "const TODO_VALUE = 1"
    ].join("\n");

    const items = parser.parse({
      content,
      relativePath: "src/example.ts",
      uri: { toString: () => "file:///src/example.ts" }
    });

    assert.equal(items.length, 2);
    assert.equal(items[0].severity, "TODO");
    assert.equal(items[0].owner, "alex");
    assert.equal(items[0].text, "tighten validation");
    assert.equal(items[1].severity, "FIXME");
  });

  it("supports markdown checkbox items", () => {
    const parser = new TodoParser();
    const content = "- [ ] TODO: add integration tests";

    const items = parser.parse({
      content,
      relativePath: "README.md",
      uri: { toString: () => "file:///README.md" }
    });

    assert.equal(items.length, 1);
    assert.equal(items[0].severity, "TODO");
    assert.equal(items[0].text, "add integration tests");
  });

  it("returns default description when only keyword exists", () => {
    const parser = new TodoParser();
    const content = "// NOTE";

    const items = parser.parse({
      content,
      relativePath: "src/notes.ts",
      uri: { toString: () => "file:///src/notes.ts" }
    });

    assert.equal(items.length, 1);
    assert.equal(items[0].text, "No description provided");
  });
});
