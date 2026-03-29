import * as vscode from "vscode";
import type { ItemNode, SeverityNode, TodoTreeNode } from "../model/treeNodes";
import { TODO_SEVERITIES } from "../model/todoTypes";
import { TodoIndexService } from "../services/todoIndexService";

export class TodoTreeDataProvider implements vscode.TreeDataProvider<TodoTreeNode> {
  private readonly onDidChangeTreeDataEmitter = new vscode.EventEmitter<TodoTreeNode | undefined>();
  public readonly onDidChangeTreeData = this.onDidChangeTreeDataEmitter.event;

  public constructor(private readonly indexService: TodoIndexService) {
    this.indexService.onDidChange(() => this.refresh());
  }

  public refresh(): void {
    this.onDidChangeTreeDataEmitter.fire(undefined);
  }

  public getTreeItem(element: TodoTreeNode): vscode.TreeItem {
    if (element.kind === "severity") {
      const item = new vscode.TreeItem(
        `${element.severity} (${element.items.length})`,
        vscode.TreeItemCollapsibleState.Expanded
      );
      item.description = element.items.length === 1 ? "1 item" : `${element.items.length} items`;
      item.iconPath = this.iconForSeverity(element.severity);
      return item;
    }

    const item = new vscode.TreeItem(element.item.text, vscode.TreeItemCollapsibleState.None);
    item.description = `${element.item.relativePath}:${element.item.line + 1}`;
    item.tooltip = `${element.item.rawLine.trim()}\n${element.item.relativePath}:${element.item.line + 1}`;
    item.command = {
      command: "todoHub.openItem",
      title: "Open TODO",
      arguments: [element.item]
    };
    item.contextValue = "todoItem";
    item.iconPath = new vscode.ThemeIcon("circle-outline");
    return item;
  }

  public getChildren(element?: TodoTreeNode): TodoTreeNode[] {
    if (!element) {
      const summary = this.indexService.getSummary();
      return TODO_SEVERITIES
        .map((severity): SeverityNode => ({
          kind: "severity",
          severity,
          items: summary.bySeverity[severity]
        }))
        .filter((node) => node.items.length > 0);
    }

    if (element.kind === "severity") {
      return element.items.map((item): ItemNode => ({
        kind: "item",
        item
      }));
    }

    return [];
  }

  private iconForSeverity(severity: string): vscode.ThemeIcon {
    switch (severity) {
      case "FIXME":
      case "BUG":
        return new vscode.ThemeIcon("error");
      case "HACK":
        return new vscode.ThemeIcon("warning");
      case "TODO":
        return new vscode.ThemeIcon("checklist");
      case "NOTE":
        return new vscode.ThemeIcon("note");
      default:
        return new vscode.ThemeIcon("list-tree");
    }
  }
}
