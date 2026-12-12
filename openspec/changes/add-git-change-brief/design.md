# 实现方案

使用 Node.js 24、ESM 和内置 `node:test`。先通过 Git 拿到工作区根，再执行 `git --no-optional-locks status --porcelain=v1 -z --untracked-files=all --find-renames`。按 NUL 分隔解析路径，XY 两列定位暂存和工作区状态，重命名保留源与目的路径。用 Markdown 有序的固定分组显示结果，组内沿用 Git 返回顺序。

从子目录执行仍覆盖整个工作区。遇到 Git 错误时，标准错误输出诊断并返回非零状态。CLI 使用退出状态判断，仓库无改动属于正常成功。
