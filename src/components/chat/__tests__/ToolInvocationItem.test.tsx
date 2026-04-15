import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { getToolLabel, ToolInvocationItem } from "../ToolInvocationItem";

afterEach(() => {
  cleanup();
});

// --- getToolLabel ---

test("getToolLabel: str_replace_editor create", () => {
  expect(getToolLabel("str_replace_editor", { command: "create", path: "/App.jsx" })).toBe("Creating /App.jsx");
});

test("getToolLabel: str_replace_editor str_replace", () => {
  expect(getToolLabel("str_replace_editor", { command: "str_replace", path: "/components/Card.jsx" })).toBe("Editing /components/Card.jsx");
});

test("getToolLabel: str_replace_editor insert", () => {
  expect(getToolLabel("str_replace_editor", { command: "insert", path: "/App.jsx" })).toBe("Editing /App.jsx");
});

test("getToolLabel: str_replace_editor undo_edit", () => {
  expect(getToolLabel("str_replace_editor", { command: "undo_edit", path: "/App.jsx" })).toBe("Editing /App.jsx");
});

test("getToolLabel: str_replace_editor view", () => {
  expect(getToolLabel("str_replace_editor", { command: "view", path: "/App.jsx" })).toBe("Reading /App.jsx");
});

test("getToolLabel: file_manager rename", () => {
  expect(getToolLabel("file_manager", { command: "rename", path: "/old.jsx", new_path: "/new.jsx" })).toBe("Renaming /old.jsx → /new.jsx");
});

test("getToolLabel: file_manager delete", () => {
  expect(getToolLabel("file_manager", { command: "delete", path: "/App.jsx" })).toBe("Deleting /App.jsx");
});

test("getToolLabel: unknown tool returns tool name", () => {
  expect(getToolLabel("some_other_tool", {})).toBe("some_other_tool");
});

test("getToolLabel: known tool with unknown command returns tool name", () => {
  expect(getToolLabel("str_replace_editor", { command: "unknown_cmd", path: "/App.jsx" })).toBe("str_replace_editor");
});

// --- ToolInvocationItem ---

test("ToolInvocationItem: shows spinner and label when state is call", () => {
  render(
    <ToolInvocationItem
      toolInvocation={{ state: "call", toolCallId: "1", toolName: "str_replace_editor", args: { command: "create", path: "/App.jsx" } }}
    />
  );
  expect(screen.getByText("Creating /App.jsx")).toBeDefined();
  expect(document.querySelector(".animate-spin")).toBeDefined();
});

test("ToolInvocationItem: shows spinner when state is partial-call", () => {
  render(
    <ToolInvocationItem
      toolInvocation={{ state: "partial-call", toolCallId: "1", toolName: "str_replace_editor", args: { command: "create", path: "/App.jsx" } }}
    />
  );
  expect(document.querySelector(".animate-spin")).toBeDefined();
});

test("ToolInvocationItem: shows green dot and no spinner when state is result with result", () => {
  const { container } = render(
    <ToolInvocationItem
      toolInvocation={{ state: "result", toolCallId: "1", toolName: "str_replace_editor", args: { command: "create", path: "/App.jsx" }, result: "File created: /App.jsx" }}
    />
  );
  expect(container.querySelector(".bg-emerald-500")).toBeDefined();
  expect(container.querySelector(".animate-spin")).toBeNull();
  expect(screen.getByText("Creating /App.jsx")).toBeDefined();
});

test("ToolInvocationItem: shows spinner when state is result but result is null", () => {
  const { container } = render(
    <ToolInvocationItem
      toolInvocation={{ state: "result", toolCallId: "1", toolName: "str_replace_editor", args: { command: "create", path: "/App.jsx" }, result: null }}
    />
  );
  expect(container.querySelector(".animate-spin")).toBeDefined();
  expect(container.querySelector(".bg-emerald-500")).toBeNull();
});
