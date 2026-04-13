#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
女夷文献目录预渲染脚本
将 CSV 数据预渲染为静态 HTML
"""

import csv
import re
import os

# 文件路径配置
CSV_PATH = 'reference/nvyi_references.csv'
HTML_PATH = 'wenxian.html'

def escape_html(text):
    """转义 HTML 特殊字符"""
    if not text:
        return ''
    text = text.replace('&', '&amp;')
    text = text.replace('<', '&lt;')
    text = text.replace('>', '&gt;')
    text = text.replace('"', '&quot;')
    return text

def generate_reference_html(rows):
    """生成文献目录 HTML"""
    html_parts = []
    
    for row in rows:
        if len(row) < 9:
            continue
            
        book_name = row[2] if len(row) > 2 else ''
        author = row[3] if len(row) > 3 else ''
        dynasty = row[4] if len(row) > 4 else ''
        chapter = row[5] if len(row) > 5 else ''
        identity = row[6] if len(row) > 6 else ''
        function = row[7] if len(row) > 7 else ''
        allusion = row[8] if len(row) > 8 else ''
        link = row[1] if len(row) > 1 else ''
        
        # 生成元信息行
        meta_parts = []
        if book_name:
            meta_parts.append(book_name)
        if author and author != '佚名':
            meta_parts.append(author)
        if dynasty:
            meta_parts.append(dynasty)
        meta_text = ' · '.join(meta_parts) if meta_parts else ''
        
        # 构建 HTML
        item_html = '<div class="reference-item">'
        
        # 标题（书籍名称）
        if book_name:
            item_html += '<h4>' + escape_html(book_name) + '</h4>'
        
        # 元信息
        if meta_text:
            item_html += '<p class="reference-meta">' + meta_text + '</p>'
        
        # 原文引用
        if row[0]:
            excerpt = row[0][:200] + ('...' if len(row[0]) > 200 else '')
            item_html += '<p class="text-secondary"><strong>原文：</strong>' + escape_html(excerpt) + '</p>'
        
        # 卷章
        if chapter:
            item_html += '<p class="text-secondary"><strong>卷章：</strong>' + escape_html(chapter) + '</p>'
        
        # 身份
        if identity:
            item_html += '<p class="text-secondary"><strong>身份：</strong>' + escape_html(identity) + '</p>'
        
        # 职能
        if function:
            item_html += '<p class="text-secondary"><strong>职能：</strong>' + escape_html(function) + '</p>'
        
        # 典故
        if allusion:
            item_html += '<p class="text-secondary"><strong>典故：</strong>' + escape_html(allusion) + '</p>'
        
        # 原文链接
        if link:
            item_html += '<a href="' + escape_html(link) + '" target="_blank" rel="noopener noreferrer" style="display:inline-block; margin-top:8px; color:var(--color-primary);">查看原文</a>'
        
        item_html += '</div>'
        html_parts.append(item_html)
    
    return '\n'.join(html_parts)

def main():
    print('=' * 50)
    print('[NVYi] CSV Pre-render Script')
    print('=' * 50)
    
    # 检查文件存在
    if not os.path.exists(CSV_PATH):
        print('[ERROR] CSV file not found')
        return
    
    if not os.path.exists(HTML_PATH):
        print('[ERROR] HTML file not found')
        return
    
    # 读取 CSV
    print('\n[READ] CSV file')
    rows = []
    with open(CSV_PATH, 'r', encoding='utf-8') as f:
        reader = csv.reader(f)
        header = next(reader)  # 跳过表头
        for row in reader:
            rows.append(row)
    
    print('[OK] Read ' + str(len(rows)) + ' records')
    
    # 生成 HTML
    print('\n[GENERATE] HTML...')
    content_html = generate_reference_html(rows)
    
    # 读取 HTML 文件
    print('\n[WRITE] HTML file')
    with open(HTML_PATH, 'r', encoding='utf-8') as f:
        html_content = f.read()
    
    # 替换所有旧的 reference-item
    # 方案: 替换 <!-- 文献列表 --> 注释到 </div><!-- 分页控件 --> 的完整区域
    pattern1 = r'(<!-- 文献列表 -->)\s*\n\s*<div id="referenceList"[^>]*>[\s\S]*?</div>\s*\n\s*<!-- 分页控件 -->\s*\n\s*<div class="pagination"[^>]*>[\s\S]*?</div>'
    if re.search(pattern1, html_content):
        wrapped_content = '<div id="referenceList">\n' + content_html + '\n</div>\n'
        pagination_html = '''<!-- 分页控件 -->
        <div class="pagination" id="pagination">
          <button class="page-btn" id="prevBtn" onclick="prevPage()">上一页</button>
          <div class="page-numbers" id="pageNumbers"></div>
          <button class="page-btn" id="nextBtn" onclick="nextPage()">下一页</button>
          <div class="page-jump">
            <span>跳至</span>
            <input type="number" id="jumpInput" min="1" onchange="jumpToPage(this.value)">
            <span>页</span>
          </div>
        </div>'''
        new_html = re.sub(pattern1, r'\1\n' + wrapped_content + pagination_html, html_content)
        print('[OK] Replaced with full pagination controls')
    # 方案2: 替换所有 reference-item
    elif re.search(r'<div class="reference-item">', html_content):
        new_html = re.sub(r'<div class="reference-item">.*?</div>\s*', '', html_content, flags=re.DOTALL)
        # 在 search-box 之后插入新内容
        search_box_pattern = r'(</div>\s*<!-- 文献列表 -->\s*)'
        wrapped_content = '<div id="referenceList">\n' + content_html + '\n</div>'
        new_html = re.sub(search_box_pattern, r'\1\n' + wrapped_content + '\n', new_html)
        print('[OK] Replaced all reference-item elements with referenceList container')
    else:
        print('[ERROR] Cannot find insertion point')
        return
    
    # 移除旧的 JS 加载脚本
    old_fetch_pattern = r"(<script>[\s\S]*?fetch\('reference/nvyi_references\.csv'\)[\s\S]*?</script>)"
    if re.search(old_fetch_pattern, new_html):
        new_html = re.sub(
            old_fetch_pattern,
            '<script>\n// CSV data pre-rendered to static HTML\n// To regenerate: python render_csv.py\n</script>',
            new_html,
            flags=re.DOTALL
        )
        print('[OK] Disabled dynamic loading script')
    
    # 写入 HTML
    with open(HTML_PATH, 'w', encoding='utf-8') as f:
        f.write(new_html)
    
    print('\n[DONE]')
    print('   - Pre-rendered ' + str(len(rows)) + ' records')
    print('   - Updated: ' + HTML_PATH)
    print('\n[INFO] Refresh browser to see the reference list')

if __name__ == '__main__':
    main()
