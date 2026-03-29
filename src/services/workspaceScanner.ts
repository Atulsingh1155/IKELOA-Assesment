import * as vscode from "vscode";
import type { TodoItem } from "../model/todoTypes";
import { TodoParser } from "./todoParser";

export interface ScannerConfig {
  includeGlobs: string[];
  excludeGlobs: string[];
  maxFileSizeKB: number;
}

export class WorkspaceScanner {
  private readonly parser: TodoParser;

  public constructor(parser: TodoParser) {
    this.parser = parser;
  }

  public async scan(config: ScannerConfig): Promise<TodoItem[]> {
    const uris = await this.collectFiles(config);
    const tasks = uris.map((uri) => this.parseUri(uri, config.maxFileSizeKB));
    const settled = await Promise.allSettled(tasks);

    const allItems: TodoItem[] = [];
    for (const entry of settled) {
      if (entry.status === "fulfilled") {
        allItems.push(...entry.value);
      }
    }

    return allItems;
  }

  private async collectFiles(config: ScannerConfig): Promise<vscode.Uri[]> {
    const all = new Map<string, vscode.Uri>();
    const includeGlobs = config.includeGlobs.length > 0 ? config.includeGlobs : ["**/*"];
    const excludePattern = this.asExcludeGlob(config.excludeGlobs);

    for (const include of includeGlobs) {
      const uris = await vscode.workspace.findFiles(include, excludePattern);
      for (const uri of uris) {
        all.set(uri.toString(), uri);
      }
    }

    return [...all.values()];
  }

  private asExcludeGlob(patterns: string[]): string | undefined {
    if (patterns.length === 0) {
      return undefined;
    }

    if (patterns.length === 1) {
      return patterns[0];
    }

    return `{${patterns.join(",")}}`;
  }

  private async parseUri(uri: vscode.Uri, maxFileSizeKB: number): Promise<TodoItem[]> {
    const stat = await vscode.workspace.fs.stat(uri);
    if (stat.size > maxFileSizeKB * 1024) {
      return [];
    }

    const bytes = await vscode.workspace.fs.readFile(uri);
    const content = Buffer.from(bytes).toString("utf8");
    const relativePath = vscode.workspace.asRelativePath(uri, false);

    return this.parser.parse({
      content,
      relativePath,
      uri
    }) as TodoItem[];
  }
}
