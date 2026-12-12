# Git 改动简报

## Why

开发交接时需要快速区分已暂存、未暂存和未跟踪的文件，并能把这些状态粘贴到需求或聊天记录里。

## What Changes

- 在已有 Git 工作区运行命令后，从根目录读取本地状态。
- 将改动按已暂存、未暂存和未跟踪分组输出 Markdown。一个文件可以属于多个分组。

## Capabilities

### New Capabilities

- `git-change-brief` 支持将 Git 工作区状态整理成 Markdown 简报。

### Modified Capabilities

无。

## Impact

新增独立 CLI 和测试。命令读取 Git 状态，并将结果写到标准输出。
