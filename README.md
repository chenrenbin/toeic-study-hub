# Git 改动简报

Git 改动简报把当前工作区的已暂存、未暂存和未跟踪文件整理成 Markdown，方便粘贴到开发交接记录。命令从 Git 工作区根读取状态，保留索引与文件内容。

## 运行

需要 Node.js 24 或更新版本及 Git。在项目根目录运行以下命令。

```sh
npm ci
npm run --silent brief
```

若要从其他 Git 工作区或其子目录生成简报，在目标目录中直接运行 CLI。将下方路径换成此项目的实际路径。

```sh
node /path/to/git-change-brief/bin/git-change-brief.js
```

## 自测

在项目根目录执行以下命令。

```sh
npm test
```

当前开发进度见 [OpenSpec 任务](openspec/changes/add-git-change-brief/tasks.md)。
