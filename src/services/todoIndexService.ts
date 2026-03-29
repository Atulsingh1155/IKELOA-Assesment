import * as vscode from "vscode";
import { debounce } from "../utils/debounce";
import type { TodoItem, TodoSeverity, TodoSummary } from "../model/todoTypes";
import { TODO_SEVERITIES } from "../model/todoTypes";
import type { ScannerConfig } from "./workspaceScanner";
import { WorkspaceScanner } from "./workspaceScanner";

const CONFIG_KEY = "todoHub";

export class TodoIndexService implements vscode.Disposable {
  private readonly scanner: WorkspaceScanner;
  private readonly onDidChangeEmitter = new vscode.EventEmitter<void>();
  private readonly onDidRefreshStateEmitter = new vscode.EventEmitter<boolean>();
  private readonly disposables: vscode.Disposable[] = [];
  private items: TodoItem[] = [];
  private lastIndexedAt: Date | null = null;
  private inFlightRefresh: Promise<void> | null = null;

  public readonly onDidChange = this.onDidChangeEmitter.event;
  public readonly onDidRefreshStateChange = this.onDidRefreshStateEmitter.event;

  public constructor(scanner: WorkspaceScanner) {
    this.scanner = scanner;
    this.setupWatchers();
  }

  public async refresh(): Promise<void> {
    if (this.inFlightRefresh) {
      return this.inFlightRefresh;
    }

    const run = async (): Promise<void> => {
      this.onDidRefreshStateEmitter.fire(true);
      try {
        const config = this.getScannerConfig();
        this.items = await this.scanner.scan(config);
        this.items.sort((a, b) => {
          if (a.relativePath !== b.relativePath) {
            return a.relativePath.localeCompare(b.relativePath);
          }

          return a.line - b.line;
        });
        this.lastIndexedAt = new Date();
        this.onDidChangeEmitter.fire();
      } finally {
        this.onDidRefreshStateEmitter.fire(false);
      }
    };

    this.inFlightRefresh = run().finally(() => {
      this.inFlightRefresh = null;
    });
    return this.inFlightRefresh;
  }

  public getSummary(): TodoSummary {
    const bySeverity = {} as Record<TodoSeverity, TodoItem[]>;
    for (const severity of TODO_SEVERITIES) {
      bySeverity[severity] = [];
    }

    for (const item of this.items) {
      bySeverity[item.severity].push(item);
    }

    return {
      bySeverity,
      total: this.items.length,
      lastIndexedAt: this.lastIndexedAt
    };
  }

  public getMarkdownSummary(): string {
    const summary = this.getSummary();
    const lines: string[] = ["# TODO Hub Summary", ""];
    lines.push(`Total items: ${summary.total}`);
    if (summary.lastIndexedAt) {
      lines.push(`Last indexed: ${summary.lastIndexedAt.toISOString()}`);
    }
    lines.push("");

    for (const severity of TODO_SEVERITIES) {
      const items = summary.bySeverity[severity];
      if (items.length === 0) {
        continue;
      }

      lines.push(`## ${severity} (${items.length})`);
      for (const item of items.slice(0, 200)) {
        const owner = item.owner ? ` @${item.owner}` : "";
        lines.push(`- [${item.relativePath}:${item.line + 1}]${owner} ${item.text}`);
      }
      lines.push("");
    }

    return lines.join("\n");
  }

  public getItemsBySeverity(severity: TodoSeverity): TodoItem[] {
    return this.items.filter((item) => item.severity === severity);
  }

  public dispose(): void {
    this.onDidChangeEmitter.dispose();
    this.onDidRefreshStateEmitter.dispose();
    for (const disposable of this.disposables) {
      disposable.dispose();
    }
  }

  private getScannerConfig(): ScannerConfig {
    const config = vscode.workspace.getConfiguration(CONFIG_KEY);
    return {
      includeGlobs: config.get<string[]>("includeGlobs", ["**/*"]),
      excludeGlobs: config.get<string[]>("excludeGlobs", []),
      maxFileSizeKB: config.get<number>("maxFileSizeKB", 256)
    };
  }

  private setupWatchers(): void {
    const debouncedRefresh = debounce(() => {
      const autoRefresh = vscode.workspace.getConfiguration(CONFIG_KEY).get<boolean>("autoRefresh", true);
      if (autoRefresh) {
        void this.refresh();
      }
    }, 300);

    this.disposables.push(
      vscode.workspace.onDidSaveTextDocument(() => debouncedRefresh()),
      vscode.workspace.onDidCreateFiles(() => debouncedRefresh()),
      vscode.workspace.onDidDeleteFiles(() => debouncedRefresh()),
      vscode.workspace.onDidRenameFiles(() => debouncedRefresh()),
      vscode.workspace.onDidChangeConfiguration((event) => {
        if (event.affectsConfiguration(CONFIG_KEY)) {
          debouncedRefresh();
        }
      })
    );
  }
}
