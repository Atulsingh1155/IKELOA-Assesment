import * as vscode from "vscode";
import type { TodoItem } from "../model/todoTypes";
import { TodoIndexService } from "../services/todoIndexService";

export function registerCommands(
  context: vscode.ExtensionContext,
  indexService: TodoIndexService
): void {
  context.subscriptions.push(
    vscode.commands.registerCommand("todoHub.refresh", async () => {
      await indexService.refresh();
      vscode.window.showInformationMessage("TODO Hub index refreshed.");
    }),
    vscode.commands.registerCommand("todoHub.copySummary", async () => {
      const markdown = indexService.getMarkdownSummary();
      await vscode.env.clipboard.writeText(markdown);
      vscode.window.showInformationMessage("TODO Hub summary copied as Markdown.");
    }),
    vscode.commands.registerCommand("todoHub.openItem", async (item: TodoItem) => {
      const document = await vscode.workspace.openTextDocument(item.uri);
      const editor = await vscode.window.showTextDocument(document, { preview: false });
      const position = new vscode.Position(item.line, item.column);
      editor.selection = new vscode.Selection(position, position);
      editor.revealRange(new vscode.Range(position, position), vscode.TextEditorRevealType.InCenter);
    })
  );
}
