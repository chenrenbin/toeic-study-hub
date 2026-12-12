# Git 改动简报

本项目提供本地命令，把当前 Git 工作区的改动整理成 Markdown 简报。需求、行为和任务进度以 OpenSpec 为准。

从 [OpenSpec](openspec/) 定位当前变更，读取适用规范和任务，并检查实际 Git 状态。工程采用 Node.js 24、ESM 和内置 node:test。以 npm test 执行测试。

Developer 维护业务源码。Tester 针对固定候选独立验证，保留实际结果和证据。用户亲自确认重要决定与最终结果。
