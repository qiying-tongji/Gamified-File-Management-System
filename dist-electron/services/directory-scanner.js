"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DirectoryScanner = void 0;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
class DirectoryScanner {
    generateId() {
        return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }
    async scanDirectory(dirPath, depth = 0) {
        try {
            const stats = await fs_1.default.promises.stat(dirPath);
            const name = path_1.default.basename(dirPath);
            const node = {
                id: this.generateId(),
                name,
                path: dirPath,
                type: 'folder',
                modifiedAt: stats.mtime.toISOString(),
                createdAt: stats.birthtime.toISOString(),
                depth
            };
            // Read directory contents
            const entries = await fs_1.default.promises.readdir(dirPath, { withFileTypes: true });
            const children = [];
            for (const entry of entries) {
                const entryPath = path_1.default.join(dirPath, entry.name);
                try {
                    const entryStats = await fs_1.default.promises.stat(entryPath);
                    if (entry.isDirectory()) {
                        // Recursively scan subdirectories (limit depth to prevent infinite recursion)
                        if (depth < 3) {
                            const childNode = await this.scanDirectory(entryPath, depth + 1);
                            childNode.parentId = node.id;
                            children.push(childNode);
                        }
                    }
                    else {
                        // Add file
                        const fileNode = {
                            id: this.generateId(),
                            name: entry.name,
                            path: entryPath,
                            type: 'file',
                            size: entryStats.size,
                            modifiedAt: entryStats.mtime.toISOString(),
                            createdAt: entryStats.birthtime.toISOString(),
                            parentId: node.id,
                            depth: depth + 1
                        };
                        children.push(fileNode);
                    }
                }
                catch (error) {
                    // Skip files/directories that can't be accessed
                    console.error(`Error reading ${entryPath}:`, error);
                }
            }
            node.children = children;
            return node;
        }
        catch (error) {
            throw new Error(`Failed to scan directory ${dirPath}: ${error}`);
        }
    }
    async scanDirectoryFlat(dirPath) {
        const root = await this.scanDirectory(dirPath);
        const flatMap = [];
        const flatten = (node) => {
            flatMap.push(node);
            if (node.children) {
                node.children.forEach(flatten);
            }
        };
        flatten(root);
        return flatMap;
    }
}
exports.DirectoryScanner = DirectoryScanner;
