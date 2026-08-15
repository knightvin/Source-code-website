import re

file_path = 'C:\\Users\\Administrator\\Desktop\\Dev\\leafAI\\resources\\js\\pages\\dashboard.tsx'
with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Add imports
if 'import { GMB_CATEGORIES' not in content:
    content = content.replace("import { Button } from '@/components/ui/button';", "import { Button } from '@/components/ui/button';\nimport { GMB_CATEGORIES, CATEGORY_COLORS, CATEGORY_TEXT_COLORS } from '@/lib/utils';")

# Update CnsClassification interface
content = re.sub(r"prediction: 'Glioma'.*?;", "prediction: string;", content)

# Remove categories, colors, textColors from component
content = re.sub(r"    const categories = \['Glioma', 'Meningioma', 'Pituitary Tumor', 'Normal'\];\n", "", content)
content = re.sub(r"    const colors = \{\n.*?    \};\n", "", content, flags=re.DOTALL)
content = re.sub(r"    const textColors = \{\n.*?    \};\n", "", content, flags=re.DOTALL)

# Update references to use GMB_CATEGORIES etc.
content = content.replace("categories.map", "GMB_CATEGORIES.map")
content = content.replace("colors[category as keyof typeof colors]", "CATEGORY_COLORS[category]")
content = content.replace("textColors[item.prediction]", "CATEGORY_TEXT_COLORS[item.prediction]")

# Update chart minVal
content = content.replace("const minVal = 50;", "const minVal = 0;")

# Update chart labels
content = content.replace(">75%</text>", ">50%</text>")
content = content.replace(">50%</text>", ">0%</text>")

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)
print('Updated dashboard.tsx')
