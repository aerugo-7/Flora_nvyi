# -*- coding: utf-8 -*-
"""将CSV转换为内嵌JS数据数组"""

import csv
import os

csv_path = r'd:\shuzidanganguan\Flora_nvyi\reference\nvyi_references.csv'
js_path = r'd:\shuzidanganguan\Flora_nvyi\reference\ref_data.js'

rows = []
with open(csv_path, 'r', encoding='utf-8') as f:
    reader = csv.DictReader(f)
    for row in reader:
        rows.append(row)

print(f"Total: {len(rows)} rows")

# 生成JS文件
lines = ['// Auto-generated from CSV - DO NOT EDIT MANUALLY', 'var REF_DATA = [']
for i, row in enumerate(rows):
    # 构建对象字面量，确保引号正确转义
    parts = []
    for key in ['原文文本引用', '原文链接', '书籍名称', '作者', '朝代', '卷章节信息', '女夷身份', '女夷职能', '相关典故']:
        val = row.get(key, '')
        # 转义单引号和反斜杠
        val = val.replace('\\', '\\\\').replace("'", "\\'").replace('\n', '\\n')
        parts.append("  '%s'" % val)
    
    comma = ',' if i < len(rows) - 1 else ''
    obj = "  {\n"
    keys = ['原文文本引用', '原文链接', '书籍名称', '作者', '朝代', '卷章节信息', '女夷身份', '女夷职能', '相关典故']
    for j, key in enumerate(keys):
        val = row.get(key, '')
        val = val.replace('\\', '\\\\').replace("'", "\\'").replace('\n', ' ').replace('\r', ' ')
        kcomma = ',' if j < len(keys) - 1 else ''
        obj += "    '%s': '%s'%s\n" % (key, val, kcomma)
    obj += "  }%s\n" % comma
    lines.append(obj)

lines.append('];')

with open(js_path, 'w', encoding='utf-8') as f:
    f.write('\n'.join(lines))

print(f"Generated: {js_path} ({os.path.getsize(js_path)//1024}KB)")
