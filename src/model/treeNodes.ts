import type { TodoItem, TodoSeverity } from "./todoTypes";

export interface SeverityNode {
  kind: "severity";
  severity: TodoSeverity;
  items: TodoItem[];
}

export interface ItemNode {
  kind: "item";
  item: TodoItem;
}

export type TodoTreeNode = SeverityNode | ItemNode;
