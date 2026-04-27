import type { ToolInvocation } from "ai";

function getFilename(path: string | undefined): string | null {
  if (!path) return null;
  return path.split("/").filter(Boolean).pop() || path;
}

export function getToolCallLabel(toolInvocation: ToolInvocation): string {
  const { toolName, args } = toolInvocation;

  if (toolName === "str_replace_editor") {
    const { command, path } = args as { command?: string; path?: string };
    const filename = getFilename(path);

    switch (command) {
      case "create":
        return filename ? `Creating ${filename}` : "Creating file";
      case "str_replace":
      case "insert":
        return filename ? `Editing ${filename}` : "Editing file";
      case "view":
        return filename ? `Reading ${filename}` : "Reading file";
      case "undo_edit":
        return filename ? `Reverting ${filename}` : "Reverting file";
      default:
        return filename ? `Processing ${filename}` : "Processing file";
    }
  }

  if (toolName === "file_manager") {
    const { command, path, new_path } = args as {
      command?: string;
      path?: string;
      new_path?: string;
    };
    const filename = getFilename(path);
    const newFilename = getFilename(new_path);

    switch (command) {
      case "rename":
        return filename && newFilename
          ? `Renaming ${filename} to ${newFilename}`
          : "Renaming file";
      case "delete":
        return filename ? `Deleting ${filename}` : "Deleting file";
      default:
        return "Managing files";
    }
  }

  return toolName
    .split(/[_\-]/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

interface ToolCallLabelProps {
  toolInvocation: ToolInvocation;
}

export function ToolCallLabel({ toolInvocation }: ToolCallLabelProps) {
  return (
    <span className="text-neutral-700">{getToolCallLabel(toolInvocation)}</span>
  );
}
