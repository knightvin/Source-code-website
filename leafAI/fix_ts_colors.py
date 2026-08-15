import re

# Update history.tsx
file_path_history = 'C:\\Users\\Administrator\\Desktop\\Dev\\leafAI\\resources\\js\\pages\\classifications\\history.tsx'
with open(file_path_history, 'r', encoding='utf-8') as f:
    content = f.read()

content = content.replace("colors[", "CATEGORY_COLORS[")

with open(file_path_history, 'w', encoding='utf-8') as f:
    f.write(content)

# Update predict.tsx
file_path_predict = 'C:\\Users\\Administrator\\Desktop\\Dev\\leafAI\\resources\\js\\pages\\classifications\\predict.tsx'
with open(file_path_predict, 'r', encoding='utf-8') as f:
    content = f.read()

content = content.replace("textColors[", "CATEGORY_TEXT_COLORS[")
content = content.replace("colors[", "CATEGORY_COLORS[")
# Check if predict.tsx has the import
if "CATEGORY_TEXT_COLORS" not in content:
    content = content.replace("import { Card", "import { CATEGORY_COLORS, CATEGORY_TEXT_COLORS } from '@/lib/utils';\nimport { Card")

with open(file_path_predict, 'w', encoding='utf-8') as f:
    f.write(content)

print('Fixed colors reference')
