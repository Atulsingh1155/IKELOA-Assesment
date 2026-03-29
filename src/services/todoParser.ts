import type { TodoItem, TodoSeverity } from "../model/todoTypes";

export interface ParseInput {
  content: string;
  relativePath: string;
  uri: { toString: () => string };
}

interface MutableTodoItem {
  severity: TodoSeverity;
  text: string;
  owner?: string;
  line: number;
  column: number;
  uri: { toString: () => string };
  relativePath: string;
  rawLine: string;
}

const TODO_PATTERN = /\b(TODO|FIXME|HACK|BUG|NOTE)\b(?:\(([A-Za-z0-9_.-]+)\))?\s*[:-]?\s*(.*)/i;
const COMMENT_HINT_PATTERN = /(\/\/|#|\/\*|\*|<!--|--)/;

export class TodoParser {
  public parse(input: ParseInput): MutableTodoItem[] {
    const lines = input.content.split(/\r?\n/);
    const items: MutableTodoItem[] = [];

    for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
      const rawLine = lines[lineIndex];
      if (!rawLine) {
        continue;
      }

      const match = rawLine.match(TODO_PATTERN);
      if (!match) {
        continue;
      }

      if (!this.isLikelyComment(rawLine)) {
        continue;
      }

      const severity = match[1].toUpperCase() as TodoSeverity;
      const owner = match[2];
      const text = (match[3] ?? "").trim();

      items.push({
        severity,
        owner,
        text: text.length > 0 ? text : "No description provided",
        line: lineIndex,
        column: match.index ?? 0,
        uri: input.uri,
        relativePath: input.relativePath,
        rawLine
      });
    }

    return items;
  }

  private isLikelyComment(line: string): boolean {
    const trimmed = line.trim();
    if (trimmed.startsWith("- [ ]")) {
      return true;
    }

    return COMMENT_HINT_PATTERN.test(trimmed);
  }
}

export function toTodoItems(
  parsed: ReturnType<TodoParser["parse"]>,
  uriFactory: (uriText: string) => { fsPath: string }
): TodoItem[] {
  return parsed.map((item) => {
    const uri = uriFactory(item.uri.toString());
    return {
      severity: item.severity,
      text: item.text,
      owner: item.owner,
      line: item.line,
      column: item.column,
      uri: uri as unknown as TodoItem["uri"],
      relativePath: item.relativePath,
      rawLine: item.rawLine
    };
  });
}
