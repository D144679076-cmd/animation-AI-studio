# skills/

| Thư mục | Vai trò |
|---|---|
| `studio-suite/` | **Bộ skill đang dùng** (mười skill). `npm install` hoặc `npm run skills:sync` chép vào `.claude/skills/`. Sửa ở đây, không sửa `.claude/skills/`. |
| `VintageDossier-Pack/` | Engine Remotion (`00-setup/engine`, gồm composition Short `ShortFromStoryboard`), công cụ (`00-setup/tools`), tài liệu, ví dụ. Được `studio-long-documentary` và `studio-build` dùng. Thư mục `.claude/skills/dossier-*` bên trong là bản gốc cũ, không cài. |
| `Viet kich ban-v12/`, `Dung video-v15/` | Skill cũ của kênh How & Why. Tư liệu tham khảo; `studio-script` và `studio-short-9x16` trích từ đây. |
| `Viet kich ban su-v2/`, `Lam video lich su-v2/` | Skill lịch sử cũ. Tư liệu tham khảo. |
| `Studio dung motion-v2/`, `Studio kiem duyet-v1/` | Nhóm Motion (đã bỏ). Chỉ tham khảo. |

Kiểm bộ skill: `npm run skills:lint` (frontmatter, tên, đường dẫn có thật) và `npm run skills:check` (bản chép khớp nguồn).
