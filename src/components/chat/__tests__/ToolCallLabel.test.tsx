import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolCallLabel, getToolCallLabel } from "../ToolCallLabel";
import type { ToolInvocation } from "ai";

afterEach(() => {
  cleanup();
});

// ── getToolCallLabel (pure function) ─────────────────────────────────────────

// str_replace_editor – create
test("getToolCallLabel: str_replace_editor create returns Creating <filename>", () => {
  const inv = { toolCallId: "1", toolName: "str_replace_editor", state: "call" as const, args: { command: "create", path: "/App.jsx" } };
  expect(getToolCallLabel(inv)).toBe("Creating App.jsx");
});

test("getToolCallLabel: str_replace_editor create with nested path uses only filename", () => {
  const inv = { toolCallId: "1", toolName: "str_replace_editor", state: "call" as const, args: { command: "create", path: "/components/ui/Card.tsx" } };
  expect(getToolCallLabel(inv)).toBe("Creating Card.tsx");
});

test("getToolCallLabel: str_replace_editor create with no path returns generic", () => {
  const inv = { toolCallId: "1", toolName: "str_replace_editor", state: "call" as const, args: { command: "create" } };
  expect(getToolCallLabel(inv)).toBe("Creating file");
});

// str_replace_editor – str_replace
test("getToolCallLabel: str_replace_editor str_replace returns Editing <filename>", () => {
  const inv = { toolCallId: "1", toolName: "str_replace_editor", state: "result" as const, args: { command: "str_replace", path: "/App.jsx" }, result: "ok" };
  expect(getToolCallLabel(inv)).toBe("Editing App.jsx");
});

// str_replace_editor – insert
test("getToolCallLabel: str_replace_editor insert returns Editing <filename>", () => {
  const inv = { toolCallId: "1", toolName: "str_replace_editor", state: "call" as const, args: { command: "insert", path: "/index.tsx" } };
  expect(getToolCallLabel(inv)).toBe("Editing index.tsx");
});

// str_replace_editor – view
test("getToolCallLabel: str_replace_editor view returns Reading <filename>", () => {
  const inv = { toolCallId: "1", toolName: "str_replace_editor", state: "call" as const, args: { command: "view", path: "/App.jsx" } };
  expect(getToolCallLabel(inv)).toBe("Reading App.jsx");
});

// str_replace_editor – undo_edit
test("getToolCallLabel: str_replace_editor undo_edit returns Reverting <filename>", () => {
  const inv = { toolCallId: "1", toolName: "str_replace_editor", state: "call" as const, args: { command: "undo_edit", path: "/App.jsx" } };
  expect(getToolCallLabel(inv)).toBe("Reverting App.jsx");
});

// str_replace_editor – unknown command
test("getToolCallLabel: str_replace_editor unknown command returns Processing <filename>", () => {
  const inv = { toolCallId: "1", toolName: "str_replace_editor", state: "call" as const, args: { command: "unknown", path: "/App.jsx" } };
  expect(getToolCallLabel(inv)).toBe("Processing App.jsx");
});

// str_replace_editor – partial-call (args may be empty during streaming)
test("getToolCallLabel: str_replace_editor partial-call with empty args returns generic", () => {
  const inv = { toolCallId: "1", toolName: "str_replace_editor", state: "partial-call" as const, args: {} };
  expect(getToolCallLabel(inv)).toBe("Processing file");
});

// file_manager – rename
test("getToolCallLabel: file_manager rename returns Renaming <old> to <new>", () => {
  const inv = { toolCallId: "1", toolName: "file_manager", state: "call" as const, args: { command: "rename", path: "/old.jsx", new_path: "/new.jsx" } };
  expect(getToolCallLabel(inv)).toBe("Renaming old.jsx to new.jsx");
});

test("getToolCallLabel: file_manager rename with no new_path returns generic", () => {
  const inv = { toolCallId: "1", toolName: "file_manager", state: "call" as const, args: { command: "rename", path: "/old.jsx" } };
  expect(getToolCallLabel(inv)).toBe("Renaming file");
});

// file_manager – delete
test("getToolCallLabel: file_manager delete returns Deleting <filename>", () => {
  const inv = { toolCallId: "1", toolName: "file_manager", state: "call" as const, args: { command: "delete", path: "/App.jsx" } };
  expect(getToolCallLabel(inv)).toBe("Deleting App.jsx");
});

test("getToolCallLabel: file_manager delete with no path returns generic", () => {
  const inv = { toolCallId: "1", toolName: "file_manager", state: "call" as const, args: { command: "delete" } };
  expect(getToolCallLabel(inv)).toBe("Deleting file");
});

// file_manager – unknown command
test("getToolCallLabel: file_manager unknown command returns Managing files", () => {
  const inv = { toolCallId: "1", toolName: "file_manager", state: "call" as const, args: { command: "something_else" } };
  expect(getToolCallLabel(inv)).toBe("Managing files");
});

// Unknown tool name fallback
test("getToolCallLabel: unknown tool name is formatted as title case words", () => {
  const inv = { toolCallId: "1", toolName: "some_custom_tool", state: "call" as const, args: {} };
  expect(getToolCallLabel(inv)).toBe("Some Custom Tool");
});

// ── ToolCallLabel (component) ────────────────────────────────────────────────

test("ToolCallLabel renders friendly text for str_replace_editor create", () => {
  const inv: ToolInvocation = {
    toolCallId: "1",
    toolName: "str_replace_editor",
    state: "call",
    args: { command: "create", path: "/App.jsx" },
  };
  render(<ToolCallLabel toolInvocation={inv} />);
  expect(screen.getByText("Creating App.jsx")).toBeDefined();
});

test("ToolCallLabel renders friendly text for str_replace_editor str_replace", () => {
  const inv: ToolInvocation = {
    toolCallId: "1",
    toolName: "str_replace_editor",
    state: "result",
    args: { command: "str_replace", path: "/components/Button.tsx" },
    result: "ok",
  };
  render(<ToolCallLabel toolInvocation={inv} />);
  expect(screen.getByText("Editing Button.tsx")).toBeDefined();
});

test("ToolCallLabel renders friendly text for file_manager delete", () => {
  const inv: ToolInvocation = {
    toolCallId: "1",
    toolName: "file_manager",
    state: "call",
    args: { command: "delete", path: "/old.jsx" },
  };
  render(<ToolCallLabel toolInvocation={inv} />);
  expect(screen.getByText("Deleting old.jsx")).toBeDefined();
});

test("ToolCallLabel renders friendly text for file_manager rename", () => {
  const inv: ToolInvocation = {
    toolCallId: "1",
    toolName: "file_manager",
    state: "call",
    args: { command: "rename", path: "/foo.jsx", new_path: "/bar.jsx" },
  };
  render(<ToolCallLabel toolInvocation={inv} />);
  expect(screen.getByText("Renaming foo.jsx to bar.jsx")).toBeDefined();
});

test("ToolCallLabel applies text-neutral-700 class", () => {
  const inv: ToolInvocation = {
    toolCallId: "1",
    toolName: "str_replace_editor",
    state: "call",
    args: { command: "create", path: "/App.jsx" },
  };
  const { container } = render(<ToolCallLabel toolInvocation={inv} />);
  const span = container.querySelector("span");
  expect(span?.className).toContain("text-neutral-700");
});
