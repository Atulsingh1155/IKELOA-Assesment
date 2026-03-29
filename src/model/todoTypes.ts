import * as vscode from "vscode";

export const TODO_SEVERITIES = ["FIXME", "BUG", "HACK", "TODO", "NOTE"] as const;

export type TodoSeverity = (typeof TODO_SEVERITIES)[number];

export interface TodoItem {
  severity: TodoSeverity;
  text: string;
  owner?: string;
  line: number;
  column: number;
  uri: vscode.Uri;
  relativePath: string;
  rawLine: string;
}

export interface TodoSummary {
  bySeverity: Record<TodoSeverity, TodoItem[]>;
  total: number;
  lastIndexedAt: Date | null;
}
