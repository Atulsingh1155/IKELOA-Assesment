import * as vscode from "vscode";
import { registerCommands } from "./commands/registerCommands";
import { TodoTreeDataProvider } from "./providers/todoTreeDataProvider";
import { TodoIndexService } from "./services/todoIndexService";
import { TodoParser } from "./services/todoParser";
import { WorkspaceScanner } from "./services/workspaceScanner";

export async function activate(context: vscode.ExtensionContext): Promise<void> {
  const parser = new TodoParser();
  const scanner = new WorkspaceScanner(parser);
  const indexService = new TodoIndexService(scanner);
  const treeDataProvider = new TodoTreeDataProvider(indexService);

  const view = vscode.window.createTreeView("todoHub.view", {
    treeDataProvider,
    showCollapseAll: true
  });

  const statusBar = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 100);
  statusBar.command = "todoHub.refresh";
  statusBar.text = "$(checklist) TODO Hub";
  statusBar.tooltip = "Click to refresh TODO index";
  statusBar.show();

  const updateStatus = (): void => {
    const summary = indexService.getSummary();
    statusBar.text = `$(checklist) TODO Hub: ${summary.total}`;
    statusBar.tooltip = summary.lastIndexedAt
      ? `Indexed ${summary.total} items at ${summary.lastIndexedAt.toLocaleTimeString()}`
      : "Indexing not run yet";
  };

  context.subscriptions.push(view, statusBar, indexService);
  registerCommands(context, indexService);

  indexService.onDidChange(updateStatus);
  indexService.onDidRefreshStateChange((isRefreshing) => {
    if (isRefreshing) {
      statusBar.text = "$(sync~spin) TODO Hub: indexing";
    } else {
      updateStatus();
    }
  });

  await indexService.refresh();
  updateStatus();
}

export function deactivate(): void {
  // No-op. All disposables are registered in extension context.
}
